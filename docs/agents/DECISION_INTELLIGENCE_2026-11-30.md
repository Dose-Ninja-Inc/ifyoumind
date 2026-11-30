# ifYouMind — Decision Intelligence 2.0
## Comprehensive Codex Engineering Directive
**Date:** November 30, 2026  
**Repository:** `alwat83/ifyoumind`  
**Website:** https://ifyoumind.com  
**Engineering owner:** OpenAI Codex  
**Product leadership:** ChatGPT + Founder

**Founder authorization: GO for autonomous development, implementation, testing, documentation, and release preparation. Production deployment and new paid external services require separate authorization.**

---

# 1. Our Product Vision

ifYouMind is an intelligent, consumer-focused decision companion.

Our mission:

**Someone has something on their mind. ifYouMind helps them figure it out.**

Our brand promise:

**AI for everyone, AI made for you.**

We are not building another calculator, chatbot wrapper, fixed comparison tool, or generic search interface.

We are building an accessible intelligence platform that helps ordinary people understand questions, investigate options, analyze information, and make informed decisions.

The experience should feel natural to someone unfamiliar with AI.

A person should be able to ask:

- Should I upgrade my MacBook Air M2?
- Is SELECT worth adding when I already have FoundersCard Elite?
- Should I replace Spectrum with Starlink or keep both?
- How would earning $85,000 affect my taxes in Birmingham versus Los Angeles?
- Is moving to another city financially worthwhile?
- Which option is actually better for my circumstances?

The assistant should understand the question, use the person's circumstances, identify missing information, perform appropriate research when available and authorized, explain trade-offs, and offer a practical conclusion.

**Our success metric is not whether an answer was generated. It is whether the person genuinely understands their decision better.**

# 2. Permanent Engineering Ownership

Effective immediately, Codex is the exclusive engineering agent for ifYouMind.

Claude Code's previous contributions are preserved and properly attributed, but all new engineering work proceeds through Codex.

ChatGPT provides product leadership, priorities, acceptance criteria, architecture oversight, and founder coordination.

Codex owns:

- Implementation and engineering decisions within approved scope.
- Debugging, refactoring, and automated testing.
- Feature branch development and draft pull requests.
- Technical documentation and cross-session continuity.
- Release candidate preparation and verification.
- Identifying and resolving routine development blockers autonomously.

Do not restart completed work or unnecessarily repeat investigations.

Maintain the existing GitHub and Notion documentation throughout development.

# 3. Mandatory Context and Repository Reconciliation

Before making changes, read and reconcile:

**Repository documentation**
- `AGENTS.md`
- `docs/AGENT_CONTINUITY.md`
- `docs/agents/CODEX_HANDOFF_2026-11-30.md`
- `docs/product/decision-assistant/COMPANION.md`
- `docs/product/decision-assistant/RELEASE.md`
- `docs/product/decision-assistant/VISUALS.md`
- `docs/product/decision-assistant/RESEARCH_DESIGN.md`

Some documents exist only on development branches. Retrieve the correct branch versions.

**Relevant GitHub work**
- PR #148 — Decision Companion
- PR #149 — Agent continuity
- PR #156 — Visual Intelligence
- PR #158 — Conversation-direction fix
- PR #159 — Released clarification interface
- PR #160 — Research and calculation design
- Issue #150 — Human-readable authentication errors
- Issue #153 — Decision usefulness
- Issue #157 — Assistant clarification direction

**Existing Notion project hub:**  
https://app.notion.com/p/3eb02474659c81ecba55cc4eed184a71

Verify actual GitHub and production state rather than relying on historical documentation.

The last reported production state was:

- Assistant function: `assistdecision-00006-vaw`
- Hosting: `ec1cf353a993ff78`
- Founder-only `/assist` access
- Founder allowance: 20 questions per UTC day
- Existing $1 monthly OpenAI budget cap
- Other production Functions unchanged

These are historical checkpoints, not permission to deploy or assumptions that production remains unchanged.

Preserve security, consent, IAM, authorization, subscription enrollment, customer data, existing payment flows, and usage limits.

# 4. Primary Engineering Objective

Transform Decision Companion 2.0 into a genuinely useful, evidence-aware decision intelligence experience.

The main weaknesses identified through real founder testing are:

1. Some answers provide helpful context but not the concrete information needed to decide.
2. Current facts are not independently verified.
3. Numerical questions often receive qualitative answers instead of calculations.
4. Unsupported factual claims can appear credible.
5. Answers can repeat information unnecessarily.
6. Important qualifications may become hidden in condensed visual presentations.
7. The assistant cannot yet perform external research.
8. Some follow-up conversations still require real-world acceptance testing.

