# ifYouMind — Standing Codex Efficiency Protocol
**Founder directive:** 2026-11-30 · **Applies to:** OpenAI Codex and any later authorized engineering agent · **Status:** standing engineering practice, **not** release permission

## Purpose
Maximize **verified engineering progress per unit of agent usage**, without cutting required correctness, security, accessibility or production verification. Optimize *agent context/tool usage*, not merely runtime duration; many test executions are inexpensive compared with extensive model-driven investigation.

## 1. Start narrow
- Read `AGENTS.md`, the **latest dated checkpoint** and only the files/PRs needed for the current task. Use prior exact-source receipts as leads; verify validity for the current source rather than rereading everything.
- Choose **one principal deliverable** per work cycle, define acceptance and stop conditions, and preserve all completed work. No unapproved new workstreams or speculative refactors.
- Verify branch, exact HEAD, dirty worktree and whether the change may trigger automatic Hosting deployment.

## 2. Match reasoning cost to task
- Default to an available capable coding model at **Medium** reasoning for ordinary development; reduce effort for well-scoped docs and routine fixes. Escalate to High only for demonstrably hard architecture, security, arithmetic correctness, or debugging.
- Avoid speculative or redundant subagents. Use parallel work only where independence and saved work exceed coordination overhead. Do not assert a specific model is available without checking.
- When the Codex interface provides usage information, check before starting a long new workstream. No unsupported promises or artificial percentage savings.

## 3. Progressive verification, never waived release gates
**Development:** affected unit tests, targeted lint/type checks, focused browser regression; fix smallest reproducible defect.
**Candidate:** production build, accessibility and relevant integration coverage, then *one consolidated* exact-commit consumer regression for the frozen candidate; rerun only for changed source or newly identified issue.
**Authorized release:** all required hosted CI, exact source/build/manifest, security/consent/IAM/billing/usage isolation, approved roll-forward and rollback. An intermittent failure or known baseline failure must be individually reconciled, not simply labeled benign.

## 4. Investigate failures once with evidence
- Compare exact failing tests to a named, dated baseline before chasing known screenshot differences; distinguish failed/passed/skipped/not run and native/Linux/device limitations.
- Never “make green” by suppressing console errors, assertions, integrity checks, warnings, or security tests. A targeted fixture/mock is acceptable only if justified and covered.
- Rerun the smallest deterministic reproducer before rerunning the full suite. Preserve failed receipts, not only successful ones.
- High-risk financial computation and privacy tests warrant independent checks even if they take more work.

## 5. Reduce reading and reporting overhead
- Prefer targeted file excerpts, grep/rg, concise diff and CI step summaries over entire logs or all historic PR content.
- Record only meaningful status changes or blockers; use a brief evidence-led final report rather than repetitive narrative.
- Keep a concise current checkpoint: date/timezone; agent; branch + full SHA + clean/dirty status; changes and PRs; pass/fail/skip/not-run; current reported production revisions; authorization/security/cost boundaries; blockers; next 3 actions; links to full receipts. Preserve previous records and update the existing Notion hub.
- Do not rerun the same read-only production probes or browse the same question repeatedly unless the source/state may have changed.

## 6. Near a usage limit
- Do **not** start an additional workstream. Finish the smallest safe unit, commit and push work already authorized, record exact passing/failing evidence, and update the checkpoint.
- Do not rush an incomplete release, overrun existing cost limits, or merge/deploy merely to avoid losing context.
- On resumption: read the checkpoint, check git/CI drift, resume the remaining blocker rather than starting from the beginning.

## 7. Product and release non-negotiables
- ifYouMind is a generally capable accessible decision companion: **Understand more. Read less. Never hide what matters.** Do not trade off factual grounding, usable explanations or important caveats for fewer tokens or a prettier chart.
- Preserve founder-only assistant allowlist, privacy/consent, `store:false` usage, 20-question founder limit, existing spend caps, evidence integrity, customer billing and entitlements.
- Explicit founder authorization remains required for production deploy, IAM/secrets changes, new paid services or model calls, increased budgets, public AI access and subscription changes. Document-only commits on branches are permitted; **merging to master can trigger automatic Hosting deploy**.
- The latest $85k Birmingham vs Los Angeles tax question is an acceptance case for eventual reliable calculations: missing tax components must be unknown rather than zero. No unsupported tax estimates.
- The Codex-only engineering ownership directive remains in effect. Respect historical Claude Code authorship without restarting Claude work.

## Working summary
**One scoped deliverable → targeted tests → frozen candidate → one consolidated verification → exact checkpoint.** Use source-backed evidence to decide if another run is necessary; never skip required gates.
