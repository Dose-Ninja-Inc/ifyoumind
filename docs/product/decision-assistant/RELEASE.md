# Founder-only decision assistant: release proposal and runbook

> **Deploying `assistDecision`? Use §11 only.** The commands in §3, §8.4 and §10 are historical records; §3 and §8.4 omit the founder allowance setting and would silently return the founder to 6 questions a day.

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

## 8. Companion 2.0: founder release candidate (prepared 2026-11-30; released the same day, see §9)
**Directive:** founder GO for release preparation and verification only. Deploying and merging need a separate authorization.
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5). Sections 1–7 describe the earlier release.

### 8.1 Candidate
| Part | Source |
|---|---|
| Backend `assistDecision` | PR #148 at **`423afb553d6587a74cbcb01642cabf77a2fcaa4c`** (`functions/` tree `281737a45d795a1149bb0230590b4d77edfc6baf`). Later commits on the branch are documentation only. |
| Compiled sha256 | `companion.js` `d53a4194…0171155`, `assist-request.js` `f32fa318…bc38499`, `assist-callable.js` `94f7fe56…0223fca` |
| Page | PR #154 at **`e87262ee462d244599aeba4dea50fb502613ff65`**: `master` `2d5b902d` plus the 4 files in `src/app/assist/`, identical to `423afb55` |
| Hosted build of the page | run `46380621973`; manifest sha256 `54ceb3429fc9d78b…50822f`; 89 files |

### 8.2 Evidence
| Check on `423afb55` | Result |
|---|---|
| Foundation: Functions / rules / organisations | 153/153, 9/9, 5/5 |
| Assistant emulator integration | 3/3 |
| Quota rules, quota persistence | 2/2, 4/4 |
| Full browser suite, local macOS, fresh `build:local` | **283 passed, 0 failed, 15 skipped** (includes the assistant journey with axe, desktop and mobile) |
| Full browser suite, hosted Linux, run `46380577518` | 283 passed, **14 failed**, 1 skipped. All 14 are `visual-journeys.mjs` screenshot tests that also failed before the companion (run `46360145117`). |
| Hosted production build and launch check | pass |
| Release page PR #154 (`e87262ee`), hosted browser suite, run `46380621888` | 277 passed, the same 14 screenshot failures, 1 skipped (`master` has no assistant spec, so the assistant journey is covered by the `423afb55` runs) |
| Lint, assistant files | clean. Repo-wide `ng lint` has 122 pre-existing errors elsewhere. |
| `npm run test:e2e` note | it does **not** rebuild the app; run `npm run build:local` first, or it tests a stale page |
| **Real model with the companion prompt** | **never run** |

### 8.3 Production impact
- **Function:** one, `assistDecision`.
  - Timeout 20 → 60 s; provider deadline 45 s.
  - Model reasoning `none` → `low`; output limit 1,200 → 2,500 tokens; input bound 4,500 → 8,000.
  - Accepts `history`; replies with a new shape.
  - Logs a fixed `assist_reply_unusable <code>` on failure, never content.
- **Quota:** 6 a day per person, 50 a day, 600 a month and the $1 monthly cap are unchanged. The reservation per question rises from 1,600 to 2,500 µ$, so the cap now allows 400 questions a month.
- **Unchanged:** sign-in, verified email, consent version, allowlist, service account, IAM, secret, `ai-assistant` database and rules, `index.ts`, Functions dependencies, `firebase.json`, routes, billing, the other 35 functions.
- **Hosting:** 89 files before and after. `main-LLIUYO53.js` → `main-QLOM64F5.js` and `chunk-VBTP6NUV.js` → `chunk-3JF5O6PG.js` (the assistant page). Six HTML pages differ only in the bundle name and in inlined Google Fonts CSS, which varies from build to build.
- **Baseline observed 2026-11-30:** `verify.mjs` 17/17; Hosting `9298f522ade9d413` (source `2d5b902d`); revision `assistdecision-00003-jej` (from `de81cf11`); other-functions fingerprint `ed484a85ef894f3454b4276508199b97173ac19565f3f0b1da3d160118803a47`.
- **Not rerun:** the as-the-account least-privilege proof (it needs a temporary IAM grant). No identity or grant changes, and `verify.mjs` confirms the grants are the same two.

