# Master visual baseline review candidate — December 2, 2026

OpenAI Codex. **Prepared for founder review, not baseline approval or release.** Branch `fix/master-visual-baseline` starts at current master `7dc77b6ff7956fa96842afa8b2db514bdc6e8a5a`. Product, tests, tolerances, platform guards and active snapshots are unchanged. PR161, PR162 and PR163 are separate and preserved.

Open the [comparison gallery](index.html) for all **14 failed cases** (seven journeys × desktop/mobile), [32 original Linux captures](manifest.json), historical expected images and per-capture findings. Click a displayed image to inspect original pixels. Thirty captures are source-backed design proposals; two are on hold for a captured-render defect. Every item remains **approval pending**. No image in `candidates/` is an active Playwright snapshot, including the two missing baselines.

## Reused evidence, exact sources and privacy

[PR163 reconciliation](https://github.com/Dose-Ninja-Inc/ifyoumind/blob/69ec4a12c5f4fe307ce18f9edb335d3c3c902e6b/docs/verification/copyright-footer/PR163_VISUAL_RECONCILIATION.md) already established the 14 failures predate copyright. The master tree and PR159 source `1a3dd393ba122996396c3356a252956cce8e9aec` are identical: tree `63060960f6c253ab16e7aec951ed164d42c7ab2e`.

We reuse [Linux QA run46486020223](https://github.com/Dose-Ninja-Inc/ifyoumind/actions/runs/46486020223), job142096122157, latest artifact15413011011, rather than rebuilding/rerunning master. Archive SHA256 was independently verified as `f00b548dd7abe45f94903096d57d2e37af1fd532576b81c61e8b6d8b3e1223f8`. Result: **14 visual cases failed, 277 other browser cases passed**. These are existing results, not a new test run. The two missing expected images are `homepage-revealed-desktop-linux.png` and `homepage-revealed-mobile-linux.png`.

The 32 candidate PNGs are copied byte-for-byte from that exact-source artifact; their hashes/dimensions and each existing expected image's hash are in the manifest. Thirty historical expected files also match the artifact byte-for-byte. Only selected synthetic visual-fixture captures are included (~4.6MB), not raw reports, traces, private data or logs. The Account screenshots show deliberately synthetic QA names and `qa.ifyoumind.test` addresses. No customer outcomes, production transactions or revenue are inferred. PR163's copyright pixels are deliberately absent from this master candidate; no hotfix source was merged.

## Review of every failed case

Each row covers the distinct **desktop and mobile failed tests**, not just a representative screen. The gallery contains every underlying capture in each case, including the two that lack an expected image.

| Case (desktop + mobile) | Capture count | Source-backed intended changes | Disposition / review risks |
| --- | ---: | --- | --- |
| Homepage, Discovery and evidence | 8 | Release0 question-led welcome; connected bill chooser, shared navigation; Slate findings reading sequence with unchanged example arithmetic/evidence | Six design proposals; **two revealed-homepage captures HOLD**. Light homepage is intentional; other routes use Slate. Do not turn the blank welcome region into the missing baseline. |
| Registration and static recovery | 4 | Shared auth surface, city-brief copy, desktop context/mobile form; Slate404 with useful recovery links | Four proposals. First-visit consent overlays the mobile form near the submit area in viewport captures; not a basis to hide consent or waive focus/scroll testing. |
| Public pricing | 2 | Offer hierarchy, free continuation, $79 scope, visible Starter/Plus unavailable plans | Two proposals. Existing amounts and enrollment disclosure preserved. This is a redesign, not a small color-only drift. |
| Sample, loading and retry | 6 | Slate sample disclaimer, finding-led report and coverage; loading panel; explicit failure/retry | Six proposals. Synthetic503/loading and pinned sample date are intentional. These images are viewport captures, not print/full-report verification. |
| Workspace, eligible pricing and Account | 6 | Plain empty saved-city state, clearer bill/private-data separation; eligibility-fixture plan hierarchy; profile/plan/security reading sequence | Six proposals. Eligible pricing is an intercepted fixture, not public/live enrollment. Synthetic Account data remains; fixed consent can overlap a viewport action. |
| Decision question and place | 4 | Slate question-first form; larger headings; preserved question, city input, comparison/detail and recovery actions; shared footer | Four proposals. Larger full-page height is explainable by layout/footer, not evidence of missing fields. Three one-level raster pixels at a consent-button edge in the separate PR163 comparison are not a behavior change. |
| Local tax question and evidence limitation | 2 | Larger Slate question/limit text before optional made-up example | Two proposals. No verified property-tax rate, personalized numeric advice or new calculation capability is introduced. The fresh-consent overlay must remain visible and reviewed separately. |

### Intended design basis, not retrospective approval

- [Design system](../DESIGN_SYSTEM.md): Midnight Slate palette, purpose headings in sans, serif for leading findings, readable contrast/focus, shared goal navigation. Old light/Wow references do not govern the Slate redesign, but remain the historical expected PNGs until approved replacements are selected.
- [Connected review](../midnight-slate/REVIEW.md) and [phase3 review](../midnight-slate/phase3/REVIEW.md): finding → evidence → relevant next action, reading sequences, truthful private-bill/saved-city boundaries, explicit missing revealed-homepage baseline gate.
- [Consumer pricing review](../consumer-pricing/REVIEW.md): free/one-time/monthly hierarchy, closed enrollment, existing customer/legacy paths and preserved prices. Source commits `76b4ca20` and `18ac67a4` explain the pricing changes.
- Release0 source commit `5ab80a31` adds the consumer-first homepage and browser-only Decision Map; current `public-landing.component.html` and `public-landing-welcome.component.scss` intentionally render the question-led welcome rather than the older illustrated hero. [Study context](../../product/validation/STUDY_V1.md) describes the consumer welcome/Release0 direction. This review does not import the unmerged broader AI-native or frozen visual candidate.
- [Question-to-answer phase1](../../product/QUESTION_TO_ANSWER_PHASE_1.md) explains the question/place continuation. The current source still carries the user's question and preserved city/report boundaries.

These references explain intent. They do **not** establish that the founder has approved these 32 screenshot bytes or that users understand the experience.

## Defects and unknowns that must not become accepted baselines

**HOLD H1/H2 — revealed homepage, both widths.** The full-page Linux captures contain large blank regions where the welcome title, explanation and question form paint in the initial homepage image. The source still includes that content without a reveal-driven hide condition. This is a confirmed captured-render defect, not an intentional whitespace redesign. Whether it is a product repaint problem, screenshot/compositor issue or capture-state problem remains **unproven**. No product regression is claimed solely from a PNG. Preserve the two artifact images as evidence; do not copy them into the missing snapshot paths. A targeted reproduction and clean, individually reviewed Linux captures are required before these two can be proposed for acceptance. No workaround, hidden-region mask or product change was made here.

**R1 — consent state is material.** Captures retain the real first-visit analytics consent banner. It obscures parts of the viewport in some auth/report/account states; full-page shots can place the fixed banner partway through a long page. The presence of the banner is intended privacy UI, not a reason to crop/mask it or accept unreadable key content. Source/integration evidence here does not establish keyboard, focus or real-device usability beneath it. Founder may request separate first-visit and decided-consent coverage; defining such fixtures is separate from accepting screenshot files.

**R2 — no fresh functional regression claim.** The reused hosted run passed277 nonvisual browser cases, but no new source behavior was executed in this assignment. Beyond the blank capture defect and consent risks above, this visual review found no confirmed additional functional product regression. It does not prove there are none. Physical devices, spoken accessibility, real customer comprehension, print and payments remain outside this review.

## Proposed founder decision and promotion boundary

1. Review the **30 named source-backed images** individually at their original sizes using the gallery. Approve selected IDs, reject specific details or request a fresh capture. A global “accept all failures” is not the proposed action.
2. Keep the two `homepage-revealed` IDs on hold until the blank-region cause is resolved and clean Linux candidates are separately reviewed. Approving the general homepage direction does not approve blank capture bytes.
3. After explicit image-level approval, an authorized engineering follow-up may copy **only approved original PNGs** to their corresponding snapshot paths, preserving hashes. Do not use these existing bytes if product source or the capture state changes first. Reconcile PR163 copyright later in its own scope. Only after approval and any unresolved capture correction should targeted strict Linux pixels run, followed by the full exact-head release gate as authorized. This branch does neither promotion nor full-gate execution.

**NO-GO for baseline acceptance/release today.** The two held captures, explicit founder approval, unresolved historical transport recovery and existing release gates remain. This review candidate is complete as a review package; it is not a green QA candidate or deployment authorization.

## Targeted verification and impact

New checks: `node docs/design/master-visual-baseline/verify-review.mjs` verifies all32 candidate PNG hashes/dimensions,30 historical baseline hashes,14-case coverage, the exact two missing/held captures, pending approval state, all local gallery references and unchanged product/tests/configuration/active-baseline bytes against master. A local network-blocked Chromium gallery check decodes all62 displayed images, confirms32 pending proposals including two HOLD labels, and checks390/1280 overflow. These validate the **review package**, not product rendering or Linux baseline acceptance. Results are recorded in `CHECKPOINT.md`.

Public/authenticated/commercial/application-state surfaces: **Verify Only** using existing exact-source evidence, no product changes. Responsive/a11y: **Verify Only**, two hosted viewports represented; gallery navigation uses ordinary accessible links and readable text. Operational/security/billing/AI: **Not Affected**; no code/config/dependency/provider changes. Engineering evidence: **Change Required**, isolated docs-only candidate package. No release, project administration, Notion sync, PR161/162/163 alteration or paid activity.
