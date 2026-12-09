# Calculator provenance — engineering receipt

2026-12-02 · OpenAI/Codex · `codex/decision-intelligence-20261130` · PR161.

Incremental checkpoint: `e19da932` preserves the interrupted implementation and its recorded 59-test pass. Final commit is supplied in the technical handoff. PR149 policy read at `786979d7610d02a2e3f614019a10d6fcabb7b0e1`; administration, Notion and project reporting remain with ChatGPT.

## Implementation

- `functions/src/assist/cost-evidence.ts`: bounded recurring-USD evidence references derived from exact user spans; current/context/prior-turn grounding, unambiguous name suffixes, newest-value precedence and fail-closed stale/ambiguous/unsupported/anonymous corrections. Legacy recorded operands are rebound against server evidence; their copied quotes/source labels are never accepted as proof.
- `functions/src/assist/native-companion.ts`: reference-based tool schema, explicit arithmetic gating, compact evidence payload and the existing deterministic engine. Qualitative turns expose no calculator. Model, final conversational schema, UI, guards, quotas and production callable selection unchanged.
- Tests: `functions/test/cost-provenance.test.cjs`, `functions/test/native-companion.test.cjs`, immutable captured arguments in `functions/test/fixtures/eval1-cost-arguments.json`.

All three recorded rejections pass offline; corrected Fiber80/Cable70 produces **$120/year**. Initial90/70 still produces$240. Eight recorded qualitative replies are accepted unchanged in offline replay with calculator unavailable. New reference-contract behavior has **not** been paid/model evaluated.

## Focused verification

- `npm --prefix functions run build` — PASS.
- `node --test functions/test/native-companion.test.cjs functions/test/cost-provenance.test.cjs` — 65PASS/1FAIL. All35 native tests passed; one new recovery test's helper selected an obsolete reference. Guard correctly rejected it. Helper fixed to select newest reference; no production assertion/guard suppressed.
- From `functions`: `node --test test/cost-provenance.test.cjs` — **32PASS/0FAIL/0SKIP**, final run after helper/path correction and the unbound-correction guard refinement. Native35 passes reused; final correction-guard refinement is covered by the32 provenance tests, including reference calls and eight recorded qualitative replies. A command initially used a root-relative edit path from the Functions directory and failed to edit the helper; corrected without product changes.
- `npx eslint functions/src/assist/native-companion.ts functions/src/assist/cost-evidence.ts` — PASS.
- `git diff --check` — PASS. Original evaluation ledger and captured arguments retained; fixture checks compare exact arguments and receipt SHA256.

No full suite, browser/emulator, paid evaluation, production probe, research, deployment or capability activation. Existing full/visual/security receipts remain historical and are not new passes. No model, billing, IAM, credential, public-access, dependency or database/storage-schema change; calculator tool-argument schema intentionally changed.

## Limits / stop

Narrow recognized monthly/yearly USD clauses only; unsupported/unclear language requires clarification. Real model selection of the new references is unverified. The original paid runner remains pinned to5249038c and intentionally refuses changed source; no runner modification or authorization inferred. Frozen visual candidate and all prior receipts remain separate.

Completed engineering scope; stop. One technical follow-up, only if separately authorized: a focused real-model smoke test of the new reference contract on a newly frozen candidate. ChatGPT owns PR/CI administration, documentation synchronization and next-assignment preparation.
