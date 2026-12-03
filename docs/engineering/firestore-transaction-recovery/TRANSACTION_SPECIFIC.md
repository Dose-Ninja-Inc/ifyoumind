# Transaction-specific recovery resolution — December 3, 2026

OpenAI Codex; branch `fix/firestore-transaction-recovery`; investigated from `784a2d3fb31a7fd0c15e1bc710a50bc0146d2bbb`. This is a completed configuration-boundary investigation and architecture proposal, **not a recovered application or release candidate**.

**NO-GO for application integration or production release. No supported high-level transaction-specific correction was identified in the installed dependencies or the upstream material reviewed.** Stop here rather than applying an unsupported workaround. The rejected global streaming flag remains absent from application configuration.

## Supported configuration boundary

Installed versions remain Firebase Admin13.5.0, Firestore7.11.6, GAX4.6.1, grpc-js1.14.0 and retry-request7.0.2. No installs, version experiments, patches or forks.

| Investigated route | Finding / disposition |
| --- | --- |
| Transaction `get` / `getAll` / `runTransaction` options | Public `ReadOptions` has fieldMask; transaction options have readOnly/readTime/maxAttempts. No per-read GAX CallOptions or retryRequestOptions parameter. maxAttempts only bounds the whole transaction after an eligible error reaches it. |
| Static per-method `clientConfig` | GAX constructSettings supports retry codes/backoff/timeout. It does not carry arbitrary retryRequestOptions into CallSettings. Disabling retry codes does not disable retry-request's separate pre-response attempts. No request-aware predicate distinguishes transactional versus ordinary reads at this boundary. |
| Top-level or method-shaped Firestore settings | Settings' index signature is not proof of runtime forwarding. Firestore createCallOptions copies headers (and explicit internal retry codes), not settings.retryRequestOptions or method.retryRequestOptions; requestStream constructs these options internally. |
| Low-level generated v1 client CallOptions | GAX accepts `{retryRequestOptions:{noResponseRetries:0}}` at call time with the legacy engine. High-level Transaction does not expose that boundary. Using v1 directly would require owning transaction lifecycle, serialization, retries and commit ambiguity: an architecture change, not a setting. |
| Isolated high-level client | Public Firestore constructor supports a separate client and preferRest. A separate *unchanged gRPC* client retains the defect. There is no public per-transaction transport switch on the existing shared client. A dedicated REST client requires explicit routing of complete transactions and same project/named database identity. Prior global REST rejection remains valid. |
| Public gRPC interceptor workaround | Not qualified or implemented. Installed GAX grpc.createStub only forwards grpc./grpc-node. option keys, not an interceptors array. More fundamentally, fabricating metadata to change GAX's no-response classification would depend on undocumented event-order behavior. A public gRPC API does not make such a cross-layer workaround a supported Firestore recovery contract. |
| Dedicated code-aware transaction client | Would isolate ordinary queries, but transaction queries/aggregates and partial batch reads still need correct resumption. The rejected engine's duplicate-row behavior is not cured by separating clients. Not an approved fix or recommended shortcut. |

Source anchors in the installed packages: Firestore `build/src/index.js` createCallOptions/requestStream; `types/firestore.d.ts` ReadOptions/ReadWriteTransactionOptions; GAX `build/src/gax.js` constructSettings/CallSettings, `streamingCalls/streamingApiCaller.js` call-time forwarding, `streamingCalls/streaming.js` setStream; retry-request `index.js` onResponse; GAX `build/src/grpc.js` createStub. These sources were read only. No private function was replaced or called to modify a client.

## Upstream review

Checked the public issue and comments through the GitHub connector on December3:

