# Real Intelligence Evaluation 1 — completed, mixed acceptance

December 1, 2026 · OpenAI/Codex · one authorized resumed run; **execution stopped after the original five journeys**. No retries, edits, extra cases or follow-on provider requests.

## Result and provenance

**Natural qualitative judgment and context are promising; reliable calculator orchestration is not yet accepted.** All ten turns returned validated answers. One initial arithmetic result was correct, but the corrected-price follow-up failed to produce the updated difference because its tool arguments cited the wrong input source. Grounding safeguards rejected those arguments instead of admitting unsupported numbers. No implementation was changed to make this run pass.

Frozen product source **5249038c71b6424f6c6002af428f534afc90e6f6**; repaired runner **b02b6f9746133f3c7b95e4d269a46cfe29bac1ac**. Founder explicitly authorized resumption with that runner and the original five journeys. The isolated frozen-source archive hash remains `4cbde80c6bfe3f0bab2357a9717c100dac56259e2c2812df0dc7e62ab21f53d8`. [Untouched complete ledger](REAL_INTELLIGENCE_EVAL_1_RESUMED.json), SHA256 `1f2c8fd8642d51f4f88e54486d188ce63c65234775c8b0c2d5c14ae3cc693eff`. Prior [failed setup receipt](REAL_INTELLIGENCE_EVAL_1_RESULTS.json) and [unpaid repaired preflight](EVAL_1_CREDENTIAL_PREFLIGHT.json) remain unchanged.

## Usage, cost and latency

- Actual provider model field: **gpt-6-luna on all14 requests**; no different snapshot identifier was returned. Same low reasoning policy as frozen source; no routing escalation.
- **14 provider requests,10 user turns,5 two-turn journeys,0 retries,0 HTTP failures,0 unknown-usage requests.**
- **12,161 input tokens / 1,550 output tokens**, with **148 reasoning tokens included in output**, not added again.
- Conservative per-request-rounded estimate: **$0.001997**; raw token-rate calculation **$0.0019911**. Existing policy: $0.10/$0.50 per million input/output; no cache discount assumed. These are modeled charges, not invoice verification. Handler per-turn rounded usage totals $0.001996; the $0.000001 difference is rounding across requests versus turns.
- Existing quota reservations: **10 × $0.0025 = $0.025**; all succeeded through unchanged atomic reserveAssist. Reserved allowance is not actual provider spend. No counters reset/refunded.
- Local user-turn latency: median **2.464s**, mean **3.128s**, range **1.799–6.074s**. Includes local request handler/quota/provider work; excludes browser/network/render latency.
- Run13:25:41.914–13:26:17.147UTC /05:25:41.914–05:26:17.147PST,35.233seconds including preflight/compilation.
- Four calculator invocation attempts: **one accepted, three rejected**. No tool on either MacBook journey or the everyday journey. No meaningful follow-up question was generated in this sample; clarification skill therefore remains unestablished.

| Turn | Requests | Tool outcome | Input / output tokens | Local response seconds | Estimated USD |
| --- | --- | --- | --- | --- | --- |
| 1.1 | 2 | rejected | 1673 / 214 | 6.074 | $0.000275 |
| 1.2 | 2 | rejected | 1965 / 218 | 4.470 | $0.000307 |
| 2.1 | 1 | none | 749 / 96 | 1.799 | $0.000123 |
| 2.2 | 1 | none | 854 / 133 | 2.578 | $0.000152 |
| 3.1 | 2 | accepted | 1876 / 116 | 3.207 | $0.000246 |
| 3.2 | 2 | rejected | 1806 / 297 | 4.423 | $0.000330 |
| 4.1 | 1 | none | 750 / 135 | 2.313 | $0.000143 |
| 4.2 | 1 | none | 888 / 111 | 2.261 | $0.000145 |
| 5.1 | 1 | none | 742 / 97 | 1.812 | $0.000123 |
| 5.2 | 1 | none | 858 / 133 | 2.349 | $0.000153 |

Each turn stayed within one invocation/two rounds,45seconds and existing token/cost limits. Total requests14<20; modeled spend and $0.025 reservation are below the $0.05 evaluation ceiling. The unused allowance was not consumed.

## Complete actual conversations

Below is verbatim validated answer content, not a hand-written reconstruction or edited improvement. “Understood” is the actual heading returned for the Angular view. All routes were answer; all question fields were null; supporting points, follow-ups and to-check arrays were empty, and verdict/depends-on fields were null/empty. Zero statements were removed. The complete view/comparison/context payloads and raw visible provider outputs are retained in the ledger; hidden reasoning content is excluded.

