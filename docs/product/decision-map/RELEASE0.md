# Release 0: "Think it through" (isolated preview)

**Status:** built and tested. **Isolated preview deployed** to a Firebase Hosting *preview channel*, which never touches the live site:
- **URL:** https://ifyoumind-473fe--think-release0-4zxh3bu4.web.app/think/
- **Expires:** 2026-12-29.
- **Contents:** the exact live R2 files plus `/think/`.

- **Not** in the production build.
- **Not** deployed to `ifyoumind.com`.
- Public deployment requires separate founder authorization.

**Provider/agent:** Anthropic / Claude Code, 2026-11-29.

**Interaction reference:** the approved Decision Map prototype (version 2).

**Refined 2026-11-29:** see [`RELEASE0_REFINEMENT.md`](RELEASE0_REFINEMENT.md) for the changes, the before-and-after conversations, the three unfamiliar decisions and the current limitations. Where the two documents differ, that one is current.

## What it is
A browser-only conversation for **any** decision. The person:
1. states the question in their own words;
2. names the options;
3. says what matters, as amounts of money, other numbers or judgment calls;
4. gives whatever evidence they have.

ifYouMind applies general methods and keeps four things visibly separate: facts, estimates, disagreements, and the person's own priorities.

It does not interpret free text. Nothing in it is specific to a subject.

## Architecture
| Piece | Location | Notes |
|---|---|---|
| Engine | `src/app/think/think-engine.ts` | Pure TypeScript, with no I/O. It has the general methods listed below. |
| Conversation | `src/app/think/think.component.*` | A standalone Angular component, with no Router, Firebase, auth, analytics or storage. |
| Examples | `src/app/think/think-examples.ts` | Three pre-filled `Decision` objects (storage unit, car, daycare). Every figure is made up. |
| Entry | `src/think-main.ts`, `src/think-index.html`, `tsconfig.think.json` | A meta CSP with `connect-src 'none'`, `noindex,nofollow` and `no-referrer`. |
| Build | `npm run build:think` → `dist/ifyoumind-think/browser` | Six files: the page, two scripts and the font. **Not** part of `npm run build`. |

### General methods (no decision templates)
- **Evidence as an interval:** a value, a range, two disagreeing sources (the interval spans both until the person chooses one), or unknown.
- **Per-criterion comparison** with a direction (lower or higher is better). A result is *decisive* only if the leader wins across every plausible value.
- **Money as one dimension:** money in minus money out, with recurring amounts scaled over a period the person chooses.
- **Break-even** for "pay more upfront, less over time". It's skipped when one-time money *comes in*, because that has no fixed date.
- **Tipping points:** the value of an uncertain money input at which the leading options are equal, holding the other inputs at their midpoints.
- **Honest limits:**
  - "Not enough numbers yet" when nothing can be compared;
  - "This is about what matters to you" when only judgment calls were given;
  - "Can't tell" when values overlap;
  - "This is clearly the right choice" is always answered "Can't tell from these numbers";
  - there is **never** a combined score.

## Test results (source `claude/think-release0`)
| Check | Result |
|---|---|
| Engine unit tests (`test/think-engine.test.mjs`) | **10/10**. Hand-computed: storage, car (tipping point $7,903), daycare (tipping point $1,580; conflict resolution), tutor vs course (an unanticipated decision), heat pump (break-even 60 months), limits, ties and summary. |
| Conversation e2e (`e2e/think.config.mjs`, 1280×900, 390×844 and 320×568) | **15/15**. Covers: a brand-new decision typed from scratch; "whether" plus ranges, conflicts and unknowns; "not sure yet"; examples edited from the map; keyboard-only use, copying the summary, and reload clearing everything. |
| Privacy checked after every e2e test | 0 requests to other origins, 0 non-GET requests, 0 page errors. `localStorage`, `sessionStorage`, cookies and IndexedDB all empty. |
| Accessibility | axe (WCAG 2.0/2.1 A and AA): 0 violations on the welcome screen, mid-conversation and the landing. No horizontal overflow at 320 px. Keyboard-only completion. Focus moves to each new input; the landing heading takes focus. A polite live region announces replies. 44 px targets. |
| Bundle audit | No `firebase`, `googleapis`, `gtag`, `localStorage`, `sessionStorage`, `indexedDB`, `fetch(`, `sendBeacon` or `openai`. The remaining `XMLHttpRequest`/`WebSocket`/`cookie` strings are zone.js patches and Angular's unused cookie helper, and the CSP blocks all connections. |
| Against the deployed preview (`THINK_ORIGIN=<preview> npx playwright test --config e2e/think.config.mjs`) | **15/15**. Hosting adds `x-robots-tag: noindex`, HSTS, `nosniff` and a referrer policy. `/think` and `/think/` both render. Live `ifyoumind.com` is unchanged (R2 `55375f8e`; 35 Functions; enrollment PASS). |
| Production unaffected | `npm run build` on this branch is **byte-identical** to the live R2 archive (`3619bfe3…`). The repo's full unit suite passes 204/204. Discovery isolation passes 3/3. |

