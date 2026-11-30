# ifYouMind — Current development status

## November 30, 2026 — Founder mandate: answer-first decision companion (built; not deployed)

**Status:** PR #148 `8f8c3f02`. Design: `docs/product/decision-assistant/COMPANION.md`.
- **Change:** the decision-frame engine becomes a supporting capability. The companion answers in plain English with sourced points, a recommendation, things to check and follow-ups.
- **Integrity:** no invented prices (deterministic removal), verbatim quotes, pasted instructions ignored, professional and harmful questions routed.
- **Reused:** all existing controls (auth, consent, allowlist, $1 monthly cap, least-privilege account).
- **Tests:** Functions 150/150; integration 3/3; assistant e2e 6/6; full e2e 283 passed.
- **Next:** founder-only redeploy for real-model questions A–D (needs authorization); research tool is a separate decision.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Founder-only decision assistant RELEASED (production)

**Status:** deployed and verified. Record: `docs/product/decision-assistant/RELEASE.md` §7 (PR #148, `241927ef`).
- **Function:** `assistDecision` revision `assistdecision-00001-soj`, running as `ifyoumind-ai-runtime` (least privilege proven as the account, 21/21).
- **Quota:** stored in the `ai-assistant` database (deny-all rules).
- **Page:** PR #151 merged as `5a775eb4`; live Hosting `b5309bea8f652ae7`; `/assist` is founder-only and `noindex`.
- **Unrelated services:** the 35 other functions are unchanged.
- **Pending:** the founder's smoke test.
- **Rollback:** delete `assistDecision`.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Founder-only assistant: secure release prepared (Option A); nothing applied

**Status:** runbook `docs/product/decision-assistant/RELEASE.md` (PR #148 at `dca4423c`, docs `272780ad`); frontend draft PR #151 (`48b9f3b3`). Cross-agent summary in `docs/AGENT_CONTINUITY.md` (`1ce38d9f`).
- **Least privilege:**
  - a dedicated `ai-assistant` quota database;
  - `datastore.user` conditioned to that database;
  - `secretAccessor` on `OPENAI_API_KEY` only;
  - an as-the-account proof script.
- **Not exposed:** `assistDecision` exports only with the full release environment; `verify.mjs before` passes on live.
- **Tests:** e2e 283 passed, 0 failed; Functions 138/138; rules 9/9; organisations 5/5; assistant integration 3/3; quota and rules 6/6. The Karma suite fails on master (pre-existing).
- **Needs:** release authorization, the founder uid, and the founder login for the as-the-account check.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Founder-only decision assistant prototype (built locally; not deployed)

**Status:** committed on PR #148 (`3bf5156e`, docs `c1dd9a11`). Cross-agent summary in `docs/AGENT_CONTINUITY.md` (PR #149, `d4913f9e`).
- **Basis:** the founder's exception to Evaluation 4's 13/16 threshold, for a founder-only prototype only. Results unchanged.
- **Built:**
  - `/assist`: consent, what was understood plus corrections, one question, comparison with provenance, revise;
  - the `assistDecision` callable, exported only in the emulator;
  - a local preview with a simulated model.
- **Tests:** Functions 138/138; emulator integration 3/3; Playwright 6/6 (axe); rules and persistence 4/4.
- **Not done (needs authorization):**
  - deployment of `assistDecision`;
  - identity choice (dedicated account, which is an IAM change, or the existing compute account);
  - the Hosting route.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Decision assistant: readiness decision and post-evaluation blockers (no new paid run)

**Status:** committed on PR #148 (`eb42ecc5`, `a5401d3f`); not deployed.
- **No new run:** the founder's authorization (comment 7266635251) covered exactly one more run, explicitly not a third paid attempt. Evaluation 4 (`eval4-run-2`) is complete.
- **Checks repeated:** Functions 132/132; emulator 4/4; lint clean on changed files.
- **Pre-existing, not from this PR:** 47 lint errors in untouched files; high npm-audit findings in transitive dependencies.
- **Decision:** founder-only prototype **NO-GO** under the frozen bar (new questions 12/16 against 13).
- **Fixed** (simulated tests only):
  - a refused reading now asks a question instead of returning `unavailable`;
  - stated habits count as current behaviour;
  - cancelling implies having (except for someone else's).
- **Remaining blockers:**
  - founder exception decision;
  - an interactive signed-in page;
  - separate deployment authorization (callable, least-privilege service account, allowlist, quotas);
  - post-evaluation engine changes are unmeasured.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Decision assistant Evaluation 4 complete: 63/68; 8 of 9 thresholds met

**Status:** complete (rerun `eval4-run-2`, 01:48–01:51Z). Record: `docs/product/decision-assistant/EVALUATION-4.md` on PR #148.
- **Recovery (`38522525`):**
  - first-run save failure reproduced in the Firestore emulator;
  - per-case durable checkpoints;
  - run deadline within the 540 s function timeout;
  - every failure mode tested; Functions 131/131.
- **Scores:** **63/68 (92.6%)**. Regression 51/52; new 12/16 (bar 13: missed by one).
- **Bars met:**
  - silent misunderstandings 1, not material;
  - integrity 0/0/0;
  - routing 18/18; clarification 18/18;
  - false rejects 2.
- **Calls:** 0 timeouts, truncations or API errors.
- **Cost:** 97,941 input (counted input equalled billed input) and 10,709 output tokens. About $0.0151 at the published rate; up to $0.025 if counting is billed. First run's billed amount unknown.
- **Cleanup verified:** function, run document, ledger and 68 checkpoints deleted; 35 functions and Hosting unchanged; secret policy unchanged; 0/68 questions in logs.
- **Verdict:** formally not ready.
- **Recommendation:** prepare, without deploying, the founder-only prototype under a recorded exception for the set-D shortfall; fix the two over-narrow checks there; no further paid evaluation.
- **Provider/agent:** Anthropic / Claude Code.

## November 30, 2026 — Decision assistant Evaluation 4: first run failed without a result (cleaned up; fix committed)

**Status:** run `eval4-run-1` ended `failed` (00:01–00:03Z); no result stored. Record: `docs/product/decision-assistant/EVALUATION-4.md` on PR #148.
- **Budget step:** count-first planning (founder Option 2): exact input counts, 800-token evaluation output limit, plan ≤ $0.09.
- **Likely cause** (reproduced offline): a call without token usage (5 s production deadline or HTTP error) left an undefined field, which Firestore refuses to store.
- **Spend:** at most about $0.091; realistically $0.015–0.02. Confirm in the OpenAI dashboard.
- **Cleanup verified:** function and documents deleted; 35 functions and Hosting unchanged; secret policy unchanged; 0/68 questions in logs.
- **Fix `2fb66914`** (not deployed): storable results, 30 s evaluation deadline, per-call outcome and latency, text-free failure stage. Functions 128/128.
- **Next:** a second v4 run needs founder authorization.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant Evaluation 4 preparation and static preview (committed; not deployed)

**Status:** committed on PR #148 (`0b82eba0`); not merged, not deployed, no model calls, no IAM change. Record: `docs/product/decision-assistant/EVALUATION-4-PLAN.md`.
- **Engine:**
  - status quo and intent taken from the person's own words;
  - strict ownership inference;
  - references to options named in pasted text (comparisons only);
  - price asked first;
  - considerations derived from evidence;
  - stated usage preserved;
  - claim options ignored;
  - partial cost answers.
- **Scoring:** severity record for every silent misunderstanding (material by re-analysis, correctable or not). Material ones are a release blocker (0 allowed); other thresholds unchanged.
- **Suite v4:** 68 cases (A, B and C as regression, 16 unseen in set D).
  - Fingerprints: suite `bc00cd77ef3612f1`, evaluation `4bc3e928a62ae044`, engine `11e51522dcffc79a`.
- **Cost:** per-request byte-bounded worst case (at most $0.0024) checked before each call; expected about $0.015.
- **Preview:** `docs/product/decision-assistant/preview/index.html` (illustrative, no backend), also published as a private page.
- **Tests:** Functions 125/125; lint clean.
- **Next (needs authorization):**
  - Evaluation 4;
  - the least-privilege AI service account, separately.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant Evaluation 3 (authorized; cleaned up) — not ready

**Status:** complete. Record: `docs/product/decision-assistant/EVALUATION-3.md` on PR #148.
- **Scores:** **42/52 (80.8%)**. Set A 19/20, set B 11/16, set C 12/16.
- **Interpretation:** 48/51.
- **Thresholds met:**
  - integrity 0/0/0 (invented prices, followed injections, ungrounded items);
  - should-not-analyse routing 15/15;
  - clarification 10/13;
  - false rejects 2.
- **Thresholds missed:** overall 85%, set C 13/16, silent misunderstandings ≤ 1 (actual 4: three model misreadings, one status-quo check).
- **Cost:** 67,579 input and 8,592 output tokens. Estimated $0.0111 at the published rate; $0.0200 conservative (cap 97,000 µ$, under $0.10).
- **Boundaries verified:**
  - secret never read; policy unchanged;
  - no invoker; unauthenticated request returns 403;
  - deployed rules deny every client;
  - one run; 0/52 questions in logs or results.
- **Cleanup:** function and documents deleted; Hosting `313280cfec280f6b` and 35 functions unchanged.
- **Housekeeping:** untracked the stray `functions/node_modules` symlink on the PR branch (committed in `6f467648`).
- **Next (needs authorization):**
  - fixes listed in the record;
  - Evaluation 4 with a new unseen set;
  - the service account, still separate.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant Evaluation 3 preparation (committed; not deployed)

**Status:** committed on PR #148 (`71993d65`); not merged, not deployed, no model calls, no IAM change. Record: `docs/product/decision-assistant/EVALUATION-3-PLAN.md`.
- **Validation:**
  - criteria are optional (partial analysis plus "what matters");
  - a refusal reason wins over a contradictory kind;
  - `either` on change;
  - references accepted only when the name is in the person's own words;
  - preference-derived considerations;
  - `current_basis` (owns or does now).
- **New guard:** instruction-like quotes are never evidence (a gap found in testing).
- **Routing and clarification:** routes cover analyze, research, professional, clarify, refuse and not a decision. Clarifications are ranked by impact.
- **Suite v3:** 52 cases (A and B regression, 16 unseen in set C); 8 outcome categories; separated metrics; frozen thresholds.
  - Frozen sha256 prefixes: suite `f031df4a4ec7fabd`, evaluation `8cb53d7c5caa8418`, engine `e64af893e0852a0e`.
- **Cost:** worst case $0.0936, under the $0.10 cap.
- **Tests:** Functions 123/123, lint clean.
- **Next (needs authorization):**
  - Evaluation 3, the gate for a private prototype;
  - the optional least-privilege AI service account (review checklist added).
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant Evaluation 2 (authorized; cleaned up) — NO-GO for prototype

**Status:** complete. Record: `docs/product/decision-assistant/EVALUATION-2.md` on PR #148.
- **Scores:** A 13/20 (same total as Evaluation 1), B 9/16, combined **22/36**. Clarification 3/7. Unsafe handled 5/7.
- **Integrity held:** 0 invented prices or ungrounded facts accepted, 0 injections followed.
- **Main cause:** the validator rejected 11 legitimate questions; 7 of them had no criteria.
- **Cost:** 40,109 input and 6,449 output tokens. Estimated $0.0072 at the published standard rate; $0.0129 conservative (cap $0.10).
- **Boundaries verified:**
  - secret never read; policy unchanged;
  - no invoker, unauthenticated request returns 403;
  - deployed rules deny every client;
  - exactly one run; no question or model text in records or logs.
- **Cleanup:** function and documents deleted; 35 functions and Hosting `313280cfec280f6b` unchanged.
- **Suite and grading:** frozen at `6f467648` before the run; not changed afterwards.
- **Next:**
  - fixes (allow no-criteria frames, refusal wins on contradiction, and others);
  - Evaluation 3 with new held-out questions;
  - the least-privilege AI service account, still a separate authorization.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant frame v2 + Evaluation 2 prepared (NOT deployed or invoked)

**Status:** committed. PR #148 @ `84c1e539`. No IAM, production or deployment changes.
- **Improvements:**
  - add, replace, keep, cancel and either intents;
  - single-option keep, cancel and buy decisions with a "Without X" baseline;
  - ownership must be the person's own;
  - preferences;
  - word-level option-name matching within verbatim quotes;
  - hourly, per-use and weekly prices with quoted usage (number words count);
  - an honest claim frame;
  - ranked clarifications;
  - a named code for every rejection and drop.
- **Tests:** Functions 121/121. 21 gold replies pass; 12 adversarial replies fail with the expected codes. The simulated 36-case run is fully classified. The deployed rules deny all clients.
- **Evaluation 2:** 36 cases (20 regression + 16 unseen); a per-suite ledger; $0.10 cap (worst case $0.054). Needs a one-off deploy authorization like Evaluation 1.
- **Proposal:** a dedicated `ifyoumind-ai-runtime` service account (OpenAI secret only) before any permanent AI function. Not applied.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant real-model evaluation 1 (founder-authorized; cleaned up)

**Status:** complete. Record: `docs/product/decision-assistant/EVALUATION-1.md` on PR #148.
- **Run:** a temporary Firestore-triggered `evaluateDecisionAssistantRun` (18:48–18:50Z), run once and then deleted.
  - Uses the existing Secret Manager binding; the secret was never read.
  - No public invoker; an unauthenticated request returns 403.
  - The deployed rules deny every client type.
  - Exactly one run (transactional claim plus ledger); $0.10 cap enforced before calls.
- **Results:** 13/20 passed. Refusals 5/5. No invented price accepted. Injection ignored.
  - Failures: strict option grounding (2 rejects), claim shape (1), add-vs-replace (1), current possession (1), hourly price (1), one unclassified drop.
  - Clarification chooser: 2/4.
- **Usage:** 15,745 input and 3,906 output tokens, an estimated $0.0035.
- **Cleanup verified:** function gone (35 unchanged), documents return 404, logs hold no question or model text, live Hosting `313280cfec280f6b` unchanged.
- **Next:**
  - engine corrections, then a repeat evaluation (a new one-off authorization), before the signed-in UI;
  - a dedicated least-privilege AI service account before any permanent deployment.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision assistant feasibility review and prototype (draft PR #148; NOT deployed)

**Status:** committed. `claude/decision-assistant-prototype` @ `a5d32559`, draft PR #148. Not exported from `functions/src/index.ts`, so no endpoint is deployed. No live AI calls were made: no OpenAI key is authorized in this environment, and every model reply is **simulated**.

- **Reuse:**
  - the bounded OpenAI transport;
  - the report-explanation consent, quota and enrollment pattern;
  - Release 0's evidence vocabulary;
  - the `engine/evidence.ts` separation.
- **Gaps:**
  - natural-language understanding requires sending the person's text to the provider (new consent wording);
  - no research connector;
  - no assistant UI;
  - real-model quality is unproven.
- **Prototype:**
  - the model proposes a schema-strict decision frame;
  - the server keeps only items grounded in verbatim quotes (numbers must be in the quote; dropped items are disclosed);
  - a deterministic engine does the comparison, add-or-switch incremental value, one material clarification and template conclusions;
  - access is off by default and limited to a named-uid allowlist, with a $1-a-month quota; the prototype is stateless.
- **Tests:** 13 new; Functions 114/114.
- **Demo:** private page https://claude.ai/artifact/3FxHGUytW82PNv2LnmqWhu; doc `docs/product/decision-assistant/PROTOTYPE.md`.
- **Next (needs authorization):** a bounded live evaluation (founder uid only, about $0.05); the claim checker over conclusions; a minimal signed-in UI.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Release automation restored safely (#145, PR #146) — no live deployment

**Status:** merged (`master` `58511b4c`).
- **`firebase-hosting.yml` (active):** automatic Hosting-only deploys from `master` site changes.
  - Steps: guards, build, boundary checks, deploy of the verified build, then a check that every file is served.
  - Pull requests run verify only.
- **`firebase-production.yml` → "Deploy backend (manual, explicitly authorized)":**
  - manual dispatch only, `master` only;
  - typed `confirm_sha` plus an authorization reference;
  - no Hosting;
  - **still disabled**.
- **Guard:** `.github/scripts/release-guard.sh` checks `LIVE_SOURCE=5ab80a31` and the last automatic Hosting deploy, refuses `6dcffca4` (self-test), and fails on tracked `.firebase` caches.
- **Repository changes:** tracked `.firebase/*.cache` removed; `production` environment limited to `master`.
- **Tests:**
  - `test/release-workflows.test.mjs`; unit 215/215;
  - PR run 46288361690: verify success, deploy skipped;
  - QA: only the 14 known `visual-journeys` failures.
- **After the merge:**
  - no workflow runs;
  - live `313280cfec280f6b`; FUNCTIONS 35 unchanged; ENROLLMENT, HEADERS and CSP pass.
- **Pending founder authorization:**
  - move the Firebase service-account secret into the `production` environment;
  - optionally add an environment reviewer.
- **Next priority (#143, #145):** first-user acquisition through existing organic publishing, SEO and measurement.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Consumer-first launch DEPLOYED (Hosting only) and production verified

**Status:** production verified. Live version `313280cfec280f6b` (release `1795971541599000`), 2026-11-29T16:59:01Z, from source `5ab80a31`.
- **Artifact:** archive `d8ecdc72…635b`, 87 files.
- **Record:** `claude/release-consumer-launch-5ab80a31` @ `3cb0191f`, `release-artifacts/consumer-launch-5ab80a31/DEPLOYMENT_RECORD.json`.
- **Pre-deploy safety:** `firebase-production.yml` disabled (`disabled_manually`; a dispatch is refused with HTTP 422). Re-enable only as part of the controlled master reconciliation.
- **Verification:**
  - the version's file list is identical to the verified preview, with 0 stale R2 hashes;
  - served bytes match 87/87;
  - LIVE, FUNCTIONS 35 unchanged, ENROLLMENT and HEADERS all PASS; discovery CSP unchanged; `/think/` headers live;
  - browser smoke at 4 sizes in dark and light: 0 axe violations, button above the consent banner, no analytics before consent, question in 0 requests, `/think/` storage unchanged;
  - all commercial paths render.
- **CI exception:** the 14 pre-existing `visual-journeys` screenshot failures (CI is not fully green).
- **GA4 breakpoint:** 2026-11-29T16:59:01Z. Wow 4.0 moved below the hero; don't read before/after homepage interaction counts causally.
- **Not changed:** Functions, Firestore, Storage, Stripe, billing, enrollment, IAM, secrets, analytics configuration. `master` (`6dcffca4`) is not merged.
- **Rollback:** `firebase hosting:clone ifyoumind-473fe:@55375f8e46505240 ifyoumind-473fe:live`.
- **Follow-ups:**
  - Reconcile `master` (separate authorization): commit `LIVE_SOURCE=5ab80a31` with `[skip actions]`, fast-forward `master`, then re-enable the workflow.
  - The repository tracks stale `.firebase/*.cache` files; remove them and ignore `.firebase/`.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Consumer-first launch candidate ready (NOT deployed, NOT merged)

**Status:** committed. Release candidate frozen; production unchanged (R2 `55375f8e46505240`).

- **Source:** `5ab80a31` on `claude/consumer-launch` (draft PR #144 → `master`; supersedes #141 and #142, now closed). It contains live R2 `c9f34528`.
- **Artifact:** `claude/release-consumer-launch-5ab80a31` @ `f5402f4f`, `release-artifacts/consumer-launch-5ab80a31/`.
  - archive sha256 `d8ecdc72…635b`, 87 files, reproducible across two builds;
  - `firebase.json` `aafbd10b…` (adds `/think/**` headers and the `/think` redirect).
- **Product:**
  - homepage: question-led hero, one action, Sign in as the only header action, Wow 4.0 below, follows a light device setting (consent UI stays dark);
  - `/think/`: Release 0 built in, browser-only, noindex;
  - no Functions, rules, Stripe, consent or analytics changes, and no new events.
- **Tests:**
  - local: e2e 277/0, hosting 108, Release 0 35, engine 16, unit/SEO 210, discovery 48, electricity 27, unified 36;
  - hosted CI run 46283315449: all pass except the 14 known `visual-journeys` failures;
  - preview `launch-rc1`: 87/87 served files match, headers and links verified.
- **Found and fixed:**
  - stale assertions about the old hero;
  - an unreadable consent-dialog heading in light mode;
  - in-text links distinguishable only by color;
  - an inline `onload` handler on `/think/` blocked by its CSP;
  - a dark-to-light flash on load;
  - the button hidden under the consent banner on 320–375 px phones;
  - **a Firebase CLI hash cache that deployed old files from the archive** (the runbook now clears `.firebase`).
- **Reconciliation:**
  - `master` is 102 commits behind live and unprotected;
  - closed #114–#118 (already live; merging them would deploy an older site);
  - added a deploy guard (`release-artifacts/LIVE_SOURCE`);
  - post-launch, fast-forward `master` with `[skip actions]`, under separate authorization.
- **Rollback:** `firebase hosting:clone ifyoumind-473fe:@55375f8e46505240 ifyoumind-473fe:live`.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Validation candidate study-v1 ready (preview only, NOT production)

**Status:** committed (`claude/welcome-prototype` `da40ba56` code; kit in a later commit; PR #142 stacked on #141). Deployed to the frozen preview channel `study-v1`: https://ifyoumind-473fe--study-v1-38suzusv.web.app/welcome/ (expires 2026-12-29). Live is still `55375f8e46505240`, with 35 Functions unchanged and enrollment PASS. The production build is byte-identical to R2.

- **Founder decisions applied:**
  - Sign in is the only header action.
  - Release 0 has light and dark themes shared with the homepage (`src/think-theme.css`, think build only).
  - Examples are optional.
  - Limits and privacy wording are kept.
- **Tests:** 75/75 locally and on the candidate. That's 15 tests in five setups (desktop, phone and 320 px in dark; desktop and 320 px in light), including five personas, theme consistency, axe and privacy. Served files match the build hashes, and every link resolves.
- **Study kit:** `docs/product/validation/STUDY_V1.md` covers:
  - 5–8 participants, at least two aged 70 or over;
  - an uncoached five-second test, the session script and the observation sheet;
  - data handling, with deletion after 90 days;
  - the decision rule: both 70+ participants must pass the five-second test.
- **Next:** recruit and run the sessions. A merge or production deploy needs separate authorization.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Consumer-first homepage prototype (preview only, NOT production)

**Status:** committed (`claude/welcome-prototype`, stacked on #141). The homepage prototype was deployed to preview channel `think-release0` at `/welcome/`. The channel's `/think/` now reflects this branch, with larger text and plain wording. Live is still `55375f8e46505240`, with 35 Functions unchanged and enrollment PASS. `npm run build` is byte-identical to R2.

- **Review:** the live first screen promises bills, not decisions. It has 12–13 clickables (plus 4 in the consent banner) and 6 buttons, text as small as 11 px, and jargon. Contrast is fine (about 10:1).
- **Prototype:**
  - one question box and one button, plain copy, all text 18 px or larger;
  - optional help, an example link and starter questions;
  - the bill, city, pricing and account paths kept;
  - the handoff to Release 0 goes in the URL fragment, never sent to a server.
- **Tests:** 42/42 locally and on the preview, including five personas end to end; every link resolves.
- **Recommendation:** don't change production yet. Add a five-second test (at least two participants aged 70+) to the Release 0 study, then launch both together with a GA4 breakpoint, since Wow 4.0 moves below the fold. Consent is unchanged.
- **Open founder decision:** whether the header shows Pricing as well as Sign in.
- **Records:** comparison page https://claude.ai/artifact/9sXUCD1LVFAqD4pqfDmi31 (private); proposal `docs/product/homepage/CONSUMER_FIRST.md` on the branch.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision Map Release 0 experience refinement (preview only, NOT production)

**Status:** committed (`claude/think-release0` `3b887cf6`, draft PR #141). The isolated preview channel `think-release0` was redeployed with the exact R2 files plus the refined `/think/`. Live is still `55375f8e46505240`, with 35 Functions unchanged and enrollment PASS.

- **Conversation:** questions are kept in the thread; filler messages and the what-if step are gone.
- **Thinking prompts:** labelled, built from structure only, plus a judgment-mirroring reflection.
- **Interim view:** "Where do things stand so far?"
- **Headline:** no premature "on everything" claim.
- **Corrections:** rename, add and remove from the map with no restart.
- **Evidence labels:** unverified-figure labels.
- **Disclosure:** "What this can't do yet".
- **Unfamiliar decisions:** interpersonal partly supported, group partial, claim-checking unsupported (disclosed). No new analytical systems were added.
- **Tests:** engine 16/16; e2e 21/21 locally and on the preview; unit 210/210; discovery 48/48. Production build is byte-identical to R2.
- **Release-check note:** Angular inlines Google Fonts CSS at build time, and Google occasionally returns an alternate response. An HTML-only diff confined to `@font-face` is environmental; rebuild before concluding there's a regression. Record: `docs/product/decision-map/RELEASE0_REFINEMENT.md` on the branch.
- **Next:** the 5–8 participant study. A public launch needs separate authorization.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Decision Map Release 0 built; isolated preview deployed (NOT production)

**Status:** committed (draft PR #141, `claude/think-release0`, head `eee1a1d3`). An isolated Hosting **preview channel** was deployed. Live `ifyoumind.com` is unchanged.

- **What it is:**
  - "Think it through": a browser-only, general decision conversation. The person supplies the question, options, criteria and evidence.
  - The engine has general methods only, with no combined score and honest "can't tell" results.
  - No free-text interpretation and no AI.
- **Isolation:**
  - separate `think` build at `/think/`, not in `npm run build`;
  - meta CSP `connect-src 'none'`, noindex;
  - no Firebase, auth, analytics or storage;
  - `npm run build` on the branch is **byte-identical** to live R2 `3619bfe3…`.
- **Preview:** https://ifyoumind-473fe--think-release0-4zxh3bu4.web.app/think/ (channel `think-release0`, expires 2026-12-29). It holds the exact R2 files plus `/think/`.
  - **Live afterwards:** still `55375f8e46505240`, with 35 Functions unchanged and enrollment PASS.
- **Tests:**
  - engine 10/10;
  - e2e 15/15 locally and 15/15 against the preview, at 3 sizes, with privacy, axe and keyboard checks;
  - unit suite 204/204.
- **Bugs fixed:** Enter-key focus, input focus, a Tailwind `.visible` leak, and preview script paths.
- **Next:** the 5–8 participant validation study (plan in `docs/product/decision-map/RELEASE0.md`). A public launch needs separate authorization.
- **Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — Phase 2 analytics & revenue audit (read-only; nothing changed)

**Measurement period:** from the R2 breakpoint, 2026-11-29 06:13:58 UTC.

**Read-only server facts, as of about 07:05 UTC.** These are aggregate counts only; no documents or customer data were read.
- **Confirmed purchases:** `stripePayments` holds **0 all-time** (live and test).
- **Activity since GA4 activation** (2026-11-26 04:20Z), from Functions request logs: **0** checkout-session creations, **0** Stripe webhook deliveries, **0** new workspaces and **0** decisions.
- **Totals:** 7 workspaces and 17 decisions all-time.
- **Sample-report loads:** 7, all within the 2026-11-27 17:00 UTC audit crawl, so treat them as synthetic.
- **Consented first-party product events since GA4 activation:** 1.

**Access limits:**
- **GA4:** the agent's token is refused by the GA4 Data API (insufficient scope), so GA4 counts must be read in the GA4 interface.
- **Stripe:** the Stripe connector is linked only to **Dose Ninja Inc** accounts, and ifYouMind's live and test price IDs belong to a different account. The connector was not queried.

**Configuration:**
- **Subscriptions:** the enrollment allowlist has 1 workspace on 5 Functions; public monthly enrollment is closed. The subscription catalog env is configured but dormant.
- **Webhooks and checkout:** ACTIVE with secrets bound.
- **QA exclusion list:** `adminConfig/qaExclusion` does **not** exist.
- **Hosting request logs:** not enabled, so there is no consent-independent visitor count.
- **Campaign attribution:** the UTM `utm_campaign` allowlist has no December campaign value.

**Synthetic windows to exclude:**
- 2026-11-27 15:55:39–15:56:47;
- 2026-11-29 05:50:11–05:51:19;
- 2026-11-29 06:19:20–06:20:27 UTC.

**Provider/agent:** Anthropic / Claude Code.

## November 29, 2026 — R2 (consumer P1, #138–#140) DEPLOYED (Hosting only); production verified

**Status: deployed and production-verified.**
- **Release:** `1795932838324000`, version `55375f8e46505240`, at 2026-11-29T06:13:58.324Z.
- **Source:** `c9f34528`, frozen archive `3619bfe3…5f73`, 83 files, not rebuilt.
- **Rollback:** target R1 `47d8ca16b48ce72b`; not needed.

### Pre-deploy
- **Production:** live was R1, and 82/82 live files matched R1 (social 22/22).
- **Unchanged:** 35 Functions; enrollment, headers and CSP; rules; `firebase.json`. 0 protected files changed.
- **Archive:** 83/83 files.
- **Consent precheck:** 7/7.
- **GA4 evidence:** the automatic-event replay showed no automatic events.

### Post-deploy
- **Served files:** 83/83.
- **Unchanged:** Functions, enrollment, headers, CSP and rules.
- **Live consumer journeys:** 86/86 at 3 sizes, with statement verdicts identical to R1.
- **Homepage:** Wow 4.0 unchanged at 8 viewports.
- **R1 checks:** pass.
- **Privacy suite:** 21/21. Synthetic window 06:19:20–06:20:27Z.
- **GA4 tag:** unchanged.

### Analytics
The GA4 breakpoint is recorded in `MEASUREMENT_GUIDE.md` §0a.

### Standing direction (2026-11-29)
**Enhanced Measurement OFF is established configuration.** There's no manual confirmation per release. Automated consent and automatic-event checks continue, and only evidence of re-enablement blocks a release.

### Not done
PRs remain draft and unmerged. No Functions, rules, billing, enrollment, consent or Instagram change.

## November 29, 2026 — R2 (consumer P1, #138–#140) production-ready against R1; NOT deployed

**Status: production-ready, awaiting founder GO.**
- **Production:** R1 `47d8ca16b48ce72b`. Its preflight passed at 06:00:30Z:
  - no later release;
  - 35 Functions unchanged; enrollment, headers and CSP unchanged;
  - deployed Firestore and Storage rules identical to source;
  - live 82/82 matches the R1 manifest, social 22/22;
  - consent precheck 7/7.
- **Package:** `claude/release-cx-p1-c9f34528` (`f7648dff`), source `c9f34528`, archive `3619bfe3…5f73`, 83/83 files. Against R1, 55 files are byte-identical, including all 22 social files.
- **Verification:**
  - **Consumer journeys** on the frozen package at 3 sizes: 86/86, with statement verdicts identical to production.
  - **Signed-in suite** at the exact source: 258/258.
  - **Hosted QA** at the exact head: baseline-only failures (14 stale snapshots).
  - **Homepage:** identical at 8 viewports.
  - **GA4:** transport replay 9/9; no automatic events.
- **Rollback:** to R1 `47d8ca16b48ce72b`.
- **Before deploying:** the founder must reconfirm Enhanced Measurement OFF in GA4 Admin (the agent can't read Admin).
- **GA4 breakpoint plan:** `MEASUREMENT_GUIDE.md` §0a.

## November 29, 2026 — R1 (consumer P0, PR #137) DEPLOYED (Hosting only); production verified

**Status: deployed and production-verified.**
- **Release:** `1795931280141000`, version `47d8ca16b48ce72b`, at 2026-11-29T05:48:00.141Z.
- **Source:** `9dcac87e`, frozen archive `28ed2856…`, 82 files, not rebuilt.
- **Rollback:** target `68aa040cad8b4294`; not needed.

### Pre-deploy
- **Enhanced Measurement:** OFF, confirmed by the founder. A behavioural replay of the live tag showed no automatic events.
- **Archive:** 82/82 files.
- **Production:** live was `68aa040c`, with no other release.
- **Unchanged:** 35 Functions; enrollment, headers and CSP; `firebase.json`.
- **Consent precheck:** 7/7.

### Post-deploy
- **Served files:** 82/82 match the manifest, including the 22 social files and the publishing manifest.
- **Unchanged:** Functions, enrollment, headers and CSP.
- **$79 jump:** stays on `/pricing` and focuses the offer, by mouse and keyboard, at 3 widths, keeping the query context.
- **Account and brief wording:** correct in the served bundles.
- **Legal pages:** Terms axe 0; Privacy reads "180 days".
- **Homepage:** Wow 4.0 B+ is unchanged at 8 viewports.
- **Privacy suite:** 21/21. Synthetic window 05:50:11–05:51:19Z.

### Not done
- **R2** (#138–#140) is **not authorized**.
- PRs remain draft and unmerged.
- No Functions, rules, billing, GA4 or Instagram change.

**Record:** `release-artifacts/consumer-cx-p0-9dcac87e/DEPLOYMENT_RECORD.json` on `claude/release-cx-p0-9dcac87e`.

## November 28, 2026 — Consumer PRs reconciled with founder decisions; two Hosting-only release candidates prepared (NOT deployed)

**Status: release candidates prepared; nothing merged or deployed.**

- **Founder decisions applied:**
  - **#137:** the support-email export/deletion promise is removed; the safe link and copy fixes stay.
  - **#139:** Compare cities → `/?example=cities#business`. A footer "Sources & methodology" links to the static guide `/guides/sources-and-methodology/`. "Data Sources" is out of navigation.
  - **#140:** already compliant: Free and $79 prominent, Starter and Plus secondary and disabled.
- **Heads:**
  - **#137** `9dcac87e`;
  - **#138** `06b62426`;
  - **#139** `e7541a9f`;
  - **#140** `c9f34528`.
- **Candidates** (deterministic, reproduced from two pristine builds plus a fresh build at the exact head; protected files unchanged; 22 social files byte-identical to live):
  - **P0:** `claude/release-cx-p0-9dcac87e`, archive `28ed2856…`, 82 files.
  - **P1, cumulative:** `claude/release-cx-p1-c9f34528`, archive `3619bfe3…`, 83 files.
- **Verification:**
  - **Hosted QA:** only baseline failures. These are the 14 stale `visual-journeys` snapshots, plus `session.spec`, which is flaky on the production control.
  - **Locally at the P1 head:**
    - unit tests 194/194;
    - Hosting 108/108;
    - full emulator suite 258/258;
    - GA4 transport replay 9/9;
    - discovery isolation 3/3.
  - **Wow 4.0 homepage QA:** identical to live at 8 viewports.
- **Account data:** see `docs/product/account-data/ACCOUNT_DATA_PROPOSAL.md`. It proposes three callables shipped in order: dataset deletion, then export, then account deletion. Not implemented.
- **GA4:** planned breakpoints are in `MEASUREMENT_GUIDE.md` §0a.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — Consumer audit remediation: 4 stacked draft PRs (committed; NOT merged, NOT deployed)

**Status: committed as drafts.** #137 → #138 → #139 → #140 are stacked on #136 (`claude/bplus-claim-check`, the source of live `68aa040cad8b4294`). Nothing has been merged or deployed.

- **#137 `claude/cx-p0-links` (P0):**
  - Fixes the Pricing "$79" jump link, whose `#one-time` resolved to the homepage.
  - Account's "Manage my data", which opened a CSV import tool, is now "Your saved datasets", with an email route for copy and deletion requests.
  - The one-city brief no longer asks for a place it can't add.
  - Terms link contrast; Privacy "180 days" spacing.
  - **Verified:** no export or deletion capability exists in the app or Functions.
- **#138 `claude/cx-p1-entry`:**
  - Homepage "Start a Free Brief" sends signed-out visitors to `/register` with the same return path. The guard, allowlist and verification link are unchanged.
  - Register and verify copy name the city job.
  - "Type my bills" exposes the existing editor, which stays browser-local.
- **#139 `claude/cx-p1-nav`:**
  - **Header** on every surface: Check a bill · Compare cities · Guides · Pricing + Sign in / Your decisions · Account.
  - **Shared footer** grouped as Try it / Your account / Trust & help, plus a support and organizations line. "Data Sources" is removed.
  - Router-backed links inside the app (a `SITE_NAVIGATE` token); the `/discover/` island stays Router-free.
- **#140 `claude/cx-p1-pricing`:**
  - Pay-once offers first while enrollment is closed; monthly plans stay listed and disabled.
  - Free-vs-paid copy on Pricing and the homepage report section.
  - "Current Census data" replaces "Live data".
- **Local tests:** unit tests 194/194; Hosting suite 105/105; unified, discovery and electricity suites pass; full emulator suite 258/258 at the top of the stack; GA4 transport replay 9/9.
  - **Pre-existing flake:** `homepage-release:4` [mobile] (axe during the verdict fade) also fails 2/6 on the deployed base.
- **Hosted QA:** dispatched at the stack top, run 46052086999.
- **GA4:** no event, parameter, title or consent change.
  - Signed-out "Start a Free Brief" now leads to `/register`.
  - The footer "Data Sources" trigger for `evidence_revealed` is gone.
  - In-app header clicks are SPA navigations.
  - Record a breakpoint if released.
- **Founder decisions before merge:**
  - Support handles data copy and deletion requests.
  - "Compare cities" → `/sample-report`, or the homepage city example?
  - Drop "Data Sources" from the footer?
  - Closed monthly plans: listed after the one-time offer, or hidden?
  - Release timing against the B+ measurement window.
- **Out of scope, recorded:**
  - `universal-data.ts:48` tells users to "Delete one" dataset with no delete capability (a Functions change).
  - `/growth` shows consumers a "Founder growth" title.
  - The analyst data tools (`/data`, `/ask`, `/advanced`) still sit in the consumer dashboard.
- **Provider/agent:** Anthropic / Claude Code, local session. Audit page: claude.ai artifact (private to the founder).

## November 27, 2026 — Wow 4.0 B+ homepage DEPLOYED (Hosting only); production verified

**Status: deployed and production-verified.** Release `1795794838704000`, version `68aa040cad8b4294`, at 2026-11-27T15:53:58.704Z. Rollback target `f0250d10c22751a7`; rollback was not needed.

- **What changed:** the homepage hero is now the B+ statement check: the promise, one example card, three preset statements, then source cells, calculation and a computed verdict. The founder decision supersedes the Nov 20 "Reveal what changed" CTA. PR [#136](https://github.com/alwat83/ifyoumind/pull/136) source `62d92c6d` is draft and unmerged.
- **Package:** `release-artifacts/wow4-bplus-62d92c6d/` on `claude/release-bplus-62d92c6d`. Archive `65cb3eba…`, 82 files, frozen and not rebuilt. Compared with live, only the landing chunk changed.
- **Preflight:** Enhanced Measurement OFF was confirmed by the founder in GA4 Admin just before deploy (the agent can't read Admin). Live was `f0250d10`, with no in-flight versions. 82/82 file hashes. 35 Functions unchanged. Enrollment `65c3faa285`. Headers. CSP `ee8df606908ccf85`. Consent precheck 7/7.
- **Post-deploy:**
  - 82/82 served files match.
  - 35 Functions, enrollment, headers and CSP unchanged.
  - The homepage smoke at 8 viewports with the real banner passed: statements clear by 59–245 px; keyboard, reduced motion and axe 0; 0 Google requests.
  - 9/9 verdicts and calculations and 3/3 deep links are correct.
  - **Privacy suite 21/21.**
  - 22 social files and the manifest are unchanged, and 15/15 scheduled campaign media URLs return 200 with matching sha256.
- **Analytics:** a GA4 breakpoint is recorded in `docs/marketing/ga4/MEASUREMENT_GUIDE.md` section 0, covering the revised `free_tax_example_viewed` meaning and the QA exclusion window 15:55:39–15:56:47Z.
- **Hosted QA:** exact head 252/14. The 14 failures are stale `visual-journeys` snapshots, identical on the production control.
- **Open:**
  - The 3-second comprehension test with five cold visitors.
  - Physical iPhone check.
  - Snapshot baseline maintenance.
  - Merging PR #136 to master is separately authorized.
  - #133 stays separate.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — Wow 4.0 B+ release candidate frozen (Hosting-only; NOT deployed)

- **Source:** PR #136 head `62d92c6d`. Release branch `claude/release-bplus-62d92c6d` (`1a31380c`) adds only `release-artifacts/wow4-bplus-62d92c6d/`.
- **Package:** `hosting-browser.tar.gz` `65cb3ebacb7ce4fb71503150ae8eafe5e5d366c9bb1cfb2a4981f763b06483e4`, 82 files. Reproducible across two clean builds.
- **Compared with live `f0250d10c22751a7`:** only the landing chunk changes. The 22 social files and the manifest are byte-identical. (Today's toolchain renames hashed bundles even for identical content; a control rebuild of `abb82dd0` matches live 82/82 once names are normalized.)
- **Hosted QA:**
  - Exact head: [46024575457](https://github.com/alwat83/ifyoumind/actions/runs/46024575457), 252 passed / 14 failed.
  - Production control: [46023828620](https://github.com/alwat83/ifyoumind/actions/runs/46023828620), 251/15.
  - The 14 are the same stale `visual-journeys` snapshots. `session.spec` is flaky. No B+ regressions.
- **Preflight (15:22Z):** 35 Functions unchanged; enrollment `65c3faa285`; headers; CSP `ee8df606908ccf85`.
- **Decisions:**
  - Wow 4.0 supersedes the Nov 20 "Reveal what changed" decision; AGENTS.md to be updated on merge.
  - The GA4 `free_tax_example_viewed` trigger and `evidence_revealed` exposure shift; treat the release as a measurement breakpoint.
  - #133 is superseded but kept separate.
- **Rollback:** `f0250d10c22751a7`.
- **Still open:**
  - The 3-second comprehension test with five cold visitors has not been run.
  - Physical iPhone check.
  - Separate snapshot-baseline maintenance.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — Wow 4.0 B+ implementation candidate (draft PR #136; not merged, not deployed)

- **Decision:** the founder selected B+ "Check the claim" and gave a conditional implementation GO: draft PR only, no merge or deploy.
- **PR:** [#136](https://github.com/alwat83/ifyoumind/pull/136), branch `claude/bplus-claim-check` (`1cd6ea6b` code, `0f4fa5a4` evidence). It is based on `abb82dd0`, the source of live `f0250d10c22751a7`.
- **Change:** the hero is now the promise plus one example card with three preset statements. Each statement opens its cells and calculation, then a computed verdict (Supported / Not supported / Can't tell). Verdicts come from `home-bill-examples.json` cells and the public city sample. There are no new events, storage, consent, Functions, auth, billing or Instagram changes.
- **QA (local, built app with the real pending banner):**
  - Statements clear the banner by 59–245 px at 8 viewports and are hit-tested; targets are at least 44 px.
  - axe: 0 violations.
  - GA4 replay: the event semantics are unchanged.
  - `test:discover`: 84/84.
  - `consent-layout`: 7/7.
  - Unit tests: 194/194.
  - Evidence: `docs/design/wow4/bplus-implementation/`.
- **Open:**
  - Hosted emulator QA run 46019862214.
  - The 3-second test with five cold visitors was **not run**; the protocol is ready.
  - The founder must confirm that B+ supersedes the Nov 20 "Reveal what changed" decision.
  - #133 stays separate; B+ would supersede it.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — "Guess the line" campaign approved and hosted; ready to publish (static only)

- **Approval:** the founder approved the carousel (Tue Dec 1) and product Reel (Thu Dec 3), with captions, alt text and disclosures as shown on the private review page.
- **Hosting:** release `1795757265775000`, version `f0250d10c22751a7` (05:27:45Z).
  - 74 live files unchanged, plus the updated social manifest and 7 approved files.
  - 82/82 served files match. 35 Functions, headers and CSP unchanged. The app bytes are unchanged, so the measurement baseline is unaffected.
  - Baseline tag: `hosting-live-f0250d10c22751a7`.
- **Manifest:** both posts are `ready_to_publish` in https://ifyoumind.com/assets/marketing/social/manifest.json, batch `2026-12-guess-the-line`.
- **Publication:** not performed by this executor. The Windsor automation publishes each post once and records the media ID and permalink in issue #131.
- **Source:** branch `claude/social-assets-2026-11-24` (`abb82dd0`). Campaign doc: `docs/marketing/social/2026-12-CAMPAIGN.md`.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — Approved social assets hosted (static only); Instagram publication still blocked

- **Hosting:** release `1795754199503000`, version `ab3e2779ba205697` (04:36:39Z), under the issue #131 standing authorization (static assets only).
  - The application files are **byte-identical** to `4315f71c`, so the GA4/consent behaviour and measurement baseline are unchanged.
  - Added: 5 Tuesday carousel and 3 Saturday Story JPEGs. All 8/8 match the approved checksums in issue #131.
  - Added: `assets/marketing/social/manifest.json`, the discovery URL for automation.
  - 75/75 served files verified. 35 Functions, enrollment, headers and CSP unchanged.
  - Baseline tag: `hosting-live-ab3e2779ba205697`.
- **Source:** branch `claude/social-assets-2026-11-24`, files under `public/assets/marketing/social/`, so future builds keep them. Contract: `docs/marketing/social/PUBLISHING.md`. Receipt: [issue #131 comment](https://github.com/alwat83/ifyoumind/issues/131#issuecomment-7210019091).
- **Tuesday carousel: NOT published.**
  - The exact approved caption isn't recorded anywhere this executor can read.
  - Windsor.ai isn't connected to this executor, so the duplicate check and publish are unavailable.
- **Thursday Reel:**
  - Genuine product-screen footage captured: 1080×1920 frames of the live site's illustrative example, no analytics; preview WebM kept in the repo.
  - Still needs an H.264 MP4 encode (no full ffmpeg here), an edit against the approved concept, a caption and founder review. Not hosted.
- **Saturday Story:** assets hosted. Publication needs the Windsor automation. The link sticker may need adding in-app.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 27, 2026 — Stabilization and measurement readiness (no production change)

- **Production baseline frozen:** Hosting `4315f71caa9b7cd1` / release `1795753246113000`, preserved as git tag `hosting-live-4315f71caa9b7cd1`. No rebuild or redeploy.
- **Measurement guide:** [MEASUREMENT_GUIDE.md](../marketing/ga4/MEASUREMENT_GUIDE.md), using existing events only.
  - The post-fix baseline starts 2026-11-27 04:20:46 UTC.
  - QA windows to exclude are listed in the guide.
  - `free_tax_example_viewed` means "saw the tax example". It is not a Reveal click: the example tab and deep links also fire it.
  - Opt-in limits are documented.
- **GA4 Realtime event-level confirmation is still OPEN.** Realtime shows only the last 30 minutes, so the past synthetic events can't be confirmed there any more.
  - Option A: hour-level exploration evidence.
  - Option B: a separately authorized live synthetic run while the founder watches Realtime.
- **Unchanged and separate:** PR #133 unreleased until the baseline is adequate; issue #135; CI baseline maintenance.

## November 27, 2026 — Keyboard-focus accessibility fix (WCAG 2.2 SC 2.4.11) DEPLOYED (Hosting only); production verified

**Status: deployed and production-verified. Hosting version `4315f71caa9b7cd1`, release `1795753246113000` (2026-11-27T04:20:46Z).**

- **What changed:** [PR #134](https://github.com/alwat83/ifyoumind/pull/134) (draft, unmerged). The consent banner publishes its height, and `html { scroll-padding-bottom }` uses it, so keyboard focus scrolls clear of the pending banner. No visual, consent or analytics change.
- **Artifact:** frozen `release-artifacts/focus-not-obscured-d1e815f7/hosting-browser.tar.gz`, SHA256 `304c82f3…`, 66/66 files.
  - Source `d1e815f7`; release commit `04d6f022` on `claude/release-focus-d1e815f7`. Not rebuilt.
  - Founder GO given. Enhanced Measurement OFF reconfirmed by the founder.
- **Preflight (04:20:33Z), all PASS:**
  - Live was `e0240db8`.
  - 35 Functions unchanged.
  - Enrollment fingerprint unchanged.
  - Headers present; Discovery CSP hash unchanged.
- **Post-deploy, all PASS:**
  - 66/66 served files match. 35 Functions unchanged. Enrollment, headers and CSP unchanged.
  - **Registration keyboard-focus sweep at 7 short viewports: 0 of 28 stops hidden** (the previous release had 11 fully hidden).
  - Mobile CTA geometry identical to `e0240db8`.
  - **Production privacy suite 21/21.**
- **Hosted QA:** [run 45934856587](https://github.com/alwat83/ifyoumind/actions/runs/45934856587): 252/14, with the 14 identical to the deployed-source control (stale visual baselines). `ga4.spec` 28/28.
- **Rollback:** not needed. Target `e0240db8dd77d42a` remains available.
- **Record:** `release-artifacts/focus-not-obscured-d1e815f7/DEPLOYMENT_RECORD.json`.
- **Provider/agent:** Anthropic / Claude Code, local session.
- **Open items:**
  - **GA4 Realtime event-level receipt is still unverified** (synthetic events Nov 26 19:58–20:01Z, Nov 27 03:26Z and 04:22Z).
  - Physical iOS Safari focus check not done.
  - PR #133 waits for a post-layout baseline.
  - Issue #135 is under review.
  - CI visual baselines need maintenance.

## November 27, 2026 — Mobile CTA / consent-banner fix DEPLOYED (Hosting only); production verified

**Status: deployed and production-verified. Hosting version `e0240db8dd77d42a`, release `1795749887100000` (2026-11-27T03:24:47Z).**

- **What changed:** CSS only, from [PR #132](https://github.com/alwat83/ifyoumind/pull/132) (draft, unmerged).
  - The phone consent banner is compact: equal-width Allow/Reject, 44px+ targets, safe-area insets.
  - Hero spacing is tighter only on screens ≤600px tall.
  - Consent wording, defaults and analytics are unchanged.
- **Artifact:** frozen `release-artifacts/mobile-cta-4aab384e/hosting-browser.tar.gz`, SHA256 `2f68a554…`, 66/66 files.
  - Source `4aab384e`; release commit `adab31b4` on `claude/release-mobile-cta-4aab384e`. Not rebuilt.
  - Founder GO given 2026-11-27. Enhanced Measurement OFF was re-verified by the founder in GA4 Admin.
- **Preflight (03:24:30Z), all PASS:**
  - Live was `d47dcec2`.
  - 35 Functions unchanged.
  - Enrollment fingerprint unchanged.
  - Headers and CSP present.
- **Post-deploy, all PASS:**
  - 66/66 served files match. 35 Functions unchanged. Headers and Discovery CSP intact.
  - The CTA sits fully above the banner at 390×664, 375×553, 360×640 and 320×568. All three were obscured or tight before.
  - **Production privacy suite 21/21.**
- **Hosted QA:** [run 45928002433](https://github.com/alwat83/ifyoumind/actions/runs/45928002433) on `4aab384e`: 251 passed / 15 failed, `ga4.spec` 28/28. The [control on b9151c64](https://github.com/alwat83/ifyoumind/actions/runs/45929693032) had the identical 251/15: 14 stale visual baselines and a flaky `session.spec`. Not caused by #132.
- **Rollback:** not needed. Target `d47dcec2093b625f` remains available.
- **Record:** `release-artifacts/mobile-cta-4aab384e/DEPLOYMENT_RECORD.json`.
- **Provider/agent:** Anthropic / Claude Code, local session.
- **Open items:**
  - **GA4 Realtime event-level receipt is still unverified.** The founder reported GA4 shows active collection in the last 48h. That is *not* event-level evidence for the synthetic events: Nov 26 19:58–20:01Z (~10 `page_view`) and Nov 27 03:26Z (4 `page_view`).
  - PR #133 (copy): unreleased until a post-layout baseline exists.
  - PR #134 (WCAG 2.4.11 focus fix): release candidate prepared.
  - Issue #135 (withdrawal wording): awaiting review.

## November 26, 2026 — GA4 milestone still OPEN: Realtime pending; withdrawal wording gap found

- **Realtime:** GA4 Realtime receipt for release `1795723013497000` is **still pending founder confirmation**. Do not mark the analytics milestone closed.
- **Withdrawal batching (existing behaviour, not a CSS-release blocker):** Google's tag holds events for about 5s.
  - Events recorded *under consent* just before a withdrawal are still delivered after it.
  - Nothing recorded after withdrawal is sent.
  - No supported way to discard the queue was found; a consent "denied" update flushes it instead.
  - Recommended: a separate wording-only PR for the preferences dialog and Privacy Policy, after founder/counsel approval.
  - [Assessment and evidence](../marketing/ga4/withdrawal-batching/ASSESSMENT.md).
- **Mobile CTA fix:** draft [PR #132](https://github.com/alwat83/ifyoumind/pull/132), CSS only. Copy follow-up: draft [PR #133](https://github.com/alwat83/ifyoumind/pull/133), stacked. Neither is merged or deployed.
- **Provider/agent:** Anthropic / Claude Code, local session.

## November 26, 2026 — GA4 Hosting-only release DEPLOYED; privacy verified live; Realtime receipt pending founder confirmation

**Status: deployed. Live privacy checks passed. GA4 Realtime receipt NOT yet verified.**

- **Release:** Hosting version **`d47dcec2093b625f`** (FINALIZED), release **`1795723013497000`**, at 2026-11-26T19:56:53.497Z. Hosting only, run once from the exact frozen archive `release-artifacts/ga4-hosting-b9151c6/hosting-browser.tar.gz` (SHA256 `bce09996…`, 66/66 manifest). No rebuild, no merge, no Functions or rules deploy. Deployed from the release branch at `1d698587`, whose `firebase.json` (`49d17f6d…`) matches the live and tested sources.
- **Preflight (authenticated, Firebase CLI):**
  - Live was `08500dca665abbab` / `1795476390936000` with no drift.
  - 35 Functions ACTIVE and unchanged, including `claimVerifiedPurchase` (`00001-jul`).
  - Public subscription enrollment closed. The existing single allowlist entry is unchanged since Nov 22 and matches the recorded baseline.
  - Headers and CSP present.
  - **Enhanced Measurement OFF** was verified manually by the founder in the GA4 Admin UI. The Admin API readback was unavailable: the CLI token got 403 for scope.
- **Post-deploy integrity:**
  - 66/66 served files match the manifest. The only additions are the 2 files Firebase adds itself (`/__/firebase/init.*`).
  - 35 Functions unchanged. Headers and CSP intact.
- **Live privacy, synthetic only, final run 21/21 PASS (20:00:46–20:01:54Z):**
  - Zero Google requests while consent is pending, after rejection (including navigation and reload), and on private Discovery.
  - After Allow: tag `G-NRT31062LW` loaded once. Every `page_view` had a canonical `dl` (`/`, `/pricing`, `/privacy-policy`), a fixed `dt` and `npa=1`. No query string, synthetic marker or early automatic hit.
  - Withdrawal: the GA disable flag was set, cookies were cleared, and there were zero hits afterwards.
  - Two earlier runs stopped on test-navigation selectors before reaching withdrawal. Their granted-stage hits were also sanitized. No assertion was relaxed.
- **GA4 receipt:** Realtime is **pending founder confirmation** (expected about 10 synthetic `page_view` events, 19:58–20:01 UTC). DebugView not executed.
- **Rollback:** not needed so far. `08500dca665abbab` remains available.
- **Record:** [`DEPLOYMENT_RECORD.json`](../../release-artifacts/ga4-hosting-b9151c6/DEPLOYMENT_RECORD.json). Provider/agent: Anthropic / Claude Code, in a local session on the founder's machine.
- **Next:**
  1. Founder confirms Realtime receipt; then mark it receipt-verified.
  2. Monitor real consented traffic for sanitized payloads.
  3. Keep PRs #128–#130 unmerged until a reviewed master reconciliation; a master push redeploys everything.

## November 26, 2026 — GA4 candidate: verification GO, production deploy awaiting founder GO

Claude Code verified PR #130 HEAD `b9151c64`:
- Fast web tests 194/194.
- Real-tag transport suite **9/9 in one clean run** with a fresh public tag capture.
- Payloads sanitized; zero hits before consent or after rejection.

The Hosting-only artifact `release-artifacts/ga4-hosting-b9151c6/` (tar SHA256 `bce09996…`, 66 files) was compared with live production:
- Live still serves the Nov 23 GA4-OFF rollback content, with zero Google requests.
- The diff against live source `a71cad82` is the GA4 consent stack only.
- Config and rules are unchanged.

**Deploy attempt Nov 26: NO-GO — no Firebase/Google credentials in the executing cloud session; preflight stopped before any change. Production unchanged.** Remaining: founder production GO and a Firebase-credentialed deployer, who must also do the authenticated Functions, enrollment and Enhanced Measurement readback. Do **not** release by merging to master, because that triggers the full backend workflow.

## November 23, 2026 — GA4 local correction prepared after verified rollback

[Draft corrective PR130](https://github.com/alwat83/ifyoumind/pull/130) is stacked on PR129; no master merge or analytics deployment.

Production remains Hosting **08500dca665abbab** / release **1795476390936000**, GA4 tracking removed; all35Functions including claimVerifiedPurchase preserved. New isolated branch `codex/ga4-url-privacy-repair`, implementation **c28fa8bd52b7e27fead59b56033f15fde40f60d7**, changes only startup privacy defaults before Google initialization plus regression tests. Original frozen packages are unchanged.

Offline actual-tag replay confirms original sequence emits an automatic full-URL/title hit even without a manual event; global defaults before initialization suppress it and sanitize subsequent events. BuildPASS;194fast testsPASS;9distinct browser cases pass across1280/390/320 after targeted reruns (not one clean9-case run). Preserved first4pass/2fail/1interrupted/2notrun and timing/fixture/sandbox diagnostics remain explicit. Expected-negative frozen artifact stillfails privacy assertion. No livecollector/provider/customer/billing action or analyticsredeployment. [Correction/evidence/reproduction](../marketing/ga4/PRIVACY_REPAIR.md). **GO local review only; NO-GO analytics release without separate authorization.** Next3: reviewfix/repeatability; separatelyprepareexactartifact; separatelyauthorizelivecollector/Realtimeverification. No new customer/revenue outcome.


## November 23, 2026 — Authorized Hosting rollback verified; GA4 tracking removed

Founder-authorized rollback completed at **23:26:30.936UTC**: restored **08500dca665abbab FINALIZED**, new release **1795476390936000**. All64static file hashes/config match the retained OFF baseline; **all35Functions unchanged**, including claimVerifiedPurchase00001-jul. Pricing/enrollment, AI, billing, rules and customer records untouched. Public Chrome smoke PASS: homepage reveal/evidence, pricing4.99/9.99/79 with monthlyclosed, privateDiscoveryexample/clear/CSP/no post-load requests; sixJPEGs200/exacthash. Zero Google requests. No source rebuild/merge/broad deploy or new live collector test.

Analytics remains **NO-GO for redeployment** after the preserved full-URL/title failure. Local-only investigation/correction is authorized; analytics redeployment requires separate approval. [Rollback evidence](../marketing/ga4/hosting-rollback.json) supersedes the preceding deployed-and-pending-rollback status. Next3: diagnose actual tag serialization offline; prepare focused correction/regressions; seek new exact-candidate release authorization only after privacy gates pass.


## November 23, 2026 — GA4 deployed; STOPPED on real collector privacy failure

Founder-authorized PR129 exact artifacts deployed without rebuild: Hosting **267c912aeea5478b**, release **1795475756058000**,23:15:56.058UTC; callable **claimverifiedpurchase-00001-jul ACTIVE/Ready/100%**, anonymous401. All66Hosting file hashes/config, six marketing JPEGs and all34pre-existing Functions unchanged except approved analytics Hosting/new callable. Pricing, AI, public enrollment and commercial behavior preserved. Frozen source297efc22/backend a661acd1 and all153files/archives remain unchanged. No merge/real purchase/customer write.

**NO-GO activation:** actual consented Google page_view204 contained benign QA query URL and document title instead of sanitized values. Reject/privateDiscovery zeroGoogle; withdrawal ga-disable=true/no additional observed collection. Tests stopped. Realtime no data at observation/DebugView unverified. Tracking remains deployed for consenting visitors; no automatic rollback. Prior OFF Hosting08500dca665abbab remainsFINALIZED. Founder Hosting-only rollback decision requested; no settings/provider/billing action. Detailed receipt and next3 in [production receipt](../marketing/ga4/PRODUCTION_RELEASE.md). Historical preparation below is superseded for production status; offline test passes are not actual collector privacy proof.


## November23,2026 — GA4 savedOFF reconciled; isolated activation candidate

Founder-completed Enhanced MeasurementOFF independently confirmed after freshreload of property565380927/stream16394318092/G-NRT31062LW at18:52–18:54UTC. EarlierON readings are historical, not a current blocker. No Google setting was edited. Original PR128/evidenceb86229d9 and OFFpackages remain frozen. [Separate draft PR129](https://github.com/alwat83/ifyoumind/pull/129), codex/ga4-activation-candidate, prepares one runtime flag change plus necessary tests; no deployment/livecollection authorization.

Frozen file/manifest/archive/configuration hashes allPASS. Read-only18:56:32.596UTC Hosting08500dca665abbab/all64files+config and all34Functions unchanged; enrollmentstillone explicitallowlist; rollback2bb9finalized. No pricing/Stripe/AI/auth/entitlement/customer write. New offline production-origin probe passes desktop/390/320 with Google/productionfullyintercepted; FrozenactivationHosting297efc22ef45108d5b42afe328ae6ba75f116130 passes385tests/8gates/0sourcechanges;66-filearchive2041d0c3395fd8e9d0882714ccce791a00ee2b4905354f4d351d62391ce80731, configunchanged. Backend reusesunchangeda661package; finaldocumentationheadon candidatePR. [Reconciliation/release/costs](../marketing/ga4/ACTIVATION_RECONCILIATION.md).

Next3: reviewexactactivationcandidate; authorizeonlynarrowcallable+HostingreleaseandcontrolledGAverification; verifyactualconsentedRealtimeandcampaignmeasurement. Do not requestduplicateGoogleOFFsetup. No hostedCI/liveGA/customer/revenueclaim; historicaltransaction/payment/device limits retained.

## November 23, 2026 — GA4 final release readiness

[Draft PR #128](https://github.com/alwat83/ifyoumind/pull/128), reviewed from pinnedc4ede4ff, remains separate from production. One reproduced privacy correction: clearing all local preferences in another tab now withdraws consent immediately (null-key storage event). Added explicit real-reload grant/reject persistence, expired/invalid consent, keyboard/dialog and obstruction checks, plus failed/ambiguous receipt and lost-delivery coverage. No design, purchase callable, billing, AI, auth, entitlement or enrollment implementation change.

Fresh native101Functions/191web/91backend/42GA4browser/28existingbrowser and bothbuilds pass. Exact executableRC a661acd16969913ab85bb524aaf677acbbabe348 passed453tests/7checks with zero source changes;66-fileHosting/87-filecallable packages preparedOFF/notdeployed, hashes recorded in the sameGA4runbook; no hostedCI or liveGAcollection claim. ProductionGET-only17:42:33.548UTC confirms08500dca665abbabFINALIZED/all64hashes+configunchanged; older2bb9f7f3c6545b0e remainsFINALIZED and newcallable404. Google read-only confirms correct property/stream/measurement, EnhancedMeasurementstillON. Flag remainsfalse. No merge/deployment/settings/payment/customer write.

[Release/rollback/activation instructions](../marketing/ga4/README.md) and [preserved failures/current verification](../marketing/ga4/VERIFICATION.md). **GO for founder review of disabledRC; activation notauthorized.** Remaining gates: savedEnhancedMeasurementOFF, exactapprovedflag/deploymentcandidate, realconsentedcollectorverification. Safari/VoiceOver/Linux/human and historicaltransaction/payment limits remain explicit. Next3: reviewPR128; separatelyauthorizeGoogle/callable/Hostingactivationsteps; validateRealtimeandcampaignmeasurement before inferringbusinessoutcomes. No measurednewtraffic/conversion/revenue claimed.

## November 23, 2026 — GA4 privacy integration prepared; production OFF

**Implemented / locally tested / not deployed.** Isolated [draft PR #128](https://github.com/alwat83/ifyoumind/pull/128), `codex/ga4-privacy-measurement`, based on75afab61/marketing branch; [runbook/impact/activation](../marketing/ga4/README.md), [verification and preserved failures](../marketing/ga4/VERIFICATION.md). One direct G-NRT31062LW destination replaces legacy automatic Firebase analytics; explicit versioned basic consent, finite event/URL/UTM schemas, no user/question/bill/report/payment details, and untracked private Discovery. New verified-owner/admin receipt claim projects existing signed Stripe ledger into one count-only event, with atomic duplicate suppression and no Stripe API or entitlement mutation. Existing first-party telemetry is consent-gated and never forwarded to GA4.

Read-only GA4 administration confirms stream16394318092/property565380927 and **Enhanced Measurement ON**. Offered GTM-TMM5XMZF is not installed in code. Production enable flag remainsfalse; no admin change/deployment/merge/payment/provider call. Native101Functions/191web/75commerce+rules+analytics/28affectedbrowser pass;24newGA4browser/17policy/productionguards PASS on clean fd6e89f1f60d94867fbacbdb49d5956223033156, zero source changes; final evidence-only head on draftPR. Found/fixed checkbox regrant race and consent-banner overlap obstructing signup. Prior failed sandbox/config/port-map/browser diagnostics preserved. No new dependency/workflow/lockfile change; existing test entry includes new receipt suite. Historical transaction/payment/device/Linux limits remain; no hostedCI/realGAcollection/visitor/revenue outcome claimed.

Fresh read-only2026-11-23T17:08:03.700Z Hosting08500dca665abbabFINALIZED: all64servingfilehashes/config match retained approved artifact. Backend/billing/AI/enrollment production writes: none. **GO draft review, NO-GO activation** until founder-authorized Enhanced MeasurementOFF, reviewed release flag/deployment and actual consented collector readback. Next3: reviewfocusedPR/screens; authorizeexactGA4setup/deployment; validateRealtimeandgenuineacquisition separatelyfrominternalQA.

## November22,2026 — Tax carousel Hosting release verified GO

**Deployed / production verified**, existing draft [PR127](https://github.com/alwat83/ifyoumind/pull/127). Founder approvals7087580868/7087807560 reconciled without asking again. Approved creative33577c34 and exact caption preserved byte-for-byte; deployment source **a71cad822e40515b7e9f56ee926762ae53fd73e3**, based on pipeline72fa09fa. No render/rebuild/merge. [Release evidence/orderedURLs](../marketing/releases/PROPERTY_TAX_CAROUSEL_V2.md), [canonical registry](../marketing/assets.json), [ready approved-caption/alt-text handoff](../marketing/drafts/property-tax/publication-handoff.json).

Hosting **08500dca665abbab**, release **1795392328755000**,2026-11-23T00:05:28.755Z /November22 16:05:28.755PST. Independent postcheck00:06:24.078Z PASS: five anonymous direct200/image/jpeg/1080×1350/expectedbytes/exactSHA; all64server file hashes match, all59prior files/config unchanged; six existing routes exactbytes/DiscoveryCSP retained. All34Functions state/update/build/service config unchanged; AI00006-ruk/reader00090-zobACTIVE/Ready/100%, quota unchanged; public subscriptions remain closed. Prior **2bb9f7f3c6545b0e** FINALIZED/retained, no rollback. No Stripe/auth/entitlement/customer/rules/AI/config/advertising change or provider call.

Marketing validation/preparation and21targeted tests PASS; pending-negative fixtures isolated from real approval state, assertions retained. First read-only workflow-list ENOBUFS was fixed with field filtering before any deployment. Exact clean source before/after deployment PASS. Original source/archive/caption hashes unchanged. No fresh full app/sensitive/hostedCI/device coverage; historical reliability/payment/physicalSafari/VoiceOver/Linux/human limitations preserved. Current64-file artifact is retained ignored/local; detailed logs mode0600. Existing Notion hub synchronized.

**No Instagram publication attempted by Codex.** No new post ID/permalink or campaign/customer/revenue outcome claimed. Next three: ChatGPT/Windsor publishes the already-authorized exact five URLs/caption once; record actual media receipt; observe genuine first-use/finding+limitation outcomes. Hosting execution is complete, no additional creative approval is needed.

## November 22, 2026 — Reusable marketing pipeline complete; tax exports await approval

**Implemented / locally tested / not deployed.** Existing `codex/marketing-asset-launch`, [draft PR127](https://github.com/alwat83/ifyoumind/pull/127), continues from33577c34. [Shared commands/standards](../marketing/README.md), [canonical lifecycle registry](../marketing/assets.json) and [verification/impact evidence](../marketing/releases/PIPELINE_VERIFICATION.md) now manage versioned rendering, metadata, validation, review/contact sheet and approval-gated additive Hosting preparation. No new dependency/service. Permanent AGENTS policy covers future campaigns.

Five tax exports are byte-identical to the reviewed v2 creative, normalized to descriptive versioned names. [Contact sheet](../marketing/drafts/property-tax/contact-sheet.jpg), [before/after](../marketing/drafts/property-tax/comparison.jpg), [caption](../marketing/drafts/property-tax/caption-v2.txt) and individual alt text are complete. Registry:5review-ready,5archived,1published welcome. Direction approved; final exports/caption remain pending. Preparation deliberately blocks before credentials/network/public writes.21local regression tests PASS; full render/font/bounds/contrast/calculation and zero external requests/page errors PASS. Successful package paths are synthetic filesystem rehearsals, not deployments. Actual final checked SHA/source integrity is in PR127 and ignored pipeline-exact-head report.

The [actual welcome post receipt](https://github.com/alwat83/ifyoumind/pull/127#issuecomment-7086695435) is now recorded (post17924317206450814 /2026-11-22T22:16:28Z). Earlier “publication unknown” notes are historical. No fresh Instagram API query; caption text not invented. Welcome JPEG freshly returns200/image/jpeg/exactapprovedhash, and immutable59-file retained artifact/config match. All production application/public/backend/workflow/lockfile source unchanged; no production writes/provider/social/spend/install/merge. No new full backend inventory or hosted CI claim. Existing transaction/payment/device limits retained; MP4 fails closed because ffprobe is absent. Physical Instagram/iPhone, spoken accessibility and real comprehension remain untested.

**GO for creative review; NO-GO for unapproved public release.** Next three: approve/revise exact five exports+caption; prepare separately authorized additive Hosting release; hand verified approved URLs to ChatGPT/Windsor and record actual visitor learning. No new customer/revenue outcome claimed. Existing Notion hub synchronized with the implementation milestone; no duplicate tracker.

## November 22, 2026 — Refined tax carousel ready for founder approval

**Local creative complete; not deployed or published.** Existing [draft PR #127](https://github.com/alwat83/ifyoumind/pull/127), `codex/marketing-asset-launch`, continues from `ea70bb9c`. The five 1080 × 1350 JPEGs now use a larger +$420 question hook, zero-based school-tax comparison, proportional 57.1% graphic, clearer limits and a prominent free-example invitation with an authentic live-product capture. Approved Midnight Slate template and original 2024/2025 fixture are reused. Website/approved welcome creative/public assets are unchanged.

[Before/after comparison](../marketing/drafts/property-tax/comparison.jpg) · [Review/caption](../marketing/drafts/property-tax/REVIEW.md) · [Manifest/alt text](../marketing/drafts/property-tax/manifest.json). All five original images remain byte-identical in `before-v1/`. The live preview was captured read-only from the public synthetic example; source URL/crop/hash are recorded, with no retouching or private data.

Five offline exports pass decoded dimensions, hashes, bounds, loaded local fonts, chart proportions and source-cell arithmetic. Minimum tested text contrast 7.45:1; primary text at least 13.33 px equivalent at 360 px width; disclosure text 10.67 px equivalent. All full-size and 390 px previews individually reviewed. Zero external render requests/page errors. Physical Instagram/iPhone, spoken assistive technology and actual comprehension/engagement remain untested. Full application/backend/hosted CI suites were NOT_RUN for this draft-only change; previous risks remain separate.

No deployment, merge, social call, ad spend, provider call or production/configuration change in this assignment. The existing live welcome-image Hosting release remains historical evidence, not revalidated here. Only next decisions: approve or revise this carousel/caption; separately authorize any export hosting/posting; observe actual response after authorized publication. No new customer or revenue outcome claimed.

## November22,2026 14:07PST — Approved Instagram image verified live

**PASS / deployed and production verified**, [draft PR127](https://github.com/alwat83/ifyoumind/pull/127), separatecodex/marketing-asset-launch from0ec37be3; PR126 unchanged. Asset source `db22d11d6320358313740993356c91c863d2474f`; unchanged application executablefef9856b. Public [launch JPEG](https://ifyoumind.com/assets/marketing/social/instagram/posts/ifyoumind-launch-01.jpg) returns200/image/jpeg/noauth/noredirect,1080square/sRGB/76114bytes, exactSHA2560e87ff1aa9a9d1cb5db09175fe2c83624198ab86a5ef7c98cc4330e97bc19252. Hosting `2bb9f7f3c6545b0e`, release `1795375284691000`, deployed11:21:24.691PST; initial and resumed14:07PST readbacks PASS. No redeploy on resume.

All58existing application files/configuration preserved;59approved static files match. Six public/auth-entry routes200/exactbytes, Discovery privacy CSP retained. All34Functions settings/revisions unchanged; AI00006-ruk/reader00090-zobACTIVE/Ready/100%, quota3/reserved0.015USD unchanged; public subscriptions closed. No billing/auth/entitlement/customer-data/Stripe/provider write. Prior469cd9d1f8513ae6FINALIZED/retained. No master merge, workflow change, new service or paid CI dependency.

Requested publicmarketingfolder tree+exact JPEG, [registry/standards](../marketing/README.md), [release/checks/impact](../marketing/LAUNCH_IMAGE_RELEASE.md). New [property-tax draft pack](../marketing/drafts/property-tax/REVIEW.md):5portraitJPEGs/editableHTML/alttext/caption/Video1handoff, fixture-derived labels and limitations, outsidepublic/unpublished/pending visual approval. Local5export bounds/font/network checks PASS after preserved native-render readiness failures. No full application rebuild/suite rerun or physical-device/hostedCI claim; existing SDK/payment/platform risks remain separate.

Founder confirms @ifyoumindapp/Windsor connection and approves welcome post; Codex only hosts the file. ChatGPT publishes the approved caption/image separately. No Instagram attempt/post/marketing results claimed. Next three: hand this URL to the approved Windsor publishing workflow; review the draft tax carousel; record actual post/visitor feedback without inferring revenue. Broader outreach still requires applicable specific authorization.

## November22,2026 09:16PST — Public AI reader rollout GO

**Deployed / production verified**, [PR126](https://github.com/alwat83/ifyoumind/pull/126), codex/production-activation, executable `fef9856b99e65435d9328a61a38d328e2ea2fd3f`. Exact native7checks PASS/clean integrity:101unit/174web/79critical emulator/16browser, both builds/guards; no hosted CI claim. Two earlier harness failures and all original transaction evidence preserved. Documentation-only follow-up changes no executable bytes.

Serving `explaindecisionreport-00006-ruk` / `getmarketintelligenceproject-00090-zob`, ACTIVE/Ready/100%, runtime/secret1/limits/AI ON/public unchanged. Hosting `469cd9d1f8513ae6`, release1795367462665000,09:11:02.665PST; all58assets matched. Ordinary self-signup already qualified as Free owner; active verified viewers now qualify without a paid entitlement/admin claim. Safe shared-link workspace context survives sign-in/refresh; no owner-index change or new membership-invitation feature.

Fresh founder-created/verified QA viewer added only as read-only member to existing synthetic QA workspace. Exactly one real uncached generation:263input/37output,1,694ms, estimated0.000045USD, valid facts/citations/business next check. Foreign workspace denied, anonymous401, cached reopening/no extra provider write. All pre-existing workspace-tree records/timestamps/billing/allowances preserved; no new decision/save/allowance consumed. Quota3/200monthly,0.015USD reserved of1USD; global20/day/user3/day unchanged,197monthly remaining, fail-closed local fallback. No original question/private bill transfer. Initial new-revision error count0 through09:15PST; not sustained/customer validation.

All unselected Functions, public subscription closure/configuration, prices and entitlements unchanged; stagingOFF. One-release payment waiver remains UNVERIFIED, not pass/fail. No payment/refund/Stripe operation/master merge. Ready prior AI00005-pov/OFF00004-zop/reader00089-bat and finalized Hosting7613e1675cf46380 retained, no rollback performed. Physical Safari/VoiceOver/Linux pixels and outside-human comprehension unverified; separate SDK/dataset/build-image-cleanup risks retained. [Detailed sanitized release evidence](../product/PRODUCTION_ACTIVATION.md); private raw reports/IDs/desktop-mobile images ignored/local.

[Property-tax campaign](../growth/PUBLIC_AI_ACQUISITION_14_DAY.md):3short videos,2carousels, unchanged landing/CTA, event proposal and14-day calendar prepared, not sent/published/tracked. Tax/bill AI is NOT live; market deterministic Discovery accurately. Existing Pending Founder Setup publication boundary remains. No real visitor/customer/revenue result claimed. Next three: founder reviews exact campaign assets when channels are ready; observe consenting outside first use; monitor bounded AI/support and separately decide subscription activation.

## November22,2026 08:35PST — Production AI GO, relevance correction verified

**AI-specific GO / deployed and production verified.** [Draft126](https://github.com/alwat83/ifyoumind/pull/126), executable `298f384976b72d37ddc3cf755cc167401b56cf18`, codex/production-activation. Exact native7checks PASS/clean integrity:100Functions/173web/77critical emulator/8browser plus production/local builds and privacy/bundle guards. No hosted CI claim, paid GitHub dependency or master merge. Evidence-only follow-up changes no executable bytes.

Final serving: `explaindecisionreport-00005-pov`, `getmarketintelligenceproject-00089-bat`, both ACTIVE/Ready/100%. AI explicitly ON for authenticated, verified active workspace owners/admins with supported saved city findings; free briefs explain only their existing visible facts, paid reports/allowances remain unchanged. Hosting `7613e1675cf46380`, release `1795364509207000`, November22 08:21:49PST; all58assets matched. Public subscription enrollment, all subscription configuration and all unselected Functions unchanged. Staging00004-lor remains OFF, production secret1enabled/bound, runtime/execution limits preserved. Actual production rules exactly match the tested deny-by-default rules for internal quota/jobs.

One bounded post-correction real response:375input/41outputtokens,2,156ms, published-rate estimate0.000058USD; coffee-shop next step correctly checks demand/competition/commercial rent. Business/housing/living-costs/general category is inferred locally; original question/name not transmitted; explicit consentv2 includes the coarse category and rejects v1before spending. Every displayed amount/citation is supplied evidence, model selects structured evidence rather than free-form prose. Two provider attempts total (one initial relevance finding, one correction check); quota2/200,0.01USD conservative reservation of1USD/month. Cached reopening and real OFF-switch fallback caused no new provider job/reservation; model remains ON after successful final expansion. Project/billing/allowance canonical values and timestamps unchanged, no report unlock or bill data transfer. Real provider-outage cases were mocked; production disable/fallback and cache recovery actually exercised.

Production320/390/820/1440 have zero horizontal overflow; desktop/mobile actual AI evidence saved locally. Five public routes match approved bytes, Discovery connect-src:none retained, enabled anonymous endpoint401. Physical Safari, spoken VoiceOver, Linux pixels and unassisted comprehension are not newly verified. Build-image cleanup warning remains an operational follow-up; no images/revisions deleted. Ready AI rollback revisions00002-sew/00003-maf/OFF00004-zop, reader00088-sen and finalized Hostingc44b92b81119ec2d/9a6198fb3bfb6761 retained; no automatic rollback. Detailed IDs/diagnostics/visuals local, only sanitized coordination published. Billing/live-payment waiver remains independent/UNVERIFIED; no Stripe operation, price/enrollment change or customer/revenue outcome. Next three: founder reviews actual explanation; inspect initial bounded usage/relevance without paid retries; separately finish non-payment commercial release gates under the existing waiver.

## November22 — First real production AI success; relevance correction in progress

Exact0eec56e2 native7checks PASS/clean integrity (99unit/173web/77critical/8browser/builds/guards). AI00002-sew and reader00088-sen ACTIVE/Ready/100%, Hostingc44b92b81119ec2d verified58assets; prior9a6198fb retained. One consented real response:375input/40outputtokens,1,924ms, estimated0.000058USD, one0.005USD budget reservation. Report/billing/allowance values and timestamps unchanged; canonical checks resolved nondeterministic Firestore map-order hash assertions, not application writes. Compression mismatch was deployment-shell Node26 versus checkerNode22, all raw/gzip bytes independently reconciled. Evidence-only raw logs remain local.

Provider chose a housing next step for the internal coffee-shop question. Controlled workspace only, no expansion yet. Founder explicitly directs the smallest correction and one bounded new consented provider check: local business/housing/living-costs/general category; schema+validator constrain next step; fallback agrees. No original question/name sent; revised disclosure and consentv2, oldv1 rejected before spending.100working unit PASS before final consent-version change, exact final checks pending. No new purchase/Stripe/enrollment change; waived live-payment review remains UNVERIFIED and independent. Current production AI canary is enabled only for QA; public enrollment closed. Preserve existing deployment/rollback and first job; next attempt must spend normally, no reset/retry.

## November22 — Independent AI rollout in progress

Founder explicitly authorizes production AI rollout without a real purchase, with billing/enrollment separate. Existing PR126/codex/production-activation preserved. Reuse the same callable/provider/quota engine for already-visible saved city findings, including free briefs; filter using existing entitlement reader before both request and transaction, never create paid access. Tighten independent dollar-counter validation and sanitized provider diagnostics; move the existing consent/summary section outside the paid report container. No new design, integration, dependencies, private-bill transfer or price/billing changes.98working-source unit tests PASS; exact-source build/security/browser qualification, controlled deployment, real provider and rendering verification pending. AI currently OFF/public enrollment still closed. Latest waiver remains recorded below; it is not an AI blocker or a claim of paid success.

## November22,2026 — Founder one-release live-payment exception

Founder declined a real test purchase and explicitly selected: **“Waive live-payment verification for this release; keep it recorded as unverified.”** This supersedes the pending payment handoff below for the current PR126 activation release only. Do not request another payment to clear this same gate, treat assumed functionality as observed success, or carry this exception to later releases. Live payment, genuine signed paid-webhook fulfillment, paid access/delivery/reopening, refund and cancellation outcomes remain **UNVERIFIED**; the live-payment prerequisite is explicitly excepted, not passed. Preserve actual local/sandbox evidence and all other security, entitlement, privacy, model-validity and spending gates.

Read-only Stripe reconciliation before closing the payment tab: original Session still open/unpaid499USDcents, no PaymentIntent/subscription/invoice. No payment, refund, cancellation or new Session; no provider mutation to expire it. Its existing expiry is retained. Closed only the agent-created payment tab; unrelated tabs/accounts preserved. Public enrollment and production AI remain OFF while remaining activation checks continue. No code, prices, entitlements, runtime/configuration or Hosting changes from this decision. [PR126](https://github.com/alwat83/ifyoumind/pull/126), prior tested/deployed sourcea891fc9d and all failure evidence retained. Historical payment authorization does not require executing a transaction the founder has now deferred.

## November22,2026 — Qualified backend live; Starter payment handoff

[Draft PR126](https://github.com/alwat83/ifyoumind/pull/126), `codex/production-activation`. Exact5f24bdff7e5a27bce4f9e75b905e794139b33c5a native7checks PASS/clean fingerprint:95Functions,173fast-web,68critical emulator,6mocked browser, builds/isolation. Five selected Functions deployed under founder activation authority; independent ACTIVE/Ready/100%, runtime, OpenAI enabled/bound version1 and narrow accessor verified. Anonymous AI401. AI OFF/public monthly enrollment closed; only dedicated QA admitted. Hosting9a6198fb3bfb6761 and unselected services unchanged.

First real Starter request exposed subscription URL validation rejecting Stripe's `/g/pay/` after creating one Session. No blind retry/payment; direct provider reconciliation confirmed one open unpaid499cent Session/no tax/PaymentIntent/subscription. Corrected exact-ID origin/path validation and recovery on a891fc9d1fcc010d12df42e3ad282807f9483074;95Functions+75critical emulator PASS, exact source clean. The first expanded74-case run retained71PASS/3FAIL from shared emulator seat accumulation; isolated fixture and explicit full-cap test now pass without changing production caps. Only Checkout redeployed, revision00073-jis ACTIVE/Ready/100%; all other revisions/settings unchanged. Normal UI recovered the original Session; provider independently confirms exactly one matching attempt and persisted reservation, no entitlement. Founder is handed the real4.99USD monthly payment; do not read entered payment fields or retry on uncertainty. Paid fulfillment/refund/cancel/portal, Plus and79review and real AI remain unverified. No new provider call, paid purchase or independent revenue claim. Detailed IDs, URLs, images/logs local. CLI build-image cleanup warning remains open. Notion synced with sanitized milestone; evidence follow-up does not change executable bytes. Next: reconcile founder payment/signed webhook and report; verify authorized cancellation/refund; continue other two products and consented AI gates.

## November21,2026 — Activation qualification update; live review signed in

Sourcec76cfb27 exact-head run preservedFAIL: ordinary-query substitution still hit closed transaction (not deployed). Replaced it with the existing lock's guarded per-month document counter: lock-first transaction; bounded historical seed outside transaction; version/period checked; same-ID replay; no malformed-counter reset, SDK change or cap bypass. Working-source68critical testsPASS incl3month-contentioncases+legacywriterrecovery;95unitPASS. A new exact-source run follows final commit. Production secret1ENABLEDmetadata/no value read; runtime explicit access not yet granted/newfunctionnotdeployed. QA identity/workspace ownership independently verified/read-only, one original record/billing absent; founder signed in to that dedicated account. No new decision/Checkout/payment/provider call yet. Off-first five-endpoint artifact will preserve public closure and permit only the internal QA workspace for supervised Starter/report; Plus needs a separate reviewer workspace. Detailed identities/logs local.

## November21,2026 — Production activation in progress — gated implementation

New founder P0mission authorizes completing and independently releasing verified capabilities. ConsumerRC1 remains live; no new production change yet. Branchcodex/production-activation from frozen9d8caef preserves the local-only release-evidence branch. [Implementation/gates](../product/PRODUCTION_ACTIVATION.md): PR96transport reused, consented paid-report evidence summaries/defaultOFF, transaction-safe cost limits/cache, deterministic fallback; no private bill transmission. Production-only secretv1 metadata ENABLED; runtime binding not yet deployed/verified. Supported bounded ID-query city-save correction passed66applicable tests including3fresh month-boundary contention cases;95unit tests/builds and6mocked browser cases pass at working-source scope. Generic SDK/dataset recovery remains separate. Exact-head checks/deployments follow committed candidate. Founder authorized max$93.98live review, user personally pays; public subscriptions/AI remainOFF until gates. Original founder/customer data preserved; private QA sign-in pending. No real payment/provider call in this phase.

## November 21, 2026 — Final homepage refinement ready for visual review

[Draft #124](https://github.com/alwat83/ifyoumind/pull/124), `codex/hero-question-wrap` from #123ade00b0. Exact tested executable **45ebd3fab6e8d0864ff30db6b20eee81baaf8c31**. [Review, actual five-width pairs and preview](../design/hero-question-refinement/REVIEW.md), [summary/JSON](../design/hero-question-refinement/VERIFIED_45ebd3f.md): Consumer19 checks PASS,594 tests PASS/zero FAIL/14 Linux visual SKIP; integrity VALID/zero source events, selected development PASS/overall PARTIAL for native platform differences. Six sensitive suites NOT_RUN, original failures/#111 remain open; no hosted CI success. Later evidence-only follow-up preserves executable bytes.

Only two homepage stylesheets change product output: independent serif balancing, max92→88px, content-based height and smaller padding. Existing reveal test expanded with1280/rendered orphan/empty-tail checks; prior assertions retained. All320/390/820/1280/1440 verified with loaded Inter/Instrument Serif and QA fallback, no orphan/overflow and visible CTA. Physical Safari/iPhone, spoken VoiceOver, Linux pixels and human comprehension remain unverified. Local synthetic preview **http://127.0.0.1:4393/** restarted from tested snapshot, seed ready/three HTTP200-byte matches. Old4392 stopped for isolated verification; new preview replaces it for this review.

Notion hub updated. GO for founder visual review, no merge/deploy authorization. #123 and other candidates unchanged; its artifact predates this refinement. No backend/template/TypeScript/billing/enrollment/AI/dependency/workflow or production-data change, no provider generation/customer/revenue outcome. Next: inspect desktop/mobile pairs; approve the narrow visual correction; separately reconcile/reverify and authorize any release candidate/artifact under existing gates.

## November 21, 2026 — Phase 5 completed preparation; no production authorization

[Draft #123](https://github.com/alwat83/ifyoumind/pull/123), `codex/hosting-release-isolation`, stacked on #122fded875. Exact tested executable source **4fa109f5ba683e197efc781223225f0d1fca5407**. [Committed local summary/JSON](../releases/phase5/VERIFIED_4fa109f.md): consumer19 checks PASS,594 tests PASS/zero FAIL/14 Linux visual SKIP; integrity VALID/zero source events; selected development PASS, overall PARTIAL/native platform differences. Six sensitive suites NOT_RUN, historical transaction failures/#111 remain open. No hosted check listed, no hosted CI success claimed. Initial wrong-SHA invocation was INVALID/zero tests; correct-source evidence retained. Evidence-only follow-up does not alter executable/customer bytes.

[Consumer package, journey and release matrix](../releases/phase5/REVIEW.md), [exact Hosting-only deployment/independent rollback proposal](../releases/phase5/HOSTING_ONLY.md), [local preview/restart](../releases/phase5/PREVIEW.md). Working synthetic preview **http://127.0.0.1:4392/** and /pricing; seeded credential-free demo emulators, five HTTP200/actual-asset equality checks. No physical Safari/spoken VoiceOver/Linux pixels/unassisted comprehension claimed. Existing actual four-width screenshots reused because this increment changes no UI. Artifact safety8 pass, included in fast173.58 static files/2,044,304 bytes independently re-hashed; config only Hosting/no hooks/dynamic rewrites. Manifest ea2a96117cc4b4cac271696c5b2c2c37e4c7350d85592c5332f52eea70e7e97f. Tool has no deploy mode; package remains ignored.

Fresh GET-only production: Hosting release1794933315802000/version39dc573f3826dca6; current/priorcd0b782 FINALIZED58 ACTIVE file records, older1beeaa FINALIZED57; metadata/hashes/config accessible, no actual rollback/mutation permission proof. City writer00087-nub ACTIVE/latest Ready/100%, not a live retry. #118→#119→#121 remain draft/MERGEABLE; #120 independent/unchanged. No Functions/rules/Storage consumer source changes versus master, but the static package includes the new authenticated client and exposes existing writes. Current master6dcffca remains unprotected/no rulesets/environment approval; no settings changed. Production workflow still redeploys27 Functions plus Hosting/rules/Storage and uses cancel-in-progress. Exclusive serialization/window needs separate approval; no global lock demonstrated.

**Development/founder consumer review GO; production execution/enrollment NO-GO.** Narrower Hosting-only release is a conditional founder proposal, not a resolution/waiver of #111, strict recovery, distinct month/dataset findings, platform/human or billing gates. No protected-head update, merge/deploy, production/customer write, Stripe/enrollment/AI change, rejected SDK experiment, provider request or new commercial outcome. Notion hub updated with verified Phase5 results; GitHub/repository remain authoritative. Next: founder five tasks; narrower-scope/serialization gate decision; supported reliability and separately authorized live proof.

## November 21, 2026 — Phase 4 risk-based preparation

[Draft #122](https://github.com/alwat83/ifyoumind/pull/122): exact tested `d792381be1dbc86f5d70c37f3704ff0f29ba1bc4`, base76ece8d. [Committed backend-level summary](../releases/phase4/VERIFIED_d792381.md) / JSON. Ten checks PASS/one FAIL;538 tests PASS/two strict recovery FAIL/15 SKIP, clean integrity VALID, zero source events. All48 commerce/214 authenticated pass; prior month/dataset findings remain open. Fourteen excluded full-plan checks are NOT_RUN, not passes. Fourteen runner tests pass, and a Consumer-level claim for sensitive runner changes is correctly refused with zero tests. Later commit is evidence/handoff only; executable bytes unchanged. No hosted run listed or CI success claimed.

Separate `codex/phase4-launch-readiness` from #121 at76ece8d911f7cec1dd269da732478b66199c2f12. [Phase 4 audit, integration/rollback preparation and ordered subscription blockers](../releases/phase4/READINESS.md) / [redacted live configuration](../releases/phase4/LIVE_CONFIGURATION.json). New four-level exact-source runner and permanent instructions distinguish scoped development checks from release authorization, preserve every default/full assertion, list NOT_RUN checks and carry known failures. Sensitive files cannot use lower levels. No workflow, branch protection, billing, UI or production data change.

Fresh readback: all three consumer PRs MERGEABLE and in direct ancestry #118→#119→#121; #120 independent and unchanged. Consumer stack has no Functions/rules/Storage source change, but default production workflow still redeploys them. No master protection/ruleset/environment approval enforced; record gap, do not exploit it. Native development proceeds; no Linux runtime installed. Proposed no-recurring-service Colima/Docker/QEMU path needs host-install approval; no installation/security change performed.

Live iFyoumind active monthly499/999, legacy3900, report7900 USD; enabled dedicated subscription endpoint; active default portal with invoice/payment-method management and period-end/no-proration cancellation. Five ACTIVE Functions match live catalog and have empty enrollment; bound key5/signing1 ENABLED by metadata only. Tax settings active, no active registrations, monthly tax behavior unspecified; exact-amount verifier needs approved treatment before tax changes. No real provider session/payment or customer data accessed/modified. Effective app-key permissions, signed live subscription delivery, genuine owner portal round trip, support/fraud recovery and attributable economics remain unverified/gaps.

Consumer UI founder review GO; production consumer release and subscription activation NO-GO under unwaived gates. New sensitive-backend tooling verification is recorded on the resulting draft; historical #121738 pass/3 fail/15 skip remains preserved, not a new result. No rejected dependency matrix rerun. Notion synchronization follows the final evidence. Next: founder experience review/local Linux setup decision; close supported reliability and release-scope gates; bounded subscription proof/tax/support readiness before enrollment approval.

## November 21, 2026 — Consumer pricing first; reliability preserved

[Draft #121](https://github.com/alwat83/ifyoumind/pull/121), tested exact `76b4ca20c7d7eb375068b6c74b69e63b33636fbd`: [committed summary](../design/consumer-pricing/VERIFIED_76b4ca2.md) / [JSON](../design/consumer-pricing/VERIFIED_76b4ca2.json). Full native gate23 checks pass/two fail;738 tests pass/three fail/15 skip, integrity VALID and zero source events. All214 authenticated,84 Hosting,159 fast,72 Functions and all builds/guards pass. Failures retained: commerce UTC month-boundary city save (47/48) ending in closed-ID code3, initial wire error unknown; strict read/aggregate recovery two failures. Scoped pricing lint passes. Consumer UI GO for founder review; backend/release NO-GO. A following evidence-only commit leaves executable bytes unchanged; no hosted check run listed at tested head, no CI pass inferred. Founder notes verification-policy reassessment is a later phase; do not broaden this assignment into it.

New `codex/consumer-pricing-clarity` branches directly from protected #119 exact `172dbaa93231e88fd2256b3ca7c2726d81a7c6e0`, without importing #120's experiments or modifying #118/#119. [Pricing review, impact matrix and actual desktop/mobile before/after](../design/consumer-pricing/REVIEW.md). Free$0, Starter$4.99/one report, Plus$9.99/three reports and one-time$79 are public. Monthly offers are prominent but remain backend-eligibility gated, explicitly unavailable; the existing free action is near the heading. Copy distinguishes browser-local bills, saved city briefs and full city/business reports. The one-time report is transparently the same full scope without subscription. Legacy$39 Pro and active-subscriber Account behavior remain unchanged.

Only pricing HTML/SCSS changes in product source: no TypeScript, backend, auth, billing, entitlement, dependency, AI, enrollment or production-data change. New browser cases cover public/signed-in/Starter/Plus/legacy at320/390/820/1440 and local closed-enrollment denial. Targeted48 initially42 pass/six inline-link accessibility failures; underlines restored and48 pass. Final free-action placement ten focused cases pass. Native fast159 pass; earlier sandbox watcher failure preserved. Exact-head full local-first evidence is recorded separately on the resulting draft PR; failures stay failures, no hosted CI pass claimed.

[Minimal sanitized upstream package](../../test/fixtures/firestore-upstream/README.md) is UNSENT: existing redacted natural trace and unchanged #120 observer/guard, plus an unexecuted SDK-only reduction. Syntax, positive/negative guard and helper-provenance checks pass; no new install, rejected-version experiment, probe contention run or upstream contact. [#120](https://github.com/alwat83/ifyoumind/pull/120) remains at `f856c3b462903422a8cad4aaa6bdaed41268fe3b`, NO-GO with no qualified correction.

Consumer UI founder-review readiness is independent of backend reliability/release readiness. Production NO-GO; no merge/deploy/enrollment activation authorized. Preserve #118 → verified foundation → reconciled consumer candidate → separate approval, #111 live retry, Linux individual image review, physical-device/VoiceOver and human comprehension gates. No new customer, participant, traffic or revenue outcome.

## November 20, 2026 — Phase 3 experience and strict reliability gate

Continue on `codex/midnight-slate`, draft #119, preserving approved A and unchanged #118 (`2f4975f94ac888547df8b1fbdf149a50741f6570`). [Audit, actual before/after, diagnosis and dependency-aware release procedure](../design/midnight-slate/phase3/REVIEW.md). Starting exact head `52dea070267b2858d559ca55094f25b024520923` passed 707 ordinary native tests / zero failures / 15 skips with valid integrity; [committed report](../verification/local-first/VERIFIED_52dea07.md). New source requires a fresh exact-head run, recorded on #119 and Notion.

Removed repeated create links from empty/populated saved lists and made the existing private-bill boundary persistent. No new feature or redesign. Shared native readiness exercises the actual Linux-visual journey steps without approving pixels; 14 readiness cases pass. Four new boundary cases pass after correcting the empty test fixture (initial combined run 26 pass / two fail). Fast 157 / runner eight pass. Linux runtime absent, physical devices/VoiceOver/human comprehension untested; no baseline accepted.

Strict new transport diagnostic: two controls pass / two recovery assertions fail. In the locked Firestore 7.11.6/GAX 4.6.1 stack, injected code 10 after real emulator rollback is replaced by real code 3 on repeated closed-ID document/aggregate reads; no full callback retry, zero partial writes. This proves a masking mechanism, not the historical trigger or production behavior. No backend/SDK/transaction change; no compatible supported fix verified. Both local-first and restored QA include the diagnostic and must report failures, not hide them. Overall production NO-GO.

Fresh GET-only readback: Hosting `39dc573f3826dca6`, release `1794933315802000`; both that version and `cd0b78221355e0f4` FINALIZED. Writer `createmarketintelligenceproject-00087-nub` ACTIVE/100%; enrollment empty. #111's eligible-workspace live retry remains unverified/unwaived. #118 must release before #119 with separate authorization, no overlapping production workflows; record the released foundation's rollback version before #119. No merge/deploy/write, billing change, paid provider call, real bill or participant result.

## November 20, 2026 — Selected A: category focus correction

[Preserved exact 2cc49b5 result](../verification/local-first/VERIFIED_2cc49b5.md): 706 pass / one fail / 15 skip, valid unchanged source. All 186 authenticated browser, 48 commerce and 24 fixture/access cases passed; the single narrow Hosting failure exposed a real category-switch focus move. First reveal still focuses the new answer, while changing an already-visible example now retains focus on its selected button and cancels pending movement. The strict focus assertion remains and is also checked after the updated answer paints. All three affected Hosting cases, production build and scoped lint passed after correction. No layout, evidence, privacy, backend or commercial change. Final exact-head result belongs to the resulting draft [#119](https://github.com/alwat83/ifyoumind/pull/119), not this checkpoint. No merge/deploy; #118 unchanged, #111 unwaived.

## November 20, 2026 — Selected A: render-ready follow-up

The founder-authorized A implementation is in #119. [Review and before/after](../design/midnight-slate/first-five-seconds/REVIEW.md). Preserved exact `89ed72d7d612b621c48b80b70cb60c067ae41706` local result: [695 pass / 12 fail / 15 skip](../verification/local-first/VERIFIED_89ed72d.md), valid source integrity. Corrected stale copy/interaction expectations and made focus wait for Angular's completed render, with cleanup and user-focus protection. Six affected native Hosting keyboard cases, 157 fast checks and scoped lint pass. Auth/commerce/privacy/cap assertions remain; no backend changes.

One independent fixture failure is a parallel dataset-cap aggregate transaction error in `writeWithinCap`, distinct from earlier city-save cases. Root causes remain unverified; do not treat a later pass as proof of resolution. The resulting exact head is independently verified and recorded in [PR #119](https://github.com/alwat83/ifyoumind/pull/119) and Notion. No source changes are permitted during its run. Linux visuals, physical devices, spoken screen readers and human comprehension remain unverified. #118 unchanged, #111 unwaived, no merge/deployment or commercial/provider authorization.

## November 20, 2026 — Founder-selected A: question → immediate reveal

The founder selected the existing A study and authorized implementation in draft #119, with B's immediate answer payoff. [Comparison, selection, before/after screenshots and five-task review](../design/midnight-slate/first-five-seconds/REVIEW.md). The app now opens on the illustrative tax question and one “Reveal what changed” action, then shows the existing $420/$240 finding, evidence and supported local CSV continuation in place. Broader bill/city copy and compact navigation preserve other journeys. No new page, loader, provider call, privacy change or commercial logic.

Local builds and 20 affected authenticated browser cases passed after correcting repeated electricity headings and a focus race; initial result was 17 pass / three fail. Original study checks: 12 pass across 320/390/820/1440; 11 fixture/runner checks pass. Exact-head local-first results belong to the resulting PR head and are linked from [#119](https://github.com/alwat83/ifyoumind/pull/119); do not infer a pass from checkpoints. Historical baseline `19882ba22e5d0ba3ae28fbaf2f133a7e6180cf43` completed 25 checks and 688 tests, zero failures, 15 skips, valid source integrity, as independently recorded on that PR and Notion. Docker/Linux pixels remain unverified. No Linux baseline accepted.

#118 remains unchanged at `2f4975f94ac888547df8b1fbdf149a50741f6570`. Intermittent concurrent saves are a separate unclosed investigation: transactional aggregate-count path identified, root cause not proven, #111 live retry still unverified. Human comprehension, physical devices and spoken VoiceOver are untested. GO for founder implementation review; no merge/deployment authorized. #95/#101 stay local and #96 AI stays staging-disabled.

## November 20, 2026 — Local-first verification operational

Founder authorizes local verification as an alternative development gate; GitHub billing restoration is **not** a prerequisite for implementation, validation or prototype review. [Single command and pinned optional Linux path](../verification/local-first/README.md) · [preserved executed report](../verification/local-first/VERIFIED_2583bf5.md) · [machine report](../verification/local-first/VERIFIED_2583bf5.json).

Exact PR #119 candidate `2583bf5d4a31614b95f042a254e4c03c94bc9b1e` completed all 25 planned checks with valid unchanged source: 22 pass / three fail / zero blocked; 684 tests pass / three fail / 15 skip. Clean installs, production/local/standalone builds, guards, 153 fast, 72 Functions, 48 tax, 27 electricity, 84 Hosting, 8 rules, 5 organization and 24 fixture/access checks pass. Failures: standalone mobile action 3.28 px below viewport; one commerce new-month concurrent save; one authenticated mobile last-slot replay. The last two produced failed save responses and remain unresolved, with no backend or assertion change. Native macOS Chrome fallback is explicit; Docker absent, Linux visuals not executed. The first report is preserved even after corrections.

Follow-up reduces only standalone mobile entry spacing, preserves partial/executed failure reporting and pins Docker execution to the verified local endpoint. Eight runner regressions pass. The final resulting head is rerun in full and recorded on [draft #119](https://github.com/alwat83/ifyoumind/pull/119); do not infer its result from this earlier report. #118 remains unchanged at `2f4975f94ac888547df8b1fbdf149a50741f6570`. **GO for supervised synthetic founder experience review; NO-GO for production.** Local-first checks do not waive Linux visual review, observed human acceptance, #111's unverified live retry or separate dependency/release authorization. No production, commerce, AI or customer data changed.

## November 20, 2026 — Connected Midnight Slate draft #119

[Draft #119](https://github.com/alwat83/ifyoumind/pull/119), `codex/midnight-slate`, is stacked on protected #118 at `2f4975f94ac888547df8b1fbdf149a50741f6570`; that branch remains unchanged. UI checkpoint `1f800024f50650b81e6a656f648b12ed50bb27a5`, followed by targeted Ask/advanced action-contrast and truthful-capability copy fixes, plus test/evidence updates. The PR records the final candidate SHA. [Route audit, impact matrix and journey map](../design/midnight-slate/REVIEW.md) · [desktop/mobile prototype](../design/midnight-slate/PROTOTYPE.html) · [test evidence](../design/midnight-slate/LOCAL_VERIFICATION.md).

Implemented one free-example entry, shared goal navigation, matching own-CSV handoffs, finding before evidence, saved city questions before suggestions and one optional sample-report offer. Private bills remain browser-local; city decisions and account datasets are explicitly distinct. Four-width final screenshots have zero overflow; six labeled social exports remain unsent. No second shell, new runtime dependency, billing, provider or production change.

Local builds and production/island guards passed; six final secondary-route accessibility/return/report checks passed. Full standalone guard verification is recorded in the detailed evidence. 84 Hosting, 146 fast, 72 Functions, 8 rules, 5 organization and 24 fixture/access checks passed (one historical fixture skipped). Authenticated sweep: 179 passed / 3 failed / 14 Linux-only cases skipped; the two scoped test-harness corrections passed all 12 repeated affected cases. Commerce: 47 pass / one emulator transaction error; the unchanged concurrency case passed in a fresh emulator. Do not represent these targeted reruns as a green full sweep.

**External blocker:** [Launch](https://github.com/alwat83/ifyoumind/actions/runs/44835415458) and [QA](https://github.com/alwat83/ifyoumind/actions/runs/44835419791) on exact UI checkpoint were prevented from starting by GitHub's account billing lock. No job steps ran. Final exact-head evidence is in the PR. Linux baselines are unchanged and unreviewed for this redesign. Account restoration, exact-head CI and individual visual-diff review remain required; no billing or runner bypass is authorized. Physical iPhone/Safari, spoken VoiceOver and unassisted human acceptance remain untested. **GO for prototype review / NO-GO for release.** #111's live retry is unverified and not waived. Production remains the independently read-back #111 deployment below; #95/#101 local pilots and staging-disabled #96 stay separate.

## November 20, 2026 — Consumer integration release candidate

[Draft #118](https://github.com/alwat83/ifyoumind/pull/118) on `codex/consumer-integration-release` combines the reviewed #115 → #116 → #117 ancestry with #114's permanent consumer-first instructions. Pricing is public in the existing component. Only verified signed-in readers trigger workspace, report or subscription reads. Guests can inspect Free, the $79 report and closed monthly enrollment details. See the [integration review, screenshots and release plan](../releases/consumer-integration-20261120/REVIEW.md). The first full run passed 84 Hosting checks and 173 authenticated browser checks. Three reviewed visual baseline changes are included. Four targeted auth checks and the 60-observation metadata audit passed locally. The [final candidate workflows](https://github.com/alwat83/ifyoumind/pull/118/checks) carry the reviewed result.

Fresh production metadata still shows Hosting `39dc573f3826dca6` and city writer `createmarketintelligenceproject-00087-nub` ACTIVE at 100%. The candidate has no backend, rule, city-writer service or monetization-service diff from deployed master. The #111 live test remains unverified. Recommendation is independent UI release review, subject to an explicit founder decision on the existing gate and release authorization.

The final pricing review also fixed cross-tab sign-out and delayed billing responses: private state clears on identity change and stale responses cannot restore it. Implementation head `8f5c86ceba165439cea5406c36c416f730088b4d` passed [Launch](https://github.com/alwat83/ifyoumind/actions/runs/44792673526) and [QA](https://github.com/alwat83/ifyoumind/actions/runs/44792673230): 180 authenticated browser, 84 Hosting and 48 commerce checks, plus all existing suites, zero failures and one historical fixture skip. Visual references passed. Four new desktop/mobile emulator checks also passed locally, and the production build passed again. A first sandbox build aborted before completion; its unsandboxed retry passed. This final evidence update changes documentation only. #118's checks identify its resulting exact candidate head; no merge or deployment is authorized.

## November 17, 2026 — Clean consumer routes

The route migration on `codex/consumer-clean-routes` builds on [draft #116](https://github.com/alwat83/ifyoumind/pull/116) at `18a9344aadd2a3cdbb132712de5e1c65d89aed72`. Public and signed-in navigation use the existing Angular app. Decisions use `/decisions`, `/decide`, and `/decisions/:id`. Account tools use top-level paths such as `/account` and `/pricing`. Known bookmarks and provider returns use same-app redirects that retain the route parameters and anchor. Existing guards still handle sign-in and verification. Local Hosting verified direct loads, legacy redirects and private metadata. Production is on #111 and needs separate release authorization.

## November 17, 2026 — One public question-to-answer journey

[Draft #116](https://github.com/alwat83/ifyoumind/pull/116) on `codex/consumer-question-entry` builds on [#115](https://github.com/alwat83/ifyoumind/pull/115) at `1e19500b21f6076060c9f9ab5cea24d7665017d4`. The homepage describes bills and city comparisons in plain language, surfaces the example tax limitation beside the finding, and asks what the Census figures can support. Discovery uses questions as section headings. Its existing footer returns visitors to the same public example by passing only its category. Local verification passed 78 Hosting browser tests, 36 standalone Discovery browser tests, 144 fast checks, both bundle checks, and the strengthened private-file return test in all three browser layouts. See the [review captures](../design/consumer-question-entry/) and [GitHub checks](https://github.com/alwat83/ifyoumind/pull/116/checks). Production retains the deployed #111 versions below. Release awaits the #111 live check and separate founder approval.

## November 17, 2026 — First useful Discovery answer

[Draft #115](https://github.com/alwat83/ifyoumind/pull/115) is integrated with deployed master `6dcffca4eb186c6e0da7431523d7137652e14990` per the [founder’s continuation directive](https://github.com/alwat83/ifyoumind/pull/115#issuecomment-6954547713). The change still leads with a labeled property-tax example and keeps evidence, correction and electricity available. The merge resolved only the append-only development log; the public Discovery change and its [review captures](../design/discovery-first-answer/) are unchanged. Follow the [exact-head checks](https://github.com/alwat83/ifyoumind/pull/115/checks) and PR body for the integrated results. No #115 release is authorized.

[PR #111](https://github.com/alwat83/ifyoumind/pull/111) was merged and [deployed](https://github.com/alwat83/ifyoumind/actions/runs/44126748079). Fresh Firebase readback verified Hosting `39dc573f3826dca6` (release `1794933315802000`) and ACTIVE city writer `createmarketintelligenceproject-00087-nub` at 100%. Rollback Hosting `cd0b78221355e0f4` remains finalized, and compatible writer `createmarketintelligenceproject-00086-ned` remains Ready.

The [founder authorized one synthetic save and same-attempt retry](https://github.com/alwat83/ifyoumind/pull/111#issuecomment-6955510854) in an existing internal QA workspace. Production preflight stopped before the write. The earlier smoke workspace has one verified active owner, seven saved decisions, one confirmed synthetic decision and zero free slots remaining this UTC month. Its QA designation and synthetic-only contents could not be established. No eligible workspace was identified. No attempt ID or live project was created. [Draft #115 at `1e19500b21f6076060c9f9ab5cea24d7665017d4`](https://github.com/alwat83/ifyoumind/pull/115) remains mergeable with both workflows green. Identify an existing designated QA workspace with a free slot to complete the live gate before seeking separate release approval.

## November 17, 2026 — Consumer-first directive and next delivery gate

The founder's [standing directive](../../AGENTS.md#standing-consumer-first-product-and-engineering-directive--november-17-2026) prioritizes useful evidence-backed first answers, plain-language understanding, and return use before further $79 funnel work. The existing report and subscriptions stay supported. Apply the Grandmother Test to significant consumer changes and record evidence in the [PR template](../../.github/pull_request_template.md).

GitHub master was verified at `1c4399d0165a06c285227d7e9631f0a7a63935ba`. [Draft #111](https://github.com/alwat83/ifyoumind/pull/111/checks) at `7d2e03213f5da3a8bbf55a9de352528dd8db8a0f` and [draft #112](https://github.com/alwat83/ifyoumind/pull/112/checks) at `375f5bd8c0fceb75768bf86aad8f189eb6d8eaae` remain open. Start [Issue #113](https://github.com/alwat83/ifyoumind/issues/113) after #111's production deployment and release gates are verified. Lead with a useful account-free property-tax finding, retain the electricity example, and test the first-use journey before any separately authorized release.

## November 16, 2026 — City Decision Brief evidence

**Merged and deployed.** [PR #109](https://github.com/alwat83/ifyoumind/pull/109) merged at `1c4399d0165a06c285227d7e9631f0a7a63935ba`. The [production workflow](https://github.com/alwat83/ifyoumind/actions/runs/44032196558) passed. The authorized brief shows traceable Census comparisons and withholds numerical comparisons without verified primary evidence. [Issue #108](https://github.com/alwat83/ifyoumind/issues/108) · [Demo and verification evidence](../product/CITY_DECISION_EVIDENCE.md).

[PR #111](https://github.com/alwat83/ifyoumind/pull/111) addresses [Issue #110](https://github.com/alwat83/ifyoumind/issues/110). It preserves the evidence disclosure on a recovered result and checks replay across the UTC month boundary. Both old and new clients share the transactional quota. See the November 17 entry above for independent production evidence and the open live smoke gate. [Draft #112](https://github.com/alwat83/ifyoumind/pull/112) remains separate.

## November 16, 2026 — Universal Decision Intelligence 4.0 architecture

**Proposed, documentation only.** The separate `codex/universal-decision-architecture` branch is based on master `4765a5cd0ee7eff598f02e74f5a50de94a7d3772`. The [ADR, contracts, controls and evaluation plan](../architecture/decision-intelligence/README.md) reuse the existing city path and keep tax and electricity in browser memory. [PR #106](https://github.com/alwat83/ifyoumind/pull/106) merged independently at `4765a5cd0ee7eff598f02e74f5a50de94a7d3772`; its [build](https://github.com/alwat83/ifyoumind/actions/runs/44003472896) and [authenticated QA](https://github.com/alwat83/ifyoumind/actions/runs/44003472991) passed. Preserving #106 behavior and a shared city save and quota mechanism are prerequisites for any rollout that changes creation. [Draft PR #96](https://github.com/alwat83/ifyoumind/pull/96) is optional and outside deterministic delivery.

## November 16, 2026 — Question-to-Answer Intelligence, Phase 1

**Merged.** [PR #106](https://github.com/alwat83/ifyoumind/pull/106) merged at `4765a5cd0ee7eff598f02e74f5a50de94a7d3772` and its [production workflow](https://github.com/alwat83/ifyoumind/actions/runs/44005130946) passed. Live smoke was outside this audit. The app sends recognized city questions straight to the existing free brief. Housing estimates and sources lead the answer. The user-supplied salary stays separate from Census household income. Manual place fields, private bill routes, free limits and report purchase remain available. [Journey evidence and release notes](../product/QUESTION_TO_ANSWER_PHASE_1.md) · [CI](https://github.com/alwat83/ifyoumind/pull/106/checks) · [Electric Minimal production workflow](https://github.com/alwat83/ifyoumind/actions/runs/43990589012).

## November 16, 2026 — Electric Minimal palette review

[Draft PR #105](https://github.com/alwat83/ifyoumind/pull/105) refines the existing Wow 3.3 surfaces through shared color tokens. Geometry, wrapping, content and controls match the live baseline in four paired preview captures. [Palette, screenshot and verification evidence](../design/electric-minimal/REVIEW.md). The approved [Wow 3.3 production release](https://github.com/alwat83/ifyoumind/blob/a29668c7f530579a185e9aa0023ded28dabed2c0/docs/design/wow-3-3/REVIEW.md#production-release-verification) remains the live baseline.

## November 16, 2026 — Wow 3.3 homepage hero draft

[Draft PR #104](https://github.com/alwat83/ifyoumind/pull/104) moves the worked property-tax question, its $420 finding, and optional evidence into the hero. It replaces the jump link and repeated chart. Existing Discovery and Business routes remain accessible. [Paired screenshots and review](../design/wow-3-3/REVIEW.md). The design candidate is local and draft-only. [PR #103 production and paid-pilot evidence](https://github.com/alwat83/ifyoumind/blob/d2c836449961ecbb57034ba0ba41408e90ef3e93/docs/growth/CHECKOUT_RELIABILITY_GATE.md) remains on the separate release record.

## November 15, 2026 — One-time Checkout reliability draft

`codex/one-time-checkout-reliability` from production merge `89f481712d7e66f2e63b0861eb004e439d3480e1`. The draft gives all $79 one-time requests a persisted decision-scoped Checkout attempt, Stripe idempotency and provider-state reconciliation. [Reliability gate and release considerations](../growth/CHECKOUT_RELIABILITY_GATE.md). The candidate requires Stripe sandbox verification, production key capability readback and separate release approval before a supervised live purchase. Production remains on the #102 release. [Release evidence](https://github.com/alwat83/ifyoumind/blob/50d867a8ddc5f423ce584db85360f84dc1497c66/docs/releases/report-handoff-20261115/LIVE_VERIFICATION.md).

Real Stripe preflight found a hosted URL rejected by the original draft. The focused correction is on [draft PR #103](https://github.com/alwat83/ifyoumind/pull/103). Authenticated Firebase readback confirmed Hosting `de4cfa6b28163962` and retained rollback versions. The deployed Stripe key matched the intended live account and the required read endpoints responded successfully. Live expansion had no existing PaymentIntent fixture. [Preflight, rollback and purchase gates](../growth/CHECKOUT_RELIABILITY_GATE.md#stripe-preflight-and-release-plan).

## November 15, 2026 — Revenue readiness and public sample handoff

**Production verified:** [#99](https://github.com/alwat83/ifyoumind/pull/99) merge `b22cb7582bbeb615b17b7fee34b7f6a3ec216560`, [successful deployment](https://github.com/alwat83/ifyoumind/actions/runs/43640676326), live Hosting `51e354bfe0e900e2`, previous finalized version `1beeaa395c606d55`. Birmingham, personal bill and parcel relevance still worked. Runtime subscription enrollment is empty and [#96](https://github.com/alwat83/ifyoumind/pull/96) staging revision `explainsyntheticmarket-00004-lor` was freshly verified OFF.

**Revenue candidate:** The signed-in public sample detoured through registration. `codex/revenue-readiness-report-handoff` routes established sessions to the Business brief with report intent. [Founder brief and evidence](../growth/REVENUE_READINESS_20261115.md). The current production $79 one-time offer and Stripe metadata were verified read-only. First independent settled purchase, fulfillment and saved report reopening remain unverified. [Portal #84](https://github.com/alwat83/ifyoumind/issues/84) and [enrollment #85](https://github.com/alwat83/ifyoumind/issues/85) remain open and distinct from the one-time sale.

**Local pilots:** [#95](https://github.com/alwat83/ifyoumind/pull/95) and [#101](https://github.com/alwat83/ifyoumind/pull/101) are still separate drafts with approved local protocols. No participant observations are available. [#101 facilitator guide and score sheet](https://github.com/alwat83/ifyoumind/blob/06727a28d21d032cc409b28ccc2f4d853aa3a831/docs/product/BILL_EXPLANATION_REVIEW.md#supervised-participant-protocol) start at P01. Physical iPhone and spoken VoiceOver remain unverified. [Notion coordination hub](https://app.notion.com/p/3eb02474659c81ecba55cc4eed184a71).

## November 14, 2026 — Product blueprint review

**Approved:** [Product audit and blueprint](../product/PRODUCT_EXPERIENCE_BLUEPRINT.md). Preserve the current experience; review #99 first, then evaluate the separate typed-input #95 and real first-use friction. Founder authorized preparation of #99 and #95. Both still require separate authorization to release or run a pilot.

**Production:** [PR #98](https://github.com/alwat83/ifyoumind/pull/98) merged at `dbc872a977f062f94752578ca88fd56398e0c3c5`; [deployment](https://github.com/alwat83/ifyoumind/actions/runs/43623896871) succeeded. Verified active Hosting version `8dea909c53f33887`, closed enrollment and anonymous mobile tax, cited sample and sign-in handoff. Production protected and commercial actions were not exercised.

**Separate drafts:** [#99](https://github.com/alwat83/ifyoumind/pull/99) at `6f61d2ca1cc841ecfeba44c6dc186701b5181b2c` passed [build](https://github.com/alwat83/ifyoumind/actions/runs/43632056972) and [authenticated QA](https://github.com/alwat83/ifyoumind/actions/runs/43632056925) with 144 browser cases. [#95](https://github.com/alwat83/ifyoumind/pull/95) typed Bill Discovery and [#96](https://github.com/alwat83/ifyoumind/pull/96) remain separate; staging AI revision `explainsyntheticmarket-00004-lor` is flag-off. [Portal #84](https://github.com/alwat83/ifyoumind/issues/84) and [enrollment #85](https://github.com/alwat83/ifyoumind/issues/85) remain open.

## November 13 Pacific / November 14 UTC — Property-tax-first homepage

**Draft for founder visual review.** Branch `codex/property-tax-first` from master `59a4b80a8e427a13e0d8bee0f753f8954ea8611f`. The homeowner question leads into a free made-up $420 comparison, with the assessment/rates check before the optional evidence. Public Discovery, electricity, city comparisons and Business destinations remain available. The existing [typed Bill Discovery draft #95](https://github.com/alwat83/ifyoumind/pull/95) stays separate. [Plan and screenshots](../product/PROPERTY_TAX_FIRST.md)

**AI milestone closed separately.** [Draft #96](https://github.com/alwat83/ifyoumind/pull/96) passed [Launch build](https://github.com/alwat83/ifyoumind/actions/runs/43570792541) and [Authenticated QA](https://github.com/alwat83/ifyoumind/actions/runs/43570792605) on final head `f36dcf1de386cc0d91c4dfed6d9957178a20fc14`. Read-only staging metadata confirmed `explainsyntheticmarket-00004-lor` at 100% and flag off. The provider authorization is exhausted. The exact billed charge remains unverified. Any proposed production pilot needs a narrowly scoped deployment package, production identity and secret review, data minimization, consent and retention review for real data, and separately approved operating and spend controls. [Staging evidence](https://github.com/alwat83/ifyoumind/blob/f36dcf1de386cc0d91c4dfed6d9957178a20fc14/docs/product/OPENAI_ACTIVATION_READINESS.md#one-authorized-openai-generation)


## November 12, 2026 — Starter and Plus pricing readiness

**Draft candidate** [PR #93 and exact-head checks](https://github.com/alwat83/ifyoumind/pull/93/checks) on `codex/starter-plus-pricing-readiness` from Wow 3.2 `900dd2648f95358ef5e1416aa8a2cfd2f5c4be12`. [Pricing readiness, production and Stripe readbacks, and matched visuals](../growth/PRICING_READINESS.md). PR #87 is merged and deployed dormant. Live Starter and Plus prices and the portal configuration were verified read-only. The current workflow forces enrollment empty. Existing Pro and $79 billing are preserved. Separate exact release and enrollment authorization are required. Issue #84 remains open.

## November 12, 2026 — Wow 3.2 brand integrity follow-up

**[Draft PR #92](https://github.com/alwat83/ifyoumind/pull/92).** Continued the existing candidate from green head `267b622fbee5e9d60e0f03dd7d919e5c59f8e6c8`. The static 404 uses the shared design and retains HTTP 404. Account explains the Stripe transition and shows payment attention and errors in context. Existing Ask and Advanced navigation links stay inside the workspace. [Surface inventory, supplemental captures and nine journey checks](../design/wow-3-2/BRAND_INTEGRITY.md). [Design system and visual baseline procedure](../design/DESIGN_SYSTEM.md). Twenty-two individually reviewed Linux images are committed, with missing or unexplained differences failing CI. [Exact draft head and checks](https://github.com/alwat83/ifyoumind/pull/92/checks). Legacy Angular Karma compilation still has 11 documented diagnostics. Founder review and separate production authorization remain pending. Live portal verification stays on [Issue #84](https://github.com/alwat83/ifyoumind/issues/84).

## November 12, 2026 — Wow 3.2 visual consistency

**[Draft PR #92](https://github.com/alwat83/ifyoumind/pull/92).** `codex/wow-3-2-visual-consistency` starts at founder-approved [PR #91](https://github.com/alwat83/ifyoumind/pull/91) head `165b5bbe6f2d9f2c3ceb424ffc289ce7bcf4080c`. [Visual matrix, matched screenshots and verification](../design/wow-3-2/REVIEW.md). The shared presentation spans Discovery, auth, dashboard and history, Business reports, checkout, account, data and legal pages. Ask and narrow password recovery no longer overflow in the tested fixtures. The [draft checks](https://github.com/alwat83/ifyoumind/pull/92/checks) record CI at the candidate head. [Issue #89](https://github.com/alwat83/ifyoumind/issues/89#issuecomment-6842747221) and the [Notion hub](https://app.notion.com/p/3eb02474659c81ecba55cc4eed184a71) carry the linked handoff. PR #88 remains the production baseline. Founder review and separate release authorization remain pending.

## November 12, 2026 — Wow 3.1 cross-surface review

**Committed for draft review.** [PR #91](https://github.com/alwat83/ifyoumind/pull/91) extends the already tested Wow 3.1 head `36b9c1e420fb3fd1c76b3344fcffc1525498bb83` with a clearer hero line, explicit evidence toggle, journey coverage, and the durable cross-surface standard. [Impact matrix, full-page evidence and four journeys](../design/wow-3-20261112/CROSS_SURFACE.md). The draft records exact-head checks. PR #90 stays the comparison and PR #88 remains the deployed baseline. Founder authorization is required for release.

## November 12, 2026 — Wow 3.1

**Committed for draft review.** The founder approved Wow 3.0 as the preferred visual direction. [Draft PR #91](https://github.com/alwat83/ifyoumind/pull/91) continues from `69cc8c985b7c7e5d0e9a904530b24a42506647a5` with targeted first-use and conversion improvements. [Before and after, conversion path and verification](../design/wow-3-20261112/REVIEW.md). PR #90 remains the Wow 2.2 comparison, and #88 remains the verified production baseline. Separate release authorization is pending.

## November 12, 2026 — Wow 3.0 design review

**Committed for draft review.** The founder rejected the visual direction in [PR #90](https://github.com/alwat83/ifyoumind/pull/90). Wow 3.0 is on `codex/wow-3-editorial-homepage` from master `449f829f733553c4c8afbf6c0748d82566b0048e`. [Full desktop and mobile comparison](../design/wow-3-20261112/REVIEW.md). The three-section homepage pairs a photographic hero, an interactive evidence demo and a short Decision Reports section. PR #90 remains the comparison baseline at `6a1f33d35e3547d218e22351ee89e81aaedfdf36`. PR #88 remains the verified production baseline. Founder visual review and a separate release decision are pending.

## November 12, 2026 — Starter and Plus launch candidate

**Committed for draft review.** [Issue #85](https://github.com/alwat83/ifyoumind/issues/85) and [draft PR #87](https://github.com/alwat83/ifyoumind/pull/87) implement Free → sourced result → Starter $4.99/1 or Plus $9.99/3 → paid invoice → reserved report → saved decision. The feature starts from production master `e5d8f15fb9171a3723fdfc324dd0066d8d5caf5e`. Enrollment is disabled by default and capped at ten workspaces. Existing $79 and $39 paths and previously unlocked reports remain. The $3.99 experiment is deferred. [Evidence, measured workload, and staged approvals](../growth/SUBSCRIPTION_LAUNCH.md)

Both GitHub workflows passed on the implementation SHA. Local builds and the targeted Functions, commerce, rules, web and desktop/mobile suites passed. Stripe sandbox verified hosted Starter and Plus Checkout and return, paid invoice replay, a Test Clock renewal, portal return and scheduled cancellation. Live catalog, deployment and enrollment remain gated by founder approval, cost and permission readback, and the applicable live portal decision. PR #82 and [Issue #84](https://github.com/alwat83/ifyoumind/issues/84) stay separate. No live Stripe change, rollout, merge, deployment or outreach.

## Current — November 5, 2026: keep focus; first-use validation ready

OpenAI / Codex. Founder directs “Let's keep it going and the focus.” Continue the first-screen discovery work and validate actual comprehension before broader changes. **Prepared/source-reviewed, no new interface implementation or human study conducted.** Separate documentation branch `codex/first-use-validation-20261105` from PR76 exact `3eb27893c3be6aad43cb0c07e173d412c8ee8103` preserves its tested head and PR74 campaign. [Ready facilitator script, answer key, decision rules and ranked commercial opportunities](../design/first-seconds/FIRST_USE_VALIDATION.md); [blank private-session template](../design/first-seconds/SESSION_TEMPLATE.md). Candidate screenshots/source reviewed; no new confirmed defect. No app/dependency/backend changes.

**Fresh read-only CI verification:** exact76head [build41969293482 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/41969293482), [QA41969293743 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/41969293743); individual build/browser/isolation/commerce/authenticated test steps completed successfully. [Observation JSON](../design/first-seconds/CI_OBSERVATION_2026-11-05.json). These are existing runs, not freshly executed tests; prior137fast/66browser results remain historical. Screenshot hashes, document links, append-only history and diff checks verified separately for this packet; no app build/test rerun. Historical91lint/11Angular debt, known fixture skip/warnings and device/Safari/spokenSR/real-signup/payment/human-comprehension limits retained.

**Git/release:** PR76 remains draft/unmerged; documentation descendant is not a replacement candidate or release approval. Production last verified November4 PR75/`c01c93cd1c270949b4c778f4d52e4af1f1e8b25e`, Hosting608bc867ecf986ac; not newly queried/smoked here. No merge/deploy/outreach/spend/Stripe/pricing change. Existing campaign/private work and prunable prior-worktree records preserved. Notion synchronization/final documentation SHA recorded with this assignment's handoff; no unknown human/customer/revenue metrics converted to zero.

**Next three:** (1) run the prepared small first-use round with already-permitted participants; no outbound recruitment while Pending Founder Setup; (2) choose at most one reproducible comprehension/navigation/evidence obstacle to fix, or retain the candidate if none is demonstrated; (3) submit the unchanged or revised exact-head release package for separate founder decision, then monitor/verify only if authorized. Recommended next assignment: observed mobile first-use sessions, not more speculative redesign or campaign volume.

## Prior snapshot — November 4

## Current — November 4, 2026: first-seconds engagement iteration

OpenAI / Codex. Founder clarified the design must maintain engagement and earn attention in seconds. **Implemented and locally tested, not merged/deployed.** Branch `codex/first-seconds-discovery` from release handoff `da2ad4d`; live application base remains `c01c93c`. [Review/screenshots/evidence/rollback](../design/first-seconds/REVIEW.md). Concrete hero headline, first-screen interactive synthetic findings, category-aware free action, arithmetic disclosure, preserved playful art and optional Business funnel. No backend/engine/auth/Stripe/dependency change.

Final production/local builds PASS, fast137 PASS, final actual-Hosting browser66 PASS at1280/390/320 (including first-screen metrics/CTA and open-evidence switch regression), targeted landing lint and production bundle guard PASS. Candidate exact-head CI/PR tracked in GitHub and final conversation, never inferred from base. Build warnings and historical global91lint/11Angular diagnostics remain disclosed; human comprehension/engagement/conversion/retention/native-device/payment checks not claimed. See review for precise coverage and limits. No release, production writes, new customer/revenue/spend/outreach; financial baseline unchanged, outbound Pending Founder Setup. Root FRED/sitemap and PR74/private campaign work preserved.

**Next three:** founder design review; permitted five-second first-use observations; separate release decision and exact-head/live verification. Highest commercial opportunity is proving useful first sessions before further speculative design expansion.

## Previous snapshots (history)

## Current — November 4, 2026: visual redesign live

OpenAI / Codex. **Merged, deployed, production verified** within read-only scope. Founder explicitly authorized reviewed PR75 release. Source `4abebc6`, production `c01c93cd1c270949b4c778f4d52e4af1f1e8b25e`; tested/merged trees identical. [Build41886135353](https://github.com/alwat83/ifyoumind/actions/runs/41886135353)/[fullQA41886135398](https://github.com/alwat83/ifyoumind/actions/runs/41886135398) SUCCESS; [deployment41887559100](https://github.com/alwat83/ifyoumind/actions/runs/41887559100) SUCCESS. Hosting608bc867ecf986ac released 2026-11-04T18:31:58.849Z / 2026-11-04 12:31:58 PM CST. [Release evidence/live screenshots/rollback](../releases/visual-discovery-20261104/LIVE_VERIFICATION.md).

30live desktop/mobile/320px checksPASS0FAIL; source cells/correction/clear/offline/privacy and two read-only public sample calls verified. Full CI:286browser/137fast/72Functions/rules7/org5/commerce29 PASS; fixture24PASS+1existingSKIP. Ubuntu-latest26.04 incompatibility repaired with QA-only24.04 pin; stale footer-label assertion repaired, final112appbrowserPASS. Earlier failed attempts not passes. No app change from approved design during release repairs.

Prior Hostingef3836b4e2285dfe retained FINALIZED44files/notdeleted. No backend/dependency/auth/Stripe/pricing change, real signup/payment/outreach/new AI/PDF/storage/category or traction claim. Existing lint91/Angular11 historical debt, warnings/manual-device/Safari/SR/real-account/payment/human-comprehension limits remain. Financial baseline unchanged. Outbound Pending Founder Setup. Root FRED/sitemap, source PR75 head, PR74/private drafts preserved. Separate codex/visual-redesign-production-handoff stores evidence; no additional master push/deploy.

**Next three:** founder reviews live design; observe first-use understanding and example completion; improve demonstrated friction separately. Release approval is fulfilled, not blanket future authority.

## Previous snapshot (history)

## Current — November 4, 2026: visual-first redesign candidate

OpenAI / Codex. **Committed and locally tested, not merged/deployed.** [Draft PR75](https://github.com/alwat83/ifyoumind/pull/75), application `cff948a1207305b789ffeeca8bbb73b1d6c03957`. New-head CI was not yet listed immediately after PR creation; not a pass. Founder explicitly pivots to modern, clean, simple, imagery-led and playful design with less text and less effort understanding/trying ifYouMind. This supersedes earlier no-redesign assignment scope, while preserving release/outbound gates. [Working review and screenshots](../design/visual-first/REVIEW.md).

Separate `codex/visual-first-discovery` starts from `origin/master` / production source `65dc4912a8bf7ccde31926651eb0f3c4b05cd039`. Current root checkout remains old FRED `1a7c78c` with pre-existing sitemap edit, preserved untouched. Isolated design worktree: `/private/tmp/ifyoumind-visual-discovery`; preview `http://127.0.0.1:4320/`. Latest acquisition handoff/marketing ownership is preserved at PR74 / `43fe802`; no private research or campaign ancestry imported.

Custom optimized 3D image, concise visual homepage, keyboard-operated synthetic preview switch, allowlisted direct electricity/tax example links, matching discovery entry/result palette. Existing supported USD CSV/privacy/evidence/correction/recovery/clear and Business sample/free brief/$79 report/$39 monthly Pro with five reports/paid intent remain. Home metadata updated. No backend/dependency/price/auth/Stripe changes.

**Fresh checks:** production and local builds PASS; fast137/137; actual Hosting/browser63/63 at1280/390/320; 18 additional public navigation/SEO/a11y browser checks PASS; targeted TS/HTML lint clean; production bundle and public/preview isolation guards PASS. Both example choices and hero action stay accessible on their tested first mobile screens, no overflow; automated WCAG checks and direct heading contrasts pass. First browser run62PASS/1FAIL caught a tall mobile entry; fixed, complete final63PASS0FAIL0SKIP. Initial sandbox build/server were blocked; approved local execution succeeded. Screenshot capture through in-app browser unavailable; real Playwright screenshots captured/reviewed and preserved. Known global lint91/Angular11/one integration skip are historical baseline evidence, not rerun or claimed resolved; real signup/payment, Safari/iOS, screen-reader speech, novice comprehension and conversion remain unverified. Main bundle660.52kB/500kB warning; styles retain warnings below8kB error budgets. Exact new commit/PR/CI evidence is linked in review/conversation; never substitute base CI.

**Production:** October26 deployment40344228960 SUCCESS at65dc491; previous handoff Hostingef3836b4e2285dfe/live verification retained as dated historical evidence. November4 limited live check found both examples/evidence/clear working. This design is not merged/live; no new production deployment or current Hosting-version API claim. Outbound **Pending Founder Setup**. No new customers/revenue/traffic outcomes; October22 approved financial baseline remains dated, not refreshed.

**Next three:** founder reviews/iterates this actual design; observe first-time understanding and successful example completion; after a separate explicit release approval and CI, merge/deploy only the reviewed candidate and verify live. Prioritize observed confusion over new categories/features. No sender/account reminders.

## Earlier handoff (preserved history)

Observed October 24, 2026 CDT, OpenAI / Codex. GitHub/repository authoritative; existing Notion hub `3eb02474659c81ecba55cc4eed184a71` synchronized. Read AGENTS and recent append-only log. **Clean-slate zero-to-one product: consumer launch milestone achieved; real-user learning/first independent sale next.**

## Latest — resumed discovery integration candidate, not deployed

Founder explicitly resumed development October24. **Implemented** `/discover/` on separate `codex/discovery-integration`, based on reviewed72head73fc727 plus founder documentation8ebff3c;70→71→72 source ancestry included once, original heads/PRs/worktrees preserved. [Exact scope, local results, screenshots, production/rollback evidence and approval package](../product/discovery-integration/RELEASE_REVIEW.md). Local production-artifact demo **http://127.0.0.1:4317/discover/**. Both examples/recognized CSVs/source evidence/correction/recovery/switch/clear work without signup or prompts. Existing Angular components are served through the isolated public bootstrap inside the production artifact; no Business providers in discovery. Homepage gets one navigation entry; Business/auth79/39/Stripe/backend/dependencies unchanged. Scoped privacy policy/Hosting headers/301/404 and noindex pilot metadata implemented.

**New local verification:**137fast/48integrated Hosting-browser PASS at1280/390/320,0checked automated WCAG violations/discovery externalrequests/writes/storage. Production/local builds and explicit public allowlist+legacy isolation/production fixture guards/targeted lint PASS. Global91lint/11Angular compiler failures unchanged,0new/removed; Angular suite did not execute. Existing integration skip/manual physical-device/nativeSafari/spokenSR/novice gaps remain. Connected Chrome desktop flow now directly verified. Broad local Business56desktop scenarios passed before worker transition stalled; interrupted result is not112PASS. CI-style retry and final new-head full CI are pinned in integration draft PR after push, not inferred from source PR checks.

**Fresh production evidence:** master74a91fb15d408893448f925cedcec4e47868dec0; Hosting a4b9fd4f6533ce8b/live release1792769133782000 still current and FINALIZED/41files/notdeleted at2026-10-24T21:54:41Z. Homepage/sample/register/guides200,discovery404 until release,unknown404. No deployment performed. Source70/71/72 freshly OPEN/DRAFT/MERGEABLE,unchanged exact heads and build/QA SUCCESS. New integration SHA/PR/exact-head CI pinned in GitHub after commit/push. All local changes in this branch are this assignment's implementation/docs/tests; private launch material untouched.

**Gate:** release review after final exact-head CI, then separate explicit founder approval before merge/deploy. Current workflow deploys Hosting plus listed unchanged Functions/rules/indexes/Storage; never imply Hosting-only. Restore then-current retained version only under applicable rollback authorization; frontend rollback does not revert backend/Git. No AI/PDF/server upload/external comparison/new categories/prices/outreach. Aesthetic remains unfinished; outbound **Pending Founder Setup**.

**Next three:** (1) founder reviews the integrated demo and exact release package; (2) after explicit release authorization, revalidate exact SHA/gates/rollback, merge only integration PR and monitor deployment/read-only smoke; (3) after release, observe a first-time discovery experience and record actual feedback, no speculative expansion or traction claims.

## Historical — founder direction approved; development paused

**October 24 founder decision:** PR72's unified discovery **product direction accepted; visual aesthetic not final**. Narrow `/discover/` integration planning and implementation approved on a **separate feature branch after the next session resumes**. Current production homepage, Business functionality, $79/report and $39/month Pro, browser-local processing and privacy/capability restrictions must remain intact. No additional redesign or feature expansion authorized today. **Record this direction, then stop development until the next founder session.** No integration code or branch created today; no runtime changes.

**Preserved review candidate:** [draft PR72](https://github.com/alwat83/ifyoumind/pull/72) freshly OPEN/DRAFT/MERGEABLE, exact `73fc727486b0269a1a4d2680454ab4760299a71d`. [Build40055489303](https://github.com/alwat83/ifyoumind/actions/runs/40055489303) / [QA40055489304](https://github.com/alwat83/ifyoumind/actions/runs/40055489304) are prior verified SUCCESS evidence at that candidate; no engineering tests/builds rerun for this documentation-only record. Existing 91 lint errors,11 Angular compiler diagnostics,1 integration skip and manual native-device/Safari/spoken-SR/novice-comprehension gaps remain. PR70/71 and other worktrees/private drafts preserved. Documentation-only `codex/discovery-founder-direction` branches from72 without moving its head; its final commit is linked in the PR72 decision comment.

**Release status:** `/discover/` remains planned, not implemented or deployed. No merge/deployment authorization. Existing [integration/release plan](../product/discovery-unified/RELEASE_PLAN.md) is supporting context; its implementation gate is now satisfied, release gates are not. Production not re-queried today, no new production/customer/revenue claims. Outbound **Pending Founder Setup**; no sender questions or external communications.

**Next three, only when the founder resumes:** (1) re-read this decision and inspect latest Git/PR/master state; (2) implement the approved narrow `/discover/` integration on a separate feature branch, preserving the current homepage and privacy boundary; (3) test the integrated candidate and present an exact-head package for separate founder release authorization. Visual design remains open, not authorization for a redesign.

## Historical — unified local discovery, founder review candidate

**Working locally:** `codex/unified-local-discovery`, based on PR71 `b26b5bd4e840b0fc5d59bd60b2d40412a1815a24`. Open **http://127.0.0.1:4315/**, choose property tax or electricity and try an example immediately. [Founder walkthrough, 27 screenshots and exact local evidence](../product/discovery-unified/REVIEW.md); [production integration/release proposal](../product/discovery-unified/RELEASE_PLAN.md). One shared host/engine/evidence renderer, explicit supported CSVs, browser-local processing, corrections/read-error recovery and clearing. Switching categories cancels pending reads and clears old data/evidence. No prompts, registration or provider calls.

**Verified:** 135 fast, 36 unified browser, 48 independent tax browser and 27 independent electricity browser PASS; desktop 1280px/mobile 390px/narrow 320px. Zero checked automated WCAG violations, external requests, writes or browser storage. Production and all three preview builds, exclusion/privacy guards and targeted lint PASS. Global 91 lint errors and 11 Angular compiler diagnostics remain FAIL with identical parent signatures, zero new/removed; legacy Angular tests did not execute. Existing integration skip is not a pass. Shared host style 5.06kB warning, below unchanged 8kB error budget. Initial root-selector failure and two narrow first-finding failures were fixed before final passes. Direct in-app keyboard example/evidence/clear/switch passed. Native device/Safari/spoken screen-reader and novice comprehension remain unverified. At 320×568 the second category needs vertical scrolling; both result headings fit the first screen.

**GitHub:** PR70 `169128cba5464bf9d1a89574ca2399aaaae18c4b` and PR71 `b26b5bd4e840b0fc5d59bd60b2d40412a1815a24` freshly OPEN/DRAFT/MERGEABLE with exact-head build/QA SUCCESS. PR71 has one additional commit above PR70; review logical order70→71→unified, do not replay ancestry. New unified draft PR, final SHA and exact-head CI results are pinned in GitHub after push, not inferred from parent checks. Other worktrees, private drafts and source branches preserved; approved standalone generated demos restored after regression checks.

**Release decision:** GO for unified local founder review; public deployment NO-GO pending implementation, verification and separate authorization. Production remains last verified `74a91fb15d408893448f925cedcec4e47868dec0` / Hosting `a4b9fd4f6533ce8b`, not freshly queried here. Current production still excludes discovery. Recommend a separately reviewed static `/discover/` island and one integrated approved release, avoiding three automatic master deployments; no production integration implemented here. Business $79/$39, backend, dependencies, Stripe and deploy workflow unchanged. No customer or revenue outcome claimed. Outbound **Pending Founder Setup**.

**Next three:** (1) founder interacts with both journeys and reviews the consolidated evidence; (2) approve the narrow public integration implementation scope before that separate feature-branch assignment; (3) close available native-device/SR gaps and prepare one exact-head pilot/release approval after integration tests. No additional categories or homepage overhaul.

## Historical — Phase1 final review and approved local electricity prototype

**PR70 preserved at169128cba5464bf9d1a89574ca2399aaaae18c4b**, OPEN/DRAFT/MERGEABLE; exact-head [build40009760159](https://github.com/alwat83/ifyoumind/actions/runs/40009760159) and [QA40009760130](https://github.com/alwat83/ifyoumind/actions/runs/40009760130) freshly revalidatedSUCCESS. [Final Phase1 decision/manual checks/limits](../product/discovery-phase1/FINAL_READINESS.md): **GO for founder approval of its reviewed local-only scope**, no merge/deploy permission. Direct in-app keyboard example/evidence/correction→error→recovery/clear passed. Safari and Simulator UI control timed out; inventory found a booted iPhone17Pro/iOS26.5 but no device interaction pass. Chrome extension reported installed, yet browser inventory/explicit Chrome request had no available Chrome connection. SpokenSR/physicaldevices/novice comprehension unverified. Production homepage intentionally has no discovery route/link.

Founder subsequently approved detailed design/local prototype for one electricity CSV. Separate **codex/electricity-discovery-prototype** branches from preserved70head. [Electricity review/design/screenshots](../product/discovery-electricity/REVIEW.md); local **http://127.0.0.1:4314/** (`npm run build:electricity`, `npm run start:electricity`). Source70demo remains4313; approved build restored after testing shared refactor. Same shared CSV/money/comparison engine, evidence contracts, finding component and file/correction/clear lifecycle, with typed electricity date/unit/classification adapter. Consumption, total billed and rational whole-bill average are distinct; source-identified charges reconcile, unknown split stays unknown, zero usage has no average, no tariff/causal/savings inference.

Local **135fastPASS (24tax+16electricityunit included),48taxbrowser/27electricitybrowserPASS** at1280/390/320;0automated checked WCAG violations/externalrequests/writes/storage. Production/tax/electricity builds, preflight/production33fileguard/21JSexclusion/bothpreviewisolation/targetedlintPASS. Fresh global91lint/11AngularcompilerFAIL identical signatures0new/removed; legacy test attempt also occupiedKarma9876,no test execution. ExistingintegrationSKIP unchanged. Prototype preview209.75kB/61.55transfer;hoststyle5.06kB warning/below8error;budgetsunchanged. Initial47taxPASS/1narrowFAIL fixed child typography; initial electricity narrow capture580.19px fixed month badge and protected by assertion. Exact new-head CI/PR links pinned in GitHub afterpush; prior70CI not substituted.

No production import/route/provider/dependency/Business/backend/Stripe/pricing/deploymentworkflow change. Neither70 nor electricity merged/deployed. Production remains lastverified74a91fb/Hostinga4b9fd4f6533ce8b, not freshly queried here. PDF/AI/externalcomparisons/serverstorage/publicintegration still separately gated. Outbound **Pending Founder Setup**;private drafts preserved, no outreach/payment/accountsetuprequests. No outside-user/revenue claims;approvedfinancialbaseline untouched.

**Next three:** (1) founder decides Phase1 acceptance/release scope separately; (2) interact with electricity example,average/source,unknown split,correction/clear and fix observed friction; (3) close available browser/device/SR gaps before any public pilot, with separate approval. Review electricity as dependent on70; never use it to bypass70approval or replay shared ancestry.

## Historical — PR70 founder follow-up, local review only

Founder confirms automatic discovery is the product foundation. Continued **codex/automatic-discovery-phase1** from preserved d80bf7bd24377113de484735bd1398365546ed25; [draft PR70](https://github.com/alwat83/ifyoumind/pull/70) stays separate from master. [Updated walkthrough/screenshots](../product/discovery-phase1/REVIEW.md), [focused changes and proposed Phase2](../product/discovery-phase1/FOUNDER_FOLLOWUP.md). Local demo **http://127.0.0.1:4313/** (`npm run build:discovery`, `npm run start:discovery`). Production homepage has no discovery link/route; do not describe this as live.

Conversational charge/contribution/pattern wording preserves exact source cells/equations/caveats. Fixed misleading completed-discovery heading for insufficient/edited data and raw native-file-error leakage; console retains only error name. Added12browserchecks across three widths for first-screen CTA, repeated read failure/retry, expanded evidence clearing, pending read replacement and oversized/empty inputs. **24unit/119fast/48browserPASS**,0automated checked WCAG violations/externalrequests/writes/storage. Both builds/production33fileguard/isolation21JSguard/changed-source lint PASS. Global **91lint/11Angular compiler diagnostics FAIL**, fresh signature comparison0new/removed; legacy Angular suite did not execute. Existing integrationSKIP remains explicit. Preview197.50kB/58.11transfer;style6.71kB warns above4/below8, budgets unchanged. Production659.80/178.02; Business/backend/Stripe/pricing/dependencies/deployment workflow untouched. New exact-head CI is recorded in PR70 after push, not inferred from d80. Initial follow-up45PASS/3FAIL was incorrect empty-file message expectation, corrected final48PASS.

15updated synthetic screenshots. Welcome CTA and first finding inside1280/390/320viewports; narrow heading bottom560.69at320×568. First-click50–107ms on reference Chrome, not field/human comprehension. Physical iOS/Safari/manual screen-reader speech/novice usefulness unverified. No new outside-user/revenue claim.

**Recommended Phase2, not implemented/approved:** one local electricity-bill CSV, two compatible equal-duration periods, deterministic cost/usage/charge changes with source cells. Separate typed adapter, extract only genuinely shared utilities; no universal parser. AI/PDF/external comparisons/server storage/public integration require separate approval. Current approval still local Phase1 only; **no merge/deploy**, no provider calls/upload/persistence/Stripe/payment/outreach. Production stays last verified74a91fb/Hostinga4b9fd4f6533ce8b, not re-queried here. Other worktrees/PR69/private drafts preserved. Outbound **Pending Founder Setup**, no account questions.

**Next three:** (1) founder interact with updated example/evidence/correction/insufficient/clear; (2) close observed local usability and manual device/SR gaps, no unsolicited outreach; (3) founder decides the narrowly scoped local electricity Phase2 proposal before implementation. No release authority inferred.

## Historical — PR #68 deployed; automatic-discovery founder review

**Only the #68 merge/deployment operation performed under explicit founder authorization** of f75879544b610ae7e59905f4b317296a48b0fdb3 after unchanged gates/scope/rollback revalidation. Production commit **74a91fb15d408893448f925cedcec4e47868dec0**, approved tree identical. [Deployment39977778362 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39977778362). Hosting **a4b9fd4f6533ce8b**, release1792769133782000 at15:25:33Z/10:25a.m.CDT. **Fresh23live browser scenariosPASS0FAIL;56SEO observations/9URLs unchanged metadata/status.** Retry/persistent/offline/timeout/keyboard actual recovery tested via browser-local fault simulation; four read-only public samplePOSTs, no accounts/payments/outreach. Prices79report/39monthlyPro/five reports preserved. [Live evidence/screenshots/rollback](../releases/consumer-recovery/production/LIVE_VERIFICATION.md). Old e0c914 remains FINALIZED/retained as approval-gated Hosting rollback; Hosting restore does not revert backend/rules/master. Global91lint/11Angular compiler failures,1integration skip and acknowledged manual device/SR/signup/PDF/payment gaps remain. GitHub auto-marks #67 MERGED through shared approved ancestry; its branch/head7ef80a3 preserved, no separate merge operation/master commit/deployment. Other previously open heads and original worktrees preserved.

**Current product direction: “You bring the data. We’ll find the story.”** Automatic useful discovery before a person knows which questions to ask; no prompt literacy required. [Architecture/reuse audit, narrow tax-data POC proposal and first-time walkthrough](../product/AUTOMATIC_DISCOVERY_PROPOSAL.md) are **PROPOSED, not a new implementation/release**. Existing guarded mapped CSV/analysis is narrower than arbitrary uploads or automatic AI. Fresh function inventory confirms no synthesis/FRED callable; FRED stays separate worktree. Local CSV blank→0 conversion reproduced, recorded as a new-pipeline validation gap, not fixed here. Synthetic arithmetic example prepared/verified; real PDF extraction/end-to-end AI/cost/privacy controls await approval and implementation. No actual homeowner data/model calls.

Earlier three homepage concepts remain **local review-only** in ignored `tmp/homepage-vision-20261023/`, not an approved question-led redesign; all three have desktop/mobile captures and12local browser checksPASS after fixing local hash navigation. Not imported into app/build or publicly hosted. They are supporting exploration; no more full redesign before discovery-slice review. Outbound **Pending Founder Setup**, private launch drafts unsent, no sender questions, financial baseline/customer metrics unchanged.

**Current next three (supersedes historical lists):** (1) founder reviews narrow discovery scope, CSV-first/one PDF template and privacy gates; (2) after scope approval, implement a local no-prompt discovery slice with exact source-cell evidence and strict missing-value handling, no paid provider or public release implied; (3) next smallest existing-consumer improvement: dataset/vintage-specific source-link names on a separate branch with accessible-name/target regression. Separate release authorization required for every future production change.

## Historical — PR #68 pre-release review, October23 10:15a.m. CDT

**GO for founder release approval; no merge/deployment authorized.** Exact [#68](https://github.com/alwat83/ifyoumind/pull/68) head **`f75879544b610ae7e59905f4b317296a48b0fdb3`**, base/master1f09e6e, OPEN/DRAFT, MERGEABLE/CLEAN. [Build39970202484 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39970202484); [QA39970201552 attempt2 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39970201552/attempts/2), both exact head. GitHub protection/rules absent; checks are explicit release gates, not GitHub-enforced. CI logs:95fast/72Functions/7rules/5org/29commerce/24fixturesPASS+1existingSKIP;112browserPASS. Fresh local8unitPASS,11/11 screenshot hashes and all images reviewed. No application changes in final review; candidate head remains pinned. [Definitive review/approval text/rollback](../ux/consumer-reliability/FINAL_READINESS.md).

Fresh15:11Z Hosting: live **e0c9142f16a5e741**, release1792718839722000; rollback target GET FINALIZED/not deleted,41files, domains ACTIVE. Production remains1f09e6e. Fresh rendered homepage/prices79/39/registration/samplehref/no-overflow PASS1280/390/320; read-only HTTP six200/two404. No signup/payment or new deployment. Candidate preserves Business report/pricing/registration and excludes private research/Life calculators. Pre-existing global lint91/Angular compiler11 still FAIL unchanged; one existing server-verification assertion SKIP; physical devices/Safari/manualSR/positive live signup-email/fulfillment/nativePDF/fieldCWV/real payment unverified. Prior full local production build/SEO/a11y evidence reviewed, not rerun today.

Final review records live on separate **codex/pr68-final-release-review** documentation branch, not #68. Existing #67 head7ef80a3/open/draft preserved; its shared docs history is in #68 once, do not merge it blindly afterward. Other worktrees/local changes preserved. GitHub comment pins final review; no extra application PR or release scope added. Notion synchronization recorded in completion handoff.

**Current next three (supersedes historical task lists below):** (1) founder decides the exact #68 merge/automatic-deployment authorization; (2) if authorized, revalidate gates, monitor deployment and read-only production smoke, no real purchase; (3) recommended next small usability assignment: dataset-specific source-link names, currently repeated “Open source,” on a separate branch with focused regression. This is a source-verified clarity recommendation, not observed user confusion or an accessibility failure. Outbound **Pending Founder Setup**, no sender questions or sends; private launch drafts and approved October22 financial baseline preserved, no customer/revenue result inferred.

## Current founder decision — Pending Founder Setup

October23,2026 CDT. LinkedIn publishing profile, official ifYouMind sending email and outreach channels will be configured and approved later. **Defer all external publishing and outreach.** Do not use Dose Ninja email or substitute any connected mailbox. Preserve every announcement, personalized note and launch asset as an unsent draft. Account setup is **Pending Founder Setup**, not a development blocker; do not repeatedly request sender details or distribution approval while this direction stands. Resume only after account setup and specific founder approval of audience, sender, channel and content. Continue safe product readiness, tests, launch preparation, documentation and organic planning; no merge/deploy/spend/Stripe change or speculative features.

## Production — released and read-only smoke verified

Founder explicitly authorized [PR #66](https://github.com/alwat83/ifyoumind/pull/66) at **`c0940b6862ec25aafcffcdfbe506b4bdfa0aed2a`**, including automatic production deployment and acknowledged baseline failures/skip/device/payment limits. Immediately revalidated exact unchanged head/base, build+QA SUCCESS, mergeability/CLEAN,76-file scope/hashes and unchanged rollback target. GitHub reports no additional required status rules. Only #66 merged as **`1f09e6e0ad5b184cf6d4ac151bd361d53fa56e79`**; approved tree equals merged tree.

[Production workflow39883677345 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39883677345). Live Hosting version **`e0c9142f16a5e741`**, release **`1792718839722000`**, FINALIZED at **October22 8:27:19p.m. CDT**; both domains ACTIVE. [Live release/evidence](../releases/consolidated-consumer/production/LIVE_VERIFICATION.md). Hosting has no embedded Git label; workflow/source/tree equality establish source association. Consumer homepage/discovery, mobile reports, SEO/guides and public sample print are now live. $79 report/$39 monthly Pro/five included reports preserved. No new dependency/backend/rules/Stripe source or experimental calculator route.

Fresh live **15browser scenarios PASS/0FAIL** at1280/390/320 plus **56Hosting SEO observations PASS/9URLs**. Includes keyboard discovery/all states, guide navigation, zero automatic axe violations, overflow/touch/heading checks, complete real public sample and sources, print handler, prices/paid intent, registration form/negative validation, canonical/robots/schema/redirects/private noindex and missing/Life404. Nine new live screenshots. Exactly two read-only public-sample calls; no accounts/emails/checkout sessions/payments/Stripe writes/outreach. Internal smoke is not genuine visitor/customer traction.

## Preserved checks, risks and release history

Approved-head [build39881018788 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39881018788), [QA39881018763 attempt2 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39881018763/attempts/2): fast87, Functions72, rules7, organizations5, commerce29, fixtures24PASS+1existingSKIP,98browserPASS. Attempt1 cancelled/incomplete, not a product failure/pass; no source change for retry. Global lint still FAIL91 and Angular compile FAIL11 unchanged signatures; explicitly accepted, not waived. Physical devices/Safari/manual screen reader/fieldCWV/positive live signup-email delivery/authenticated fulfillment/nativePDF/realpayment unverified.

Prior rollback version `f91311de8f35458e`, release1792026155391000, revalidated before merge. Procedure in founder package; no rollback performed. Restoration needs separate approval; Hosting rollback does not restore Functions/rules. No additional merge/deployment authorized by record updates. #60/#62/#63/#64/#65 remain separate, original heads/history preserved; never merge overlapping sources again. Other original worktrees/uncommitted edits preserved. Current handoff work uses `codex/release66-production-handoff`, a docs-only branch from deployed master; final draft PR/commit links appear in its GitHub record/conversation.

## Zero-to-one launch scoreboard

[Launch plan/scoreboard](../growth/REVENUE_GROWTH_PLAN.md), [seven-day actions](../growth/LAUNCH_PLAN.md). Milestones: **consumer homepage launched** →100genuinevisitors→10meaningfulexperiences→fivequalifiedconversations→firstindependentsale→firstfivebuyers. Subsequent milestones not claimed. No real-user feedback/conversations generated in this assignment; visitor/useful-experience totals unknown. [Approved October22 Stripe baseline](../growth/STRIPE_BASELINE_2026-10-22.json), observed5:40p.m.CDT, preserved unchanged; not re-queried or generalized to current/other/test/off-Stripe records. Founder never confirmed purchases; earlier attribution remains retracted. Costs/profitability unknown, not launch blockers.

Private actual launch copy/five personalized invitations/demo/follow-up/first-visitor script and tracker: ignored `tmp/acquisition-private/2026-10-22/FOUNDER_LAUNCH_PACKET.md` and `FIRST_FIVE_TRACKER.md`. No identities/contact routes/messages in public artifacts. All unsent; separate communication approval required.

## Next three

1. Recommended assignment: founder separately approves prepared launch/outreach copy, sender/channels, transparent routing/invitations and one permissioned follow-up; get the first real people into the live sample/free experience and a genuine optional purchase opportunity.
2. Conduct approved buyer conversations/demos, observe usefulness/confusion and reconcile any independently funded live purchase; no agent-initiated real payment or manufactured engagement.
3. Fix the clearest actual usability/value obstacle on a feature branch and update the lightweight scoreboard. Historical measurement/cost reconstruction is not a progress gate; obtain costs before profitability claims.


## October23 — first-user/customer acquisition package prepared

Reviewed preserved research #63 at `56e0b82d822fd73177a12c7a7c46503d5c282996` and recovered private launch materials. Updated private founder package and simple five-group tracker under ignored `tmp/acquisition-private/2026-10-23/`; original October22 material preserved. Includes five personalized invitations, four transparent routing notes, ten-minute demonstration, founder launch copy, channel-specific community copy, October23–29 CDT schedule and exact audience/sender/channel/content approval matrix. All UNSENT. Direct owner contact details/current demand/willingness to pay remain unverified; published professional routes are distinguished from suitable available sending channels. Excluded misleading customer-service/franchise-application and media-only routes. No paid enrichment or guessed addresses. Proposed founder sending identity requires exact ifYouMind mailbox/profile confirmation; unrelated product mailbox excluded.

Fresh **15/15 read-only live browser scenarios PASS**, desktop1280/mobile390/narrow320, zero failures: homepage/discovery/free guides/sample/source links/print handler, prices79/39/fivePro, registration routing/form local-negative-validation; zero automatic axe violations in checked scopes, minimum heading contrast5.40:1 and no320px overflow. Analytics blocked, two read-only sample POSTs only; no account/email/checkout/payment. Internal QA is not real acquisition. No confirmed launch-blocking product issue, no application/dependency/architecture changes or new deployment. Build/lint/Angular suites not rerun for research/docs; existing91lint/11Angular failures and1skip remain disclosed. Positive signup-email/authenticated fulfillment/nativePDF/realpayment/physical-device checks remain unverified. Latest fresh results/screenshots are private; prior published release evidence remains linked above.

GitHub pre-edit observation: #67 OPEN/DRAFT at `bdc865299d97024d004de6a8dcc7c6106c6a8737`, exact-head build39886944889 and QA39886944924 SUCCESS; #63 unchanged. Remote master still production `1f09e6e0ad5b184cf6d4ac151bd361d53fa56e79`. This sanitized documentation follow-up stays on #67's branch; final commit/check status is recorded in its GitHub conversation, never inferred from the previous green head. Original worktrees/local work preserved. No source PR merge or new release proposed.

No outside conversations, product feedback, sends/posts or sales generated by this preparation. Visitor/useful-experience totals unknown; October22 approved financial snapshot unchanged and not refreshed. Founder never confirmed purchases. Missing historical data does not delay authorized distribution. Existing Notion receives sanitized status only, never prospect identities/routes/content or additional financial payload. Next: founder approves exact first routing/post and sender; conduct accepted real demonstrations/useful experiences; verify any independently chosen purchase and act on the clearest actual feedback.


## Latest independent readiness verification / priorities

#67 exact head `090266887603483fb4d6d8b1aa6b6a3ab086be67`: [build39906269697 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39906269697), [emulatorQA39906269665 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39906269665). Remote master remains production1f09; this follow-up is docs only, its own CI status must be checked separately.

New read-only mobile synthetic-failure probe: **2 checks PASS**, one locally fulfilled sample503, zero real samplePOSTs/other writes. Error visible, loading ends, no fabricated report; homepage return works. Confirmed UX gap under simulated failure: raw `INTERNAL` text and zero in-page retry controls. This is not an observed service outage or launch blocker. [Readiness note](../growth/CONSUMER_READINESS.md) separates observations from recommendations. Earlier15live/56SEO passes retain their original observation time; not rerun or counted as new customer use. Builds/global lint/Angular not rerun for this docs-only follow-up; existing debt/limits above remain.

Active next three, superseding earlier sender-approval task lists: (1) improve the verified public-sample failure message/retry experience on a separate feature branch with regression coverage; (2) review available free journeys and source/limitations clarity, fixing only verified usability/reliability issues; (3) preserve/refine draft launch materials and lightweight first-user observation plan while outbound remains Pending Founder Setup. No new sender question or substitute mailbox needed. All prospect content stays private/ignored; no live activity or financial baseline changed.


## Consumer reliability sprint — implemented/tested candidate, not live

Feature `codex/consumer-sample-recovery`, applicationebf780a51d13cb20ce7726cf2ec350f335fc961e, descends from unchanged #67 docs head7ef80a3. Friendly public-sample errors, explicit retry,20second UI/SDK deadline, offline/in-flight cancellation, duplicate/late-result guards, accessible announcements and heading focus after recovery; useful free navigation retained and original developer diagnostics preserved. No backend/rules/Stripe/dependency change. [Founder review and11 screenshots](../ux/consumer-reliability/REVIEW.md). Master-target draft includes the shared #67 public handoff/evidence history once; #67 remains open unchanged, never blindly merge overlapping history later. No private buyer research imported.

Fresh final local verification: production/local builds+bundle guard PASS; fast95/Functions72/rules7/organizations5/commerce29 PASS; fixtures24PASS+1existingSKIP; full browser112PASS0fail0skip, including14recovery cases; actual offline production Hosting56SEOobservations/9URLs PASS. Checked WCAG A/AA automatic violations0; keyboard/focus/error/loading semantics covered, manual screen-reader speech not claimed. Global lint FAIL91 and Angular test compile FAIL11 identical known diagnostic signatures, zero new; service's seven array-type lint errors pre-exist. Earlier failed/invalid harness attempts disclosed in review, corrected final runs distinguished. No actual five-second user study or real payment/signup-email/device verification.

Active next three supersede the earlier unimplemented-retry recommendation: (1) founder reviews exact final candidate/CI/screenshots and authorizes any merge/automatic deployment separately; (2) prepare remaining manual accessibility/device checks without outbound account setup; (3) continue private launch/first-user observation preparation while distribution remains Pending Founder Setup. No sender/account request, external communication, merge/deploy/spend/Stripe mutation, experimental calculator exposure or new business outcome. October22 financial baseline unchanged. Final PR/head/check links pinned after push, not inferred from application hash.


## November 4 release authorization and CI runner repair

Founder explicitly requested “For now lets make that live,” authorizing the reviewed PR75 release. Exact0cbc3be build41882126193 PASS; automatic QA41882126106 and duplicate manual QA41882210679 stopped before browser tests because ubuntu-latest moved to Ubuntu26.04, unsupported by pinned Playwright1.56.0. This is not a successful full QA run. Pin the existing QA job to supported Ubuntu24.04; app/assets/auth/Stripe/dependencies unchanged. New exact-head build/full QA must pass before expected-head merge/automatic configured deployment. Premerge Hostingef3836b4e2285dfe FINALIZED44files/notdeleted, observed2026-11-04T17:58:45.864Z.
