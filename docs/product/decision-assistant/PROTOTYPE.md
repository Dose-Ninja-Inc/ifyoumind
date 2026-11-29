# Decision assistant: feasibility review and prototype

**Status:** prototype on branch `claude/decision-assistant-prototype`.
- **Not exported from `functions/src/index.ts`**, so no endpoint is deployed.
- Not merged, no production change, no live AI calls.

**Provider/agent:** Anthropic / Claude Code, 2026-11-29.

**Demo page (private):** https://claude.ai/artifact/3FxHGUytW82PNv2LnmqWhu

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
