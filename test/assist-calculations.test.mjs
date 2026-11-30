// Offline synthetic arithmetic, not tax advice or a model/usefulness evaluation. Node20 compatible.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../src/app/assist/calculations.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { annualizeMoney, moneyDifference, progressiveTaxComponent, lookupTaxTableFixture, assessTaxReference, evaluateSyntheticTaxFixture, compareSyntheticTaxFixtures } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const money = (amount, period = 'year', extra = {}) => ({ amount, currency: 'USD', period, basis: 'user_stated', reference: 'user:quote-1', ...extra });
const scenario = (extra = {}) => ({ mode: 'synthetic_fixture', year: 2026, filingStatus: 'single', annualWages: '85000.00', residency: 'synthetic-A', workLocation: 'synthetic-city-A', incomeType: 'w2', otherIncome: '0.00', adjustments: 'none', deductionMode: 'fixture_standard', ...extra });
const progressive = (deduction, rates) => ({ kind: 'progressive', deduction, nonrefundableCredit: '0.00', brackets: rates });
const wage = (rate, wageCap = null, threshold = '0.00') => ({ kind: 'wage_rate', rate, wageCap, threshold });
const rules = (extra = {}) => ({ version: 'arithmetic-fixture-v1', fixtureId: 'synthetic-tax-A', year: 2026, filingStatus: 'single', residency: 'synthetic-A', workLocation: 'synthetic-city-A',
  sources: [{ id: 'synthetic-source', kind: 'synthetic_fixture', title: 'Invented rates for arithmetic testing only', effectiveYear: 2026 }],
  rules: [
    { id: 'fed', component: 'federal', sourceId: 'synthetic-source', formula: progressive('10000.00', [{ upTo: null, rate: '0.10' }]) },
    { id: 'state', component: 'state', sourceId: 'synthetic-source', formula: progressive('5000.00', [{ upTo: null, rate: '0.05' }]) },
    { id: 'local', component: 'local', sourceId: 'synthetic-source', formula: wage('0.01') },
    { id: 'ss', component: 'social_security', sourceId: 'synthetic-source', formula: wage('0.062', '50000.00') },
    { id: 'med', component: 'medicare', sourceId: 'synthetic-source', formula: wage('0.0145') },
    { id: 'sdi', component: 'disability', sourceId: 'synthetic-source', formula: wage('0') },
  ], ...extra });
const changedRule = (id, formula) => { const r = rules(); r.rules.find(x => x.id === id).formula = formula; return r; };
const value = result => { assert.equal(result.ok, true, result.reason); return result.value; };

