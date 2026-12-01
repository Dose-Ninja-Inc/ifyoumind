# Decision Intelligence 2.0 — implementation and release review

2026-11-30 · OpenAI / Codex · Branch `codex/decision-intelligence-20261130`, based on companion `0ac938bf3a0f18da8d66b283eda50e2cff97d0d8`. **Committed development; nothing deployed.** [Founder directive](../../agents/DECISION_INTELLIGENCE_2026-11-30.md).

## Implemented and boundaries

| Milestone | Actual result | Remaining gate |
| --- | --- | --- |
|1 Reconcile/stabilize|Existing Claude visual commits carried forward with authorship; local conflicts resolved retaining #157 answer input, history, answered-state and clear lifecycle. TS tests transpile explicitly for Node20 compatibility.|Real-model/founder acceptance; exact-source full verification below.|
|2 Calculation foundations|Exact decimal money annualization/difference isolated in `money.ts` and reused in chart presentation; progressive component and bounded official-table fixture lookup; synthetic aggregate scenarios; source-backed2025 component reference and completeness guard.|Full real-city tax methodology incomplete and unapproved. No personal tax numbers.|
|3 Research readiness|Pure minimal-query consent/planning, provenance, URL/year/date/quote/numeric structural checks, shared-cap arithmetic, unverified-evidence contracts and malicious fixtures.|No transport, atomic new reservation, paid API compatibility test or activation. Semantic source applicability remains review-required.|
|4 Integrated UX|Recommendation/real supported cost picture first; distinct qualifications visible; one-action exact quote evidence; reusable exact annualization. No research or tax pipeline connected.|Handwritten responses prove rendering only; future approved source/amount adapter still needed.|
|5 Release preparation|Separate visual and later research/calculation decisions, source boundaries/rollback and preserved failures below.|No merge/deploy authority. Do not release this entire backend development branch.|

## Presentation choices

The existing reply schema has no reliable marker identifying every material caveat. The earlier prototype hid full paragraphs and point detail while assuming the recommendation/cards carried the message. This implementation conservatively keeps every distinct paragraph, point detail and check visible. Only exact duplicate text is removed; approximate word matching could erase negation or different fee periods. Exact source quotes remain native keyboard disclosures. This does not repeat the earlier227-word/1878px claim: fewer visible words is subordinate to preserving material meaning. More ambitious safe condensation needs explicit caveat metadata or real-answer review.

The cost picture appears before detailed prose, never draws an implied no-purchase zero, keeps weekly52-charge assumptions and pasted-not-checked labels, and refuses mixed/unstated currency, missing provenance, sub-cent precision, one-off/recurring mixtures and unsafe scale. No ranking, score or outside price is invented.

## Product acceptance matrix

| Case | Verified offline | Unverified product outcome |
| --- | --- | --- |
|$85k Birmingham/LA|Income-tax/take-home scope fixture, explicit missing inputs, no ownership assumption/unsupported chart; exact table component fixtures, year/status/work/residency and incomplete evidence tests.|Full tax comparison NO-GO: local/applicability evidence and methodology approval missing; no personal total or monthly difference.|
|Elite plus SELECT|Existing $595 context, additive decision, answer input/history and no role reversal in real emulator with simulated model.|Current SELECT evidence unavailable; founder signed-in acceptance pending.|
|MacBook M2|Explanation and coding context in fixture; no invented purchase/no-purchase chart.|Actual workload/upgrade usefulness and current specs not researched or real-model tested.|
|Spectrum/Starlink|Replacement vs backup fixture, visible limitations, comparable user-supplied annual bars only.|Actual local price/performance/availability not verified.|
|Unexpected pottery decision|Qualitative explanation/clarification and visible limitations; no invented score/chart.|Human comprehension and model generality not established.|

The scripted cases are reconstructed/handwritten fixtures, not captured real-model responses, testimonials or human acceptance.

## Verification receipts

Fresh before final source freeze: Functions159/159; local and production builds pass (existing SCSS budget warnings); targeted assistant/browser20/20 desktop/mobile with axe, keyboard evidence and320/390 overflow checks. Broader fast suite first had1 filesystem-watcher failure under sandbox; normal-access rerun257/257 passed. Early sandbox Angular abort134 corrected by normal-access bounded-worker build. Two new unused-parameter lint errors and two control-regex lint errors corrected, not suppressed. A transient visual-unit failure during shared-helper wiring was resolved by retaining pasted-unverified provenance in the operand contract.

