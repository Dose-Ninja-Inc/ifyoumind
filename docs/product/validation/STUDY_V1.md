# Validation study v1: consumer-first homepage + Decision Map Release 0

**Status:** ready to run. This supersedes the study section of `docs/product/decision-map/RELEASE0.md`.
**Provider/agent:** Anthropic / Claude Code, 2026-11-29.
**Guiding principle:** *A product for everyone should feel welcoming to everyone, without sacrificing capability or intelligence.*

## 1. The candidate (frozen for the whole study)
| | |
|---|---|
| **Start URL for every session** | https://ifyoumind-473fe--study-v1-38suzusv.web.app/welcome/ |
| Source | `claude/welcome-prototype` @ `da40ba56` (draft PR #142, stacked on #141) |
| Hosting | Firebase preview channel `study-v1`. **The live site is unaffected.** |
| Expires | 2026-12-29 |
| What's in it | The homepage prototype (`/welcome/`), Release 0 (`/think/`), and the live R2 files for every other page (bill check, cities, sample report, pricing, sign-in). |

**Candidate file hashes** (SHA-256, first 16 characters; check before each session block):

| Hash | File |
|---|---|
| `6fe878b136251780` | `welcome/index.html` |
| `502629edff50609b` | `welcome/welcome.js` |
| `7e02e2e8ae83d42d` | `welcome/bill-example.png` |
| `47b5439e646c5b1b` | `think/index.html` |
| `5b43843b443eabbd` | `think/main-UMSUQWEH.js` |
| `15c6f58707b9b191` | `think/polyfills-QXHPFLGO.js` |
| `1c3619a47e4f519c` | `think/styles-2BUCRNXC.css` |

**Rules for the candidate**
- **Don't change it mid-study.** If a blocking bug appears:
  1. Stop sessions.
  2. Fix the bug.
  3. Deploy it to a *new* channel (`study-v2`).
  4. Record which participants saw which version.
- **If the study runs past 2026-12-29,** redeploy the same commit to `study-v1` and confirm the hashes are unchanged.

**Already verified on the candidate URL**
- **Tests:** 75/75 automated journeys (desktop, phone and 320 px small phone; dark and light). They cover:
  - five personas from homepage to result;
  - accessibility scans, keyboard use, and themes matching across the handoff.
- **Privacy:**
  - no requests to other origins and nothing stored;
  - the question never appears in a request.
- **Links:** every homepage link resolves.

## 2. What we're testing
| Area | Question we want answered |
|---|---|
| **First impression** (uncoached, 5 seconds) | Can someone tell what this is for, and what to click, without help? |
| **Comprehension** | Do they understand what ifYouMind did with their decision, including what's certain, what isn't, and what's theirs to judge? |
| **Ease of use** | Can they get from their own question to a useful result without help? |
| **Confidence** | Do they feel surer about their next step afterwards than before? |
| **Usefulness** | Did they learn or frame something they hadn't before? |
| **Enjoyment** | Did it feel welcoming, like a conversation, or like a form or a test? |
| Trust and limits | Do they correctly believe nothing was saved, and that it didn't look anything up or decide for them? |

## 3. Participants (5–8)
- **At least 2 aged 70 or over.** Aim for 3 if 8 sessions run.
- **Aim for variety, not a quota:**
  - someone caring for another person;
  - someone of working age facing a work or money choice;
  - a small business owner or self-employed person;
  - at least one person who describes themselves as "not very techy".
- **Exclude** anyone who has used ifYouMind, and anyone on the team or close to it.
- **Each person brings one real decision** they're facing, of any kind. They may use placeholder names.
- **Their own device, as they normally use it.** Don't change text size, zoom or dark mode. Note what they use.
- **Minimal personal information.** Record only:
  - participant code (P1–P8);
  - age band (18–39 / 40–69 / 70+);
  - device type;
  - self-rated comfort with websites (1–5);
  - the kind of decision, in a few words (for example "housing", "care", "work").

  **No names, contact details or financial amounts tied to identity.**
- **Incentives,** if any, must not depend on what they say or how far they get.

## 4. Consent (read aloud, record "yes" or "no")
> "Thanks for helping. We're testing a website, not you; nothing you do can be wrong. I'll ask you to try it and think aloud. I'll take written notes, but I won't write down your name or any personal details, and I'll use a code instead of your name. We won't record the screen or audio unless you separately agree. You can use made-up names for anything private. You can skip anything or stop at any time. The website doesn't save what you type. Is it OK to continue?"

Optional, asked separately: "May we record the screen, without audio, so the team can see where things were unclear? It will be deleted within 90 days." Record yes or no.

## 5. Session script (about 35 minutes)
### 5.0 Before you start (facilitator)
- **Load the page out of sight.** Open the start URL on the participant's device before handing it over, but keep the screen covered or turned away.
- **Confirm the address** contains `study-v1`.
- **Note the setup:** device, browser, and light or dark mode.

### 5.1 Five-second first impression (uncoached)
1. **Say exactly:**
   > "I'm going to show you a web page for five seconds, then take it away. Just look at it as you normally would."
2. **Show the page for five seconds.** Count silently. Then cover or turn away the screen.
3. **Ask each question in this order. Record the answers word for word. Don't react, nod, correct or hint.**
   1. "What do you think this website helps you do?"
   2. "If you wanted to use it, what would you click or do first?"
   3. "Who do you think it's for?"
   4. "Was anything confusing or off-putting?"
4. **Score it afterwards, not during the session:**
   - **Q1 passes** if they describe thinking through, weighing or comparing a decision or choice.
     - "Bills" alone doesn't pass.
     - "AI" or "a chatbot" doesn't pass.
   - **Q2 passes** if they name the question box or the "Help me think it through" button.
5. **Don't coach.** That means no rephrasing, no "take your best guess", and no second look. If they say "I don't know", record it.

### 5.2 Baseline (1 minute)
- "In a sentence, what's the decision you brought?" Record the *kind* only.
- "Right now, how sure are you about what to do next? 1 is not at all, 5 is very sure."

### 5.3 First steps, unprompted (up to 3 minutes)
- Say: "Please use the website for your decision. Think aloud as you go."
- Record:
  - the time until their first action;
  - what that first action was;
  - any hesitation, and what they said about it.

### 5.4 Their own decision (15–20 minutes)
**Let them work.** Log, with timestamps:
- hesitations, wrong turns and skipped questions;
- use of "I don't know", "A range" or "Two sources disagree";
- use of "Where do things stand so far?";
- corrections (Edit, Change, Reconsider);
- every "aha", surprise or change of mind, word for word.

**When they're stuck,** step up one level at a time, and only after 60 seconds of being stuck. Log every level you use.
1. Silence. Let them work it out.
2. "What are you looking for?"
3. "What would you expect to happen?"
4. Only if they're about to give up: point to the part of the screen. Don't explain it.

**Never say:**
- "Just type…";
- "Click the…";
- "It means…";
- "That's right" or "That's wrong".

Don't explain terms. If they ask what something means, ask "What do you think it means?" and record the answer.

**If they never reach a result,** that's a finding. Record where they stopped and why.

### 5.5 A small correction (2 minutes, only if they reached a result)
- Say: "Suppose one thing you entered was wrong. Show me how you'd fix it."
- Record whether they find Edit or Change without help, and how long it takes.

### 5.6 Debrief (7 minutes; record word for word)
1. **Comprehension:** "In your own words, what did the website tell you about your decision?"
2. **Certainty:** "What's settled here, and what isn't yet?"
3. **Ownership:** "Which parts were up to you to judge?"
4. **Confidence:** "Now, how sure are you about what to do next? 1–5." Then: "What, if anything, changed?"
5. **Usefulness:** "Did you learn anything, or see your decision differently? What?"
6. **Ease:** "Overall, how easy or hard was that? 1 is very hard, 7 is very easy." Then: "Why?"
7. **Enjoyment:** "How did it feel to use: like a conversation, a form, a test, or something else?" Then: "1–5, how much did you enjoy it?"
8. **Trust:** "What do you think happened to what you typed?" (Correct: it stayed on their device and was cleared when they closed the page.) Then: "Did it look anything up or decide for you?"
9. **Reuse:** "Would you use this again for a different decision? Which one?"
10. **Success statement:** read aloud "I understand my decision better now, and I know what to do next." Then ask: "Agree or disagree? Why?"
11. **Comparison** (last, so it can't affect anything above): show today's homepage at https://ifyoumind.com/ and ask "If you'd seen this one first, would you have started differently? Which would you rather begin with, and why?"

## 6. Observation sheet (one per participant)
```
Code:      Age band:      Device / browser / light-dark:      Comfort with websites (1–5):
Decision kind:           Recording consent: yes / no
5-second  Q1 (verbatim):                      Pass / Fail
          Q2 (verbatim):                      Pass / Fail
          Q3 / Q4 (verbatim):
Baseline sureness (1–5):
Time to first action:        First action:
Stuck points (time, where, prompt level used):
Evidence modes used (range / disagree / don't know):    Interim view used: Y/N
Reached a result: Y/N (if no, where and why):
Correction task: found unaided Y/N, seconds:
Debrief 1–3 (verbatim):
Sureness after (1–5) and what changed:
Learned / reframed (verbatim):          Ease (1–7):       Enjoyment (1–5) and feel:
Trust answer correct: Y/N (verbatim):   Reuse (which decision):
Success statement: agree / disagree, why, next step named:
Comparison preference (verbatim):
Misled by any computed statement? Y/N, details:
Other quotes and confusions:
```

## 7. Analysis and decision rule
- **Report counts** ("4 of 6"), all verbatims, and every failure and confusion. **Don't report percentages or averages for n < 10**, and don't drop or soften failures.
- **Report the 70+ participants separately as well as in the totals.**

**Recommend a public launch only if all of these hold:**

| Check | Required |
|---|---|
| Five-second Q1 and Q2 both pass | At least n−1 participants, **and both 70+ participants** |
| Reached a result without prompt level 4 | At least n−1 |
| Success statement agreed, with a next step named | At least 5 of 8 (or n−2 if fewer than 8) |
| Misled by a computed statement | **None** |
| Trust answer correct (nothing saved or sent) | All participants |

**Otherwise:**
1. Fix the observed issues, smallest change first, without adding features.
2. Re-test with at least 3 new participants, including at least one aged 70 or over.

**Stop early** if the first 3 sessions show the same blocking failure. That's enough evidence to fix it first.

## 8. Data handling
- **Where notes live:** one private document outside this repository.
- **What's recorded:** participant codes only. No names, contact details, or amounts tied to identity.
- **Recordings:** only with the separate consent. Store them privately.
- **Deletion:** notes and recordings are deleted 90 days after the last session. Record the deletion date in the handoff.
- **What can be published:** only aggregated counts and anonymized quotes.
- **What the site holds:** nothing typed in the candidate leaves the participant's device. There are no analytics on `/welcome/` or `/think/`.

## 9. Known limitations to watch
- **No language understanding.** People name their own choices and what matters. Watch whether this frustrates people or reassures them.
- **The thread is long,** because questions are kept. On phones, does it feel slow?
- **The pinned question bar** takes about a quarter of a 320×568 screen.
- **Not yet tested with a screen-reader user.** If a participant uses one, run the session and note it. Don't switch it off.
- **Pages that stay as they are today** are reached from the homepage's lower links: bill check, cities, sample report, pricing. They aren't part of the redesign. Note any jarring transitions.
- **In this candidate the wordmark links to `/welcome/`.** At launch it becomes `/`.
