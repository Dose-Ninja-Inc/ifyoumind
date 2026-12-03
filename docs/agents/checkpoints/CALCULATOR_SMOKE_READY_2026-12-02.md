# Three-turn calculator smoke — technical readiness

OpenAI/Codex · 2026-12-02 · PR161, `codex/decision-intelligence-20261130`.

Specification: PR161 comment7351923198. Product frozen at **4520e89c8722c06bb6788ade940d8d178a85e822**. New entry point `scripts/assist-evaluation/calculator-smoke.mjs` reuses the frozen repaired `real1.mjs` harness in memory, with hash/anchor guards; original runner and all receipts remain byte-identical.

Exactly3 turns: original Cable70/Fiber90 comparison ($240/year), actual validated follow-up changing Fiber to80 ($120/year), independent original qualitative membership question (no calculator; opinion/research limitations require founder review). Inputs come verbatim from the captured evaluation receipt. The first answer is never supplied from a fixture during real execution.

Caps:6 provider attempts;7500microUSD total reservations; unchanged2500microUSD/turn, model, one-tool/two-round/deadline/token limits. Existing verified/enrolled identity, credential path and atomic quota controls retained. Numeric failure, missing/invalid reference evidence, provider/usage failure or qualitative calculator use stops execution without retries. Full visible answers, provided/accepted evidence IDs, tool feedback, model/tokens/cost/latency remain in the single-use ledger; hidden reasoning/credentials excluded.

**New offline checks only:**
- `node scripts/assist-evaluation/calculator-smoke.mjs --check` — PASS; frozen hashes/source, bounds/cases and generated runner syntax;0network/credentials/provider/quota access.
- `node --test scripts/assist-evaluation/calculator-smoke.test.mjs` — **5PASS/0FAIL/0SKIP**; cases/caps, preserved controls, tamper rejection, deterministic acceptance gates and paid-flag refusal.
- `git diff --check` — PASS. No product/full-suite rerun, architecture review, live preflight or paid execution. Prior credential and provenance verification reused, not refreshed.

**Future command — do not run without separate founder authorization:**
`node scripts/assist-evaluation/calculator-smoke.mjs <NEW_ABSOLUTE_OUTPUT_DIRECTORY> --founder-authorized`

Readiness only: actual credentials/headroom will be rechecked at execution; three-turn success/model reference selection is unverified. Stop here. ChatGPT owns administration, synchronization and execution authorization coordination.
