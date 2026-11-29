#!/usr/bin/env bash
# Release guards shared by the Hosting and backend workflows. Fails closed. Needs full history (fetch-depth: 0).
# 1. The commit must contain release-artifacts/LIVE_SOURCE (the last manually released source).
# 2. The commit must contain the source of the last successful automatic Hosting deploy (when GH_TOKEN is set).
# 3. Self-test: the same rule must refuse the pre-launch master commit 6dcffca4.
# 4. Firebase CLI hash caches must never be tracked: they can make an archive deploy upload stale files.
set -euo pipefail
fail() { echo "::error::$1"; exit 1; }

live="$(tr -d '[:space:]' < release-artifacts/LIVE_SOURCE)"
git cat-file -e "${live}^{commit}" 2>/dev/null || fail "LIVE_SOURCE ${live} is not in this repository's history."
git merge-base --is-ancestor "$live" HEAD || fail "This commit does not contain the live release source ${live}. Deploying it would restore an older site."
echo "OK: contains LIVE_SOURCE ${live}"

old=6dcffca4
if git cat-file -e "${old}^{commit}" 2>/dev/null; then
  if git merge-base --is-ancestor "$live" "$old"; then fail "Guard self-test failed: the pre-launch commit ${old} would be accepted."; fi
  echo "OK: guard refuses the pre-launch master commit ${old}"
fi

if [ -n "${GH_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  prev="$(gh api "repos/${GITHUB_REPOSITORY}/actions/workflows/firebase-hosting.yml/runs?branch=master&status=success&per_page=20" \
    --jq '[.workflow_runs[] | select(.event == "push" or .event == "workflow_dispatch")][0].head_sha // ""' 2>/dev/null || true)"
  if [ -n "$prev" ]; then
    git merge-base --is-ancestor "$prev" HEAD || fail "This commit does not contain ${prev}, the source of the last successful Hosting deploy."
    echo "OK: contains the last automatic Hosting deploy source ${prev}"
  else
    echo "OK: no earlier automatic Hosting deploy; LIVE_SOURCE is the floor"
  fi
fi

[ -z "$(git ls-files .firebase)" ] || fail "Firebase CLI cache files are tracked in .firebase/. Remove them; they can deploy stale files."
echo "OK: no tracked Firebase CLI cache"