### 8.4 Release commands (only after authorization)
The two halves are incompatible with each other's old version: do both in one sitting and don't use `/assist` between them.

```
P=ifyoumind-473fe
OTHERS=ed484a85ef894f3454b4276508199b97173ac19565f3f0b1da3d160118803a47
git fetch origin && git worktree add --detach ../assist-release-423afb55 423afb553d6587a74cbcb01642cabf77a2fcaa4c
cd ../assist-release-423afb55 && npm ci && npm --prefix functions ci

# 0. Pre-flight (read-only). Stop on any FAIL; also stop if master is no longer 2d5b902d.
node scripts/assist-release/verify.mjs after --hosting-version 9298f522ade9d413 --timeout 20 --others-sha $OTHERS
git rev-parse origin/master

# 1. Function. The enrolled uid is copied from the live function and never printed.
ENROLL=$(gcloud functions describe assistDecision --gen2 --region us-central1 --project $P --format='value(serviceConfig.environmentVariables.DECISION_ASSISTANT_ENROLLMENT)')
test -n "$ENROLL" || echo STOP
printf 'ENABLE_DECISION_ASSISTANT=true\nDECISION_ASSISTANT_ENROLLMENT=%s\nASSIST_QUOTA_DATABASE=ai-assistant\nASSIST_AI_RUNTIME_SERVICE_ACCOUNT=ifyoumind-ai-runtime@%s.iam.gserviceaccount.com\n' "$ENROLL" "$P" > functions/.env.$P
rm -rf .firebase && firebase deploy --only functions:assistDecision --project $P --non-interactive
rm functions/.env.$P; unset ENROLL
node scripts/assist-release/verify.mjs after --hosting-version 9298f522ade9d413 --timeout 60 --others-sha $OTHERS

# 2. Page. Merging deploys Hosting only, through the existing workflow, which verifies every live file.
gh pr ready 154 && gh pr merge 154 --merge --match-head-commit e87262ee462d244599aeba4dea50fb502613ff65
gh run watch "$(gh run list --workflow firebase-hosting.yml --branch master --limit 1 --json databaseId --jq '.[0].databaseId')" --exit-status   # check first that this run's headSha is the merge commit

# 3. Final check with the new Hosting version id from the release.
node scripts/assist-release/verify.mjs after --hosting-version <new id> --timeout 60 --others-sha $OTHERS
```

### 8.5 Rollback
Roll back **both** halves together.
1. **Kill switch (fastest):** `firebase functions:delete assistDecision --region us-central1 --project ifyoumind-473fe --force`. The page shows "unavailable"; nothing else is affected.
2. **Previous function:** repeat step 1 above from a clean worktree at `de81cf11`; verify with `--timeout 20`.
3. **Previous page:** `firebase hosting:clone ifyoumind-473fe:9298f522ade9d413 ifyoumind-473fe:live`, **and** revert the PR #154 merge on `master`, or the next `master` deploy brings the new page back.
4. No IAM, database or data change to undo.

### 8.6 Founder smoke test (6 questions a day; the day resets at 00:00 UTC, 4 pm Pacific)
**Timing:** the 2026-11-30 UTC day already had at least 4 questions counted from the earlier smoke test (§7), so start after 4 pm Pacific on 2026-11-30.
1. "Why should I upgrade my MacBook Air M2?"
2. Follow-up: "I mainly use it for software development, and it has 16 GB of memory."
3. "Is SELECT worth adding if I already have FoundersCard Elite at $595 per year?"
4. "Should I replace Spectrum with Starlink or keep both?"
5. A new everyday question of the founder's choosing.
6. Spare: a follow-up or correction.

**Judge each:** the real question answered first; own circumstances applied; both sides covered; unknowns admitted; no price the founder didn't give; no claim of research; follow-up understood.

**Then check:**
- Logs contain no question text: `gcloud logging read 'resource.labels.service_name="assistdecision"' --project ifyoumind-473fe --freshness=2h --limit=100`.
- Failures, if any, show a code: the same command with `AND "assist_reply_unusable"` added to the filter.
- Counters: `ai-assistant` only; nothing in `(default)`.

