# Context-aware visuals for the decision companion: proposal and proof of concept

> **Codex continuation, November30:** [Implementation/release review](IMPLEMENTATION_20261130.md) supersedes the draft-only state below for the integrated development branch. Preserves #157 and fixes TS test loading; keeps unstructured caveats visible rather than folding them. Original Claude measurements and receipts remain historical, not current claims. No merge/deployment.
**Direction (founder, 2026-11-30):** replace unnecessary reading with meaningful visual communication. *Understand more, read less.*
**Priority:** the founder's real-model smoke test of the **current release** comes first; this branch does not change it.
**Status:** proof of concept built and tested locally on `claude/assist-visuals-poc`. **Not deployed or merged.**
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5).

## 1. Decision: deterministic rules in the page
The answer already carries structured data (points, intent, and a comparison built only from the person's figures). The page decides what to draw from that data (`src/app/assist/visuals.ts`).
- No new model call, prompt or schema change, backend change, network request, dependency or running cost.
- Nothing can be drawn that isn't already on screen, so nothing can be invented.
- Drawn in the same pass as the answer, so it can't delay it.

Rejected for now: asking the model to choose or describe visuals (a schema change before the real model has been evaluated, and a new route for invented values); a chart library (more weight than a few bars need); AI image generation (cost, and pictures of products that may be wrong).

## 2. Phase 1: how an answer is laid out
Order: what I understood (small) → **My take** → cost picture, if any → **What could change this** → **cards** → full explanation and other checks on a tap → disclaimer.

| Part | Rule |
|---|---|
| **My take** | the reply's recommendation, largest text on the answer |
| **Explanation** | folded when there is a recommendation and at least two cards. `explain` ("why") keeps its first paragraph in view. Otherwise shown in full |
| **What could change this** | the recommendation's own `depends_on`, drawn as a simple path. No weights or ranking |
| **Cards** | one per point: icon and word for its kind, title, short "for you" (up to 90 characters), source label. Detail, longer "for you" and the quote open on a tap or Enter. Order: upside, downside, cost, consider |
| **Two columns** | upside against downside, wide screens only, only for `recommend` and `explain`, where those words have one meaning |
| **Other things to check** | folded; an item that only restates a "what could change this" line (same meaningful words, give or take one) is not repeated |
| **Cost bars** | at least two real options with a stated cost on the same footing; weekly and monthly become yearly with the original shown |
| **Never charted** | one-off mixed with recurring; hourly or per use; an implied "$0 without it" (issue #153); a single value; all zeros |
| **Table** | only when at least two options have figures and the bars can't show them all |
| **One figure** | a sentence |
| **Calculator's conclusion lines** | always shown: they carry differences, what would be lost, and what can't be worked out |
| **Not an ordinary answer** (referral, limit) | shown whole, nothing folded or drawn |

Nothing in a reply is removed except an exact-meaning repeat in the check list. No scores, confidence, weights or counts.
The Phase 0 "at a glance" two-box summary was **removed**: it repeated the points. Cards replace both.

**Measured** on one hand-written sample reply, collapsed, against the first proof of concept (not against the live page): visible words in the answer **459 → 227**; phone height of the answer **2,868 → 1,878 px**. One sample; real replies will differ.

**Accessibility:** native disclosure elements (keyboard and screen reader); icons are hidden from screen readers and each kind is also named in words; every value is text; axe passes closed and fully opened; no sideways scrolling from 320 px.
**Size:** assistant page script 32.19 kB (9.08 kB transferred), up from about 23 kB. No new dependency or network request.

## 3. Product imagery: not built
No source found that is free, licensed for this use, covers current products and needs no new integration.

| Source | Findings | Assessment |
|---|---|---|
| Wikimedia Commons | Mostly free licences, each with its own attribution duty; hotlinking possible but not recommended; User-Agent rules and rate limits ([reuse](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), [access policy](https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy)) | The only plausible free option. Coverage of new products is likely patchy (not measured). A wrong match is a real risk. |
| Manufacturer images (e.g. Apple) | Use of photos is handled by permission request ([rights](https://www.apple.com/legal/contact/rights-permissions.html)). The newsroom's own image terms were not found. | Don't use without written terms. |
| Retail or image-search APIs | Not assessed in detail; generally tied to affiliate or paid terms | Needs a business decision |
| Stock photos | Generic | Decorative: fails the founder's test |
| AI generation | Per-image cost; may depict products wrongly | No |

This is a first look, not legal advice.

**If imagery is approved later**, the smallest safe shape:
1. The answer is shown first; the image is fetched afterwards, separately, and its absence changes nothing.
2. **Privacy:** only a product name goes out, from our server, never the person's question or context; name the source in the consent text. A browser hotlink would expose the person's IP address to the source, so don't hotlink.
3. **Provenance:** show an image only with author, licence, source link and a match the person can judge; alt text from the product name.
4. **Cost and limits:** cache by product name, cap size, set a timeout.
5. Needs separate approval: it is a new external integration.

## 4. Verification (local, 2026-11-30)
| Check | Result |
|---|---|
| Rule tests: `node --test test/assist-visuals.test.mjs` (Node 22.18+; not wired into `npm test` or CI) | 8/8 |
| Full browser suite (`npm run build:local`, then `npm run test:e2e`) | 285 passed, 15 skipped |
| Production build, lint of assistant files | pass |
| Functions | untouched |
| Not run | hosted CI (this PR targets a feature branch), screen reader by hand, real devices, **any real-model reply** |

Layout tests use hand-written replies (`e2e/support/assist-sample-reply.mjs` and the local simulated examples). They show the layout works, **not** that real replies suit it or that it helps.

## 5. Risks and next steps
- **Main risk:** folding the explanation could hide a caveat that exists only in the prose. The recommendation, "what could change this" and cards must carry the message on their own; only real replies can show whether they do.
- "General knowledge · check" is shorter than before; the page disclaimer still says to check current details.
- Cards cannot say which option a point favours. Comparisons such as "replace or keep both" would need a small schema addition.
- Many answers will have no cost chart, by design.

Next:
1. **Finish the real-model smoke test of the current release.** For each answer, note: does the recommendation alone make sense, and is anything essential only in the long text?
2. Decide on releasing this page change on its own (Hosting only; the function and allowance are unaffected).
3. Later, if wanted: the schema addition above; separately, imagery.
