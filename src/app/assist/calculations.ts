/** Offline calculation contracts. No UI, network, model, tax-rule catalogue or production approval.
 * Existing companion comparisons remain in functions/src/assist/decision-assistant.ts.
 * This module supplies exact, inspectable money arithmetic for separately validated operands.
 */
export type MoneyPeriod = 'once' | 'week' | 'month' | 'year';
export interface MoneyOperand {
  amount: string; currency: 'USD'; period: MoneyPeriod;
  basis: 'user_stated' | 'pasted_unverified' | 'source_verified' | 'synthetic_fixture'; reference: string;
}
export interface ExactMoney {
  amount: string; currency: 'USD'; period: MoneyPeriod;
  formula: string; inputReferences: string[]; assumptions: string[];
}
export type CalculationResult<T> = { ok: true; value: T } | { ok: false; reason: string };
const MAX_CENTS = 999_999_999_999_99n;
const SCALE = 100_000_000n;
const moneyPattern = /^(0|[1-9]\d{0,11})(?:\.(\d{1,2}))?$/;
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const label = (v: unknown): v is string => typeof v === 'string' && v['trim']().length > 0 && v['length'] <= 160;
const failure = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

function cents(value: unknown): bigint | null {
  if (typeof value !== 'string') return null;
  const match = moneyPattern.exec(value);
  if (!match) return null;
  const n = BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0'));
  return n <= MAX_CENTS ? n : null;
}
function amount(value: bigint): string {
  const n = value < 0n ? -value : value;
  return `${value < 0n ? '-' : ''}${n / 100n}.${(n % 100n).toString().padStart(2, '0')}`;
}
function round(numerator: bigint, denominator: bigint): bigint {
  const sign = numerator < 0n ? -1n : 1n, n = numerator < 0n ? -numerator : numerator;
  return sign * ((n + denominator / 2n) / denominator);
}
function rate(value: unknown): bigint | null {
  if (typeof value !== 'string' || !/^(?:0(?:\.\d{1,8})?|1(?:\.0{1,8})?)$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, '0'));
}
function operand(v: unknown): v is MoneyOperand {
  return record(v) && Object.keys(v).every(k => ['amount', 'currency', 'period', 'basis', 'reference'].includes(k)) && cents(v['amount']) !== null
    && v['currency'] === 'USD' && ['once', 'week', 'month', 'year'].includes(v['period'] as string)
    && ['user_stated', 'pasted_unverified', 'source_verified', 'synthetic_fixture'].includes(v['basis'] as string) && label(v['reference']);
}
/** Annualization is allowed only for compatible recurring money, not hourly/per-use or a one-off. */
export function annualizeMoney(input: unknown): CalculationResult<ExactMoney> {
  if (!operand(input)) return failure('invalid_money_operand');
  if (input.period === 'once') return failure('one_off_requires_explicit_horizon');
  const multiplier = { week: 52n, month: 12n, year: 1n }[input.period];
  const total = cents(input.amount)! * multiplier;
  if (total > MAX_CENTS) return failure('amount_out_of_range');
  return { ok: true, value: { amount: amount(total), currency: 'USD', period: 'year', formula: `annualize-v1:${multiplier}`,
    inputReferences: [input.reference], assumptions: input.period === 'week' ? ['52 weekly charges in the modeled year.'] : [] } };
}
/** Same-period costs only. The signed result is candidate minus baseline; this does not infer value or savings. */
export function moneyDifference(baseline: unknown, candidate: unknown): CalculationResult<ExactMoney> {
  if (!operand(baseline) || !operand(candidate)) return failure('invalid_money_operand');
  if (baseline.period !== candidate.period || baseline.currency !== candidate.currency) return failure('incompatible_units');
  return { ok: true, value: { amount: amount(cents(candidate.amount)! - cents(baseline.amount)!), currency: 'USD', period: baseline.period,
    formula: 'candidate-minus-baseline-v1', inputReferences: [baseline.reference, candidate.reference], assumptions: [] } };
}

