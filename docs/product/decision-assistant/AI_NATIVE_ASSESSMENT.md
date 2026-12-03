# AI-native architecture assessment

November 30, 2026 · OpenAI/Codex · assessment only · inspected source `712ea6022b0fe502c0363d12944c64fc7ea82fae`, PR161. No capability activation or release authorization.

## Assessment

**Evolve the existing integration; do not rebuild the platform.** The companion is currently a constrained, one-shot answer generator. Its integration prevents native orchestration; the evidence does not establish that the underlying model cannot reason usefully. The recent judgment-first prompt remains useful direction, but cannot unlock missing tools, media, memory or streaming. Model quality and product usefulness remain unmeasured by real-model acceptance.

| Area | Actual implementation | Smallest useful evolution |
| --- | --- | --- |
| Model/prompt | Shared `gpt-6-luna` constant; low reasoning effort; judgment-first instructions | Task-specific model/reasoning policy; evaluate before upgrading, preserving unrelated report behavior |
| Routing/tools | One Responses request, no tools; parser rejects function-call and search items | Bounded Responses driver executing an allowlist of validated native function calls |
| Schema | Strict answer/points/verdict/frame response; support sections may be empty | Keep strict tool/evidence contracts; a compact conversational final answer with optional support |
| Context | Four selected turns, fields clipped to 600 characters; assistant explanations and tool results absent | Bounded ephemeral user facts, recent turns and evidence/tool references; preserve provenance and corrections |
| Research | No live search transport; offline research contract exists | Separate consented minimal public-query retrieval, then private synthesis with source validation |
| Calculations | Existing deterministic decision engine and exact money helpers | Call existing pure engines; admit derived amounts through trusted tool-result IDs |
| Documents/images/data | String-only request; separate browser-local recognized CSV experiences | Later opt-in adapters with page/row/cell evidence; preserve local CSV privacy |
| Interaction | Callable and provider response fully awaited | Safe progress events, then validated answer blocks; verify installed callable streaming support before choosing transport |
| Cost/security | Auth/enrollment/consent, restricted runtime, named quota DB; fixed reservation and post-response usage checks | Preserve controls; add cumulative loop deadline, token ceiling and worst-case weighted reservation before execution |

Evidence: `functions/src/assist/{companion,assist-request,assist-callable,decision-assistant}.ts`, `functions/src/intelligence/openai-explanation.ts`, `src/app/assist/{history,assist.service,money,calculations,research-contract}.ts`. In particular, `unknownMoney` strips non-user amounts, including derived or researched prices. Relaxing it globally would remove protection; trusted outputs need a separate provenance path. Input-token acceptance checks after a response cannot prevent charges already incurred. Reuse the existing bounded body-reader pattern rather than unbounded `r.text()`.

