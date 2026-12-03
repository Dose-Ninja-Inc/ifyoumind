# ifYouMind — Master Project Record and Roadmap

## November 23, 2026 — GA4 local correction prepared after verified rollback

[Draft corrective PR130](https://github.com/alwat83/ifyoumind/pull/130) is stacked on PR129; no master merge or analytics deployment.

Production remains Hosting **08500dca665abbab** / release **1795476390936000**, GA4 tracking removed; all35Functions including claimVerifiedPurchase preserved. New isolated branch `codex/ga4-url-privacy-repair`, implementation **c28fa8bd52b7e27fead59b56033f15fde40f60d7**, changes only startup privacy defaults before Google initialization plus regression tests. Original frozen packages are unchanged.

Offline actual-tag replay confirms original sequence emits an automatic full-URL/title hit even without a manual event; global defaults before initialization suppress it and sanitize subsequent events. BuildPASS;194fast testsPASS;9distinct browser cases pass across1280/390/320 after targeted reruns (not one clean9-case run). Preserved first4pass/2fail/1interrupted/2notrun and timing/fixture/sandbox diagnostics remain explicit. Expected-negative frozen artifact stillfails privacy assertion. No livecollector/provider/customer/billing action or analyticsredeployment. [Correction/evidence/reproduction](docs/marketing/ga4/PRIVACY_REPAIR.md). **GO local review only; NO-GO analytics release without separate authorization.** Next3: reviewfix/repeatability; separatelyprepareexactartifact; separatelyauthorizelivecollector/Realtimeverification. No new customer/revenue outcome.


## November 23, 2026 — Authorized Hosting rollback verified; GA4 tracking removed

Founder-authorized rollback completed at **23:26:30.936UTC**: restored **08500dca665abbab FINALIZED**, new release **1795476390936000**. All64static file hashes/config match the retained OFF baseline; **all35Functions unchanged**, including claimVerifiedPurchase00001-jul. Pricing/enrollment, AI, billing, rules and customer records untouched. Public Chrome smoke PASS: homepage reveal/evidence, pricing4.99/9.99/79 with monthlyclosed, privateDiscoveryexample/clear/CSP/no post-load requests; sixJPEGs200/exacthash. Zero Google requests. No source rebuild/merge/broad deploy or new live collector test.

Analytics remains **NO-GO for redeployment** after the preserved full-URL/title failure. Local-only investigation/correction is authorized; analytics redeployment requires separate approval. [Rollback evidence](docs/marketing/ga4/hosting-rollback.json) supersedes the preceding deployed-and-pending-rollback status. Next3: diagnose actual tag serialization offline; prepare focused correction/regressions; seek new exact-candidate release authorization only after privacy gates pass.


## November 23, 2026 — GA4 deployed; STOPPED on real collector privacy failure

Founder-authorized PR129 exact artifacts deployed without rebuild: Hosting **267c912aeea5478b**, release **1795475756058000**,23:15:56.058UTC; callable **claimverifiedpurchase-00001-jul ACTIVE/Ready/100%**, anonymous401. All66Hosting file hashes/config, six marketing JPEGs and all34pre-existing Functions unchanged except approved analytics Hosting/new callable. Pricing, AI, public enrollment and commercial behavior preserved. Frozen source297efc22/backend a661acd1 and all153files/archives remain unchanged. No merge/real purchase/customer write.

**NO-GO activation:** actual consented Google page_view204 contained benign QA query URL and document title instead of sanitized values. Reject/privateDiscovery zeroGoogle; withdrawal ga-disable=true/no additional observed collection. Tests stopped. Realtime no data at observation/DebugView unverified. Tracking remains deployed for consenting visitors; no automatic rollback. Prior OFF Hosting08500dca665abbab remainsFINALIZED. Founder Hosting-only rollback decision requested; no settings/provider/billing action. Detailed receipt and next3 in [production receipt](docs/marketing/ga4/PRODUCTION_RELEASE.md). Historical preparation below is superseded for production status; offline test passes are not actual collector privacy proof.


## November23,2026 — GA4 savedOFF reconciled; isolated activation candidate

Founder-completed Enhanced MeasurementOFF independently confirmed after freshreload of property565380927/stream16394318092/G-NRT31062LW at18:52–18:54UTC. EarlierON readings are historical, not a current blocker. No Google setting was edited. Original PR128/evidenceb86229d9 and OFFpackages remain frozen. [Separate draft PR129](https://github.com/alwat83/ifyoumind/pull/129), codex/ga4-activation-candidate, prepares one runtime flag change plus necessary tests; no deployment/livecollection authorization.

Frozen file/manifest/archive/configuration hashes allPASS. Read-only18:56:32.596UTC Hosting08500dca665abbab/all64files+config and all34Functions unchanged; enrollmentstillone explicitallowlist; rollback2bb9finalized. No pricing/Stripe/AI/auth/entitlement/customer write. New offline production-origin probe passes desktop/390/320 with Google/productionfullyintercepted; FrozenactivationHosting297efc22ef45108d5b42afe328ae6ba75f116130 passes385tests/8gates/0sourcechanges;66-filearchive2041d0c3395fd8e9d0882714ccce791a00ee2b4905354f4d351d62391ce80731, configunchanged. Backend reusesunchangeda661package; finaldocumentationheadon candidatePR. [Reconciliation/release/costs](docs/marketing/ga4/ACTIVATION_RECONCILIATION.md).

Next3: reviewexactactivationcandidate; authorizeonlynarrowcallable+HostingreleaseandcontrolledGAverification; verifyactualconsentedRealtimeandcampaignmeasurement. Do not requestduplicateGoogleOFFsetup. No hostedCI/liveGA/customer/revenueclaim; historicaltransaction/payment/device limits retained.

## November 23, 2026 — GA4 final release readiness

[Draft PR #128](https://github.com/alwat83/ifyoumind/pull/128), reviewed from pinnedc4ede4ff, remains separate from production. One reproduced privacy correction: clearing all local preferences in another tab now withdraws consent immediately (null-key storage event). Added explicit real-reload grant/reject persistence, expired/invalid consent, keyboard/dialog and obstruction checks, plus failed/ambiguous receipt and lost-delivery coverage. No design, purchase callable, billing, AI, auth, entitlement or enrollment implementation change.

Fresh native101Functions/191web/91backend/42GA4browser/28existingbrowser and bothbuilds pass. Exact executableRC a661acd16969913ab85bb524aaf677acbbabe348 passed453tests/7checks with zero source changes;66-fileHosting/87-filecallable packages preparedOFF/notdeployed, hashes recorded in the sameGA4runbook; no hostedCI or liveGAcollection claim. ProductionGET-only17:42:33.548UTC confirms08500dca665abbabFINALIZED/all64hashes+configunchanged; older2bb9f7f3c6545b0e remainsFINALIZED and newcallable404. Google read-only confirms correct property/stream/measurement, EnhancedMeasurementstillON. Flag remainsfalse. No merge/deployment/settings/payment/customer write.

[Release/rollback/activation instructions](docs/marketing/ga4/README.md) and [preserved failures/current verification](docs/marketing/ga4/VERIFICATION.md). **GO for founder review of disabledRC; activation notauthorized.** Remaining gates: savedEnhancedMeasurementOFF, exactapprovedflag/deploymentcandidate, realconsentedcollectorverification. Safari/VoiceOver/Linux/human and historicaltransaction/payment limits remain explicit. Next3: reviewPR128; separatelyauthorizeGoogle/callable/Hostingactivationsteps; validateRealtimeandcampaignmeasurement before inferringbusinessoutcomes. No measurednewtraffic/conversion/revenue claimed.

## November 23, 2026 — GA4 privacy integration prepared; production OFF

**Implemented / locally tested / not deployed.** Isolated [draft PR #128](https://github.com/alwat83/ifyoumind/pull/128), `codex/ga4-privacy-measurement`, based on75afab61/marketing branch; [runbook/impact/activation](docs/marketing/ga4/README.md), [verification and preserved failures](docs/marketing/ga4/VERIFICATION.md). One direct G-NRT31062LW destination replaces legacy automatic Firebase analytics; explicit versioned basic consent, finite event/URL/UTM schemas, no user/question/bill/report/payment details, and untracked private Discovery. New verified-owner/admin receipt claim projects existing signed Stripe ledger into one count-only event, with atomic duplicate suppression and no Stripe API or entitlement mutation. Existing first-party telemetry is consent-gated and never forwarded to GA4.

Read-only GA4 administration confirms stream16394318092/property565380927 and **Enhanced Measurement ON**. Offered GTM-TMM5XMZF is not installed in code. Production enable flag remainsfalse; no admin change/deployment/merge/payment/provider call. Native101Functions/191web/75commerce+rules+analytics/28affectedbrowser pass;24newGA4browser/17policy/productionguards PASS on clean fd6e89f1f60d94867fbacbdb49d5956223033156, zero source changes; final evidence-only head on draftPR. Found/fixed checkbox regrant race and consent-banner overlap obstructing signup. Prior failed sandbox/config/port-map/browser diagnostics preserved. No new dependency/workflow/lockfile change; existing test entry includes new receipt suite. Historical transaction/payment/device/Linux limits remain; no hostedCI/realGAcollection/visitor/revenue outcome claimed.

Fresh read-only2026-11-23T17:08:03.700Z Hosting08500dca665abbabFINALIZED: all64servingfilehashes/config match retained approved artifact. Backend/billing/AI/enrollment production writes: none. **GO draft review, NO-GO activation** until founder-authorized Enhanced MeasurementOFF, reviewed release flag/deployment and actual consented collector readback. Next3: reviewfocusedPR/screens; authorizeexactGA4setup/deployment; validateRealtimeandgenuineacquisition separatelyfrominternalQA.

## November22,2026 — Approved tax carousel publicly hosted

[PR127](https://github.com/alwat83/ifyoumind/pull/127) release executed under founder7087580868/7087807560. Five exact approved JPEGs/caption from33577c34 preserved; sourcea71cad822e40515b7e9f56ee926762ae53fd73e3. Hosting08500dca665abbab/release1795392328755000 at2026-11-23T00:05:28.755Z (November22 16:05:28.755PST). All5anonymousJPEG checks/64serverfiles PASS;59prior files/config/routes and34Functions unchanged, enrollmentclosed, AI/state/quotaunchanged. Prior2bb9f7f3c6545b0e finalized/retained. No rebuild/merge/backend/billing/customer/provider action.21targeted tests and exactsourceintegrity PASS, no fresh broad CI/device claims.

[Release evidence/URLs/checks/rollback](docs/marketing/releases/PROPERTY_TAX_CAROUSEL_V2.md) · [canonical registry](docs/marketing/assets.json) · [ready exact caption/alt-text handoff](docs/marketing/drafts/property-tax/publication-handoff.json). This supersedes older pending-approval/unknown-URL snapshots. No Codex Instagram attempt; ChatGPT/Windsor handles the already-authorized one organic carousel. Record actual publishing receipt separately. No visits, conversions or revenue inferred from Hosting; historical reliability/payment/accessibility limits remain.

## November 22, 2026 — Permanent marketing asset pipeline

Existing [draft PR127](https://github.com/alwat83/ifyoumind/pull/127) now extends the existing renderer into [one shared local-first workflow](docs/marketing/README.md): versioned draft sources/exports/captions, canonical metadata/lifecycle, validation, review sheets, approval-gated additive Hosting preparation and actual external publication receipts. Permanent AGENTS instructions require reuse.21targeted local tests and five offline renders pass; exact source/limitations/impact and reproduction commands are in [verification evidence](docs/marketing/releases/PIPELINE_VERIFICATION.md). No dependencies/services/install or production operations.

Five existing tax creative JPEGs retain their exact bytes under normalized versioned names; pending final export/caption approval, no public URLs. Registry also preserves5archived originals and records the externally verified welcome post receipt17924317206450814/permalinkDgD21-tiLBZ/2026-11-22T22:16:28Z. This corrects historical publication-unknown notes without inventing caption/traffic/revenue. Welcome public JPEG and retained59-file artifact remain exact. Website/backend/AI/auth/commerce/enrollment/security unchanged. MP4 presets fail closed without existing ffprobe; physical/human/platform coverage remains unverified. GO for creative review only; external release/publication stays separately authorized.

## November 22, 2026 — Property-tax campaign creative v2

The existing [five-slide carousel](docs/marketing/drafts/property-tax/REVIEW.md) is refined and ready for final founder visual approval in draft PR127. [Before/after evidence](docs/marketing/drafts/property-tax/comparison.jpg) preserves the originals. Larger question-led +$420, source-backed school comparison and 57.1% graphic, precise limitations and an authentic product preview connect to the free example. All five portrait exports pass offline bounds/font/contrast/mobile-scale/numerical checks; alt text and caption are updated. This is local marketing artwork, not deployed product or measured conversion. No website, AI/billing/enrollment, public asset or publishing change; future publication requires separate approval.

## November22,2026 — Approved welcome image production verified

Exact supplied Instagram JPEG is live at [the stable public URL](https://ifyoumind.com/assets/marketing/social/instagram/posts/ifyoumind-launch-01.jpg),200/image/jpeg/noauth/no redirect,1080×1080/sRGB/76114bytes/exactapprovedSHA256. Asset sourcedb22d11d6320358313740993356c91c863d2474f; isolatedHosting2bb9f7f3c6545b0e/release1795375284691000 deployed11:21:24.691PST and read back again14:07PST without redeploy. All58application files/config and34Functions/AI/billing/auth/subscription settings preserved; public enrollmentclosed, no providerrequest. App executable remainsfef9856b, priorHosting469cd9d1f8513ae6retained; PR126 untouched. [Registry/standards](docs/marketing/README.md), [exact release evidence](docs/marketing/LAUNCH_IMAGE_RELEASE.md).

Five [property-tax carousel drafts](docs/marketing/drafts/property-tax/REVIEW.md), captions/alttext/Video1handoff reuse existing fixture/template and stay outsidepublic, pending founder review. No replacement welcomecreative or website redesign. Founder-approved welcome posting is reserved for ChatGPT/Windsor; Codex did not publish/schedule/spend or claimmarketingresults. No new service or paidGitHub dependency.

## November22,2026 — Public AI reader rollout production verified

[PR126](https://github.com/alwat83/ifyoumind/pull/126), executablefef9856b99e65435d9328a61a38d328e2ea2fd3f, remains unmerged. Verified owners/admins and active viewers may opt into explanations of supported already-visible city facts without purchase. Shared finding context reauthorizes server-side through sign-in/refresh; original questions/private bills never leave for OpenAI. No new integration, billing permission, invitation system or design change.

AI00006-ruk/reader00090-zob ACTIVE/Ready/100%; Hosting469cd9d1f8513ae6/release1795367462665000 at09:11:02.665PST,58assets matched. Exact native101unit/174web/79critical/16browser/builds/guards PASS. New founder-created verified QA viewer completed one real canary263input/37outputtokens/1,694ms/~0.000045USD estimated; correct facts/citations/business next step. Foreign denial and cached reopening preserved quota3/200/reservation0.015USD and every existing report/billing/allowance record. Runtime/key1/$1/200limits, unselected services/subscription closure and stagingOFF unchanged. Retained prior/OFF revisions and Hosting7613e1675cf46380; no rollback. Live-payment waiver remains separately UNVERIFIED, not revenue evidence. [Release/limitations](docs/product/PRODUCTION_ACTIVATION.md), [prepared property-tax-first acquisition assets/calendar](docs/growth/PUBLIC_AI_ACQUISITION_14_DAY.md). No publishing/tracking/spend or outside-user outcome; transition to acquisition under the existing communication boundaries.

## November22,2026 — Production AI activated and independently verified

[PR126 implementation and live evidence](docs/product/PRODUCTION_ACTIVATION.md), tested/deployed executable298f384976b72d37ddc3cf755cc167401b56cf18. Real OpenAI structured evidence selection is live for verified active workspace owners/admins on supported saved city findings, independently of purchases. Existing entitlement projection excludes hidden paid comparisons; no paid reports/credits are granted or consumed by this action. Explicit consentv2 sends public figures/numbered aliases and one coarse local category, never the original question, identity or bills. Category-constrained next steps and deterministic fallback cover business, housing, living costs and general comparisons. No design/billing/Stripe/legacy-entitlement change.

Final AI00005-pov/reader00089-bat ACTIVE/Ready/100%, Hosting7613e1675cf46380/release1795364509207000 (08:21:49PST). Corrected real response375input/41output,2,156ms, estimated0.000058USD; initial valid-but-irrelevant next step preserved as the defect evidence.100unit/173web/77critical/8browser/builds/guards PASS at exact source. Cache and real disabled-state fallback preserved two-attempt/0.01USD reservation totals; current AI ON, subscriptions still closed, staging still OFF, no billing/report data changes. Application enforces200monthly attempts and1USD conservative provider reservation ceiling; not a provider-account billing hard cap or an infrastructure-cost guarantee. [Current snapshot](docs/agent-handoff/CURRENT_STATUS.md) records scope, raw-evidence privacy, retained rollback revisions and untested platform/human coverage. This is verified functionality, not an independently paying customer or validated usefulness/revenue outcome.

## November22,2026 — One-release exception to live-payment verification

Founder explicitly waived real-payment verification for the current activation release while retaining **UNVERIFIED** status. Do not interpret “assume end to end works” as payment, webhook, refund, customer or revenue evidence. No real purchase is currently requested; do not repeat the payment request to clear this same gate. Existing automated evidence and security/entitlement/privacy/AI-validity/cost safeguards remain required. The current original Checkout was reconciled open/unpaid with no PaymentIntent/subscription/invoice, then only its browser tab closed. No provider mutation or release/flag change. [Current exception and actual status](docs/agent-handoff/CURRENT_STATUS.md), [release gates](docs/product/PRODUCTION_ACTIVATION.md); not a standing waiver for future releases.

## November22,2026 — Production activation qualification and first live Checkout recovery

[Draft PR126 / implementation and evidence](docs/product/PRODUCTION_ACTIVATION.md) supersedes the earlier query-only qualification below: that candidate failed exact-source stress and was never deployed. Guarded lock-first/version-checked monthly counter and default-OFF consented evidence-summary backend qualified at5f24bdff (95unit/173web/68critical/6browser plus builds/guards) and deployed as five selected Functions, with Hosting unchanged. OpenAI version1 runtime binding/secret-level accessor and ACTIVE/Ready/100% verified; public subscriptions and AI remain closed. Generic SDK/dataset findings are not declared fixed.

The first bounded internal Starter request found a genuine `/g/pay/` validation defect after Stripe created one unpaid Session. Exacta891fc9d correction supports both exact Session paths, with95unit/75critical PASS; Checkout-only revision00073-jis independently verified. Original attempt recovered without another Session, payment or entitlement. Founder payment handoff pending; no paid fulfillment, live AI, independently paying customer or revenue outcome inferred. Detailed operational evidence stays local. [Current handoff](docs/agent-handoff/CURRENT_STATUS.md) records remaining gates and preserved failures. No master merge or new Hosting release.

## November21,2026 — Production activation — first bounded integration

[Candidate implementation/gates](docs/product/PRODUCTION_ACTIVATION.md) adapts PR96transport/quota/bootstrap patterns for consented public-Census report explanations. Model selects supported evidence, server renders amounts/sources/limitations; no raw/private data transfer or claim of free-prose factual validation.200monthlyattemptcap/reserved modeled$1budget, cached exactly-once provider attempts; OFFuntilverified. Bounded ID-only city usage query replaces the implicated aggregate path without SDK changes or weakening caps/idempotency.66applicable tests including3month-contentioncases pass; generic SDK findings preserved. Production secretmetadata1enabled, runtimebinding stillpending. Founder authorized controlled internal three-product live purchases max$93.98beforetax/refund/cancellation verification, not independent-customer revenue. Approved design and RC1Hosting preserved. No new deployment/provider/payment outcome yet.

**Updated:** 2026-11-21
**Repository:** https://github.com/alwat83/ifyoumind  
**Website:** https://ifyoumind.com  
**Notion:** https://app.notion.com/p/3eb02474659c81ecba55cc4eed184a71
**Purpose:** Living project context for the founder and all current/future development agents.

**Current development handoff:** [CURRENT_STATUS.md](docs/agent-handoff/CURRENT_STATUS.md); append-only [DEVELOPMENT_LOG.md](docs/agent-handoff/DEVELOPMENT_LOG.md). Root `AGENTS.md` requires every agent to read/update these and report in the permanent A–F format plus Business Impact (G). This file retains durable architecture, history and roadmap; the dated snapshot supersedes historical current-status paragraphs below. Per founder correction on 2026-10-22, GitHub and repository documentation are the development source of truth. Notion remains a synchronized coordination record at the founder-confirmed URL above.

## November 21, 2026 — Risk-based development independence

[Draft #122](https://github.com/alwat83/ifyoumind/pull/122) records [exact d792381 backend-level evidence](docs/releases/phase4/VERIFIED_d792381.md):538 pass/two unresolved strict recovery failures/15 skip, valid integrity;14 runner tests pass and lower-level sensitive scope is refused. Omitted checks remain NOT_RUN, prior failures remain open, and the following commit records evidence only.

Founder authorizes Phase 4 preparation. [Four-level permanent verification standard](docs/verification/RISK_BASED_GATES.md) and the existing local runner let prototypes/consumer work proceed without hosted Actions. Sensitive changes require the complete applicable security/billing/transaction gate, every failure is preserved, and release remains separately authorized. [Integration and subscription readiness](docs/releases/phase4/READINESS.md) confirms the clean consumer PR stack, dormant live catalog/portal and unchanged enrollment; it distinguishes application failures, missing live proof, tax/support decisions and Linux infrastructure limitations. No production/protection/provider setting changed. The draft carries exact new tooling evidence; historical consumer evidence is reused only for unchanged product source.

## November 21, 2026 — Consumer pricing clarity before enrollment

[Draft #121](https://github.com/alwat83/ifyoumind/pull/121) preserves [exact76b4ca2 local verification](docs/design/consumer-pricing/VERIFIED_76b4ca2.md):738 pass/three existing-type transaction failures/15 skip, valid source integrity; all214 authenticated and84 Hosting cases pass. Consumer UI founder-review GO remains independent of backend/release NO-GO. The later evidence-only commit changes no executable bytes.

A separate branch from #119 makes Free, Starter, Plus and the one-time report publicly inspectable in the approved Midnight Slate identity. [Working review and actual before/after](docs/design/consumer-pricing/REVIEW.md). Monthly enrollment stays closed behind unchanged backend controls; existing subscribers and grandfathered Pro retain Account management. Free browser-local bills, saved city decisions and paid public-data reports have distinct, truthful scopes. No runtime billing, price, entitlement, AI or production change. The separate #120 reliability NO-GO is preserved; its sanitized upstream package remains unsent and its new reduction unexecuted. Founder UI review and full release readiness remain separate.

## November 20, 2026 — Connected experience and strict recovery evidence

[Phase 3 audit, focused saved-list simplification and release procedure](docs/design/midnight-slate/phase3/REVIEW.md) preserve approved A while removing repeated actions and clarifying private bills versus account-saved city work. Native readiness now exercises the Linux capture journeys without approving pixels. A bounded demo-only fault diagnostic reproduces abort masking in the locked Firestore transport on document and aggregate reads; two recovery assertions remain failures, while controls pass. No backend or SDK correction is applied without a verified supported fix and regression scope. This mechanism is not production proof. #118 remains separately protected, #111's live retry remains unverified, Linux/human gates remain, and no production action is authorized. Exact-head results belong to draft #119 and the current handoff.

## November 20, 2026 — Question-led consumer opening selected

The founder reviewed the existing A/B/C studies and selected A, with B's immediate answer reveal. [Actual implementation and review evidence](docs/design/midnight-slate/first-five-seconds/REVIEW.md) preserve the comparison and approval. PR #119 now connects question → reveal → evidence → existing browser-local CSV, with the $420/$240 illustrative result, broader bill/city copy and existing commercial boundaries. No second shell, new provider or billing behavior. Local-first verification continues; separate reliability, human acceptance, Linux visual and release gates remain. No merge/deployment or measured consumer outcome.

## November 20, 2026 — Local-first engineering continuity

The founder approves a reproducible local development alternative while GitHub billing is unresolved. [One verification command](docs/verification/local-first/README.md) runs the existing workflow checks in an isolated exact-source copy, emits JSON/Markdown evidence and supports optional pinned Linux Docker with explicit native fallback. [First executed report](docs/verification/local-first/VERIFIED_2583bf5.md) preserves all failures and skips. This permits development and prototype review to continue; it does not authorize release or waive #118, #111, Linux visual review or human acceptance. The PR carries the resulting exact-head report; no full green run or customer outcome is assumed.

## November 20, 2026 — Connected Midnight Slate redesign

A separate design branch builds on PR #118 without altering or releasing it. The founder identified fragmented entry points as the priority. The [route audit and connected journey](docs/design/midnight-slate/REVIEW.md) replace feature-oriented navigation with one example → finding → evidence → relevant continuation model, retain browser-local bill privacy, and distinguish saved city decisions and account-based datasets. The actual Angular application supplies the desktop/mobile prototype, with no duplicate website or shell. Shared Midnight Slate tokens, narrative report layouts, saved-question lists and draft editorial artwork support this flow. Human first-use acceptance and release authorization remain separate from automated tests. [Draft #119](https://github.com/alwat83/ifyoumind/pull/119) includes complete four-width prototypes, local verification and six unsent illustrative social templates. Exact-head GitHub execution is blocked before any job step by an independently verified account billing lock; Linux visual review and human acceptance remain release gates. The candidate is GO for prototype review and NO-GO for production. See the current handoff for initial failures and targeted reruns; no full CI pass or measured business outcome is claimed.

## November 20, 2026 — Integrated consumer release candidate

The integration candidate combines #114–#117 and makes pricing publicly readable using the existing component. Guests can inspect Free, the one-time report and closed monthly enrollment details. Verified identity gates private commercial reads; sign-out clears private state and rejects delayed responses. The [review and rollout evidence](docs/releases/consumer-integration-20261120/REVIEW.md) includes the technical assessment of the outstanding #111 live check. Merge and production release await separate founder authorization.

Implementation head `8f5c86ceba165439cea5406c36c416f730088b4d` passed both exact-head workflows, including 180 authenticated browser checks and the reviewed visual references. [Draft #118](https://github.com/alwat83/ifyoumind/pull/118) records its final evidence-only candidate and checks. Notion and Issue #113 carry the same conditional release recommendation. Production is unchanged; no human comprehension or return-use result has been measured.

## November 17, 2026 — First useful consumer answer

The consumer route migration gives saved decisions, decision creation, pricing, and account settings clean URLs in the existing Angular app. Legacy bookmarks and provider returns continue to resolve, and signed-in visitors can move from the homepage to their decisions. See [the current snapshot](docs/agent-handoff/CURRENT_STATUS.md) for branch and release status.

A follow-on consumer draft makes the homepage examples and the browser-local Discovery handoff one journey. It leads with the question and finding, exposes the tax limitation before opening the evidence, and lets a visitor return to the chosen public example. See [the current snapshot](docs/agent-handoff/CURRENT_STATUS.md) for build and release evidence.

[Issue #113](https://github.com/alwat83/ifyoumind/issues/113) moves the labeled, deterministic property-tax takeaway before the first click on the public Discovery chooser. Evidence remains inspectable in the existing browser-local journey and electricity remains available. [Draft #115](https://github.com/alwat83/ifyoumind/pull/115) is integrated with the deployed #111 source. The founder authorized the live save and retry, and the preflight stopped before a write because no eligible existing QA workspace could be verified. See the [current handoff](docs/agent-handoff/CURRENT_STATUS.md) for verification and the remaining gate.

## November 17, 2026 — Standing consumer-first directive

[AGENTS.md](AGENTS.md#standing-consumer-first-product-and-engineering-directive--november-17-2026) is the permanent source for product and engineering decisions. Give everyday visitors a useful plain-language answer, inspectable evidence, and a practical next step before monetization. Use the Grandmother Test in the [PR template](.github/pull_request_template.md) and prioritize first-answer understanding and return use. Property tax leads Discovery and electricity follows. Existing paid and Business capabilities remain supported. [Issue #113](https://github.com/alwat83/ifyoumind/issues/113) follows the verified production release of [PR #111](https://github.com/alwat83/ifyoumind/pull/111).

## November 16, 2026 — City Decision Brief evidence

[Issue #108 vertical slice](docs/product/CITY_DECISION_EVIDENCE.md) connects the existing city question to a read-only, validated evidence disclosure. It reuses the authorized free brief and makes partial answers explicit. This evidence slice shipped in [PR #109](https://github.com/alwat83/ifyoumind/pull/109). [PR #111](https://github.com/alwat83/ifyoumind/pull/111) integrates the separate transactional city save and replay safeguards, including the monthly boundary. See the current handoff for rollout and validation.

## November 16, 2026 — Universal Decision Intelligence 4.0

[Proposed architecture](docs/architecture/decision-intelligence/README.md): use versioned evidence cases and a bounded typed registry on the existing city and browser-only bill paths. [Delivery milestones](docs/architecture/decision-intelligence/DELIVERY.md) rely on the final #106 contract for the city migration. The first implementation slice is fixtures and contracts. Report entitlements and dormant subscriptions remain independently owned by the current commercial path. Any later OpenAI experiment uses its separate staging authorization.

## November 15, 2026 — Revenue readiness

[Founder brief and priorities](docs/growth/REVENUE_READINESS_20261115.md) verifies the #99 release and traces the household discovery and paid Decision Report paths. The sample destination fix removes repeat account creation for established sessions. The first independent one-time report purchase, delivery and return are the next commercial proof. Subscription enrollment and provider experiments remain under their separate gates.

[Checkout reliability gate](docs/growth/CHECKOUT_RELIABILITY_GATE.md) addresses the duplicate-attempt risk identified in the one-purchase audit. The supervised live run depends on verified deployment of the guard and reconciliation of any preceding attempt for the selected decision.

[PR #103 Stripe preflight](docs/growth/CHECKOUT_RELIABILITY_GATE.md#stripe-preflight-and-release-plan) records the hosted URL issue found in test mode, deployed credential readback, and the safe release and purchase sequence.

## November 16, 2026 — Wow 3.3 homepage hero review

[Draft PR #104](https://github.com/alwat83/ifyoumind/pull/104) brings the existing deterministic property-tax finding into the homepage hero. [Paired screenshots and review scope](docs/design/wow-3-3/REVIEW.md) show the existing design system and the lighter evidence entry. The separate [PR #103 production and paid-pilot record](https://github.com/alwat83/ifyoumind/blob/d2c836449961ecbb57034ba0ba41408e90ef3e93/docs/growth/CHECKOUT_RELIABILITY_GATE.md) remains the source for customer-pilot status.

[Electric Minimal color refinement](docs/design/electric-minimal/REVIEW.md) merged in [PR #105](https://github.com/alwat83/ifyoumind/pull/105) at `921d55b65800722e001c1df35993241b0d88deac`. [Production workflow](https://github.com/alwat83/ifyoumind/actions/runs/43990589012) passed.

## November 16, 2026 — Question-to-Answer Intelligence, Phase 1

[Question-to-answer Phase 1](docs/product/QUESTION_TO_ANSWER_PHASE_1.md) reuses the Electric Minimal decision entry and saved brief. The browser extracts clear city and optional salary inputs, the existing Census callable verifies the cities, and the brief explains which household cost questions the figures can answer. The separate staging-only AI draft is not a dependency.

## November 14, 2026 — Master product experience directive

[Audit, unified blueprint and staged roadmap](docs/product/PRODUCT_EXPERIENCE_BLUEPRINT.md) are proposed for founder review. The permanent standard is to answer the visitor’s actual question with checkable evidence. Reuse PR #99 for relevance, preserve #95 and #96 as independent gates, and observe first use before changing the homepage or the commercial path.

## November 14, 2026 — Evidence must answer the question asked

[Question relevance audit](docs/product/QUESTION_ANSWER_RELEVANCE.md) separates actual local and parcel-tax needs from personal statement arithmetic. Draft #99 adds an honest next step before offering an optional made-up example. A jurisdiction-specific product requires authoritative source coverage and year, class and district selection.

## November 14, 2026 — Question-first decisions

[Decision creation review](docs/product/DECISION_CREATION_JOURNEY.md) traces the public examples, auth, market brief and existing report purchase. Deployed PR #98 uses a short question → city → brief path and preserves browser-local bill examples as a separate route. It adds no provider use or paid capability.

## November 13, 2026 — Property-tax-first consumer experience

[Property-tax-first review](docs/product/PROPERTY_TAX_FIRST.md) uses the public tax example to introduce a useful, private comparison before signup. Electricity, city evidence and the Business funnel remain available. PR #95 tracks a separate typed-input expansion. The internal AI staging milestone is closed with the flag off. Production and any further provider use are separately gated. [AI milestone evidence](https://github.com/alwat83/ifyoumind/pull/96)

## November 12, 2026 — Starter and Plus are the primary subscription offers

Founder confirmed Starter $4.99/month for one report and Plus $9.99/month for three. Free and the $79 one-time report remain available, with $39 Pro retained for existing customers. The [pricing readiness update](docs/growth/PRICING_READINESS.md) extends the approved Wow 3.2 identity, documents the deployed dormant backend, and preserves separate setup, release and enrollment authorization.

## November 12, 2026 — One visual identity across the product

[Draft PR #92](https://github.com/alwat83/ifyoumind/pull/92) extends the Wow 3.2 candidate into static error recovery and billing return states. The [design system](docs/design/DESIGN_SYSTEM.md) defines the shared roles and reviewed screenshot procedure. The permanent agent instructions and PR template make cross-route visual evidence part of review. [Brand integrity inventory and founder package](docs/design/wow-3-2/BRAND_INTEGRITY.md). Production and commercial permissions remain separate.

## November 12, 2026 — Wow 3.2 visual consistency

The founder accepted the Wow 3.1 visual direction and gated release on a cohesive journey. The [separate Wow 3.2 review](docs/design/wow-3-2/REVIEW.md) traces the shared visual system across the public and signed-in app while preserving privacy, existing commercial behavior and report evidence. PR #91 remains the approved visual baseline. Design review and release authorization remain separate.

## November 12, 2026 — Permanent cross-surface engineering standard

Every meaningful change gets an impact assessment, complete journey verification and explicit release evidence. [AGENTS.md](AGENTS.md#cross-surface-engineering-standard) defines the rule, and the [GitHub PR template](.github/pull_request_template.md) captures the evidence. The [Wow 3.1 cross-surface review](docs/design/wow-3-20261112/CROSS_SURFACE.md) is its first application.

## November 12, 2026 — Wow 3.1

The founder selected Wow 3.0's editorial composition. [Draft PR #91](https://github.com/alwat83/ifyoumind/pull/91) refines the opening invitation, phone demo, evidence hierarchy and personalized report path on the same branch. [Review and verified scope](docs/design/wow-3-20261112/REVIEW.md).

## November 12, 2026 — Wow 3.0

Founder rejected the Wow 2.2 visual direction. The new design candidate uses an editorial hero, an interactive demo with source-backed chart values, and a concise Decision Reports path. Detailed pricing, guides and file disclosures remain at their existing destinations. [Full homepage comparison and review](docs/design/wow-3-20261112/REVIEW.md). PR #90 is retained at its exact comparison head.

## November 12, 2026 — Starter and Plus launch candidate

**Committed for draft review.** [Issue #85](https://github.com/alwat83/ifyoumind/issues/85) and [draft PR #87](https://github.com/alwat83/ifyoumind/pull/87) implement Free → sourced result → Starter $4.99/1 or Plus $9.99/3 → paid invoice → reserved report → saved decision. The feature starts from production master `e5d8f15fb9171a3723fdfc324dd0066d8d5caf5e`. Enrollment is disabled by default and capped at ten workspaces. Existing $79 and $39 paths and previously unlocked reports remain. The $3.99 experiment is deferred. [Evidence, measured workload, and staged approvals](docs/growth/SUBSCRIPTION_LAUNCH.md)

Both GitHub workflows passed on the implementation SHA. Local builds and the targeted Functions, commerce, rules, web and desktop/mobile suites passed. Stripe sandbox verified hosted Starter and Plus Checkout and return, paid invoice replay, a Test Clock renewal, portal return and scheduled cancellation. Live catalog, deployment and enrollment remain gated by founder approval, cost and permission readback, and the applicable live portal decision. PR #82 and [Issue #84](https://github.com/alwat83/ifyoumind/issues/84) stay separate. No live Stripe change, rollout, merge, deployment or outreach.

**Active roadmap addition — [#56 SEO growth foundation](https://github.com/alwat83/ifyoumind/issues/56):** after #54/#55 verification and combined mobile checks, audit technical SEO, raw/rendered metadata, indexing, sitemap generation, structured data and actual legacy `SeoService` usage; fix verified defects with regressions on a separate feature branch/draft PR. Then prepare cited content for job offers, relocation, business locations and flexible data analysis on a separate branch. Preserve Business conversion paths; unfinished Life functionality stays clearly labelled and experimental calculations stay local-only. No merge or deployment without founder approval. See current snapshot/log for evidence and next steps.

**2026-10-22 milestone update:** homepage/mobile verification is complete; #54's updated head `738f7c2` and #55 `4732c6a` have successful build/QA checks. Permanent reporting is committed in [draft #57](https://github.com/alwat83/ifyoumind/pull/57); measured technical SEO fixes/audit in [draft #58](https://github.com/alwat83/ifyoumind/pull/58); three source-cited decision-intent guides in [draft #59](https://github.com/alwat83/ifyoumind/pull/59), stacked on #58. These are committed development milestones, not merged/deployed features. #56 remains open for measurement access, review and release verification. Follow the current snapshot for exact heads, CI limitations, approvals and preserved local work.

**2026-10-22 integrated release milestone:** [draft #60](https://github.com/alwat83/ifyoumind/pull/60) combines exact #49/#54/#57/#58/#59 heads without textual conflicts, excluding #55 calculations. Application/test snapshot `2c4a6f5490576a449c0873eb95653a222c1f8901`; production/local builds, 87 fast tests, 72 Functions unit tests, emulator integration suites, 92 desktop/mobile browser tests and 56 Hosting SEO observations pass. Full lint/default Angular specs retain documented baseline failures. [Founder approval package](https://github.com/alwat83/ifyoumind/blob/aad0b9e22d11dab9b0e7aac1e5b82384c240ef26/docs/releases/2026-10-22/integrated/FOUNDER_APPROVAL.md) pins screenshots, hashes, verification limits, deployment order and rollback. Candidate is unapproved and undeployed; current snapshot tracks exact-head CI and preserved work. Next revenue priority: accessible search/analytics baselines and authorized release verification.

**2026-10-22 final release review:** [decision brief](https://github.com/alwat83/ifyoumind/blob/aad0b9e22d11dab9b0e7aac1e5b82384c240ef26/docs/releases/2026-10-22/integrated/FINAL_DECISION.md). Fixed three verified homepage heading contrast failures (1.04:1 → 15.86:1) in `ae029b65861d22a94e737000fe0089f3193063ed`; refreshed 22 captures, 92 browser checks and 56 Hosting SEO observations pass. Clean-master comparison proves the 91 lint/11 compiler failures are unchanged baseline debt. Live Hosting independently identified as version `f91311de8f35458e`, release `1792026155391000`; approval-gated rollback documented. Final new head requires independent CI and founder approval. Revenue mandate/growth work requested during review will be isolated on a separate branch.

> **Legal operator (founder-confirmed 2026-10-11):** ifYouMind is a product and service operated by **Dose Ninja Inc.**; it is not a separate legal entity. The privacy policy and terms name Dose Ninja Inc. as operator, and that is intentional.
>
> **Operational separation:** ifYouMind and the Dose Ninja medication-management product share **no** customer records, analytics properties, mailing lists, product credentials or marketing infrastructure.
>
> **Project boundary and authorship:** ifYouMind and the Dose Ninja medication-management product are entirely separate projects. The founder confirms **all ifYouMind development through 2026-10-10 was performed using OpenAI (ChatGPT/Codex) tools and agents**. Claude, Gemini and other providers have **not** contributed to ifYouMind. Specific OpenAI agent/session ownership of individual commits may not be determinable from GitHub metadata; do not guess.

> **Status discipline:** planned ≠ committed ≠ merged ≠ deployed ≠ production verified. GitHub commits are implementation evidence, not proof of a working live release. Historical Notion architecture is not necessarily the current shipped product.

**Founder correction — 2026-10-22:** The founder states that they never confirmed purchases. Earlier attribution of successful purchases to the founder was incorrect and is retracted. Historical log/release-package statements cannot be used as purchase evidence. Live Stripe access was restored; aggregate-only GitHub publication was subsequently approved by the founder on 2026-10-22; see the current dated update below. Identifiers and raw evidence remain private. Financial observations alone do not prove that purchase code is broken.

## Permanent commercial mandate — 2026-10-22

Standing priorities: verified independently paying customers; revenue and conversion; faster discovery-to-value; retention/repeat purchases; lower unnecessary operating costs; functionality directly supporting these outcomes. Preserve the broad decision-platform vision and current Business funnel. Founder retains authority over financial commitments, pricing/Stripe changes, production/master merges, customer/partner communications and major strategy. No public experimental Life calculations without methodology approval.

The [Revenue Growth Command Center](docs/growth/REVENUE_GROWTH_PLAN.md) owns the 30-day plan, ranked opportunities, weekly scoreboard, cost assumptions and retention experiments. Buyer-validation drafts (private, excluded from this release) are prepared, not sent. [Issue #61](https://github.com/alwat83/ifyoumind/issues/61) tracks access, baseline and independent-customer validation. A target of five independent paying customers is not a claim about existing customer count. The connected live-account financial baseline is verified in the current scoreboard; costs, qualified acquisition and conversion remain unknown. Do not generalize this account snapshot to other accounts or off-Stripe receipts.

Permanent instructions in `AGENTS.md` now require Business Impact reporting and commercial prioritization after each assignment. Safe initial implementation: a public-sample print control reusing existing print behavior, on separate `codex/revenue-profitability-mandate`, stacked on #60 to preserve its approval scope. No pricing, backend or dependency change. Expected conversion benefit remains unverified. Next highest-value work: founder release decision and scoped baseline, followed by an approved five-demo buyer-validation sprint.

Final #60 head `2eb17081f2feaa40163255a6c7de5a57f67f76b7` has [build](https://github.com/alwat83/ifyoumind/actions/runs/39834974901) and [QA](https://github.com/alwat83/ifyoumind/actions/runs/39834974902) SUCCESS and is MERGEABLE. GO for founder approval only; production held. Historical prior-head/pending observations above remain history, not current release status.

## November 5, 2026 — focused first-use validation

Founder asks to continue and keep focus. Prepared [five-second purpose check, short example/evidence walkthrough, private blank notes template and concrete decision rules](docs/design/first-seconds/FIRST_USE_VALIDATION.md) on separate `codex/first-use-validation-20261105`, preserving PR76 at `3eb27893c3be6aad43cb0c07e173d412c8ee8103`. Fresh read-only exact-head build41969293482/QA41969293743 SUCCESS and individual job-step results verified; no test rerun or new app change. Candidate source/recorded mobile screens inspected, no new confirmed defect. The next evidence needed is real first-use comprehension; no study, traffic, acquisition, sale or lift claimed. Production remains last verified PR75/c01c93c; release approval and outbound Pending Founder Setup gates unchanged. Separate docs handoff keeps candidate CI tied to its original head; Notion receives a sanitized status only.

## November 4, 2026 — first-seconds engagement design

**In progress / locally tested, not deployed:** `codex/first-seconds-discovery`, from release handoff `da2ad4d`. Founder requests a further modern-design iteration that holds attention in the first seconds. [Working review and screenshots](docs/design/first-seconds/REVIEW.md). Interactive bill preview/key findings now appear in the hero; category selection updates the real example destination and expandable synthetic arithmetic. Playful identity/art, evidence, supported CSV privacy and Free/$79/$39 Business paths preserved. Final production/local builds,137fast/66browser checks, targeted lint and production guard PASS. Exact candidate commit/PR/CI tracked separately in GitHub and conversation. No engagement/conversion/customer lift claimed; real-user validation and a separately authorized release remain next. Previous PR75 live release is preserved below.

## November 4, 2026 — visual redesign production verified

Founder authorized PR75 release. **Merged/deployed/production verified:** `c01c93cd1c270949b4c778f4d52e4af1f1e8b25e`, Hosting608bc867ecf986ac, deployment41887559100SUCCESS. [Live evidence/screenshots/rollback](docs/releases/visual-discovery-20261104/LIVE_VERIFICATION.md). Exact4abebc6 build/fullQA PASS;286browser/137fast/72Functions and integration checks pass with1existing fixture skip. Fresh30live checksPASS0FAIL across desktop/mobile/320px. Reviewed visual app unchanged during QA runner/stale-selector repairs; Business/privacy/pricing preserved. Prior version retained; no rollback, financial refresh, real customer/payment/outreach result or second master deployment. Detailed handoff on codex/visual-redesign-production-handoff.

## Historical design candidate — November 4, 2026 (superseded by release above)

**Committed / locally tested, not deployed:** [draft PR75](https://github.com/alwat83/ifyoumind/pull/75), application `cff948a1207305b789ffeeca8bbb73b1d6c03957`; founder-directed modern visual redesign on `codex/visual-first-discovery`, based directly on production master `65dc4912a8bf7ccde31926651eb0f3c4b05cd039`. [Review, screenshots, verification and rollback](docs/design/visual-first/REVIEW.md). Original generated 3D illustration, shorter homepage, interactive electricity/tax previews, direct links into actual synthetic findings and matching discovery styling. Business sample, Free/$79/$39 Pro paths and paid intent preserved. Production/local builds, 137 fast checks, 63 actual-Hosting desktop/mobile/narrow browser checks, targeted lint and production/isolation guards pass. Earlier mobile first-screen regression fixed before final pass. No conversion/customer/revenue result inferred; no merge/deploy/outbound/Stripe change. Latest October26 campaign/ownership records remain on preserved PR74; no campaign branch or private research imported here.

## 1. Vision and positioning
ifYouMind is becoming a general-purpose AI-powered data intelligence and decision platform, replacing the original social/idea-feed positioning. Combine trusted public datasets and, later, user-authorized data sources to produce understandable comparisons, actionable insights and **evidence-backed Decision Reports**. Make complex data accessible to consumers and businesses, with national/global examples rather than a Birmingham-only identity. The business goal is sustainable near-term revenue and a reliable product ready for marketing.

## 2. Stack and architecture
Historical repository/Notion records describe Angular 19.x, TypeScript, Tailwind/SCSS, AngularFire/Firebase Auth, Firestore, Firebase Functions (Node 20), Firebase Hosting and Stripe. Verify exact installed versions and runtime settings from current manifests. Earlier foundation work introduced organization membership, authorization and tenant isolation, local Firebase emulators, metrics/evidence contracts and connector job abstractions. Preserve authentication, per-tenant data boundaries, provenance and server-side secret handling.

## 3. Implemented/committed milestones (production validation separate)
- **2026-09-30 foundation:** OpenAI/Codex branches `codex/ifyoumind-2-foundation` and `codex/ifyoumind-2-contracts` documented organization authorization, rules/emulator tests, metrics/evidence and connector contracts. Historical documentation records commits `b40cbee`, `9b5519a`.
- **2026-10-03 consumer rebuild:** [PR #1](https://github.com/alwat83/ifyoumind/pull/1) merged to `master` with 275 commits, replacing the legacy site with a consumer-first public experience, authentication, guided decision flow, consumer results, pricing and data upload, while preserving intelligence backend.
- **Stripe:** 2026-10-03 `13c9977` updated the production workflow for a Stripe commerce webhook. October 9 commits added self-service billing portal session/client/UI and related function deployment wiring (`6f399d6`, `9738403`, `cfc1ad3`, `bf7619c`, `743fb34`, `06173a1`). Purchase implementation is supported by source/CI, not a founder-confirmed transaction. The founder explicitly denied ever confirming purchases on 2026-10-22; the previous attribution was incorrect.
- **Census:** October 9 commits `975f24a` (API key for live market data), `55a708e` (transient failure retry), `705fc98` (safe failure-stage reporting). Validate live responses, fallback, quotas and source freshness.
- **Decision Report trust:** `20a1c82`, `456a394`, `5d60934` refined source coverage, report locations and decision triggers. Verify report labels accurately describe data coverage rather than unsupported certainty.
- **Mobile UX:** `7e2bc0a`, `6d5f156`, `0308df5`, `9c30bc2` refined mobile report/pricing layouts.
- **Analytics:** `468219f`, `faf248d`, `fd91c1b`, `6206169`, `c49099f`, `96a1c84`, `7e90182` implemented first-party product-funnel events; `39b2f7d`, `4312cc1`, `d23dba0`, `d4e97ab`, `3853c43`, `945a31d` added founder growth metrics/dashboard and deployment wiring. Verify authorization and accuracy.
- **Marketing scope:** `85bb6fb` broadened landing examples for national appeal; `29fd4bd` added paid report entitlement-gate test.

Latest recent-commit search on 2026-10-10 returned `20a1c82` dated October 9. This is **not** confirmation of current production release SHA.

## 4. Branch inventory (observed 2026-10-10)
`master`, `codex/ifyoumind-2-foundation`, `codex/ifyoumind-2-contracts`, `codex/ifyoumind-2-dashboard`, `codex/ifyoumind-2-product-features`, `codex/ifyoumind-2-universal-data`, `codex/ifyoumind-3-consumer`, `codex/stripe-checkout-ui`. Do not merge blindly: compare each with `master` for unique changes and stale dependencies.

## 5. API and data integration roadmap
**Existing integration to verify:** U.S. Census.

**Next public-data candidates:** FRED (economic indicators), World Bank (global development), BLS (employment/inflation), SEC EDGAR (filings), HUD (housing), FEMA (hazards), Eurostat, USGS, OpenStreetMap, NOAA/Open-Meteo, OpenAQ, GDELT, NASA Earthdata, Data.gov, FBI public data, UNdata and REST Countries. Prioritize reliable low-cost APIs; record usage limits, licenses, required attribution, geography, coverage, freshness and cost before integration. Do not present candidate integrations as shipped.

**Later private connectors:** User-authorized Stripe, GA4 and other business systems, with least-privilege access, encryption, consent, auditability and deletion controls.

## CURRENT HANDOFF — READ FIRST (2026-10-10)
**Project coordination authority: [ifYouMind Notion hub](https://app.notion.com/p/3f5c9bc5d8fd805ebaa6eae586db23bf).** Read its newest founder decisions first. GitHub is implementation/CI evidence, and this Markdown is the durable engineering handoff. Do not use the historical phase table below to override the current consumer-first revenue priority.

**Implemented capabilities, customer outcomes separate:** Earlier records describe report generation, PDF/print output, Census evidence and action plans. Stripe checkout, webhook, billing portal and report entitlement implementation exist on `master`. The previous claim that the founder confirmed successful purchases was incorrect, explicitly corrected by the founder on 2026-10-22. Source and emulator verification do not establish live purchases; scoped financial findings are retained privately pending publication approval.

**Session stopping point (2026-10-10):** PR #3 checkout messaging merged; documentation PR #4 merged earlier at `c4dac410`. Founder requested a pause after these changes. Next session: confirm deployment status and prioritize marketing/customer acquisition. No new feature work now.

**Current workstreams (status at latest check):**
- **Checkout return UX:** [Draft PR #3](https://github.com/alwat83/ifyoumind/pull/3), branch `codex/checkout-report-confirmation`, commit `7a78d090ca5b297e5dba0cac3d3c696cf0743d44`. Fixes misleading checkout-success copy by fetching the report project and requiring `decisionReportPurchased === true` before displaying unlocked link; checks Pro status before claiming Pro access. **Launch build check completed SUCCESS** on that commit. **MERGED into master** on 2026-10-10 via squash commit `e10cec732742fd50eccb6453c3d5c88a40bb4055`; feature-branch Launch build check SUCCESS. Production deployment/live smoke check not yet confirmed in this handoff. Next session: check post-merge deployment status and changed return-message UX only; do not repeat completed paid purchase tests without regression evidence.
- **FRED:** [Draft PR #2](https://github.com/alwat83/ifyoumind/pull/2), branch `codex/fred-economic-indicators`, last observed `5565dfb`, 9 commits ahead of master at prior comparison. Earlier 25/25 Functions tests passed locally; launch build CI succeeded; dependency security audit failed. **Not merged/deployed**, nonessential to first revenue; defer.
- **Security:** Production dependency audit has known failures. Triage material risks separately; do not blindly upgrade dependencies or conflate audit failure with confirmed compromise.
- **Customer acquisition:** **Highest business priority after minimal release polish.** Use existing nationally appealing consumer positioning, product funnel analytics and growth dashboard. Focus on visitor → signup → decision → report → purchase conversion, messaging, SEO, outreach and learning from real users. Avoid building speculative connectors before demand.

**Operational workflow for every agent:** Read the latest Notion hub directive, `AGENTS.md`, this handoff, GitHub master/open PRs/CI. Choose one nonduplicated task. Make scoped changes on a branch. Record what is confirmed by founder versus code/CI versus production smoke test. Update Notion after significant work and keep this file in sync. Include exact PR, commit, build, deployment and next action. Historical development attribution through this date: OpenAI agents only, per founder. Never confuse Dose Ninja.

**Release and testing guardrail:** PR #3 merged after a successful feature-branch CI build; this does not imply production deployment or live verification. Do not merge deferred PR #2 without separate review.

## 6. Product and commercial roadmap
| Phase | Priorities | Release gate |
|---|---|---|
| 0 — Verify current build | Check `master`, CI, Firebase Hosting/Functions, live Census, OpenAI key/server configuration, Stripe webhook/checkout/portal, report generation, auth, analytics | Verified live smoke tests and tracked blockers |
| 1 — Trustworthy public-data MVP | Robust Census experience, FRED/World Bank/BLS candidates, comparison flows, citations, freshness, uncertainty and clear error states | Useful evidence-backed decisions with measurable success |
| 2 — Engagement | Saved reports/history, AI-assisted Ask experience, Pulse/alerts, mobile polish and onboarding | Users return and complete meaningful decisions |
| 3 — Revenue and acquisition | Validate free/paid packaging, entitlements, billing, conversion funnel, SEO/content, launch marketing, growth dashboard | Tested payment and retention metrics |
| 4 — Business connectors | Authorized data ingestion, reusable connector jobs, organizational dashboards, audit and privacy | Secure cross-tenant isolation and accurate connector sync |
| 5 — Expansion | More datasets/geographies, advanced analysis, developer/API platform and partnerships | Data quality, sustainable cost and demand proven |

**Pricing:** Historical Notion hypotheses include $49/$99/$199/$399+ tiers. Treat these as exploratory, not approved live pricing; inspect the current site and Stripe configuration.

## REVENUE SPRINT — 2026-10-11 (Claude, Anthropic)
Session on branch `claude/jolly-ramanujan-ofr18a`. Builds on the commercial-execution handoff (PRs #6–#9); does not repeat it. Full record in the Notion hub entry "Revenue sprint: AI audit, revenue tracking and acquisition kit".

- **OpenAI integration — planned / deferred.** No AI model runs in production. `market-ai.ts` and `ai-synthesis.ts` call OpenAI, but they are not exported from `functions/src/index.ts`, not in the deploy allowlist, and not called by the UI. The $79 report is deterministic: Census ACS metrics plus rules. It delivers what its copy promises, so this is **not a P0 revenue blocker**. Do not market the product as AI-powered until AI ships.
- **Revenue analytics — committed, [draft PR #11](https://github.com/alwat83/ifyoumind/pull/11).** The webhook records Stripe-confirmed payments with `livemode`. The growth dashboard separates live revenue from test mode and no longer calls the checkout redirect "Paid". Functions 35/35, commerce emulator 26/26, build PASS. Not merged or deployed.
- **Acquisition — drafted, nothing sent.** The Notion "ifYouMind Revenue Sprint Tracker" database was created. Launch Campaign Kit sections 7–11 were added: segment check, five posts, demo script, referral partners, and the 14-day plan.
- **P0 gate unchanged:** live purchase → webhook → unlock → refund is not production verified. The Stripe connector reaches only the sandbox account, so live revenue is not verified by Claude.

## ORGANIC DISCOVERY AND SEO READINESS — 2026-10-11 (Claude, Anthropic)
Founder-approved preparation phase. Nothing was published, deployed, sent or configured externally. PR #12 is still on hold and the live $79 payment test is still deferred. No Dose Ninja resources were used.

- **SEO metadata — production verified, [PR #16](https://github.com/alwat83/ifyoumind/pull/16)** (`claude/jolly-ramanujan-ofr18a-seo`).
  - Live check before the fix: every route declared `https://ifyoumind.com/` as its canonical URL, including `/sample-report`, and login and app pages were indexable.
  - The PR adds `src/public-pages.json` as the single list of indexable pages, a `PageMetaService` that sets per-route canonical, robots and share tags, and noindex for auth and app routes.
  - The live sitemap was already correct (the build regenerates it); the committed copy was stale.
  - `npm run test:seo` and the build pass.
- **Guides — production verified, [PR #17](https://github.com/alwat83/ifyoumind/pull/17)** (`claude/jolly-ramanujan-ofr18a-guides`).
  - Markdown in `content/guides/` is rendered at build time into static `public/guides/<slug>/index.html` pages, which Firebase Hosting serves before the SPA rewrite. One shared template and stylesheet; `marked` is a dev dependency.
  - First guide: `/guides/market-analysis-business-plan/`.
  - axe-core found 0 WCAG 2.1 AA violations on mobile and desktop.
- **SEO release — 2026-10-11, founder-authorized, production verified.**

  | PR | Merge commit | Deploy run | Live check |
  |---|---|---|---|
  | #16 | `1e73076` (head `38e94a0`) | 38160120570, success | PASS: self-canonicals on `/`, `/sample-report` (UTM stripped), `/privacy-policy`, `/terms-of-conduct`; `noindex,nofollow` and no canonical on `/login`, `/register`, `/app/*`; sitemap 4 URLs; no console errors |
  | #17 | `acf89ce` (head `888073f`, master merged in) | 38160728377, success | PASS: `/guides/market-analysis-business-plan` 301 → trailing slash, 200; canonical, og and Article/BreadcrumbList JSON-LD correct, dated 2026-10-11; all 13 Census figures present; 7 external and all internal links 200; 4 links to `/sample-report`; axe 0 violations and no overflow at 390px and 1280px; sitemap 6 URLs; homepage footer link present |

  The checks were read-only, run from the ifyou environment.
  - **Follow-up (not started):** the mobile comparison table scrolls sideways with no visual cue.
  - **Next:** Search Console sitemap submission once ownership is confirmed.
  - **Still on hold:** PR #18 (analytics consent) stays unmerged pending its consent and privacy-policy review; PR #12 is on hold; the live $79 test is deferred.
- **Cornerstone article — verified.** All Census figures (Austin, Charlotte and Nashville-Davidson balance; ACS 5-year 2015–2019 and 2020–2024, tables B01003, B19013, B25077) match data.census.gov exactly, and the 2024 values match Census Reporter. External links were checked and the SBA link updated.
- **Analytics — gap found, not fixed.**
  - GA4 (G-DZMLBPS4ZX) is configured but never initialises. Nothing injects AngularFire Analytics or `ScreenTrackingService` in routed code, and the live site sends zero GA requests.
  - A two-line fix was tested locally but is held for a consent and privacy decision.
  - The first-party funnel (`recordProductEvent` → `productEvents`) covers signed-in events only.
- **Email DNS — risk found, not changed.** ifyoumind.com publishes **two SPF records**, which is an SPF permanent error. DMARC is `p=quarantine`, there is no Google DKIM, and MX points to self-hosted `mail.ifyoumind.com`. The support@ inbox is unverified.
- **Search Console:** a `google-site-verification` TXT record already exists, and its owning account is unknown. `www.ifyoumind.com` serves a duplicate of the site instead of redirecting.
- **Analytics consent — committed, [draft PR #18](https://github.com/alwat83/ifyoumind/pull/18)** (stacked on #17). GA4 starts only after "Allow analytics"; the banner and preferences panel, previously never rendered, now appear. Not merged.
- **Pricing finding:** reports unlocked under Pro are permanently flagged `decisionReportIncludedWithPro`, so one $39 Pro month (5 reports, kept after cancellation) dominates the $79 report. Recommendations are for the founder; no prices or entitlements were changed.
- **Census API:** api.census.gov now rejects keyless requests. Production uses the `CENSUS_API_KEY` secret; keep it set.
- **Next initiative — Customer Value Expansion (planned).** Priorities:
  1. analytics;
  2. customer discovery calls with target users (no contact authorized yet; **five genuine paying customers is the target, not an established result — 0 verified live payments as of 2026-10-11**);
  3. the Pro/report overlap;
  4. County Business Patterns competitor counts and ACS median rent (B25064) in reports;
  5. explicit free-brief limits;
  6. a professional tier.

  Full review: Claude Docs "SEO readiness and Customer Value Expansion review".

## CUSTOMER VALUE EXPANSION, UX AND CONVERSION STRATEGY — 2026-10-11 (Claude, Anthropic)
Strategy only: no features implemented, no pricing or entitlement changes, nothing deployed. The full assessment is in the Claude Docs doc "Customer Value Expansion, UX and Conversion Strategy".

- **Finding:** an email sign-up passes about nine screens, including an inbox detour, before seeing a personalised result. Nothing before sign-in is measured. The paid report adds cities but little new insight. Pro at $39/month (5 reports, kept after cancelling) undercuts the $79 report.
- **Recommended phase 1, "Measure and clarify"** (planned; needs approval):
  1. Consent-gated GA4 (#18) plus five funnel events.
  2. Clarity copy: free-brief limit, one name ("Decision Report"), register headline.
  3. Intent carry-through, cutting nine screens to six with no change to auth or paid access.
  4. Founder-first offer presentation, copy only.

  Gate to phase 2: about 2 weeks or about 200 measured homepage visits.
- **Phase 2, report value** (planned):
  - ACS significance flags (Census Z-test, 90% MOE);
  - households above income thresholds (B19001) and age bands (B01001);
  - County Business Patterns employer establishments, plus Nonemployer Statistics;
  - residential median gross rent (B25064), labelled as a proxy;
  - a "copy into my business plan" export.

  Commercial rent has no reliable free official source, so it is user-entered evidence only.
- **Later phases:** professional offer (report pack or monthly plan above $79, decided on evidence); grounded AI (facts in, sentences out, with fact-ID validation and rule-based fallback; provider-neutral; OpenAI integration still deferred); cross-industry reuse of the same evidence engine.
- **Resolved:** the legal operator is Dose Ninja Inc. (founder-confirmed). Privacy wording is in #18; Terms wording is in #12 (still on hold).
- **Wave A release, 2026-10-11 (Claude Code, founder-authorized).** Each PR: CI green on head → merge → deploy run → read-only production check from the ifyou environment (no sign-ups, purchases, form submissions or consent clicks).

  | Order | PR | CI head | Merge commit | Deploy run | Production check | Status |
  |---|---|---|---|---|---|---|
  | 1 | [#20](https://github.com/alwat83/ifyoumind/pull/20) guide table scroll cue | `77ff048` | `46f1125` | 38171026194 success | PASS: hint at 390px, hidden at 1280px; axe 0; no overflow | Production verified |
  | 2 | [#22](https://github.com/alwat83/ifyoumind/pull/22) clarity copy | `4d8bf30` | `a956f57` | 38171460974 success | Copy live everywhere; FAIL on pre-existing /sample-report contrast (`#788194`, 3.91:1), so the release stopped | Deployed; verified after #25 |
  | 2a | [#25](https://github.com/alwat83/ifyoumind/pull/25) footnote grey `#5f6878` (5.62:1) | `5f8d91b` | `2591d95` | 38176829772 success | PASS: computed colour correct; axe 0 on /sample-report at 390 and 1280px; regressions clean | Production verified |
  | 3 | [#23](https://github.com/alwat83/ifyoumind/pull/23) six-screen first-time path | `2f1e6e7` | `c95de9e` | 38177318999 success | PASS: /verify-email renders the new page; signed-out /app/decide redirects to /login; new flow strings in the deployed chunks; no "Fast-casual restaurant" default; axe 0 on six public pages | Production verified (signed-out); real verification email still to check |
  | 4 | [#21](https://github.com/alwat83/ifyoumind/pull/21) this documentation | see the merge record | | | Docs only | |

  **Not verifiable read-only:** the signed-in decision flow and the real verification email's continue link. Check both once with a founder test account.
- **Wave B (#18 consent-gated GA4 → #24 funnel events): on hold.** It needs:
  - the founder's GA4 property checks: an ifYouMind-only property; Google signals off; no advertising links; retention of 2 or 14 months; enhanced-measurement history, site search and form interactions off; granular location and device data off; data sharing off;
  - separate authorization;
  - a DebugView check after deploy.

  #24 must merge after #18.
- **Email-verification hardening:** [PR #26](https://github.com/alwat83/ifyoumind/pull/26), head `af7a535`, CI green. Status: **committed, not merged or deployed**.
  - **What it does:** `requireVerifiedIdentity` runs first in 13 functions: the 12 that write data or touch billing, plus `getProductFunnelMetrics` (verified email, then the admin claim). 12 functions are exempt: the public sample, the Stripe webhook, workspace setup, the product-event log, and read-only functions of the caller's own workspace.
  - **Fail-closed:** only the boolean claim `email_verified === true` passes.
  - **Browser:** the auth guard reloads a stale unverified account once, and refreshes a token minted before verification.
  - **Tests:** functions 52/52, commerce 35/35, organizations 5/5, rules 5/5, fast tests 24/24.
  - **Release condition (founder, 2026-10-11):** release only after the 13-scenario onboarding baseline passes on production with internal test accounts, then re-test. **Blocked:** no ifYouMind-controlled inbox is available to the agent session. The domain's MX is `mail.ifyoumind.com`; Dose Ninja mailboxes must not be used.
- **Phase 2, paid-report value (technical preparation approved; implementation not approved):**
  - **Seven items:**
    - significance flags (ACS MOE, Census Z-test at 90%);
    - affordable households (B19001);
    - target age (B01001);
    - employer competitors (CBP 2023, county);
    - owner-operated competitors (NES 2023, county);
    - residential rent as a labelled proxy (B25064);
    - a business-plan copy.
  - **Labels:** every figure carries an evidence label (survey estimate, business count, calculated, proxy or customer evidence), plus its geography level and period.
  - **Accuracy rules:** ratios only within one geography level, and no apportioning county figures to cities.
- **FRED research (2026-10-11):**
  - **Terms:** the FRED terms prohibit caching or storing FRED content and commercial use without the St. Louis Fed's written consent. Copyrighted series need owner permission.
  - **Excluded:** Realtor.com, the Freddie Mac PMMS 30-year rate and UMich sentiment.
  - **Recommendation:** FRED for research only. Production indicators come from the original public-domain agencies:
    - BLS LAUS and QCEW;
    - BEA county income and GDP;
    - Census population estimates and building permits;
    - FHFA HPI.

    Each agency's API terms are to be confirmed before build.
  - **Plan:** https://claude.ai/code/artifact/f2fecef4-4921-44da-ba45-a113a03e722a
- **Official-source research (2026-10-11).** Plan: https://claude.ai/code/artifact/fd74813d-55a5-4ca9-a354-d82031e6e7bd
  - **Census:** no US copyright (policy DS027). Every API request now needs a key. Required notice: "This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau."
  - **BLS:** public domain. Cite BLS and the retrieval date. v2 key allows 500 queries a day; v1 allows 25. The BLS quotes still need a manual check in a browser.
  - **BEA:** public domain. Free key; 100 requests a minute. Required notice: "This product uses the Bureau of Economic Analysis (BEA) Data API but is not endorsed or certified by BEA."
  - **FHFA HPI:** no API, downloads only. "FHFA HPI®" is a trademark; cite it as "Source: FHFA HPI®".
  - **Caching:** none of the four restricts storage in the pages read.
  - **Changes to the plan:**
    - CBP has no planned release date for 2024 data, and NES changes method from 2025, after a Commerce order banning noise infusion. Use the 2023 data, labelled as the latest published, with BLS QCEW as the fallback for employer counts.
    - Building permits are monthly at county level (since 2022), not only at metro level.
- **Enhanced $79 report prototype:** https://claude.ai/artifact/3aabntWGixBsHtxLatJEyp. It mixes real figures (ACS from the guide; FHFA county HPI 2020–2025; Travis County LAUS) with clearly marked illustrative placeholders. Status: for founder review; not implemented.
- **Release phases (estimates, each gated on founder approval):**
  - R1: #26, then Wave B, then docs.
  - R2: UX polish U1–U12, about 2–3 days.
  - R3: evidence labels, significance tests, market sizing and export (Census only), about 4–5 days.
  - R4: industry code, competitors and cost proxy, about 4–5 days.
  - R5: BLS, BEA, permits and FHFA trends, about 5–7 days.
- **Founder decisions (2026-10-11, late):**
  - **R2 (conversion polish) and R3 (paid-report core):** approved for implementation as draft PRs. No merge or deploy.
  - **R4 and R5:** stay at design stage.
  - **The prototype:** the design baseline.
  - **FRED:** research-only, pending legal review.
  - **Official publishers first:** Census, BLS, BEA and FHFA, with licence notices and API conditions verified before production use.
  - **Pricing:** a recommendation only, with no changes.
- **[Draft PR #28](https://github.com/alwat83/ifyoumind/pull/28), R2 conversion polish.** Head `731979b`; CI green.
  - **Changes:**
    - the sample is labelled "Decision Report · Sample";
    - "Included in the $79 report" pills;
    - an unpaid "What the $79 report adds" panel;
    - a direct "$79" CTA;
    - the $79 card before Pro, with its contents listed;
    - business-led homepage use cases;
    - a support contact;
    - a register next-step line;
    - an "In this report" list;
    - correct ACS period wording.
  - **Tests:** fast tests 28/28, functions 48/48, commerce 29/29; axe 0 at 390 and 1280. Prices, Stripe and entitlements are unchanged.
  - **Status:** committed (draft).
- **[Draft PR #29](https://github.com/alwat83/ifyoumind/pull/29), R3 paid-report core.** Head `8fcdc7d`.
  - **New code:** `functions/src/intelligence/evidence.ts` uses the Census Bureau formulas (SE = MOE/1.645, root-sum-of-squares totals, proportion and ratio MOEs, a 90% Z-test).
  - **Report content:** households at four income thresholds (B19001), residents aged 25–44 (B01001), and difference checks that never rank places within the margin of error. Missing, open-ended and controlled values are explicit.
  - **Fetching:** evidence is fetched only for entitled views, stored on the decision, and retried when Census is down. The key stays server-side.
  - **Tests:** functions 61/61, commerce 31/31, fast tests 19/19, orgs and rules 5/5; axe 0. Screenshots use labelled fixture data.
  - **Status:** committed (draft).
- **Pricing recommendation (research only):**
  - **The problem:** Pro at $39 a month includes 5 full reports, so it beats the $79 one-off for every buyer.
  - **Recommendation:** keep $79 as the main offer, and reposition Pro as Professional at about $149 a month for 5 reports (about $30 per report), for advisers and multi-site operators. The alternative is $99 a month for 3 reports.
  - **Unit economics:** variable cost per report is near zero. Net of the Stripe card fee, $79 yields about $76.41.
  - **Status:** awaiting a founder decision.
- **Release order (founder, 2026-10-11):** #26 (held for the mailbox baseline) → #28 → #29 → Wave B (held for the GA4 review) → docs #27. #29 is rebased onto #28; its CI tests the combined tree.
- **#28 adds purchase intent:** the sample's $79 buttons carry `intent=report` through sign-up, verification and the first decision. The result page then offers the $79 report through the existing Stripe checkout. Verification and payment are unchanged.
- **#29 narrative fix:** comparative wording follows the 90% difference tests. A place is never called higher or the highest within the margin of error.
- **Combined R2+R3 check:**

  | Suite | Result |
  | --- | --- |
  | Fast tests | 35/35 |
  | Functions | 66/66 |
  | Commerce | 31/31 |
  | Orgs | 5/5 |
  | Rules | 5/5 |

  - **Accessibility:** axe 0 on six pages at 390 and 1280 px.
  - **Exports:** the business-plan copy text and print/PDF are verified.
  - **Evidence:** in `docs/integration-evidence/`.
- **Professional at $149/month for 5 reports:** prepared as a specification only. Pending founder approval and a check for existing Pro subscribers in live Stripe. No Stripe, billing, entitlement or public-pricing change.
- **Release readiness (2026-10-11, latest):**
  - **#28:** ready for release review. A security review of the purchase-intent journey found no sensitive data in verification or continue URLs, an intent value limited to `report`, a same-origin continue URL, and unchanged verification, guard and payment controls.
  - **#29:** head `82b41c5`. The Census key is proven never returned, stored or cached, and never in `src/` or `dist/`. Real-data validation (`npm run validate:census`, `docs/census-validation/`) waits on a dev `CENSUS_API_KEY` in a test environment.
- **Professional pricing ($149/month for 5 reports):** preferred direction, not authorized. Grandfathering is automatic, because Stripe keeps existing subscription prices and access depends on subscription status. The live subscriber count is unknown, since the connector reaches only the sandbox (one $39 test subscription). The migration plan is in the Phase 2 plan, section 10.
- **R4 and R5 sequence (design only):**
  - R4.1 geography resolver → R4.2 industry-code picker → R4.3 CBP 2023 → R4.4 NES 2023 (needs a NAICS 2017→2022 crosswalk) → R4.5 rent proxy and lease quotes.
  - R5.1 FHFA (no key) → R5.2 BLS LAUS → R5.3 BEA → R5.4 building permits.
- **Founder checklist:**
  1. Hestia QA mailboxes and the email steps (unblocks #26).
  2. A dev Census key in a test environment (unblocks #29 validation).
  3. Authorize #28, then #29.
  4. Count live Pro subscriptions in Stripe.
  5. Approve Professional pricing.
  6. GA4 review (unblocks Wave B).
  7. Later: BLS and BEA keys, and R4/R5 approval.
- **Advertising and alternative revenue strategy, 2026-10-12 (Claude Code; research only; nothing applied for, contacted, installed or spent).**
  - **Where it lives:** strategy doc https://claude.ai/code/artifact/edba208a-efd0-49c1-9231-a0f85fe9fcea; Notion entry "Advertising & Alternative Revenue Strategy (research only)" (https://app.notion.com/p/3f7c9bc5d8fd81719dd6ce961d2c1c74). The original discussion took place in ChatGPT and was not saved before.
  - **Recommendation:** don't monetise yet; measure guide traffic first.
    - **Then affiliates:** one labelled business-formation affiliate on guides only. ZenBusiness pays $75–$175, LegalZoom from $125 CPA and Northwest $100–$150, per their official pages.
    - **Display ads last:** non-personalised AdSense on guides only. AdSense has no traffic minimum. Mediavine Journey needs 1,000 Tier 1 sessions, Raptive 25k pageviews and Ezoic 250k users.
    - **Sponsorship:** only with an audience to show.
  - **Never on product surfaces:** homepage, sample, sign-up, free result, paid report and PDF, pricing, checkout, account and workspace.
  - **Model (assumptions only):** at 500, 3,000 and 15,000 guide pageviews a month, display ads earn about $1, $18 and $180, against about $76, $688 and $5,731 from $79 reports. A 5% drop in report conversion outweighs display ads in every scenario.
  - **Gates:**
    - A: 1,000+ Tier 1 guide sessions a month for 2 months, and the study complete.
    - B: counsel review of the CMP, RDP and GPC consent design and the policy changes.
    - C: no relative drop of 5% or more in report conversion during a 90-day pilot.
  - **Google Ads customer acquisition stays a separate spending track.**
- **Release 2026-10-12 (Claude Code, founder-approved): Phase 1 RC [#37](https://github.com/alwat83/ifyoumind/pull/37), production verified (signed-out).**
  - **Merge:** `3114840`, pinned to the reviewed head `d81b178`. CI was green; the diff was 13 files with no functions, rules, config or billing code.
  - **Deploy:** run 38271849491 (#179) succeeded at 15:42:03Z on `3114840`. Bundle `main-UEXL42XX.js`.
  - **Production checks, all 9 PASS:**
    - deployed strings, homepage pricing links (prices unchanged), the intent note;
    - register inline errors and focus;
    - return URLs: decide and result keep their path, growth gets none, all three attack URLs stay on-site;
    - the sample shows "Sources cited: 4 of 4";
    - Google popup and auth iframe, the #31 headers, the guide;
    - axe 0 at 390 and 1440 px, no overflow, no console errors apart from Google's COOP notice.
  - #34 and #36 closed as superseded.
  - **Not verified:** signed-in journeys (no ifYouMind test account), verification in a different browser (no Hestia QA mailboxes), Google sign-in completion (no ifYouMind Google account).
  - **#35 spec v2 approved.** It stays a draft until its own release approval.
- **Phase 1 release candidate and event spec, 2026-10-12 (Claude Code; awaiting founder approval; nothing merged or deployed).**
  - **RC [#37](https://github.com/alwat83/ifyoumind/pull/37) `d81b178`:** master `d413a88` plus #34 plus #36.
    - The homepage conflict was resolved by keeping #34's intent and #36's labels.
    - Checks:
      - security review;
      - fast 45/45, functions 48/48, commerce 29/29, rules 5/5, organisations 5/5, build passes;
      - axe 0 and no overflow at 390 and 1280 px, no console errors;
      - signed-out deep link goes to `/login?returnUrl=…`, and `//evil.example` stays on-site.
    - The diff touches no functions, rules, config or billing code.
    - The Pro cancellation line is kept (founder decision; it matches the entitlement code).
    - The release checklist (before merge, deploy, signed-out and signed-in production checks, stop and rollback) is in the PR body.
    - #34 and #36 are to be closed as superseded on release.
  - **#35 spec v2 `2ca8350`:** `docs/analytics/product-events.md`.
    - `result_engaged` is an **engagement** signal. Activation (understanding) is measured only in usability task T3.
    - Events renamed to observable actions: `upgrade_panel_shown`, `intent_prompt_shown`, `intent_prompt_clicked`, `market_analysis_copied`, `print_dialog_opened`.
    - Functions 54/54, fast 38/38.
  - **Toolkit:** T1 is now the "10-second comprehension test". Consent supports notes-only, with no recording; those sessions are counted the same.
- **Phase 1 development, 2026-10-12 (Claude Code; founder-approved for draft branches; nothing merged or deployed).**
  - **1.1 [#34](https://github.com/alwat83/ifyoumind/pull/34) `c296d10`:** login return URL plus homepage $79 intent.
    - Security review done: allowlist, and property tests over about 25,000 inputs.
    - QA checklist for signed-in checks: `docs/qa/return-url-and-intent.md`.
    - Fast tests 41/41.
  - **1.2 Wave B reconciled with master:** [#18](https://github.com/alwat83/ifyoumind/pull/18) `f55786f` and [#24](https://github.com/alwat83/ifyoumind/pull/24) `da1dcf9`.
    - Footer: keeps both the support email and Cookie settings.
    - Register and decision flow: keep both the funnel tracking and the purchase intent.
    - Both merge cleanly with master. Still held for the GA4 review.
  - **1.3 [#35](https://github.com/alwat83/ifyoumind/pull/35) `134b582`:** first-party events.
    - `finding_viewed` (activation proxy: 30 s plus copy, source or print), `offer_viewed`, `intent_prompt_shown`, `intent_prompt_clicked`, `report_copied`, `report_exported`.
    - Each event has a schema allowing only enumerations and an opaque project id; established events now also drop email-like values.
    - Admin metrics add `decisionToFinding` and `repeatDecisionOrganizations`.
    - Functions 53/53, fast 38/38, commerce 29/29.
    - Conflicts with #29 in 3 report files (a mechanical merge).
  - **1.4 [#36](https://github.com/alwat83/ifyoumind/pull/36) `4ee9aba`:**
    - "Sources cited" replaces "High source coverage".
    - Pricing button labels say what happens.
    - The register button stays active and shows inline errors.
    - A line on the pricing page says reports unlocked with Pro stay unlocked after cancelling (true per the entitlement code). Founder decision whether to keep it.
    - Fast 39/39; axe 0.
  - **1.5 Usability study toolkit:** https://claude.ai/code/artifact/8faa5869-ecea-4e6a-a741-7af3cfdfec6a. It has the screener, consent, moderator script, note-taker sheet, findings log, outreach drafts (not sent) and synthesis. No one has been contacted.
  - **Release grouping when authorised:** #34 and #36 together (combined merge 45/45), then #35, then Wave B after the GA4 review.
- **Phase 1 customer-experience proposal, 2026-10-12 (Claude Code; for founder review).**
  - **Documents:**
    - Proposal: https://claude.ai/code/artifact/bc794ad5-24aa-4544-bcfe-c52ba170b327.
    - Concepts v2: https://claude.ai/artifact/CtfueoihHaB8WGXZFa1q5H. They cover the verdict-first header, a dot-and-interval comparison and evidence cards; every element is tagged live, built, designed or illustrative.
  - **Scope:**
    - 1.1 Q1 + Q2: [draft PR #34](https://github.com/alwat83/ifyoumind/pull/34), `a0d488c`, CI green, fast tests 40/40, not merged.
    - 1.2 merge master into #18/#24, which now conflict with master.
    - 1.3 activation and offer events.
    - 1.4 copy fixes Q4–Q6.
    - 1.5 an 8-person usability study.
  - **Phase 2 gate:**
    - at least 4 of 6 complete and understand a first result unaided;
    - at least 4 of 6 understand the $79 offer;
    - non-buyers name missing evidence;
    - 2 weeks of Wave B data.
  - **Competition research (official pages, 2026-10-12):**
    - CBP and NES have no place (city) geography.
    - Minimum figure: CBP 2023 county `ESTAB` by 6-digit NAICS 2017, plus a density from the same county's population, labelled county/employer-only/2023. Counts aren't noised, but cells under 3 are dropped.
    - NES 2024 (released 2026-09-29) uses NAICS 2022, and its method changes from 2025. Deferred.
    - R4 stays design-only.
- **Customer Value Expansion strategic assessment, 2026-10-12 (Claude Code; strategy only, for founder review).**
  - **Documents:**
    - Assessment: https://claude.ai/code/artifact/269b3bcd-c5ea-4e9b-8a80-2a2ba533f392. It covers the 12 deliverables and the original-brief traceability matrix.
    - Design concepts: https://claude.ai/artifact/CtfueoihHaB8WGXZFa1q5H.
  - **Status:** nothing implemented, merged or deployed.
  - **Findings:**
    - Nothing before sign-in is measured: GA4 never starts.
    - One $39 Pro month (5 reports) undercuts the $79 report.
    - The report covers demand but not competition or cost.
    - The live report shows no MOE (#29 fixes this).
    - Code review: `authGuard` sends signed-out users to `/login` with no return URL, and login always goes to `/app`. A verification link opened on another device therefore loses its destination and `intent=report`.
    - The homepage $79 button links to plain `/register`.
  - **Recommended next milestone, "First five, understood":**
    1. Wave B makes the funnel measurable.
    2. Run 6–8 observed sessions (programme in section 10; no outreach until approved).
    3. Reach 5 genuine paying customers, each with a recorded reason for buying.
  - **Quick wins proposed, not approved:** Q1 homepage intent; Q2 login return URL; Q3 verdict-first summary; Q4 rename "source coverage"; Q5 pricing copy; Q6 register button.
- **Release 2026-10-12 (Claude Code, founder-approved): #28 then #31.** Both are production verified for signed-out use.
  - **#28:**
    - Merged as `c1123aa` from head `a7a4cf4`, with CI green.
    - Deploy run 38196963277 succeeded at 02:47Z. The live bundle is `main-PJPQPYNE.js`.
    - Verified live:
      - homepage pricing order;
      - the sample report's labels and its CTAs linking to `/register?intent=report`;
      - the intent note, with sessionStorage holding `{intent, at}` only;
      - the intent allowlist;
      - register validation without submitting;
      - the Google popup and auth iframe;
      - `/app/*` routes redirecting to `/login`;
      - axe 0 violations, no overflow and no console errors.
    - The signed-in purchase journey is **not** verified. It needs the QA accounts, and no live purchase was made.
  - **#31:**
    - Rebased, then merged as `d413a88` from head `d6aa6bd`, with CI green.
    - Deploy run 38197794517 succeeded at 02:59Z.
    - The frame and permissions rules exclude Firebase's reserved `/__/` paths, because `signInWithPopup` embeds `/__/auth/iframe` from another origin.
    - Live headers on all pages and assets:
      - Referrer-Policy: strict-origin-when-cross-origin
      - nosniff
      - X-Frame-Options: SAMEORIGIN
      - Permissions-Policy
    - `/__/auth/*` sends no X-Frame-Options and no Permissions-Policy.
    - Behaviour checked:
      - the Google popup still works;
      - another origin can't embed the site;
      - only the origin is sent as the referrer to Google Fonts;
      - fonts load and clipboard-write is allowed;
      - axe 0 violations;
      - Stripe checkout and the portal are full-page redirects, unaffected.
    - Rollback: revert the merge commit.
  - **Follow-ups:**
    - The favicon is missing: `/favicon.png` serves the index page. This predates the release.
    - www doesn't redirect to the apex.
    - No CSP yet.
- **Readiness 2026-10-12 (Claude Code; nothing merged or deployed):**
  - **#26:** held until the Hestia QA mailbox baseline passes.
  - **#28 (a7a4cf4):** shipped independently of #26 on 2026-10-12 (see the release entry above). There's no code dependency and a trial merge is clean. The only new URL parameter is the allowlisted `intent=report`, so there's no PII in any URL. Rollback is a revert.
  - **Live headers:** only HSTS and Cache-Control are sent. There's no Referrer-Policy (so the browser default applies), no CSP, no nosniff, no X-Frame-Options and no Permissions-Policy. www serves 200 rather than redirecting to the apex.
  - **#31 (c83fb54, draft):** adds the explicit headers, without CSP.
  - **#29 (82b41c5):** draft until the live Census harness passes with a dedicated dev key in an isolated environment.
  - **#30 (1466625, draft):** grandfathered-price display, cancellation messaging and a portal-config hook. No Stripe changes. Needs a rebase after #26.
  - **#32 (756d92e, draft):** R4.1 city→county→metro resolver (CBSA July 2023). Never apportions county figures to a city. Not wired in.
  - **Founder actions:**
    1. QA mailboxes and the baseline (#26).
    2. Dev Census key as `CENSUS_API_KEY` (#29).
    3. Authorize #28, optionally with #31.
    4. Count live Pro subscriptions.
    5. Approve $149 and the portal configuration.
    6. GA4 review.
    7. Later: BLS/BEA keys and R4/R5 approval.
- **Security finding (open until #26 ships):** Cloud Functions do not check `email_verified`; only the browser guard does.
- **Customer count:** 0 verified live paying customers; five is the target.

## CUSTOMER VALIDATION & REVENUE READINESS SPRINT — 2026-10-12 (Claude, Anthropic)
Documentation and research only. Nothing was merged, deployed, installed, purchased, sent or published, and production stays at `3114840`. Sprint doc: https://claude.ai/code/artifact/e2590099-12eb-4eb7-a0c2-084afb0334bd. The Notion Command Center entry is dated 2026-10-12.

- **A · Authenticated QA:** 9 signed-in journeys from #37 are **unverified** because no QA account exists:
  - checks 6–12 in `docs/qa/return-url-and-intent.md`;
  - the signed-in pricing line;
  - the paid report and PDF.

  The sprint doc covers the setup and a 7-part authenticated QA script:
  - **Hestia mailboxes:** `qa-a`, plus `qa-b` with aliases `qa-b1`–`qa-b9`. If the `ifyoumind.com` MX isn't on Hestia, they go on a separate `qa.ifyoumind.com` mail domain, so existing mail and Hosting records are untouched.
  - **A dedicated QA Google account.** Firebase documents no Google test accounts.
- **B · Analytics:** the doc has an 11-item GA4 property checklist (Google signals, ads personalization, granular data, product links, retention, enhanced measurement, data sharing, DebugView).
  - **Compatibility:** #18 + #24 + #35 merge cleanly on master together (local trial: fast 57/57, functions 54/54, build passes).
  - **Consent:** #18 uses basic consent mode, so GA isn't loaded before Allow.
  - **Purchases vs clicks:** only the Stripe webhook counts as a purchase.
  - **Privacy policy:** its AI-provider sentence is inaccurate (no production AI). #12 fixes it and should ship before or with #18. The GA4 retention period must be added to the policy.
  - **Status:** #18 and #24 are still held.
- **C · Customer validation:** the recruitment approval package (screener, invitation, consent, scheduling, no-spend channel) is prepared and **not sent**.
- **D · Revenue:** the dashboard is defined. Its source of truth is Stripe live mode through `stripePayments` with `livemode=true`.

  **Missing data:**
  - `invoice.paid` renewals, refunds (`charge.refunded`) and disputes (`charge.dispute.created`) are not recorded;
  - there's no list for excluding test and QA workspaces.

  Recording these needs founder approval, because it touches the webhook. Entitlement logic would be unchanged.
- **E · Reconciliation against `3114840`:**
  - #26 now conflicts in `auth.guard.ts` (with #37's `loginParams`), and #12 conflicts too. Both need rebuilding on master with new commits, not force-pushes.
  - #18, #24, #27, #29, #30, #32, #33 and #35 merge cleanly.
  - Proposed order, each step separately approved: #33 → #26 → #12 → #35 → #18 → #24 → #29 → #30/#32.
- **Founder actions:**
  1. Hestia QA mailboxes and a QA Google account.
  2. Whether Claude gets QA credentials.
  3. The GA4 checklist and a retention choice.
  4. The refund policy (#12).
  5. The recruitment package.
  6. Stripe live: the webhook event list and identifying real customers.
  7. Release approvals.

## AUTOMATED QA INFRASTRUCTURE & REVENUE INTEGRITY — 2026-10-12 (Claude, Anthropic)
Nothing was merged or deployed, and production stays at `3114840`. No production users or data were created, changed or deleted. Stripe configuration was not touched.

**#38: automated authenticated QA** (`claude/jolly-ramanujan-ofr18a-qa-fixtures`, `c0e9894`, draft). CI is green on GitHub: the new `qa` job and `build`.
- **Fixtures F01–F10** run on the Auth, Firestore and Functions emulators (`demo-ifyoumind`):
  - real sign-up;
  - real verification-code consumption;
  - the real onboarding and decision callables;
  - a seeded Census cache;
  - targeted cleanup that refuses non-fixture accounts, and a leak check.
- **The run fails closed** if the emulators aren't local, the project isn't `demo-ifyoumind`, cloud credentials are present, or the bundle references `ifyoumind-473fe`.
- **Playwright: 32 scenarios × desktop and mobile = 64 tests, all passing.** They cover:
  - registration errors;
  - **the verification link opened in a separate browser, with the `$79` intent kept through the continue URL;**
  - the unverified gate;
  - protected routes;
  - return URLs (valid ones, plus 12 hostile ones);
  - a free decision;
  - saved retrieval;
  - cross-account denial;
  - the non-admin `/app/growth` view;
  - sign-out;
  - expired and invalid sessions;
  - layout, axe, console errors, and no external requests.
- **Integration suite:** 10 pass, 1 skipped until #26. The skipped test checks the server-side verification refusal.
- **New PR workflow `authenticated-qa.yml`:**
  - runs every emulator suite plus Playwright;
  - uses no secrets and has read-only permissions;
  - the rules, organizations and commerce suites had never run in CI before.
- **Production bundle check:** a new step in `launch-build-check.yml`. The deploy workflow is unchanged.
- **Behaviour changes:**
  - The emulator-only verification bypasses in the guard and register page are removed (dev and CI only; production unchanged).
  - `build:local` now writes to `dist/ifyoumind-local`.
  - Two fixes the new checks found: pricing "/month" contrast was 2.87:1, and account cards overflowed at 390 px with long email addresses.

**#26** (head `1bd38de`) now carries master and #37:
- The merge was a merge commit, not a force-push. The guard keeps both `ensureFreshVerification` and `loginParams`.
- The server-side emulator bypass `isLocalDemoEmulator` is removed.
- **Tests:** functions 52/52, fast 53/53, commerce 35/35.
- **Combined with #38:** e2e 64/64, and the QA integration suite 11/11 with the server check enforced.
- Still held for the QA account baseline.

**#39: revenue ledger** (`claude/jolly-ramanujan-ofr18a-revenue-ledger`, `2d4b699`, draft). It records renewals, failed renewals, refunds and disputes in `stripeLedger`:
- idempotent and out-of-order safe;
- a new dispute opens a billing review;
- **no access changes;**
- `stripePayments` gains `paymentIntentId`;
- `revenueSummary` counts genuine paying customers from live records only, excluding QA;
- `docs/revenue/founder-dashboard.md`.

**Tests:** functions 54/54, commerce 36/36. **Founder actions for #39:**
1. Select the new events on the live webhook endpoint.
2. Approve or decline a backfill.
3. Provide the exclusion list.

**Analytics compatibility** (local trial: #38 + #18 + #24 + #35, not pushed):
- **#24 conflicts with #38** in `register.component.ts`. The fix is mechanical: keep `sign_up` tracking and the always-verify flow.
- **Results:** fast 63/63, functions 54/54, e2e 63/64.
- **The failure is a real #18 issue:** on mobile the cookie banner covers the decision flow's "Show me what the data says" button until it's dismissed. Fix it before #18 ships.
- The local build never initialises GA, so this suite can't prove GA consent gating. #18's earlier production-config Chromium checks remain the evidence.

**Docs:**
- `docs/qa/automated-qa.md`: commands, environment variables, lifecycle, coverage matrix, CI and limitations.
- `docs/qa/production-qa-proposal.md`: least-privilege, allowlisted, dry-run-by-default production QA accounts plus an audit log. **Not built.**

**Remaining real-world gaps:**
- real email delivery and the hosted action page;
- Google OAuth;
- real Census data;
- live payments;
- Safari and real devices;
- intent across **devices** (only through the continue URL).

**Not tested anywhere:** the free 3-decisions-a-month limit, which the demo project skips. There is also no self-service account deletion.

## RELEASE: PR #38 AUTOMATED QA — 2026-10-12 (Claude, Anthropic): deployed and production verified (signed out)
Founder approved releasing PR #38 at reviewed head `c0e9894`.

**Pre-merge checks:**
- **Head and base:** the head was unchanged and master was still `3114840`; the merge was clean.
- **CI:** both `qa` and `build` were green.
- **Scope:** 28 files, matching the review.
- **Production bundles built from master and from the PR head and compared by content.** The only behavioural differences were:
  - the guard's `Pt||` (true only on localhost/127.0.0.1) and registration's localhost branch, both false on ifyoumind.com;
  - two CSS rules (pricing contrast and account-card wrapping).

  The master build hash `main-UEXL42XX.js` equals the previously live bundle, so the build is reproducible.
- **Emulator safety:**
  - every CI and emulator path uses `demo-ifyoumind` (Firebase demo projects never reach real resources);
  - the fixture guard refuses non-local emulator hosts, other project IDs and cloud credentials;
  - the CI job has no secrets and `contents: read`;
  - the deploy workflow is unchanged.

**Merged** as **`f98e19b`** (merge commit). **Deploy:** run 38306000061 (#180) succeeded at 20:47:31Z.

**Production smoke checks** (read-only, 20:49Z): **9/9 pass**.
- **Live bundle:** `main-B3S77CN4.js`, the build verified above.
- **Bundle contents:**
  - `ifyoumind-473fe` is present;
  - no `demo-ifyoumind`, `demo-api-key`, `qa.ifyoumind.test`, fixture password, emulator endpoint or Admin SDK marker.
- **Guard:** `a.emailVerified||e.url==="/profile"`, with no localhost exception.
- **Headers:** unchanged.
- **Pages:** 6 pages at 1280 and 390 px, with 0 console errors and 0 overflow.
- **Signed-out redirects:**
  - `/app/decide?…intent=report` keeps its returnUrl;
  - `/app/growth` has no returnUrl;
  - `//evil.example` stays on site.
- **Registration:** empty-form errors show.

**Remaining gaps:**
- Signed-in journeys in production, which need QA accounts.
- Real email delivery, Google OAuth and live payments.
- `/favicon.png` still serves HTML (#33 fixes it).
- `/login` and `/register` have a generic title.

## FOLLOW-UPS AFTER #38 — 2026-10-12 (Claude, Anthropic): all drafts
- **#40 free-limit tests** (`7a3d202`):
  - The demo-project exemption is removed, so the 3-decisions-a-month limit is enforced in the emulator.
  - The rule is now pure and unit-tested, with integration tests (4th refused with nothing written; earlier months don't count) and a browser test.
  - **Results:** functions 49/49, QA integration 12 pass + 1 skipped, e2e 66/66.
  - **Finding:** Pro's advertised "up to 50 decisions" is not enforced anywhere.
- **#39 revenue ledger audit** (`4fc0306`). Fixes:
  - refund-status ordering on its own clock;
  - one billing review per dispute;
  - **subscription refunds matched by Stripe customer**: sandbox records show Pro sessions and invoices have no payment intent on the current API version;
  - genuine-customer rule counting renewals against reversals;
  - `warning_closed` and `prevented` disputes are closed.

  Also adds `reconcileWithStripe` and the founder-run, read-only `scripts/reconcile-stripe.mjs` (needs an `rk_live_` key).
  - **Live records have not been compared,** because the connector reaches only the sandbox.
  - **Results:** functions 57/57, commerce 39/39, e2e 64/64.
  - Playwright output committed by mistake was removed in a follow-up commit.
- **#18 banner fix** (`66a55cb`), plus master merged:
  - The banner reserves bottom and scroll padding while open, with a compact layout at 560 px and below. Consent is unchanged.
  - New consent-banner spec at 320, 360 and 390 px.
  - Without the fix, 10 checks plus the mobile decision test fail; with it, the suite passes 78/78. Still held for GA4.
- **#41 account-deletion proposal** (design only): data inventory, retention, subscriptions, Stripe customer, disputes, a safe order (Auth user last), audit log and test plan.
- **#26:** unchanged, a draft until its baseline and verified-email gates are met.

**Holds unchanged:** #12, #18, #24, #26, #29, #30, #32, #33, #35, #39, #40, #41, R4/R5, advertising, outreach and AI.

## STATUS AFTER #38 ACCEPTANCE — 2026-10-12 (Claude, Anthropic)
**Production: verified.** Master and live are at `f98e19b` (PR #38, accepted by the founder as the production QA foundation).
- **Live bundle:** `main-B3S77CN4.js`.
- **Smoke checks:** 9/9 read-only checks passed at 20:49Z, all signed out.
- **Still unverified:** signed-in production journeys, email delivery, Google OAuth and live payments.

**Work this round (all drafts; nothing merged or deployed after #38):**
- **Live Stripe reconciliation** (#39, `scripts/reconcile-stripe.mjs`): founder-approved as read-only, **prepared but not run.** It needs the founder's live restricted key, so it can't run from here.
  - **Stripe safety:** a single GET-only fetch wrapper; it refuses non-`rk_live_` keys and keys that can read Customers; it prints only the HTTP status on errors, never the key or Stripe's message.
  - **Firestore and entitlements:** no Firestore write calls and no entitlement code loaded, proved by `test/reconcile-script.test.mjs`. Run it as a viewer-only account.
  - **Output:** `verified` matches and `discrepancies` are separate, with IDs and counts only.
- **#39 ledger** (`ab0c973`; CI green; security review found no issues):
  - **Customer fallback made conservative:** a refund or dispute is tied to a purchase only by payment intent, or by a Stripe customer with exactly one live payment in exactly one workspace. Anything else stays **unresolved for review**.
  - `genuinePayingCustomers` assumes every unresolved reversal applies; `payingCustomersNeedingReview` and unresolved refund amounts are reported separately.
  - **Tests:** functions 57/57, commerce 39/39, fast 54/54.
- **#40 free-limit tests:** CI green. Unchanged since the last round.
- **#42 Pro 50-decision allowance** (`93e923b`, built on #40; CI started by manual dispatch):
  - A transaction-reserved counter, so concurrent requests can't exceed the limit; failures give the slot back; the counter heals from stored decisions.
  - Period is the UTC calendar month, the same as Pro's included reports.
  - Covers mid-month downgrades and a grandfathering check; design in `docs/billing/decision-allowance.md`.
  - **Tests:** functions 50/50, commerce 34/34, e2e 66/66.
- **#41 deletion proposal** (`56411b3`):
  - Record retention is sourced from the IRS (3/6/7-year rules), CCPA (AG summary; statute text not fetched), GDPR 17(3), Stripe customer deletion (cancels subscriptions immediately), card dispute windows (120 days typical, up to 180) and Firebase recent sign-in.
  - Recommended defaults for the four decisions: payment records 7 years; Stripe customer link 180 days; anonymise legacy posts; a confirmation email before deletion; a 7-day undo window.
- **#33 favicon** (`cb61084`, master merged): built assets are real PNG and ICO files, the production bundle check passes, and fast tests pass 52/52. **Awaiting founder approval to merge.**

**Holds:**
- #26 (verified-email gates);
- #18 and #24 (GA4 property and consent review);
- #12, #29, #30, #32, #35, #39, #40, #41 and #42;
- R4/R5, pricing, outreach, advertising and AI.

**Next approval gates:**
1. #33 release.
2. Running the reconciliation with a live restricted key.
3. #40, then #42: check that no Pro workspace has more than 50 decisions this month.
4. #39, after selecting the webhook events.
5. The four deletion decisions and counsel on retention.
6. #26 after the QA account baseline.
7. #18/#24 after the GA4 review.

## RELEASE: PR #33 FAVICON — 2026-10-13 (Claude, Anthropic): deployed and production verified
Founder approved releasing PR #33 at reviewed head `cb61084`.

**Pre-merge checks:**
- **Head and base:** the head was unchanged, master was `f98e19b`, and the merge was clean.
- **CI:** green (`build` and `qa`).
- **Scope:** 7 files, all favicon-related:
  - `src/favicon.png` (64×64);
  - `public/favicon.ico` (16, 32 and 48 px);
  - `public/apple-touch-icon.png` (180×180);
  - an `apple-touch-icon` link tag in `src/index.html` and the guide generator;
  - `test/favicon.test.mjs` and a one-line allowlist in `test/guides.test.mjs`.

**Merged** as **`7c02795`** (merge commit). **Deploy:** run 38448419661 (#181) succeeded at 18:42:56Z. The main bundle is unchanged (`main-B3S77CN4.js`), as expected for static assets.

**Production checks** (read-only, 18:47Z): **8/8 pass**.
- **`/favicon.png`:** 200, `image/png`, 4,187 bytes, PNG signature, 64×64. The md5 matches the build (`b82ab645…`).
- **`/favicon.ico`:** 200, `image/x-icon`, 4,833 bytes, ICO signature, 3 sizes. The md5 matches (`55b66a56…`).
- **`/apple-touch-icon.png`:** 200, `image/png`, 180×180. The md5 matches (`8d362712…`).
- **No HTML fallback:** none of the three bodies is the SPA HTML.
- **Link tags:** the homepage and guide pages carry the icon and apple-touch-icon links.
- **Headers:** security headers unchanged.
- **Pages:** `/`, `/login`, `/register`, `/sample-report` and `/privacy-policy` load at 1280 and 390 px with 0 console errors and 0 overflow. Each page requested `/favicon.png` and got `image/png`.
- **Redirects:** signed-out redirects keep the return URL.

**Remaining issues:**
- `/login` and `/register` have the generic title "ifYouMind" (cosmetic; pre-existing).
- Signed-in production journeys are still unverified (no QA accounts).

**Holds unchanged:** #26, #39, #40, #42, #18, #24 and all others.

## RELEASE READINESS — 2026-10-13 (Claude, Anthropic)
**Production is verified at `7c02795`** (#33 favicon on top of #38). The milestone is a trustworthy, customer-ready purchase experience, then customer acquisition.

**Prepared this round (all drafts; nothing merged or deployed):**
- **#40 free-limit tests** (`99dd855`, master merged): ready for final review.
  - **Production behaviour is unchanged.** The removed exemption only matched the demo project. A side-by-side check showed the same period start, the same `>=3` rule and a byte-identical message.
  - **Tests:** functions 49/49, fast 52/52, commerce 29/29, QA integration 12 + 1 skipped, e2e 66/66.
- **#26 verified email** (`b0afde0`, master merged): final security review complete.
  - **Enforcement:** a mechanical check of all 25 deployed functions found 13 that require a verified email first (12 plus the admin-only funnel metrics), the webhook protected by its Stripe signature, and 11 documented exemptions.
  - **New:** the unreachable `/profile` exemption is removed, so every guarded page needs a verified email.
  - **Unchanged:** #37's return-URL redirect. The guard fails closed.
  - **Tests:** functions 52/52, fast 60/60, commerce 35/35, organizations 5/5, rules 5/5, **QA integration 11/11 (server check enforced)**, e2e 64/64.
  - **Remaining gate:** the signed-in production baseline.
- **#39 reconciliation** (`33e7652`, master merged): sandbox records confirm the matching design.
  - The report refund matches by payment intent; the Pro refund matches only by its sole customer payment and becomes "unresolved" once a renewal exists.
  - **Tests:** functions 59/59, commerce 39/39. The live run still needs the founder's restricted key.
- **Production signed-in journey plan:** `docs/qa/production-signed-in-journey.md`.
  - **Setup:** one dedicated Gmail QA account (no Hestia needed). Gmail `+tag` addresses give fresh email/password accounts with real delivery.
  - **The run:** about 15 minutes, desktop plus phone.
  - **Isolation:** QA workspaces go on the exclusion list, and no purchases are made.

**Next priorities, in order:**
1. Run the signed-in production journey. It is also #26's baseline.
2. Release #26.
3. Release #40.
4. Run the reconciliation and select the webhook events, then release #39.
5. Do the deferred live $79 purchase test, then refund it.
6. Customer acquisition.

## RELEASE: PR #40 FREE-LIMIT TESTS — 2026-10-14 (Claude, Anthropic): deployed and production verified (signed out)
Founder approved releasing PR #40 at reviewed head `99dd855`.

**Pre-merge checks:**
- **Head, base and CI:** the head was unchanged, master was `7c02795`, the merge was clean, and CI was green (`build` and `qa`).
- **No website change:** the diff touched no `src/` file.
- **Production code:** the only change removed the demo-project exemption and moved the same rule into helpers. The period start, the `>= 3` check and the message are identical, verified side by side.

**Merged** as **`4acc655`**. **Deploy:** run 38490120459 (#182) succeeded at 00:29:21Z. The main bundle is unchanged (`main-B3S77CN4.js`).

**Production smoke checks** (read-only): **all pass**.
- **Functions:** `createMarketIntelligenceProject` and `getCommercialStatus` are live and refuse a call without credentials (401 `UNAUTHENTICATED`).
- **Public sample:** `getSampleDecisionReport` returns the sample (Austin, TX, 2 comparisons), and "Sources cited" renders.
- **Pages:** 5 pages at 1280 and 390 px, with 0 console errors and 0 overflow.
- **Headers, favicon and redirects:** headers unchanged, favicon OK, signed-out redirects correct.

**Founder-metrics QA exclusion: it was NOT implemented.**
- `getProductFunnelMetrics` counted every event and payment.
- Draft **#43** (`2842983`) adds read-time exclusion of QA workspaces:
  - the fixture domain is always excluded;
  - `adminConfig/qaExclusion.emails`, with Gmail `+tag` aliases matching;
  - the `qa` claim, or listed workspace IDs.
- The dashboard shows what was excluded. `adminConfig` is closed to clients (rules-tested).
- **Until #43 ships and the config is set, founder metrics must not be read as excluding QA.**

**Pre-existing flake found:** draft **#44** (`598c3ea`) fixes a session-restore race on `/verify-email`: a quick click right after a page load could send a signed-in visitor to `/login`. Without the fix the suite failed in 2 of 5 runs; with it, 9 of 10 passed, and the one failure wasn't captured.

**Holds unchanged:**
- #26: release preparation done; the production signed-in QA run is mandatory.
- #39: live reconciliation must be completed and reviewed first.
- #42, #43, #44, #18, #24, #35, #41 and all others.

## QA ISOLATION AND TEST STABILITY — 2026-10-14 (Claude, Anthropic): drafts, nothing merged or deployed
Founder accepted #40 as deployed at production commit `4acc655`. New priority: trustworthy QA isolation, then completing the real signed-in customer journey.

**#43 QA exclusion: final review done, presented for release approval.**
- **Head:** `e62de54`, which is `d27e2e6` plus a guide note. CI green (`build`, `qa`).
- **Explicit identifiers only.** Matching uses `adminConfig/qaExclusion` with `qaMailboxes` (a declared QA-only mailbox and its `+` aliases), exact `emails`, `uids` and `organizationIds`, plus the `qa: true` claim and the reserved `.test` fixture domain.
  - The earlier blanket `+tag` stripping of every listed email is removed.
  - There are no Gmail, alias or domain-pattern rules.
- **Verified addresses only.** An address rule excludes only when Firebase has verified that address. Unverified look-alikes are still counted and flagged.
- **Audit visibility.** Excluded workspaces, events, payments and live payments are shown per rule. A missing, empty or invalid config is shown as a red warning, never as clean.
- **Coverage.** Funnel counts, conversion, confirmed payments, gross revenue and the recent-payments list. `revenueSummary`/`genuinePayingCustomers` exist only on #39 and are not yet surfaced anywhere; they must take `excludedOrganizations()` from #43 when surfaced. **Merge #43 before #39.**
- **Access.** `adminConfig` is closed to every client, including admin tokens (rules test). The callable is admin-only.
- **Tests.**

| Suite | Result |
|---|---|
| Functions | 55/55 |
| Rules | 6/6 |
| Organizations | 5/5 |
| Commerce | 29/29 |
| QA integration | 13 + 1 skipped (missing, invalid and active config) |
| E2E | 66/66, plus a new dashboard-warning test |
| Builds and bundle check | pass |

- **Founder guide:** `docs/qa/qa-account-setup.md` (also in Notion).

**#44 intermittent browser failures: two separate causes, both evidenced.**
1. **Verify-email session-restore race (product bug).** A deterministic test holds back session restore. Without the fix it fails 4/4; with it, 40/40 pass. It didn't recur naturally in 12 master runs, so the deterministic test is the evidence that the fix works.
2. **Teardown 403s (test-harness bug, unrelated).** These caused 2 of 12 master full-run failures. The traces show the fixture deleting the workspace while the app's last request was in flight. Fixed by leaving the page before cleanup.
- **With both fixes** (`4cf8b4b`): 12/12 full runs, 840/840 tests.

**Production QA plan updated** (`docs/qa/production-signed-in-journey.md`): #43 is a prerequisite, QA accounts are kept (no deletion), `+r2` is verified after its check, and the dashboard warning is checked.

**Holds:**
- #26 until the real email-verification and Google sign-in production checks are done.
- #39 until the live Stripe reconciliation is reviewed.
- #43 and #44 await approval.
- All others held.

After these gates, focus shifts to customer testing, conversion and revenue, not backlog expansion.

## RELEASE: PR #43 QA EXCLUSION — 2026-10-14 (Claude, Anthropic): deployed and production verified (signed out)
- **Approval:** the founder approved a controlled release at reviewed head `e62de54`.
- **Merge:** `92b3196`. Before merging, the scope was confirmed unchanged: 10 files, no rules, workflow, package or config change, and no new function. CI was green (`build`, `qa`) and the merge was clean.
- **Deploy:** run 38594984824 (#183) succeeded at 16:14:33Z. The main bundle is `main-6AST7NFN.js`.
- **Read-only production checks: all pass.**
  - `getProductFunnelMetrics`, `createMarketIntelligenceProject`, `getCommercialStatus` and `getMarketIntelligenceProject` refuse calls without credentials (401 `UNAUTHENTICATED`).
  - The dashboard's exclusion and warning strings are deployed (`chunk-7ZGR3UJS.js`).
  - Signed out, `/app/growth` redirects to `/login`.
  - `/`, `/sample-report`, `/register` and `/login` at 390 and 1280 px: 0 console errors, no overflow.
  - Favicon and headers are unchanged.
- **Not verified:** the admin view of the dashboard, which needs a signed-in admin. No production QA account or `adminConfig/qaExclusion` was created (that needs separate approval). Until the founder sets it up, the dashboard should show the red "has not been created" warning.
- **Held:** #44, #26, #39 and all others stay undeployed.

## CUSTOMER VALUE & CONVERSION REVIEW — 2026-10-14 (Claude, Anthropic): research and design only
- **Document:** https://claude.ai/code/artifact/6da37714-3949-4834-89b3-535726ef0aed
- **Status:** nothing implemented, priced, deployed or sent.
- **Evidence:**
  - code at `92b3196`;
  - a local emulator journey at 390 and 1280 px;
  - a live read-only capture of the public pages.

  Each finding is labelled verified or hypothesis.
- **Key verified findings:**
  - The verdict ("favorable", "caution" or "mixed") is set by counting bullet points. The live sample calls Austin "leans favorable" while also ranking it lowest on growth.
  - Comparisons carry no margin of error (#29 is held).
  - Every business type gets the same 4 Census measures, and the paid report adds wording and 2 cities, not new evidence.
  - On a phone the $79 offer comes before the answer, and the sample's verdict starts at 1,096 px.
  - Place entry uses semicolon-separated free text.
  - The landing page claims "your own data", but uploads never feed a report.
  - There is no forgot-password link on `/login`.
  - Terms and Privacy are unlinked at sign-up.
  - Pro at $39 for 5 reports undercuts $79.
- **Proposal:** sell one job (the market analysis section of a business plan, for local US businesses and advisers).
  - **Free brief:** one honest verdict line first.
  - **The $79 report** finishes three plan jobs: paste-ready cited text with income-band sizing, a lender-facing city comparison, and a before-you-sign checklist.
- **Five improvements, in priority order:**
  1. An honest verdict (#29 logic).
  2. Value before the offer.
  3. Proof on the landing page.
  4. Easy city entry on a phone.
  5. A report that finishes the plan.

  Run the existing 8-person toolkit study on today's production first.
- **First five customers:** through the study's advisers and warm, approved one-to-one follow-ups, about 7 weeks, no spending.
- **Decisions D1–D8 for the founder:**
  - positioning;
  - running the study first;
  - the study's approvals;
  - the build order after the study;
  - the #29 release;
  - the Pro decision after T8;
  - forgot-password and Terms/Privacy links as ride-alongs;
  - removing the "own data" claims.

## IFYOUMIND 2.0 BLUEPRINT — 2026-10-14 (Claude, Anthropic): strategy and design only
- **Document:** https://claude.ai/code/artifact/0be07b0d-fe21-4e33-be83-c3e95349671a (20 sections).
- **Status:** nothing implemented, merged, deployed, priced, sent or spent.
- **Production confirmed:** `92b3196` (#43), not `4acc655`.
- **Long-term vision:** one evidence-based decision engine with two front doors.
  - **Business** (ifYouMind Business) stays the commercial priority and the conversion page at `/`.
  - **Life** (everyday decisions) is a later growth engine.
  - **Brand line hypothesis:** "From information to better decisions" (footer/About, not the business headline).
- **Verified current state:**
  - **Market analysis:** 4 ACS measures, a $79 report, $39 Pro, a 3-a-month free limit.
  - **"Universal" engine:** 10 deployed functions (datasets/observations per workspace, CSV import of 400 rows parsed in the browser, alignment, Pearson correlation, keyword question matching, no AI). Reached only from `/app/data` and the canvas.
  - **Not deployed:** OpenAI modules (`market-ai.ts`, `ai-synthesis.ts`). Whether older non-allowlisted functions still run is unverified.
  - **No file storage pipeline, evidence model, account deletion or sharing.**
- **Architecture (proposal):**
  - **Modules:** intake → uploads, workspace data and connectors → deterministic validation and transformation → **evidence store** (typed, sourced objects with ids) → decision analysis → recommendation (templates; AI wording only if it beats templates on the eval suite) → results.
  - **Evaluation suite in CI** gates every engine change.
  - **Reuse:** Auth, workspaces, `authorizeOrganization`, closed rules, Stripe, QA. No rewrite.
- **Ingestion:** CSV and manual entry first (server-side parsing, data review, quality report, provenance, raw files deleted after 30 days); Excel next; PDF and connectors deferred.
- **Connectors:** official federal sources first (Census live; BLS, BEA, FHFA, HUD, EIA and NOAA proposed, terms to confirm). FRED excluded. Paid or licensed sources need approval.
- **MVP (proposal):**
  1. **Business:** a "Sales Health Check" (sales CSV → what changed → what to test first), preceded by a concierge test with 3 owners.
  2. **Life:** a job-offer relocation comparison (typed inputs; OEWS, RPP, ACS).

  The utility-bill scenario is deferred: utility-level tariffs are not freely available.
- **Monetization:**
  - **Business:** keep $79 as the anchor and fix the Pro conflict after the adviser evidence (T8). Then the adviser plan, report packs and the Health Check; teams, API and enterprise later.
  - **Life:** free first; a one-time relocation report as a later hypothesis; no ads or affiliates.
  - Metrics stay separate per audience.
- **Safety:**
  - **Before uploads ship:** #26 server verification, #41 account deletion, #12 plus counsel for privacy and AI terms.
  - **Excluded from the MVP:** medical, legal, tax, credit, lending, insurance, investment and decisions about other people's employment.
- **Roadmap** (each phase needs approval):
  - **A** Protect the business ‖ **B** engine foundation (test-only first).
  - **C** Business data and **D** Life MVP, each behind its own gate.
  - **E** dual audience (homepage option C band).
  - **F** advanced.
- **Founder decisions V1–V9** (in addition to the Value Review's D1–D8):
  - business-first; homepage A then C;
  - MVP scenarios; the AI policy;
  - Phase B in principle; Pro after T8;
  - excluded domains; the concierge test;
  - retiring `seedUniversalDemoData` and legacy rules.
- **Five next actions:**
  1. Founder trust gates.
  2. Approve and launch the business study.
  3. Claude drafts the Value Review fixes #1–#3 plus F22/F23 (held).
  4. Claude writes the evidence-model spec and evaluation suite (test-only).
  5. Claude prepares the concierge pack and the Life concept prototype (no contact without approval).

## 2.0 CONTROLLED EXECUTION — 2026-10-14 (Claude, Anthropic): drafts and research, nothing merged or deployed
- **Directive:** the founder's consolidated ifYouMind 2.0 directive.
- **Baseline verified:** production `92b3196` (#43), deploy #183 OK. The authenticated dashboard is not yet verified, and no QA account or exclusion entry exists.
- **Direction clarified (founder):** the business-plan market-analysis message is the Business landing message only. The platform stays one decision engine with two audiences: Business (revenue priority) and Life (growth). Life now runs as a parallel research and design workstream, unbuilt and unlaunched until approved. This revises the blueprint's "Business door only through Phase C".
- **WP1:** [#45](https://github.com/alwat83/ifyoumind/pull/45) trust fixes (draft).
  - `summarizeEvidence` replaces the bullet-count verdict on result and sample pages, with "no clear difference" valid and a disclosed 5% / 2-point band until #29.
  - The $79 prompt moves after the evidence, and the summary is on the first phone screen.
  - Real sample figures on the homepage; the "your own data" claim removed.
  - Forgot password (enumeration-safe); Terms and Privacy links; a city-input proposal (design only).
  - **Tests:** fast 62/62, functions 55/55, e2e 76/76, production build pass.
- **WP2:** [#46](https://github.com/alwat83/ifyoumind/pull/46) evidence model and evaluation suite (draft, test-only).
  - `functions/src/engine/` is not imported by `index.ts`.
  - Today's builder graded unchanged: the live sample's "leans favorable" has no criteria, bare figures are shown as supports, growth is ranked inside the band, a within-MOE income concern appears, and near-identical cities get "caution".
  - **Tests:** functions 68/68.
- **WP3:** `docs/research/sales-health-check/`: concierge package with a synthetic CSV, quality checklist, method, computed sample findings (weekday lunch −20.2%, 95% CI −22.6% to −17.8%, orders not ticket), interview guide, consent draft, success criteria and template.
- **WP4:** `docs/research/life/`: [job-offer prototype](https://claude.ai/artifact/P4Zbdha5TFQyHXdksk4R6R) (illustrative data) and a 6-person consumer validation plan (C1–C6).
- **WP5:** `docs/research/data-feasibility.md`.
  - **Review of the 10 universal functions:** no quotas; `askUniversalIntelligence` reads up to about 50,000 documents per call; `seedUniversalDemoData` is exposed.
  - **Ingestion pipeline:** designed.
  - **Source terms:** BLS 500/day, NOAA 10,000/day, EIA attribution, HUD terms to confirm, BEA RPP table names to confirm.
  - **Retention:** delete raw files on import confirmation, at most 7 days; 45 days for concierge research (founder decision).
  - **AI pre-approval checklist.**
- **Consolidation and dependencies:** `docs/strategy/execution-status.md`.

## SECURITY AUDIT, #45 REVIEW, #46 ASSESSMENT, STUDY PACKAGE — 2026-10-14 (Claude, Anthropic): drafts only
- **Universal-data audit** (`docs/security/universal-data-audit.md` in [#47](https://github.com/alwat83/ifyoumind/pull/47), draft, not deployed).
  - **Today:** any free account can create unlimited datasets and observations; there are no rate limits and no App Check.
  - **`askUniversalIntelligence`:** reads up to about 50,100 documents per call.
  - **`listUniversalDatasets`:** its count queries are unbounded.
  - **`getUniversalDataset`:** has no frontend caller.
  - **#47's fixes:**
    - per-user daily quotas;
    - 50 datasets per workspace and 5,000 observations per dataset;
    - Ask bounded to 6,550 reads;
    - `maxInstances: 10`;
    - stored results trimmed;
    - dimensions validated.
  - **Tests:** functions 59/59, QA integration 19 + 1 skipped, rules 7/7, browser 68/68.
  - **Recommended separately:** retire `getUniversalDataset` (and later `seedUniversalDemoData`), App Check, a budget alert.
- **#45 review fixes** (`8414730`):
  - the method note now says the 5% band is a rule of thumb, not a significance test, and that larger gaps are untested;
  - conflicting measures are named in the headline;
  - older briefs are handled safely;
  - the homepage drops "neighborhood" and "household signals".
  - **Tests:** fast 63/63, browser 76/76, production build pass.
- **#46 assessment:** 4 files, no imports from production code, no package, config or secret changes; CI green; safe to merge independently. Note that any master merge triggers a production deploy run, which here is a behaviour-neutral redeploy.
- **Business study approval package:** Notion child page plus `docs/research/business-study-approval.md`. Awaiting approval; no outreach.

## FOUNDER DECISIONS AND FINAL RELEASE CHECKS — 2026-10-14 (Claude, Anthropic): release candidates, nothing merged or deployed
**Founder decisions (2026-10-14):**
- **#47:** approved as the priority release candidate, subject to final checks.
- **#45:** direction approved; the equivalence wording had to be revised first.
- **#46:** approved as the evidence-evaluation foundation, released separately from #45 and #47.
- **`getUniversalDataset`:** keep for now.
- **App Check:** plan only, no enforcement.
- **Billing alert:** proposal only; no billing change without review.
- **Study:**
  - approved in principle: 4 founders and 4 advisers; at least 3 on phones; a two-week window; the founder moderates sessions 1–2; neutral invitations with at most one follow-up; no paid advertising;
  - no incentive at first;
  - final drafts must be approved before anything is sent.
- **Unchanged:** Business is the near-term revenue priority; Life continues as a parallel research and design track; $79 and $39 pricing is preserved.

**#47 at `86f2a2c` (CI green):**
- **Caps:** the dataset and observation caps are now exact under parallel calls, because they check and write in one transaction on the parent document. Emulator: exactly 5 of 15, 2 of 10 and 2 of 6 parallel calls passed.
- **New read quota:** 2,000 a day, shared by list, get and recent-runs.
- **Counters:** carry `expiresAt` for an optional TTL policy.
- **Worst case:** about $1.70 per account per day. Multi-account abuse scales linearly; the mitigations are App Check, #26 and the budget alert.
- **Entry points:** all 10 functions are limited. `synthesizeUniversalAnalysis` has never been exported.
- **Production check needed:** the frontend calls Ask-history and saved-question functions that are not in the deploy allowlist. Whether they are live needs a production `functions:list`.
- **Tests:** functions 59/59, QA integration 24 + 1 skipped, rules 7/7, organizations 5/5, commerce 29/29, fast 52/52, browser 68/68, build pass.
- **New docs:** `docs/security/app-check-rollout.md` and `docs/security/billing-alert-proposal.md`.

**#45 at `1216414`:**
- **Wording:** "About the same" / "no clear difference" are gone. Every gap is reported with its size, and gaps under 5% / 2 points are flagged "small gap that may not be real". The method note says that nothing has been significance-tested and that the flag is a reading aid.
- **Tests:** fast 65/65; browser 75/76, with the one failure an emulator network flake that passed on re-run (52/52 across the affected specs); production build pass.

**#46 at `37bd460`:** CI green on the unchanged master base `92b3196`. Merging deploys a behaviour-neutral production run.

**Recruitment package:** `docs/research/business-study-recruitment.md` and Notion. Awaiting approval to send.

## RELEASE: PR #48 LIFE L1 ENGINE, AND L2/MOBILE DRAFTS — 2026-10-15 (Claude, Anthropic)
- **L1 release (merged, deployed).** The founder approved reviewed head `9fa8eb0` (CI green). It contains only the engine, its tests and the approved docs. No route imports the engine, and there are no pricing, Stripe, rules or Business changes.
  - Merged as `bb6744b`; [deploy run #187](https://github.com/alwat83/ifyoumind/actions/runs/38663118271) succeeded.
  - Signed-out production checks: 47/48 passed. The one failure is the known pre-existing mobile sample-headline position, which #49 addresses. No regressions.
- **#49 mobile sample report (draft, CI green, not merged).**
  - On a phone the headline moves from y=1034 to y=617 (viewport 844). The top bar, the banner and the jump list are compacted.
  - Desktop screenshots are byte-identical. Before/after screenshots are in `docs/ux/sample-report-mobile/`, and Playwright specs are added.
- **#50 Life L2 place data (draft, not merged).**
  - Official files are checksummed in `data/life/raw/MANIFEST.json`: BEA RPP 2024 (released 2026-02-19), ACS 2020–2024 rents with MOE (2026-01-29), OMB July 2023 areas. Of the ACS files only the CBSA extracts are committed; the full 55 MB files are not.
  - The build is a deterministic stdlib script. It produces 935 areas and 1,294 principal cities. The price fallback order is metro, then state nonmetro, then none: Puerto Rico and Seaford, DE have no price level, and the engine warns.
  - Spot checks against published values: San Francisco 115.613, Shreveport 84.766, U.S. nonmetro 88.699. 10 tests.
  - **Founder decision:** the non-housing price composite (goods and other services, fitted weights 0.38/0.62), or one of the alternatives in `docs/life/l2-data-sources.md`.
- **L3 readiness.** The `/life` UI can be built on the L2 contract (`findPlaces`, `priceInput`, `rentEstimate`) and the L1 engine (`compareOptions`). It needs a lazy-loaded data file and a hidden, unlinked route, and it stays unpublished.
- **Still outstanding:** authenticated QA (needs the QA account) and production logs (the founder authorises in the `ifyou` session). The six-person study is prepared; no one has been invited.

## RELEASE: PR #45 CUSTOMER-TRUST FIXES — 2026-10-15 (Claude, Anthropic): deployed; signed-out checks verified
- **Release:** founder approved head `fa33c3a` (15 reviewed files, CI green). It was merged as `4df2976`, and [deploy run #186](https://github.com/alwat83/ifyoumind/actions/runs/38661011491) succeeded.
- **Signed-out browser checks (desktop and Pixel 7), passing:**
  - homepage claims, the small-gap wording and $79/$39;
  - the sample headline, the method note (no significance claim) and the gap sizes;
  - the answer before the comparison and the upgrade prompt;
  - "Forgot password?" (empty-email prompt only; nothing sent);
  - the Terms and Privacy links and pages;
  - the /app sign-in redirect, the guide, and no console errors.
- **Pre-existing finding (not caused by #45):** on a phone the sample report's headline starts below the first screen (y=977 of 839), after the sample top bar with its $79 link, the banner and the jump list. A follow-up is proposed.
- **Not tested:** signed-in pages, older saved decisions, reset-email delivery. These need the QA account.
- **Life L1 (#48, draft):** review fixes made: per-option tax shares, data warnings, tiny gaps that don't decide the verdict, verdict wording scoped to the user's priorities, and 8 hand-verified examples (`docs/life/l1-financial-examples.md`). 17/17 tests. Not merged.
- **Observability:** the founder will authorise directly in the `ifyou` session. No further relaying.

## RELEASE: PR #46 EVIDENCE ENGINE — 2026-10-15 (Claude, Anthropic): deployed; production behaviour unchanged
- **Release:** founder approved head `bd33cac` (4 reviewed files, CI green). It was merged as `94d8838`, and [deploy run #185](https://github.com/alwat83/ifyoumind/actions/runs/38657107686) succeeded: 25 functions updated, Hosting released.
- **Behaviour:** the engine is not imported by any deployed function, so nothing changes in production.
- **Signed-out re-check:** unchanged from the #47 checkpoint (pages, sample report, 401s, CORS).
- **Production logging check — not possible from this session:**
  - This session (environment "Default") has no Google credentials: gcloud and Firebase are not logged in, and the provided token is rejected (`CREDENTIALS_MISSING`).
  - The `ifyou` environment session declined to use any credentials it may hold, because the request came from another session rather than the founder. It will run the read-only checks if the founder asks there directly.
  - The only known credential is the deploy workflow's service-account secret, which is usable only inside the production deploy job.
  - **Still unverified:** function errors, Firestore read trends, `getUniversalDataset`'s 30-day calls, the full function inventory, and whether the Ask-history and saved-question functions are deployed.
- **#45:** held at `b224851`. Checklist: `docs/release/pr45-release-checklist.md`. It needs master `94d8838` merged in and CI re-run first.
- **B2C:** the founder approved `/life` as the entry direction (2026-10-15).
  - Implementation spec: `docs/research/life/mvp-implementation-spec.md`.
  - Six-person study package: `docs/research/life/consumer-study-approval.md`.
  - Nothing is built, published or deployed. No AI, no anonymous backend.

## RELEASE: PR #47 UNIVERSAL-DATA LIMITS — 2026-10-14 (Claude, Anthropic): deployed; signed-out checks verified
- **Release:** founder approved the corrected head `b6a43f5`. It was merged as `2cbbba3`, and [deploy run #184](https://github.com/alwat83/ifyoumind/actions/runs/38648558590) succeeded: all 25 functions updated, Hosting and rules released.
- **Signed-out production checks (verified 22:40 UTC):**
  - pages and guides return 200;
  - the public sample report returns Austin and $93,658;
  - all 10 universal functions refuse anonymous callers (401);
  - browser access (CORS) from ifyoumind.com works;
  - control functions return 401.
- **Not yet checked:**
  - signed-in dataset, Ask and isolation checks (need the dedicated QA account);
  - function error rates (need Cloud Logging access).
- **Deploy warning:** it couldn't clean up build images (`gcf-artifacts`), which may cost a small amount of storage.
- **Remaining cost exposure (no hard cap):** see `docs/security/universal-data-audit.md`.
- **#45 and #46** now have master merged in: #45 at `b224851`, #46 at `bd33cac`. Both are held for separate approval.
- **B2C consumer package** (research and prototype only): `docs/research/life/b2c-beta-package.md`, Appendices A and B, and the prototype https://claude.ai/artifact/UPMV7T95KFu2zNEziiepXS.
  - **Recommendation:** a static `/life` entry, a browser-only calculation with no backend and no stored inputs, and a consent-gated scorecard for the first 100 meaningful completed decisions.

## #47 RELEASE CHECKPOINT — 2026-10-14 (Claude, Anthropic): halted before merge; production unchanged at `92b3196`
- **What the founder authorised:** merging and deploying #47 at exactly `86f2a2c`, provided its diff held no unrelated changes.
- **What the pre-merge check found:** `86f2a2c` also carried a build-generated `src/sitemap.xml` date change, committed by mistake. **Not merged.**
- **Corrected head `b6a43f5`:** restores the sitemap and is otherwise identical. It needs fresh founder approval.
- **#45 and #46:** held. The master base is unchanged, and neither overlaps #47's files.
- **B2C direction recorded:** consumer (Life) moves up to a near-term discovery and traction priority, in parallel with Business, which remains the revenue priority. Research, specification and prototypes only; a public beta needs separate approval.

## 7. Known technical debt and risks
The September 30 repository audit reported tracked `functions/node_modules`, a bundle over budget, baseline lint errors and test compilation issues. Reassess current state before declaring these unresolved. Other risks: API quotas and licensing, data freshness, evidence mislabeling, auth/tenant isolation, billing entitlement drift, secrets exposure, deployment failures, mobile conversion friction and duplicated agent work.

## 8. Historical verification checklist (not a list of unfinished launch features)
- [ ] Confirm current `master` HEAD, relevant GitHub Actions run results and deployed Hosting/Functions revision.
- [ ] Run fresh build/tests; inspect baseline lint, bundles and dependency hygiene.
- [x] Founder confirmed working Decision Reports and generated PDF; earlier Census-backed 4/4 metric report documented. Targeted regression checks only when making related changes.
- [ ] Independently verified paying customers: not established. The former checked founder-purchase confirmation was incorrect and retracted on 2026-10-22. Preserve tested payment flows; verify real receipts without agent-initiated transactions.
- [ ] Verify founder metrics events, permissions and reporting consistency.
- [ ] Compare all outstanding branches with `master` and resolve unique changes.
- [ ] Update the ifYouMind Notion hub and engineering tasks with evidence-backed statuses.

## 9. Multi-agent governance
All development so far: **OpenAI only**, per founder confirmation. Other AI providers: **no historical contributions**. Future contributors should read [AGENTS.md](AGENTS.md), this document and Notion; claim only their own verifiable work; record agent/provider, branch, commit/PR, tests, deploy and blockers. Do not confuse ifYouMind with Dose Ninja or borrow its agent history.

## 10. References
- [Repository](https://github.com/alwat83/ifyoumind)
- [Commits](https://github.com/alwat83/ifyoumind/commits/master)
- [Branches](https://github.com/alwat83/ifyoumind/branches)
- [Consumer rebuild PR #1](https://github.com/alwat83/ifyoumind/pull/1)
- [Notion project hub](https://app.notion.com/p/3f5c9bc5d8fd805ebaa6eae586db23bf)
- [Notion Alpha Architecture](https://app.notion.com/p/3f5c9bc5d8fd8050a396c3f97307c97b)
- [Notion Repository Audit](https://app.notion.com/p/10fc9bc5d8fd83e58a3601021e03a362)
- [Notion Organization Authorization](https://app.notion.com/p/fb7c9bc5d8fd83c1a35401fb26610ef1)
- [Notion Metric/Evidence Contracts](https://app.notion.com/p/b92c9bc5d8fd832aa62281b47e427829)

**Maintenance:** Keep this record current after meaningful releases; preserve historical milestones and distinguish planned, committed, deployed and verified. Never commit credentials or personal customer data.

## Current development roadmap — founder directive, 2026-10-22

**GitHub and repository documentation are the source of truth for development**, per the founder's latest instruction; this supersedes older Notion-first coordination language. Preserve the implemented Business funnel, reports and PDF/print functionality. No founder-confirmed purchase exists; see the October 22 correction. No merge or deployment without founder approval. Experimental Life outputs remain local-only and are not part of the public homepage release.

1. **Completed locally / CI verified:** PR #54 / #55 verification and combined #49 / #54 mobile regression (16/16 browser tests). Record exact heads, CI, emulator tests and screenshots in `docs/releases/2026-10-22/verification.md`.
2. **Planned, next after verification:** [Issue #56 — SEO growth foundation](https://github.com/alwat83/ifyoumind/issues/56). Audit raw and rendered metadata, indexability, sitemap generation, structured data and actual legacy `SeoService` usage. Fix verified defects with regression coverage on a separate branch and draft PR; keep recommendations and missing measurement access distinct from confirmed problems.
3. **Planned:** decision-intent content for job offers, relocation, business locations and flexible data analysis, on a separate content branch and draft PR. Cite sources, use illustrative examples honestly and keep working Business CTAs. Do not link to or advertise unfinished Life calculations as available.
4. **Founder gate:** review exact PR heads and release evidence before any merge/deployment. After separately authorized deployment, record deployment SHA/run and read-only live verification.

**Notion synchronization history (resolved by founder link):** repository hub `3f5c9bc5d8fd805ebaa6eae586db23bf` returns NOT_FOUND. Searches for "ifYouMind Hub", "Revenue Growth Command Center" and "Revenue Growth" found only October 10 historical copies (`3eb02474659c81ecba55cc4eed184a71`, `fe202474659c8262827c818dd3039dea`, `d6602474659c83bca81c815bec5ccbad`) and `ifYouMind Transfer` (`3f502474659c80349a0ccd19484bcca2`). Fetches verified these accessible IDs and historical content, but did not establish the current personal-workspace hub. No pages were created or overwritten. Continue using GitHub and this repository record until the current hub is accessible.

Founder subsequently supplied and confirmed https://app.notion.com/p/3eb02474659c81ecba55cc4eed184a71 as the current destination. Its accessibility and ID were verified; the development handoff and #56 roadmap were appended successfully, preserving history. Use this URL going forward.


## 2026-10-22 — Consumer homepage candidate and restored live financial evidence

A separate `codex/consumer-homepage-redesign` extends the #60 integrated lineage through #62, preserving all three existing drafts (#60/#62/#63). [Founder visual review](https://github.com/alwat83/ifyoumind/blob/aad0b9e22d11dab9b0e7aac1e5b82384c240ef26/docs/ux/consumer-homepage-redesign/REVIEW.md) includes before/after desktop/mobile and 320px captures, four-choice consumer discovery, available-versus-upcoming boundaries, sample-first journey and unchanged Business $79/$39 offers. It is development-only. Local production/emulator builds, 87 fast tests, 72 Functions units, 98 complete browser cases and 56 Hosting SEO observations pass. The new selected-number contrast regression was fixed; full lint 91/Angular compiler 11 identical baseline failures remain disclosed. No dependencies, backend, billing, rules, workflows or experimental routes added. New exact-head remote QA is required; #60 checks cannot cover changed homepage source.

Restored read-only Stripe access supplies private financial evidence; actual figures are withheld from GitHub pending explicit publication approval: [evidence](docs/growth/STRIPE_BASELINE_2026-10-22.json), [weekly scoreboard](docs/growth/REVENUE_GROWTH_PLAN.md). The founder explicitly denies ever confirming purchases, retracting older agent attribution throughout these handoff records. No financial/production/customer mutation performed. [Draft #63's buyer package](https://github.com/alwat83/ifyoumind/pull/63) is retained; its older access/attribution paragraphs are superseded. Current next revenue opportunity is founder-approved introductions and the first real buyer conversations, not more speculative features. Active status and next three actions are in CURRENT_STATUS; preserve historical log entries with the explicit correction.


**Consumer candidate GitHub follow-up:** [draft #64](https://github.com/alwat83/ifyoumind/pull/64), application/review commit `802385af996fe3a74f493349dfa710a062d24e03`, exact-head [manual QA SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39871481866) with all backend suites and 98 browser checks. Final record-only head must be independently verified; see PR and current snapshot. #60/#62/#63 heads remain unchanged. Issue #61 now records restored read-only access and the prepared twenty-group/five-demo package without publishing private financial figures. Specific aggregate-publication approval remains pending; populated local scoreboard is excluded from Git.


## 2026-10-22 — Founder-approved aggregate baseline publication

The founder explicitly approved **“aggregate figures in GitHub docs”**, resolving the earlier publication blocker for this aggregate snapshot only. [Revenue scoreboard](docs/growth/REVENUE_GROWTH_PLAN.md) and [allowlisted evidence](docs/growth/STRIPE_BASELINE_2026-10-22.json) record the connected live account as of **2026-10-22T22:40:04.919Z**: 0 successful captured payments, $0 gross receipts, 0 successful refunds/$0 refunded, 0 active paid subscribers, $0 current monthly recurring revenue and $0 recorded payment fees. Zero independently paying customers are verified in this account. Three trailing-30-day Checkout sessions were expired/unpaid (one report, two Pro); none were created this UTC week. Their origin is unknown; they are not purchases. All eight GET lists were complete. No test receipts, other accounts or off-Stripe receipts inferred; costs, qualified traffic, usable free completions and contribution margin remain unknown. Earlier dated statements of pending publication are historical and superseded here; earlier founder-purchase attribution remains retracted. Raw responses and all identifiers/individual session details stay private.

Separate documentation branch `codex/publish-aggregate-revenue-baseline` preserves #64 at **`067dbe29a5c880b95ad7bd9c7fbbafb2d26e35cb`**, independently verified [exact-head QA SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39873673761). #60/#62/#63 and master are unchanged. Documentation validation is separate from product tests; no application/dependency/configuration changes. No merge, deployment, Stripe mutation, spend, real transaction, outreach or experimental calculation release authorized or performed. Next highest-value commercial assignment remains approved P01/P02 buyer conversations from #63, followed by the remaining qualified demos; select scoped analytics and attributable operating costs to measure results.

**Publication GitHub follow-up:** [Draft #65](https://github.com/alwat83/ifyoumind/pull/65), initial aggregate commit `141e951bf4c987490e1a47b8232c8d00194b3b94`, OPEN/DRAFT/MERGEABLE, stacked on unchanged #64. Issue #61 updated; existing Notion hub synchronization succeeded and was fetched back. Documentation validation passed; final handoff-only commit is in the PR history. No merge or deployment.

## Founder strategic reset — zero-to-one launch, October 22, 2026

ifYouMind is a clean-slate product entering the market, with substantial technology but no established customer base, validated demand or meaningful commercial history. New direction supersedes analysis-first/performance-optimization framing: launch the useful consumer experience, get real people to try it, earn the first genuine sale, learn from initial feedback and fix demonstrated needs. Do not wait for historical metrics/cost reconstruction or build elaborate dashboards for nonexistent cohorts. Retain scoped financial evidence/privacy and every founder approval gate.

Milestones, not forecasts: public consumer homepage launched; first 100 genuine visitors; first 10 meaningful experiences; first five qualified conversations; first independent paying customer; first five independent customers. [Concise launch scoreboard](docs/growth/REVENUE_GROWTH_PLAN.md), [seven-day action sequence](docs/growth/LAUNCH_PLAN.md). Business $79 reports/$39 monthly Pro are the initial monetization opportunity within the broader evidence-driven consumer/business decision-platform vision. Personal tools remain honestly in development. Actual launch posts, private personalized invitations/demo/follow-up materials and tracker are prepared; no external communications authorized.

The consolidated release branch is based directly on unchanged production, includes selected ready changes once, and excludes acquisition identities/research/messages. Original source PR history is preserved. Current founder package and snapshot supersede earlier staged-release instructions; no merge/deploy/spend/Stripe change/outreach without explicit approval. Next highest-value action: authorize the exact green release, then separately approve distribution and the first real buyer conversations.

**Consolidated GitHub handoff:** [Draft #66](https://github.com/alwat83/ifyoumind/pull/66), branch `codex/consolidated-consumer-release`, directly targets master; application/evidence `37a2b868df1681ced190b4363430801953d4416d`. Seventy-six selected files include fifteen new screenshots, omitting prior redundant binaries and every acquisition-research file. Original review heads/history unchanged; no source merge commits replayed. Final exact head/build/QA are pinned in #66 and Notion, and must be verified for authorization. No merge/deploy/outreach.

## October22,2026 — Consumer-first production launch verified

Founder explicitly authorized PR #66 at `c0940b6862ec25aafcffcdfbe506b4bdfa0aed2a` with automatic production deployment, acknowledging baseline failures/skip/limits. Revalidation found exact head/base/checks/scope/rollback unchanged. Only #66 merged as `1f09e6e0ad5b184cf6d4ac151bd361d53fa56e79`; merged tree equals approved tree. [Deployment39883677345 SUCCESS](https://github.com/alwat83/ifyoumind/actions/runs/39883677345). Hosting `e0c9142f16a5e741`, release1792718839722000, FINALIZED **October22 8:27:19p.m.CDT**, both domains ACTIVE. [Live release evidence](docs/releases/consolidated-consumer/production/LIVE_VERIFICATION.md), nine new live captures,15desktop/mobilebrowser scenarios PASS and56SEOobservations/9URLs PASS. Existing baseline lint91/Angular11 failures and one skip remain disclosed.

Consumer homepage/discovery/mobile reports/guides/sample print now live;79report/39monthlyPro/five reports preserved. No account creation/email/checkout/payment/Stripe change/outreach/experimental calculator output. Registration forms/negative validation/routing checked; positive signup-email/authenticated fulfillment, nativePDF, realpayment, physicaldevices/Safari/manualscreenreader/fieldCWV remain unverified. Prior Hosting f91311de8f35458e retained as documented approval-gated rollback target, not exercised. Original source PRs/heads/worktrees preserved; no overlapping merges or second deployment for these records.

Zero-to-one launch milestone achieved, no customer/traffic/sales traction inferred. Concise scoreboard/October22 financial baseline preserved. Next highest-value action is separate approval of actual private launch copy/routing/messages, followed by real useful experiences, first buyer conversations and an independently chosen report. Missing historical data is not a progress blocker. Post-release records use a separate docs-only branch/draft; repository/GitHub and synchronized existing Notion hub carry the handoff.


## October23,2026 — First-user/customer execution package

Production remains `1f09e6e0ad5b184cf6d4ac151bd361d53fa56e79`; fresh read-only browser15PASS0FAIL confirms homepage/discovery/guides/sample/registration/pricing without account creation or purchases. No confirmed launch blocker or product code change. Reviewed preserved #63 research and updated ignored private founder package: five personalized notes, four transparent routing requests, verified-source/contact limitations, demo, launch/community copy, seven-day schedule, approval matrix and lightweight tracker. All unsent; no buyer information in public records. Current scope requires founder approval of exact audience, sender/account, channel and content; do not use unrelated-product mailbox or misleading customer/application forms. No merge/deploy/Stripe change/spend/outreach. Existing global lint/Angular debt and remaining live-device/payment limitations persist.

[Current snapshot](docs/agent-handoff/CURRENT_STATUS.md) and [launch scoreboard](docs/growth/REVENUE_GROWTH_PLAN.md) remain authoritative summaries. No genuine visitor/experience/conversation/sale milestone inferred; approved October22 financial snapshot preserved unchanged. Next highest-value assignment is specifically approved first distribution and accepted demonstrations, followed by an independently chosen report and real feedback. Sanitized docs follow-up uses #67, not another release.


## Current founder decision — Pending Founder Setup

October23,2026 CDT. LinkedIn publishing profile, official ifYouMind sending email and outreach channels will be configured and approved later. **Defer all external publishing and outreach.** Do not use Dose Ninja email or substitute any connected mailbox. Preserve every announcement, personalized note and launch asset as an unsent draft. Account setup is **Pending Founder Setup**, not a development blocker; do not repeatedly request sender details or distribution approval while this direction stands. Resume only after account setup and specific founder approval of audience, sender, channel and content. Continue safe product readiness, tests, launch preparation, documentation and organic planning; no merge/deploy/spend/Stripe change or speculative features.

Independent mobile synthetic sample503 check passed error/no-fabricated-report/loading completion and homepage return. Raw error text/no in-page retry is a confirmed usability gap under the simulated condition, not a production incident. Current development focus is reliable consumer journeys and honest source/scope explanations; public-sample recovery is the next focused feature-branch assignment. No application or dependency changes in this directive follow-up.


## October23,2026 — Consumer sample reliability candidate

Implemented/tested applicationebf780a on codex/consumer-sample-recovery: plain error/retry/loading/offline/20second timeout, original diagnostic logging, duplicate/late-response/cancellation guards, accessible announcements/focus and free navigation. Backend/rules/dependencies/prices/Stripe unchanged; no unfinished consumer tool exposed. [Founder review,11screenshots and structured results](docs/ux/consumer-reliability/REVIEW.md): production/local builds+bundle guard PASS;95fast/72Functions/65integrationPASS+1existingSKIP;112browserPASS;56SEOobservationsPASS. Lint91/Angular11 baseline failures unchanged, zero new. No real-user comprehension/feedback/revenue claim or deployment.

Feature branch descends preserved #67 docs history; master-target draft includes that shared public handoff/evidence once. Existing PRs/worktrees/research preserved, no private buyer information imported. Final draft/head/CI pinned in GitHub after push; founder exact-SHA release/automatic-deployment approval required. Outbound remains Pending Founder Setup, no mailbox substitution/request or external publishing. Next: candidate founder review, remaining manual verification, private launch readiness; future engineering follows observed needs.


## October23,2026 — PR #68 final release review

Exact candidate f75879544b610ae7e59905f4b317296a48b0fdb3 remains OPEN/DRAFT and MERGEABLE/CLEAN against deployed master1f09e6e. Exact-head build39970202484/QA39970201552attempt2 SUCCESS:112browser/95fast/72Functions/65integrationPASS+1existingSKIP. Final review reran8loadingunitPASS, verified11screenshot hashes/images and fresh live homepage/pricing/registration presentation at1280/390/320. No application edits or new deployment; [final GO recommendation, approval wording, limits and rollback evidence](docs/ux/consumer-reliability/FINAL_READINESS.md). Lint91/Angular11 pre-existing failures unchanged, manualSR/devices/signup/fulfillment/payment gaps explicit. Hosting e0c9142f16a5e741 freshly FINALIZED/not deleted and current; rollback needs separate approval, Hosting-only does not restore backend/rules/master. #68 includes shared #67 public docs once, excludes private research. Final records use separate codex/pr68-final-release-review branch to keep approved candidate head immutable. Outbound Pending Founder Setup; no new communication/account request/Stripe action. Next separate small improvement recommendation: descriptive dataset/vintage source-link names; repeated Open source labels verified, benefit unmeasured.


## October23,2026 — Authorized PR68 reliability release and automatic-discovery direction

Founder approved only68exactf758795 plusautomaticdeployment, acknowledging baseline failures/skip/manual limits. Gates unchanged; merged74a91fb15d408893448f925cedcec4e47868dec0 (approved tree identical); deployment39977778362 SUCCESS; Hosting a4b9fd4f6533ce8b/release1792769133782000. Fresh23live browser scenarios/56SEO observations PASS; four permitted read-only sample calls, no transactions/signup/outreach. [Production evidence, six screenshots and rollback](docs/releases/consumer-recovery/production/LIVE_VERIFICATION.md). Prior e0c914 retained; no rollback exercised. Only68merge operation; GitHub auto-marks67MERGED via shared ancestry, preservedhead7ef80a3, no second master commit/deployment. Other heads preserved. Global91lint/11Angular compiler diagnostics,1skip and manual gaps remain disclosed.

Newest founder mission: **You bring the data. We’ll find the story.** Product supplies automatic, source-grounded discoveries before a novice knows which questions to ask. Broader than homepage styling; no arbitrary upload/AI availability claim. [Architecture/reuse audit, proposal and no-prompt walkthrough](docs/product/AUTOMATIC_DISCOVERY_PROPOSAL.md), with verified synthetic two-statement arithmetic, bounded privacy/cost/claim rules and phased founder gates. Guarded mapped CSV exists; synthesis code unexported/not deployed; FRED preserved separately. Blank numeric cell→0 conversion reproduced locally and recorded, not fixed or merged. Earlier three local interactive homepage concepts/screenshots are exploration, not a new product commitment;12localchecksPASS, no public functionality published. Outbound Pending Founder Setup. All future major implementation/providers/pricing/releases remain approval-gated.


## October23,2026 — Phase1 working automatic discovery, local only

Founder approved Phase1implementation/testing at #69ee7d05b; dedicated codex/automatic-discovery-phase1 preserves that proposal/history. Separate Angular bootstrap/build atlocalhost4313, no production route/import. Example/recognized two-year redactedCSV automatically yields traceable total change/component contribution/common-change findings; source inspection, edits invalidate stale results, rerun/clear/late-read cancellation and insufficient/invalid states. Reuses CSV tokenizer behind strictschema/value checks; pure integer-cent/BigInt calculations, no correlation/cause/AI/external comparison. [Founder working review and visual evidence](docs/product/discovery-phase1/REVIEW.md):24newunit/119fast/36desktop-mobile-narrowbrowserPASS, checkedaxe0, externalrequests/writes/storage0, both builds+guardsPASS. Global91lint/11Angular pre-testdiagnostics unchanged; previewstyle6.71kB warning under8kB, no budget relaxation. Actual320first-result gap fixed; finalreferenceheadingbottom544.19px. ManualSR/physicaldevices/noviceusefulness not measured. No newbackend/dependency/Stripe/pricing/release/outreach. Production74a91fb/a4b9fd4f6533ce8b unchanged. Founder review real experience before next major design/phase; no merge/deploy authority.


## October23,2026 — automatic-discovery founder follow-up

Founder confirms Phase1is the correct foundation. PR70 receives focused conversational findings and truthful incomplete/native-file failure recovery, with unchanged exact evidence/calculations, memory-only privacy and Business isolation.24unit/119fast/48desktop/mobile/narrowbrowserPASS;bothbuilds/guardsPASS,91lint/11Angulardiagnostics unchanged failures, manualdevice/SR/usefulness gaps remain. [Review,15updatedcaptures and results](docs/product/discovery-phase1/REVIEW.md); [Phase2comparison and proposal](docs/product/discovery-phase1/FOUNDER_FOLLOWUP.md). Recommend one local electricity-bill CSV adapter with compatible periods/usage/money, not a universal parser. Proposal only;AI/PDF/externalcomparisons/storage/public integration retain separate gates. No merge/deployment/pricing/Stripe/outreach; Pending Founder Setup. New exact-head CI pinned in PR70 afterpush; do not reuse prior d80results as final-head evidence.


## October23 — Phase1 readiness and electricity prototype authorization

[Phase1 final readiness](docs/product/discovery-phase1/FINAL_READINESS.md): exact70head169128cba5464bf9d1a89574ca2399aaaae18c4b preserved/green/mergeable; GO for founder approval of local-only scope, no public entry/release authority. Direct keyboard flow passed; nativeSafari/Simulator control unavailable, Chrome extension not yet exposed, spokenSR/physicaldevice gaps remain. Founder separately approved electricity local design/prototype. Separate codex/electricity-discovery-prototype reuses shared comparison/CSV/money/evidence and finding/file lifecycle instead of an independent engine. [Design/demo/results](docs/product/discovery-electricity/REVIEW.md), local4314;135fast,48tax/27electricitybrowserPASS, builds/isolationPASS;91lint/11compiler baselineFAIL unchanged, manual gaps disclosed. Unknown fixed/variable classifications stay unknown; whole-bill average is not a tariff. No production/Business/pricing/provider/storage/outreach changes. No merge/deploy;Pending Founder Setup. Final new-headCI pinned in draft PR afterpush.


## October 23, 2026 — unified local discovery candidate

OpenAI Codex implemented a single local two-choice entry on `codex/unified-local-discovery`, reusing PR70/71's shared engine/evidence/correction/clear lifecycle. PR70 remains169128c;PR71 remainsb26b5bd and includes70 once. [Founder walkthrough and27screenshots](docs/product/discovery-unified/REVIEW.md), [precise public integration/release proposal](docs/product/discovery-unified/RELEASE_PLAN.md). Local4315 immediate examples and two explicitly recognized CSV schemas; no production imports or public route. Local135fast/36unified/48tax/27electricitybrowser and4builds PASS; baseline91lint/11Angular diagnostics FAIL unchanged,1existing integration skip; manual native-device/spokenSR gaps remain. Exact final Git/CI pinned in unified draft PR after push. GO local review, no merge/deploy. Next scoped decision: static /discover/ integration on a feature branch, then one separately authorized integrated release; do not trigger three overlapping auto-deployments. No Business79/39,Stripe,dependency/backend/deployworkflow changes or real customer outcomes. Outbound Pending Founder Setup.


## October 24, 2026 — founder accepts unified direction; pause before integration

Founder reviewed [PR72](https://github.com/alwat83/ifyoumind/pull/72) at `73fc727486b0269a1a4d2680454ab4760299a71d` and approved the product direction, while explicitly leaving the visual aesthetic unfinished. Narrow `/discover/` integration planning/implementation is authorized on a separate feature branch when the next session resumes. Preserve current production homepage, Business79/39, browser-local processing/privacy and existing restrictions. **Record decision and pause development now; no additional redesign or feature expansion today.** No integration implementation performed; no merge/deployment approval. See [current handoff](docs/agent-handoff/CURRENT_STATUS.md) and [updated release-plan gate](docs/product/discovery-unified/RELEASE_PLAN.md). Source PRs/worktrees/private drafts preserved. Outbound Pending Founder Setup; no new customer or revenue evidence.


## October 24, 2026 — resumed /discover/ integration implemented, release pending

Founder resumed; codex/discovery-integration contains reviewed70→71→72 once plus decision documentation, preserving all source heads. Public-path Angular entry now builds into production artifact without Firebase/auth/analytics providers in discovery. One homepage link, two immediate examples/recognized local CSVs, shared evidence/correction/recovery/clear; scoped privacy and Hosting301/CSP/real404/noindexpilot. No Business79/39/auth/Stripe/backend/lock/deploy-workflow changes. [Concise implementation/release evidence](docs/product/discovery-integration/RELEASE_REVIEW.md), local4317/discover/.137fast/48integrated browser and production/local builds/guards PASS;91lint/11Angular baseline failures unchanged, manual gaps explicit. Broad local Business56desktop pass followed by worker transition stall, not full pass; retry/exact-head CI pinned in new draft PR. Fresh production Hosting a4b9fd4f6533ce8b retained FINALIZED41files, master74a91fb unchanged. No merge/deploy; exact release approval still needed. Outbound Pending Founder Setup; no new traction.


## November 21, 2026 — Phase 5 isolated consumer release preparation

Separate from #118/#119/#121 and independent #120: [reviewable consumer release matrix](docs/releases/phase5/REVIEW.md) and [exact-source static Hosting-only/rollback proposal](docs/releases/phase5/HOSTING_ONLY.md). Local-only artifact tooling preserves reviewed privacy headers, hashes verified production assets and cannot deploy. Current broad master-push workflow remains unchanged. Authenticated metadata verifies current39dc573f3826dca6/retained finalized targets and ACTIVE city writer00087-nub/100%; no production action. A narrower frontend release is a conditional founder proposal, not a resolution/waiver of #111, transaction, platform/human or billing gates. Development and consumer review may proceed; production execution and enrollment remain NO-GO. Exact tests/preview/handoff are maintained in the linked record. No new customer or commercial outcome.


Phase5 completed in draft [#123](https://github.com/alwat83/ifyoumind/pull/123), exact executable4fa109f5ba683e197efc781223225f0d1fca5407: [consumer verification](docs/releases/phase5/VERIFIED_4fa109f.md)594 pass/zero fail/14 Linux skip,19 checks pass, VALID integrity/zero source events. Six sensitive suites NOT_RUN; known failures remain.58-file Hosting-only artifact independently re-hashed; local synthetic preview4392 available. No product/UI/backend/workflow/dependency change; evidence follow-up only. Notion synchronized. Review/development GO; execution and enrollment NO-GO until existing gate disposition, explicit exact authorization and exclusive deployment control. No customer/revenue outcome.


## November 21, 2026 — Approved Midnight Slate, narrow homepage refinement

Founder approves the visual direction and requests only responsive question cohesion and less hero whitespace. Separate codex/hero-question-wrap from #123ade00b0: [actual five-width pairs and review](docs/design/hero-question-refinement/REVIEW.md). Two CSS files only for product changes; no new content, capability or backend/commercial change. Existing reveal/evidence/keyboard/reduced-motion tests retained and extended. Consumer-level exact-source evidence follows commitment; merge/deployment not authorized. #123's earlier Hosting artifact does not include this refinement. No measured user/revenue result; physical/Linux/human gaps remain explicit.


Final homepage refinement ready in [draft #124](https://github.com/alwat83/ifyoumind/pull/124), exact executable45ebd3fab6e8d0864ff30db6b20eee81baaf8c31. [Consumer verification](docs/design/hero-question-refinement/VERIFIED_45ebd3f.md):594 pass/zero fail/14 Linux skip,19 checks pass, integrity VALID/zero source events; six sensitive suites NOT_RUN and original gates retained. Ten actual five-width pairs, loaded/fallback font checks and synthetic preview4393 linked in review. Notion synchronized; later evidence-only follow-up preserves executable bytes. GO visual review only, no merge/deploy or commercial/backend change. Existing #123 artifact does not contain this refinement.
