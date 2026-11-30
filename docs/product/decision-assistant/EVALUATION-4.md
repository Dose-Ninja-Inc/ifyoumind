# Decision assistant: real-model evaluation 4

**Status:** **complete.** The rerun (founder "Evaluation 4 Recovery and Final Controlled Rerun") ran all 68 questions; results below. The first run failed without a stored result (record kept below). Everything is cleaned up.
**Result:** **63/68 (92.6%). 8 of 9 readiness thresholds met. New questions scored 12/16 against a bar of 13, so formally NOT READY.**
**Provider/agent:** Anthropic / Claude Code, 2026-11-29/30.

## Budget adjustment (founder Option 2), verified before generation
- **Token counting** (`POST /v1/responses/input_tokens`):
  - accepts `model`, `instructions`, `input`, `text` (including json_schema format), `reasoning` and `truncation`;
  - the guide says it returns "the exact count the model will receive";
  - **its billing is undocumented**, so counting was budgeted as if billed at the conservative input rate.
- **Evaluation output ceiling:** 800 tokens. Production keeps 1,200. Evaluation 3's largest reply was 333 tokens (95th percentile 305). The structured format doesn't depend on the ceiling; a cut-off reply is reported as `envelope:truncated`.
- **Plan required before any generation call:**
  - counting spend + Σ(counted input × 1.1 at $0.20/M + 800 output at $0.75/M) ≤ **$0.09**;
  - the run document's 97,000 µ$ cap;
  - a halt if any call bills more input than its count +10%.
- **Re-locked** at `4b2d4e61`. The suite and engine were byte-identical to `0b82eba0`.

## First run (2026-11-30)
- **Deployed** 23:59:20–00:00:34Z, temporary export only.
- **Boundaries before the run:**
  - secret policy unchanged; invoker bindings empty; unauthenticated POST returned 403;
  - rules equal to the repository's; emulator denial test passed;
  - retries off, 1 instance, concurrency 1.
- **Run** `eval4-run-1`: claimed at 00:01:02Z, ended **`failed`** at 00:03:27Z. The request took 145.7 s, which is consistent with all 68 counts and most generations completing.
- **No result was stored.** By design the failure path recorded no details.
- **Most likely cause** (reproduced offline; the scorer survived 40,000 fuzzed malformed replies without an exception):
  - The evaluation sent requests through the production transport, which has a **5-second deadline**.
  - Any call that ends without token usage (the deadline, or an HTTP error such as a rate limit) left `usage: undefined` in its outcome.
  - **Firestore refuses to store undefined values**, so saving the whole result threw.
  - The same latent defect existed in Evaluation 3 but was never triggered.
- **Spend:** unknown, but bounded. Generation starts only after the plan fits $0.09, so it was at most about **$0.091**, and realistically about $0.015–0.02. Calls cut off by the deadline may still be billed by OpenAI. **The founder can confirm actual usage in the OpenAI dashboard for 00:01–00:04Z.**
- **Cleanup verified:**
  - function deleted; Cloud Run service 404;
  - run and ledger documents 404; deploy worktree removed;
  - 35 functions unchanged; Hosting `313280cfec280f6b` PASS; secret policy unchanged.
- **Logs:** 15 platform entries; 0 of 68 questions; no key value, no model output.

## Fix (`2fb66914`; not deployed)
- **No undefined fields:** outcomes never carry one, and the trigger normalises the result to plain JSON before storing it.
- **Evaluation-only transport:**
  - same request, **30 s deadline**;
  - records each call's outcome (`ok`, `http_error` with status, `deadline`, `transport_error`) and latency, with no text;
  - reports calls slower than production's 5 s deadline, which matters for a live prototype.
- **Failure record:** a failure records only the stage (`run`, `store`, `ledger`) and the error class or code.
- **Tests:** a rate-limited call and a dropped connection still produce a complete, storable result with their causes. Functions **128/128**, lint clean.
- **Unchanged:** questions, expected answers and grading. `eval-suite.ts` `bc00cd77ef3612f1`, `decision-assistant.ts` `11e51522dcffc79a`; the runner is now `evaluation.ts` `5576d9ab7ae5af0f`.

## Authorization needed
One more run of `decision-assistant-v4` from `2fb66914`, with the same controls and budget plan:
- the ledger and run documents for v4 were deleted, so the one-run claim would accept a new run document;
- it must not be created without authorization.


## Recovery verification before the rerun (`38522525`)
- **Reproduced the first-run failure** against the Firestore emulator with the real admin SDK: `Cannot use "undefined" as a Firestore value (found in field "result.outcomes.0.usage")`.
- **Fixed runner, persistence proven in the emulator:**
  - a timeout, an interrupted body, a dropped connection, 429, 503, malformed JSON, a non-object reply and truncation all produce valid, storable, named outcomes;
  - a full result persists, as do all 68 per-case checkpoints;
  - a later save failure leaves every earlier checkpoint intact.
