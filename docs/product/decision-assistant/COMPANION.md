# From comparison engine to decision companion

**Founder mandate (2026-11-30):** "Someone has something on their mind. ifYouMind helps them figure it out." From now on we judge the assistant by one question: did ifYouMind genuinely help this person understand what was on their mind?
**Status:** first increment built and tested locally on PR #148. **Not deployed.** The founder-only function and page still run the earlier version until a founder-only redeploy is authorized.
**Provider/agent:** Anthropic / Claude Code.

## 1. Reassessment
| Question | Finding |
|---|---|
| Is the structured decision frame too restrictive? | **Yes, as the main output.** Every question was squeezed into options × considerations × evidence. "Why should I upgrade?" has no natural frame, so the engine showed whatever number it found, such as a price. The frame remains useful for questions where the person gives figures. |
| Do deterministic conclusion templates block useful explanations? | **Yes.** Stock sentences ("On cost, X is …") can't explain, weigh trade-offs, give a view or say what's uncertain. They are right for arithmetic and wrong for explanation. |
| Can it handle explanatory questions? | **No.** The model was told to use only the person's own words, which blocks invention but also blocks all general knowledge, and with it every useful explanation. |
| What research capability is missing? | **There is none.** The system can't look anything up, so current prices, specifications and plans are unknown to it. The honest interim answer is general knowledge, clearly labelled, plus "worth checking" items. Real research (for example OpenAI's web search tool, with cited sources) is a separate decision because it adds cost and external data. |
| Follow-ups and corrections? | **Previously one-shot**, with button corrections limited to the frame. The person couldn't simply say "actually, I mostly edit video". |
| Evidence-backed narrative without hallucination or exposure? | Narrative is allowed, but **every point carries its source**: the person's words (quoted verbatim, checked), pasted text (quoted, checked, never instructions) or general knowledge (flagged when it changes over time). **No price is ever shown unless the person gave it**, enforced deterministically sentence by sentence. Nothing typed is stored. |
| Reuse of existing infrastructure? | **Fully reused:** the callable, verified sign-in, consent, founder allowlist, quotas and the $1 monthly cap, the least-privilege runtime account, the `ai-assistant` quota database, OpenAI with `store: false`, the injection guard, refusal routing, and the frame validator and arithmetic engine. |

## 2. The increment: answer-first companion (`functions/src/assist/companion.ts`)
**Ask → Understand → Reason → Explain → Explore**, in one bounded model call:
- **understood:** what the person wants to know, including their circumstances.
- **answer:** 1–5 plain-English paragraphs that lead with the direct answer (an explanation when they asked why).
- **points:** benefits, drawbacks, considerations and costs, each with "for you" and a **source label**.
- **recommendation:** a practical verdict when supported, plus what it depends on.
- **to_check:** current facts worth verifying, instead of guessing. **question:** at most one clarifying question, only when it would change the advice. **follow_ups:** natural next questions.
- **frame (optional):** when the person gave figures for a choice, the existing validator and arithmetic engine add **"Your figures"** under the answer.

**Integrity (deterministic, tested):**
- prices the person didn't give are removed sentence by sentence, and the count is disclosed;
- "your words" and "pasted text" quotes must be verbatim;
- general knowledge carries no quote;
- instruction-like text is dropped;
- professional-advice and harmful questions are routed, not answered;
- a reply with nothing usable left asks the person to say more.

**Conversation:**
- follow-ups and corrections are typed naturally;
- the last 4 turns (question plus what was understood) come back from the person's own browser, bounded;
- nothing is stored server-side;
- each follow-up is a model call and counts toward the limit.

**Cost:** one call is at most 2,500 output tokens (including low-effort reasoning). The reservation is 2,500 µ$ per question, so the existing $1 monthly cap allows at most 400 questions a month. Callable timeout 60 s; provider deadline 45 s.

**Page (`/assist`):**
- "What's on your mind?";
- one conversation per page: the answer, "My take", "What matters for you" with source labels, "Your figures" when relevant, "Worth checking before you decide";
- suggested follow-ups and a follow-up box ("Ask a follow-up or correct me").

