// Release 0 engine: general methods only. Expectations are computed by hand in the comments.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const load = async file => {
  const out = ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(out).toString('base64')}`);
};
const { analyze, interval, nextSteps, summaryText, periods } = await load('../src/app/think/think-engine.ts');
const { THINK_EXAMPLES } = await load('../src/app/think/think-examples.ts');
const ex = id => structuredClone(THINK_EXAMPLES.find(e => e.id === id).decision);
const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('evidence becomes the interval of plausible values; unresolved conflicts span both sources', () => {
  assert.deepEqual(interval({ type: 'value', value: 3 }), { low: 3, high: 3, uncertain: false, conflict: false });
  assert.deepEqual(interval({ type: 'range', low: 9, high: 4 }), { low: 4, high: 9, uncertain: true, conflict: false });
  assert.deepEqual(interval({ type: 'conflict', a: { value: 1620, source: 'x' }, b: { value: 1450, source: 'y' } }), { low: 1450, high: 1620, uncertain: true, conflict: true });
  assert.equal(interval({ type: 'conflict', a: { value: 1620, source: 'x' }, b: { value: 1450, source: 'y' }, chosen: 'b' }).low, 1450);
  assert.equal(interval({ type: 'unknown' }), null);
  assert.equal(interval(undefined), null);
  assert.equal(interval({ type: 'value', value: NaN }), null);
});

test('recurring money is scaled by the period, and only once the period is known', () => {
  assert.equal(periods({ kind: 'money', frequency: 'month' }, 24), 24);
  assert.equal(periods({ kind: 'money', frequency: 'year' }, 24), 2);
  assert.equal(periods({ kind: 'money', frequency: 'once' }, null), 1);
  assert.equal(periods({ kind: 'money', frequency: 'month' }, null), null);
});

test('storage unit: selling is ahead on money across both sources (24 months)', () => {
  const a = analyze(ex('storage'));
  // Keep: −145 × 24 = −3,480. Sell: +1,800 to +3,500.
  const t = Object.fromEntries(a.money.totals.map(x => [x.optionId, x]));
  assert.deepEqual([t.o1.low, t.o1.high], [-3480, -3480]);
  assert.deepEqual([t.o2.low, t.o2.high], [1800, 3500]);
  assert.equal(a.money.leader, 'o2'); assert.equal(a.money.decisive, true);
  assert.match(a.headline, /^On the money, Sell the contents comes out ahead/);
  assert.equal(a.breakEven, null, 'a one-time amount coming in has no fixed date, so no break-even');
  assert.equal(a.judgments.length, 1);
});

test('car: lease leads on midpoint, but the totals overlap and the tipping point is the car’s end value', () => {
  const a = analyze(ex('car'));
  const t = Object.fromEntries(a.money.totals.map(x => [x.optionId, x]));
  // Lease: −2,000 − 389×36 − (0..2,250) = −18,254 to −16,004. Buy: −3,000 − 612×36 + (5,100..8,100) = −19,932 to −16,932.
  assert.deepEqual([t.o1.low, t.o1.high], [-18254, -16004]);
  assert.deepEqual([t.o2.low, t.o2.high], [-19932, -16932]);
  assert.equal(a.money.leader, 'o1'); assert.equal(a.money.decisive, false);
  // Gap at midpoints: −17,129 − (−18,432) = 1,303. Buy's end value must exceed 6,600 + 1,303 = 7,903 for Buy to lead.
  const tp = a.tipping.find(x => x.label.includes('own at the end'));
  close(tp.threshold, 7903); assert.equal(tp.above, 'Buy with a loan'); assert.equal(tp.below, 'Lease');
  assert.equal(a.tipping.some(x => x.label.includes('extra-mile')), false, 'lease mileage cannot flip it alone (needs 2,428 > 2,250)');
  assert.equal(a.headline, 'It comes down to “What I’d own at the end” for Buy with a loan.');
  assert.equal(a.statements[0].verdict, 'cant');
});

test('daycare: closer is decisive, fee depends on which source is current, ratio is missing', () => {
  const d = ex('daycare'); let a = analyze(d);
  const byName = n => a.results.find(r => r.criterion.name === n);
  assert.equal(byName('Distance from home').leader, 'o1'); assert.equal(byName('Distance from home').decisive, true);
  assert.equal(byName('Monthly fee').decisive, false);
  assert.deepEqual(byName('Infants per adult').missing, ['o2']);
  // Fee tipping point: 1,535 + 540/12 = 1,580, Brightside's fee.
  close(a.tipping[0].threshold, 1580);
  assert.ok(a.limits.some(l => l.startsWith('Infants per adult')));
  assert.equal(a.headline, 'Little Oaks comes out ahead on distance from home, but it still depends on “Monthly fee” for Little Oaks.');
  assert.ok(nextSteps(d, a)[0].startsWith('Find out which monthly fee for Little Oaks is current'));
  d.evidence.c1.o1.chosen = 'b'; a = analyze(d);                 // the tour price, $1,620, applies
  assert.equal(a.results.find(r => r.criterion.name === 'Monthly fee').leader, 'o2');
  assert.equal(a.headline, 'It’s a trade-off: Brightside on the money, Little Oaks on distance from home.');
});

test('an unanticipated decision works with no special handling: tutor vs online course', () => {
  const d = { question: 'Should I hire a tutor or take an online course for my statistics exam?',
    options: [{ id: 't', name: 'Tutor' }, { id: 'c', name: 'Online course' }],
    criteria: [
      { id: 'cost', name: 'Total cost', kind: 'money', frequency: 'once', better: 'lower' },
      { id: 'hrs', name: 'Hours of my time', kind: 'number', unit: 'hours', better: 'lower' },
      { id: 'fit', name: 'Fits my schedule', kind: 'judgment', better: 'higher' }],
    evidence: { cost: { t: { type: 'range', low: 360, high: 540 }, c: { type: 'value', value: 79 } }, hrs: { t: { type: 'value', value: 12 }, c: { type: 'range', low: 20, high: 30 } } },
    horizonMonths: null, judgments: { fit: 't' } };
  const a = analyze(d);
  assert.equal(a.headline, 'It’s a trade-off: Online course on the money, Tutor on hours of my time.');
  assert.equal(a.money.needsHorizon, false, 'one-time money needs no period');
  assert.match(summaryText(d, a), /Fits my schedule: Tutor fits better/);
});

test('break-even for “pay more upfront, less each month”', () => {
  // Heat pump vs keep furnace: upfront 6,000 vs 0; monthly 90 vs 190 → 6,000 / 100 = 60 months.
  const d = { question: 'Replace the furnace with a heat pump?', options: [{ id: 'h', name: 'Heat pump' }, { id: 'f', name: 'Keep the furnace' }],
    criteria: [{ id: 'u', name: 'Upfront cost', kind: 'money', frequency: 'once', better: 'lower' }, { id: 'm', name: 'Energy bill', kind: 'money', frequency: 'month', better: 'lower' }],
    evidence: { u: { h: { type: 'value', value: 6000 }, f: { type: 'value', value: 0 } }, m: { h: { type: 'value', value: 90 }, f: { type: 'value', value: 190 } } }, horizonMonths: 36, judgments: {} };
  const a = analyze(d);
  close(a.breakEven.months, 60); assert.equal(a.breakEven.earlyLeader, 'f'); assert.equal(a.breakEven.laterLeader, 'h');
  assert.equal(a.money.leader, 'f'); assert.equal(a.money.decisive, true);   // over 3 years: −6,000−3,240 vs −6,840
});

test('honest limits: no numbers, judgment only, and recurring money without a period', () => {
  const base = { question: 'q', options: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], evidence: {}, horizonMonths: null, judgments: {} };
  assert.match(analyze({ ...base, criteria: [{ id: 'j', name: 'Feels right', kind: 'judgment', better: 'higher' }] }).headline, /about what matters to you/);
  assert.match(analyze({ ...base, criteria: [{ id: 'x', name: 'Cost', kind: 'money', frequency: 'once', better: 'lower' }] }).headline, /^Not enough numbers to compare yet/);
  const r = analyze({ ...base, criteria: [{ id: 'x', name: 'Rent', kind: 'money', frequency: 'month', better: 'lower' }], evidence: { x: { a: { type: 'value', value: 1 }, b: { type: 'value', value: 2 } } } });
  assert.ok(r.limits.some(l => l.includes('time period'))); assert.equal(r.money.needsHorizon, true);
  assert.equal(r.results[0].leader, 'a');
  assert.ok(analyze({ ...base, criteria: [{ id: 'x', name: 'Rent', kind: 'money', frequency: 'month', better: 'lower' }] }).statements.every(s => s.verdict !== 'yes'));
});

test('ties are stated as ties, and every analysis keeps a “can’t tell” on the overall choice', () => {
  const d = { question: 'q', options: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], criteria: [{ id: 'n', name: 'Distance', kind: 'number', unit: 'miles', better: 'lower' }],
    evidence: { n: { a: { type: 'value', value: 3 }, b: { type: 'value', value: 3 } } }, horizonMonths: null, judgments: {} };
  const a = analyze(d);
  assert.equal(a.results[0].tie, true);
  assert.ok(a.statements.some(s => s.text.includes('the same on distance') && s.verdict === 'yes'));
  assert.ok(a.statements.some(s => s.text.includes('clearly the right choice') && s.verdict === 'cant'));
});

test('the copied summary says nothing was saved and contains no invented values', () => {
  const d = ex('daycare'); const s = summaryText(d, analyze(d));
  assert.match(s, /nothing was saved/);
  for (const n of s.match(/\$[\d,]+/g) || []) assert.ok(['$1,450', '$1,620', '$1,580', '$17,400', '$19,440', '$18,960'].includes(n.replace(/−/, '')), n);
});