**Bugs found and fixed during testing:**
- **Preview paths.** The project-wide `deployUrl: '/'` made the preview load scripts from the site root. The build now uses `/think/` like the `/discover/` island, and is tested at that path.
- **Enter key.** Pressing Enter in a text field moved focus to the next step's first button before the keystroke finished, which silently chose an answer. Submitting now happens on key-up.
- **Number fields.** Focus went to a mode button instead of the number field. Inputs now take focus first.
- **Copy:** "has the lower distance" became "is better on distance". Map labels no longer double up colons.
- **Global CSS.** The word "visible" in the copy made Tailwind add a `.visible` rule to the **global** CSS. It was reworded, and parity with production is now byte-identical.

## Data lifecycle
- **Where data lives:** everything the person types lives only in page memory.
- **Nothing persists:** no storage API is used, no request is made, and nothing is logged.
- **Reload, close or "Start over":** clears everything. E2E verifies that a reload returns to the empty welcome screen.
- **"Copy my summary":** writes plain text to the clipboard only when the person presses it. The summary says "nothing was saved".
- **Analytics:** none. No GA4 and no product events.

## Known limitations
1. **No language understanding.** The person must name options and criteria. Unknown questions get structure, not interpretation. This is by design for Release 0.
2. **Methods are deliberately few.** It doesn't cover:
   - probabilities or queues (the community-garden wait needs a queue method);
   - growth or inflation over time, or discounting;
   - unit conversion;
   - comparisons across more than 4 options or 6 criteria.
3. **Tipping points cover money only,** one input at a time, with the other inputs at their midpoints. They are labelled "about".
4. ~~No renaming or removing options or criteria without "Start over".~~ Fixed in the refinement.
5. **English and U.S. dollars only.**
6. **Not yet tested by a person with a screen reader.** Automated and keyboard checks only.
7. **The component stylesheet is 8.8 kB,** above its 8 kB warning threshold but within the 10 kB error limit.

## Validation study (5–8 participants)
**Superseded by [`docs/product/validation/STUDY_V1.md`](../validation/STUDY_V1.md)**, which covers the homepage and Release 0 together. The plan below is kept for history.
**Goal:** test the definition of success: *"I understand my decision better now, and I know what to do next."*

- **Recruitment:**
  - adults outside the team;
  - none who have used ifYouMind;
  - each brings **one real decision they're facing**, of any kind;
  - aim for variety (money, time, family, work, community);
  - no incentives that depend on the outcome.
- **Consent and privacy:**
  - verbal consent read from a script;
  - no names recorded (use P1–P8);
  - no screen or audio recording unless the participant opts in separately;
  - participants may use placeholder names for options;
  - notes record **what happened, not personal details**: the kind of decision in a few words, never amounts tied to identity;
  - notes are kept in one private document and deleted after 90 days.
- **Session (about 30 minutes, phone or laptop, preview link):**
  1. **Intro (3 min):** "We're testing the product, not you. Think aloud."
  2. **Unprompted start (2 min):** observe whether they understand how to begin. *(Question 1)*
  3. **Their decision (15–20 min):** they work through it with no help unless stuck for more than 60 seconds. Log each hesitation, skip, error and "aha" with a timestamp. *(Questions 2 and 3)*
  4. **Debrief (5 min):** the questions below.
- **Measures (record verbatim; don't rephrase answers more favorably):**

| # | Founder measure | Observation | Debrief question | Counts as yes when… |
|---|---|---|---|---|
| 1 | Understands how to begin | Time to first answer; any confusion | "What did you think you were supposed to do first?" | Starts within 60 s without help |
| 2 | Reaches a useful insight | Any "aha", reconsideration or surprise | "Did you learn anything about your decision? What?" | Names something specific they didn't know or hadn't framed before |
| 3 | Knows known vs uncertain | Uses the map; resolves conflicts | "What's certain here, and what isn't?" | Correctly separates at least one fact from one uncertainty or priority |
| 4 | Enjoyable and approachable | Tone, frustration, pace | "How did that feel? Like a conversation, a form, or something else?" (1–5 plus why) | 4–5, or positive verbatim |
| 5 | Would use again | — | "Would you use this for a different decision? Which?" | Names a concrete other decision |
| ★ | Definition of success | — | Read aloud: "I understand my decision better now, and I know what to do next." Agree or disagree, and why? | Agrees and can state a next step |

- **Analysis:** report counts per measure (for example "4 of 6"), list every verbatim, and list every failure and confusion. Don't average away failures, and don't report percentages for n < 10.
- **Decision rule (proposed):** recommend a public launch only if **at least 5 of 8** meet ★ and no participant was misled by a computed statement. Otherwise iterate on the observed failures and re-test.
- **Observation template:** per participant, record decision kind, device, time to start, steps skipped, conflicts or unknowns entered, the "aha" (verbatim), measures 1–5 and ★, confusions, and the quotes.

## Recommendation for a future public launch
**Not yet.** First run the study. Then, if it meets the decision rule:
1. Fix the top observed issues. Editing and removing options and criteria is already done; see the refinement.
2. Serve under a proper route with **Hosting response headers**, not only a meta CSP. That needs a reviewed `firebase.json` change and the normal Hosting-only release process with a GA4 breakpoint.
3. Decide on analytics: none by default. Any new event needs a separate privacy and measurement review.
4. Link it from one place (for example a "Think through any decision" link under the homepage examples), without changing Wow 4.0.
5. Saved maps remain out of scope until account export and deletion exist.