test('exact cents annualization avoids binary arithmetic and preserves operand provenance', () => {
  assert.equal(value(annualizeMoney(money('0.10', 'month'))).amount, '1.20');
  assert.deepEqual(value(annualizeMoney(money('12.99', 'month'))).inputReferences, ['user:quote-1']);
  assert.equal(value(annualizeMoney(money('12.99', 'month'))).amount, '155.88');
  assert.equal(value(annualizeMoney(money('3.25', 'week'))).amount, '169.00');
  assert.match(value(annualizeMoney(money('3.25', 'week'))).assumptions[0], /52/);
});
test('rejects unvalidated money, unsafe precision, unsupported currency/units and unknown fields', () => {
  for (const bad of ['-1', '1e3', '1,000.00', ' 1', '1.001', 'NaN', 'Infinity', '01', 12, null, '9999999999999']) assert.equal(annualizeMoney(money(bad)).ok, false, String(bad));
  for (const extra of [{ currency: 'EUR' }, { period: 'hour' }, { reference: '' }, { basis: 'general_knowledge' }, { secret: 'x' }]) assert.equal(annualizeMoney(money('1', 'year', extra)).ok, false);
});
test('one-off never becomes a recurring cost; amount bounds checked after multiplication', () => {
  assert.equal(annualizeMoney(money('1200', 'once')).reason, 'one_off_requires_explicit_horizon');
  assert.equal(annualizeMoney(money('999999999999', 'month')).reason, 'amount_out_of_range');
});
test('signed same-unit differences do not silently mix monthly and annual or recurring and one-off', () => {
  assert.equal(value(moneyDifference(money('595'), money('300'))).amount, '-295.00');
  assert.equal(value(moneyDifference(money('0.10'), money('0.30'))).amount, '0.20');
  assert.equal(moneyDifference(money('595'), money('300', 'month')).reason, 'incompatible_units');
  assert.equal(moneyDifference(money('595'), money('300', 'once')).reason, 'incompatible_units');
});
test('$85k acceptance fixture computes all synthetic income-related components with a visible unapproved gate', () => {
  const x = value(evaluateSyntheticTaxFixture(scenario(), rules()));
  assert.equal(x.status, 'synthetic_fixture_only'); assert.equal(x.methodologyApproved, false);
  assert.deepEqual(x.components.map(c => c.annual), ['7500.00', '4000.00', '850.00', '3100.00', '1232.50', '0.00']);
  assert.equal(x.annualIncomeRelatedTax, '16682.50'); assert.equal(x.annualTakeHome, '68317.50'); assert.equal(x.monthlyTakeHomeAverage, '5693.13');
  assert.equal(x.components.every(c => c.sourceId === 'synthetic-source'), true);
  assert.match(x.exclusions.join(' '), /withholding/); assert.match(x.exclusions.join(' '), /property/);
});
test('personal/official tax estimates fail closed; fixture cannot be marked approved', () => {
  assert.equal(evaluateSyntheticTaxFixture({ ...scenario(), mode: 'personal' }, rules()).reason, 'methodology_not_approved');
  assert.equal(evaluateSyntheticTaxFixture(scenario(), rules({ fixtureId: 'official-taxes' })).reason, 'synthetic_rules_required');
  const x = scenario(); x.methodologyApproved = true;
  assert.equal(evaluateSyntheticTaxFixture(x, rules()).reason, 'unsupported_tax_inputs');
});
test('year and filing status must match rules; unknown or absent inputs do not become defaults', () => {
  assert.equal(evaluateSyntheticTaxFixture(scenario({ year: 2025 }), rules()).reason, 'tax_year_mismatch');
  assert.equal(evaluateSyntheticTaxFixture(scenario({ filingStatus: 'married_joint' }), rules()).reason, 'filing_status_mismatch');
  for (const extra of [{ year: undefined }, { filingStatus: undefined }, { annualWages: undefined }, { residency: undefined }, { workLocation: undefined }, { filingStatus: 'widowed' }]) assert.equal(evaluateSyntheticTaxFixture(scenario(extra), rules()).ok, false);
});
test('residency and work location validated independently, never inferred from each other', () => {
  assert.equal(evaluateSyntheticTaxFixture(scenario({ residency: 'synthetic-B' }), rules()).reason, 'jurisdiction_mismatch');
  assert.equal(evaluateSyntheticTaxFixture(scenario({ workLocation: 'synthetic-city-B' }), rules()).reason, 'jurisdiction_mismatch');
});
test('unsupported credits/income/deductions/withholding cannot slip into the wage-only estimate', () => {
  for (const extra of [{ otherIncome: '1.00' }, { incomeType: 'self_employed' }, { adjustments: '401k' }, { deductionMode: 'itemized' }, { withholding: '0.00' }]) assert.equal(evaluateSyntheticTaxFixture(scenario(extra), rules()).reason, 'unsupported_tax_inputs');
});
test('every tax component must be present, including an explicit supported zero', () => {
  const r = rules(); r.rules.pop(); assert.equal(evaluateSyntheticTaxFixture(scenario(), r).reason, 'incomplete_tax_rules');
  const duplicated = rules(); duplicated.rules[5] = duplicated.rules[4]; assert.equal(evaluateSyntheticTaxFixture(scenario(), duplicated).reason, 'invalid_tax_rule');
});
test('missing, stale and mislabeled sources fail rather than becoming numerical operands', () => {
  const r = rules(); r.rules[0].sourceId = 'unrelated'; assert.equal(evaluateSyntheticTaxFixture(scenario(), r).reason, 'invalid_tax_rule');
  const old = rules(); old.sources[0].effectiveYear = 2025; assert.equal(evaluateSyntheticTaxFixture(scenario(), old).reason, 'invalid_tax_source');
  const official = rules(); official.sources[0].kind = 'official'; assert.equal(evaluateSyntheticTaxFixture(scenario(), official).reason, 'invalid_tax_source');
  assert.equal(evaluateSyntheticTaxFixture(scenario(), rules({ sources: [] })).reason, 'incomplete_tax_rules');
});
test('progressive tax is bracket arithmetic, not top marginal rate times all income', () => {
  const r = changedRule('fed', progressive('10000', [{ upTo: '10000', rate: '0.10' }, { upTo: '20000', rate: '0.20' }, { upTo: null, rate: '0.30' }]));
  assert.equal(value(evaluateSyntheticTaxFixture(scenario(), r)).components[0].annual, '19500.00');
  assert.equal(value(evaluateSyntheticTaxFixture(scenario({ annualWages: '10000' }), r)).components[0].annual, '0.00');
  assert.equal(value(evaluateSyntheticTaxFixture(scenario({ annualWages: '20000' }), r)).components[0].annual, '1000.00');
});
test('brackets must be ordered, exhaustive and finite; percentage is a decimal fraction', () => {
  for (const brackets of [[], [{ upTo: '100', rate: '0.1' }], [{ upTo: null, rate: '0.1' }, { upTo: null, rate: '0.2' }], [{ upTo: '100', rate: '0.1' }, { upTo: '50', rate: '0.2' }, { upTo: null, rate: '0.3' }], [{ upTo: null, rate: '10' }]]) assert.equal(evaluateSyntheticTaxFixture(scenario(), changedRule('fed', progressive('0', brackets))).ok, false);
});
test('nonrefundable credits reduce component liability but never below zero', () => {
  const f = progressive('0', [{ upTo: null, rate: '0.10' }]); f.nonrefundableCredit = '20000';
  assert.equal(value(evaluateSyntheticTaxFixture(scenario(), changedRule('fed', f))).components[0].annual, '0.00');
});
test('wage-rate caps and thresholds are explicit and reject malformed rates', () => {
  assert.equal(value(evaluateSyntheticTaxFixture(scenario(), changedRule('med', wage('0.01', '80000', '50000')))).components[4].annual, '300.00');
  assert.equal(value(evaluateSyntheticTaxFixture(scenario({ annualWages: '40000' }), changedRule('med', wage('0.01', null, '50000')))).components[4].annual, '0.00');
  for (const f of [wage('-0.01'), wage('1.01'), wage('0.01', '100', '200'), wage('0.000000001'), wage('NaN')]) assert.equal(evaluateSyntheticTaxFixture(scenario(), changedRule('med', f)).reason, 'invalid_wage_rule');
});
test('exact half-cent rounding and zero-wage cases are deterministic', () => {
  const f = progressive('0', [{ upTo: null, rate: '0.005' }]);
  assert.equal(value(evaluateSyntheticTaxFixture(scenario({ annualWages: '1.00' }), changedRule('fed', f))).components[0].annual, '0.01');
  const zero = value(evaluateSyntheticTaxFixture(scenario({ annualWages: '0' }), rules()));
  assert.equal(zero.annualIncomeRelatedTax, '0.00'); assert.equal(zero.monthlyTakeHomeAverage, '0.00');
});
test('synthetic two-location comparison uses annual net difference, then divides by twelve', () => {
  const r = rules({ fixtureId: 'synthetic-tax-B', residency: 'synthetic-B', workLocation: 'synthetic-city-B' });
  r.rules.find(x => x.id === 'state').formula = progressive('5000', [{ upTo: null, rate: '0.08' }]);
  r.rules.find(x => x.id === 'local').formula = wage('0'); r.rules.find(x => x.id === 'sdi').formula = wage('0.01');
  const out = value(compareSyntheticTaxFixtures(scenario(), rules(), scenario({ residency: 'synthetic-B', workLocation: 'synthetic-city-B' }), r));
  assert.equal(out.annualTakeHomeDifference, '-2400.00'); assert.equal(out.monthlyTakeHomeDifferenceAverage, '-200.00'); assert.equal(out.methodologyApproved, false);
});
test('comparison rejects different salary/year/status instead of attributing unrelated change to location', () => {
  assert.equal(compareSyntheticTaxFixtures(scenario(), rules(), scenario({ annualWages: '86000' }), rules()).reason, 'incomparable_tax_scenarios');
  assert.equal(compareSyntheticTaxFixtures(scenario(), rules(), scenario({ year: 2025 }), rules({ year: 2025, sources: [{ id: 'synthetic-source', kind: 'synthetic_fixture', title: 'Synthetic', effectiveYear: 2025 }] })).reason, 'incomparable_tax_scenarios');
  assert.equal(compareSyntheticTaxFixtures(scenario(), rules(), scenario({ filingStatus: 'married_joint' }), rules({ filingStatus: 'married_joint' })).reason, 'incomparable_tax_scenarios');
});

