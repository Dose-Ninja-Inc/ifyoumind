# Tax comparison methodology — offline reference, not approved

2026-11-30 · OpenAI / Codex · **NO-GO for personal tax-number display.**

The mandatory $85,000 Birmingham/Los Angeles case is represented by a source-backed component reference and explicit incomplete state, not a guessed take-home chart. `test/fixtures/assist-tax-reference-2025.json` has the assumptions, source URLs, exact table rows, component statuses and unresolved gaps. Nothing invokes research or produces a live personal estimate.

## Method

First establish tax year, filing status, wage/other-income basis, residence and actual work location. The current reference is strictly2025, full-year Single W2, one employer, no dependents/adjustments/itemization, no other income, standard deductions, applicable personal exemption, covered CA SDI. It does not cover the broader variables by silently ignoring them: the prototype rejects unsupported inputs. No home ownership is inferred; property/sales taxes are outside take-home pay.

Use each authority's specified tax table or computation worksheet and its exact boundaries. Deduction and credit interactions are ordered explicitly. Federal liability, not withholding, is the candidate Alabama federal-tax deduction. Payroll employee contributions are separate from employer costs and income-tax liability. Any future monthly view is an annual average, not a paycheck or a withholding prediction. Every amount needs an operand reference, formula/version, effective year, rounding/applicability policy and exclusion list.

## Source checks and limits

- [IRS2025 table](https://www.irs.gov/publications/p1040): exact Single taxable-income row69,250–69,300. Continuous brackets are not substituted for this table. [IRS standard deduction](https://www.irs.gov/publications/p17) provides the2025 Single deduction. Taxable income is not gross salary.
- [Alabama2025 Form40 booklet](https://www.revenue.alabama.gov/wp-content/uploads/2026/01/25f40bk.pdf): standard/personal deductions, federal-liability deduction and Single table row70,800–70,900. Whole-return eligibility and interactions still need independent methodology review.
- [California2025 booklet](https://www.ftb.ca.gov/forms/2025/2025-540-booklet.html), [table](https://www.ftb.ca.gov/forms/2025/2025-540-taxtable.pdf) and [Form540](https://www.ftb.ca.gov/forms/2025/2025-540.pdf): standard deduction, Single table row79,251–79,350 and personal-exemption credit. The table's upper bound is inclusive; the IRS/Alabama fixture upper bounds are exclusive.
- [SSA2025 factsheet](https://www.ssa.gov/news/en/cola/factsheets/2025.html) and [EDD rate history](https://edd.ca.gov/en/Payroll_Taxes/Rates_and_Withholding): employee payroll reference components; EDD's2025 SDI section must not be confused with its newer-year heading.

These source checks establish component references, not founder methodology approval. Publication dates remain null where not established; retrieval date is not substituted for publication/effective date. Exact dollar components live in the test reference, not a user result.

## Blockers — fail closed

Birmingham's official indexed budget passage is only provisional: full ordinance/base, work-within-city applicability and exemptions are not independently established in this checkpoint. The city filing portal returned403 in the source investigation; the official budget exceeded the browsing tool's file limit. Alabama's complete set of other mandatory employee wage charges is not established. The primary California local-income statutory endpoint returned403 and LA-specific applicability has not been independently checked. These are evidence gaps, not claims that a tax exists or that zero is correct.

The reference therefore requires9 components and leaves the3 unresolved components and every aggregate/net/difference null. `assessTaxReference` returns incomplete/reference-only and **always** `readyForPersonalEstimate:false`; changing fixture metadata cannot grant approval. Synthetic fixtures test aggregate arithmetic but never assert real-city totals.

## Approval and acceptance

Before any personal numeric display: resolve every required official component; independently check complete expected totals with the correct form/table methods; review filing-status/deduction/credit, residency/work and other-income coverage; approve methodology and fixtures separately. Then integrate only approved validated outputs into the existing evidence/presentation flow, with visible year/assumptions/exclusions. No automatic provider call, price, budget, IAM or public-access change follows from passing offline tests.

Current acceptance is a truthful incomplete answer with a material clarification, not a verified annual/monthly difference. Real-model behavior remains untested in this assignment.
