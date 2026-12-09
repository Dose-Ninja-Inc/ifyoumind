# Live Research Provider Qualification — Milestone 2C

December3,2026 · OpenAI Codex · PR161 · `codex/decision-intelligence-20261130`.

**Implemented, disabled, offline-qualified. No paid request, production credential/data, activation, merge or deployment.** Started clean atafd445a223f2320831c3a8b962363c1068da5acc; preserved2B source3b02ac0c/evidence. Frozen implementation **8c570b1e30dfb15f187f2acc90e8bb94b2bacecd**. Final documentation SHA is supplied in the handoff/Git history.

## What works

`openAIResearchProvider()` implements the existing replaceable retrieval/synthesis interface. Default construction is disabled and reads no key. Tests explicitly enable an injected intercepted HTTP transport with a synthetic key. There is no production callable wiring to this provider or environment activation change. The existing demo callable still uses the mock adapter; its research preview flag remains off unless the local operator explicitly enables it. No dependency or lockfile changes.

Retrieval sends only catalog-derived public queries, authoritative domain filters and bounded task instructions to the fixed HTTPS Responses endpoint. No personal question/context, user/decision ID, price or history enters search. Luna remains the model; no upgrade/escalation. One built-in web-search call, no parallel tools, bounded output, standard service tier, store:false, no conversation/previous_response_id and no automatic retry. Synthesis is a separate tool-free request carrying private context, history, validated source excerpts and trusted calculations. Provider/source text remains untrusted data; model links, money and unsupported evidence IDs cannot become trusted answers.

The adapter validates completed messages/tool calls, exact model, usage, aggregate billable search usage, provider annotations and consulted-source membership. A claimed source must also be approved for that subject. It then independently retrieves the document: HTTPS443, no cookies/credentials, reviewed domains, all returned DNS addresses checked, selected public IPv4 address pinned into the HTTPS connection, bounded revalidated redirects,4s per-source timeout,64KiB transfer/20k text bounds, supported media only. IPv6-only and conservatively excluded address ranges fail unavailable. Scripts/styles are never executed. Exact excerpts must occur in the independently retrieved document. Missing/paywalled documents remain unavailable; fabricated quotations/citations fail closed.

Source URLs, retrieval dates, explicit publication dates and nullable effective dates are preserved. Supported HTML/JSON-LD date metadata is parsed without inventing dates from retrieval time. Ambiguous publication metadata stays unknown; explicit offer validity is conservatively bounded. Existing applicability checks reject expired/future offers. Unknown effective dates stay unknown and require confirmation; matching a source quotation does not establish its truth, eligibility or applicability. Full JavaScript-rendered pages, PDFs, paywalls, query-string URLs and unsupported metadata may be unavailable. No universal scraper was introduced.

Result provenance now separates `fixture_validated_not_live` from `source_excerpt_validated`; `verifiedLiveFacts` stays empty. Conflicts, unavailable facts, assumptions and uncertainties remain separate. Current personal rates win over published rates; numeric expression remains server-owned. A current ownership withdrawal suppresses stale arithmetic. Recommendations retain current circumstances and explain possible overlap/incremental value without assigning imagined benefit savings or inferring exclusivity from absence. Already-asked clarifications are filtered by the existing conversation validator. These behaviors are structurally/fixture-qualified, not real-model quality evidence.

## Evidence reuse and accounting

A new internal public-evidence cache uses the **same named `ai-assistant` database**, in a separate deny-by-default internal collection. Keys hash authenticated uid, browser decision ID, provider mode and exact public query/domain selection. Only validated public sources/claims are persisted; no personal context, price, question, answer, identity or hidden reasoning. Source evidence is revalidated on every use. A one-hour logical expiry, future/corrupt metadata rejection and query/mode/identity/decision binding prevent stale or cross-context reuse. Expiry disables reuse; this is not a claim that Firestore physically deletes every record after one hour. Automatic physical TTL cleanup is not configured by this milestone and must be reviewed before activation.

For a personal-price/assumption correction with unchanged public scope, valid evidence is reused without another search or source-document fetch. Only one tool-free synthesis is allowed. Missing/expired/different-scope evidence returns a new query-bound consent preview rather than silently searching. Unknown cache reads fail unavailable. Evidence can survive a failed synthesis, so an explicit new action can recover without repeating a search. Same action IDs remain denied, even on failure; no automatic billable retry/refund.

The persistent writer accepts a **server-owned larger research reservation**, preserving default25,000-microUSD research behavior, ordinary2,500, all existing counts and the shared **$1/month** ceiling. It rejects below-minimum/invalid weights and never creates a separate pool. New live research reserves250,000microUSD($0.25); a cached correction reserves ordinary2,500($0.0025). Legacy balances/receipts and replay protection remain intact. Transaction callbacks contain only accounting, retain existing maxAttempts3, and never perform provider work. An ambiguous reservation starts no provider request and stays explicitly unknown; no Code3 retry workaround.