- [Matching open issue #9693](https://github.com/googleapis/google-cloud-node/issues/9693): same ABORTED-to-INVALID_ARGUMENT masking. Open status observed; not a released correction.
- [Unreviewed local patch proposal](https://github.com/googleapis/google-cloud-node/issues/9693#issuecomment-6339444936): set noResponseRetries=0 inside Firestore.requestStream only when request carries transaction/newTransaction. This targets the correct boundary and leaves ordinary streams unchanged, but modifies SDK internals. Its author explicitly calls it unreviewed, reports different newer versions, uncovered paths and changed transient-attempt budgets. Reported18/18 tests and private integration are **external claims, not ifYouMind verification**. No patch applied.
- A second retrieved comment, [maintainer-review supplement](https://github.com/googleapis/google-cloud-node/issues/9693#issuecomment-6817642298), asks for a supported override/release and states “Local draft; not submitted” in its body. Treat it as a retrieved proposal, not maintainer endorsement or evidence that our current dependency stack is fixed. Its different version list is not substituted for this worktree's versions.
- [GAX retry overhaul #1653](https://github.com/googleapis/gax-nodejs/pull/1653) describes the alternate newStreamingRetryRequest engine already present in the installed source; it is not evidence of a distinct fix for this application. [#1578](https://github.com/googleapis/gax-nodejs/pull/1578) concerns empty retry-code handling in that engine, not the legacy no-response branch. Neither justifies reenabling the rejected flag.
- [retry-request timeout proposal #9707](https://github.com/googleapis/google-cloud-node/pull/9707) addresses failing to forward an error after totalTimeout, not transaction abort masking or Firestore cursor resumption. No upgrade inferred from it.

Focused searches for PRs referencing9693 and Firestore abort titles found none. Search scope is not an exhaustive proof that no future/upstream fix exists; it establishes that no specific supported release/backport was found to qualify now. No issue/comment/PR was posted or administratively changed.

## New focused verification and reused evidence

Command (Node22.23.2):

```sh
node --test test/diagnostics/firestore-retry-configuration.cjs
```

**4 PASS / 0 FAIL / 0 skipped:** three public constructSettings probes show BatchGetDocuments, RunQuery and RunAggregationQuery retry-code overrides take effect while the proposed noResponseRetries method property is not forwarded; one public CallSettings probe confirms the same option exists at the lower call-time boundary. No clients, network, credentials, emulators or paid calls. This is configuration evidence only, not transaction safety qualification.

Reused unchanged: original24 passing transaction safety cases at93e54ca0; broader failed streaming/legacy comparisons and cancellation/deadline receipts at784a2d3, linked in [QUALIFICATION.md](QUALIFICATION.md). No successful application tests, broad dependency matrix or browser suite rerun. No new transport candidate exists to justify another emulator run. Original strict assertions and rejected diagnostics remain intact.

| Required safety contract | Current evidence / unresolved status |
| --- | --- |
| Original ABORTED; bounded whole-transaction retry; exactly-once effects | Earlier isolated flag passes remain historical. Installed default still has documented masking; no integrated fix. |
| Query uniqueness; partial-response recovery | Legacy control passed; global alternate engine failed duplicates. No deduplication or altered assertion. |
| Cancellation before/after first row | Existing failures in both arms remain **UNRESOLVED**, not passing. |
| End-to-end deadline/resource cleanup | Existing whole-read budget failure/legacy timeout remain **UNRESOLVED**; RPC budget alone is insufficient. |
| Ambiguous commit | Prior isolated diagnostic shows one real commit and no callback replay after lost reply; reused, not proof of any new architecture. Never retry generic code3 or ambiguous commits. |
| Commerce/entitlements/report credits | No application changes or new committed effects. New architecture's commerce qualification **NOT_RUN**. Earlier commerce QA cannot establish safety of an unimplemented transport. |

All32 approved visual PNGs byte-compared against7def134c and unchanged (see new check below / preserved hashes in QUALIFICATION_RESULTS.json). Backend, packages/locks, release gates, billing/enrollment and production configuration unchanged. Production was not accessed; no live-status claim.

## Viable alternatives and decision

1. **Recommended: upstream-supported transactional-read correction/backport.** Ask maintainers to place code-aware/no-response retry ownership at the request-aware Firestore boundary, preserving ordinary query resumption. Require a concrete supported release and compatibility evidence before a narrowly pinned change. Lowest long-term application maintenance burden; blocked on upstream support/timing. No outbound communication performed in this assignment. A privately vendored version of the proposed patch is not this option and needs separate authorization.
2. **If an immediate independent path is needed: authorize isolated qualification of a dedicated high-level REST transaction client, initially document-read-only.** Keep ordinary reads on current gRPC client, move complete transactions as units, bind every reference/query to the same verified named database and client, retain operation receipts/idempotency and bounded callback attempts. Reuse the prior four REST transaction passes; do not reinterpret its partial-query/deadline failures as fixed. Qualify document/getAll partial responses, transient/terminal faults, lazy/read-only transactions, commit ambiguity and liveness before any integration. Transaction query/aggregate callers cannot silently fall back outside the transaction; route support must be explicit or unsupported operations rejected. Maintenance: duplicated client lifecycle/config/auth parity, reference routing and a deliberately limited transaction surface. **Proposal only; not yet a qualifying replacement.**
3. **Public v1 transaction adapter:** per-call retryRequestOptions can target exact methods/requests without altering normal streams. Requires application-owned begin/read/rollback/commit state machine, cursor handling, retry budgets and serialization; highest correctness and maintenance risk for commerce. Consider only if upstream support and dedicated high-level transport are unavailable. No implementation authorized by this report.

No alternative currently satisfies all requested safety contracts. Do not waive cancellation/deadline blockers. The next qualification should measure against the retained legacy behavior and report inherited failures separately from new regressions; release treatment of those inherited defects remains explicit.

## Exact restart checkpoint

Work is limited to this report, the four-case offline probe and handoff/current-status/history links. The commit containing this file records the exact source checkpoint; no runtime integration. Stop after committing/pushing this evidence and synchronizing the existing Notion hub. Next three actions, in order: (1) founder/ChatGPT select upstream-supported resolution versus authorize isolated dedicated-REST qualification; (2) qualify only that concrete candidate against retained strict faults and affected commerce/entitlement flows, keeping existing failures explicit; (3) freeze a successful integration candidate for comprehensive CI and separate release review. No merge or deployment authorization exists.