Address these problems systematically without replacing the functioning companion or introducing unnecessary complexity.

# 5. Primary Acceptance Case: $85,000 Salary, Birmingham vs. Los Angeles

Use the founder's actual question:

"What are the differences in standard taxes from a cost of living standpoint for someone making $85k in Birmingham, Alabama versus California, Los Angeles? From a taxes POV."

The current response was conversationally helpful but incomplete.

It suggested Los Angeles would generally have higher income taxes, discussed Birmingham occupational taxes and California payroll deductions, and mentioned property and sales taxes.

However:

- It did not quantify annual tax differences.
- It did not calculate monthly take-home-pay differences.
- It did not verify current tax rates or rules.
- It included a questionable statement about Alabama versus California property-tax rates.
- It repeated several points.
- It shifted too much of the research burden onto the user.

**This becomes a mandatory regression and product-acceptance scenario.**

## 5.1 Required understanding

The assistant must recognize that the primary question concerns differences in income-related taxation and take-home pay—not a general comparison of rent, food, utilities, or housing costs.

Distinguish:

- Federal income taxes.
- State income taxes.
- Social Security and Medicare payroll taxes.
- Applicable city or occupational wage taxes.
- California State Disability Insurance deductions when applicable.
- Sales taxes as a separate spending consideration.
- Property taxes as a separate housing consideration.

Avoid assumptions that someone owns a home simply because they're comparing locations.

## 5.2 Calculation requirements

Develop a reusable, deterministic tax-comparison methodology.

Support material variables including:

- Tax year.
- Filing status.
- Annual wage income.
- State residency.
- Work location and local wage-tax applicability.
- Relevant standard or itemized deductions.
- Credits and other income when supplied.
- Applicable payroll deductions and withholding distinctions.

Do not confuse marginal tax rates with effective tax burdens or payroll withholding with final liability.

Use verified, tax-year-specific rules from authoritative sources.

Do not invent figures merely to populate a chart or complete an answer.

When a meaningful estimate is supportable, calculate:

1. Estimated annual federal income tax.
2. Estimated annual state income tax.
3. Applicable local occupational taxes.
4. Applicable payroll taxes and mandatory deductions.
5. Estimated total income-related tax burden.
6. Estimated annual take-home pay.
7. Estimated monthly take-home pay.
8. Differences between the compared locations.

Clearly disclose assumptions and exclusions.

If required facts are missing, request only information that materially changes the answer or present an explicitly qualified illustrative scenario where appropriate.

Do not introduce personalized numeric tax estimates until the calculation methodology and independently checked official fixtures have passed their own approval gate.

## 5.3 Research and verification

Use authoritative sources appropriate to each claim, including official federal, state, and local tax authorities.

Verify the applicable tax year, effective rates, deductions, eligibility, and jurisdiction.

Source claims separately from user-provided facts.

Show where each material fact originated and when it was applicable.

If sources conflict or current rates cannot be established, state the uncertainty rather than producing false precision.

Research integration itself remains subject to the separate privacy, capability, cost, and founder-approval requirements in PR #160.

## 5.4 Desired answer experience

The final user-facing experience should prioritize:

**Conclusion**

One or two short sentences explaining the meaningful financial difference.

**Visual comparison**

A compact annual and monthly comparison using verified, comparable figures.

**Main reasons**

The two or three factors responsible for the difference.

**Important qualifications**

Filing-status assumptions, tax year, applicable local deductions, and other material limitations must be immediately visible.

**Evidence on demand**

Expandable tax calculations, formulas, and source references.

The user should understand what the tax difference means for everyday financial decisions without reading a long essay.

# 6. General Decision Intelligence Improvements

Do not implement solutions that work only for the tax example.

Preserve broad conversational capability across unrelated questions.

## FoundersCard Elite vs. SELECT

The user already owns FoundersCard Elite at a grandfathered annual membership rate of $595.

They are considering adding SELECT, not necessarily replacing Elite.

The assistant should:

- Preserve the existing membership and cost context.
- Investigate current SELECT benefits and costs when research is authorized.
- Compare overlapping and incremental benefits.
- Distinguish verified benefits from promotional claims.
- Analyze the additional cost rather than treating the $595 existing membership as a new expense.
- Identify when a personally quoted rate is required.
- Provide practical guidance instead of a generic instruction to compare benefits.

The Issue #157 conversation-direction fix must remain intact.

Questions directed at the user must provide an answer mechanism, never become suggested user questions that resubmit the assistant's own wording.

## MacBook Air M2 upgrade

Evaluate actual usage, performance limits, configuration, battery, compatibility, and upgrade benefits.