The current model is documented to support image input, function calling, web search, structured outputs and streaming. These are model/API capabilities, not implemented product capabilities or proof of account-specific behavior. [Luna model documentation](https://developers.openai.com/api/docs/models/gpt-6-luna)

## Target architecture and prioritized roadmap

**AI owns reasoned judgment and proposes capabilities. The server owns authorization, consent, budgets, tool execution and evidence validation. Existing deterministic engines own arithmetic.** Keep Angular, Firebase, Responses, isolated runtime, existing engines and useful presentation. No multi-agent framework, vendor migration or new database privileges is necessary for stateless math.

1. **Recommended first milestone: one bounded native calculator tool, local/emulator first.** Add a versioned driver beside the existing fallback. Expose one stateless `compare_stated_costs` tool using the existing decision engine/exact money primitives, not a second engine. Allow direct answer, a material clarification or one tool invocation; at most two model rounds under one cumulative deadline/token/cost envelope. Ground validated arguments in user facts; distinguish additive versus replacement costs. Feed typed results back to the model and validate final amounts against result IDs. Carry only relevant ephemeral facts/tool results. Tax, search, uploads and private-dataset access remain absent. [Native tool flow and strict schemas](https://developers.openai.com/api/docs/guides/function-calling)
2. **Consent-bound, cited live research.** Reuse the offline research contracts. Send only a sanitized public query to retrieval, never salary or full personal history. Keep external instructions untrusted. Inspect supporting source content, publisher, effective date, applicability, price terms and conflicts; a citation alone is not verification. Unknown remains unknown. Provider annotations/source lists support attribution but do not by themselves supply verified numerical operands. Weight search and model costs before calls, within approved limits. [Web-search capabilities](https://developers.openai.com/api/docs/guides/tools-web-search)
3. **Richer context and safe streaming.** Expand bounded ephemeral context without silently persisting conversations. Preserve user corrections and exact evidence; summaries are not new facts. Replayed history still costs tokens. Stream progress first; do not display unvalidated amounts or sources. [Conversation state](https://developers.openai.com/api/docs/guides/conversation-state), [streaming](https://developers.openai.com/api/docs/guides/streaming-responses)
4. **Opt-in document/image/data understanding.** Add one approved adapter at a time with consent, MIME/size/token limits, redaction/retention and source locations; reconcile extracted numbers deterministically. PDFs can include both text and page images, increasing tokens. Existing local CSV handling stays reusable and private. [File inputs](https://developers.openai.com/api/docs/guides/file-inputs)
5. **Measured model escalation.** Compare Luna reasoning settings and selective Sol escalation on actual decision cases. Choose the cheapest configuration meeting judgment, factuality and latency criteria; do not route everything to a stronger model. Model selection is a cross-cutting policy, not a prerequisite for rewriting the app.

Milestone-one acceptance: appropriate direct judgment without forced calculator use; grounded correct totals; invalid/injected arguments rejected; coherent follow-up/correction; enforced loop/deadline/cost limits; refusal, clear and recovery preserved. Use focused offline contract tests first. A separately authorized, tiny real-model comparison is required to establish intelligent selection and useful opinions; scripted fixtures cannot prove either. No broad suite rerun until source scope or final release requires it.

## Estimated operating costs

Planning scenarios, USD, standard rates observed November30; **not measured usage, spend ceilings or forecasts**. Luna input/output $0.10/$0.50 per million tokens; Sol $2/$10. Search $0.01 per call plus search-content tokens. [Luna rates](https://developers.openai.com/api/docs/models/gpt-6-luna), [Sol rates](https://developers.openai.com/api/docs/models/gpt-6.2-sol), [tool pricing](https://developers.openai.com/api/docs/pricing)

| Scenario | Model | Total billed input/output tokens | Searches | Per operation | Per 1,000 |
| --- | --- | --- | --- | --- | --- |
| Short answer | Luna | 2,000 / 600 | 0 | $0.00050 | $0.50 |
| One calculator round trip | Luna | 6,000 / 1,500 | 0 | $0.00135 | $1.35 |
| Complex decision | Sol | 6,000 / 1,500 | 0 | $0.02700 | $27.00 |
| Research + answer | Luna | 14,000 / 1,500 | 1 | $0.01215 | $12.15 |
| Research + answer | Sol | 14,000 / 1,500 | 1 | $0.05300 | $53.00 |

Totals cover every round, replayed context, tool arguments and billed reasoning tokens; research input assumes 8,000 search-content tokens within the 14,000 total. Formula: `(input × input rate + output × output rate) / 1,000,000 + searches × $0.01`. No caching/discount assumed. Infrastructure, storage and egress excluded: no new measured invoice evidence supports an all-in estimate. Media cost requires representative token measurements, not an invented flat page price.

Today's $0.0025 reservation cannot fund search alone; the earlier proposed $0.025 research reservation also cannot fund the Sol research scenario. Existing $1 monthly pilot reservation ceiling stays unchanged; it is not proof of an invoice hard cap. Activation needs approved worst-case bounds and atomic weighted reservations, not optimistic averages or automatic budget expansion.

## Decision and exact restart

**GO for review of this incremental plan; NO-GO for activation or production release.** First recommended assignment: authorize only the local bounded calculator milestone above, then separately approve a precise real-model evaluation budget if desired. No new implementation, application tests, provider call, paid research, merge, deployment, IAM, access or budget change in this assessment. Reuse earlier source/CI evidence only for its original commits; it does not establish orchestration quality. PR162 remains frozen at `d80eb9a55f698b8d31cda4bd77d799c1f04c0fbd`, including its unresolved 14 hosted visual-baseline failures. #153/#157 acceptance remains open.

Expected product benefit: useful supported recommendations and correct calculations without mandatory questionnaires. No customer, conversion or revenue outcome claimed. This document is the single architecture assessment; current-status/master/Notion records link here rather than introduce competing roadmaps.
