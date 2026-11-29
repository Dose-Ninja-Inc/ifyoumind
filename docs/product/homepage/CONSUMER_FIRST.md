# Consumer-first homepage: review and prototype

**Founder decisions (2026-11-29):** GO on this direction.
- Sign in is the only header action.
- Light and dark themes for Release 0.
- Run the study before any launch.

The study candidate and plan: [`docs/product/validation/STUDY_V1.md`](../validation/STUDY_V1.md).

**Status:** prototype only.
- **Branch:** `claude/welcome-prototype`, stacked on `claude/think-release0` (#141).
- **Preview:** https://ifyoumind-473fe--think-release0-4zxh3bu4.web.app/welcome/ (expires 2026-12-29).
- **Not deployed to production. No production page was changed.**

**Provider/agent:** Anthropic / Claude Code, 2026-11-29.

**Brief:** the founder's "Accessibility of Understanding: Consumer-First Experience".

**Comparison page (private):** https://claude.ai/artifact/9sXUCD1LVFAqD4pqfDmi31

**Guiding test:** *Could someone unfamiliar with ifYouMind understand what it does and know what to click within five seconds, without another person explaining it?*

## 1. Review of the current first impression (production, R2 `55375f8e`)
The reviewer's perspective was a 70–85-year-old first-time visitor who is comfortable browsing but unfamiliar with AI, reports and data terms.

| Issue | What's on screen | Why it matters |
|---|---|---|
| The promise is narrower than the product | "See what changed in your bills, and the numbers behind it." / "Understand your bills. Compare U.S. cities." | The visitor learns it's a bill tool. The word "decision" appears nowhere on the first screen. |
| No single obvious action | 12–13 clickable things above the fold, plus 4 in the consent banner: 5 nav links, 3 statement buttons, 3 example tabs, and more. | The most prominent thing to do is interact with someone else's made-up tax bill. |
| Jargon | "statement", "illustrative", "source cells", "Free Brief", "Decision Report", "sourced market analysis", "Census evidence" | Each term needs explaining, which costs seconds and confidence. |
| Small text | 13–20 pieces of first-screen text under 16 px. The smallest is 11 px, in uppercase with wide letter-spacing. Nav links are 13 px. | Hard to read for many older adults, especially on phones. |
| Competing banner | The consent banner covers the bottom of the first phone screen. | **Required and unchanged.** It's the reason the primary action must sit high on the page. |
| Contrast | Muted text is about 10:1 on the page background, well above WCAG AA. | **Not a problem.** The issue is size and density, not color. |

**Release 0, reviewed through the same eyes**
- The flow is plain.
- The text was small: 10–13 px tags and labels.
- Three phrases were jargon:
  - "recurring amounts";
  - "another kind of number";
  - "Your map", which suggests geography.

## 2. The prototype
- **First screen:**
  - heading: "Think through a decision, one step at a time.";
  - introduction (one sentence);
  - **one question box and one button**: "What are you trying to decide?" and "Help me think it through";
  - the promise: "Free. No account needed. Nothing you type is saved or sent anywhere.";
  - a link: "See a worked example first".
- **Optional guidance:** a closed "New to this? Here's what to expect" panel. It explains what to type, that you can skip and change things, and what ifYouMind won't do: decide for you, look things up, give advice, or understand sentences. There's no onboarding tour.
- **How it works:** three steps.
- **Starter questions:** "Should we stay in our house or move somewhere smaller?", a home care service, a job offer, hiring. Each opens Release 0 with the question filled in, followed by "Or anything else."
- **"Already have a bill or a city in mind?"** The Wow 4.0 property-tax example (linked to the interactive version), Check a bill, Compare U.S. cities (free city brief and sample report), and Pricing.
- **Footer:** every production footer link.
- **Legibility:** body text is 18–19 px and nothing on the first screen is under 18 px. Targets are 48–64 px. The input and button are 60 px tall. There's a light scheme when the device asks for one, a 3 px high-visibility focus ring, and no motion.
- **Honest handoff:**
  - The question is passed to Release 0 in the URL *fragment* (`/think/#q=…`), which browsers never send to a server.
  - Release 0 reads it once and clears it from the address bar.
  - Release 0's first reply says it doesn't interpret what you type and asks simple questions instead.
- **Isolation:**
  - Static HTML in `prototypes/welcome/`, outside `src/`, so neither Tailwind nor the production build sees it.
  - Meta CSP `connect-src 'none'`, `noindex`, no analytics.
  - `npm run build` is still **byte-identical** to the live R2 archive.

### Release 0 changes made alongside
- Every text size is 2 px larger (10→12 … 16→18). The stylesheet stays the same number of bytes, so the style preflight still passes.
- "Your map" became "Your decision so far".
- "Yes, another kind of number" became "Yes, another number (like minutes or miles)".
- "Recurring amounts" became "Monthly and yearly costs".
- The welcome text is simpler.

## 3. Before and after (first screen; consent banner counted separately)
| | Production 1280 | Production 390 | Prototype 1280 | Prototype 390 |
|---|---|---|---|---|
| Clickable things | 12 (+4 consent) | 13 (+4 consent) | **6** | **6** |
| Words | 128 | 104 | **67** | **83** |
| Smallest text | 11 px | 11 px | **18 px** | **18 px** |
| Pieces of text under 16 px | 13 | 20 | **0** | **0** |
| Buttons | 6 | 6 | **1** | **1** |

The 6 clickable things on the prototype's first screen are: the wordmark, Sign in, the question box, the button, the example link and the help panel. The production first screen also includes the consent banner; the prototype has no analytics, so it has none. **A real implementation keeps the existing consent banner unchanged.**

## 4. The five scenarios (automated, end to end, from the prototype homepage)
Each scenario is a browser test (`e2e/think-specs/welcome.spec.mjs`), run at 1280, 390 and 320 px with axe and privacy checks.

| Person | Their path | What Release 0 honestly concludes |
|---|---|---|
| A 78-year-old weighing downsizing | Taps the starter "Should we stay in our house or move somewhere smaller?". Enters monthly costs, a sale price with two disagreeing estimates, and "being near the grandchildren". | "On the money, Move somewhere smaller comes out ahead." Then: "Your judgment calls point to Stay in our house, while your figures favor another option on the money. Which side would you rather give up?" |
| A caregiver comparing two services | Types the question. Enters a monthly cost with conflicting brochure and phone prices, an unknown, and "how they treated my parent". | "It comes down to “Monthly cost” for Helping Hands." It also says which price to check and what's missing. It doesn't pick. |
| A 30-year-old with two job offers | Types the question. Enters salary, commute and "room to grow". | "It’s a trade-off: Bluebird Labs on the money, Northwind on commute." |
| A small business owner deciding whether to hire | Taps the starter, chooses "Whether to do something", and uses "Where do things stand so far?" partway through. | It names the figure that decides it: hiring pays off if extra sales are above about $1,800 a month. |
| An unanticipated question ("adopt a retired greyhound now or wait until spring?") | Types it, and knows no figures. | "Not enough numbers to compare yet. Here’s what would make it possible." No invented answer. |

**Limitation:** these are scripted journeys, not people. They prove the homepage promise matches what Release 0 actually does. They don't prove that someone aged 78 *understands* the page in five seconds. Only the study can show that (§6).

## 5. Wow 4.0: where it belongs
- **Recommendation:** keep the Wow 4.0 component exactly as it is, but move it from the hero to the "Already have a bill or a city in mind?" section. It's the best demonstration of checking a claim against numbers, but as the first thing a visitor sees it defines ifYouMind as a bill tool, and it asks newcomers to reason about someone else's made-up bill before they know what the site is for.
- **Trade-off:**
  - Wow 4.0's interactions are measured in GA4. Moving it below the fold will lower them.
  - Any production change needs a GA4 breakpoint annotation, so before/after figures aren't read as the same thing.
  - Wording must not claim the move caused any change in visits or behavior.

## 6. Recommendation and dependencies
1. **Don't change the production homepage yet.** The new promise ("think through a decision") is only honest once Release 0 is public. Release 0's public launch is itself waiting on the 5–8 participant study.
2. **Add a five-second test to that study:**
   - include at least 2 participants aged 70 or over;
   - show each homepage for 5 seconds, then ask "What does this site help you do?" and "What would you click first?";
   - show both versions, alternating which comes first;
   - record answers word for word;
   - **pass** when at least 4 of 5 consecutive participants give a correct answer to both questions for the new version.
3. **If both pass, launch together, Hosting-only:**
   - Release 0 at `/think` with proper response headers;
   - the new hero, with Wow 4.0 moved into the bill section;
   - follow the usual process: GA4 breakpoint, rollback plan, existing consent unchanged, no new events without review.
4. **Open founder decision: header navigation.** The prototype shows only "Sign in" in the header, and keeps every other path lower on the page and in the footer. Option: keep "Pricing" and "Sign in" in the header on desktop.
5. **Follow-up:** Release 0 is dark-only, while the prototype follows the device's light or dark setting. A light scheme for Release 0 would keep that transition consistent.

## 7. Tests (`09d7d21c`)
- **Prototype:** 7 tests × 3 viewports = 21/21, locally and against the preview. They cover:
  - exactly one button on the first screen;
  - nothing under 16 px and no target under 44 px;
  - no jargon in the opening;
  - help that is closed by default;
  - the empty-question message;
  - the example path;
  - five personas end to end.
- **Privacy, checked after every test:**
  - no requests to other origins;
  - **the question never appears in any request URL**;
  - storage empty.
- **Release 0:** 21/21; engine 16/16.
- **Links:** every link on the prototype resolves (200) on the preview.
- **Production:**
  - `npm run build` is byte-identical to the live R2 archive;
  - live is unchanged (`55375f8e`, 35 Functions, enrollment PASS).