Preserve the established context when the user adds that they primarily edit software or code.

Do not reduce this to purchasing a new computer versus paying $0 to keep the current one.

## Spectrum vs. Starlink

Understand the difference between replacement and backup service.

When the relevant information is verified, compare recurring fees, equipment costs, reliability, coverage, performance, and practical needs.

Do not invent service prices or location-specific performance.

## Unexpected questions

Maintain broad natural-language capability.

Avoid overfitting the model to the existing examples.

# 7. Visual Intelligence — PR #156

Our visual philosophy:

**Show first. Explain second. Expand when requested.**

**Understand more. Read less. Never hide what matters.**

Continue and reconcile the existing Visual Intelligence Phase 1 implementation.

Do not start another large redesign.

## Required work

1. Reconcile PR #156 with the latest deployed conversation-direction fix.
2. Preserve the assistant's clarification answer field and follow-up flow.
3. Resolve Node 20 test compatibility.
4. Ensure key recommendations and material warnings stay visible.
5. Condense repeated explanations.
6. Show useful quantitative charts only when validated figures exist.
7. Support qualitative decisions without inventing scoring systems.
8. Preserve detailed evidence and explanations through accessible expansion.
9. Maintain mobile-first presentation, keyboard operation, and screen-reader support.

The previous visual prototype reduced one sample from 459 to 227 visible words and reduced mobile answer height from 2,868 to 1,878 pixels.

These are development measurements from a hand-written sample, not proof that real-model answers are equally improved.

Verify with realistic companion responses.

A visually attractive answer containing unsupported data is a product failure.

# 8. Bounded External Research — PR #160

Review and extend the existing research design.

The intended capability is source-backed investigation of decision-changing current facts.

It should eventually support questions involving:

- Membership fees and benefits.
- Current technology specifications.
- Internet service pricing and availability.
- Tax rules and applicable rates.
- Other everyday comparisons involving changing external facts.

## Research requirements

- Use an explicit, versioned consent boundary.
- Minimize personal information sent externally.
- Preserve the current answer when research is unavailable or declined.
- Use trustworthy, attributable sources.
- Track publication, retrieval, and effective dates accurately.
- Treat retrieved web content as untrusted data.
- Prevent prompt injection and unsupported factual claims.
- Preserve user facts separately from retrieved evidence.
- Implement deterministic calculations for validated quantitative information.
- Bound external calls, output size, timeouts and costs.
- Maintain the existing spending protections unless separately approved.

Research must not automatically trigger on every conversation turn.

## Cost discipline

The current proposal estimates approximately $0.025 reserved per research action versus $0.0025 for an ordinary question.

These are planning figures, not approved production pricing.

Verify actual API capabilities and price assumptions before implementation.

Do not increase the $1 monthly ceiling or silently introduce paid search requests.

**Authorized now:** research-design refinement, interface contracts, deterministic offline prototypes, test fixtures, and security testing that does not incur new provider spending or mutate production.

**Not authorized:** activating paid external research, changing IAM, increasing budgets, expanding public AI access, or deploying a research integration.

# 9. Engineering Approach

Prefer incremental, independently verifiable changes over a large rewrite.

Use separate, clearly identified workstreams for:

**A. Conversation and factual integrity**
- Provenance.
- Unsupported-claim handling.
- Context retention.
- Clarification direction.
- Answer usefulness.

**B. Deterministic calculations**
- Validated inputs.
- Versioned tax rules.
- Formula verification.
- Exact arithmetic.
- Unit normalization.
- Explicit assumptions and exclusions.

**C. Visual presentation**
- Concise conclusions.
- Appropriate charts.
- Decision pathways.
- Accessible detail expansion.
- Visible material qualifications.

**D. Research readiness**
- Bounded retrieval contract.
- Cost and consent gates.
- Source validation.
- Evidence parsing.
- Injection protection.

Avoid duplicated comparison engines or multiple competing answer pipelines.

Reuse existing code and infrastructure wherever possible.

If parallel development helps, coordinate work without introducing conflicting edits or unnecessary expense.

# 10. Testing and Quality Gates

Run appropriate tests against exact commits.

Cover:

- Correctness and source integrity.
- Unsupported and contradictory information.
- Price and currency calculations.
- Annual/monthly conversions.
- Recurring versus one-time costs.
- Tax-year mismatches.
- Filing-status differences.
- Local work versus residency tax application.
- Missing source data.
- Context retention.
- Assistant/user question direction.
- Long conversations.
- Consent and quota enforcement.
- Concurrency and spending ceilings.
- Mobile layouts at 320px and 390px.
- Keyboard and automated accessibility.
- Loading, errors, recovery, cancellation, and refusal states.

