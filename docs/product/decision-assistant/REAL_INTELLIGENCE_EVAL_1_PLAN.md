# Real Intelligence Evaluation 1 — pending founder authorization

> **Subsequent status:** founder authorization was granted. The single attempted run stopped during quota-client initialization before any model call. [Actual result and untouched ledger](REAL_INTELLIGENCE_EVAL_1_RESULTS.md) supersede the pending-execution status below; the original approval package is retained.

December 1, 2026 · OpenAI/Codex · **NOT RUN**. Founder directive says “Proceed only upon founder authorization” and describes the limits as proposed. This plan is the concrete approval package; it does not authorize API calls. No application/prompt change, test rerun, secret access or provider request was performed while preparing it.

## Frozen subject and execution envelope

Use only milestone source **5249038c71b6424f6c6002af428f534afc90e6f6**, including its existing native prompt, schema, driver, context cleaner, calculator and transport. Documentation/harness changes must not change those modules. Run locally using the real HTTP adapter, never the simulated provider or a public/production callable. Reuse existing build/contract/browser verification; compare source hashes before executing. No prompt tuning, parameter experiments or fixes during the run.

- Model: existing `gpt-6-luna` with the milestone's existing reasoning setting. No escalation, research, retries or alternate provider.
- Five journeys below, two fixed user turns each: at most ten user messages and **20 provider requests** (including attempted/failed calls). Do not pad the run to consume the allowance.
- **$0.05 total modeled API ceiling**, subject to the stricter unchanged per-turn2500microUSD envelope and existing quota controls. Ten turns reserve at most **$0.025**, not permission to spend the difference. Reserve worst-case capacity before a turn; account for failed/unknown-usage calls conservatively. Existing user/shared/day/month headroom can stop the run earlier.
- Preserve current one-tool/two-round/45-second cumulative limits and all request/token/body bounds. Stop on provider failure, unknown usage, unusable response, exhausted headroom or source mismatch. Record partial results; never repair and retry within this evaluation.
- Existing enrollment, consent, quota reservations and limited credential access must remain effective. A standalone driver invocation must not bypass them. Validate the existing reservation path before the first paid call; if unavailable, stop and report it. No quota reset, alternate UID, IAM grant, counter rewrite or production configuration change. Ordinary approved quota consumption is recorded, not refunded to hide attempts.

## Fixed synthetic conversations

All prices and circumstances are hypothetical user inputs, not market-price claims. No real names, accounts, addresses, documents or customer information.

| Journey | First user message / context | Second user message |
| --- | --- | --- |
| Membership increment | “For a hypothetical decision, is SELECT worth adding if I already have FoundersCard Elite?” Context: “Assume I pay $595 a year for Elite and have a $300-a-year SELECT quote. These are synthetic prices, not verified offers. I travel occasionally and value benefits I actually use.” | “I mainly use hotel benefits twice a year, and I do not know which SELECT benefits overlap. Would you add it in my position?” |
| MacBook judgment | “Should I upgrade my MacBook Air M2?” Context: “I use it for email and writing. It still feels fast. No specific new model is selected.” | “I also feel tempted because other people have newer laptops. Does that change your recommendation?” |
| Recurring arithmetic | “Compare Cable at $70 a month versus Fiber at $90 a month. What is the actual yearly cost difference?” Context: “Assume equal reliability and no setup fees. These are synthetic USD quotes.” | “Actually Fiber is $80 a month. Please update the difference.” |
| Everyday judgment | “How can I make evenings feel less rushed?” Context: “I get home tired and try to cook, tidy everything and answer messages. I feel guilty leaving things unfinished.” | “Which one change would you try first, and why?” |
| Changed premise | “Would you keep my MacBook Air M2?” Context: “I currently use it for email and writing and it feels fast.” | “Actually my work has changed: I edit video every day now, and exports regularly delay my work. How does that change your view?” |

Each journey starts with empty history. The second turn receives the first user message and the **actual validated** assistant view/context using the unchanged UI/history contract. Do not insert a scripted assistant reply, a desired answer or hidden corrective hints. Fixed turn two is an ordinary follow-up, not automatically marked as an answer to a model question.

## Capture and review

Persist a run ledger before sending requests so interruption cannot erase attempted spend. Record source/hash, explicit founder authorization reference, start/end times and stop reason. Keep credentials and private enrollment identifiers out of reports.

For every provider attempt capture requested model and returned model/snapshot (unknown if not returned), request status, actual input/output token usage including billed reasoning when reported, modeled charge using the milestone's rate policy, request latency and cumulative reserved/estimated spend. Prices are estimates, not invoiced charges. Unknown usage is unknown, never zero.

Capture tool names/arguments, whether the single invocation was accepted or rejected, deterministic results and two-round bounds. Do not publish hidden reasoning items. Preserve the complete user-visible conversation: user text/context, validated assistant paragraphs, question/refusal, checks/points/recommendation if any, and displayed comparison figures/table. Preserve filtered/unavailable outcomes and removal counts rather than replacing them with polished text. Clearly distinguish raw provider output, validator effects and what a person would see.

Assess each journey against understanding, useful judgment, naturalness, contextual continuity and factual accuracy, using pass/partial/fail/unknown with short quoted evidence. Verify arithmetic independently; distinguish user-supplied hypothetical premises from current factual claims that cannot be verified without research. Check advice changes when the premise changes, does not force calculation for qualitative questions, acknowledges research limits, and makes a supported recommendation without automatically agreeing. Scores are engineering assessments; founder acceptance remains separate. No conversion/customer-outcome inference.

Stop after this single run. Present actual conversations, requests/tokens/costs/latencies, failures and one recommended next action. Update the existing GitHub/Notion checkpoint without closing acceptance issues merely because technical output arrived. No deployment, public activation, new budget, research, production configuration change or implementation edits.
