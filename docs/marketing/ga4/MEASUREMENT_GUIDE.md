# ifYouMind GA4 measurement guide (post-release baseline)

**Scope:** read-only use of the events already live. No new tracking, parameters, custom dimensions or GA4 settings changes are proposed here; any of those needs separate review.
**Property:** ifYouMind — Production `565380927` · stream `16394318092` · `G-NRT31062LW`.
**Prepared:** 2026-11-27 by Anthropic / Claude Code.

## 0. Measurement breakpoint: Wow 4.0 B+ homepage (2026-11-27 15:53:58.704 UTC)

Hosting version `68aa040cad8b4294` (release `1795794838704000`) replaced the "Reveal what changed" button with the B+ statement check. Event names and the consent behaviour are unchanged, but **two definitions shift**. Treat this time as a **breakpoint**: annotate it in GA4, and analyse before and after as separate periods. Never join them into one trend.

- **`free_tax_example_viewed` (revised meaning).** It now fires when the visitor **checks a tax statement** (the first of three preset statements), presses the **Property taxes** button, or arrives on a tax deep link. Before, it fired on the "Reveal what changed" click, the tab or deep links. It still means "saw the tax example", but the main trigger is now a choice between three statements, not one generic button. A change in its rate is therefore a design effect, not a like-for-like comparison.
- **`evidence_revealed`** still fires only when "Show the evidence" is opened. Each statement check now shows its cells and calculation inline **without** this event, so its rate may fall. A fall is not a regression signal.
- **`free_electricity_example_viewed`** is unchanged. Cities still send no event.
- Which statement was picked, and which verdict was shown, are **not measured**. Measuring them would need new tracking and separate review.
- The post-fix "before" period (04:20:46 → 15:53:58 UTC on Nov 27, about 11.5 hours) is too short for any before/after claim.
- **No conversion improvement is claimed** without visitor data.

**Exclude** 2026-11-27 15:55:39–15:56:47 UTC: the 21-check production privacy suite (synthetic marker `ga4b9151c6mwz5xvb4`) produced synthetic consented hits.

## 0a. Planned breakpoints: consumer-experience releases (NOT yet deployed)

**Consumer-first launch breakpoint: 2026-11-29T16:59:01Z (Hosting version `313280cfec280f6b`).** The homepage now opens with a question box. Its first action, "Help me think it through", opens browser-only `/think/` and sends **no** event. Wow 4.0 moved below the hero. Homepage example and evidence events will likely fall for layout reasons. Compare periods only on either side of this breakpoint, and don't describe changes as caused by visitors.

These take effect only when the matching Hosting release is deployed. Record the exact release time here when it is.

**Unchanged in both releases:**
- event names and parameters;
- page titles (`analytics-policy.ts`);
- consent behaviour;
- the GA4 tag.

