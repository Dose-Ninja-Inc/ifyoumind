# Current-turn calculator delivery — technical receipt

2026-12-02 · OpenAI/Codex · codex/decision-intelligence-20261130 / PR161.

Server delivery now leads with the current successfully validated calculator conclusion, independent of model marker usage. Model numeric/money sentences and marker text cannot supply results; nonnumeric explanation remains subject to existing checks. Final shape/envelope/route validation remains mandatory; refusals, invalid responses, rejected/stale calls and history alone never supply a calculation. Legacy companion inspection remains unchanged by default; only this native current-result path permits empty filtered model prose before server delivery.

Changed source: functions/src/assist/companion.ts (existing sentence helper export and default-off empty-prose option), native-companion.ts (server-owned current-result delivery). Calculator engine, provenance selection, model/instructions/tool schema, UI, transport/auth/quota controls unchanged.

Sanitized original failed smoke ledger preserved byte-for-byte as CALCULATOR_SMOKE_2026-12-02.json. Regression fixture functions/test/fixtures/smoke-current-result-delivery.json retains the exact failed user/history, visible provider outputs and recorded usage. Provider envelopes are reconstructed only from recorded envelope metadata; no replacement answer is invented in that regression. The original raw final answer remains in the receipt; offline replay now returns **On cost, Cable is about $120 a year cheaper than Fiber.**

Verification:
- npm --prefix functions run build — PASS.
- node --test functions/test/current-calculation-delivery.test.cjs functions/test/native-companion.test.cjs functions/test/decision-companion.test.cjs functions/test/cost-provenance.test.cjs — 108PASS/0FAIL/0SKIP.
- Final Unicode/spelled-zero numeric filter refinement: node --test functions/test/current-calculation-delivery.test.cjs — 26PASS/0FAIL/0SKIP. Earlier34 native/18 companion/32 provenance passes reused; no full suite.
- npx eslint functions/src/assist/native-companion.ts — PASS.
- Scoped companion lint: existing _replying unused-variable error at105. Same single error reproduced on unchanged baseline0a1be7be via ESLint stdin; no new lint finding, no unrelated fix or suppression.
- git diff --check — PASS. Receipt hash and exact captured output verified by regression fixture test.

No paid calls, additional live smoke, browser/emulator/production checks, deployment, administrative work or model/provenance/engine/UI change. Result delivery is offline verified only. The prepared smoke remains frozen at4520e89c; it intentionally rejects modified product source. Separate approval/new frozen smoke needed for live confirmation. ChatGPT owns administration and coordination. Stop at this completed engineering checkpoint.
