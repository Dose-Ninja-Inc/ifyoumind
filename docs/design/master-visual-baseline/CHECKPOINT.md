# Engineering checkpoint — 2026-12-02

OpenAI Codex. `fix/master-visual-baseline`, based on master `7dc77b6ff7956fa96842afa8b2db514bdc6e8a5a`. Complete founder-review package only, approval pending. The evidence commit's executable/test/snapshot tree remains identical to master.

Changed files are confined to this directory: `REVIEW.md` (all14 cases, design basis and two held captures), `index.html` (offline comparison gallery), `manifest.json` (32 original Linux hashes, source/artifact identity,30 historical hashes and per-image disposition), `verify-review.mjs` (package-only integrity check), `candidates/*.png` (32 unmodified synthetic fixture captures) and this checkpoint. No image was copied into active snapshots. No PR was created or edited; ChatGPT retains administration and approval coordination.

New targeted verification:

- `node docs/design/master-visual-baseline/verify-review.mjs` — PASS:32 original PNG hashes/dimensions,30 unchanged expected-image hashes,14-case coverage,two missing/held images,all local gallery/source/design links,pending status,exact-source trees and docs-only diff scope.
- Temporary local headless Chromium gallery check — PASS at390 and1280:all62 expected/candidate images decode,32 records,two HOLD labels,14 case links,no horizontal overflow; local anchor navigation works;zero remote requests. This tests the gallery, not product behavior or Linux pixel acceptance.
- Archive SHA256 independently matched existing hosted artifact15413011011. The original artifact source tree equals master; its 14 failed/277 passed browser evidence was reused. PR163 reconciliation and prior copyright checks are reused, not repeated.
- `git diff --check` — PASS. No test thresholds, platform guards, selectors, masks, snapshots, workflows, product source, dependencies, backend/billing/AI or production configuration changed.

Findings:30 captures are plausible source-backed current-design proposals requiring individual founder approval. The two missing revealed-homepage captures have blank welcome regions and are **not promotable**; capture-versus-product cause is unproven. Fresh-consent overlays are retained, with occlusion/focus risks called out rather than hidden. No additional functional regression is established by this image review alone. No new customer-comprehension, accessibility, real-device, print, payment or intelligence outcome is claimed.

**GO for founder review; NO-GO for baseline promotion or release.** The next action is founder review of the named image IDs and the two holds. A separate targeted follow-up must resolve/reproduce the blank capture issue and provide clean Linux candidates before those baselines can be proposed. Only after explicit image-level approval may selected snapshots be promoted; the full exact-head release gate is deferred until then. Existing missing-baseline and strict transport-recovery gates remain open. PR161/PR162/PR163 are preserved. No merge,deployment,paid call or production write. Stop after pushing this candidate.