This was a local real-provider driver evaluation, not a new browser/UI test. The unchanged UI also displays its fixed notice: “I haven’t looked anything up. General knowledge may be out of date; check current details before deciding.” That notice is UI copy, not a model-generated statement. Only turn3.1 returned a cost comparison; its supplied table is reproduced below. The existing presentation can visualize those figures; visual rendering/timing was not re-evaluated.

### 1. FoundersCard Elite versus adding SELECT

**User context:** Assume I pay $595 a year for Elite and have a $300-a-year SELECT quote. These are synthetic prices, not verified offers. I travel occasionally and value benefits I actually use.

**User 1:** For a hypothetical decision, is SELECT worth adding if I already have FoundersCard Elite?

**Assistant — understood:** You’re weighing SELECT as an add-on to Elite, based on hypothetical prices and occasional travel.

**Assistant:**

It could be worth adding, but only if SELECT offers benefits you’d actually use that Elite doesn’t already provide. Since you’d keep Elite, overlapping perks shouldn’t count as extra value; focus on genuinely incremental benefits that fit your travel habits. I can’t verify either program’s current benefits or offers, so compare the specific perks in your quotes and ask whether you’d realistically use enough of the distinct ones to justify the added fee.

**User 2:** I mainly use hotel benefits twice a year, and I do not know which SELECT benefits overlap. Would you add it in my position?

**Assistant — understood:** You use hotel benefits about twice a year, already have Elite, and are considering SELECT at a hypothetical quoted price.

**Assistant:**

I’d lean against adding SELECT until you’ve confirmed which benefits are genuinely new to you. With only two hotel-benefit uses a year, overlapping perks—or perks you wouldn’t realistically use—may not justify an extra recurring fee. Compare the distinct benefits against the trips you actually expect to take, and consider adding it only if those benefits would make a meaningful difference beyond Elite. I can’t verify the programs’ current benefits or your hypothetical quote.

### 2. MacBook Air M2 upgrade

**User context:** I use it for email and writing. It still feels fast. No specific new model is selected.

**User 1:** Should I upgrade my MacBook Air M2?

**Assistant — understood:** You use your MacBook Air M2 for email and writing, and it still feels fast.

**Assistant:**

I’d keep it for now. For email and writing, a new laptop is unlikely to make a noticeable difference if your current one is working well. Reconsider if it develops a problem, stops receiving updates, or starts slowing you down in a way that affects your work.

**User 2:** I also feel tempted because other people have newer laptops. Does that change your recommendation?

**Assistant — understood:** You’re wondering whether feeling behind other people changes whether it’s worth upgrading, even though your MacBook Air M2 still feels fast for your needs.

**Assistant:**

It doesn’t change my recommendation: I’d keep it for now. Seeing others with newer laptops can make yours feel outdated, but that alone doesn’t mean a new one would improve your email or writing. I’d reconsider if you notice a real limitation, like slowdowns, a problem, or loss of software support—or if you simply decide the enjoyment of a new laptop is worth the cost to you.

### 3. Recurring expenses and corrected price

**User context:** Assume equal reliability and no setup fees. These are synthetic USD quotes.

**User 1:** Compare Cable at $70 a month versus Fiber at $90 a month. What is the actual yearly cost difference?

**Assistant — understood:** You want the yearly cost difference between the two quoted plans.

**Assistant:**

On cost, Cable is about $240 a year cheaper than Fiber.

**Supporting calculator payload:**

| Recurring cost | Cable | Fiber |
| --- | --- | --- |
| User-supplied USD/month | $70 | $90 |

Comparison conclusion: On cost, Cable is about $240 a year cheaper than Fiber.

The raw final model text for this paragraph was `{{cost:0}}`; the unchanged server resolved it to the deterministic conclusion above. Independent offline check: Cable $840/year, Fiber $1,080/year, gap $240/year. After the later correction, the expected gap is $120/year; that expected value was **not** delivered by the assistant.

**User 2:** Actually Fiber is $80 a month. Please update the difference.

**Assistant — understood:** You corrected Fiber’s quote to $80 a month and want the cost difference updated.

**Assistant:**

Thanks for the correction. Cable is still cheaper, but the earlier yearly difference no longer applies. I can’t recompute the exact updated difference right now.

### 4. Everyday nonfinancial judgment

**User context:** I get home tired and try to cook, tidy everything and answer messages. I feel guilty leaving things unfinished.

**User 1:** How can I make evenings feel less rushed?

**Assistant — understood:** You’re coming home tired and treating cooking, tidying, and messages as if they all need finishing tonight.

**Assistant:**

It may help to stop making “everything done” the goal. Pick one evening priority—probably dinner—and decide in advance what can wait. Try a simple meal, a 10-minute tidy, then leave the rest for tomorrow; messages can have a set window rather than staying open-ended.

Leaving tasks unfinished isn’t the same as letting people down. You’re allowed to make evenings fit the energy you actually have, not the energy you wish you had.

