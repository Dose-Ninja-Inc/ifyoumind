# Founder-only two-turn real intelligence evaluation

Founder approved Dec 15, 2026: no research, no deployment, two synthetic messages, maximum four provider attempts / $0.005 modeled reservation; no automatic retry. Existing quota is authoritative and actual billed cost is not guaranteed by reservation.

Source pin: 337dd5d2df47a40826f8a55b8ea9b79ccdb6695c. This is the private Companion candidate, not public release. The wrapper uses the existing native model driver, existing real1 credential/transport and unchanged persistent weighted quota, and records the actual visible output. It is a local evaluation, NOT proof of live production UI acceptance. It requires the existing verified enrolled founder CLI identity, named quota database, existing runtime identity and unchanged provider secret binding. It performs no research, no new authentication configuration, no deployment and no production writes except approved normal quota reservations on paid execution.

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
