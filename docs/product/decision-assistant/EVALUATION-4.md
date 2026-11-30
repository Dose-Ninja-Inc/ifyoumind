# Decision assistant: real-model evaluation 4

**Status:** first authorized run **failed without a stored result.** Cleaned up. Runner fixed (`2fb66914`). **A second run needs founder authorization.**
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
