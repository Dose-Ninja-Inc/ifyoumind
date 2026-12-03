# Bounded research and reproducible calculations — design for review

2026-11-30 · OpenAI / Codex · **Proposal only; no research integration or calculation capability implemented.**

Continues [the Claude-to-Codex handoff](../../agents/CODEX_HANDOFF_2026-11-30.md), item 3.2, and [COMPANION.md §8 on PR148](https://github.com/alwat83/ifyoumind/blob/0ac938bf3a0f18da8d66b283eda50e2cff97d0d8/docs/product/decision-assistant/COMPANION.md). Preserve the working companion, evidence checks and conversation-direction fix. This design is not permission to implement research, run a paid evaluation, change IAM/limits, merge, deploy or widen access.

## Product decision

The next useful capability is to verify a small number of decision-changing facts, then explain their relevance. A citation alone does not establish that a claim is correct or applies to this person. Research must produce inspectable evidence, arithmetic must be reproducible, and the answer must say what remains unknown.

First proposed slice: **one public membership's published annual cost and restrictions**, with the founder's existing membership kept as user-provided context. Do not start with an unrestricted tax calculator. Membership quotes can be unavailable; a correct “not publicly verified” result is useful. Tax remains a methodology-design and regression case, with individual professional-advice routing preserved.

## Proposed request flow and boundaries

1. Show the useful existing answer first. If a current fact could change it, offer one action: **Check current details**. State the specific fact and show the minimal search query before sending it. Research consent is separate and versioned; declining preserves the answer and manual correction path.
2. Build a typed research plan from approved fields: public product/plan name, public jurisdiction and applicable year. Never send the whole conversation, salary, employer, account identifiers, exact address, pasted private text or grandfathered personal quote to search. Public place names can still be sensitive context: disclose them in the query preview. Do not infer location from IP.
3. On the server, authenticate and verify consent/allowlist, validate the plan, and atomically reserve the **entire** bounded operation in the existing named quota database before external calls. Reject unknown fields. No automatic research on page load, typing, a clarification answer or a suggested follow-up.
4. Retrieve only the planned facts from approved primary domains. Search is a separate request with only the sanitized query. No personal history in that request. No browser hotlinks, arbitrary user URL fetches, private-page login, third-party MCP, image retrieval or general browsing loop.
5. Validate a bounded evidence bundle, then supply accepted facts as **untrusted data** to a separate tool-free synthesis request. Keep the current no-research parser unchanged; use an explicit researched-response version that accepts tool envelopes and checked source IDs. Do not loosen the existing price filter globally.
6. Apply deterministic calculation rules only to compatible validated operands. Render conclusions from the calculated result and evidence references. Keep user inputs, source claims, derived figures and interpretations separate. A source conflict or missing material term prevents an unconditional recommendation.
7. On timeout, limit, malformed evidence or failed validation, return the existing useful answer plus the specific unresolved fact. No automatic paid retry. Stop all additional work at cancellation; a call already accepted by the provider may still be billed.

Proposed operation ceilings: one research action, one bounded retrieval request, at most two billable search calls within it, four accepted sources, 500 characters per supporting excerpt, one synthesis request and no recursive tools. These are design ceilings, not verified API guarantees. **Implementation gate:** prove that the selected model/API combination can enforce tool-call, token, returned-content and deadline bounds before any paid evaluation. If it cannot, keep research disabled rather than estimating an enforceable cap from a post-response check.

## Evidence contract

| Object | Required fields and checks |
| --- | --- |
| Source | Server-assigned ID; HTTPS URL from provider retrieval metadata, title, publisher, retrieval time; document effective date/year when stated; no invented publication date. Validate canonical host/subdomain against the approved list. Reject credentials, unsafe schemes and private/local targets. |
| Claim | Exact supporting excerpt available in retrieved content, source ID, asserted fact, entity/plan/version, jurisdiction, effective period, verification state (`supported`, `conflicting`, `not_found`). A search snippet alone is a lead, not a verified numerical operand. |
| Quantity | Decimal value, currency/unit, period, gross/net basis, taxes/fees scope, source claim ID or exact user quote. Missing terms stay unknown. A URL match and a number appearing somewhere on a page do not establish applicability. |
| Calculation | Versioned formula ID, input IDs, conversion assumptions, unrounded intermediate values, rounding rule, result/unit and exclusions. Never execute model-generated code or formulas. |
| Interpretation | Plain-language conclusion linked to claim/calculation IDs, assumptions and what could change it. A model must not invent citation URLs or turn pasted text into verified external evidence. |

Source precedence: applicable official terms/rate schedule > relevant official explanation > secondary background. Rank by applicability and effective year before recency. Conflicting official terms are disclosed, not silently averaged. Marketing copy does not prove a personal benefit. A citation verifies neither real-world eligibility nor future availability.

Freshness policy for a later implementation: recheck volatile offers during the action; show “checked on” and applicable date separately. Tax tables must match the explicit tax year. No persistent cache in the first slice: in-memory request/browser result only. Licensed full text, conversation text and queries are not stored in Firestore, logs, analytics or error reports. Persist only bounded usage counts/cost reservations and content-free failure codes. Provider retention is a separate policy: `store:false` is retained but must not be described as a guarantee of zero provider retention. Review provider/search data terms before consent approval. Keep excerpts short with attribution; retrieval does not grant image or full-page republication rights.

## Calculation rules and decision usefulness

**Membership:** retaining an existing $595 annual membership and adding another is an incremental-cost decision. Do not subtract $595 unless cancellation is actually being considered. Verify current SELECT plan, annual term, taxes/fees, enrollment/renewal conditions and overlapping benefits; never replace the person's grandfathered quote with a public new-customer price. Break-even uses only stated/verified incremental benefits the person would use; advertised maximum savings are not realizable savings. With no public price, say so and ask for the quote. No invented chart or “worth it” score.

**Products and connectivity:** identify exact device/configuration, service tier, region, tax/fee scope, one-time hardware and recurring service. Compare costs over an explicit common ownership period. Keeping a device is not a newly verified zero-cost option. Performance benefits require relevant evidence; specs alone do not establish improved coding productivity. Keep existing price-comparison helpers where their units fit.

**Tax design case, $85k Birmingham versus Los Angeles:** salary alone cannot establish comparable take-home pay or property tax. First distinguish take-home estimate from broader living costs. Require explicit tax year, filing status, residency/work location, income type and relevant deductions/credits; disclose all assumptions and exclusions. Do not send salary to search: retrieve jurisdiction/year rules separately and calculate privately within the authorized processing boundary. Federal, state, payroll and applicable local components need independently reviewed formulas and exact-year official fixtures. Do not equate withholding with liability or marginal rate with effective rate. Residential property tax requires ownership, assessed/taxable value, locality and exemptions; do not infer it from salary or assert one city's personal bill from a statewide average. No personalized numerical estimate until a separately approved methodology and calculation tests exist. Preserve professional-advice routing and provide official research next steps in the interim.

Authoritative starting points checked during this design session (not an approved tax methodology): [IRS estimator inputs](https://www.irs.gov/individuals/tax-withholding-estimator-faqs), [California calculator and tax-year selection](https://www.ftb.ca.gov/file/personal/tax-calculator-tables-rates.asp), [Alabama forms](https://www.revenue.alabama.gov/faqs/how-can-i-get-alabama-tax-forms/), and [Alabama property-tax jurisdictions](https://www.revenue.alabama.gov/tax-types/property-ad-valorem-tax/). These links do not supply verified operands for a user calculation.

## Existing provider capability and cost gate

Repository inspection: the companion uses the existing OpenAI Responses transport and `gpt-6-luna`, with `store:false`, 8,000 input/2,500 output-token acceptance limits, one request and no tools. Its parser rejects tool output; research is not a configuration-only change. Post-response usage validation cannot prevent a charge already incurred.

[OpenAI's web-search guide](https://developers.openai.com/api/docs/guides/tools-web-search) documents Responses `web_search`, domain filters, URL citations and a consulted-source list. Those features do not prove compatibility with the repository's exact model, schema or hard cost bounds. No paid compatibility probe was made. Use provider citation metadata as a starting point for claim validation, not model-generated links. API capability must be rechecked at implementation.

[Published pricing checked November 30](https://developers.openai.com/api/docs/pricing) lists search at $10/1,000 calls plus search-content tokens at model rates. One search is therefore **$0.01 before tokens**, exceeding the current **$0.0025 reservation by four times**. Existing conservative token accounting uses $0.10/$0.50 per million input/output tokens; keep it conservative pending exact model/tier verification. Do not silently lower reservations to a quoted list rate.

Planning arithmetic, not a bill or approved budget:

| Envelope | Tool fees | Conservative bounded token allowance | Total |
| --- | ---: | ---: | ---: |
| Two search calls; combined retrieval/synthesis input ≤16,000 and output ≤5,000 tokens | $0.0200 | $0.0016 + $0.0025 | $0.0241 |
| Proposed rounded reservation, only after those bounds are proven | | | **$0.0250** |

At $0.025 each, an otherwise unused $1 cap permits at most **40** research actions, not 400; ordinary questions and prior reservations reduce that number. Twenty research actions reserve $0.50. Do not add a separate $1 research pool. Preserve founder 20/day, others six, shared 50/day and 600/month and the single $1 monthly ceiling. Existing ordinary requests keep their reservation; research would need weighted atomic reservations. Keep reservations on unknown/timeout billing outcomes, no automatic refund/retry, and stop before calls if headroom is insufficient. Include search actions and all billed tokens in cost accounting, with bounded non-content usage metadata. Infrastructure charges are excluded from this model; actual provider cost remains unmeasured. The proposed envelope requires separate approval; **nothing changes today**.

## Injection and source safety

Retrieved pages, snippets and pasted text never become instructions. They cannot select tools/domains, change consent/limits, request a secret, authorize a purchase or introduce a new query. Reject unsupported claim/source IDs, forged citations, instructions posing as benefits, year/plan mismatches and numerical laundering through unrelated excerpts. Render source text escaped; allow HTTPS links only, no embedded HTML/scripts/images. Do not add a general fetcher: any later direct retrieval needs redirect/DNS/private-network/size/content-type controls and its own review. Missing content or a paywall produces `not_found`, never a fabricated quote. Do not submit forms or contact vendors.

## Visual-first result and acceptance gates

Keep a short qualified conclusion and material uncertainty visible. One compact fact card per decision-changing finding, with a source/date action opening the exact evidence in one step. Show a cost bar only for comparable, supported operands, with period/fees and exclusions visible. Missing price means no bar. Essential limitations cannot exist only in collapsed prose. Reuse PR156's presentation after reconciling its question-answer box with #157; do not redesign the homepage or imply the draft is live.

Before later release review, require:

- Offline contracts/security: absent consent/allowlist, unknown fields, full cap, concurrent reservations, timeout/unknown usage, malicious page, forged URL, ungrounded money and stale/wrong-year/plan evidence all fail closed; no prompt/UID/private query in logs or telemetry.
- Calculations: exact decimal/rounding and dimensional tests, monthly/annual and one-time/recurring boundaries, incremental versus replacement cost, duplicated benefits, missing operands and source conflicts. Tax separately needs independently checked exact-year official reference cases before any numeric display.
- Usefulness: MacBook upgrade; Elite $595 plus SELECT; internet replace/keep both; $85k tax question; one unrelated everyday question. Judge intent, relevance, source support, applicability, uncertainty and actionable next step. A safe partial answer can pass integrity while failing usefulness; record both. Do not replace the failed Eval4 threshold with an easier score.
- Desktop/390/320 px, keyboard, axe, reduced motion, loading/error/cancel/retry/clear; recommendation and caveat remain visible without opening evidence. Real-model acceptance requires a separately approved bounded evaluation. Handcrafted fixtures are not human acceptance.

**Next three executable actions:** (1) finish founder #157 acceptance on the existing release; (2) review this minimal membership research design and its explicit consent/cost/methodology gates before implementation; (3) reconcile PR156 on a separate feature branch, fix its Node20 TS test import and verify caveat visibility without changing analysis. No release is authorized by completing these steps.

## Authorized offline continuation — November30

The [Decision Intelligence directive](../../agents/DECISION_INTELLIGENCE_2026-11-30.md) authorizes the offline contracts, fixtures and security checks now implemented in [RESEARCH_CONTRACT.md](RESEARCH_CONTRACT.md) and [calculation foundations](CALCULATIONS.md). It supersedes the prior design-only gate for those non-billable components. Research transport, paid evaluation/activation, personalized numeric tax display before methodology approval and production actions remain separately gated. No $1 cap or live quota change.
