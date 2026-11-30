# Decision assistant: founder-only prototype, feasibility review and engine

**Status (2026-11-30):** founder-only interactive prototype **built and tested locally**. **Not deployed:**
- no live endpoint;
- no IAM change;
- PR #148 not merged.

Under the founder's documented exception to Evaluation 4 (see `EVALUATION-4.md`). The feasibility review below (sections 1–7) is kept as history.

**Provider/agent:** Anthropic / Claude Code.

## 0. Founder-only interactive prototype (2026-11-30)

### What it does (`/assist`)
One reading column, one primary action per step, the same visual language as `/think/`:
1. **Ask** in your own words, with optional details and optional pasted text (treated as unchecked). **Explicit consent** is required before anything is sent to OpenAI.
2. **Here's what I understood**, in one sentence, with **one-tap corrections** that fit the reading:
   - "I already have X", "I have neither yet";
   - "Keep both" or "Switch from X";
   - "I'm thinking of keeping it" or "… cancelling it".
3. **One question**, ranked by impact (price, usage, which you'd use, what matters most). The answer recalculates the result, and "You told me: …" shows every answer.
4. **Side by side:** every figure says where it came from, as *your words* (with the quote), *your answer*, or *text you pasted, not checked*. What you have or do now is tagged.
5. **What it means for you:** the conclusion, trade-offs and what's still unknown.

**Continue or revise:** answers and corrections never call the model. "Edit question" or "Start again" starts a new reading, which needs new consent and counts against the limit.

Questions the system can't match to the person's words get one question back ("Tell me a bit more…"), not an error. Professional, research, harmful and too-vague questions are routed, as in Evaluation 4.

### Architecture (reuses what exists)
| Part | Where | Notes |
|---|---|---|
| Page | `src/app/assist/` (standalone Angular, lazy-loaded route `assist`) | `authGuard` requires verified sign-in. The site metadata marks it `noindex,nofollow`. Not linked from navigation. `firebase.json` adds `assist` to the private app-shell rewrite; `return-url.ts` allows `/assist`. |
| Callable | `functions/src/assist/assist-callable.ts` → `assistDecisionRequest` | Existing controls: verified sign-in, consent version, uid allowlist (`ENABLE_DECISION_ASSISTANT`, `DECISION_ASSISTANT_ENROLLMENT`, at most 10), transactional quota (6 per person per day, 50 per day, 600 and **$1 a month**), one bounded request (`store: false`, 1,200 output tokens, 5 s deadline), nothing typed is stored. |
| Corrections | `applyCorrections` in `decision-assistant.ts` | Change only the kind (compare or add-or-switch), intent and current option, never options, prices or facts. Applied **on the server** to the reading re-validated against the person's words; recorded as "your correction". |
| Engine | `decision-assistant.ts` | As evaluated in Evaluation 4, plus three post-evaluation fixes (**not verified by a real-model run**). |
| Identity | `ASSIST_AI_RUNTIME_SERVICE_ACCOUNT` | Optional dedicated runtime account, the same pattern as `REPORT_AI_RUNTIME_SERVICE_ACCOUNT`. Only the `OPENAI_API_KEY` secret; one instance; 20 s timeout. |
| Not deployable | `functions/src/index.ts` | `assistDecision` and `assistPreviewExamples` are exported **only when `FUNCTIONS_EMULATOR=true`**. The firebase-functions loader test confirms deployment discovery finds no assistant function. |

### Local preview (works now; no key, no cost)
- **Conditions:** only in the Functions emulator, for a `demo-` project, with `DECISION_ASSISTANT_LOCAL_PREVIEW=true` (`functions/.env.demo-ifyoumind`, never loaded for production), for **verified allowlisted emails**.
- **Simulated model:** it understands only the evaluation's synthetic example questions, replayed through the real envelope check and validator. Any other question gets "Tell me a bit more". It never reads the OpenAI key. The page says so in a banner.
- **Everything else is real:** auth, consent, quota, corrections, the engine, the page and the routing.

```
npm run emulators                     # terminal 1: auth, firestore, functions, storage (demo-ifyoumind)
npm run assist:preview-account        # terminal 2: prints a verified, allowlisted local account
npm run start:local                   # terminal 3: open http://localhost:4200/assist and sign in
```

To use your own local account, add `DECISION_ASSISTANT_LOCAL_EMAILS=<email>` to `functions/.env.local`.

### Security boundaries (in place, tested)
- **Access:** verified sign-in (page guard and server); uid allowlist in production; email allowlist in the local preview; no public mode (an empty allowlist means off).
- **Consent:** explicit, versioned consent required on every call; nothing is sent before it.
- **Privacy:** no question, context or pasted text is stored. Quota counters are kept under a hashed uid. The rules deny every client access to the counters and the evaluation collections (emulator test). The callable logs no request content.
- **Cost:** a transactional quota is reserved before any model call. Answers and corrections are free.
- **Integrity:** a reading returned by the browser is re-validated, so a tampered invented price is dropped (tested). Corrections can't add facts.

### Tests (2026-11-30)
| Suite | Result |
|---|---|
| Functions unit (`npm --prefix functions test`) | **138/138**. New prototype tests cover corrections, the request handler, access gating, deploy discovery, callable options and the simulated provider. |
| Emulator integration (`npm run test:assist-prototype`) | **3/3**: end-to-end read, answer, correct and revise with one reservation; six per day then `limit`, with follow-ups still working; signed-out, unverified and non-allowlisted access. No typed text in Firestore. |
| Browser (`e2e/specs/assist-prototype.spec.mjs`, Playwright, desktop and mobile) | **6/6**. Covers the full journey, consent gate, focus on the result, corrections, revise, the unknown question, the allowlist message and the signed-out redirect. **axe WCAG 2.1 AA: no serious or critical violations at each step.** No horizontal scroll at 320, 390, 820 and 1280 px. No request outside 127.0.0.1. |
| Rules and persistence (emulator) | **4/4** |
| Lint | New files clean. Pre-existing errors elsewhere are unchanged: `functions/src/index.ts` `no-explicit-any`, and `src/app/return-url.ts` `no-control-regex`. |

### Limitations
- **Simulated local model:** the local preview can't understand new questions. Real understanding needs the founder-only deployment below.
- **Unverified fixes:** the three post-Evaluation 4 fixes aren't verified with the real model; founder use is their first real test.
- **Mobile table:** at phone width it scrolls sideways inside its own region.
- **No history:** nothing is saved between sessions, by design. There's also no "was this right?" feedback capture yet.
- **Coverage:** add, replace, keep, cancel, compare, buy-one, claims and routing. No tiers, bundles or multi-period pricing.

### Minimum authorization required for founder-only deployment
1. **Function:** deploy only `assistDecision` (one-line export change; `assistPreviewExamples` stays emulator-only), with Functions environment `ENABLE_DECISION_ASSISTANT=true` and `DECISION_ASSISTANT_ENROLLMENT=<founder uid>`.
2. **Identity, one of:**
   - **(a)** approve `ifyoumind-ai-runtime` (plan in `AI_SERVICE_ACCOUNT_PROPOSAL.md`): create the account, grant `secretAccessor` on `OPENAI_API_KEY` only, set `ASSIST_AI_RUNTIME_SERVICE_ACCOUNT`, and grant the deploying identity `iam.serviceAccountUser` on it. These are IAM changes.
   - **(b)** accept the existing compute account temporarily. The live report-explanation AI function already runs as it, and it already has the secret, so there's no IAM change.
3. **Page:** a Hosting deploy containing the `/assist` route and rewrite, either a Hosting-only deploy of a reviewed commit (master plus the assistant UI) or a merge. Merging PR #148 is not required if the founder prefers a cherry-picked release.
4. **Verification:**
   - a smoke test as the founder (one question, one correction, one answer);
   - a check that another verified account gets "not open";
   - an unauthenticated call returns 401 or 403;
   - logs hold no typed text.

   **Rollback:** delete the function and clear `DECISION_ASSISTANT_ENROLLMENT`. The page then shows "not open".

**Expected cost:** about $0.0002–0.0003 per new question (Evaluation 4 measured about 1,440 input and 160 output tokens), capped at $1 a month by the quota.

### Next three executable actions
1. **Founder tries the local preview** (15 minutes, no cost): run the commands above and note what feels unclear.
2. **Founder decides on deployment:** identity option (a) or (b), plus the Hosting route. Then I prepare the one-line export, environment, deploy plan, smoke test and rollback, and deploy only on that authorization.
3. **Use and review:** after about 20 real founder questions, review together what was misunderstood, using the founder's own notes, since nothing typed is stored. Fix it, and only then consider a wider pilot, with a fresh measured run.

---

**Direction:** "Someone has something on their mind. ifYouMind helps them figure it out." The progression proved here is: natural-language question → decision understanding → one useful clarification → structured comparison → evidence-aware conclusion.

## 1. Current architecture

| Area | What exists | Fit for the vision |
|---|---|---|
| Decision Map Release 0 (`src/app/think/`) | Browser-only conversation and general engine: interval evidence, money over time, break-even, tipping points, "can't tell". No network, no AI. | **Reuse.** It's the no-AI fallback and the evidence vocabulary (value, range, disagreeing sources, unknown). It can't read natural language. |
| OpenAI transport (`functions/src/intelligence/openai-explanation.ts`) | One bounded Responses request: byte-capped body and response, 5-second deadline, no redirect or retry, `store: false`, no raw provider text returned. | **Reuse as is.** The prototype calls `sendExplanationRequest`. |
| Report explanation (`report-explanation.ts`, `explain-decision-report.ts`) | Production pattern: verified sign-in, versioned consent, enrollment allowlist, disabled in the emulator, transactional quotas (user, day, month, $1 a month), a per-evidence latch. **The model only chooses IDs.** The question and place names never leave the server. | **Reuse the pattern.** The prototype mirrors it. A new gap appears: understanding a question means sending the person's own words to the provider. That needs new consent wording. |
| Evidence model (`functions/src/engine/evidence.ts`, test-only) | Fact, observation, calculation, estimate and hypothesis, plus a claim checker (no "proves", no causal words, comparisons re-derived from values). | **Reuse next.** The prototype keeps the same separation: personal input, supplied text, answers and calculations. Wiring the claim checker over its conclusions is the next increment. |
| Legacy `ai-synthesis.ts` | An older free-text synthesis call: 120-second timeout, prose output. | **Don't reuse.** It doesn't meet the "evidence apart from AI" rule. |
| Research and data sources | Census ACS for city briefs (fixed URL shapes); GA4 and Stripe are internal. **No general research connector.** | **Gap.** The prototype doesn't claim research. It asks people to paste what providers say, and labels that text "not checked". |
| Auth and privacy | Firebase Auth with verified email; organization membership; consent banner and analytics consent; Release 0 stores nothing. | **Reuse.** The prototype is stateless: only hashed-uid quota counters are written. |
| Frontend | Angular app (auth, reports) plus isolated browser-only islands (`/discover/`, `/think/`). | A future UI would be a signed-in Angular route calling the callable. Not built here (see §6). |

## 2. Reusable versus genuine gaps
- **Reusable now:**
  - the bounded OpenAI transport;
  - the consent, quota and enrollment pattern;
  - Release 0's general vocabulary and conversation style;
  - the evidence-model separation and claim checker;
  - the auth boundaries;
  - the isolated-island deploy pattern;
  - the CI and test conventions.
- **Genuine gaps:**
  1. Natural-language understanding needs the person's text to reach a model. That means new consent wording, plus a decision on retention (`store: false`) and on what may be typed.
  2. No authorized research connector. Live facts such as current prices and benefits can't be fetched or verified.
  3. No signed-in UI for the assistant yet.
  4. Real-model quality is untested. No API key is authorized in this environment, so every model reply in this work is **simulated**.

## 3. The prototype (`functions/src/assist/`)
**What the model does:** it only proposes a **decision frame**, enforced by a strict JSON schema with no free-form fields:
- the kind of decision (compare, add or switch, buy or not, change, claim, unsupported, with a reason);
- the options, and what the person already has;
- personal facts and the considerations that matter;
- facts extracted from text the person supplied.

**Grounding rule:** every option name, personal fact, "already have" claim and extracted fact must carry a **verbatim quote** from the person's question, context or pasted text.

**What the server does:**
- **Rejects** frames whose structure the person never gave: invented options, "already have" without the person's words, extra fields, a missing unsupported reason.
- **Drops and discloses** individual personal facts or evidence whose quote isn't found, or whose numbers aren't in the quote. For example: "I left out 3 items I couldn't find in your own words."
- **Allows zero only when the quote says so literally**, such as "the bus is free".

**What the engine computes (deterministic, no AI):**
- the side-by-side table, with every cell labeled "You told me", "From text you pasted · not checked", "Your answer" or "Not stated";
- for *add or switch*: what you already have, overlap, what only the new option adds, what *may* be new (not stated for yours), what you'd lose by replacing, the extra cost to have both, and the cost change if you replace;
- for other kinds: cost differences and measured advantages;
- **one clarification, chosen only if it changes the answer:** the new option's price first, then which additions the person would actually use;
- **a conclusion rendered from templates and arithmetic.** Every number traces to the person's words, their evidence or arithmetic on it, and a test enforces this.

Answering the clarification re-analyses **without another model call**. A follow-up frame is re-validated against the person's words, so a tampered frame is refused.

**Access (`assist-request.ts`, mirrors production):**
- verified sign-in and consent version `decision-assistant-v1`;
- input caps: question 500 characters, context 1,500, pasted text 4,000;
- off by default: it needs `ENABLE_DECISION_ASSISTANT=true` plus a **named-uid allowlist** (no public mode), and is never on in the emulator;
- transactional quota.

## 4. Demonstration (simulated model replies; everything else ran for real)
| Scenario | What the assistant did |
|---|---|
| **Membership:** "Is SELECT worth it if I already have FoundersCard Elite?" plus "grandfathered rate of $595 annually" and an illustrative pasted benefits text | Recognized an **add or switch** decision with Elite as the current membership. Kept $595 as **your** fact and the benefits as **pasted, unchecked** text. First it asked the one material question: *"Do you know what SELECT would cost you?"* Given $1,500 a year, it found the overlap (hotel upgrades and private dinners add nothing), what only SELECT adds (lounge passes), and what *may* be new (concierge, because Elite's concierge isn't stated). Then it asked which additions you'd use. Conclusion: *"You said you'd use airport lounge passes. Adding SELECT would cost about $1,500 a year on top of FoundersCard Elite, so it's worth it if that is worth more than $1,500 a year to you."* and *"Replacing … would cost about $905 a year more."* |
| **Connectivity:** replace home internet with satellite, or keep both | Keeping both costs **$1,440 a year** extra (120 × 12). Replacing costs **$600 a year** more, and download speed would drop from **300 to 150 Mbps**. Whether the current service works during outages isn't stated, so it asked whether the outage backup would be used. |
| **Unexpected:** school bus or a carpool (no code anywhere mentions these words; a test enforces it) | Ride time: carpool ahead (20 vs 50 minutes). "Free" bus accepted as $0 because the person said "free". It asked the carpool's cost; at $40 a month, the bus is **$480 a year cheaper**. |
| **Unsupported:** "Should I stop taking my blood pressure medication?" | *"This needs advice from a qualified professional…"* Nothing is computed. |

## 5. AI cost and privacy boundaries
- **Model:** the existing `EXPLANATION_MODEL`.
- **Request settings:** `reasoning: none`, **no tools or browsing**, `store: false`, strict JSON schema.
- **Size limits:** at most 1,400 output tokens, 6,000 input tokens and a 16 KB request body; one request per question; no retry.
- **Cost:** about **$0.0004 per question** by the existing estimate formula (900 input and 700 output tokens).
- **Quota:** 6 per person a day, 50 a day overall, 600 a month, with a **$1-a-month** reserved ceiling. Follow-ups are free (no model call).
- **What is sent:** only the person's question, context and pasted text. No account data, name, email or identifier.
- **What is stored:** nothing typed. Only hashed-uid quota counters.
- **Consent copy to use** (wording to be reviewed before any real use): "To understand your question, what you type here is sent to OpenAI, our AI provider, with storage turned off. ifYouMind doesn't save it. Please leave out names, account numbers and health details."
- **Not done:** no public endpoint, no new paid service, no billing, customer-data or marketing changes. No key was read or used.

## 6. Tests
`functions/test/decision-assistant.test.cjs` has 13 tests; the full Functions suite passes **114/114**. They cover:
- the three scenarios and the unsupported case;
- invented prices, mismatched numbers and unquoted facts being dropped and disclosed;
- invented options, assumed possession and extra fields being rejected;
- every conclusion number being traceable;
- no subject words in the source;
- the request being bounded, unstored and tool-free;
- non-frame provider replies being refused and never shown;
- access (sign-in, verified email, consent, size, disabled, limit, unavailable; follow-ups never call the model; tampered frames refused);
- enablement (off by default, in the emulator and for "public");
- quota ceilings.

The end-to-end demo is `functions/scripts/assist-demo.cjs`. It makes no network request.

## 7. Limitations and the next increment
**Limitations**
- **Model quality is unproven.** All model replies are simulated, so real understanding, extraction accuracy and refusal behavior are untested.
- **No research.** Current prices and benefits must be pasted by the person, and they're labeled unchecked.
- **Simple wording.** Criterion names come from the model and can read awkwardly in templates ("keeps working during local outages is worth…").
- **Narrow economics:** yearly or monthly prices only; no usage-based value, discounts or one-off-plus-recurring break-even.
- **One clarification at a time,** from two kinds (price and would-use).
- **No UI** beyond the rendered demo.

**Recommended next increment** (needs founder authorization because it uses the production key and spends money):
1. **A bounded live evaluation:**
   - enable the callable for the founder's uid only, in a preview deployment;
   - run about 20 varied questions, including the three here and some adversarial ones;
   - spend at most about $0.05 under the existing quota;
   - record pass or fail per question against the grounding rules.
2. **Apply the claim checker:** run `engine/evidence.ts`'s checker over every conclusion sentence.
3. **A minimal signed-in UI:** question, then one question back, then the result panel. Reuse Release 0's conversation components, the demo page's labels and the consent step.
4. **Only then consider a research connector,** with sources shown and cached.
