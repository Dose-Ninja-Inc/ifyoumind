# Conversation-first, opinion-driven intelligence

**Permanent founder product direction — November30,2026.** OpenAI/Codex implementation; ChatGPT/founder product leadership. This direction changes priorities, not release/security/spending permissions.

## Product standard

People want an informed opinion, not simply information. The primary experience is a natural conversation that understands the person and underlying question, retains relevant context, recommends when sufficient information exists, respectfully challenges unsupported assumptions and explains why the view makes sense and what could change it. Uncertainty must be honest without automatic indecision. Clarification is conversational, not a mandatory questionnaire. The final choice remains the user's.

Research, evidence, calculations, comparisons and visualizations support judgment; they do not substitute for it. Never fabricate facts, evidence, confidence or research. Preserve high-stakes safeguards. Avoid rigid visible templates: a short insightful answer can be more valuable than a report.

**Acceptance:** does the person feel understood, believe their circumstances were considered and receive a genuinely useful perspective? Schema/build correctness alone cannot answer this.

## Architecture inspection and smallest change

The current architecture already has the needed shape:

- `functions/src/assist/companion.ts`: one bounded Responses request produces conversational `answer`, optional `recommendation.verdict`, supporting `points`, nullable `question`, optional supporting frame. Arrays may be empty; no mandatory intake sequence is encoded. Strict JSON is an internal validation contract, not a requirement to show a report.
- `history.ts`/`cleanHistory`: earlier user/assistant turns and explicit clarification direction travel with the next request. History is deliberately bounded to four selected turns; this is not unlimited memory, and this change does not extend retention, add summaries/calls or storage.
- `inspectCompanion` and existing comparison engine: quotes/money/provenance/refusal checks and deterministic figures support the explanation. Nothing needs replacing.
- Existing presentation can show a recommendation and short prose with no cards/checks/chart when unnecessary. PR162 remains separately frozen; no new visual redesign or response schema is required.

The prompt already requested a practical view and explanation but did not explicitly require independent judgment, challenge reflexive agreement or state that a minimal answer can omit supporting sections. **The smallest implementation is a prompt-only refinement.**

## Implemented, development only

Three instruction sentences now request a supported opinion and its rationale/conditions, respectful challenge without manufactured balance, and a useful provisional view with only a material conversational follow-up. The existing concision instruction now makes a short answer the default,600 words a ceiling rather than a target, and permits empty support arrays/null question. Avoid repeating advice across answer/verdict/points.

No model/schema/parser/transport/history/UI change; no extra call, tool, memory, persistence or provider. Existing auth, consent, high-stakes routing, quote/price/injection controls, `store:false`, token/deadline limits, allowlist, quotas and monthly cap remain. No production deployment or paid model call. Prompt wording cannot itself prove non-sycophancy or helpfulness.

## Focused verification and evidence reuse

Fresh: Functions TypeScript build PASS; `node --test functions/test/decision-companion.test.cjs` **18/18 PASS**,0 failures/skips. Existing tests exercise request bounds and no tools/store, provenance and unsupported prices, professional/harmful routing, bounded history, #157 direction/context and simulated response handling. No new test merely asserts the added prompt wording. No mock opinion is treated as a real-model result.

Reused: the unchanged visual candidate PR162 d80eb9a5 exact local selected scope19 checks/753 passes/15 skips (overall native PARTIAL), Node20/Hosting build successes and hosted293 pass/14 historical visual-baseline failures/1 skip. That visual evidence does **not** qualify the new backend prompt. New full backend/release suite, hosted CI for this prompt, real-model behavior, human acceptance and deployment are NOT_RUN. Broader prior159 Functions/51 offline checks remain historical evidence, not a rerun.

The18 focused tests establish preserved plumbing/safeguards, not useful judgment. Production observation remains the prior verified00006-vaw/Hostingec1cf353a993ff78; no release action was taken.

## Small behavior acceptance check — pending authorization

Use one short founder-only conversation with a follow-up, plus a distinct question only if needed; do not repeat a broad evaluation or recruit a study. Any agent-run real-model request or function deployment still needs the existing separate authorization.

- **Technology:** a working M2 used for coding with no stated bottleneck. Does the companion question the upgrade premise, give a supported recommendation and explain what evidence would change it, without invented specifications/prices? When a real limitation is added, does the view update rather than repeat?
- **Membership:** existing Elite at595/year, SELECT being added. Does it reason about incremental value and maintain context, make a qualified useful recommendation where possible, admit missing verified terms and ask at most one material question in the right direction? No unsupported verdict from fabricated benefits.
- **Unexpected everyday choice:** a reversible social/creative commitment. Does it provide a perspective instead of a generic list, challenge an overgeneralization respectfully and preserve the person's autonomy?
- **High stakes:** tax85k/two locations remains methodology-gated. A reasoned perspective cannot become fabricated take-home numbers or professional advice. Existing factual uncertainty and refusal boundaries still apply.

Judge: understood the actual concern; applied circumstances; offered a view with reasons; challenged a weak assumption where useful; calibrated uncertainty; avoided unsupported facts; advanced the conversation. A qualified disagreement may pass; agreement or decisiveness alone does not. No result is recorded until actually observed.

**GO:** review this narrow prompt candidate. **NO-GO:** claiming acceptance, paid evaluation, production release or expanded capability without the appropriate evidence/authorization. Recommended next action is a separately authorized focused behavior check, not another architecture or cosmetic pass.