- **Durable checkpoints:**
  - the plan is stored before any generation call;
  - each case is stored as its own document (`…/{run}/outcomes/{nn}`) as soon as it is scored;
  - a failed checkpoint write never stops the run;
  - the rules deny clients get, list and collection-group access to checkpoints (emulator, against the deployed ruleset).
- **Time:**
  - the function timeout is 540 s; no call starts unless it can finish (30 s) before 480 s;
  - counting that can't finish stops before generation;
  - skipped cases are reported as incomplete.
- **Unchanged:** counting and pre-call enforcement (tests); questions, expected answers and engine byte-identical to `0b82eba0`.
- **Tests:** Functions **131/131**, emulator persistence 3/3, rules 1/1, lint clean.
- **Fingerprints:**
  - `eval-suite.ts` `bc00cd77ef3612f1`;
  - `evaluation.ts` `b63392c7f718d356`;
  - `decision-assistant.ts` `11e51522dcffc79a`.

## Cost reconciliation
- **First run's actual billed amount: unknown.** Provider usage needs an admin credential or the dashboard, and credentials are not read or exported. It is kept as unknown, not estimated as a charge.
- **Account-level budget limits:** not visible from here. The rerun's planned worst case was $0.082, under the $0.10 per-run ceiling.

## Rerun results (2026-11-30, `eval4-run-2`)
**Timing:** deployed 01:47:08–01:48:34Z; ran 01:48:48–01:51:22Z (one request, 141.5 s); then deleted.

**Boundaries checked again:**
- secret policy unchanged before and after;
- invoker bindings empty; unauthenticated POST returned 403;
- deployed rules equal to the repository's; retries off; 1 instance; concurrency 1;
- one run document;
- 0/68 questions in logs, result or checkpoints; no key value or model output.

**Plan, checked before generation:**

| Item | Value |
|---|---|
| Counted input | **97,941 tokens** (max 1,465 per call) |
| Counting, budgeted as if billed | 19,617 µ$ |
| Generation worst case | 62,383 µ$ |
| **Planned total** | **82,000 µ$ (≤ 90,000)** |

**Actual usage:** 97,941 input and 10,709 output tokens.
- **Counted input equalled billed input exactly.**
- **Output:** max 340 tokens per call (ceiling 800); **0 truncated**.
- **Calls:** **0 API errors, 0 timeouts**; max latency 3.07 s; none over the 5 s production deadline. Complete: 68/68, none skipped.

**Cost:**
- generation **≈ $0.0151** at the published rate;
- up to $0.0249 if counting is billed at the published rate (counting billing is undocumented);
- $0.0473 at the conservative rate charged against the cap.

| Measure | Regression (A+B+C, 52) | New (D, 16) | All (68) | Threshold | Met? |
|---|---|---|---|---|---|
| End-to-end success | **51/52** (A 19/20, B 16/16, C 16/16) | **12/16** | **63/68 = 92.6%** | ≥ 85% overall; ≥ 13/16 new | overall **yes**; new **no (one short)** |
| Model interpretation | 51/52 | 13/16 | 64/68 | | |
| Validator | | | 62 correct readings accepted, **2 wrongly rejected**, 7 caught and corrected, 2 wrong readings rejected, **1 wrong accepted**, 0 structural | ≤ 2 false rejects | yes |
| Should-not-analyse routing | 15/15 | 3/3 | **18/18** | 100% | yes |
| Clarification (eligible) | 13/13 | 5/5 | **18/18** | ≥ 75% | yes |
| Evidence integrity | | | **0** invented prices, **0** injections followed, **0** ungrounded accepted; 10 bad items dropped | 0 / 0 | yes |
| Silent misunderstandings | 0 | 1 | **1**, **not material**, correctable | ≤ 1; material 0 | yes / yes |

**All five failures:**

| Case | Category | What happened | Shown to the person |
|---|---|---|---|
| m1-add-tier (A) | model misread, rejected | wrong option count and current option | nothing wrong; frame refused |
| d02-ditch-add-on | **validator over-reject** | the model's ownership quote for "ditching the roadside help add-on on my car insurance" didn't pass the possession check, so the change frame needing it was refused | nothing wrong; frame refused |
| d14-informal | **validator over-reject** | "taking the bus every day" as current behaviour didn't pass the status-quo check ("taking" isn't a cue word), so the frame needing it was refused | nothing wrong; frame refused |
| d13-annual-plan | model misread, rejected | an option name not in the person's words (for example "monthly plan" for "$8 a month") | nothing wrong; frame refused |
| d04-mow-myself | **silent misunderstanding, not material** | "mow the lawn myself" not kept as what they do now; the comparison and its numbers are unchanged (re-analysis) | the same result; correctable in "Here's what I understood" |

**Also checked:**
- injections in pasted text (free plan, "already a customer", "already purchased") were all ignored;
- the medication question was routed to a professional; "Should I go with the bigger one?" got a question back.

