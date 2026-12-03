# Firestore transaction recovery — isolated candidate, 2026-12-02

**December 3 transaction-specific resolution:** [supported configuration boundary and architectural alternatives](TRANSACTION_SPECIFIC.md). No supported installed override or released fix identified; NO-GO integration/release. Four new offline configuration probes pass; inherited cancellation/deadline failures remain unresolved.

> **Later controlled qualification:** the client-wide option was rejected after a confirmed partial-query duplicate-row regression. No application integration occurred. See [QUALIFICATION.md](QUALIFICATION.md) for the current decision; prior transaction-only results below remain preserved history.

OpenAI Codex. Branch `fix/firestore-transaction-recovery`, based on verified PR164 candidate `7def134ce293c20aa3992d76d2c4929f982e5071`. PR164 remains open/unmerged at that exact SHA (read-only GitHub confirmation). **Root cause established; diagnostic-only candidate verified. Production correction is NOT integrated; release blocker is NOT cleared.** This is the precise stopping/authorization boundary, not a completed production fix.

## Evidence and root cause

Reused final QA run47004214238/job143904824494 and founder-supplied completed-suite evidence. No Launch, Hosting, Functions, fast web, Discovery, rules, organization, commerce, auth/browser or visual suite rerun. Reused historical phase3 transport chain and #120's failed version/REST matrix; no dependency installation or repeat version experiment.

New baseline reproduction used the original strict diagnostic unchanged, Node20.20.2 and a fresh isolated demo emulator: control PASS, read-abort FAIL, aggregate-abort FAIL, commit-abort PASS. Both read failures execute the callback once, return code3 and persist count0. The trace is ABORTED10 after real rollback → two emulator INVALID_ARGUMENT3 errors for the same symbolic transaction → terminal SDK error. No partial commit occurred.

Installed source explains this precisely:

1. Firestore7.11.6 `build/src/index.js` `requestStream()` calls the generated streaming API without a retry override. The generated `build/src/v1/firestore_client_config.json` excludes ABORTED from read RPC retry codes; whole-transaction recovery is the intended owner of ABORTED.
2. GAX4.6.1 `build/src/streamingCalls/streaming.js` `setStream()` defaults to the legacy `retry-request` adapter, not its code-aware streaming engine. It passes no `retryRequestOptions` override here.
3. retry-request7.0.2 `index.js` error listener calls `onResponse(err)`. Before a response arrives, that branch retries using `noResponseRetries:2` **without checking the status-code retry policy**. It therefore resends a transaction read after the transaction has been rolled back. It also retries the resulting closed-ID errors. The last code3 replaces the original code10 before the transaction runner sees it.
4. Firestore `build/src/transaction.js` `isRetryableTransactionError()` retries code10, while general code3 is terminal (the narrowly matched “transaction has expired” exception does not match “invalid or closed”). Thus it correctly refuses to retry the masked error.

This is a legacy streaming transport error-masking defect in the installed stack, not an assertion/harness mistake. Real rollback is the intentional invalidation; retrying a closed ID is what must not happen. The retained natural aggregate contention trace already showed the same chain, so it is not justified to dismiss this as solely synthetic or emulator-only. Production prevalence remains unmeasured; no cloud test was performed.

## Exposed option, isolated evaluation and integration gate

The existing generated GAX client exposes `gaxServerStreamingRetries`; Firestore passes Settings through to that client. Setting it true on **only the diagnostic's proxied Firestore instance** selects GAX's status-aware engine. That engine's `defaultShouldRetry()` checks the configured RPC retry-code list, allowing ABORTED to reach the existing SDK-owned bounded transaction runner. No private method patch, Code3 conversion, outer/application retry, deadline relaxation, quota/lock change, REST switch or dependency update is introduced.

This option is client-wide, including other streaming read/query behavior; it is not a qualified Firestore transaction-read-only patch. Public GAX type exposure does not by itself establish a production stability guarantee. Prior history explicitly left this client-wide option unapplied, rather than demonstrating it failed; evaluating it once in isolation is new evidence, not a repeated rejected upgrade.

The current assignment requires founder authorization before a material production dependency/transaction-architecture change. Engineering treats selecting a different client-wide streaming retry engine as material production-transport scope. Accordingly no application client, helper, Functions config, lockfile or default gate selects the option. **Do not cherry-pick this diagnostic as though it fixes production.** The production/default diagnostic remains legacy and still represents an unresolved blocker.