export type TaxComponent = 'federal' | 'state' | 'local' | 'social_security' | 'medicare' | 'disability';
export type FilingStatus = 'single' | 'married_joint' | 'married_separate' | 'head_of_household';
export interface FixtureSource { id: string; kind: 'synthetic_fixture'; title: string; effectiveYear: number }
export interface TaxBracket { /** Upper taxable-income boundary, null only on the last bracket. */ upTo: string | null; rate: string }
/** Exact component arithmetic only. Reference identifies a separately reviewed fixture; it is not proof
 * of applicability. Taxable income is after relevant deductions, not gross wages. No personalized tax approval.
 */
export function progressiveTaxComponent(taxableIncome: unknown, brackets: unknown, reference: unknown): CalculationResult<ExactMoney> {
  const taxable = cents(taxableIncome);
  if (taxable === null || !label(reference)) return failure('invalid_progressive_operand');
  const result = bracketNumerator(taxable, brackets);
  if (result.ok === false) return failure(result.reason);
  const tax = round(result.value, SCALE);
  return { ok: true, value: { amount: amount(tax), currency: 'USD', period: 'year', formula: 'progressive-bracket-sum-v1',
    inputReferences: [reference], assumptions: ['Operand is taxable income, not gross salary.', 'Component arithmetic only; tax methodology and applicability are not approved.'] } };
}
function bracketNumerator(taxable: bigint, brackets: unknown): CalculationResult<bigint> {
  if (!Array.isArray(brackets) || brackets.length < 1 || brackets.length > 12) return failure('invalid_tax_brackets');
  let numerator = 0n, lower = 0n;
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (!record(bracket) || Object.keys(bracket).some(k => !['upTo', 'rate'].includes(k))) return failure('invalid_tax_brackets');
    const r = rate(bracket['rate']), upper = bracket['upTo'] === null ? null : cents(bracket['upTo']);
    if (r === null || (bracket['upTo'] !== null && upper === null) || (upper === null && i !== brackets.length - 1)
      || (upper !== null && (upper <= lower || i === brackets.length - 1))) return failure('invalid_tax_brackets');
    const end = upper === null || taxable < upper ? taxable : upper;
    if (end > lower) numerator += (end - lower) * r;
    if (upper !== null) lower = upper;
  }
  return { ok: true, value: numerator };
}
export interface FixtureTaxRule {
  id: string; component: TaxComponent; sourceId: string;
  formula: { kind: 'progressive'; deduction: string; nonrefundableCredit: string; brackets: TaxBracket[] }
    | { kind: 'wage_rate'; rate: string; wageCap: string | null; threshold: string };
}
export interface SyntheticTaxRules {
  version: string; fixtureId: string; year: number; filingStatus: FilingStatus;
  residency: string; workLocation: string; sources: FixtureSource[]; rules: FixtureTaxRule[];
}
export interface SyntheticTaxScenario {
  mode: 'synthetic_fixture'; year: number; filingStatus: FilingStatus; annualWages: string;
  residency: string; workLocation: string; incomeType: 'w2';
  otherIncome: '0.00'; adjustments: 'none'; deductionMode: 'fixture_standard';
}
export interface SyntheticTaxEstimate {
  status: 'synthetic_fixture_only'; methodologyApproved: false; year: number; rulesVersion: string; fixtureId: string;
  annualWages: string; components: { component: TaxComponent; annual: string; ruleId: string; sourceId: string }[];
  annualIncomeRelatedTax: string; annualTakeHome: string; monthlyTakeHomeAverage: string;
  assumptions: string[]; exclusions: string[];
}
const COMPONENTS: TaxComponent[] = ['federal', 'state', 'local', 'social_security', 'medicare', 'disability'];
const STATUSES = ['single', 'married_joint', 'married_separate', 'head_of_household'];

