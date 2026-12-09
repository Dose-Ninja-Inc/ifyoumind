# Real Intelligence Evaluation 1 — stopped in preflight

December 1, 2026 · OpenAI/Codex · founder authorized the documented package. **No real-model conversations were generated. This is a failed evaluation setup, not a model-quality result.**

## Exact outcome

Frozen subject: **5249038c71b6424f6c6002af428f534afc90e6f6**. Started13:15:05.493UTC /05:15:05.493PST; stopped13:15:09.218UTC /05:15:09.218PST. The isolated source archive SHA256 is `4cbde80c6bfe3f0bab2357a9717c100dac56259e2c2812df0dc7e62ab21f53d8`. Application/prompt/schema/limits remained unchanged; no test suite rerun. Original verification was reused; frozen source was compiled to ensure correspondence.

[Untouched run ledger](REAL_INTELLIGENCE_EVAL_1_RESULTS.json), SHA256 `0d0b2219283a2603e776afe028c7244acf1ef0b793e36f47aa3ba76ec616aab2`, contains all ten fixed inputs and their **not_run** statuses. [Evaluation-only runner](../../../scripts/assist-evaluation/real1.mjs) preserves the failed setup for review; it is not a successful execution recipe. No synthetic assistant response was substituted.

| Measure | Observed |
| --- | --- |
| Provider requests / retries | **0 / 0** |
| Input / output / reasoning tokens | **0 / 0 / 0** (no provider request) |
| Modeled API charges | **$0.000000** |
| Quota reservations / writes | **0 / 0** |
| Tool invocations | **0** |
| Actual selected model / provider latency | **None / not applicable** |
| Intended model | Frozen `gpt-6-luna`; never invoked |
| Preflight elapsed | **3.725 seconds** |

## Blocker and responsibility

The evaluation runner used a custom OAuth-token credential adapter for the existing Firebase CLI identity. Existing release configuration/enrollment and the matching verified founder identity were read successfully. It then attempted to initialize the existing named Firestore quota client.

**I used an adapter that Firebase Auth accepts but Firestore's Admin SDK does not.** Installed Firebase Admin13.5.0 `firestore-internal.js:getFirestoreOptions` accepts a service-account credential or application-default credentials; the plain adapter in this runner matches neither and throws `invalid-credential` at local client initialization. This diagnosis comes from the installed SDK code and runner setup after the stop, without retrying any network request. The ledger conservatively records `existing_quota_headroom_unavailable`; the more precise cause is the runner's unsupported credential initialization.

Quota headroom is **unknown**, not exhausted. No quota document was read or reserved. The OpenAI-secret-access step was never reached. No Google/OpenAI credential or founder identifier is included in the report. No credential, identity, permission or quota bypass was attempted; no certificate/key was created. This run cannot establish production health or an OpenAI/API compatibility result.

The approved plan requires stopping if the existing reservation path is unavailable. The run stopped immediately; no alternative credential path, repair, rerun or paid request followed. No model or implementation failure was inferred from this setup error.

## All five conversation outcomes

| Journey | First user turn | Follow-up | Actual assistant conversation |
| --- | --- | --- | --- |
| FoundersCard Elite plus SELECT | Not submitted | Not submitted | **None — preflight stopped** |
| MacBook Air M2 upgrade | Not submitted | Not submitted | **None — preflight stopped** |
| Recurring expenses / corrected quote | Not submitted | Not submitted | **None — preflight stopped** |
| Everyday nonfinancial judgment | Not submitted | Not submitted | **None — preflight stopped** |
| Changed workload premise | Not submitted | Not submitted | **None — preflight stopped** |

The ledger preserves complete proposed user inputs/context; they are **not actual submitted conversations**. Understanding, useful judgment, naturalness, contextual continuity, factual accuracy and intelligent tool selection are all **UNKNOWN / NOT EVALUATED**. Prior simulated successes remain simulation only. There is no factual or arithmetic model output to grade, and no customer/revenue outcome.

## Decision and checkpoint

**NO-GO for intelligence acceptance or release: no real-model evidence.** No deployment, public/research activation, stronger model, configuration/IAM/budget/billing change, secret retrieval, provider spend, production record write or implementation change. Frozen visual PR162 d80eb9a5 and existing #153/#157 gates remain unchanged. Current/master/continuity/log and the existing Notion hub record this actual stopping point.

One recommended next assignment: **repair the evaluation-only credential initialization using an already-approved compatible credential path, without changing product code or privileges.** Next three: (1) review this failed-run evidence; (2) establish that compatible existing credentials can use the unchanged quota reservation path; (3) decide on a fresh real-model run only after that gate passes. No further execution in this assignment.