These are worktree checks, not final exact-head evidence. First frozen source `fe67543fd1217d95383cef0441287107de47de3a` completed the existing consumer runner with valid source integrity: **FAIL**,793 passed/1 failed/15 skipped (794 executed),18 checks passed/1 failed. Authenticated browser296 passed/1 failed/15 skipped: Plus checkout route callback was still in flight when the test page closed. Its test teardown now waits for all intercepted handlers with `behavior:wait`; no errors/assertions were ignored. This is a newly observed test-lifecycle failure, not retroactively classified as a historical baseline failure.

Review also found a late-response privacy race in clearing and a positive minimum-width bar for a stated zero. A generation guard now ignores completion/error/focus changes from cleared requests and prevents duplicate simultaneous sends; it cannot cancel or refund an already accepted provider call. Zero has zero painted width. Regressions cover a fresh question completed before the old follow-up arrives, and zero-width rendering. Generic money code/tests were separated from the offline tax prototype, allowing a visual-only projection to omit all tax/research source. The corrected exact-source consumer run is pending this follow-up commit. Hosted CI, Node20 binary execution, real model/search, physical devices, manual screen reader and human acceptance are NOT_RUN. Tests compile TS explicitly, but local runtime is Node22.

Fresh read-only production verifier19/19 PASS before implementation: Hosting `ec1cf353a993ff78`, function `assistdecision-00006-vaw`, founder-only allowance, named database client-deny rules, restricted runtime grants/secret, anonymous401, other35 function fingerprint unchanged. No provider call, conversation read or production write. Prior hosted QA14 screenshot failures, registration intermittency and separately documented transaction/month-boundary/dataset-cap findings are preserved; this work does not resolve them.

## Security, cost and cross-surface impact

Only `/assist` presentation and its pure arithmetic are connected. Existing Functions, service/history, auth, routes, Firebase config, workflows, privacy consent, quotas, $1 pool, IAM, secrets, public homepage, Business, pricing/Stripe, entitlements, analytics and enrollment are unchanged. Research/tax contracts have no transport or storage. Only generic annualization from `money.ts` is imported into the page; tax functions and research contracts must be absent from generated production JS.

Mobile/desktop/accessibility and loading/error/refusal/clear are verification surfaces. Documentation/handoff and existing Notion are updated, preserving historical Claude work. Source research is public read-only documentation, not a product integration or paid service. No spending, publication or customer claim.

## Separate GO/NO-GO and rollback

**Visual:** GO for local review once final candidate checks are recorded; NO-GO for merge/deploy until founder review, applicable current checks and exact release approval. The current branch is based on backend development PR148: never merge it wholesale to master. Prepare a separately reviewed master-based Hosting-only projection of page files plus generic arithmetic/tests; verify no backend/config/pricing changes and no public assistant access. Hosting workflow is automatic on eligible master source, so approval must include that consequence.

**Tax:** NO-GO for personal numeric release. [Methodology/gaps](TAX_METHODOLOGY.md) and official component fixtures are review inputs, not approval. Unknown totals remain null.

**Research:** GO for offline contract review only; NO-GO for paid evaluation, integration activation or public research. [Research contract](RESEARCH_CONTRACT.md) retains explicit unverified evidence and proposed reservation25,000µUSD within the unchanged1,000,000µUSD pool. Hard provider bounds, pricing/model compatibility, consent and source terms still need review/authorization.

Rollback preparation: before any later authorized visual-only release, retain the freshly read live Hosting version and exact manifest; revert only the approved frontend projection and restore that Hosting version after separate approval. No function rollback is needed for a page-only release, and no rollback is performed now. Preserve `DECISION_ASSISTANT_FOUNDER` for any separately authorized future function release; use existing RELEASE.md procedure, never master.

**Next three actions:** finish exact-source local consumer verification and inspect before/after; resolve official tax component gaps/independent methodology review; prepare a separate narrowly scoped visual release candidate for founder acceptance, while research remains offline.

### Corrected source worktree verification

After the lifecycle/zero/clear fixes and generic-money separation: target contracts/history51/51, scoped lint, strict TypeScript and local build PASS; targeted assistant plus the failed Plus checkout scenario26/26 desktop/mobile PASS, including delayed stale completion and zero painted width. Full original run remains FAIL in its retained receipt. A separate master-based visual-only candidate will receive the final exact consumer gate; it deliberately excludes calculations.ts, research-contract.ts, tax fixtures and backend source.