/** Test-only methodology prototype, deliberately accepts synthetic fixtures only.
 * No official tax rules are bundled. Neither synthetic tax evaluator is called by the app or callable. A caller cannot mark it approved.
 * Illustrates rule provenance/year/jurisdiction checks; it cannot produce an approved personal tax estimate.
 */
export function evaluateSyntheticTaxFixture(scenario: unknown, catalogue: unknown): CalculationResult<SyntheticTaxEstimate> {
  if (!record(scenario) || scenario['mode'] !== 'synthetic_fixture') return failure('methodology_not_approved');
  if (!record(catalogue) || Object.keys(catalogue).some(k => !['version', 'fixtureId', 'year', 'filingStatus', 'residency', 'workLocation', 'sources', 'rules'].includes(k)) || !label(catalogue['version']) || !label(catalogue['fixtureId']) || !catalogue['fixtureId'].startsWith('synthetic-')) return failure('synthetic_rules_required');
  const wages = cents(scenario['annualWages']);
  if (wages === null || !Number.isInteger(scenario['year']) || (scenario['year'] as number) < 2000 || (scenario['year'] as number) > 2100
    || !STATUSES.includes(scenario['filingStatus'] as string) || !label(scenario['residency']) || !label(scenario['workLocation'])) return failure('invalid_tax_scenario');
  if (scenario['incomeType'] !== 'w2' || scenario['otherIncome'] !== '0.00' || scenario['adjustments'] !== 'none' || scenario['deductionMode'] !== 'fixture_standard') return failure('unsupported_tax_inputs');
  if (Object.keys(scenario).some(k => !['mode', 'year', 'filingStatus', 'annualWages', 'residency', 'workLocation', 'incomeType', 'otherIncome', 'adjustments', 'deductionMode'].includes(k))) return failure('unsupported_tax_inputs');
  if (catalogue['year'] !== scenario['year']) return failure('tax_year_mismatch');
  if (catalogue['filingStatus'] !== scenario['filingStatus']) return failure('filing_status_mismatch');
  if (catalogue['residency'] !== scenario['residency'] || catalogue['workLocation'] !== scenario['workLocation']) return failure('jurisdiction_mismatch');
  if (!Array.isArray(catalogue['sources']) || catalogue['sources'].length < 1 || catalogue['sources'].length > 12 || !Array.isArray(catalogue['rules']) || catalogue['rules'].length !== COMPONENTS.length) return failure('incomplete_tax_rules');
  const sourceIds = new Set<string>();
  for (const source of catalogue['sources']) {
    if (!record(source) || Object.keys(source).some(k => !['id', 'kind', 'title', 'effectiveYear'].includes(k)) || source['kind'] !== 'synthetic_fixture' || !label(source['id']) || !label(source['title']) || source['effectiveYear'] !== scenario['year'] || sourceIds.has(source['id'])) return failure('invalid_tax_source');
    sourceIds.add(source['id']);
  }
  const components: SyntheticTaxEstimate['components'] = [], seen = new Set<string>(), ruleIds = new Set<string>();
  let total = 0n;
  for (const rule of catalogue['rules']) {
    if (!record(rule) || Object.keys(rule).some(k => !['id', 'component', 'sourceId', 'formula'].includes(k)) || !label(rule['id']) || ruleIds.has(rule['id']) || !COMPONENTS.includes(rule['component'] as TaxComponent) || seen.has(rule['component'] as string)
      || !sourceIds.has(rule['sourceId'] as string) || !record(rule['formula'])) return failure('invalid_tax_rule');
    const f = rule['formula'];
    let numerator = 0n, credit = 0n;
    if (f['kind'] === 'wage_rate') {
      if (Object.keys(f).some(k => !['kind', 'rate', 'wageCap', 'threshold'].includes(k))) return failure('invalid_wage_rule');
      const r = rate(f['rate']), threshold = cents(f['threshold']), cap = f['wageCap'] === null ? null : cents(f['wageCap']);
      if (r === null || threshold === null || (f['wageCap'] !== null && cap === null) || (cap !== null && cap < threshold)) return failure('invalid_wage_rule');
      const capped = cap === null || wages < cap ? wages : cap;
      numerator = (capped > threshold ? capped - threshold : 0n) * r;
    } else if (f['kind'] === 'progressive') {
      if (Object.keys(f).some(k => !['kind', 'deduction', 'nonrefundableCredit', 'brackets'].includes(k))) return failure('invalid_progressive_rule');
      const deduction = cents(f['deduction']), creditValue = cents(f['nonrefundableCredit']);
      if (deduction === null || creditValue === null || !Array.isArray(f['brackets']) || f['brackets'].length < 1 || f['brackets'].length > 12) return failure('invalid_progressive_rule');
      const taxable = wages > deduction ? wages - deduction : 0n;
      credit = creditValue;
      const bracketResult = bracketNumerator(taxable, f['brackets']);
      if (bracketResult.ok === false) return failure(bracketResult.reason);
      numerator = bracketResult.value;
    } else return failure('unsupported_tax_formula');
    const beforeCredit = round(numerator, SCALE), liability = beforeCredit > credit ? beforeCredit - credit : 0n;
    if (liability > MAX_CENTS) return failure('amount_out_of_range');
    total += liability;
    components.push({ component: rule['component'] as TaxComponent, annual: amount(liability), ruleId: rule['id'], sourceId: rule['sourceId'] as string });
    seen.add(rule['component'] as string); ruleIds.add(rule['id']);
  }
  if (COMPONENTS.some(c => !seen.has(c)) || total > wages) return failure('invalid_total_tax');
  return { ok: true, value: { status: 'synthetic_fixture_only', methodologyApproved: false, year: scenario['year'] as number,
    rulesVersion: catalogue['version'], fixtureId: catalogue['fixtureId'], annualWages: amount(wages), components,
    annualIncomeRelatedTax: amount(total), annualTakeHome: amount(wages - total), monthlyTakeHomeAverage: amount(round(wages - total, 12n)),
    assumptions: ['Synthetic rules test arithmetic only; these are not real tax rates.', 'W-2 wages only; fixture standard deduction and stated nonrefundable credits.', 'Each component rounds half up to cents; monthly figure is annual net divided by 12.'],
    exclusions: ['Not an approved personalized tax estimate.', 'Payroll withholding, paycheck timing, insurance and retirement deductions.', 'Sales and property taxes, housing ownership, other income, itemized deductions and refundable credits.'] } };
}