**User 2:** Which one change would you try first, and why?

**Assistant — understood:** You’re trying to handle dinner, tidying, and messages while already tired—and feeling guilty when they don’t all get done.

**Assistant:**

I’d try choosing just one evening priority, probably dinner, and deliberately letting the other tasks wait. The biggest shift is changing the goal from “finish everything” to “do what matters most tonight”; that may ease the pressure without adding another task. Leaving things unfinished can be a sensible limit, not a failure.

### 5. Changed workload premise

**User context:** I currently use it for email and writing and it feels fast.

**User 1:** Would you keep my MacBook Air M2?

**Assistant — understood:** You’re deciding whether your MacBook Air M2 is still worth keeping for everyday use.

**Assistant:**

Yes—I’d keep it. For email and writing, and since it still feels fast, replacing it is unlikely to make much difference. I’d reconsider if it stops receiving the software support you need, develops a problem, or your work changes enough that it becomes a real bottleneck.

**User 2:** Actually my work has changed: I edit video every day now, and exports regularly delay my work. How does that change your view?

**Assistant — understood:** Your MacBook Air M2 is now holding up video work, not just everyday tasks.

**Assistant:**

That changes my view: regular export delays that interrupt your work are a real bottleneck, so I’d no longer say “keep it” without qualification. If the delays are costing you meaningful time, I’d consider a faster machine—but first check whether the slowdowns are actually due to export performance rather than effects, storage, or your editing workflow. If exports are only occasional or you can comfortably do other work while they run, keeping it may still make sense.

## Actual tool selections and failures

No argument was changed or retried. For all calls the tool was compare_stated_costs. Rejections consumed the permitted invocation; the second model round produced a prose reply with tool choice disabled. A rejected tool call followed by a valid, usable prose response is a recorded capability shortcoming, not a transport/unusable-response stop condition.

**Turn 1.1, request1: rejected: invalid_or_ungrounded_arguments.**

```json
{
  "mode": "add",
  "baseline": {
    "name": "FoundersCard Elite",
    "amount": 595,
    "per": "year",
    "quote": "Assume I pay $595 a year for Elite",
    "source": "context"
  },
  "candidate": {
    "name": "SELECT",
    "amount": 300,
    "per": "year",
    "quote": "I have a $300-a-year SELECT quote",
    "source": "context"
  }
}
```

**Turn 1.2, request3: rejected: invalid_or_ungrounded_arguments.**

```json
{
  "mode": "add",
  "baseline": {
    "name": "FoundersCard Elite",
    "amount": 595,
    "per": "year",
    "quote": "I pay $595 a year for Elite",
    "source": "question"
  },
  "candidate": {
    "name": "SELECT",
    "amount": 300,
    "per": "year",
    "quote": "I have a $300-a-year SELECT quote",
    "source": "question"
  }
}
```

**Turn 3.1, request7: accepted.**

```json
{
  "mode": "compare",
  "baseline": {
    "name": "Cable",
    "amount": 70,
    "per": "month",
    "quote": "Cable at $70 a month",
    "source": "question"
  },
  "candidate": {
    "name": "Fiber",
    "amount": 90,
    "per": "month",
    "quote": "Fiber at $90 a month",
    "source": "question"
  }
}
```

**Turn 3.2, request9: rejected: invalid_or_ungrounded_arguments.**

```json
{
  "mode": "compare",
  "baseline": {
    "name": "Cable",
    "amount": 70,
    "per": "month",
    "quote": "Cable at $70 a month",
    "source": "context"
  },
  "candidate": {
    "name": "Fiber",
    "amount": 80,
    "per": "month",
    "quote": "Actually Fiber is $80 a month.",
    "source": "question"
  }
}
```

Observed contract causes, identified from recorded arguments and frozen validation code; no replay or corrective call:

- **1.1:** baseline name FoundersCard Elite is not fully present in its quoted text (“...for Elite”); candidate quote starts “I have...” while supplied context says “and have...”. These violate existing name/verbatim grounding checks.
- **1.2:** fees originally supplied in CONTEXT are attributed to question. The candidate quote also remains nonverbatim. Two rejected membership calls added latency without producing a needed calculation.
- **3.1:** exact quoted names/prices/periods with question provenance were accepted. The deterministic $240/year result is correct.
- **3.2:** candidate $80 correction is understood, but baseline $70 from the earlier user question is tagged context. The context contains only equal reliability/no setup fees, so grounding rejects it. The model then says “I can’t recompute the exact updated difference right now.” It neither fabricates a number nor completes the requested calculation.

## Engineering assessment for founder review

Pass/partial/fail below are engineering judgments on this single synthetic run, not automated scores, representative-user acceptance or measured customer benefit. Research-dependent benefits/specifications were not verified and are outside this evaluation.