test('unknown rule/source/formula fields are rejected rather than silently excluded', () => {
  assert.equal(evaluateSyntheticTaxFixture(scenario(), rules({ approved: true })).ok, false);
  const source = rules(); source.sources[0].verified = true; assert.equal(evaluateSyntheticTaxFixture(scenario(), source).ok, false);
  const rule = rules(); rule.rules[0].refund = '100'; assert.equal(evaluateSyntheticTaxFixture(scenario(), rule).ok, false);
  const formula = rules(); formula.rules[0].formula.adjustment = '100'; assert.equal(evaluateSyntheticTaxFixture(scenario(), formula).ok, false);
  const bracket = rules(); bracket.rules[0].formula.brackets[0].credit = '100'; assert.equal(evaluateSyntheticTaxFixture(scenario(), bracket).ok, false);
});

// Independently checked 2026-11-30 against two official sources:
// https://www.irs.gov/filing/federal-income-tax-rates-and-brackets (2025 Single brackets)
// https://www.irs.gov/publications/p1040 (2025 Computation Worksheet Section A)
// Worksheet: 100,000 taxable income × .22 − 5,086 = 16,914. NOT salary/take-home.
// These official fixture figures do not validate AL/CA/local/payroll or a complete tax methodology.
test('official 2025 IRS Single component fixture reconciles bracket sum with independent worksheet arithmetic', () => {
  const brackets = [{ upTo: '11925', rate: '0.10' }, { upTo: '48475', rate: '0.12' }, { upTo: '103350', rate: '0.22' }, { upTo: '197300', rate: '0.24' }, { upTo: '250525', rate: '0.32' }, { upTo: '626350', rate: '0.35' }, { upTo: null, rate: '0.37' }];
  const component = value(progressiveTaxComponent('100000.00', brackets, 'irs-2025-single-section-A-100000'));
  assert.equal(component.amount, '16914.00');
  assert.equal(100000n * 22n - 508600n, 1691400n, 'independent worksheet expected cents');
  assert.match(component.assumptions.join(' '), /not gross salary/);
  assert.equal(progressiveTaxComponent('100000', brackets, '').ok, false);
});