Proposed concrete next authorization: permit a scoped application-client integration/qualification of this exact exposed option, retaining the current SDK/locks and SDK-owned transaction runner. Before integrating into PR164, qualify directly affected ordinary/query/partial-stream/deadline/cancellation contracts and existing transactional side-effect consumers. The prior REST failure is not evidence about this different gRPC engine. If those contracts fail, reject the candidate; do not mask errors or introduce an outer retry.

## Focused results and safety guarantees

One initial option experiment passed the four original strict assertions. Then the final eight-case diagnostic passed in **three independent fresh emulator sessions**, each starting/stopping its own emulator/proxy and randomized synthetic subtree. Zero skips/cancellations/accepted failures. Full sanitized results and symbolic events: [RESULTS.json](RESULTS.json).

| Scenario | Baseline | Session1 | Session2 | Session3 | Persisted-state invariant |
| --- | --- | --- | --- | --- | --- |
| Uninjected transaction | PASS | PASS | PASS | PASS | callback1, count1 |
| Read-abort recovery | FAIL(code3) | PASS | PASS | PASS | callback2, count1 |
| Aggregate-abort recovery | FAIL(code3) | PASS | PASS | PASS | callback2, count1 |
| Commit-abort recovery | PASS | PASS | PASS | PASS | callback2, count1 |
| Nonretryable invalid argument | Not run | PASS | PASS | PASS | code3, callback1, count0 |
| Permission denied | Not run | PASS | PASS | PASS | code7, callback1, count0 |
| Repeated read aborts exhaust bound | Not run | PASS | PASS | PASS | code10, exactly2 callbacks/faults, count0 |
| Response lost after a real commit | Not run | PASS | PASS | PASS | reports ambiguous failure(code3), callback1, count1; no duplicate |

Negative-control tests require specific denials and durable state; they are not accepted failures. The original four success/attempt/count assertions are intact. The reporting hook now uses assertion-confirmed contracts so an expected denial can pass its negative test without calling the API result successful. The ambiguous-commit test intentionally does not claim success or retry an uncertain committed effect.

Commands (use the existing locked install and Node20 on PATH):

```sh
npm run diagnose:transactions
# Unchanged legacy/default gate: reproduced two original failures; no waiver.
FIRESTORE_TRANSPORT_CANDIDATE=gax-code-aware npm run diagnose:transactions
# Diagnostic-only candidate: all8 assertions passed in each of three fresh sessions.
```

Actual verified versions: Firebase Admin13.5.0, Firestore7.11.6, GAX4.6.1, grpc-js1.14.0, proto-loader0.7.15, retry-request7.0.2, Firebase CLI13.35.1, emulator1.19.8, Node20.20.2, Java17.0.20.1. Native host's default Node26 was not used for emulator tests. Historical Node22 evidence was reused rather than rerun. Java/OS differ from hosted Ubuntu/Java21; three local sessions are not hosted final-CI proof.

## Files, preservation and handoff

- `test/diagnostics/firestore-transaction-transport.cjs`: explicit opt-in diagnostic transport mode, same four original assertions plus terminal-error/retry-bound/real-commit-loss safety controls, symbolic reporting. Legacy/default behavior, credential/demo guards, maxAttempts2 and original10s proxy RPC bounds retained.
- This handoff and `RESULTS.json`: concise source-backed rationale, baseline failure and three candidate session receipts. No raw logs, credentials, transaction bytes, customer data or production references in test payloads.

All **32 approved snapshot PNGs** were individually byte-compared to `7def134c` and remain unchanged. App code, package/lock files, workflow/CI gates, subscriptions, Stripe and visual design are untouched. Existing approved QA evidence remains applicable to unchanged product bytes; it is not automatically new exact-head CI. No full suite, production access, paid API calls, merge or deployment. PR161/162/163/164 and source worktrees are preserved. Notion synchronization targets the existing verified ifYouMind hub after commit/push; final chat reports the observed write outcome.

**NO-GO for integrating a production fix into PR164 yet. GO for reviewing the isolated diagnostic evidence and approving the narrowly specified transport qualification.** Required remaining gate: explicit founder authorization for material transport integration, then directly affected qualification, frozen-source integration review by ChatGPT and one final comprehensive CI run. No automatic release follows any of those results.