## 3. What was verified, and what was not
| Check | Result |
|---|---|
| Functions unit tests | **150/150**, including 10 companion tests (strict schema, prices, provenance, routing, supporting comparison, envelope, transport, conversation and quota wiring, four-question generality on simulated replies) |
| Emulator integration | **3/3**: ask, personal circumstances with a computed table, follow-up with history, every question counted, nothing typed stored; six per day then `limit`; access |
| Browser (desktop and mobile, axe) | **6/6**: explanation without a price, source labels, follow-up chip carrying history, personal circumstances with your own figure, plain-language correction, no horizontal scroll from 320 px, allowlist and sign-in |
| **Answer quality with the real model** | **Not yet measured.** Local preview replies for the four examples are hand-written; they prove the experience and the safeguards, not the model. |

## 4. Success criteria: how they will be judged
The four founder questions, all asked on the founder-only page after authorization:
- **A** "Why should I upgrade my MacBook Air M2?"
- **B** "Is SELECT worth adding if I already have FoundersCard Elite?" (with the $595 grandfathered rate)
- **C** "Should I replace my current internet service with Starlink or keep both?"
- **D** a new, unanticipated question.

**Judged by the founder's standard:** would a knowledgeable person's answer have helped more? Specifically:
- intent understood;
- circumstances applied;
- both sides covered;
- honest about what's unknown;
- no invented prices;
- a useful next step.

## 5. Remaining limitations and next steps
1. **Real-model check (needs authorization):** redeploy the founder-only `assistDecision` (same function, identity, allowlist, $1 cap) and the `/assist` page, then ask A–D.
2. **Research (separate decision):** a web-search tool with cited sources for current prices and specifications. This adds per-search cost and sends the query to a search provider, so it needs its own privacy and cost decision.
3. **Evaluation methodology:** replace frame-schema scoring with answer-usefulness reviews (founder-rated plus a rubric), keeping the integrity checks as hard gates.
4. **Not in this increment:** saved conversations, accounts beyond the founder, charts.

## 6. Addendum 2026-11-29: review fixes before founder release review
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5). Code: `7cbbad1f`; `master` merged at `0c9fa946` (its four assistant files equalled `de81cf11`, so the branch versions were kept and nothing was lost). **Not deployed.**

A code review of `8f8c3f02` found, and reproduced, defects that would have damaged good real-model answers. The earlier tests passed because the simulated replies never exercised them.

| Defect | Effect | Fix |
|---|---|---|
| Sentence splitting broke at decimal points | "$12.99 a month…" became "99 a month…" | Split only where punctuation ends a sentence |
| The pasted-text injection check ran on the answer itself | "you must have a clear view of the sky" or "ignore the marketing" discarded the whole answer | Replies drop only unmistakable injection sentences; pasted quotes keep the broad check |
| Amounts matched too loosely | "$16k" passed because of "16 GB"; "USD 999" passed; "M2" allowed "$2" | Handle k/m and currency codes; digits inside names don't count |
| The "understood" headline was unchecked | It could show an invented price | Same checks as the rest |
| The assistant's own question wasn't sent back | A reply such as "mostly coding" or "no" lost its meaning; "No" was rejected | Follow-ups carry `asked` and `told`, never counted as the person's words; 2-character replies accepted |

Also added: an instruction to keep replies under about 600 words, to reduce the risk of truncation at the 2,500-token limit. The effect is not measured.

**Verification:** Functions 152/152; emulator integration 3/3; assistant browser tests 6/6 (desktop and mobile); lint clean on the assistant files. Repo-wide `ng lint` reports 122 errors, none in `src/app/assist`. The full browser suite last ran on `8f8c3f02` (283 passed, per that commit) and was not rerun locally; see the PR's hosted checks.

**Still not measured:** answer usefulness with the real model. Scenarios A to D are **not run**, neither passed nor failed.

**Founder release review, if authorized**
1. Deploy the founder-only `assistDecision` and the `/assist` page together: each side's reply shape is incompatible with the other's old version. Same identity, allowlist, quota database and $1 cap; follow `RELEASE.md`.
2. The page goes out through a Hosting-only branch from `master` carrying `src/app/assist/*` (merging this PR would also bring the backend source to `master`).
3. The limit is 6 questions a day: A, A's follow-up ("I mainly use it for software development, and it has 16 GB"), B, C, D, and one spare.
4. Judge each answer by §4.