/** A comparison of two synthetic fixtures, never an assertion about the actual named places. */
export function compareSyntheticTaxFixtures(left: unknown, leftRules: unknown, right: unknown, rightRules: unknown): CalculationResult<{
  status: 'synthetic_fixture_only'; methodologyApproved: false; left: SyntheticTaxEstimate; right: SyntheticTaxEstimate;
  annualTakeHomeDifference: string; monthlyTakeHomeDifferenceAverage: string; formula: 'right-minus-left-v1';
}> {
  const a = evaluateSyntheticTaxFixture(left, leftRules), b = evaluateSyntheticTaxFixture(right, rightRules);
  if (a.ok === false) return failure(a.reason);
  if (b.ok === false) return failure(b.reason);
  if (a.value.year !== b.value.year || a.value.annualWages !== b.value.annualWages || (left as SyntheticTaxScenario).filingStatus !== (right as SyntheticTaxScenario).filingStatus) return failure('incomparable_tax_scenarios');
  const delta = cents(b.value.annualTakeHome)! - cents(a.value.annualTakeHome)!;
  return { ok: true, value: { status: 'synthetic_fixture_only', methodologyApproved: false, left: a.value, right: b.value,
    annualTakeHomeDifference: amount(delta), monthlyTakeHomeDifferenceAverage: amount(round(delta, 12n)), formula: 'right-minus-left-v1' } };
}