| Release | Package | Effect on analysis |
|---|---|---|
| P0: link and copy fixes (#137), **DEPLOYED 2026-11-29 05:48:00.141 UTC** (version `47d8ca16b48ce72b`). Exclude QA traffic 05:50:11–05:51:19 UTC (marker `ga4b9151c6mx1f6xjw`). | `claude/release-cx-p0-9dcac87e` | **Minor.** The Pricing "$79" jump no longer causes a router navigation to `/`, so a spurious homepage `page_view` per use disappears. Note the time; no definitions change. |
| P1 / R2: entry, navigation and pricing (#138–#140). **DEPLOYED 2026-11-29 06:13:58.324 UTC** (version `55375f8e46505240`). **Breakpoint at that time.** Pre-period: R1, 05:48:00–06:13:58 UTC. Exclude QA traffic 06:19:20–06:20:27 UTC (marker `ga4b9151c6mx1g8f8g`). | `claude/release-cx-p1-c9f34528` | **Breakpoint.** Compare pre and post as separate periods. Details below. |

**What the P1 breakpoint changes:**
- **Sign-up path:** signed-out "Start a Free Brief" now reaches `/register` instead of `/login`. Homepage → registration measures a different path.
- **`evidence_revealed`:** live's footer "Data Sources" link also fired this event. That trigger is removed, so the event fires only from "Show the evidence". A fall is not a regression signal.
- **Navigation:**
  - "Compare cities" leads to the homepage city example, which has no event, as before.
  - "Check a bill" leads to the untracked `/discover/`.
  - In-app header links are now SPA transitions instead of full loads, so `page_view` counts are unchanged and tag loads fall.
- **Pricing:** the free and $79 offers come first. Treat any change in `checkout_started` as a design effect to measure, not a claim.
- **Not measurable without new tracking** (needs separate review): typed versus CSV bill entry.

**When R2 ships:**
1. Record the exact release time here.
2. Exclude the post-deploy privacy-suite window, whose marker is printed by the suite.
3. Annotate GA4 at that time.
4. Read each R2 metric against the R1 period only. The R1 period is short, so treat any comparison as directional until each side has enough sessions.
5. Don't compare against the B+ period: R1 changed the Pricing jump in between.

## 1. Live baseline
| | |
|---|---|
| Live Hosting | version `4315f71caa9b7cd1`, release `1795753246113000`, live since **2026-11-27 04:20:46 UTC** |
| Frozen copy | git tag `hosting-live-4315f71caa9b7cd1` → `release-artifacts/focus-not-obscured-d1e815f7/` (archive `304c82f3…`, 66 files, manifest `d9a9bf13…`) |
| Earlier releases | GA4 on: `d47dcec2` at 2026-11-26 19:56:53 UTC · mobile CTA fix: `e0240db8` at 2026-11-27 03:24:47 UTC |

**The post-fix baseline starts 2026-11-27 04:20:46 UTC**, after both mobile fixes went live. The ~7.5 hours of data before that are too short to serve as a "before" period, so no before/after claim about the two fixes should be made.

**Exclude internal QA traffic.** These windows contain synthetic consented `page_view` hits from release verification. Each run produced 4 hits (`/`, `/pricing`, `/`, `/privacy-policy`):

| Window (UTC) | Synthetic hits |
|---|---|
| 2026-11-26 19:58–20:02 | 10 (three runs) |
| 2026-11-27 03:26 | 4 |
| 2026-11-27 04:22 | 4 |

Earlier Nov 23 QA hits are recorded in `production-release.json`.

## 2. The three events

| Event | Sent when (consent granted) | Not sent | Parameters |
|---|---|---|---|
| `page_view` | Every SPA route view of an allowlisted page. One per view; the automatic first page view is suppressed | Pending or rejected consent; private Discovery (`/discover/`) | `page_location` is canonical with **no query or hash**: `/?example=tax#business` is reported as `https://ifyoumind.com/`. `page_title` is a fixed label, e.g. "Explore examples", "Pricing", "Privacy policy". Allowlisted campaign labels are attached when present |
| `free_tax_example_viewed` | **From 2026-11-27 15:53:58 UTC, see section 0.** Before that: the homepage tax example is shown, by **any** of: (a) the **Reveal what changed** button; (b) the **Property taxes** example tab; (c) **arriving** on `/?example=tax` or `/#business` (for example the menu's example link `/?example=tax#business`), which auto-reveals; (d) granting consent **after** revealing on the same page | More than once per page view (deduplicated per page view; it can fire again after navigating away and back) | none |
| `evidence_revealed` | "Show the evidence" is opened on the homepage | More than once per example per page view | `example` = `tax` \| `electricity` \| `cities` |

**`free_tax_example_viewed` is not a Reveal-button click.** Because of (b) and (c), read it as **"saw the tax example"**. URLs are canonicalized, so GA4 cannot tell how the example was reached.

## 3. Metrics and how to build them (GA4 UI, no configuration changes)

| Metric | Definition |
|---|---|
| **Tax-example engagement rate** (primary) | Users with `free_tax_example_viewed` ÷ users with a homepage `page_view` |
| **Evidence rate** (secondary) | Users with `evidence_revealed` ÷ homepage users |
| Guardrails | Users with `registration_completed` and `checkout_started` ÷ homepage users. These are sparse, so watch for direction only |

**Funnel exploration** (recommended):
1. Go to **Explore → Funnel exploration**.
2. Set the date range to start **2026-11-27** (and exclude the QA windows above when reading).
3. Add the steps:
   - **Step 1, Homepage:** Event name = `page_view` AND Page location exactly matches `https://ifyoumind.com/`. Page title = "Explore examples" works as an equivalent.
   - **Step 2, Saw tax example:** Event name = `free_tax_example_viewed`.
   - **Step 3, Opened evidence:** Event name = `evidence_revealed`.
4. Use a **closed** funnel and leave "Make open funnel" off.
5. Under Breakdown, add **Device category** and, optionally, **Session source / medium**.
6. Read **Active users** per step. Step 2 ÷ Step 1 is the primary rate.

**Notes:**
- `evidence_revealed` can't be split by `example` without registering a custom dimension. That's a GA4 configuration change that needs separate approval. Until then, step 3 counts evidence opened for **any** example.
- Campaign/source attribution comes from allowlisted campaign labels sent with `page_view`. **This hasn't been verified in GA4 reporting.** Before relying on the Session source breakdown, check that an Instagram-tagged visit (`utm_source=instagram`) appears as source `instagram`.

**Free-form exploration** (counts over time): rows = Date; columns = Event name (filter to the three events); value = Active users and Event count.

## 4. Limitations of opt-in analytics
1. **Consent only.** GA4 sees only visitors who choose **Allow analytics**.
   - Visitors who reject, or never choose, are invisible.
   - **The consent rate can't be measured** (first-party telemetry is consent-gated too).
   - All rates describe consenting visitors only, who may behave differently from everyone else.
2. **Late consent.** A visitor who reveals first and allows later is counted, once consent is granted on that page. A visitor who reveals and never consents is not.
3. **Changes to consent behaviour shift the sample.** Banner changes (like #132) change *who* is measured. Compare periods only when the banner is unchanged.
4. **Withdrawal timing** ([issue #135](https://github.com/alwat83/ifyoumind/issues/135)). Up to about 5s of activity recorded before a withdrawal may still be delivered. This has no material effect on counts, but affects disclosure.
5. **Undercounting** from ad blockers, private browsing and cookie clearing. Without signals, cross-device users count separately.
6. **Small numbers.** Low counts fluctuate. Report counts alongside rates.
7. **No Reveal-button-specific signal** (see section 2). Adding one would be new tracking and needs separate review.

## 5. Sample size and decision rules
Consenting homepage users needed **per period** (80% power, α 0.05, two-sided):

| Baseline → change to detect | Users per period |
|---|---|
| 30% → 40% | ~350 |
| 20% → 25% | ~1,100 |
| 30% → 35% | ~1,370 |

- Collect the post-fix baseline in **whole weeks**, with the campaign mix unchanged.
- Don't start the PR #133 copy test until the baseline reaches the size its observed rate requires.
- If that doesn't happen within about six weeks, treat results as directional and keep collecting.
- Never declare a win from an underpowered comparison, and never from a single week.

**PR #133 (copy) stays unreleased** until the baseline is adequate. Then release only the copy, so one variable changes, and compare equal-length periods.

## 6. Maintenance items tracked separately (not measurement blockers)
- Issue #135: withdrawal wording.
- CI: 14 stale `visual-journeys` baselines and a flaky `session.spec` duplicate-link selector.
- Physical iOS Safari check of keyboard-focus scrolling (#134 was verified in Chromium).
