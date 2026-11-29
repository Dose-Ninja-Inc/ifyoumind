# Consumer P1 entry, navigation and pricing clarity: Hosting-only release candidate

**Status: production-ready, NOT deployed.** The final verification against R1 production was done 2026-11-29. Deployment needs separate, explicit founder GO. Nothing has been merged to `master`.
**Provider/agent:** Anthropic / Claude Code, local session. Prepared 2026-11-28.

## Exact refs
| | |
|---|---|
| Source | #137, #138, #139 and #140 (cumulative), head `c9f34528` |
| Release branch | `claude/release-cx-p1-c9f34528`: the source plus this folder only |
| Production baseline | **R1** Hosting `47d8ca16b48ce72b` (release `1795931280141000`, source `9dcac87e`, deployed 2026-11-29T05:48:00Z) |
| Unchanged from production | `firebase.json` `49d17f6d…` (headers and CSP), `package.json`, `package-lock.json`, `angular.json`, rules, `functions/`, `src/app/services/` (GA4 and consent), `public/assets/` (social) |

## Artifact
| File | SHA256 |
|---|---|
| `hosting-browser.tar.gz` (83 files, 5,158,929 bytes) | `3619bfe349fc3ae973efdf5bfb519fe52266650ca537064db37bf6e1145f5f73` |
| `MANIFEST.sha256` | `f3f98cca6be5d203…` |
| `live-47d8ca16.sha256` | the R1 manifest; live matches it 82/82 (verified 2026-11-29T06:00Z). Used to verify a rollback. |
| `live-68aa040c.sha256` | the B+ manifest (historical) |

**Against R1 production `47d8ca16`:**
- **Byte-identical:** 55 of 83 files, including the global CSS, polyfills, fonts, images and **all 22 social files and the publishing manifest**.
- **Content changes:**
  - `main-*.js` and 10 lazy chunks;
  - `discover/main-*.js`;
  - `404.html`;
  - `guides/guide.css` and 5 guide pages;
  - `sitemap.xml`.
- **New:** `guides/sources-and-methodology/index.html`.
- **Reference-only changes:** `index.html`, `app-shell.html`, `discover/index.html` and the prerendered `pricing.html`, `sample-report.html`, `privacy-policy.html` and `terms-of-conduct.html` differ only by hashed bundle names. Normalized for those names, they're identical to R1.
- **Removed:** only R1's superseded hashed chunks (10 `chunk-*`, `main-*`, `discover/main-*`). No content file disappears.

## What visitors see
| Area | Change |
|---|---|
| P0 fixes | Everything in the P0 release |
| Sign-up | Signed-out "Start a Free Brief" goes to `/register` with the same return path. The auth guard, allowlist and verification link are unchanged. Register and verify copy name the city job. |
| Bill tool | "Type my bills" exposes the existing editor and stays browser-local, with no storage or requests. |
| Navigation | One header everywhere: Check a bill · **Compare cities → `/?example=cities#business`** · Guides · Pricing, plus Sign in, or Your decisions · Account. A shared footer groups Try it / Your account / Trust & help, with **Sources & methodology** (a static guide page), Analytics choices and support. "Data Sources" is removed from navigation. In-app links use the Router; `/discover/` stays Router-free. |
| Pricing | Free and the $79 report come first. Starter and Plus stay listed, secondary and disabled as "Currently unavailable". Prices, checkout and enrollment are unchanged. |
| Copy | Free-vs-paid lines on Pricing and the homepage report section; "Current Census data" replaces "Live data". |

