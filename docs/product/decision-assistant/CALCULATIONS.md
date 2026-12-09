# Exact calculation foundations — offline development

2026-11-30 · OpenAI / Codex · Decision Intelligence 2.0 milestone 2

**Implemented and tested offline; no tax results connected to the assistant page or callable. No approved personalized tax calculation.** Existing grounded comparison behavior remains in `functions/src/assist/decision-assistant.ts`; this module is a small exact-arithmetic foundation, not another conversational engine. The calculation code imports no Angular, network or provider dependency and performs no storage or telemetry. The generic money helper is suitable for reuse by the local visual integration; the synthetic tax evaluators remain offline.

## Contracts implemented

`src/app/assist/calculations.ts`:

- Decimal money is a bounded string; cents use BigInt. Fractions of a cent, negative operands, scientific notation, commas, unsafe currency/units, unknown fields and unlabeled origins are rejected. Signed differences are allowed only in the result.
- `annualizeMoney` normalizes weekly/monthly/yearly costs with the input reference and explicit 52-charge assumption for a weekly model. A one-off requires an explicit horizon and is refused here. `moneyDifference` requires the same currency and period; it does not infer value or automatically subtract an existing membership from an add-on.
- `progressiveTaxComponent` evaluates only a supplied taxable-income component and bracket schedule, preserving its fixture reference. It does not establish source truth, deductions, individual applicability, a complete tax bill or permission to display a personal estimate.
- `evaluateSyntheticTaxFixture` and `compareSyntheticTaxFixtures` accept **synthetic mode and synthetic rules only**. The result always carries `synthetic_fixture_only` and `methodologyApproved:false`; no caller can set an approved state. These tax evaluators are not called by application code.
- Synthetic rules identify a version, tax year, filing status, residency, work location and bounded source/rule IDs. All six components must exist, even an explicit zero: federal, state, local, Social Security, Medicare and disability. Rule years and sources must match; duplicate/missing/unrecognized components fail closed.
- Progressive rules have an explicit deduction, nonrefundable credit and exhaustive ordered brackets; wage rules have an explicit rate, wage cap and threshold. Individual components round half up to cents after exact arithmetic. The synthetic monthly result is annual net divided by twelve, not a payroll withholding or paycheck calculation. Differences use the annual net difference before dividing by twelve.

The fixture prototype intentionally rejects other income, itemized deductions, retirement adjustments, self-employment, withholding and unsupported additional fields. It cannot silently ignore these variables. Nonrefundable fixed credits are supported in the supplied fixture rules; refundable credits, interacting deductions/credits, phaseouts, resident credits and multi-state allocation are not implemented.

## Independently checked official component fixture

Retrieved November 30, 2026 from official IRS pages:

- [2025 single-taxpayer brackets](https://www.irs.gov/filing/federal-income-tax-rates-and-brackets): 10% through $11,925, 12% through $48,475, then 22% through $103,350.
- [2025 Publication 1040, Computation Worksheet, Section A](https://www.irs.gov/publications/p1040): for single taxable income from $100,000 through $103,350, multiply by 22% and subtract $5,086.

The automated component fixture uses **$100,000 taxable income**, not annual salary. Independent worksheet arithmetic gives `100000 × .22 − 5086 = 16914`. The exact bracket-sum implementation independently reproduces `$16,914.00`. The official schedule is present only in the test fixture, not bundled as a runtime tax catalogue. This component check is not a founder-approved tax methodology or a complete tax-return fixture.

**Important limitation:** the IRS Tax Table and Tax Computation Worksheet have different applicability. Publication 1040 directs amounts below $100,000 to its Tax Table where applicable. A direct continuous bracket calculation is not automatically a valid line-16 result in that range. Do not apply the $100,000 reference to the founder's $85,000 gross-salary example. The component library now includes an exact, year/status-bound lookup over explicitly supplied official table slices. It refuses extrapolation beyond those slices. Special capital-gain worksheets and complete tax-return rounding/applicability remain unsupported.

## Mandatory $85,000 Birmingham versus Los Angeles case

The regression uses $85,000 as the wage operand in two explicitly invented jurisdiction fixtures. It checks complete component accounting, annual/monthly normalization, comparison direction, provenance, mismatched years/status, residency versus work-location applicability and missing inputs. The fixture names are `synthetic-A`/`synthetic-B`; their rates and results are **not Alabama or California estimates**.

**Current product acceptance:** incomplete and NO-GO for personal tax-number display. No Birmingham/Los Angeles tax difference is claimed. A supported real answer still needs an agreed tax year/status/residency/work setup, reviewed official federal/Alabama/California/Birmingham/payroll/SDI rule fixtures, applicable table-versus-worksheet behavior, deductions/credits/interactions and independent expected totals. Sales/property tax remain separate; ownership is never inferred. Research and methodology approval gates remain intact.

## Verification and limits

Fresh commands on the development worktree:

- `node --test test/assist-calculations.test.mjs`: **24 passed**, zero failed/skipped. Tests compile TypeScript with `ts.transpileModule`; they do not import `.ts` directly, preserving Node20 compatibility.
- `./node_modules/.bin/tsc --noEmit --strict --noPropertyAccessFromIndexSignature --target es2022 --module es2022 --skipLibCheck src/app/assist/calculations.ts`: **PASS**.
- `./node_modules/.bin/eslint src/app/assist/calculations.ts`: **PASS**.
- An initial non-strict standalone compiler run exposed union-return narrowing; changed to explicit `ok === false` error forwarding and reran strict compilation successfully. No application test failure was suppressed.

Not run by this workstream: full app/regression build, hosted CI, any model run, a real tax return, or human acceptance. No existing engine tests, security controls, prices, permissions, model calls, quotas or production resources were changed. Exact commit and integrated build/browser evidence belong to the parent PR checkpoint.

Next: independently review official component and whole-scenario tax fixtures; approve methodology only after the expected totals and exclusions agree; integrate only approved validated amounts into the existing evidence/presentation pipeline. Do not expose synthetic tax results through `/assist`.

## Official $85,000 reference continuation

The offline JSON `test/fixtures/assist-tax-reference-2025.json` now records a narrowly defined2025 Single W2 reference with authoritative federal, Alabama, California and payroll components and explicit source/year assumptions. It is not a personalized estimate or approved rules catalog. Missing local/applicability evidence leaves all total/take-home/difference fields null. See [tax methodology and gaps](TAX_METHODOLOGY.md). Tests cover exact table boundary inclusivity, year/status mismatch, unverified components and the invariant `readyForPersonalEstimate:false`, even when a caller marks component metadata complete. No tax evaluator is connected to the page or callable; only generic annualization is reused by cost bars.

Generic money types/primitives now live in `src/app/assist/money.ts`; `calculations.ts` reexports their public contracts for offline consumers. The page imports only `money.ts`, so a visual-only release can omit the entire tax prototype. Four money tests moved intact to `test/assist-money.test.mjs` (no assertion removal); combined arithmetic coverage is unchanged.
