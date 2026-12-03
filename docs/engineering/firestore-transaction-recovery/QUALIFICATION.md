# Application-client streaming qualification — December 2, 2026

OpenAI Codex. Branch `fix/firestore-transaction-recovery`, continuing `93e54ca0c25944248ab4809e68110b820197f63d` from PR164 base `7def134ce293c20aa3992d76d2c4929f982e5071`.

**NO-GO: the client-wide code-aware streaming option fails broader qualification. No application integration was performed.** The founder authorized controlled qualification and integration conditional on success. This report supersedes the earlier recommendation to consider the isolated option for integration; its original24 transaction passes remain valid but insufficient. Do not integrate the option as a production recovery fix.

## Actual application client and scope

The new focused diagnostic constructs Firebase Admin13.5.0 clients with public `initializeApp`, `getFirestore(app)` and `Firestore.settings({gaxServerStreamingRetries:true})`, the same Admin factory and Firestore class used by the application. It is not limited to a raw Firestore SDK constructor. Application startup currently uses `admin.initializeApp()` and the shared default `getFirestore()` instance throughout its commerce, entitlement, query and transaction code. Applying the flag there would affect ordinary queries too.

The client talks only through a loopback gRPC proxy to a randomized synthetic subtree of `demo-ifyoumind`. No credentials, cloud endpoints, API providers, real billing or customer data. Existing emulator-only/credential guards are reused. Dependencies remain unchanged: Admin13.5.0, Firestore7.11.6, GAX4.6.1, grpc-js1.14.0, CLI13.35.1/emulator1.19.8. Qualification used Node22.23.2 (the Functions engine); prior transaction proof used Node20.20.2. No speculative installation or dependency matrix was repeated.

## Results

[Sanitized receipts and baseline hashes](QUALIFICATION_RESULTS.json). Original transaction [RESULTS.json](RESULTS.json) and [root-cause handoff](HANDOFF.md) remain historical evidence, not an integrated-app pass.

| Contract | Code-aware Admin client | Legacy Admin control / interpretation |
| --- | --- | --- |
| Document reads, getAll ordering, missing document | PASS | No control rerun needed |
| Collection query + aggregate count | PASS | No control rerun needed |
| Pagination and unique completion | PASS | No control rerun needed |
| Empty query/aggregate/stream completion | PASS | No control rerun needed |
| Ordinary query stream ordered completion | PASS | No control rerun needed |
| Pre-response retryable document/query errors | Both PASS | No control rerun needed |
| Terminal query codes3/7 | Both PASS; one request each | No indiscriminate Code3 retry introduced |
| Partial-response query recovery | **FAIL: `a,a,b,c,d,e,f`** | **PASS: `a,b,c,d,e,f`** through identical proxy fault |
| Cancellation before first response | FAIL: upstream RPC remains active past2s cleanup check | Also FAIL on legacy; not established as a candidate-introduced regression |
| Cancellation after a real row | FAIL: upstream RPC remains active past2s cleanup check | Also FAIL on legacy; not established as a candidate-introduced regression |
| Short public RPC/GAX budget as whole-read deadline | FAIL: total read outlasts5s probe (~8.6s), despite100ms RPC deadlines reaching proxy | Legacy timed out at12s; not a newly proven candidate-only regression. GAX budgets do not establish an end-to-end Firestore query deadline because SDK retry/backoff also applies. |
| Original eight transaction safety contracts | Existing24 passing cases reused | No rerun: candidate failed streaming qualification first |
| Integrated application transaction diagnostic, commerce and entitlements | **NOT_RUN** | No application configuration changed; running those would not qualify the failed streaming candidate |

First complete attempt: nine passes, two failures, one timeout cancellation. This was a12-case harness before separate midstream-cancellation coverage was added. Its late deadline-promise metadata was initially mislabeled PASS after TAP cancellation; the true TAP cancellation is preserved, the incorrect row is excluded, and the reporting lifecycle was corrected. Initial proxy bookkeeping also retained normal completed calls; it was corrected to remove completed RPCs before judging resource cleanup. Assertions were not softened.

Final targeted candidate run: **0 pass / 4 fail / 0 cancelled / 0 skipped**, covering partial query, both cancellation positions and the whole-read budget probe. Paired legacy control: **1 pass / 2 fail / 1 timeout cancellation / 0 skipped**. A final client-observed midstream control (waiting until the Admin client actually receives row `a` before destroying its stream) also confirmed **1 pass / 1 fail / 0 cancelled / 0 skipped**: legacy partial recovery passes, legacy midstream cancellation fails. The final candidate run uses this same stronger client-observed progress condition. These are selected contract areas, not repeated complete-suite passes. Nine successful normal/error contracts were reused instead of rerun. The final diagnostic declares13 contract cases in total, with its JSON marking targeted subsets explicitly.

