# PR163 visual reconciliation — December 2, 2026

OpenAI Codex engineering evidence. **No product correction or baseline update required for the copyright addition. Hosted QA remains FAIL; this report does not approve release.**

## Exact evidence and source integrity

- Hotfix: `1baf6aa4ebb260741fa4a0a190404a51149842fe`, `hotfix/corporate-copyright`, [PR163](https://github.com/Dose-Ninja-Inc/ifyoumind/pull/163).
- Unchanged master/base: `7dc77b6ff7956fa96842afa8b2db514bdc6e8a5a`. Its tree is **identical** to PR159 source `1a3dd393ba122996396c3356a252956cce8e9aec`: both tree IDs are `63060960f6c253ab16e7aec951ed164d42c7ab2e`. Verified with `git rev-parse <SHA>^{tree}` and an empty `git diff` between the two commits. Thus the existing PR159 Linux artifact is exact-source master evidence; no full master rerun was necessary.
- [Master-equivalent QA run46486020223](https://github.com/Dose-Ninja-Inc/ifyoumind/actions/runs/46486020223), job142096122157, latest artifact15413011011: **14 failed / 277 passed** authenticated browser cases. Artifact digest `sha256:f00b548dd7abe45f94903096d57d2e37af1fd532576b81c61e8b6d8b3e1223f8`.
- [PR163 QA run46971212787](https://github.com/Dose-Ninja-Inc/ifyoumind/actions/runs/46971212787), job143786103362, artifact15656986044: **14 failed / 277 passed** authenticated browser cases. Artifact digest `sha256:676789a36383e2ba1069c052ec91cf36dfbb99d4d35724dc8e45612acb17bf03`.
- GitHub connector supplied run/job/log/artifact metadata. Existing binaries were downloaded read-only through `gh api repos/Dose-Ninja-Inc/ifyoumind/actions/artifacts/<id>/zip`; no workflow rerun, production request, provider call or administration was performed. Raw artifacts remain temporary/local, outside Git.

## Failure classification

All **seven journey cases × desktop/mobile = 14 failures** already fail on exact-source master. This is not a newly green suite or proof that copyright pixels meet old baselines:

| Failed journey, both viewports | Master vs hotfix actual screenshots |
| --- | --- |
| Homepage, Discovery and evidence | Copyright/footer differences on homepage, revealed homepage and Discovery; evidence viewport identical |
| Registration and static recovery | Copyright/footer difference on registration; 404 viewport identical |
| Public pricing | Copyright/footer difference only |
| Report, loading and retry | All three actual screenshots pixel-identical: failures predate and are independent of copyright |
| Workspace, eligible pricing and Account | Copyright/footer differences only |
| Decision question and place | Copyright/footer differences; mobile place has three additional one-level raster differences on unchanged consent-button edge |
| Local tax question | Copyright/footer difference only |

There are **32 capture pairs** across these cases. Thirty existing expected PNGs are byte-identical across the two hosted artifacts. The two `homepage-revealed` expected baselines are missing in BOTH runs, matching the previously documented phase3 gate; no missing baseline was supplied or auto-approved.

Ten actual capture pairs are pixel-identical (Discovery evidence, 404, report, loading and retry, each desktop/mobile). The other 22 pairs show the intentional copyright text and its footer flow. Desktop page heights are unchanged. Mobile heights grow 23–25 px as the notice adds a line. The mobile revealed-homepage full-page capture includes a consent banner near the bottom; its position follows the changed captured page height. Its wording, controls and source were not modified. Three pixels at x17/y791,793,794 on the mobile place consent-button edge differ by only one RGB level outside the footer; no source or security change is inferred from that raster variation. This refines the initial aggregate 28-pixel excess: 25 are in the footer itself, only three are off-footer.

The reviewed pricing expected/actual/diff images illustrate why a copyright-only baseline replacement is unsafe: expected is the old short light pricing page, while master and hotfix already render the longer dark consumer pricing page. Updating it wholesale would approve substantial unrelated design changes. No such approval or update was made.

## Capture comparison matrix

Each cell is master height → hotfix height; count of differing pixels within their common image area. Desktop width1280, mobile width390. Counts are diagnostics, **not a new tolerance or CI assertion**. Different-height bottom extensions are reported separately by heights.

| Capture | Desktop | Mobile |
| --- | --- | --- |
| account | 2065 → 2065; 5,079 | 2584 → 2608; 5,027 |
| dashboard-empty | 1536 → 1536; 5,079 | 2299 → 2323; 5,027 |
| decision-local-tax | 1341 → 1341; 5,115 | 1631 → 1655; 5,027 |
| decision-place | 1277 → 1277; 5,079 | 1562 → 1586; 5,055 |
| decision-question | 1206 → 1206; 5,079 | 1446 → 1470; 5,052 |
| discovery | 1529 → 1529; 5,079 | 2177 → 2202; 5,027 |
| discovery-evidence | 900 → 900; 0 | 844 → 844; 0 |
| homepage | 2903 → 2903; 5,033 | 4318 → 4342; 4,980 |
| homepage-revealed | 3410 → 3410; 5,033 | 4896 → 4920; 34,787 |
| not-found | 900 → 900; 0 | 844 → 844; 0 |
| pricing | 1940 → 1940; 5,079 | 3108 → 3132; 5,027 |
| public-pricing | 1967 → 1967; 5,079 | 3199 → 3222; 5,027 |
| registration | 1501 → 1501; 5,115 | 1870 → 1894; 5,052 |
| report | 900 → 900; 0 | 844 → 844; 0 |
| report-loading | 900 → 900; 0 | 844 → 844; 0 |
| report-retry | 900 → 900; 0 | 844 → 844; 0 |

## New targeted verification and unchanged gates

- Parsed both existing JUnit artifacts and compared their failed-case identities; same seven cases on each of two projects. Decoded all 32 Linux actual/candidate pairs using Playwright's existing PNG utility, compared every overlapping RGBA pixel and image dimensions, and checked all 30 expected-image byte pairs. Inspected hosted expected/actual/diff pricing images plus paired footer/consent detail crops. **PASS for evidence reconciliation**, not a passing screenshot suite.
- Ran four isolated, network-blocked Chromium footer checks: Angular and static guides, each at390 and1280. **4 PASS**: visible current-year copyright, zero horizontal overflow, all existing navigation text/destinations/positions unchanged by the notice. Source comparison confirms removing only the new copyright span reconstructs master's Angular template exactly, and footer SCSS is unchanged. Diagnostic notice removal occurred only after capturing the real candidate in a temporary page to compare layout; no repository test, mask, expectation or snapshot was modified. This native footer-only check does not substitute for Linux baseline approval.
- Reused prior exact hotfix template compilation, guide checks, script/lint and 320/768/1280/future-year evidence; unchanged executable source invalidates none of it. No builds, backend suites, successful full suites or paid evaluations were repeated.
- `git diff --check` PASS for this evidence-only addition. Executable hotfix source remains `1baf6aa4`; a later evidence commit has different metadata but identical executable/test/baseline bytes.
- `e2e/specs/visual-identity.spec.mjs`, shared journeys, capture CSS, snapshots, maxDiffPixelRatio0.002, `updateSnapshots:'none'`, platform guards and workflows are untouched. Missing baselines and 14 hosted failures remain blocking; no skips or accepted failures were added. The later strict transaction diagnostic was NOT_RUN/skipped after browser failure in both hosted runs, not a pass. Previously documented transport-recovery defects remain separate open risks.

## Engineering stopping point

**NO-GO for release under existing gates.** No merge, deployment, backend/billing/AI/configuration change or PR161/PR162 modification. Copyright implementation remains intact; there is no copyright-related regression to correct. Only this sanitized technical evidence is committed. ChatGPT owns review/release coordination. Recommended next assignment: separately scope reconciliation and review of master's existing Linux baselines, including the two missing revealed-homepage images; never replace them as a side effect of this copyright hotfix.