## Final visual-candidate verification checkpoint

Broader implementation source5565616269a19fb41fe54344700f1e73bbd4aea5 is preserved on [draft PR161](https://github.com/alwat83/ifyoumind/pull/161). The separate master-based [draft visual PR162](https://github.com/alwat83/ifyoumind/pull/162) has exact frozen head **d80eb9a55f698b8d31cda4bd77d799c1f04c0fbd**, base7dc77b6ff7956fa96842afa8b2db514bdc6e8a5a. It contains only presentation, generic money, relevant tests and review evidence; calculations.ts, research-contract.ts, tax fixtures and backend/configuration source are absent. [Before/after and manifest](https://github.com/alwat83/ifyoumind/tree/d80eb9a55f698b8d31cda4bd77d799c1f04c0fbd/docs/product/decision-assistant/visual-release-20261130). The assistant source used for the before captures was independently byte-matched to master.

Final exact-source consumer run2026-11-30T21-57-22-109Z-d80eb9a5: **19 selected checks PASS;753 tests PASS,0 FAIL,15 SKIP; integrity VALID**. Overall **PARTIAL**, selected development **PASS**, production readiness **NO-GO**. Native macOS/Node22/Java17 does not establish Linux pixel parity, Node20/Java21 environment parity, physical-device/manual-SR or human/model acceptance. Consumer profile deliberately does not rerun the backend-only suites; their omission is NOT_RUN, not pass.

All builds, production bundle/isolation guards,fast tests and standalone/Hosting/authenticated browser groups are itemized in [sanitized retained receipts](VERIFICATION_20261130.json); that file is authoritative for per-group counts. Authenticated browser **293/293 passed,15 skipped**. The first two failed full runs remain recorded alongside the passing selected scope, not overwritten. The projected head's Node20 launch build/fast tests and Hosting verify are SUCCESS; deployment job SKIPPED. Hosted full QA completed **FAIL** on d80eb9a5:293 browser tests passed,14 failed in the same historical `visual-journeys.mjs` baseline cases (7 desktop +7 mobile),1 skipped. No other browser case failed. Baseline images were not reapproved or regenerated, so this is a release blocker rather than a green waiver. [QA run46522065744](https://github.com/alwat83/ifyoumind/actions/runs/46522065744). The strict transaction diagnostic after that failing step was NOT_RUN.

The projection's first gate on1866f3a2 had737 pass/16 fail/15 skip: all16 new visual cases failed the strict console gate because master deliberately has no optional local assistPreviewExamples backend. Response-only tests now mock that endpoint as empty; no console allowlist/error suppression or production code change. Target16/16 then passed. The corrected helper was synchronized back to PR161. Real backend simulated-preview integration remains tested separately by the26-case development run.

Protected Functions/configuration/workflow/service/history trees match master byte-for-byte in the projection. Generated production JS was checked for absent tax/research markers. Fresh read-only production verification19/19 again passed during candidate qualification: live Hostingec1cf353a993ff78, functionassistdecision-00006-vaw, founder allowance/runtime restrictions intact, other35 functions unchanged. No merge/deploy, paid model/search request, IAM/limit/billing/access/enrollment/analytics change or outreach. Existing sub-cent per-use formatting in the broader legacy server comparison is not qualified by the new USD-cent helper or these visual tests; no new numerical capability is approved.

**Decision:** visual GO for founder/design/source review of the exact candidate, NO-GO for merge/deployment until explicit approval and outstanding applicable release/baseline gates. Tax NO-GO for personal numbers (complete official local/applicability fixtures and methodology approval missing); research GO for offline contract review only, NO-GO paid activation. No comprehension/conversion/revenue gain claimed.

### Final execution boundary

Founder follow-up prioritizes minimizing usage: reuse successful evidence unless relevant source changes invalidate it; one primary execution agent; focused correctness fixes for #157/#153; defer cosmetic/architecture/speculative work; stop at the verified checkpoint. This assignment stops here with production NO-GO. No successful tests or failed baselines were rerun after that instruction. #157 was preserved and its related delayed-clear correctness race fixed; actual founder signed-in acceptance remains pending. #153's real decision-usefulness standard is not satisfied by simulated responses, and the unresolved current-fact/tax evidence gap is not represented as fixed. The recommended next action is one founder-run existing-release FoundersCard/SELECT acceptance conversation, using the result to justify any further narrow correction.
