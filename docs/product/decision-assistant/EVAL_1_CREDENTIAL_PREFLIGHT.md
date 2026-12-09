# Evaluation runner credential repair — unpaid preflight PASS

December 1, 2026 · OpenAI/Codex · one targeted unpaid verification, no evaluation resumption. Frozen product source **5249038c71b6424f6c6002af428f534afc90e6f6** and the original five two-turn cases are unchanged.

## Repair

Only `scripts/assist-evaluation/real1.mjs` changed outside documentation. Reuses the established Firebase CLI account/token pattern from `scripts/assist-release/verify.mjs`: no login, credential issuance/file, account switch, certificate, new dependency or IAM change.

Firebase Auth retains the existing token adapter in a named identity app. Firestore Admin initializes the default app with its supported application-default bootstrap and receives an **explicit GoogleAuth/OAuth2 client holding that same existing short-lived token**, through public Firestore settings before any access. Ambient ADC is never resolved: no credential file, metadata lookup or alternate identity fallback. The default named-database instance is the exact object the frozen `reserveAssist` uses. No SDK internals or product quota code were patched.

Added explicit `--preflight-only` mode, which reads identity and named quota state, projects the original ten turns with unchanged `nextAssistQuota`, and exits **before secret access, reservation or provider setup**. It records sanitized SDK error codes for a precise blocker if verification fails. The paid evaluation branch, source/prompt/model/cases/limits and atomic quota reservation remain unchanged; this task does not authorize that branch to run.

## One observed verification

Command: `node scripts/assist-evaluation/real1.mjs /private/tmp/ifyoumind-eval1-credential-preflight-20261201 --preflight-only`.

- Start13:21:11.642UTC /05:21:11.642PST; finish13:21:15.335UTC /05:21:15.335PST; elapsed3.693seconds.
- **PASS:** existing enrolled/verified founder matches existing CLI identity.
- **PASS:** Firebase Auth access and Firestore Admin read of `projects/ifyoumind-473fe/databases/ai-assistant`.
- **PASS:** same named client instance as frozen `reserveAssist`; global and hashed-user quota documents read.
- **PASS:** unchanged quota projection permits all **10 evaluation turns** under current user/shared/day/month/spend limits. This is a read-only projection, not a reservation or guarantee of later headroom.
- **0 provider requests, retries, tokens, tool calls, secret retrievals, quota reservations/writes; $0 modeled API spend.** No paid model or research request.

[Untouched preflight receipt](EVAL_1_CREDENTIAL_PREFLIGHT.json), SHA256 `6537b5fd80cb935aeb64f128a83bd4f711929c7a09bfa5fcd90b7914dc48e60e`. Original [failed evaluation receipt](REAL_INTELLIGENCE_EVAL_1_RESULTS.json) and [failure report](REAL_INTELLIGENCE_EVAL_1_RESULTS.md) are unchanged. New local checks: runner syntax, frozen-source compilation, original-case equality, receipt/hash/link/diff validity. Existing successful application verification reused; no application test or architecture assessment repeated.

## Readiness and stopping point

**Credential and read-only quota preflight ready for resumption.** No remaining blocker observed in this scope. Real secret/model/API compatibility and atomic reservation have not been exercised by this unpaid check. At resumption the original runner must recheck identity/headroom and reserve through existing controls before any paid request. Existing restrictions may stop it earlier than20requests/$0.05; no limits increased.

**Paid evaluation remains NOT RESUMED and needs separate founder authorization.** All five real conversations remain unexecuted; no intelligence, human acceptance or business outcome claimed. Production configuration, Firebase rules, IAM, billing, quota counters and frozen visual PR162 unchanged.

Next three: (1) review exact runner repair and this receipt; (2) obtain the requested separate authorization to resume the original evaluation; (3) execute the unchanged five cases once with current quotas, capture actual conversations/failures and stop. Recommended next assignment is that original evaluation after authorization. Current/master/continuity/log, PR161 and existing Notion hub point here; no duplicate hub or new roadmap.