### 8.7 Known risks
- **Unproven with the real model:** answer quality, whether the whole companion schema is accepted, latency and truncation at reasoning `low`. A failure shows "unavailable", uses one of the day's questions and logs a code. If it's `http_400` or `incomplete_max_output_tokens`, stop and fix before asking more.
- **No research:** current models, prices and plans are unknown to it.
- **Labels:** each point names its source; the answer paragraphs and "My take" rely on the general "I haven't looked anything up" note.
- **"Your figures"** can show a single value, with the other option off-screen on a phone: low value, not harmful.
- Amounts the assistant works out itself are removed with their sentence.

## 9. Companion 2.0 release record (2026-11-30, UTC)
**Authorization:** founder, "release ifYouMind Decision Companion 2.0, founder-only": function `423afb55` (PR #148), page `e87262ee` (PR #154).
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5).

| Step | Result |
|---|---|
| Source recheck (15:17) | PR #154 head `e87262ee`; `master` `2d5b902d` unchanged; no non-documentation change after `423afb55`; page files identical to the candidate |
| 14 hosted failures | Runs `46380577518` (`423afb55`) and `46380621888` (`e87262ee`) fail the same 14 tests, with the same error kinds, as pre-companion run `46360145117` (`6a8d074f`): none added, none removed |
| Clean worktree | `423afb55`; Functions 153/153; compiled hashes match §8.1 |
| Pre-flight | `verify.mjs` all pass (timeout 20, revision `00003-jej`, other-functions fingerprint unchanged) |
| Function (15:18:51 to 15:19:56) | `firebase deploy --only functions:assistDecision`, CLI 15.28.2. Revision **`assistdecision-00004-xep`**, build `9c77b02a-a874-486d-b7e0-5667768dffb1`. Environment file removed after the deploy |
| Post-deploy | `verify.mjs` all pass with timeout 60: same runtime account, only `OPENAI_API_KEY`, 1 instance, one enrolled person, unauthenticated 401, same IAM grants, deny-all rules, 35 other functions unchanged. Deployed source identical to `423afb55` (5 files compared). Only warnings in the logs: the 401 probes |
| Page (15:20:31) | PR #154 merged at `e87262ee` as **`d64c14abf00e32e35ff174c687d426b8d8fa3f8c`** (4 files) |
| Hosting | Run `46449197143`: verify and deploy succeeded; 89/89 files served as built; manifest sha256 `54ceb342…50822f`, identical to the reviewed build. Live version **`2306dbb49121ddf2`** |
| Live checks (15:24:48) | `/assist` 200, `noindex,nofollow`, not in the sitemap, not linked from the homepage; `/`, `/pricing`, `/think/`, `/discover/`, `/privacy-policy` 200; new page text present |
| Real-model smoke test (§8.6) | **Pending.** Waits for the allowance reset at 00:00 UTC on 2026-12-01 (4 pm Pacific, 2026-11-30) |

**Allowance (read 2026-11-30, after release):** the UTC day's counter is 6 of 6 and November's is 6, so no question can be asked before the reset. The only requests since the deploy are the three unauthenticated probes (401).
**Rollback readiness:** `de81cf11` installs and builds from a clean worktree; Hosting version `9298f522ade9d413` is still `FINALIZED`.

**Rollback targets now:** function source `de81cf11` (was revision `00003-jej`, 20 s); Hosting `9298f522ade9d413`; revert merge `d64c14ab`. Kill switch unchanged (§8.5).
**Not changed:** IAM, secrets, databases, rules, access list, daily and monthly limits, billing, pricing, public access, services.

## 10. Founder testing allowance (prepared 2026-11-30; DEPLOYED the same day, see §10.1)
**Request:** raise the founder's daily questions from 6 to 20 so testing isn't blocked. Preparation only; deploying needs a separate authorization.
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5).

**Candidate:** `be19c4e804e353e1d45218ee4cd5b8ab42dac026` on `claude/assist-founder-limit` (`functions/` tree `8114b72894c66806693972f7c39c544e705a29d1`; compiled `assist-request.js` sha256 `0c409ac7…1a71b3a`, `companion.js` and `assist-callable.js` identical to the live release). Against live `423afb55`: `assist-request.ts`, two tests and `verify.mjs` only. No page change.

