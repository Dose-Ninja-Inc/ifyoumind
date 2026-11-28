# Consumer P0 link and copy fixes: Hosting-only release candidate

**Status: prepared, NOT deployed.** Production deployment needs separate, explicit founder GO. Nothing has been merged to `master`.
**Provider/agent:** Anthropic / Claude Code, local session. Prepared 2026-11-28.

## Exact refs
| | |
|---|---|
| Source | #137, head `9dcac87e` |
| Release branch | `claude/release-cx-p0-9dcac87e`: the source plus this folder only |
| Production baseline | Hosting `68aa040cad8b4294` (release `1795794838704000`, Wow 4.0 B+, source `62d92c6d`) |
| Unchanged from production | `firebase.json` `49d17f6d…` (headers and CSP), `package.json`, `package-lock.json`, `angular.json`, rules, `functions/`, `src/app/services/` (GA4 and consent), `public/assets/` (social) |

## Artifact
| File | SHA256 |
|---|---|
| `hosting-browser.tar.gz` (82 files, 5,152,844 bytes) | `28ed2856ed2fb1275a5a362f9017e5c056a9238a105eaff7a3f083c98874f190` |
| `MANIFEST.sha256` | `99e711ad2d5e6474…` |
| `live-68aa040c.sha256` | the live mirror, for rollback verification |

**Against live `68aa040c`** (normalized for esbuild hashed file names):
- **Byte-identical to live:** 72 of 82 files, including the global CSS, the `/discover/` bundle, the guides and all 22 social files.
- **Content changes (4 files):**
  - `main-*.js`: Privacy and Terms are eager routes.
  - Three lazy chunks: Pricing, Account and the report.
- **Reference-only changes (6 files):** `index.html`, `app-shell.html` and the prerendered `pricing.html`, `sample-report.html`, `privacy-policy.html` and `terms-of-conduct.html`. Each differs only by the new hashed `main-*.js` name and is identical to live once hashed names are normalized.
- **File set:** nothing is added or removed apart from hashed chunk names.

## What visitors see
| Where | Change |
|---|---|
| `/pricing` "One-time report · $79" | Scrolls to the $79 offer on the same page and moves focus to it. Previously `href="#one-time"` opened the homepage. |
| `/account` | "Manage my data" (which opened a CSV import tool) is renamed "Your saved datasets". **No promise of support-handled export or deletion** (founder decision, Nov 27). |
| One-city free brief | No longer asks the reader to add a place it cannot add. |
| Terms | Links in running text are underlined (fixes axe `link-in-text-block`). |
| Privacy | "180 days" and "30 days" spacing fixed; whitespace only. |

## Verification
| Check | Result |
|---|---|
| Hosted QA, exact head `a092491d` (code-identical to `9dcac87e`), [run 46064935826](https://github.com/alwat83/ifyoumind/actions/runs/46064935826) | Discovery 48/48, electricity 27/27, unified 36/36, Hosting 93/93. Signed-in suite 255 passed, 15 failed: the 14 stale `visual-journeys` snapshots (also failing on production `abb82dd0`), plus `session.spec`, flaky on the production control. |
| **Hosted QA, exact head `9dcac87e`**, [run 46164240412](https://github.com/alwat83/ifyoumind/actions/runs/46164240412) | Discovery 48/48, electricity 27/27, unified 36/36, Hosting 93/93. **Signed-in suite 256 passed, 14 failed: only the stale `visual-journeys` snapshots (baseline).** |
| Unit tests | 194/194 |
| Homepage QA, 8 viewports, real banner | Identical to live B+: statement clearance 59–245 px, ≥44 px targets, hit-tested, axe 0 at 1280×800 and 390×664, 0 Google requests |
| Reproducibility | Two pristine builds are byte-identical. A fresh build at `9dcac87e` gives the same archive. |
| Read-only production preflight (2026-11-27T21:26:07Z) | LIVE `68aa040cad8b4294` PASS. 35 Functions, 0 changed. Enrollment PASS. Headers PASS. CSP `ee8df606908ccf85`. |

## Analytics (GA4)
- **Breakpoint:** a minor one. Record the release time.
- **What changes:** the Pricing jump link no longer does a router navigation to `/`. That removes a spurious homepage `page_view` whenever someone used it.
- **What doesn't:** no event, parameter, page title or consent change.

## Deploy instructions (only after founder GO)
Use an isolated worktree of `claude/release-cx-p0-9dcac87e`, never `codex/fred-economic-indicators`. Run everything once, with no rebuild.
```bash
bash release-artifacts/consumer-cx-p0-9dcac87e/smoke/preflight.sh 68aa040cad8b4294 /tmp/pre   # expect LIVE 68aa040cad8b4294 PASS, FUNCTIONS 35 changed [] PASS, ENROLLMENT PASS, HEADERS PASS, CSP ee8df606908ccf85
shasum -a 256 firebase.json                    # 49d17f6d0f9671f2509586d22beaf4e1fffd9905089cbbd0b7522ff90de9002f (unchanged)
shasum -a 256 release-artifacts/consumer-cx-p0-9dcac87e/hosting-browser.tar.gz       # 28ed2856ed2fb1275a5a362f9017e5c056a9238a105eaff7a3f083c98874f190
rm -rf dist/ifyoumind-deploy/browser && mkdir -p dist/ifyoumind-deploy/browser
tar -xzf release-artifacts/consumer-cx-p0-9dcac87e/hosting-browser.tar.gz -C dist/ifyoumind-deploy/browser
(cd dist/ifyoumind-deploy/browser && shasum -a 256 -c ../../../release-artifacts/consumer-cx-p0-9dcac87e/MANIFEST.sha256)   # 82/82 OK
firebase deploy --only hosting --project ifyoumind-473fe
```

## Post-deploy smoke (synthetic only; consent never granted, Google requests aborted)
1. **Release and files:** the new version is FINALIZED and all 82 served files match `MANIFEST.sha256`, including the 22 social files and `assets/marketing/social/manifest.json`.
2. **Configuration:** `smoke/preflight.sh <newVersion>` shows 35 Functions unchanged, enrollment unchanged, headers PASS and CSP `ee8df606908ccf85`.
3. **Homepage:** `node smoke/homepage-qa.js LIVE <out> axe.min.js` checks the 8 viewports: statement clearance, tap → verdict, keyboard, axe 0 and 0 Google requests.
4. **Privacy:** `node smoke/live-privacy.js <out>` runs the existing 21-check privacy suite.
5. **This release's specific checks:**
   - The `/pricing` jump stays on `/pricing` and focuses the $79 offer, by mouse and by keyboard.
   - `/terms-of-conduct` has no axe violations.
   - Privacy reads "up to 180 days".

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
