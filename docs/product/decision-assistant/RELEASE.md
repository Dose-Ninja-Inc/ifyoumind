# Founder-only decision assistant: release proposal and runbook

**Status:** prepared and tested; **nothing applied**.
- No IAM change, no new database, no function deployed, no Hosting change.
- PR #148 and the frontend branch are not merged.

**Founder decisions (2026-11-30):**
- dedicated least-privilege runtime account (Option A);
- founder-only, verified, default-deny allowlist;
- explicit consent;
- 6 a day and $1 a month;
- not discoverable;
- nothing else changes.

**Provider/agent:** Anthropic / Claude Code.

## 0. Release gate (2026-11-30): read-only results
| Check | Result |
|---|---|
| Effective permissions, including inherited ones | **No organisation or folder** (the project has no parent). **No project bindings to broad principals** (`allUsers`, `allAuthenticatedUsers`, `domain:`, `group:`, `principalSet:`), so the new account inherits nothing. Bucket ACL-style grants go only to project editors, owners and viewers, which the account won't be. The only existing conditional binding is unrelated: an App Hosting setup grant to another service account. **The account's effective permissions are exactly the two bindings in §2**, proven as the account in step 6. **No public grants on any of the 7 secrets.** |
| Quota isolation | The counters live in the `ai-assistant` database only (emulator test: nothing written to `(default)`). The IAM condition binds the role to that database's resource name. Deny-all client rules. Step 6 proves a 403 on `(default)`. |
| Founder and operator identity | Resolved from the existing secure context, **not recorded in the repository**. The operator is the Firebase CLI login, a **project Owner**. **Exactly one** Firebase Auth account uses the operator's email: **verified**, Google sign-in, not disabled. Its uid is in a local file (mode 0600) outside the repository for the release environment. If the founder uses a different account, it fails closed: the founder simply isn't allowlisted. |
| Founder-only, verification, consent, quotas, default-deny | Covered by tests: unit tests (allowlist of exactly the listed uids, empty means off, at most 10; the dedicated database and account are required; emulator off), the request handler (sign-in, verified email, versioned consent, quota before any model call), emulator integration (6 a day then `limit`; non-allowlisted gets `disabled`; unverified gets `PERMISSION_DENIED`) and the browser suite. |
| Rollback isolation | `assistDecision` is its own Cloud Run service. Deleting it touches nothing else, as the four earlier single-function deploys and deletes with this CLI (15.28.2) showed: 35 functions unchanged each time. The bindings are on the new account only. The database holds counters only. Hosting reverts by commit or by version `313280cfec280f6b`. |
| Live source and hosted assets | The live frontend source (`5ab80a31`) equals master's. Against live: 58 files identical, 6 HTML pages differ only in bundle references, 25 bundles added, **0 removed**. Hosting config is identical (5 rewrites, 4 header rules, 5 redirects, clean URLs) **except** `assist` added to the private app-shell regex. |
| Drift against the latest master | **None.** `origin/master` is still `58511b4c`; PR #148 and PR #151 are both 0 commits behind. |
| Operator tooling | **`gcloud` has no signed-in account.** Run `gcloud auth login` as the operator before steps 1–6. |

## 1. Frozen candidate
| Part | Source | Evidence |
|---|---|---|
| Backend (`assistDecision`) | PR #148 branch `claude/decision-assistant-prototype` at **`dca4423c`** | Functions unit tests; emulator integration; firebase-functions loader discovery |
| Frontend | branch `claude/assist-founder-frontend` at **`48b9f3b3`** = `origin/master` (`58511b4c`) + 7 files, byte-identical to `dca4423c` | Production build: 89 files, manifest sha256 `294b267c2f1e8eaf…` |
| Quota database rules | `firestore.ai-assistant.rules` (deny all clients), deployed only via `firebase.assist-release.json` | Emulator rules test |