**Change:** a new setting, `DECISION_ASSISTANT_FOUNDER`, names one enrolled uid that gets `founderDay: 20`. Everyone else stays at 6. Unset, a list, a wildcard or a uid that isn't enrolled means 6.

| Limit | Before | After |
|---|---|---|
| Founder per day | 6 | 20 |
| Anyone else per day | 6 | 6 |
| All users per day / per month | 50 / 600 | unchanged |
| Reservation per question / monthly cap | 2,500 µ$ / $1 | unchanged |

**Spend:** 20 questions reserve $0.05. The $1 cap allows **400 questions a month**, so 20 every day would reach it after 20 days; it then refuses until the next month.

**Reset and immediate effect**
- The day is the **UTC date**: it resets at 00:00 UTC (4 pm Pacific standard time, 5 pm daylight time). The month is the UTC month.
- Stored counts are kept, never reset. Read 2026-11-30 15:33 UTC: founder 6, all users 6 for that day; 6 for November.
- So a deploy **before** that day ends allows **14 more at once**, then 20 from 00:00 UTC. A deploy after it allows 20 that day.

**Verification on `be19c4e8`**
| Check | Result |
|---|---|
| Functions unit tests | 154/154, including founder-only, fail-closed, shared limits and cap |
| Emulator, real transaction with concurrent requests | 4/4, repeated 3 more times: from 6 used, a burst of 40 never passes 20; another person stops at 6; the monthly cap stops the founder; nothing in `(default)` |
| Quota persistence, evaluation rules | 4/4, 2/2 |
| Assistant integration (ordinary limit of 6) | 3/3 |
| `verify.mjs` against live | all pass (no founder allowance configured yet) |
| Not run | browser suite and hosted CI: no page change, and workflows run only for pull requests to `master` |

A burst that collides on the counter may refuse some requests; it never grants past the limit. In production the function runs one request at a time.

**Release commands (only after authorization)**
```
P=ifyoumind-473fe
OTHERS=ed484a85ef894f3454b4276508199b97173ac19565f3f0b1da3d160118803a47
git fetch origin && git worktree add --detach ../assist-limit be19c4e804e353e1d45218ee4cd5b8ab42dac026
cd ../assist-limit && npm ci && npm --prefix functions ci && npm --prefix functions test
node scripts/assist-release/verify.mjs after --hosting-version 2306dbb49121ddf2 --timeout 60 --others-sha $OTHERS

ENROLL=$(gcloud functions describe assistDecision --gen2 --region us-central1 --project $P --format='value(serviceConfig.environmentVariables.DECISION_ASSISTANT_ENROLLMENT)')
case "$ENROLL" in ''|*,*) echo "STOP: expected exactly one enrolled person";; esac
printf 'ENABLE_DECISION_ASSISTANT=true\nDECISION_ASSISTANT_ENROLLMENT=%s\nDECISION_ASSISTANT_FOUNDER=%s\nASSIST_QUOTA_DATABASE=ai-assistant\nASSIST_AI_RUNTIME_SERVICE_ACCOUNT=ifyoumind-ai-runtime@%s.iam.gserviceaccount.com\n' "$ENROLL" "$ENROLL" "$P" > functions/.env.$P
rm -rf .firebase && firebase deploy --only functions:assistDecision --project $P --non-interactive
rm functions/.env.$P; unset ENROLL
node scripts/assist-release/verify.mjs after --hosting-version 2306dbb49121ddf2 --timeout 60 --others-sha $OTHERS --founder-allowance
```

**Rollback:** redeploy `423afb55` with the same commands **without** the `DECISION_ASSISTANT_FOUNDER` line; verify without `--founder-allowance`. The limit returns to 6 and counters are kept, so a day already past 6 is refused until it resets. The kill switch (§8.5) is unchanged. No IAM, database, secret or page change to undo.

**Note:** any later redeploy of `assistDecision` must include `DECISION_ASSISTANT_FOUNDER`, or the founder silently returns to 6.