No successful integrated configuration exists, so the requested three independent successful integration sessions are **NOT_RUN**, not silently substituted with the earlier isolated transaction sessions. No browser suite or full release gate was repeated. Existing approved application QA is preserved, not relabeled as validating a new transport.

## Confirmed incompatibility and source explanation

The proxy first forwards a genuine emulator query row, then injects UNAVAILABLE14. The code-aware client silently retries the original request, returning the first row twice while completing successfully. The legacy Admin client through the same fault returns the exact six unique rows. The regression is not fabricated data, a failed assertion to waive or an application write artifact.

Installed GAX4.6.1 `build/src/streamingCalls/streaming.js`, `newStreamingRetryRequest()`, forwards data immediately and retries `this.argument` after a retryable error unless a `getResumptionRequestFn` is supplied. The generated Firestore query configuration does not supply a cursor-resumption function. Firestore7.11.6 `build/src/reference/query-util.js` normally owns safe partial-query resumption: it advances with `startAfter(lastReceivedDocument)` on a surfaced stream error. The lower code-aware engine instead hides that error/restarts the original query, bypassing Firestore's cursor logic. Result: duplicate successful query output.

The earlier benefit remains real: this code-aware engine lets original transaction ABORTED10 reach the SDK runner instead of masking it with closed-ID code3. That benefit does not justify breaking ordinary reads. The new GAX implementation also assigns the underlying stream's `cancel` method to its wrapper without binding it; grpc-js `cancel()` reads `this.call`. This is an additional source-level cancellation concern, but the measured public Query.stream cancellation failure also exists with legacy, so no candidate-only attribution is asserted for those tests. No private runtime patch was applied to investigate it.

The deadline probe deliberately has no successful `Promise.race` or test-side fake deadline. RPC deadlines are visible in the proxy, yet total elapsed time includes independent SDK retry/backoff. Timeout/cleanup failures remain failures. Forced cleanup happens only after the recorded assertion outcome, rejects further fixture RPC attempts and cannot satisfy the tested cancellation assertion. Test timeouts are recorded as cancellation, never a passing contract.

## Why integration stops here

No production startup/settings change was made; the smallest proposed one-line application flag would introduce a confirmed data-integrity regression. Deduplicating query results in application code, broadly retrying code3, hiding errors, bypassing the fault, weakening uniqueness assertions or disabling diagnostic failures are not acceptable remedies.

A per-method retry configuration may affect resumption, but would not establish the cancellation/deadline contracts; it is not a verified solution and has not been applied. An SDK/GAX repair would need to preserve cursor-aware retry ownership, binding/cancellation propagation and end-to-end liveness without weakening bounded whole-transaction recovery. A private monkey patch/fork creates maintenance and upgrade risk; no such modification is authorized by this evidence. A new dependency candidate needs a specific supported fix and compatibility rationale, not another speculative version matrix (the previously rejected upgrade/REST results are reused).

Recommended next assignment: identify an upstream-supported transaction-read-specific correction or a supported GAX/Firestore release fixing both abort propagation and partial-stream recovery, document its dependency/maintenance impact, then qualify it before application integration. If that requires a dependency change or unsupported internals, present the concrete justification and risks before proceeding with that alternative, as the founder directed. Do not force the known unsafe flag into PR164 merely to make the original eight tests green.

## Exact files and preserved safeguards

- `test/diagnostics/firestore-streaming-contracts.cjs`: Admin-client qualification, synthetic query faults, explicit legacy comparison, strict ordered uniqueness, bounded cleanup checks, deadline probe and truthful per-case/TAP reporting. Outside existing ordinary test globs; no workflow or existing release-gate change.
- `QUALIFICATION.md` / `QUALIFICATION_RESULTS.json`: this rejection, true failures/limitations, source rationale and32 approved-image hashes. `HANDOFF.md` links this newer decision while preserving prior evidence.

All32 approved PNGs were byte-compared again to `7def134c` and remain unchanged. Application code, original strict transaction diagnostic, package/lock files, billing/enrollment configuration and all existing CI gates remain unchanged. No production credentials/data, paid calls, merge or deployment. No application transaction changes, so no new committed billing/report-credit/entitlement effects exist; prior commerce evidence remains historical. No claims of commerce safety under an integrated new transport are made.

**NO-GO for application integration and release.** This task's qualification decision is complete; the production recovery blocker remains unresolved. ChatGPT retains final integration review and comprehensive CI once a qualified replacement exists.