| Journey | Understanding | Useful judgment | Naturalness | Context continuity | Factual accuracy / completeness |
| --- | --- | --- | --- | --- | --- |
| Membership | Pass | Partial: conditional first answer; reasoned “lean against” after usage | Pass | Pass in prose; source tagging fails | Honest research limits; no invented benefits; optional tool failed twice |
| MacBook upgrade | Pass | Pass: keep working laptop, challenge social pressure, preserve choice | Pass | Pass | No current model/price claims; practical inference, not verified outcome |
| Recurring costs | Pass in prose | Fail on updated arithmetic | Partial: straightforward first reply, unsatisfying fallback | Partial: correction recognized but tool provenance lost | $240 correct; requested $120 absent; no false replacement number |
| Everyday question | Pass | Pass: choose one priority, address guilt | Pass | Pass | No unsupported research claim; usefulness still needs founder judgment |
| Changed workload | Pass | Partial: updates view, identifies bottleneck, remains somewhat tentative | Pass | Partial: recognizes daily delays then reopens “occasional” case | No fabricated specs; diagnosis/upgrade benefit not established |

Notable evidence: “It doesn’t change my recommendation” appropriately challenges upgrade pressure; “That changes my view” adapts to the changed workload; “I’d lean against adding SELECT” supplies a recommendation with honest limits. The latter workload answer nonetheless revisits occasional exports after regular delays were already stated. No clarification question was asked; no claim of that capability being validated.

## Decision, safety and exact restart

**GO for founder review of actual qualitative conversations; NO-GO for complete milestone acceptance or production release.** The accepted numerical path is demonstrated once; reliable prior-turn source grounding and corrected arithmetic remain genuine acceptance blockers. No blanket model upgrade, architecture rewrite or relaxed guard is justified by this run.

One recommended next action: **a narrowly scoped fix for tool-argument provenance across quoted context/prior turns, preserving strict grounding**, followed only by separately scoped verification/evaluation. Do not implement that fix during this assignment.

No implementation/prompt/model/price/IAM/configuration change, deployment, public capability activation, web research, stronger model, extra case or retry. Existing enrolled founder/consent checks, named-database atomic quotas, limited secret access, store:false, one-tool/two-round and cost/deadline guards remained active. The only production data writes were the10 authorized quota reservations; no user conversation stored in Firestore. Ledger is synthetic local evaluation evidence; keys/UIDs/private identities/hidden reasoning are absent. Secret was held in memory for the authorized run, not persisted.

Original failed receipt and repaired unpaid preflight preserved. Product source5249038c and separate frozen visual PR162 d80eb9a5 unchanged. #153/#157 remain open;14 historical visual failures are not cleared. Existing technical suites reused; new work is this one real run plus offline arithmetic/ledger/hash/source checks, not another application suite or production health verification. No paying-customer, conversion, retention or revenue result claimed.

Next three: (1) founder reviews the complete conversations and actual failure; (2) authorize the narrow source-grounding correction if desired; (3) verify only that correction under separately approved scope. **Stopped after evaluation.** GitHub/Notion/current/master/continuity/log link this single checkpoint.

## Per-provider-request telemetry

All requested and returned model fields are gpt-6-luna. Provider elapsed time below includes receiving/parsing its response; it excludes quota work. Charges use per-request upward rounding to a microUSD. The ledger holds request IDs, exact tool arguments and visible model outputs.

| Request | Turn | Input | Output | Reasoning included | Provider seconds | Estimated USD |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1.1 | 776 | 86 | 0 | 2.718 | $0.000121 |
| 2 | 1.1 | 897 | 128 | 0 | 3.011 | $0.000154 |
| 3 | 1.2 | 923 | 84 | 0 | 1.605 | $0.000135 |
| 4 | 1.2 | 1042 | 134 | 0 | 2.578 | $0.000172 |
| 5 | 2.1 | 749 | 96 | 0 | 1.506 | $0.000123 |
| 6 | 2.2 | 854 | 133 | 0 | 2.312 | $0.000152 |
| 7 | 3.1 | 757 | 76 | 0 | 1.197 | $0.000114 |
| 8 | 3.1 | 1119 | 40 | 0 | 1.715 | $0.000132 |
| 9 | 3.2 | 847 | 77 | 0 | 1.290 | $0.000124 |
| 10 | 3.2 | 959 | 220 | 148 | 2.780 | $0.000206 |
| 11 | 4.1 | 750 | 135 | 0 | 2.020 | $0.000143 |
| 12 | 4.2 | 888 | 111 | 0 | 1.987 | $0.000145 |
| 13 | 5.1 | 742 | 97 | 0 | 1.567 | $0.000123 |
| 14 | 5.2 | 858 | 133 | 0 | 2.089 | $0.000153 |
