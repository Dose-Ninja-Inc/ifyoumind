# Founder review — Consumer Experience Reset

This standalone local-only build reuses the private Assist component at PR161's exact head (9614e4c6). Master 0e5b6068 routes public questions into the offline /think/ wizard; PR162 d80eb9a5 also concerns /assist. No historical branch was merged. The later Mac-local Companion was not accessible in this environment.

## Run
From repository root, with dependencies installed:
```sh
NG_CLI_ANALYTICS=false npx ng build --configuration assist-review
node review/consumer-reset/server.mjs
```
Open http://127.0.0.1:4328. This review has a synthetic adapter, no Firebase provider, no network connection permission, and no live model or search. Do not deploy this artifact. On the review page, tick local consent and enter the seven scripted questions or the recurring-cost example.

## Evidence
New: review build, TypeScript check, 17 existing pure visual/money/history assertions, focused Playwright journey harness (seven synthetic scenarios plus calculator, 1280/390/320 overflow, axe, evidence keyboard disclosure, consent, reset, uncertainty, honest unknown fallback, no external requests or page exceptions). Before screenshot from unchanged /think/ build. Initial accessibility findings resolved; final harness passed. Existing emulator/hosted/browser suites not rerun; affected selector updates are unverified in emulator. Prior calculator and PR evidence reused, not represented as new live model verification. See results.json in the separate review package. The seventh scenario is a new fixture; genuine unseen model reasoning is untested.

## Integration boundary
No homepage routing, /think/, /discover/, Firebase, server, quota, commerce or research changes. Existing private /assist continues to require existing authorization and consent. Any future homepage integration should offer an explicit choice of offline or authorized AI, without transferring the question until informed consent and verified authorization. Public access, real model validation, and release require separate approval. This is a founder-review candidate, not a production release candidate.
