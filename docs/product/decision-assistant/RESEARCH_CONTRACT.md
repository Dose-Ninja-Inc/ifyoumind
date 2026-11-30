# Offline research readiness contract

2026-11-30 · OpenAI / Codex · **Implemented as isolated pure contracts and synthetic tests; not connected to the app, backend or provider.**

Continues PR160's `RESEARCH_DESIGN.md` under the November 30 Decision Intelligence 2.0 directive. This is not a search integration, consent release, tax methodology approval, budget change or permission to invoke a provider.

## Implemented

`src/app/assist/research-contract.ts` supplies pure functions, with no imports, network, storage, credentials or logging:

- `previewResearchQuery`: builds a minimal query from a finite public-subject catalog, a bounded jurisdiction and an explicit tax year where needed. Unknown fields, private context, salary, arbitrary locations and user URLs are rejected. Current finite subjects are **offline readiness fixtures**, not an advertised universal parser; expansion requires a reviewed catalog change. Catalog domains are candidate restrictions, not proof of independent publisher authority or source licensing.
- `planResearch`: requires a separate versioned research-consent string, explicit `check_current_details` action, the exact confirmed query preview, trusted verified/enrolled auth gates and enough proposed budget/count headroom. It returns `mode: offline_only` with proposed bounds. This function **does not reserve money, authorize a call or enable research**. Trusted gates must eventually be populated by server authentication/quota transactions, never model output or browser assertions.
- `approvedSourceUrl`: HTTPS, approved exact host/subdomain, no credentials, nonstandard port, query, fragment, local/IP target, backslash or deceptive host suffix. This is a citation-URL contract, **not an SSRF-safe fetcher**; no fetcher exists. DNS, redirects, content size/type and actual transport limits still require separate implementation and review. Rejecting all query URLs is intentionally restrictive in this first rehearsal.
- `groundResearchEvidence`: accepts trusted retrieval metadata separately from untrusted proposed claims. Up to four sources/eight claims; full documents bounded at20,000 characters; excerpts at500; retrieval age at24 hours, with future/invalid timestamps refused. Tax source/claim years and subject must agree. Publication and effective-from/until dates are explicitly nullable, separately validated and never filled from retrieval time. Future publication, impossible/order-inverted dates, expired current offers and wrong-period tax evidence fail closed; historical tax rules use the selected year. Quotes must occur verbatim in the supplied retrieval body. Unknown fields, forged source IDs, duplicate IDs and basic instruction-like excerpts fail closed.
- Candidate quantities must name a decimal value, unit, period and fee/tax scope appearing in a full document excerpt. Search snippets cannot ground numeric candidates. A quantity appearing on the same page is insufficient: the candidate must be grounded in the exact excerpt with the currency/rate marker, period and scope. **Even an accepted candidate is not a verified calculation operand**: every returned claim has `basis: retrieved_evidence`, `reviewRequired:true`, and bundle state `structurally_grounded_not_verified`. Nothing changes that state to “verified.” Independent source authority, meaning, plan applicability and contradiction review remain mandatory before any calculation/display integration. User words are never relabeled as retrieved evidence.
- `researchBudgetPreview`: arithmetic-only rehearsal of the proposed25,000µUSD reservation against the unchanged1,000,000µUSD monthly pool, subtracting existing ordinary reservations. Forty actions fit only in an otherwise unused pool. No persistent accounting, concurrency protection, retries, refunds or actual provider cost claim exists here.

Returned source document bodies are stripped; only bounded claim excerpts and metadata remain. Nothing is saved or logged. Source text is still untrusted data and must be escaped by any future renderer. Regex injection detection is deliberately only one rejection layer; it cannot prove that arbitrary prose is safe or factually correct.

## Security coverage and verification

Executed:

- `node --test test/assist-research-contract.test.mjs`: **11/11 pass**, zero failures/skips. Uses `ts.transpileModule`, compatible with Node20's lack of direct TypeScript imports; execution used the installed local Node runtime, not a separate Node20 binary.
- `node_modules/.bin/eslint src/app/assist/research-contract.ts`: **PASS** after replacing two control-character regexes with explicit character-code validation; the initial lint attempt failed on those two new errors and was corrected without suppressions.
- `node_modules/.bin/tsc --noEmit --strict --noPropertyAccessFromIndexSignature --target ES2022 --module ES2022 --moduleResolution bundler --skipLibCheck src/app/assist/research-contract.ts`: **PASS**.

Cases include minimal-query/private-field rejection, separate query-bound consent, auth/headroom refusal, credential/private/deceptive URLs, fabricated source/quote/basis metadata, snippets and amount/unit/period/scope laundering, year/jurisdiction mismatches, stale/future/malformed dates, unsupported fields, malicious excerpts, bounds and budget exhaustion. Fixtures use invented membership amounts, explicitly labelled illustrative. They do not establish any SELECT price or benefit. Tax fixtures exercise year matching only; there are no personal tax calculations or tax-rate claims here.

Not executed by this workstream: real model/search, provider compatibility/cost measurements, atomic quotas, production IAM/auth verification, browser UI, consent comprehension, paid evaluation or live tax/membership research. Parent integration owns application-level checks and exact committed checkpoint.

## Remaining gates

1. Review source catalogs, terms/licensing, consent wording and hard provider-call/token/timeout bounds; maintain existing answer when research fails or is declined. No automatic research on a follow-up.
2. Implement and test trusted server binding, atomic weighted reservations within the existing pool, complete usage metadata and fail-closed activation only after separate authorization. Structural grounding must not bypass independent evidence review or existing unsupported-money checks.
3. Integrate approved claims and calculations behind a separately reviewed data version, with visible material limitations, exact source/date evidence and no fabricated chart values. Tax calculations need their own approved methodology and independently checked official fixtures.

No production, spending, quota, IAM, access, subscription, payment or analytics change occurred. No source is falsely represented as researched or verified.