## Verification (final readiness, 2026-11-29, against R1 production)
| Check | Result |
|---|---|
| Frozen package | Branch head `f271267b`. No files differ from `c9f34528` outside `release-artifacts/`. PR #140 head is `c9f34528`. Archive `3619bfe3…5f73`, manifest `f3f98cca…`. **83/83 files verify**, with no extras and no absolute or `..` paths. Two pristine builds and a fresh build at the exact head are byte-identical. |
| Protected files vs R1 source | `functions/`, `firebase.json`, Firestore and Storage rules, `package*.json`, `angular.json`, `src/app/services/` (GA4 and consent), `public/assets/` (social): **0 changes** |
| Hosted QA, exact head `c9f34528` ([run 46164247999](https://github.com/alwat83/ifyoumind/actions/runs/46164247999)) | Discovery 48/48, electricity 27/27, unified 36/36, Hosting 108/108. **Signed-in suite 258 passed, 14 failed: only the stale `visual-journeys` snapshots** (same on production `abb82dd0`). |
| Signed-in suite, local, exact `c9f34528` (2026-11-29) | **258/258**: registration, return URLs, sessions, saved decisions, Account, Pricing, reports, accessibility, GA4 consent |
| Consumer journeys on the **frozen package** (`smoke/consumer-journeys.js`, 1280×800, 390×844, 320×568; consent never granted) | **86/86** (`qa-consumer-journeys.json`). This includes the 9/9 statement verdicts, findings and source cells, **identical to current production**. The footer-link check initially counted `/login` and `/register` as unresolved: a harness error, since they are served by the unchanged `firebase.json` rewrite to `app-shell.html`, and `/register` rendering is verified in the same run. |
| Wow 4.0 homepage, 8 viewports, real banner (`qa-homepage-8-viewports.log`) | Identical to production: statement clearance 59–245 px, targets ≥44 px, hit-tested, tap → verdict, keyboard, reduced motion, axe 0, 0 Google requests |
| GA4 | Transport replay with the current live tag: 9/9. Automatic-event replay: only `page_view` and `evidence_revealed`; no scroll, outbound-click or history events. |
| Production preflight (2026-11-29T06:00:30Z) | LIVE `47d8ca16b48ce72b` PASS, with no later release. 35 Functions, 0 changed. Enrollment PASS. Headers PASS. CSP `ee8df606908ccf85`. Deployed Firestore and Storage rules byte-identical to source. Live 82/82 matches the R1 manifest, social 22/22. Consent precheck 7/7. |

## Analytics (GA4)
- **What doesn't change:** event names, parameters, page titles and consent behaviour are all identical. The GA4 transport replay with the captured public tag passes 9/9.
- **Breakpoint:** start a new comparison period at the release time. Don't join pre and post trends for:
  - **Sign-up path:** signed-out "Start a Free Brief" now leads to a `/register` page view, not `/login`. The funnel from homepage to registration measures a different path.
  - **`evidence_revealed`:** live's footer "Data Sources" link opened the evidence and fired this event. That trigger is gone, so the event fires only from "Show the evidence" and may fall. A fall is not a regression signal.
  - **Navigation:**
    - "Compare cities" leads to the homepage city example; that example has no GA4 event, as before.
    - "Check a bill" leads to `/discover/`, which is untracked.
    - Header links inside the app are now SPA transitions instead of full loads, so `page_view` counts are unchanged and tag loads per session fall.
  - **Pricing:** the layout order changed. Any change in `checkout_started` is a design effect to measure, not a claim.
- **Not measurable without new tracking** (which needs review): typed versus CSV bill entry, since `/discover/` is analytics-free.

## Standing GA4 safeguards (founder direction, 2026-11-29)
- **Enhanced Measurement OFF is established production configuration.** No manual confirmation is required before a Hosting-only release, and lack of GA4 Admin API access is not a blocker.
- **Automated checks still run before and after every release, and block it on evidence:**
  - the consent precheck (pending and rejected send nothing to Google);
  - an automatic-event replay of the current live tag: any scroll, outbound-click, file-download, form, video or history event appearing is evidence that Enhanced Measurement was re-enabled, so stop and report it;
  - the GA4 transport replay;
  - configuration drift (Functions, enrollment, headers, CSP, rules);
  - unauthorized file changes (archive and manifest).

## Deploy instructions (only after founder GO)
Use an isolated worktree of `claude/release-cx-p1-c9f34528`, never `codex/fred-economic-indicators`. Run everything once, with no rebuild.
```bash
bash release-artifacts/consumer-cx-p1-c9f34528/smoke/preflight.sh 47d8ca16b48ce72b /tmp/pre   # expect LIVE 47d8ca16b48ce72b PASS, FUNCTIONS 35 changed [] PASS, ENROLLMENT PASS, HEADERS PASS, CSP ee8df606908ccf85
shasum -a 256 firebase.json                    # 49d17f6d0f9671f2509586d22beaf4e1fffd9905089cbbd0b7522ff90de9002f (unchanged)
shasum -a 256 release-artifacts/consumer-cx-p1-c9f34528/hosting-browser.tar.gz       # 3619bfe349fc3ae973efdf5bfb519fe52266650ca537064db37bf6e1145f5f73
rm -rf dist/ifyoumind-deploy/browser && mkdir -p dist/ifyoumind-deploy/browser
tar -xzf release-artifacts/consumer-cx-p1-c9f34528/hosting-browser.tar.gz -C dist/ifyoumind-deploy/browser
(cd dist/ifyoumind-deploy/browser && shasum -a 256 -c ../../../release-artifacts/consumer-cx-p1-c9f34528/MANIFEST.sha256)   # 83/83 OK
firebase deploy --only hosting --project ifyoumind-473fe
```

## Post-deploy smoke (synthetic only; consent never granted, Google requests aborted)
1. **Release and files:** the new version is FINALIZED and all 83 served files match `MANIFEST.sha256`, including the 22 social files and `assets/marketing/social/manifest.json`.
2. **Configuration:** `smoke/preflight.sh <newVersion>` shows 35 Functions unchanged, enrollment unchanged, headers PASS and CSP `ee8df606908ccf85`.
3. **Homepage:** `node smoke/homepage-qa.js LIVE <out> axe.min.js` checks the 8 viewports: statement clearance, tap → verdict, keyboard, axe 0 and 0 Google requests.
4. **Privacy:** `node smoke/live-privacy.js <out>` runs the existing 21-check privacy suite.
5. **This release's specific checks:**
   - The header shows Check a bill · Compare cities · Guides · Pricing · Sign in.
   - Compare cities opens `/?example=cities#business` with "Compare cities" pressed.
   - The footer's Sources & methodology link returns 200.
   - Signed-out "Start a Free Brief" goes to `/register?returnUrl=%2Fdecide%3Ftype%3Dbusiness`.
   - `/discover/?example=tax&input=type` focuses the first field with no requests.
   - Pricing order is pay-once, then monthly, with Starter and Plus disabled.

## Rollback (target: R1)
- **Trigger:** any integrity, privacy, consent, layout, accessibility, analytics or purchase-path regression.
- **Action:** restore R1 `47d8ca16b48ce72b`:
  - `firebase hosting:clone ifyoumind-473fe:@47d8ca16b48ce72b ifyoumind-473fe:live`, or
  - Hosting REST `sites/ifyoumind-473fe/channels/live/releases` create with version `47d8ca16b48ce72b`.
  - Hosting only.
- **Verify the rollback:**
  - the live version is `47d8ca16b48ce72b`;
  - all served files match `live-47d8ca16.sha256` (82/82, including the 22 social files);
  - headers pass and the CSP is `ee8df606908ccf85`;
  - the R1 $79 jump check passes.
- **Code:** revert the #138–#140 commits. R1 (#137) stays live.
- **Note:** visitors with an old tab open may fail to lazy-load a removed chunk until they reload.