**Frontend against the live site** (version `313280cfec280f6b`, built from `5ab80a31`, whose frontend equals master's):
- 58 files are identical, including the global stylesheet `styles-YP7HHEPP.css`;
- 6 HTML pages change only in their bundle references (checked after normalising bundle hashes);
- 25 new hashed JS bundles; nothing removed.

### Tests on the frozen candidate (2026-11-30)
| Suite | Result |
|---|---|
| Full authenticated Playwright suite (`npm run test:e2e`, desktop and mobile, emulators) | **283 passed, 0 failed** (15 skipped by the suite's own conditions), including the assistant journey with axe at each step |
| Foundation (`npm run test:foundation`: Functions unit tests, intelligence rules, organisations integration) | **Functions 138/138**, rules 9/9, organisations 5/5 |
| Assistant emulator integration (`npm run test:assist-prototype`) | **3/3** |
| Evaluation and quota rules, including `ai-assistant` deny-all, plus quota-database persistence (emulator) | **6/6** |
| Production frontend build (frontend candidate) | Success; compared with live as above |
| Lint (assistant code and page) | Clean |
| Secret scan (source, scripts, docs) | No secrets |
| `verify.mjs before` (read-only, live project) | All checks pass: the function is not deployed, the account and database don't exist, no new bindings, `OPENAI_API_KEY` accessor is compute only, 35 functions, Hosting `313280cfec280f6b` |
| Angular unit tests (`ng test`, Karma) | **Pre-existing failure on master**, unrelated to this work: `profile-flow.spec.ts` imports a removed `profile.component`, plus two spec type errors |

## 2. Exact production changes
| # | Change | Why it is least privilege |
|---|---|---|
| 1 | **Create Firestore database `ai-assistant`** (Native, `nam5`), holding only the assistant's quota counters | `roles/datastore.user` grants create, read, update, delete and list on every document in any database it covers. Read-only role inspection on 2026-11-30 confirmed `datastore.entities.*` on the bound database. Binding it to `(default)` would expose all product and customer data, so the counters move to their own database. |
| 2 | **Deploy deny-all rules** to `ai-assistant` | Browser clients get nothing; only the Admin SDK (IAM) can write. |
| 3 | **Create service account `ifyoumind-ai-runtime`** | Its own identity, with no keys. |
| 4 | **Secret binding:** `roles/secretmanager.secretAccessor` on `OPENAI_API_KEY` **only** | The role holds `secretmanager.versions.access` plus project metadata read (inspected), bound on one secret, not the project. |
| 5 | **Project binding:** `roles/datastore.user` **with IAM condition** `resource.name == "projects/ifyoumind-473fe/databases/ai-assistant"` | Firestore supports per-database IAM conditions; without one, a binding covers every database. The console ignores these conditions, so they're verified as the account itself (step 6), not by role name. |
| 6 | **Deploy `assistDecision`** only, running as `ifyoumind-ai-runtime`, with only the OpenAI secret, 1 instance and a 20 s timeout | The function is exported only when the full release environment is present (fail-closed, tested). |
| 7 | **Hosting:** publish the `/assist` page (frontend branch) | No navigation link; `noindex,nofollow`; the server enforces the allowlist. |

**Not changed:**
- the compute account's existing access (`explainDecisionReport` uses it; a later, separate change);
- the `(default)` database rules;
- the other 35 functions, Stripe, billing and customer data;
- the production workflow, which deploys an explicit function list and never writes the assistant's keys.

## 3. Runbook (run in order, only on release authorization)
Run from a clean worktree of PR #148 at `dca4423c`, logged in as the founder (`firebase login`, `gcloud auth login`; project Owner). Set `P=ifyoumind-473fe` and `SA=ifyoumind-ai-runtime@$P.iam.gserviceaccount.com`.

**0. Pre-flight (read-only):**
```
node scripts/assist-release/verify.mjs before        # must print "All checks passed"
```

**1–2. Quota database and deny-all rules:**
```
gcloud firestore databases create --database=ai-assistant --location=nam5 --type=firestore-native --project=$P
rm -rf .firebase && firebase deploy --config firebase.assist-release.json --only firestore --project $P --non-interactive
```
- `firebase.assist-release.json` lists only `ai-assistant`, so the `(default)` rules are not redeployed.
- **If the CLI rejects the per-database config:** create the ruleset from `firestore.ai-assistant.rules` and release it as `cloud.firestore/ai-assistant` through the Firebase Rules API. `verify.mjs after` checks the result either way.

**3–5. Identity and the two bindings:**
```
gcloud iam service-accounts create ifyoumind-ai-runtime --project=$P --display-name="ifYouMind AI runtime (OpenAI + assistant quota only)"
gcloud secrets add-iam-policy-binding OPENAI_API_KEY --project=$P --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor
gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=roles/datastore.user \
  --condition='expression=resource.name == "projects/ifyoumind-473fe/databases/ai-assistant",title=ai-assistant-only,description=Decision assistant quota database only'
```

**6. Prove least privilege as the account itself** (temporary grant, removed straight after):
```
gcloud iam service-accounts add-iam-policy-binding $SA --project=$P --member=user:$(gcloud config get-value account) --role=roles/iam.serviceAccountTokenCreator
node scripts/assist-release/least-privilege-check.mjs
gcloud iam service-accounts remove-iam-policy-binding $SA --project=$P --member=user:$(gcloud config get-value account) --role=roles/iam.serviceAccountTokenCreator
```
As the runtime account, it confirms:
- it can read `ai-assistant`;
- it is refused (403) on `(default)` for reading organisations, users, ideas and evaluation collections, and for writing;
- `testIamPermissions` on every secret shows only `versions.access` on `OPENAI_API_KEY`, and it can't list secrets;
- no sensitive project permissions (`setIamPolicy`, `actAs`, token or key creation, function, Cloud Run or Hosting updates, Auth users, storage);
- no storage access on any bucket.

It never reads a secret value. **Any FAIL means roll back.**

**7. Deploy the function** (environment file written only for this command, then deleted):
```
cat > functions/.env.ifyoumind-473fe <<EOF
ENABLE_DECISION_ASSISTANT=true
DECISION_ASSISTANT_ENROLLMENT=$(cat <local uid file from the release gate>)
ASSIST_QUOTA_DATABASE=ai-assistant
ASSIST_AI_RUNTIME_SERVICE_ACCOUNT=ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com
EOF
rm -rf .firebase && firebase deploy --only functions:assistDecision --project $P --non-interactive
rm functions/.env.ifyoumind-473fe
node scripts/assist-release/verify.mjs after --hosting-version 313280cfec280f6b
```
`verify.mjs after` checks:
- the account exists; its **only** grants are the conditional Firestore role and the one secret;
- no keys, and no token-creator grant left over;
- `ai-assistant` rules deny all;
- the function runs as the account, binds only `OPENAI_API_KEY`, with 1 instance and 20 s;
- the full environment is present, with exactly one person enrolled;
- an unauthenticated call returns 401 `UNAUTHENTICATED`;
- the 35 existing functions and Hosting are unchanged.

**8. Publish the page.** Recommended: merge `claude/assist-founder-frontend` to master. The existing Hosting workflow builds, manifests, deploys Hosting only and verifies every live file. Then run `verify.mjs after --hosting-version <new id>`.

The alternative is a CLI Hosting-only deploy of the verified build. It is not recommended, because the next master Hosting deploy would replace it.

**9. Founder smoke test:**
- Sign in, open `/assist`, tick consent, ask a real question, make one correction, answer the question, and read the result.
- A different verified test account sees "isn't open to this account yet".
- Function logs (`assistdecision` service) contain only platform request lines: no question, context or pasted text.
- The `ai-assistant` counters show `dayCount` 1 and a hashed user document. The `(default)` database has no `internalDecisionAssistant` documents.

## 4. Founder-only access, quotas and privacy (as deployed)
- **Access:** verified Firebase sign-in on the page and the server; the server allowlist `DECISION_ASSISTANT_ENROLLMENT` holds exactly the founder's uid (at most 10; empty means off); explicit versioned consent on every call; the page is unlisted and `noindex`.
- **Spend:** a transactional reservation before any model call, capped at 6 a day per person, 50 a day overall, 600 a month and $1 a month (1,600 µ$ reserved per call). Answers and corrections never call the model. Expected cost is about $0.0002–0.0003 per question.
- **Privacy:**
  - **OpenAI request:** `store: false`, no tools, bounded tokens.
  - **ifYouMind storage:** no question, context or pasted text stored; counters are kept under a SHA-256 of the uid, in a database no client can read.
  - **Logs:** no request content.

## 5. Rollback (fastest first; each step independent)
1. **Kill switch:** `firebase functions:delete assistDecision --region us-central1 --project $P --force`. The page then shows "unavailable"; nothing else is affected.
2. **Page:** revert the frontend merge on master (the workflow redeploys), or roll back to Hosting version `313280cfec280f6b` with `firebase hosting:clone ifyoumind-473fe:313280cfec280f6b ifyoumind-473fe:live`.
3. **IAM:**
   - `gcloud projects remove-iam-policy-binding $P --member=serviceAccount:$SA --role=roles/datastore.user --condition=...`
   - `gcloud secrets remove-iam-policy-binding OPENAI_API_KEY --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor`
   - `gcloud iam service-accounts delete $SA`
4. **Database** (counters only): `gcloud firestore databases delete --database=ai-assistant --project=$P`.
5. `node scripts/assist-release/verify.mjs before` passes again.

## 6. Open items for the release decision
1. **Founder uid:** resolved privately (§0). The founder confirms it's the account they'll use; if not, access fails closed.
2. **Operator login:** resolved (the Firebase CLI Owner login). It needs `gcloud auth login` before the IAM steps.
3. **Logging permission:** the account gets no `roles/logging.logWriter`. Cloud Run should still collect its standard output; if function logs don't appear after step 7, add `roles/logging.logWriter`, which grants only `logging.logEntries.create` and `.route` (inspected).
4. **Per-database rules deploy syntax:** if CLI 13.35.1 rejects it, use the Rules API fallback in step 1–2.
5. **Compute account:** it keeps its existing access to `OPENAI_API_KEY`, which `explainDecisionReport` uses. Moving that function to the runtime account is a separate, later change.
6. **Callable invocation:** Firebase callables are invocable over HTTPS by design; access is enforced in the function (sign-in, verification, allowlist, consent). App Check is not enforced and is optional for later.
7. **Unmeasured fixes:** the three post-Evaluation 4 fixes haven't been checked by a real-model run; founder use is their first real test.

## 7. Release record (2026-11-30; founder authorization "Founder-Only Intelligent Assistant Release")
| Step | Result (UTC) |
|---|---|
| 1. Drift and pre-flight | The operator `gcloud` account equals the Firebase CLI operator (project Owner). Master `58511b4c`; PR #148 and PR #151 were 0 commits behind; code unchanged since `dca4423c`. `verify.mjs before` passed. |
| 2. Quota database | `ai-assistant` (Native, `nam5`) created 04:46:10Z. Deny-all rules released as `cloud.firestore/ai-assistant`, ruleset `838703d3-bc7f-49e0-a354-7588c0ba4967`, byte-identical to `firestore.ai-assistant.rules`. The `(default)` rules release is unchanged (`647dc780…`, last updated 2026-11-17). |
| 3. Identity | `ifyoumind-ai-runtime` created. `secretAccessor` on `OPENAI_API_KEY`; `datastore.user` conditioned to `projects/ifyoumind-473fe/databases/ai-assistant` (title `ai-assistant-only`). |
| 4. As-the-account proof | **21/21 PASS**: reads `ai-assistant`; 403 on `(default)` for four collections and on write; cannot list secrets; of 7 secrets only `OPENAI_API_KEY` `versions.access`; no sensitive project permissions; no access to 3 buckets. The temporary token-creator grant was removed and the account's policy is empty. |
| 5. Function | `assistDecision` deployed 04:48:38–04:49:53Z from a clean worktree at `57c301d2` (functions identical to `dca4423c`), CLI 15.28.2, `--only functions:assistDecision`. Revision `assistdecision-00001-soj`, build `21e03349…`, Node.js 22. The release environment file was git-ignored and deleted after the deploy. |
| 6. Pre-publish verification | `verify.mjs after`: **17/17**. Runs as the runtime account; binds only `OPENAI_API_KEY`; 1 instance, 20 s; release environment complete; exactly one enrolled person; unauthenticated call returns 401 `UNAUTHENTICATED`; 35 other functions unchanged; no keys and no leftover grants. The first run failed one check because of a verification-script URL-encoding bug (fixed in `b437a742`); the rules themselves were correct. Function logs (Cloud Run request logs and the function's own debug lines) arrive without `logging.logWriter`. Cloud Run invoker is `allUsers`, as for every callable; access is enforced in the function. |
| 7. Page | PR #151 merged (merge commit `5a775eb4`). Hosting workflow run `46355911582`: build, manifest, Hosting-only deploy and live-file verification all passed. **Live Hosting `b5309bea8f652ae7`** (source `5a775eb4`), released 04:55:29Z. CI `qa` showed 14 visual-snapshot failures, identical on a docs-only branch: pre-existing and unrelated. |
| 8. Live checks | `verify.mjs after --hosting-version b5309bea8f652ae7`: all pass. `/assist` returns 200 with the app shell, `noindex,nofollow`, not in the sitemap, not linked from the homepage. Public pages keep `index,follow`. |
| 8. Founder smoke test | **Pending the founder.** Signed-in use can only be done by the founder; no production accounts were created and no sign-in was performed for them. |

**Rollback (unchanged, ready):**
1. **Kill switch:** `firebase functions:delete assistDecision --region us-central1 --project ifyoumind-473fe --force`.
2. **Page:** revert merge `5a775eb4` (the workflow redeploys), or clone Hosting version `313280cfec280f6b` to live.
3. **IAM:** remove the two bindings and delete the account.
4. **Database:** delete the `ai-assistant` database.
5. `verify.mjs before` passes again.

### Founder smoke test and fixes (2026-11-30)
- **First smoke test:** no request reached the function, so no question was sent. **Retry 05:11–05:13Z:** 4 new readings and 1 follow-up (not counted), recorded in the `ai-assistant` counters (hashed user; 4 of 6 today). Nothing in `(default)`. Logs contained no question, context, frame or key.
- **Findings:** a "difference between what I own and X" question got "what matters most?" instead of the alternative's price; the stated "$595" wasn't used as a cost; the page called the preview-only examples function in production (console CORS error).
- **Fixes** (`de81cf11`):
  - comparing an owned option asks the alternative's price first, inviting its benefits too;
  - a price the person stated for the owned option is used as its cost when a period is stated, and otherwise only the period is asked, with the amount pre-filled;
  - preview examples are requested only on localhost.
- **Tests:** Functions 140/140; integration 3/3; assistant e2e 6/6; full e2e 282 passed plus 1 flaky (passed 57/57 on rerun).
- **Function redeployed:**
  - **What happened:** the first redeploy at 05:20Z ran from the old release worktree after a refused checkout. It redeployed the unchanged engine, so live behaviour didn't change.
  - **The fix:** corrected at 05:22–05:23Z from `de81cf11`, revision **`assistdecision-00003-jej`**; the built code was checked for the fix.
- **Page:** PR #152 merged as `2d5b902d`. Hosting run `46359461481` passed, including live-file verification. **Live Hosting `9298f522ade9d413`.** `verify.mjs after` passes.