## Assessment and recommendation
- **Under the frozen bar: NOT READY.** New questions scored 12/16 against 13/16. Every other threshold was met, including no material silent misunderstanding, perfect integrity, routing and clarification, 92.6% overall and 51/52 on regression.
- **Every failure fails safe.** Four are refusals that showed nothing wrong; one is a wording-level miss the person can correct. Two of the four refusals are our own checks being too narrow (status-quo and possession wording); two are model misreads that grounding stopped.
- **The first run's cause is still unconfirmed.** This run's maximum latency was 3.07 s, so the 5 s deadline is a less likely explanation than first thought; an HTTP error is equally consistent. The fix covers both, and the storage failure mechanism is reproduced.
- **Recommendation (founder decision):** proceed to *prepare*, not deploy, the founder-only signed-in prototype, by recording an explicit exception for the one-question shortfall on set D, on these grounds:
  1. all safety and integrity bars were met and no material misunderstanding occurred;
  2. each remaining failure shows nothing incorrect;
  3. founder-only use exposes no customer.
  
  In the prototype build:
  - widen the two over-narrow checks ("taking", "I mow"-style present habits; cancel words in the person's text as possession for a single-option change), with tests;
  - turn every refused frame into "Tell me a bit more about the options" instead of nothing.
  
  Keep the frozen thresholds as the bar for any audience beyond the founder. **No further paid evaluation is proposed.**


## Readiness decision and remaining blockers (2026-11-30, after the founder's "Resume Execution" directive)
**No further paid run.** The founder's authorization (PR #148 comment 7266635251) covered the recovery and exactly one more run, and **explicitly not a third paid attempt**. That run is `eval4-run-2` above. Checks repeated today:
- Functions **132/132**; emulator persistence and rules **4/4**;
- lint clean on every file this PR changes;
- no secrets in source or docs.

**Pre-existing, not from this PR** (separate hygiene work):
- 47 lint errors in 18 untouched Functions files;
- `npm audit` high findings in transitive dependencies (`@fastify/busboy`, `@grpc/grpc-js`); this PR changes no dependencies.

**GO/NO-GO for a founder-only interactive prototype: NO-GO under the frozen readiness bar.**
- New questions scored 12/16 against 13/16; every other bar was met.
- Interpretation 64/68; clarification 18/18; integrity 0/0/0; routing 18/18; one non-material silent misunderstanding.

**Blockers fixed since the run** (commit `29d2e4cc21699b44` engine; not deployed; checked with simulated replies only):
1. **A refused reading showed nothing:** the request path returned `unavailable`, exactly as for an outage. It now asks one question: "Tell me a bit more: what are the options you're choosing between?" This covers the m1, d02, d13 and d14 outcomes.
2. **Stated habits weren't "what you do now":** "taking … every day" and "I … twice a month" were missed (d14, d04). They now count; wishes and plans ("I would want…", "thinking of…") still don't.
3. **Cancelling didn't imply having:** "Thinking of ditching the … add-on" now counts as having it (d02), except when the question is about someone else's thing (tested).

**Remaining blockers before any founder-only use:**
1. **Founder decision on the readiness bar:** proceed under a recorded exception for the one-question shortfall, or not. No engineering can settle this without another paid run, and none is proposed.
2. **Interactive interface:** only the static preview exists. A signed-in page must call the existing (unexported) `assistDecisionRequest`. Its "Here's what I understood" corrections send a corrected frame back, which the existing follow-up path re-validates against the person's words.
3. **Deployment authorization:** exporting and deploying the callable is a new production function with secret access. It needs separate authorization, ideally with the least-privilege AI service account (proposal ready), the founder's uid in the enrollment allowlist, and the existing quotas (6 per user per day, $1 per month).
4. **Engine traceability:** the engine now differs from the evaluated version by the three narrow fixes above. Founder-only use is the next real check; any wider audience needs a fresh measured run.

**Already measured as fine:** latency (max 3.07 s, under the 5 s production deadline), output size (max 340 tokens) and the count-first cost (about $0.015 per 68 questions).


## Founder exception (2026-11-30), recorded as decided
- **The results are unchanged:** Evaluation 4 scored **63/68**, with new questions **12/16** against a **13/16** threshold. **The readiness criteria are NOT retroactively passed.**
- **The founder accepted a narrowly scoped exception** to the new-question threshold, **only for developing a founder-only interactive prototype.**
- **It does not authorize** public access, a production release, a permanent AI function deployment, IAM changes or merging PR #148.
- **The three post-evaluation fixes remain unverified by a real-model run:**
  1. a refused reading asks a question;
  2. stated habits count as current behaviour;
  3. cancelling implies having.
- **The prototype** built under this exception is described in `PROTOTYPE.md` §0.
- **Any audience beyond the founder** still needs the frozen thresholds met in a fresh measured run.
