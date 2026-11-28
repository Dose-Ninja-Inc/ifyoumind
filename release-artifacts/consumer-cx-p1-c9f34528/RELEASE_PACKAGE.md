# Consumer P1 entry, navigation and pricing clarity: Hosting-only release candidate

**Status: prepared, NOT deployed.** Production deployment needs separate, explicit founder GO. Nothing has been merged to `master`.
**Provider/agent:** Anthropic / Claude Code, local session. Prepared 2026-11-28.

## Exact refs
| | |
|---|---|
| Source | #137, #138, #139 and #140 (cumulative), head `c9f34528` |
| Release branch | `claude/release-cx-p1-c9f34528`: the source plus this folder only |
| Production baseline | Hosting `68aa040cad8b4294` (release `1795794838704000`, Wow 4.0 B+, source `62d92c6d`) |
| Unchanged from production | `firebase.json` `49d17f6d…` (headers and CSP), `package.json`, `package-lock.json`, `angular.json`, rules, `functions/`, `src/app/services/` (GA4 and consent), `public/assets/` (social) |

## Artifact
| File | SHA256 |
|---|---|
| `hosting-browser.tar.gz` (83 files, 5,158,929 bytes) | `3619bfe349fc3ae973efdf5bfb519fe52266650ca537064db37bf6e1145f5f73` |
| `MANIFEST.sha256` | `f3f98cca6be5d203…` |
| `live-68aa040c.sha256` | the live mirror, for rollback verification |

**Against live `68aa040c`** (normalized for esbuild hashed file names):
- **Byte-identical to live:** 55 of 83 files, including the global CSS, polyfills, fonts, images and all 22 social files.
- **Content changes:**
  - `main-*.js` and 10 lazy chunks: the shared header and footer, pricing, landing, registration, the report and the bill tool's host pages;
  - `discover/main-*.js`: typed bills and the shared header and footer;
  - `404.html`;
  - `guides/guide.css` and the 5 guide pages (shared navigation);
  - `sitemap.xml` (the new guide).
- **New:** `guides/sources-and-methodology/index.html`.
- **Reference-only changes:** `index.html`, `app-shell.html`, `discover/index.html` and the prerendered `pricing.html`, `sample-report.html`, `privacy-policy.html` and `terms-of-conduct.html` differ only by hashed bundle names.
- **Removed:** nothing.

## What visitors see
| Area | Change |
|---|---|
| P0 fixes | Everything in the P0 release |
| Sign-up | Signed-out "Start a Free Brief" goes to `/register` with the same return path. The auth guard, allowlist and verification link are unchanged. Register and verify copy name the city job. |
| Bill tool | "Type my bills" exposes the existing editor and stays browser-local, with no storage or requests. |
| Navigation | One header everywhere: Check a bill · **Compare cities → `/?example=cities#business`** · Guides · Pricing, plus Sign in, or Your decisions · Account. A shared footer groups Try it / Your account / Trust & help, with **Sources & methodology** (a static guide page), Analytics choices and support. "Data Sources" is removed from navigation. In-app links use the Router; `/discover/` stays Router-free. |
| Pricing | Free and the $79 report come first. Starter and Plus stay listed, secondary and disabled as "Currently unavailable". Prices, checkout and enrollment are unchanged. |
| Copy | Free-vs-paid lines on Pricing and the homepage report section; "Current Census data" replaces "Live data". |

## Verification
| Check | Result |
|---|---|
| Hosted QA, head `64fb9882` (code-identical to `c9f34528`), [run 46066089136](https://github.com/alwat83/ifyoumind/actions/runs/46066089136) | Discovery 48/48, electricity 27/27, unified 36/36, Hosting 108/108. Signed-in suite 258 passed, 14 failed: only the stale `visual-journeys` snapshots, identical on production `abb82dd0`. |
| **Hosted QA, exact head `c9f34528`**, [run 46164247999](https://github.com/alwat83/ifyoumind/actions/runs/46164247999) | Discovery 48/48, electricity 27/27, unified 36/36, Hosting 108/108. **Signed-in suite 258 passed, 14 failed: only the stale `visual-journeys` snapshots (baseline).** Intermediate heads: #138 `06b62426` 255 passed / 15 failed (baseline plus the `session.spec` flake); #139 `e7541a9f` 256 passed / 14 failed. |
| Local, exact code | Unit tests 194/194. Hosting 108/108. Full emulator suite 258/258. GA4 transport replay 9/9. Discovery isolation 3/3. Unified 36/36, discovery 48/48, electricity 27/27 (one earlier run timed out twice under machine load; the rerun passed). |
| Homepage QA, 8 viewports, real banner | Identical to live B+: statement clearance 59–245 px, ≥44 px targets, hit-tested, axe 0, 0 Google requests |
| Reproducibility | Two pristine builds are byte-identical. A fresh build at `c9f34528` gives the same archive. |
| Read-only production preflight (2026-11-27T21:26:07Z) | LIVE `68aa040cad8b4294` PASS. 35 Functions, 0 changed. Enrollment PASS. Headers PASS. CSP `ee8df606908ccf85`. |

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

## Deploy instructions (only after founder GO)
Use an isolated worktree of `claude/release-cx-p1-c9f34528`, never `codex/fred-economic-indicators`. Run everything once, with no rebuild.
```bash
bash release-artifacts/consumer-cx-p1-c9f34528/smoke/preflight.sh 68aa040cad8b4294 /tmp/pre   # expect LIVE 68aa040cad8b4294 PASS, FUNCTIONS 35 changed [] PASS, ENROLLMENT PASS, HEADERS PASS, CSP ee8df606908ccf85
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

## Rollback
- **Trigger:** any integrity, privacy, consent, layout, accessibility, analytics or purchase-path regression.
- **Action:** restore the previous version `68aa040cad8b4294`:
  - `firebase hosting:clone ifyoumind-473fe:@68aa040cad8b4294 ifyoumind-473fe:live`, or
  - Hosting REST `sites/ifyoumind-473fe/channels/live/releases` create with version `68aa040cad8b4294`.
  - Hosting only; no Functions, rules or config are involved.
- **Verify the rollback:**
  - the live version is `68aa040cad8b4294`;
  - all served files match `live-68aa040c.sha256`;
  - headers pass and the Discovery CSP is `ee8df606908ccf85`.
- **Code:** revert the PR commits; every change is in Hosting source and specs.
- **Note:** visitors with an old tab open may fail to lazy-load a removed chunk until they reload. This is the same as every previous release.

**If P0 ships first:** the rollback target becomes the P0 version. Record it in that release's deployment record, and verify against the P0 `MANIFEST.sha256`.
