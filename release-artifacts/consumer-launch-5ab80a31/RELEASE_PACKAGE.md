# Consumer-first launch: Hosting-only release candidate

**Status: DEPLOYED to production 2026-11-29T16:59:01Z** — Hosting only, version `313280cfec280f6b` (release `1795971541599000`). Verified; see `DEPLOYMENT_RECORD.json`. Not merged to `master`; `firebase-production.yml` disabled pending reconciliation.
**Provider/agent:** Anthropic / Claude Code, 2026-11-29. Standing directive: issue #143 (launch-first; user studies are not a gate).

## Exact refs
| | |
|---|---|
| Source | `5ab80a31` on `claude/consumer-launch` (draft PR #144). It contains live R2 source `c9f34528` and fast-forwards from `master`. |
| Archive | `hosting-browser.tar.gz`, sha256 `d8ecdc7221c01edfa9d4d60660b51dc6ad2aafe2ceff02c1f6868c01752c635b`, 87 files (`MANIFEST.sha256`). Two independent clean builds were byte-identical. |
| `firebase.json` at `5ab80a31` | sha256 `aafbd10b7c0a66c0867b9e6cbf4e127a0ea2553559f0b09ec413cdf1ef93beb3`. **Changed intentionally:** `/think/**` headers and the `/think` → `/think/` redirect. |
| Production baseline | **R2**: Hosting version `55375f8e46505240` (release `1795932838324000`, source `c9f34528`), re-verified 2026-11-29T16:14Z. 35 Functions unchanged, enrollment PASS, headers PASS, discovery CSP `ee8df606908ccf85`. |
| Verified preview | Channel `launch-rc1`, https://ifyoumind-473fe--launch-rc1-iw2ty2au.web.app, version `e1c5e9981a8804e1` (expires 2026-12-29). |
| Rollback target | R2 `55375f8e46505240`; second fallback R1 `47d8ca16b48ce72b`. |

## What changes for visitors
- **Homepage:**
  - one question-led hero and one action, "Help me think it through";
  - Sign in is the only header action;
  - Wow 4.0 is unchanged, below the hero;
  - Decision Reports, the footer and the consent banner are unchanged;
  - follows a light device setting (the consent UI stays dark).
- **New `/think/` (Decision Map Release 0):**
  - browser-only, with no AI, storage or network;
  - noindex and kept out of the sitemap.
- **Everything else:** unchanged except hashed asset names (verified file by file against `live-55375f8e.sha256`). All 22 marketing and Instagram assets are identical.
- **Untouched:** no Functions, rules, Storage, Stripe, billing, enrollment, consent or analytics code. There are no new GA4 events.

## Verification
- **Local, on `5ab80a31`:**
  - e2e (emulators): 277 passed, 0 failed;
  - hosting: 108/108;
  - Release 0: 35/35 (dark and light, 320–1280 px);
  - engine: 16/16;
  - unit + SEO: 210/210;
  - discovery 48, electricity 27, unified 36, marketing 21;
  - isolation checks pass; lint is clean.
- **Hosted CI, run 46283315449 on `5ab80a31`:**
  - every suite passes except the **14 `visual-journeys` screenshot comparisons, which already fail on production and R2**;
  - e2e 277, hosting 108, discovery 48, electricity 27, unified 36, rules / organizations / commerce / Functions tests all pass, unit 210.
- **Preview `launch-rc1`:**
  - 87/87 served files match the manifest;
  - `/think/` headers: CSP `connect-src 'none'`, no-referrer, noindex, no-store; `/think` returns 301;
  - all homepage links return 200;
  - Release 0 suite 35/35;
  - smoke at 1280 dark, 390 light and 320 dark: 0 axe violations, consent banner shown, no analytics requests before consent, the typed question in 0 requests, and the button above the consent banner;
  - Wow 4.0, cities, sample report and pricing render as on production.

## Deploy sequence (only after founder GO)
1. **Baseline:** `bash tools/preflight-bplus.sh 55375f8e46505240 <out>`. Stop unless LIVE, FUNCTIONS, ENROLLMENT and HEADERS all PASS.
2. **Prepare a clean worktree at `5ab80a31`.** Confirm `firebase.json` hashes to `aafbd10b…`.
3. **Delete the Firebase CLI hash cache.** This is required:
   ```
   rm -rf .firebase
   ```
   The CLI caches file hashes by path and modification time. The deterministic archive gives every file the same fixed timestamp, so a stale cache silently deploys **old files**. This happened on the first `launch-rc1` preview deploy; it was caught by served-hash verification and fixed by this step.
4. **Unpack and verify the archive:**
   ```
   rm -rf dist/ifyoumind-deploy/browser && mkdir -p dist/ifyoumind-deploy/browser
   tar -xzf release-artifacts/consumer-launch-5ab80a31/hosting-browser.tar.gz -C dist/ifyoumind-deploy/browser
   (cd dist/ifyoumind-deploy/browser && shasum -a 256 -c ../../../release-artifacts/consumer-launch-5ab80a31/MANIFEST.sha256)
   ```
   Expect `87/87 OK`.
5. **Deploy Hosting only:**
   ```
   firebase deploy --only hosting --project ifyoumind-473fe
   ```
   **Not** `master` and **not** the workflow.
6. **Verify:**
   - the new live version's file list contains no R2-only hashes;
   - served bytes match the manifest for 87/87 (use a `?v=` query);
   - headers for `/`, `/think/`, `/discover/` and `/pricing`;
   - FUNCTIONS 35 unchanged, ENROLLMENT PASS;
   - the smoke test above, on https://ifyoumind.com.
7. **GA4 breakpoint:** add an annotation at the release time. Wow 4.0 moves below the fold, so its example interactions will likely fall, and the homepage's first action is now the question box, which sends no event. Don't read before/after counts as a change in visitor behavior.
8. **Record** the result in `DEPLOYMENT_RECORD.json` and the handoff.

## Rollback (to R2)
- **Trigger:** any failed check in step 6, or a critical issue. Roll back without waiting for further approval.
- **Command:**
  ```
  firebase hosting:clone ifyoumind-473fe:@55375f8e46505240 ifyoumind-473fe:live
  ```
- **Then:** re-run the preflight, expecting LIVE `55375f8e46505240`.
- **Scope:** rollback is Hosting-only and takes seconds. No data, Functions or billing state is involved.

## Master reconciliation (separate authorization; do after step 6 passes)
`master` (`6dcffca4`) is 102 commits behind the live source and has **no branch protection**. Until it's reconciled, **any** merge to `master` would deploy an older site plus a full backend redeploy.

1. **On this release branch, commit** `release-artifacts/LIVE_SOURCE = 5ab80a31…` and the deployment record. Put `[skip actions]` in the commit message, so the fast-forward push doesn't run `firebase-production.yml`.
2. **Fast-forward `master`** to that commit:
   ```
   git push origin <sha>:master
   ```
   Fast-forward only. Then confirm no workflow run started.
3. **After that,** the new guard in `firebase-production.yml` refuses any commit that doesn't contain the live source.
4. **Founder action, recommended now:** enable branch protection on `master`, or disable `firebase-production.yml` until step 2.
