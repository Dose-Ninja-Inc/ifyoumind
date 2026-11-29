# Release 0: experience refinement

**Status:** committed on `claude/think-release0` (`10dacf63`, draft PR #141). Isolated preview updated at https://ifyoumind-473fe--think-release0-4zxh3bu4.web.app/think/ (expires 2026-12-29). **Not merged; not in production.** Live `ifyoumind.com` is unchanged (R2 `55375f8e46505240`).

**Provider/agent:** Anthropic / Claude Code, 2026-11-29.

**Brief:** the founder's "Release 0 Experience Refinement". The goal was to make every interaction matter more, not to make the product say more. There is still no AI, persistence, analytics, new API or production change.

## Before and after
Both transcripts below were captured with the same scripted inputs (`scratchpad/tools/pw/transcript.js`):
- **before:** from the earlier preview;
- **after:** from the refined build.

### A. Gym membership or rowing machine: excerpt from entering the figures
**Before.** The questions vanished once answered, so the thread was a log of bare answers.
```
YOU: That’s everything
IFYOUMIND: Now the numbers. Rough is fine, and you can skip anything you don’t know.
YOU: $45
YOU: $0
IFYOUMIND: On “Monthly fee”, Buy a rowing machine comes out ahead (Renew the gym $45, Buy a rowing machine $0).
…
YOU: Buy a rowing machine
YOU: Just the summary, please
IFYOUMIND: Here’s where you’ve landed.
```
**After.** Each question stays in the thread. Follow-ups are short. There's one labelled thinking prompt, and no filler steps.
```
YOU: That’s everything
IFYOUMIND: SOMETHING TO THINK ABOUT  Before the figures: if they came out even, would “Motivation” settle it for you?
IFYOUMIND: “Monthly fee” for Renew the gym: what’s your figure (per month)?
YOU: $45
IFYOUMIND: And for Buy a rowing machine?
YOU: $0
IFYOUMIND: On “Monthly fee”, Buy a rowing machine comes out ahead (Renew the gym $45, Buy a rowing machine $0).
…
IFYOUMIND: “Motivation” is yours to judge. Which option fits it better?
YOU: Buy a rowing machine
[LANDING] It’s a trade-off: Renew the gym on the money, Buy a rowing machine on travel time.
SOMETHING TO THINK ABOUT  Your judgment calls point to Buy a rowing machine, while your figures favor another option on the money. Which side would you rather give up?
```

### B. Interpersonal: bring up money a brother owes, or let it go (judgment calls only)
**Before.** The same acknowledgment was repeated for each judgment call. The landing only restated the person's answers, padded with empty figure sections.
```
IFYOUMIND: Got it. “Keeping things easy between us” goes in your “only you can weigh” list, kept apart from the numbers.
IFYOUMIND: Got it. “Not feeling resentful” goes in your “only you can weigh” list, kept apart from the numbers.
…
[LANDING] This decision is about what matters to you. Here are your priorities, side by side.
  What the evidence shows: Nothing settled by the numbers yet. · Still uncertain: Nothing major.
```
**After.** The note about judgment calls appears once. The landing drops the empty figure sections and names the tension using only the person's own words.
```
[LANDING] This decision is about what matters to you. Here are your priorities, side by side.
SOMETHING TO THINK ABOUT  “Keeping things easy between us” points to Let it go; “Not feeling resentful” points to Bring it up. If you could protect only one of those, which would it be?
```

### C. A correction, which was impossible before without starting over
**Before.** Options and what matters were fixed once entered. "Start over" was the only way to fix a typo or add an option.

**After** (daycare example):
1. Open the map, choose **Edit**, and rename "Little Oaks" to "Little Oaks Center". Every figure is kept and the answer updates.
2. Add "A nanny share". The conversation asks only for what's missing: "“Monthly fee” for A nanny share: what’s your figure (per month)?". It then re-asks the judgment call, because it compared only two options.
3. Remove the nanny share. The answer returns exactly to what it was.
4. Remove "Monthly fee" and add "Outdoor space". The new criterion is defined and its figures are asked for, and the answer becomes "It’s a trade-off: Little Oaks Center on distance from home, Brightside on outdoor space."

## Source-level changes
| Priority | Change | Where |
|---|---|---|
| **Natural conversation** | The thread records each question with its answer (`answer()`). | `think.component.ts` |
| | Removed the "Thanks…", "Got it…" (now once only), "Now the numbers…" and "Here’s where you’ve landed" messages, and the what-if step. | `think.component.ts` |
| | Guidance notes appear only the first time. | `why()` |
| | "And for X?" is used only straight after a question about the same criterion (`prevAskedCid`). | `prompt()` |
| | "Anything else that matters, besides “A” and “B”?" names what's already listed. | `prompt()` |
| **Earlier usefulness** | Four labelled "Something to think about" prompts, built only from the structure the person gave: keeping things as they are, before the figures, disagreeing sources, and the first unknown. Each appears at most once. | `whether()`, `toEvidence()`, `submitEvidence()` |
| | `reflection()`: one landing prompt that mirrors the person's own judgment calls. It never names a winner. | `think-engine.ts` |
| | "Where do things stand so far?" shows the interim landing; "Keep going" returns to the same question, or the next open one if a correction made it moot. | `peek()`, `keepGoing()`, `stillOpen()` |
| **Avoiding premature conclusions** | When any criterion can't be compared yet, the headline says so ("… comes out ahead on monthly fee. “Upfront cost” and “Travel time” can’t be compared yet."). Before, it said "on everything you could put a number on". | `analyze()` |
| **Easy corrections** | Pure engine helpers: `renameOption`, `renameCriterion`, `addOption` (clears now-incomplete judgments), `removeOption` (drops only that option's figures and any judgment favoring it), `removeCriterion`. | `think-engine.ts` |
| | The map's **Edit** controls for options and for what matters. `nextNeeded()` derives the next question from what's still open, so a correction never needs a restart. A chosen source can be **reconsidered**. | `think.component.*` |
| | Safety: no structural edits while a criterion is being defined. At least 2 options and 1 criterion must remain. | `think.component.*` |
| **Precise evidence language** | Tags: "Your figure", "Your range", "Your pick" ("you chose Installer A over Installer B"), "Sources differ", "To find out" (the person said they don't know), "Not entered". | `known`, `gaps` |
| | Tags are neutral rather than green, so nothing looks verified. | `think.component.scss` |
| | "As you entered them. ifYouMind hasn’t checked any of them." | map |
| | Wording changed from "evidence" to "your figures". Verdicts now read "Supported by your figures". | template |
| | The summary says the figures "ifYouMind did not check". | `summaryText()` |
| | Release 0 has **no "verified" category**, because it verifies nothing. | — |
| | Criterion names are no longer forced to lower case (`lc()` keeps "What I’d own" rather than producing "what i’d own"). | `think-engine.ts` |
| **User-controlled depth** | The interim view (above), plus "Copy what I have so far". | template |
| **Honest scope** | A "What this can’t do yet" disclosure on the welcome screen and where people choose how to start: claims, group priorities, probabilities, look-ups and free-text understanding. | template |
| **Removed** | The what-if step, four filler messages, and the figure sections and statement checker on decisions that have no figures. | — |

## Three unfamiliar decisions
| Decision | Support | What it does | What it can't do |
|---|---|---|---|
| **Interpersonal, qualitative:** "Should I bring up the money my brother owes me, or let it go?" | **Partly meaningful** | Separates the person's priorities, records which option each favors, and names the tension between them ("If you could protect only one…"). It makes no claim. | Weighing feelings, predicting how the other person reacts, or any advice. |
| **Collective, stakeholders:** "Should our neighborhood association spend its budget on playground repairs or a community garden?" | **Partly** | Compares measurable things: cost (2,000 vs 1,600–2,400 overlaps, so it says so) and households who'd use it (40 vs 15–25, decisive). | Represent several people. Each group's view is only the person's own judgment ("What parents want"). It can't combine priorities, vote or show disagreement between people. The disclosure says so. |
| **Checking a claim:** "Is it true that switching to LED bulbs saves more than $100 a year?" | **Not supported** | If set up as two options, it compares only the figures the person typed ($40 vs $90–$180 a year). | Saying whether a claim is true, or checking any figure. The tests assert that no output uses the words true, false, claim or verified. The disclosure says "Tell you whether a claim is true." |

Each of the three is covered by an engine unit test. The interpersonal decision also has a browser test.

**Decision:** no new analytical systems were added for groups or claims. Both need new structures (multiple participants; claims with evidence and provenance), and that is a separate, authorized phase if the study shows demand.

## Test results (`10dacf63`)
| Check | Result |
|---|---|
| Engine unit tests | **16/16** (10 original, updated for wording; plus capitals, corrections, reflection, and the three unfamiliar decisions). |
| Browser tests at 1280×900, 390×844 and 320×568 | **21/21 locally, and 21/21 against the deployed preview**. New tests: corrections without restarting, and the unfamiliar decision with up-front limits. Existing tests were extended with question history, thinking prompts, the interim view and returning from it, "Reconsider" a chosen source, and labels for unverified figures. |
| Accessibility | axe WCAG 2.0/2.1 A and AA: 0 violations, including the interim view and map edit mode. No horizontal overflow at 320 px. Keyboard-only journey passes. Rename fields commit on Tab. All buttons are at least 44 px. |
| Privacy (checked after every browser test) | 0 requests to other origins, 0 writes, 0 page errors. `localStorage`, `sessionStorage`, cookies and IndexedDB all empty. Bundle contains no `firebase`, `googleapis`, `gtag`, storage APIs, `fetch(`, `sendBeacon`, `openai` or `anthropic`. |
| Repo unit suite | **210/210**. |
| Discovery isolation | **48/48**. |
| Style preflight | Passes. The component stylesheet is trimmed to 8,158 bytes, under the repo limit of 8,160. |
| Production parity | `npm run build` on this branch is **byte-identical** to the live R2 archive `3619bfe3…`. |

**Production parity note:** one clean build differed from R2, only inside the inlined `@font-face` CSS.
- **Cause:** Angular downloads Google Fonts CSS at build time, and Google returned a one-off alternate response.
- **Control:** a build of the R2 source commit made the same day matched the archive.
- **Re-check:** a rebuild of this branch matched the archive.
- **Implication for release checks:** an HTML-only difference confined to `@font-face` is environmental, and a rebuild settles it.

## Remaining limitations
1. **No language understanding.** The person names options and what matters. Prompts are built from structure, never from meaning.
2. **Judgment calls are recorded, not weighed.** The reflection mirrors them; it never resolves them.
3. **Changing a criterion's kind** (for example, from money to a judgment call) means removing it and adding it again.
4. **Adding an option clears all judgment calls** so they're asked again. That's safe, but it costs a few taps.
5. **No support for:** groups, claims, probabilities or queues, growth or inflation, unit conversion, or more than 4 options or 6 criteria.
6. **Tipping points** cover money only, one input at a time, with the other inputs at their midpoints.
7. **English and U.S. dollars only.**
8. **Not yet tested by a person using a screen reader.**
9. **The thread is longer, because questions are kept.** That is deliberate, but the study should check whether long decisions feel slow on phones.
10. **The component stylesheet is 2 bytes under the repo's limit.** Any further styling needs an equal trim.

## Unchanged
The validation study plan, the decision rule and the launch recommendation in `RELEASE0.md` still apply. The study is the next step.