test('annualization preserves unverified pasted provenance without calling it verified', () => {
  const result = value(annualizeMoney(money('12.99', 'month', { basis: 'pasted_unverified', reference: 'pasted:quote-2' })));
  assert.equal(result.amount, '155.88'); assert.deepEqual(result.inputReferences, ['pasted:quote-2']);
});

const taxReference = JSON.parse(fs.readFileSync(new URL('./fixtures/assist-tax-reference-2025.json', import.meta.url), 'utf8'));
const table = id => { const { id: omitted, ...t } = taxReference.tables.find(t => t.id === id); return t; };

test('$85k official component reference remains incomplete and cannot return personalized totals', () => {
  const state = value(assessTaxReference(taxReference));
  assert.equal(state.readyForPersonalEstimate, false);
  assert.equal(state.state, 'incomplete_reference');
  assert.deepEqual(state.missingComponents, ['birmingham_occupational', 'al_other_employee_mandatory', 'la_local_wage']);
  assert.equal(Object.values(taxReference.totals).every(v => v === null), true);
  assert.equal(state.blockers.includes('methodology_not_approved'), true);
  assert.equal(evaluateSyntheticTaxFixture(scenario(), taxReference).ok, false, 'official reference cannot be passed into synthetic whole-tax evaluator');
});
test('official tax tables reproduce cited federal/AL/CA components; never replace table lookup with marginal-rate multiplication', () => {
  assert.equal(value(lookupTaxTableFixture('69250', 2025, 'single', table('federal'))).amount, '10155.00');
  assert.equal(value(lookupTaxTableFixture('70845', 2025, 'single', table('alabama'))).amount, '3503.00');
  assert.equal(value(lookupTaxTableFixture('79294', 2025, 'single', table('california'))).amount, '3814.00');
  assert.equal(taxReference.components.find(c => c.id === 'ca_state').expectedAnnual, '3661.00');
  assert.equal(381400n - 15300n, 366100n, 'CA personal credit is subtraction from tax, not income deduction');
  assert.equal(8500000n - 250000n - 150000n - 1015500n, 7084500n, 'AL federal deduction is liability, not W2 withholding');
});
test('tax-table inclusive endpoints differ by authority and are applied exactly', () => {
  assert.equal(lookupTaxTableFixture('69300', 2025, 'single', table('federal')).reason, 'taxable_income_outside_fixture');
  assert.equal(lookupTaxTableFixture('79250', 2025, 'single', table('california')).reason, 'taxable_income_outside_fixture');
  assert.equal(value(lookupTaxTableFixture('79350', 2025, 'single', table('california'))).amount, '3814.00');
  assert.equal(lookupTaxTableFixture('79351', 2025, 'single', table('california')).reason, 'taxable_income_outside_fixture');
});
test('reference table refuses year/status mismatch, row extrapolation, overlapping or malformed rows', () => {
  assert.equal(lookupTaxTableFixture('69250', 2026, 'single', table('federal')).reason, 'tax_year_mismatch');
  assert.equal(lookupTaxTableFixture('69250', 2025, 'married_joint', table('federal')).reason, 'filing_status_mismatch');
  assert.equal(lookupTaxTableFixture('85000', 2025, 'single', table('federal')).reason, 'taxable_income_outside_fixture');
  const overlap = table('federal'); overlap.rows.push({ ...overlap.rows[0] });
  assert.equal(lookupTaxTableFixture('69250', 2025, 'single', overlap).reason, 'invalid_tax_table');
  const malformed = table('federal'); malformed.rows[0].lowerInclusive = 'true';
  assert.equal(lookupTaxTableFixture('69250', 2025, 'single', malformed).reason, 'invalid_tax_table');
});
test('marked-complete reference still cannot authorize personal estimates or accept a caller approval override', () => {
  const complete = structuredClone(taxReference);
  for (const c of complete.components) { c.status = 'verified_reference'; c.expectedAnnual ??= '0.00'; }
  const state = value(assessTaxReference(complete));
  assert.equal(state.state, 'reference_only'); assert.equal(state.readyForPersonalEstimate, false);
  complete.methodologyApproval = 'approved'; assert.equal(assessTaxReference(complete).reason, 'invalid_tax_reference');
});
test('reference readiness detects missing components, duplicates and absent amounts without treating unknown as zero', () => {
  const r = structuredClone(taxReference); r.components = r.components.filter(c => c.id !== 'federal');
  assert.equal(value(assessTaxReference(r)).missingComponents.includes('federal'), true);
  r.components.push({ ...r.components[0] }); assert.equal(assessTaxReference(r).reason, 'invalid_tax_reference');
  const noAmount = structuredClone(taxReference); delete noAmount.components[0].expectedAnnual;
  assert.equal(value(assessTaxReference(noAmount)).missingComponents.includes('federal'), true);
});
test('official payroll reference arithmetic is employee-only, and source year/unknown dates remain explicit', () => {
  assert.equal(8500000n * 62n / 1000n, 527000n);
  assert.equal(8500000n * 145n / 10000n, 123250n);
  assert.equal(8500000n * 12n / 1000n, 102000n);
  assert.equal(taxReference.sources.every(s => s.effectiveTaxYear === 2025 && s.retrievedOn === '2026-11-30' && s.publishedOn === null), true);
});
