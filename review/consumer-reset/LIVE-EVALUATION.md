# Founder-only two-turn real intelligence evaluation

Founder approved Dec 15, 2026: no research, no deployment, two synthetic messages, maximum four provider attempts / $0.005 modeled reservation; no automatic retry. Existing quota is authoritative and actual billed cost is not guaranteed by reservation.

Source pin: a24101a510a4baac24a8251ce6251c7d371426e0 (conversation polish on 337dd5d2; backend unchanged). This is the private Companion candidate, not public release. The wrapper uses the existing native model driver, existing real1 credential/transport and unchanged persistent weighted quota, and records the actual visible output. It is a local evaluation, NOT proof of live production UI acceptance. It requires the existing verified enrolled founder CLI identity, named quota database, existing runtime identity and unchanged provider secret binding. It performs no research, no new authentication configuration, no deployment and no production writes except approved normal quota reservations on paid execution.

On the Mac, use a clean worktree at the delivered source branch (do not merge historic branches). Reuse installed dependencies if possible; functions/node_modules and root/node_modules are needed. First reconcile any latest Mac-local implementation; if it changes any pinned product source, stop and review the new exact source before executing this harness. No copying credentials across machines.

From repository root:
```sh
node review/consumer-reset/coworking-live.mjs --check
node review/consumer-reset/coworking-live.mjs "$HOME/ifyoumind-coworking-preflight-337dd5d" --preflight-only
```
Only if both pass, run once:
```sh
node review/consumer-reset/coworking-live.mjs "$HOME/ifyoumind-coworking-live-337dd5d" --founder-authorized
```
The paid command rechecks preflight; the output directory must not exist. Stable action identifiers prevent repeating the same turn via quota receipts. Preserve the ledger and any failure. Do not retry, change quotas, expand authorization, or seek new credentials. Report actual answer and follow-up, measured usage, model and latency, reservation versus estimated charge, and founder judgment; no verified live research claims. Actual UI review and release remain distinct gates.

In the ChatGPT execution environment: offline wrapper source/anchor and syntax checks PASS; CLI identity preflight STOPPED (existing_firebase_login_unavailable); zero provider calls, quota reservations or deployments. No live preview was created by this runner.

The wrapper source pin was updated after UI-only polish; the stable quota action identifiers intentionally remain unchanged so the two-turn approval cannot be repeated merely by changing the frontend. The new UI compiled successfully and TypeScript passed. Browser accessibility/visual verification for this increment is pending; earlier screenshots and browser tests are historical evidence only. The normal localhost config uses the Firebase emulators; do not redirect it to production to force a real preview. The approved local evaluation is a transcript gate, not a live UI integration authorization.