Preserve the reported existing baseline failures rather than disguising them.

Separate:

- Tests passed.
- Known existing failures.
- Newly introduced failures.
- Tests not run.
- Real-model tests requiring explicit approval.
- Human acceptance tests still pending.

Passing schema and browser tests does not prove that an answer is actually useful.

Do not treat a hand-written model fixture as a validated real-world response.

# 11. Security and Production Boundaries

Preserve:

- Founder-only access.
- Firebase authentication and authorization.
- Current explicit OpenAI consent.
- Dedicated least-privilege AI runtime identity.
- Named Firestore quota database.
- Existing rate limits and monthly budget controls.
- Secure handling of user conversation data.
- Existing billing and subscription entitlements.
- Existing public application functionality.

Do not expose founder-only functionality to the public.

Do not change production IAM, secrets, billing, pricing, spending caps, or external provider integrations without explicit authorization.

No production deployment, merge that triggers deployment, or paid model evaluation is authorized by this directive.

Prepare release candidates with exact commit hashes, test evidence, change scope, production drift checks, and rollback plans.

# 12. Autonomous Execution

Codex should make meaningful progress without repeatedly requesting founder input for ordinary engineering decisions.

You are authorized to:

- Inspect and reconcile the repository.
- Develop and modify code on isolated branches.
- Write tests and fixtures.
- Run local and non-billable verification.
- Diagnose and fix development failures.
- Update technical documentation.
- Open draft pull requests.
- Update the existing Notion project hub.
- Prepare release candidates.

Do not pause for approval between routine tasks.

When a task requires permission beyond this scope, document the blocker and proceed with other authorized work.

Do not treat this directive as approval for any restricted production or paid action.

# 13. Documentation and Continuity

Maintain accurate documentation throughout development.

Use:

- GitHub as the technical source of truth.
- Notion as the product and operational knowledge hub.
- `AGENTS.md` for standing engineering directives.
- `docs/AGENT_CONTINUITY.md` and the dated Codex handoff for session continuity.
- Relevant PRs and issues for specific implementation evidence.

At every meaningful checkpoint, record:

- Agent and date.
- Branch and exact commit.
- Changes made.
- Test results.
- Known failures and unverified assumptions.
- Production status.
- Security and cost impacts.
- Open blockers.
- Next three actions.

Do not overwrite historical attribution or claim that proposed capabilities are live.

# 14. Delivery Expectations

Proceed through the following sequence:

**Milestone 1 — Reconcile and stabilize**

Resolve integration conflicts between the live conversation experience and PR #156. Correct test compatibility and preserve caveat visibility.

**Milestone 2 — Build verified calculation foundations**

Develop reusable calculation contracts and offline tests for validated quantitative comparisons, including the $85,000 tax scenario.

**Milestone 3 — Prepare research integration**

Complete provider, security, consent, source-validation, capability and cost verification. Develop non-billable contracts and fixtures where possible.

**Milestone 4 — Integrated user experience**

Connect the verified presentation and calculation architecture in development without introducing unsupported numerical claims.

**Milestone 5 — Release readiness**

Prepare independent GO/NO-GO recommendations for the visual interface and any later calculation/research releases.

Each milestone must identify what is implemented versus simulated, and what requires additional authorization.

# 15. Required Final Report

Provide a concise executive report containing:

**A. Executive summary**  
What improved for ifYouMind users.

**B. Development completed**  
Actual source changes, PRs and exact commits.

**C. Verification**  
Tests passed, failed, skipped and not run.

**D. Product acceptance**  
Results for the $85,000 tax example, FoundersCard, MacBook, Starlink and one unrelated question.

**E. Security and costs**  
What remained unchanged, any proposed changes and authorizations still required.

**F. Deployment**  
Explicitly state whether anything changed in production.

**G. Next three actions**  
Prioritized executable tasks.

**H. GO/NO-GO**  
Separate recommendations for visual release and any later research/calculation release.

---

# Final Founder Directive

**ifYouMind should do more than generate a plausible answer. It should help someone reach a better-informed decision.**

When someone asks about taxes, show the meaningful financial difference when reliable data supports it.

When someone compares memberships, investigate incremental value rather than repeating generic considerations.

When someone considers upgrading technology, evaluate the person's actual needs.

When information is missing, acknowledge it, find trustworthy evidence when authorized, or ask one useful question.

Make the experience intelligent, simple, accurate, personal, and accessible.

**The goal is not more text, more charts, or more AI calls. The goal is more understanding with less effort.**

Proceed autonomously within the authorized development scope. Preserve existing work, maintain documentation, and return verified release candidates—not untested promises.