**Known limits:** no research; only the last 4 turns are carried; an amount the assistant derives itself (for example a monthly equivalent) is removed, along with its sentence.

## 7. Conversation direction (issue #157), 2026-11-30
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5). Branch `claude/assist-direction-fix`. **Deployed 2026-11-30** (RELEASE.md §12); founder verification pending.

**Founder-observed defect:** with Elite held at a grandfathered $595 a year and SELECT being considered, "What Select price were you quoted?" was sent as the person's own message, and the reply said no price had been given.

**Cause:** the model put its own question among `follow_ups`, and every follow-up was a button that sent its text as the person's message. The prompt described them only as "natural next questions". The proper `question` field was plain text with nowhere to answer. The live reply itself is not stored, so which field held the question is inferred from this behaviour.

**Audit of conversation paths**
| Path | Finding | Change |
|---|---|---|
| Suggested follow-ups | could carry a question aimed at the person | instructions and schema descriptions define both directions; a rule drops any follow-up addressed to the person ("you/your", except requests such as "Can you compare…"), and moves it to the question if none is set |
| Clarifying question | no answer box | "A question for you", its own box, **Send answer** and **I don't know**; labelled "You answered" afterwards |
| Model's view of an answer | indistinguishable from a new question | the request carries `ANSWERING` with the question being replied to |
| Repeat questions | nothing prevented them | a question already asked or answered is not asked again; follow-ups repeating earlier questions are dropped |
| Question in the person's voice put in `question` | the reverse slip | moved to suggestions |
| Long conversations | only the last 4 turns went back, so the first turn and its facts were lost | the first turn, answered turns and the latest are kept, still at most 4 |
| Figures from earlier turns | not usable in "Your figures" | the comparison can quote the person's earlier words; never the assistant's |
| Local preview examples, follow-up box, example chips | already in the person's voice | none |

**Repetition and usefulness** are instructions to the model (do not restate established facts; lead the investigation; never reply only that something wasn't told). Rules cannot enforce them, and **no real-model reply has been checked.**

**Limits:** the direction rule is English wording, so a question aimed at the person without "you" would slip through, and a good suggestion containing "you" may be dropped. Facts can still be lost after several answered questions (4-turn limit). Each answer, including "I don't know", counts as one question against the limits.

**Unchanged:** founder-only access, verified sign-in, consent, quotas, the $1 monthly cap, output limits, accounts and databases. No new service.

**Verification (local):** assistant engine tests 32/32 including the reported dialogue and direction rules; history selection 2/2 (`test/assist-history.test.mjs`, part of the CI fast web tests); foundation suite 159/159; quota emulator 4/4; full browser suite 285 passed, 15 skipped (includes the reported dialogue on desktop and mobile with axe); production build and lint of assistant files pass. The dialogue is reconstructed from issue #157; the model is simulated.

**Release, if authorized:** deploy `assistDecision` (RELEASE.md §11, after this is merged into the PR #148 branch), then the page. The function alone stops the question being offered as a button; the answer box needs the page. Either old/new pairing keeps working, except that the old function rejects a one-character answer.

## 8. Missing capability: external research (not built; needs authorization)
**The companion cannot look anything up.** It has no current prices, benefits, plans or availability, so it asks the person or tells them to check. Founder direction: it should lead the investigation.

**What it would need to do:** decide which facts would change the answer; find them; show each with its source and date; say when a fact could not be found; never present a search result as the person's words.

**What must change first**
- **Cost:** each question reserves $0.0025 against a $1 monthly cap. Search adds per-call and token costs that are **not yet checked**; the reservation, cap and output limits would need re-setting.
- **Privacy and consent:** queries would reach a search provider; the consent text names only OpenAI. Queries should carry product names, not personal circumstances.
- **Integrity:** today any price the person didn't give is removed. Cited prices would need their own checked path.
- **Safety:** web pages are untrusted data, like pasted text.
- **Limits of research itself:** quoted, member-only or grandfathered prices may not be published. Some questions will still need the person.

**Candidate to evaluate first:** the web search tool of the existing OpenAI API (no new vendor, still a new external capability). **Proposed next step:** a short written design with current pricing, for approval, before any code.