### 10.1 Deployment record (2026-11-30, UTC)
**Authorization:** founder, "deploy the founder testing allowance, commit `be19c4e8`, as documented in PR #155".

| Step | Result |
|---|---|
| Commit (15:42) | `be19c4e8`, `functions/` tree `8114b728…`; later PR #155 commits are documentation only; Functions 154/154; compiled hashes as above |
| Quota hierarchy, emulator, real transaction, on this build | 200 concurrent requests from ten accounts, then sequential fill: exactly 50 granted (shared daily limit), no account past its own limit, month count and reservation consistent; a month count of 400 (spend cap) or 600 refuses. Plus the 4/4 allowance tests. The 600 monthly count cannot be reached first: the $1 cap binds at 400. The scratch test was not committed. |
| Founder identity | The single enrolled uid is a verified, enabled account under the operator's email (yes/no check; nothing printed) |
| Pre-flight | `verify.mjs` all pass; revision `00004-xep`; no allowance configured |
| Deploy (15:43:08 to 15:44:12) | `--only functions:assistDecision`, CLI 15.28.2. Revision **`assistdecision-00005-wug`**, build `f9d854cc-a0bc-45bd-a589-b006a68353a2`. Environment file removed |
| Post-deploy | `verify.mjs --founder-allowance` all pass: same account, one secret, 1 instance, 60 s, one enrolled person, allowance names that person, unauthenticated 401, IAM and rules unchanged, 35 other functions unchanged, Hosting `2306dbb49121ddf2` unchanged. Deployed source identical to `be19c4e8` (6 files) |
| Limits with the live settings | founder 20; any other id 6 and not enabled; shared 50 a day, 600 a month, 2,500 µ$ a question, $1 a month |
| Counters | Byte-for-byte unchanged by the deploy: founder 6 and all users 6 for 2026-11-30; November 6. So 14 more are available that day |
| Logs | No warnings or errors since the deploy |
| Rollback readiness | `423afb55` builds in a clean worktree; commands above (omit `DECISION_ASSISTANT_FOUNDER`) |
| **Not yet verified** | a signed-in question under the new allowance; any real-model answer |