export interface TaxTableFixture {
  year: number; filingStatus: FilingStatus; reference: string;
  rows: { from: string; to: string; lowerInclusive: boolean; upperInclusive: boolean; tax: string }[];
}
/** A cited table slice is not a continuous bracket formula. Never extrapolate beyond supplied rows. */
export function lookupTaxTableFixture(taxableIncome: unknown, requestedYear: unknown, requestedStatus: unknown, table: unknown): CalculationResult<ExactMoney> {
  const taxable = cents(taxableIncome);
  if (taxable === null || !record(table) || !label(table['reference']) || !Array.isArray(table['rows']) || table['rows'].length < 1 || table['rows'].length > 2000
    || Object.keys(table).some(k => !['year', 'filingStatus', 'reference', 'rows'].includes(k))) return failure('invalid_tax_table');
  if (requestedYear !== table['year'] || !Number.isInteger(requestedYear)) return failure('tax_year_mismatch');
  if (requestedStatus !== table['filingStatus'] || !STATUSES.includes(requestedStatus as string)) return failure('filing_status_mismatch');
  let found: bigint | null = null, previousTo: bigint | null = null, previousIncluded = false;
  for (const row of table['rows']) {
    if (!record(row) || Object.keys(row).some(k => !['from', 'to', 'lowerInclusive', 'upperInclusive', 'tax'].includes(k))) return failure('invalid_tax_table');
    const from = cents(row['from']), to = cents(row['to']), tax = cents(row['tax']);
    if (from === null || to === null || tax === null || from >= to || typeof row['lowerInclusive'] !== 'boolean' || typeof row['upperInclusive'] !== 'boolean'
      || (previousTo !== null && (from < previousTo || (from === previousTo && row['lowerInclusive'] && previousIncluded)))) return failure('invalid_tax_table');
    if ((taxable > from || (taxable === from && row['lowerInclusive'])) && (taxable < to || (taxable === to && row['upperInclusive']))) found = tax;
    previousTo = to; previousIncluded = row['upperInclusive'];
  }
  return found === null ? failure('taxable_income_outside_fixture') : { ok: true, value: { amount: amount(found), currency: 'USD', period: 'year',
    formula: 'official-table-fixture-lookup-v1', inputReferences: [table['reference']], assumptions: ['Lookup applies only to this tax year, filing status and cited table slice.', 'Reference-only arithmetic; complete personal tax methodology is not approved.'] } };
}

/** Reads completeness metadata only; never converts a reference record into an approved personal estimate. */
export function assessTaxReference(reference: unknown): CalculationResult<{
  state: 'incomplete_reference' | 'reference_only'; readyForPersonalEstimate: false; missingComponents: string[]; blockers: string[];
}> {
  if (!record(reference) || reference['schemaVersion'] !== 'tax-reference-v1' || reference['methodologyApproval'] !== 'not_approved'
    || !Array.isArray(reference['requiredComponents']) || !Array.isArray(reference['components']) || reference['requiredComponents'].length < 1
    || reference['requiredComponents'].length > 20 || reference['components'].length > 20) return failure('invalid_tax_reference');
  const required = reference['requiredComponents'];
  if (!required.every(label) || new Set(required).size !== required.length) return failure('invalid_tax_reference');
  const map = new Map<string, Record<string, unknown>>();
  for (const component of reference['components']) {
    if (!record(component) || !label(component['id']) || map.has(component['id']) || !required.includes(component['id'])
      || !['verified_reference', 'provisional', 'unverified'].includes(component['status'] as string)) return failure('invalid_tax_reference');
    map.set(component['id'], component);
  }
  const missingComponents = required.filter(id => {
    const component = map.get(id);
    return !component || component['status'] !== 'verified_reference' || cents(component['expectedAnnual']) === null;
  });
  return { ok: true, value: { state: missingComponents.length ? 'incomplete_reference' : 'reference_only', readyForPersonalEstimate: false,
    missingComponents, blockers: ['methodology_not_approved', ...(missingComponents.length ? ['incomplete_official_component_evidence'] : [])] } };
}
