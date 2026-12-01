# AI-native milestone 1 — local implementation checkpoint

December 1, 2026 · OpenAI/Codex · `codex/decision-intelligence-20261130` / [PR161](https://github.com/alwat83/ifyoumind/pull/161) · based on assessment commit `c910b220155e01a31668c533d74d6dd6f0d8d858`.

## Authorized scope and result

Founder authorized local/emulator implementation of [the canonical assessment](AI_NATIVE_ASSESSMENT.md): natural open-ended judgment, optional native calculator selection, conversational corrections/context and cumulative bounds. No paid evaluation, research activation, deployment, budget increase or public expansion. One primary Codex agent; no delegation or renewed architecture exploration.

**Implemented, locally tested; not deployed or real-model accepted.** Existing Angular/Firebase/auth/consent/runtime/quota boundaries remain. The production path still uses the original one-call companion. Native demo mode requires all existing demo-emulator preview/verified-email allowlist gates **and** `DECISION_ASSISTANT_NATIVE_PREVIEW=true`. It never reads an OpenAI key. Its hand-written provider is visibly marked simulated; examples demonstrate protocol and safeguards, not intelligent selection or actual advice quality.

## Changes

- `functions/src/assist/native-companion.ts`: bounded Responses driver with automatic tool choice, direct answer or material clarification, a small conversational final schema and no mandatory decision frame. At most **one tool invocation/two model rounds**, including invalid attempts; no retries, parallel calls or fallback model call. Reasoning response items are replayed with tool output without exposing them to the UI.
- One narrow `compare_stated_costs` tool: two quoted recurring USD costs, monthly/yearly, compare/add/replace. Validates shape, amounts, names, source, period and currency, then reuses **existing `inspectFrame`/`analyze`**. No new calculation engine. Existing annualized conclusions deliberately retain “about” and whole-dollar rounding; this is not a new precision/tax methodology. Hourly/per-use, one-off and unknown prices are rejected for conversational clarification.
- Model expression remains ordinary prose. Derived figures enter only through whole-paragraph server-owned `{{cost:N}}` handles, resolved to deterministic results. Unknown monetary prose is still filtered. Existing quote/money/refusal/question-direction controls remain; no blanket relaxation for assistant history or tool claims.
- Browser-only `localContext` retains bounded assistant expression and calculator arguments separately from user facts. Returned calculations are **revalidated and recomputed**, not trusted because the client supplied them. Historical results are labelled historical, not current; changed prices trigger a new calculation. Explicit new price corrections cannot be justified only by an old quote. The existing four-turn selector now prioritizes native explicit corrections as well as clarification answers. This remains bounded context, not unlimited memory or general semantic fact resolution.
- `native-transport.ts`: reusable fixed-endpoint HTTP adapter, bounded UTF-8 body reader, no redirects/retries, same cumulative abort signal. **Inert: no callable selects it.** Future real-model evaluation can inject it only after separate authorization. No network request was made by these adapter tests.
- Native demo fixtures and focused driver/transport/integration/browser tests. Angular presentation is unchanged; only response context is carried into follow-ups. No dependency, schema/database, IAM, security-rule, billing or pricing changes.

## Limits

One **45-second cumulative deadline**, up to **12,000 input / 2,400 output tokens total**, **2,500 microUSD** maximum modeled reservation, 32,768 request /65,536 response bytes. Each model round reserves a conservative serialized UTF-8-byte token ceiling plus framing margin and the entire allowed output before invocation, using the existing Luna rate policy ($0.10/$0.50 per million). Cumulative usage is also checked afterward. Reservation is deliberately conservative: large conversations may return unavailable rather than make an unbounded call. Live tokenizer/account/pricing compatibility and invoice bounds are not established by mocked tests.

Existing per-question reservation **$0.0025**, monthly pilot ceiling **$1**, user/founder/day/global quotas remain unchanged. One user question reserves once, not once per model round. No search tools, provider storage, persistent conversation, private-dataset access, file upload, tax display or streaming activation. Provider/model safety and semantic correction understanding still require real-model evaluation; deterministic guards do not prove comprehension.

## Acceptance and verification

All model replies below are **scripted**. No paid model call or human product acceptance.

| Founder case | Local evidence |
| --- | --- |
| FoundersCard versus SELECT | Direct incremental-value recommendation, existing membership acknowledged, research limitations and one relevant question; no calculator forced |
| MacBook Air upgrade | Advice about actual workload/bottlenecks, no forced price frame |
| Cost comparison | Native tool call and deterministic $240/year gap for $70/$90 monthly costs; addition versus replacement and decimals tested |
| Everyday nonfinancial question | Direct conversational advice without tools |
| Changed assumption | Workload follow-up changes advice; $90→$80 correction recalculates gap to $120/year; browser replay and clear/reset verified |

New checks (sanitized [receipt](NATIVE_MILESTONE_1_VERIFICATION.json)):

- Functions TypeScript build;35 driver tests;6 mocked HTTP-adapter tests;3 history-selection tests: PASS.
- Affected existing companion/request/prototype tests:26 PASS. They were rerun because the request-cleaner seam changed; no unrelated full suite.
- Real demo Auth/Firestore/Functions integration:1 test PASS covering all cases, denied anonymous/unverified/non-enrolled callers, consent rejection, six-question quota and counters-only storage. Executed before the final equivalent bounded-history slicing hardening; final browser run exercises the final native context path.
- Final Angular local build/template compilation, app TypeScript and scoped ESLint: PASS. Existing unused-import warnings remain; no new errors.
- Actual demo callable + Angular Chrome desktop/mobile:2 PASS, including axe and no horizontal scroll. No new visual aesthetic claim, manual screen-reader evaluation or real-model usefulness claim.

Retained first failures: initial driver32/33 due duplicated historical payload exhausting input budget (fixed by compact replay); sandbox Angular compiler abort134 (normal-process local build passed); initial browser0/2 because app-shell generation was omitted (generated with existing SEO script, focused rerun2/2). Two transient TypeScript and lint findings were corrected, not suppressed. No baseline regeneration or full release-suite rerun.

## Release, business and exact restart

**GO: completed local milestone review. NO-GO: paid activation, release or usefulness claims.** Production was not changed or freshly reverified. Reuse earlier production/visual evidence only in its original scope. GitHub readback confirms visual-only PR162 is still draft/unmerged at frozen `d80eb9a55f698b8d31cda4bd77d799c1f04c0fbd`; its14 hosted baseline failures remain unresolved. #153/#157 real acceptance remains open; no issue closed. Preserve all prior contributions/worktrees and original modified sitemap.

No measured visitors, customer outcomes, conversion, revenue or cost-of-goods improvement. Expected benefit is more useful, grounded conversation with correct optional arithmetic. Next commercial learning priority is a bounded real-model usefulness comparison, not more speculative capabilities; demand/outcome evidence remains founder-observed friction rather than paying-customer validation.

**Stop here. Next three:** (1) review this exact milestone and its focused evidence; (2) separately authorize a small fixed-budget real-model evaluation of the five cases, then run only that approved evaluation; (3) record actual judgment/tool-selection/context failures and fix only confirmed issues. Research, media, streaming and production remain separate later gates. PR body and existing Notion hub carry the final exact commit; current status/master/log link this checkpoint rather than create a competing roadmap.

### Local reproduction

Build Functions with `npm --prefix functions run build`. Run focused Node tests from the receipt. Build Angular with `NG_BUILD_MAX_WORKERS=2 node_modules/.bin/ng build --configuration local --output-path dist/ifyoumind-local`, then `node scripts/build-seo.js dist/ifyoumind-local/browser` (required app shell). Use the existing `functions/.env.demo-ifyoumind` verified QA email allowlist; set `DECISION_ASSISTANT_NATIVE_PREVIEW=true` only in the invoking shell. Run the receipt's emulator commands for `demo-ifyoumind`; never copy this flag or QA configuration into production. Existing preview mode is unchanged when the native flag is absent. No account setup or live secret is needed.