## Official capability and cost review

Official sources read December3; no model calls were used to check these:

- [Luna model](https://developers.openai.com/api/docs/models/gpt-6-luna.md): Responses/search/structured output support; maximum input922,000 tokens. Published standard input$0.10, cache-write$0.125 and output$0.50 per million. The budget uses the higher input allowance and standard tier, without assuming cache discounts.
- [Search guide](https://developers.openai.com/api/docs/guides/tools-web-search.md): web_search domain filters, consulted sources and URL annotations. Low search context is guidance, **not a numeric token cap**. return_token_budget supports default/unlimited, not a fabricated numeric limit; adapter uses default.
- [Responses reference](https://developers.openai.com/api/reference/resources/responses/methods/create.md): max_tool_calls applies across built-in tools; max_output_tokens includes reasoning. Adapter also checks aggregate tool_usage.web_search.num_requests, refusing missing/unexpected billable counts. Offline fixtures model these documented shapes; actual-service field availability/combination remains untested.
- [Pricing](https://developers.openai.com/api/docs/pricing): non-preview search$0.01 per call plus model-priced search content. No claim that a tool fee alone covers retrieved tokens.

**Conservative engineering bound, not an observed bill:** budget two full Luna input windows for a one-tool search response (pre-tool and post-tool inference), plus8,000 synthesis input tokens,5,000 combined output tokens and one search fee:

```
(2 × 922000 + 8000) / 8 + 5000 / 2 + 10000 = 244000 microUSD
fresh reservation = 250000 microUSD ($0.25)
cached correction maximum = 8000 / 8 + 3000 / 2 = 2500 microUSD
```

This is a conservative derivation from the selected model window and one-tool execution contract, **not a documented arbitrary max_input_tokens or exact search-context setting**. Supported provider controls bound tool count/output; byte ceilings bound application prompts; the full-context allowance covers search input expansion. Any extra search action, unknown/excess aggregate usage, model/tier change or incompatible provider behavior fails closed and keeps the reservation. A post-response rejection cannot undo an incurred charge, and timeout cannot guarantee provider-side billing cancellation. Actual internal token/billing behavior and the two-pass bound need to be audited in the separately authorized first live qualification. Do not describe the offline tests as a provider-certified maximum-dollar guarantee. A strict release requiring that stronger guarantee must remain blocked until confirmed or redesigned within the existing budget.

The larger reservation reduces available research actions; it does not increase the monthly budget or change customer prices. Infrastructure costs are excluded. No existing ordinary limit or security gate was weakened.

## Browser consent

Minimal controls reuse the existing Decision Assistant page, buttons, typography and conversation lifecycle. Capability discovery hides research controls by default and always on public production. Demo-only capability permits a public-detail preview, explicit Allow/No thanks, exact queries, private-data exclusion, reservation disclosure and a simulation notice. Declining keeps the conversation and restores focus. Consent is sent only on explicit allowance, using the preview action ID. Corrections retain the decision ID but receive fresh action IDs. Clearing starts a new decision and suppresses late responses. Research source links/excerpts are escaped, URL-filtered and labeled plainly; unsafe links are omitted. The existing ordinary answer display remains unchanged.

[Verified320px consent capture](research-2c/consent-320.png). Checked readable wrapped content, reachable controls, no horizontal overflow and clear simulation/cost/private-query notice. No new visual identity or approved baseline changes. Automated axe/focus checks are evidence, not representative-user or manual screen-reader acceptance. No in-flight browser reset is advertised as cancelling a provider charge.

## Focused verification ledger

Runtime Node22.23.2, existing installed SDKs/lockfiles.

| Verification | Result / evidence reuse |
| --- | --- |
| Functions TypeScript build |PASS on final implementation |
| Intercepted OpenAI provider contracts |21 distinct cases PASS across initial18-case run and selected new/changed billable-usage/cache cases. No actual network/provider requests. |
| Independent source transport |4 distinct cases PASS across initial3-case run and selected date/parser checks; injected DNS/HTTP streams, not real source access |
| Changed existing research conversation + weighted quota |29+5 PASS; rerun was necessary because these modules changed. Later selected numeric/qualitative cases passed after ownership-guard hardening. |
| Named-database cache/quota emulators |14 distinct cases covered:9 existing quota cases +5 new reuse/isolation/expiry/recovery/cap cases. Initial combined run10 PASS/4 FAIL due to concurrent test-file cleanup sharing the global quota collection; **only four failures rerun with test-concurrency=1:4 PASS**. No assertion/retry relaxation. |
| Browser consent/disabled controls |4 distinct project cases pass across focused runs: desktop1280×800 two PASS; final mobile two PASS, enabled journey at320px and disabled390px. Intercepted research callable responses; real demo sign-in/fixtures. Axe, focus recovery, source links/unsafe-link rejection, decline, unchanged conversation, corrected answer/reuse indication, clear and no overflow checked. |
| Angular build |PASS; initial new action-ID inference error fixed. Existing RouterLink/bundle-budget warnings retained. Final focused Angular rebuild + existing SEO shell generation PASS. |
| ESLint on changed/new TS modules; diff whitespace |PASS |
|32 approved PNGs |Byte-for-byte identical to master0e5b6068; no promotion |

Offline total: **59 distinct cases** (21 provider +4 source +29 research +5 weighted quota), established across documented focused runs, not an invented single59-case final suite. Broader successful2B/calculator evidence reused; calculator engine, cost-evidence/native companion and original evaluation receipts unchanged. No full browser/release suite, dependency matrix or paid evaluation. Hosted CI on the new commit is not claimed.

Additional preserved setup failures: initial source transport option was rejected by TypeScript and corrected to supported family4 options; first browser run lacked a regenerated app-shell after a focused Angular rebuild and tested no consent successfully. After restoring the existing SEO build step, desktop passed but mobile consent was obscured by Firebase's emulator-only warning ribbon. Final mobile setup follows the existing native-preview QA convention of hiding only that SDK ribbon, leaving actual analytics/research consent intact; both mobile checks passed. Fixture cleanup now also runs when setup fails. No product consent defect was hidden or existing test skipped. These failed attempts and local artifacts are distinct from accepted verification.

## Impact / safety / acceptance

| Surface | Status | Evidence |
| --- | --- | --- |
| Local authenticated research |Change Required |Provider, evidence, cache, consent and focused server/browser checks |
| Ordinary questions/quotas |Verify Only |Unchanged normal path/default weights; affected shared quota checks |
| Public/production research |Not Activated |Default disabled factory; no live callable wiring; controls hidden by default |
| Calculator and prior2B milestone |Verify Only |Engine/provenance unchanged; corrected-price/ownership/cache checks; prior receipts preserved |
| Commerce, credits, pricing, enrollment |Not Affected |No business logic/configuration changes or new committed entitlement effects |
| PR162/approved visuals/copyright release |Not Affected |Separate workstream;32 images unchanged; no copyright edits |
| Firestore transport remediation |Separate unresolved blocker |No SDK/transport/retry changes; prior masking/cancellation/deadline failures remain unresolved |

Grandmother standard: page retains its existing purpose and ordinary-language question entry; research is one optional action, one permission question and clear decline. Answer remains first, sources follow, next useful question remains available, and declining/failed checks preserve the conversation. Browser axe/320px/focus checks support accessibility; real first-use understanding, confidence, return intent and real-model conversational judgment remain unverified. No customer/revenue outcome claimed.

## Proposed one-time evaluation — NOT AUTHORIZED OR RUN

Recommend one separately authorized harness evaluation on the frozen source, not a public activation or full browser paid journey:

1. Synthetic existing FoundersCard Elite holder at$595/year asks whether SELECT adds value. Inspect the exact public queries, explicitly consent, reserve$0.25 atomically, allow one search response and one tool-free synthesis. At most4 independent public document GETs; no private details in search. No assumption that any fixture fee/benefit matches the real offer.
2. Change only the personal rate to$650/year within the same decision/public scope. Require evidence reuse, no search or source refetch, fresh replay-protected ordinary$0.0025 reservation and one tool-free synthesis. Compare arithmetic to the actual validated source amount, or retain unknown/conflict without forcing a number.

**Maximum3 provider HTTP requests,1 built-in search,2 synthesis requests; maximum reserved$0.2525 within the existing shared$1/month cap.** Modeled conservative API allowance is$0.2465 under the reviewed bound; request/reservation limits are stricter than the unused monthly ceiling. Stop on the first failure/unknown usage/timeout, no retries, refunds, escalation or additional queries. Existing usage/headroom may prevent starting; read it under separate evaluation authorization, not during this milestone. Reuse established credential/identity patterns only after authorization; none read here. Capture all actual outputs, source-access failures, model/tool/billable usage, latency, reservations and remaining uncertainty. Audit input/tool billing bounds and exact structured-output/search compatibility. Human usefulness is a separate review.

**GO: disabled adapter/offline contract and consent review. Conditional GO for this exact separately authorized one-time qualification; NO-GO for activation, deployment or treating real-service compatibility/cost behavior as already proven.** If an absolute provider-certified monetary ceiling is required before the first call, NO-GO paid execution until the remaining billing-bound interpretation is confirmed. Do not relax it implicitly. Founder approval of implementation is not paid-run approval.

Exact restart: use8c570b1e plus the evidence-only final commit, keep the existing branch, preserve all2B receipts. Next recommended assignment is founder review of the exact three-request proposal and its documented cost-bound limitation. Stop here after GitHub/Notion synchronization.
