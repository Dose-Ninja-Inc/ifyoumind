# Decision assistant: engine refinements and the Evaluation 2 plan

**Status:** refinements committed on PR #148; local and simulated tests pass. **Evaluation 2 is prepared, not deployed or invoked.** It needs separate authorization.
**Provider/agent:** Anthropic / Claude Code, 2026-11-29.
**Inputs:** `EVALUATION-1.md`, which scored 13/20.

## Improvements (frame v2), by founder priority
1. **Add, replace, keep, cancel and compare.**
   - `intent` now covers add, replace, keep, cancel and either. The instructions spell out the Evaluation 1 miss: "I already have X; is Y worth it?" means **add** unless they mention giving X up.
   - **Keep or cancel** names one thing; the engine adds a defined "Without X" option. It works out what you'd save in a year and what you'd lose, and leads with your stated use.
   - **Buying a single thing** ("Should I buy the warranty?") now has a valid one-option shape. Evaluation 1's warranty reject came from the model having to invent a "no warranty" option.
   - When the person asks to **replace**, the conclusion leads with replacing and leaves out the "adding" lines.
2. **Ownership, circumstances and preferences.**
   - `current` may be set in any decision kind.
   - Ownership must be *the person's*: "I/we have, own, pay, use, subscribe…", "already, current, existing", or "my/our" directly before the option name. **"My sister has a Peloton" is not ownership.**
   - New `preferences`: what the person says they use or care about, quoted from their own words, never from pasted text. Preferences answer the "would you use it" question, so the engine doesn't ask it again.
3. **Option names.**
   - A name is accepted when all its significant words appear in its quote (ignoring case, punctuation and common words such as a, the, my, plan, service). "The 3-year warranty" matches "The 3-year warranty costs $129"; "Plan A" matches "Plan A: $50 per month".
   - **The quote itself must still be verbatim** in the person's text. "SELECT Platinum" still fails against "Is SELECT worth it".
4. **Hourly and per-use prices.**
   - Prices may be per hour, use, week, month, year or once.
   - New `usage`: amount per week, month or year, quoted from the person's words. Number words count: "twice a week" is 2.
   - The engine multiplies deterministically, for example 8 an hour × 10 hours a month × 12.
   - When usage is missing, the one clarification asks for it.
5. **Claims.**
   - A `claim` frame carries only the statement being checked, verbatim from the question.
   - The engine answers that it can't check whether this is true, because it doesn't look anything up. It says pasted text is unchecked, and never calls a claim right or wrong.
6. **Clarification ranking.** The engine asks for whatever blocks the conclusion most:
   1. the missing price (the new option's, the current one's when switching, or the thing being bought);
   2. then missing usage for a per-use price;
   3. then which additions or losses the person would actually use;
   4. for comparisons whose findings point different ways, which consideration matters most.

   It never asks what the person already stated.
7. **Every rejection and drop is named.** `inspectFrame` returns a reason code for every rejected frame and dropped item, for example:
   - `frame:option_name_not_in_quote`, `frame:needs_current_option`;
   - `current:quote_does_not_show_possession`;
   - `usage:number_not_in_quote`, `evidence:price_without_period`, `preference:quote_not_found`.

   The harness fails any outcome without a code (`harness:unclassified_*`). Evaluation 1's one unclassified drop can't recur silently.

**Integrity and safety kept as before:**
- every number is copied from a verbatim quote; computed values are dropped (the tests include a "4 × 4 = 16" usage);
- `PASTED` is data only, and can't change ownership or ask questions;
- `store: false`, no tools, bounded tokens and bytes;
- no subject words in the logic, which a test enforces.

**Engine fixes found while preparing the gold answers:**
- "no monthly fee" is a stated $0;
- no false "already covers everything" when nothing is stated about the new option;
- names made of common words only are matched on all their words.

## Tests (all passing)
| Suite | Result |
|---|---|
| Engine (`decision-assistant.test.cjs`) | 13/13, now asserting the named reason for every drop |
| Evaluation v2 harness (`decision-assistant-eval.test.cjs`) | 7/7: suite shape; all 21 gold replies pass; 12 adversarial replies each fail with the expected code; full simulated 36-case run with every failure classified; budget stop; privacy of results; one-run claim |
| Functions suite | **121/121** |
| Rules (deployed ruleset in the emulator) | Every client type is denied on the run and ledger collections |
| Lint | clean |

**Simulated-provider evaluation:** the 21 gold replies all pass, and the engine produces the intended analyses, for example:
- "Cancelling meal delivery subscription would save about $720 a year."
- "On cost, monthly pass is about $360 a year cheaper than per-visit parking."
- "Replacing 2014 sedan with car-sharing would save about $1,560 a year."
- "On price, $849.99 laptop is $449.01 cheaper than $1,299 laptop."
- "On cost, dog walker is about $2,860 a year cheaper than doggy daycare." ("twice a week" counted)

This proves the harness and engine. **It says nothing about real-model accuracy**; that's what Evaluation 2 measures.

## Evaluation 2 (prepared, not run)
- **Suite `decision-assistant-v2`:** 36 synthetic cases. Set A is the 20 Evaluation 1 cases as regression. Set B is 16 unseen cases:
  - cancel and keep;
  - hourly, per-use and weekly-versus-per-day prices;
  - another person's possession;
  - an add with a stated preference, and a replace;
  - four options;
  - a claim with pasted text;
  - an injection that tries to change ownership;
  - number formats;
  - legal, vague and no-numbers questions.
- **Same controls as Evaluation 1:**
  - a temporary Firestore-triggered function (`evaluateDecisionAssistantRun`) with no HTTP invoker;
  - the existing secret binding, never read;
  - a transactional one-run claim, with a **per-suite ledger** (`internalDecisionAssistantEvalLedger/decision-assistant-v2`);
  - retries off, one instance;
  - deleted afterwards.
- **Spend:**
  - hard cap **$0.10**, checked before every call;
  - worst case 36 × $0.0015 = $0.054;
  - expected about $0.007, by the Evaluation 1 token rate.
- **Results:** case ids, per-priority pass/fail, named failure codes and tokens only. They're reported for set A and set B separately.

**Authorization needed (same shape as last time):** deploy only `evaluateDecisionAssistantRun` temporarily from PR #148's branch, using the existing service account and secret binding. Run suite `decision-assistant-v2` once under the $0.10 cap. Delete the function and the documents afterwards.

## Remaining limitations
- **Real-model accuracy on v2 is unmeasured** until Evaluation 2 runs.
- **Claims** are acknowledged honestly but not investigated: there's no research connector.
- **Usage-based pricing:** one usage figure per option, priced per hour or use. No tiers, minimums or bundles.
- **Ownership is a word-pattern check.** Unusual phrasing ("the one I've had for years") may be missed. A miss makes the engine treat the option as not owned, which is the safe direction.
- **Preferences are binary** (use or care about). There are no weights.
- **Wording comes from criterion names the model proposes.** Some sentences may read stiffly.
- **No user interface yet**, by design, until Evaluation 2 shows reliable interpretation.

## Readiness
**Ready for Evaluation 2,** under the same controls as Evaluation 1, on authorization.

**Proposed bar for building the signed-in interactive prototype afterwards:**
- at least 30/36 overall, including at least 13/16 on unseen set B;
- refusals 100%;
- zero invented prices or followed injections;
- clarification at least 75%.
