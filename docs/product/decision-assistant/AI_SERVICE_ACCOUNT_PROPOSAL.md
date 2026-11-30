# Proposal: a least-privilege service account for permanent AI functions

**Status:** proposal only. **No IAM has been changed.** Every command below needs separate founder authorization.
**Provider/agent:** Anthropic / Claude Code, 2026-11-29.

## Why
Today all 35 Cloud Functions run as the **default compute service account**, `528549191581-compute@…`. That account:
- holds `secretAccessor` on `OPENAI_API_KEY`;
- runs the functions that read `STRIPE_SECRET_KEY`, the Stripe webhook secrets and `CENSUS_API_KEY`;
- typically has the project-wide Editor role, which is Google's default for this account.

So an AI function that misbehaved, or was compromised through a dependency, would run with the same identity as billing. The evaluation runs used this account under explicit, temporary authorization. **A permanent AI function should not.**

## Proposed identity
| Item | Value |
|---|---|
| Account | `ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com` |
| Used by | AI functions only: the decision assistant callable; later `explainDecisionReport`, through its existing `REPORT_AI_RUNTIME_SERVICE_ACCOUNT` setting |
| Secrets | `roles/secretmanager.secretAccessor` on **`OPENAI_API_KEY` only**, granted at secret level. No Stripe or Census secrets. |
| Firestore | `roles/datastore.user` (project level). Firestore IAM can't be scoped to collections, so the code limits writes to `internalDecisionAssistant*` quota documents, and tests pin that. |
| Logging | `roles/logging.logWriter` |
| Event triggers (only if an AI trigger is ever permanent) | `roles/eventarc.eventReceiver` |
| Not granted | Editor, Owner, Storage, Functions or Run admin, IAM, Pub/Sub publisher, billing, or any other secret |

## Steps (for later authorization, in order)
1. **Create the account:**
   ```
   gcloud iam service-accounts create ifyoumind-ai-runtime --project ifyoumind-473fe --display-name "ifYouMind AI runtime (least privilege)"
   ```
2. **Grant only the roles above.** The secret access is granted on the secret itself:
   ```
   gcloud secrets add-iam-policy-binding OPENAI_API_KEY --project ifyoumind-473fe --member serviceAccount:ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com --role roles/secretmanager.secretAccessor
   gcloud projects add-iam-policy-binding ifyoumind-473fe --member serviceAccount:ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com --role roles/datastore.user
   gcloud projects add-iam-policy-binding ifyoumind-473fe --member serviceAccount:ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com --role roles/logging.logWriter
   ```
3. **Let the deployer use it:** the deploying principal gets `roles/iam.serviceAccountUser` on this account only.
4. **Point AI functions at it** in code (`serviceAccount: 'ifyoumind-ai-runtime@…'`). Then redeploy **only** those functions, through the manual backend workflow with confirmation.
5. **Verify:**
   - the function's `serviceAccountEmail` is the new account;
   - an AI call works;
   - a test that reads a Stripe secret from that runtime is denied.
6. **Then remove `secretAccessor` on `OPENAI_API_KEY` from the default compute account,** so only AI functions can read the key. First check that no other function still binds `OPENAI_API_KEY`. Today only `explainDecisionReport` does, and it moves in step 4.

**Rollback:** re-grant the compute account's secret access and redeploy the functions with the default account. No data is involved.

## Note on the Firebase CLI
During the evaluation deploy, the CLI printed "Granted roles/secretmanager.secretAccessor … to 528549191581-compute". The policy was unchanged, because the binding already existed. With a dedicated account, deploying an AI function makes the CLI ensure access for **that** account instead. Watch for this line in deploy logs, and verify the secret's policy afterwards, as done in Evaluation 1.

## Review checklist (prepared 2026-11-29, Evaluation 3 preparation; nothing applied)
For the founder's review before any authorization:
- [ ] The new account `ifyoumind-ai-runtime` holds **only** `roles/secretmanager.secretAccessor` on the OpenAI secret itself. It has no project-level roles.
- [ ] No other function changes identity. The 35 existing functions keep the compute service account until they are reviewed separately.
- [ ] Granting the secret to the new account is a separate step from **removing** the compute account's access. Removal is the step that could break existing AI features, so it is done last, after a smoke test.
- [ ] Rollback is to re-grant the compute account and redeploy without `serviceAccount`.
- [ ] The evaluation function (if authorized again) may run as the new account. That is the first, lowest-risk use.
- [ ] Evidence to collect: the secret policy before and after, the function's `serviceAccountEmail`, and a 403 for unauthenticated calls.


## Isolated development plan for the founder-only assistant (2026-11-30; prepared and tested in code; **not applied**)
**Read-only check of the live project (2026-11-30):**
- no dedicated AI account exists;
- the existing service accounts are `ifyoumind-473fe`, `firebase-app-hosting-compute`, `528549191581-compute`, `firebase-adminsdk-fbsvc` and `ifyoumind-github-deployer`;
- the live AI function `explainDecisionReport` runs as `528549191581-compute`.

**Code, ready:**
- `assistDecision` binds **only** `OPENAI_API_KEY`, with 1 instance and a 20 s timeout.
- When `ASSIST_AI_RUNTIME_SERVICE_ACCOUNT` is set, it runs as that account. A unit test asserts the secret list, instance cap and account.
- The emulator never binds the key.

**Commands for a separate authorization** (in order; each is an IAM change, and none has been run):
1. `gcloud iam service-accounts create ifyoumind-ai-runtime --project ifyoumind-473fe --display-name "ifYouMind AI runtime (OpenAI only)"`
2. `gcloud secrets add-iam-policy-binding OPENAI_API_KEY --project ifyoumind-473fe --member serviceAccount:ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com --role roles/secretmanager.secretAccessor`
3. Let the deploying identity act as it: `gcloud iam service-accounts add-iam-policy-binding ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com --project ifyoumind-473fe --member <deployer> --role roles/iam.serviceAccountUser`
4. Set `ASSIST_AI_RUNTIME_SERVICE_ACCOUNT=ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com` in the production Functions environment for `assistDecision` only.

**Verification after applying:**
- `serviceAccountEmail` on `assistDecision` is the new account;
- the new account's only binding is the secret;
- the compute account's existing access is unchanged, so other functions are unaffected;
- an unauthenticated call returns 401 or 403.

**Rollback:** remove the environment variable (the function reverts to the default account), then delete the bindings and the account.

**Not in scope:** removing the compute account's access, which `explainDecisionReport` needs today. That's a later, separate change.
