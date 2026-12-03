// Generic money contracts, explicitly transpiled for Node20 compatibility.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../src/app/assist/money.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { annualizeMoney, moneyDifference } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const money = (amount, period = 'year', extra = {}) => ({ amount, currency:'USD', period, basis:'user_stated', reference:'user:quote-1', ...extra });
const value = result => { assert.equal(result.ok,true,result.reason); return result.value; };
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
