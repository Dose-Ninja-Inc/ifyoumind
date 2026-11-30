# Context-aware visuals for the decision companion: proposal and proof of concept
**Direction (founder, 2026-11-30):** visuals that make an answer easier to understand, never decoration.
**Status:** proof of concept built and tested locally on `claude/assist-visuals-poc`. **Not deployed or merged.**
**Provider/agent:** Anthropic / Claude Code (Sonnet 5.5).

## 1. Decision: deterministic rules in the page
The answer already carries structured data (points, intent, and a comparison built only from the person's figures). The page decides what to draw from that data (`src/app/assist/visuals.ts`).
- No new model call, prompt or schema change, backend change, network request, dependency or running cost.
- Nothing can be drawn that isn't already on screen, so nothing can be invented.
- Drawn in the same pass as the answer, so it can't delay it.

Rejected for now: asking the model to choose or describe visuals (a schema change before the real model has been evaluated, and a new route for invented values); a chart library (more weight than a few bars need); AI image generation (cost, and pictures of products that may be wrong).

## 2. What the proof of concept does
| Visual | Appears when | Otherwise |
|---|---|---|
| **Cost bars** | at least two real options have a stated cost on the same footing. Weekly and monthly figures become yearly, with the original shown. | text, or the table |
| **Never charted** | one-off mixed with recurring; hourly or per use; an implied "$0 without it" (issue #153); a single value; all zeros | |
| **Table** | at least two options have figures and the bars can't show them all (gaps, features, non-cost measures) | no table when the bars say it all |
| **One figure** | only one option has figures: a sentence | previously a one-column table |
| **For and against** | the question is "should I" or "why" (`recommend`, `explain`), there are at least 5 points, both sides exist and total at least 3 | the point list alone |

Comparisons of several options get no for/against picture: a point doesn't say **which** option it favours.

**Accessibility:** plain HTML; every value is text; bars are hidden from screen readers; sides are labelled in words, not only colour; forced-colours support; checked with axe and for sideways scrolling from 320 px. One colour for one measure, no legend; no hover layer, since every value is printed.
**Size:** the assistant page's script is 29.14 kB (8.10 kB transferred), up from about 23 kB.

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

## 4. Verification
| Check | Result |
|---|---|
| Rule tests: `node --test test/assist-visuals.test.mjs` (Node 22.18+; not wired into `npm test` or CI) | 6/6 |
| Assistant browser tests, desktop and mobile, with axe (`npm run build:local` first) | 8/8 |
| Production build, lint of assistant files | pass |
| Functions | untouched |
| Not run | full browser suite, hosted CI, **any real-model reply** |

The visual test uses a hand-written reply. It shows the layout works, **not** that the real model produces data that triggers these visuals, or that they help.

## 5. Limitations and next steps
- A chart needs the person to have given at least two comparable figures, so many answers will stay text. That is intended; how often it happens is unknown.
- "At least 5 points" is a judgement to test with the founder.
- The chart sits under the points, in the existing "Your figures" place.

Next:
1. Finish the real-model smoke test of the current release first.
2. Founder reviews the screenshots; then release the page change on its own (Hosting only).
3. Later, if wanted: a small schema addition naming which option each point favours, which would allow an honest diagram for "replace or keep both".
4. Separately decide on imagery.