**Source note:** the live function is built from `be19c4e8` on `claude/assist-founder-limit` (PR #155, not merged). Until it is merged into PR #148's branch, deploying from that branch would return the founder to 6.

## 11. Standing deploy procedure for `assistDecision` (current from 2026-11-30)
**Needs the founder's authorization for each deploy.** Live now: revision `assistdecision-00006-vaw`, built from `aec188b9` (§12).

**Source:** `claude/decision-assistant-prototype` at or after merge `1482a5428d8b82d89070dc149fb8f6c8a539c773` (PR #155). Before deploying, `functions/src/assist/assist-request.ts` must contain `userDayLimit` and `founderDay: 20`.

**Required settings** (a deploy replaces them all, so every one must be written): `ENABLE_DECISION_ASSISTANT`, `DECISION_ASSISTANT_ENROLLMENT`, **`DECISION_ASSISTANT_FOUNDER`**, `ASSIST_QUOTA_DATABASE`, `ASSIST_AI_RUNTIME_SERVICE_ACCOUNT`.

```
P=ifyoumind-473fe
# From a clean worktree of the commit being released, after npm ci in the root and in functions/.
npm --prefix functions test
grep -q 'founderDay: 20' functions/src/assist/assist-request.ts || echo "STOP: no founder allowance in this source"
HOSTING=<current live Hosting version>     # ec1cf353a993ff78 as of 2026-11-30 (§12)
node scripts/assist-release/verify.mjs after --hosting-version $HOSTING --founder-allowance   # --timeout defaults to 60

ENROLL=$(gcloud functions describe assistDecision --gen2 --region us-central1 --project $P --format='value(serviceConfig.environmentVariables.DECISION_ASSISTANT_ENROLLMENT)')
case "$ENROLL" in ''|*,*) echo "STOP: expected exactly one enrolled person";; esac
printf 'ENABLE_DECISION_ASSISTANT=true\nDECISION_ASSISTANT_ENROLLMENT=%s\nDECISION_ASSISTANT_FOUNDER=%s\nASSIST_QUOTA_DATABASE=ai-assistant\nASSIST_AI_RUNTIME_SERVICE_ACCOUNT=ifyoumind-ai-runtime@%s.iam.gserviceaccount.com\n' "$ENROLL" "$ENROLL" "$P" > functions/.env.$P
rm -rf .firebase && firebase deploy --only functions:assistDecision --project $P --non-interactive
rm functions/.env.$P; unset ENROLL
node scripts/assist-release/verify.mjs after --hosting-version $HOSTING --founder-allowance
```
- `verify.mjs --founder-allowance` fails if the allowance is missing or names anyone but the one enrolled person. Without the flag it fails if an allowance **is** set, so always pass it while the allowance is wanted.
- Add `--others-sha <fingerprint>` (printed by the first run) to the second run to prove no other function changed.
- Enrolling anyone else needs a revised procedure: this one assumes exactly one person.
- **Removing the allowance** is a deliberate act: deploy without the `DECISION_ASSISTANT_FOUNDER` line and verify without the flag (§10 rollback).

## 12. Conversation-direction release (issue #157), 2026-11-30
**Authorization:** founder "Issue #157 Founder-Only Release Authorization". **Provider/agent:** Anthropic / Claude Code (Sonnet 5.5). **Status:** deployed; **not yet verified in a signed-in conversation.**

| Item | Value |
|---|---|
| Reviewed change | PR #158 head `d82d8d89`; merged into this branch as `aec188b9` (merged tree identical to the reviewed one) |
| Function | `assistDecision` revision `assistdecision-00006-vaw` from `aec188b9`, 2026-11-30 18:47 UTC; only function deployed |
| Page | PR #159 (head `1a3dd393`, five files identical to `aec188b9`); `master` `7dc77b6f`; Hosting `ec1cf353a993ff78`; workflow run 46492457351 |
| Not released | PR #156 (visuals) |

**Gates before deploy:** no drift (`master` `d64c14ab`, this branch `de72f598`, live revision 00005-wug); production baseline all PASS. On the merge commit: functions 159/159, history 2/2, foundation suite pass, quota emulator 4/4, browser 285 passed / 15 skipped.
**Hosted CI before deploy:** none for this branch, because it conflicted with `master` in the four assistant page files. On PR #159, build and Hosting checks passed. QA attempt 1: 14 known screenshot failures **plus one** (`registration.spec.mjs` sign-up verification, mobile, ended on the sign-in page). It passed 15/15 repeated locally on the release source, and attempt 2 passed it, leaving only the 14. Treated as an intermittent test, unrelated to the assistant page; root cause not established.
**Hosted CI after deploy:** the first run on this branch **failed** in the fast web tests: `test/assist-history.test.mjs` imported TypeScript, which CI's Node 20 cannot do (local Node 22 could). Fixed test-only in `f1d2a88b`; `functions/src` and `src` equal `aec188b9`. On `f1d2a88b`: build and Hosting checks pass; QA 285 passed, 1 skipped, the 14 known screenshot failures only; assistant browser tests 8/8.
**After deploy:** `verify.mjs after --founder-allowance` all PASS; other 35 functions' fingerprint unchanged (`ed484a85…`); runtime account grants, environment variable names, secret version, memory, instance and timeout settings, and invoker unchanged; limits in source unchanged (6/day, founder 20/day, 50/day, 600/month, $1); counters not reset (10 for the day). `/`, `/pricing`, `/register`, `/privacy-policy`, `/assist` (signed out) read identically before and after with no page errors; ten public paths return 200.

**Rollback** (not exercised)
- **Page:** Firebase Hosting release history → roll back to `2306dbb49121ddf2`, then revert `7dc77b6f` on `master`, or the next push publishes it again.
- **Function:** redeploy from `be19c4e8` with §11 (keeps the founder allowance).
- Either can be done alone. A newer page with the older function only fails on a one-character answer.
- Kill switch: `firebase functions:delete assistDecision --region us-central1 --project ifyoumind-473fe --force`.

**Founder acceptance (open):** on `/assist`, ask the FoundersCard versus SELECT question with the $595 rate. Check that the assistant's question has its own answer box, that answering moves the decision forward, and that it does not repeat what you already said.
