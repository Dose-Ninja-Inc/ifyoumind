// When does the companion draw something, and with what? Pure rules, no browser, no model. Node 22.18+ reads the
// TypeScript directly:  node --test test/assist-visuals.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { planVisuals } from '../src/app/assist/visuals.ts';

const view = over => ({ route: 'answer', intent: 'recommend', understood: 'u', answer: ['a'], points: [], recommendation: { verdict: null, depends_on: [] }, to_check: [], question: null, follow_ups: [], removed: 0, ...over });
const option = (id, name, extra = {}) => ({ id, name, quote: name, source: 'question', ...extra });
const money = (value, per, origin = 'yours') => ({ status: 'value', value, unit: 'USD', per, origin });
const comparison = (cells, options = [option('a', 'Current'), option('b', 'Other')]) => ({ options, current: 'a', conclusion: [], table: [{ criterion: { id: 'cost', name: 'Cost', kind: 'cost', better: 'lower' }, cells }] });
const point = (kind, title) => ({ kind, title, detail: 'd', for_you: null, basis: 'general_knowledge', quote: null, verify: false });

test('text only by default', () => {
  assert.deepEqual(planVisuals(view({})), { balance: null, charts: [], table: false, lines: [] });
  assert.deepEqual(planVisuals(view({ route: 'professional', comparison: comparison({ a: money(1, 'month'), b: money(2, 'month') }) })).charts, []);
});

test('two recurring costs share a yearly scale; the original figure stays visible', () => {
  const p = planVisuals(view({ comparison: comparison({ a: money(70, 'month'), b: money(1200, 'year', 'supplied') }) }));
  assert.equal(p.charts.length, 1); assert.equal(p.charts[0].title, 'Cost, per year');
  assert.deepEqual(p.charts[0].bars.map(b => [b.value, b.given, b.converted, b.pasted, b.current]), [[840, '$70 a month', true, false, true], [1200, '$1,200 a year', false, true, false]]);
  assert.deepEqual(p.charts[0].bars.map(b => b.share), [0.7, 1]);
  assert.equal(p.table, false, 'the chart shows everything, so no duplicate table');
});

test('the table stays when the chart cannot show everything', () => {
  const three = [option('a', 'Current'), option('b', 'Other'), option('c', 'Third')];
  const gap = planVisuals(view({ comparison: comparison({ a: money(70, 'month'), b: money(120, 'month') }, three) }));
  assert.equal(gap.charts.length, 1); assert.equal(gap.table, true);
  const c = comparison({ a: money(70, 'month'), b: money(120, 'month') });
  c.table.push({ criterion: { id: 'speed', name: 'Speed', kind: 'measure', better: 'higher' }, cells: { a: { status: 'value', value: 100, unit: 'Mbps' }, b: { status: 'value', value: 200, unit: 'Mbps' } } });
  assert.equal(planVisuals(view({ comparison: c })).table, true);
});

test('never mixes one-off with recurring, never charts hourly or per-use, never charts one value', () => {
  for (const cells of [{ a: money(595, 'year') }, { a: money(70, 'month'), b: money(349, 'once') }, { a: money(20, 'hour'), b: money(30, 'hour') },
    { a: money(3, 'use'), b: money(70, 'month') }, { a: money(0, 'month'), b: money(0, 'month') }])
    assert.deepEqual(planVisuals(view({ comparison: comparison(cells) })).charts, [], JSON.stringify(cells));
});

test('an implied "without it: $0" is never charted or counted (issue #153)', () => {
  const p = planVisuals(view({ comparison: comparison({ a: money(1200, 'once'), _without: money(0, 'month', 'implied') },
    [option('a', 'A newer version'), option('_without', 'Without it', { implicit: true })]) }));
  assert.deepEqual(p.charts, []); assert.equal(p.table, false);
  assert.deepEqual(p.lines, [{ name: 'A newer version', facts: 'cost $1,200 one-off' }]);
});

test('for and against: both sides, three points, and only where "in favour" is unambiguous', () => {
  const points = [point('benefit', 'B1'), point('benefit', 'B2'), point('drawback', 'D1'), point('cost', 'C'), point('consideration', 'K')];
  assert.deepEqual(planVisuals(view({ points })).balance, { favour: ['B1', 'B2'], against: ['D1'] });
  assert.ok(planVisuals(view({ intent: 'explain', points })).balance);
  for (const intent of ['compare', 'investigate', 'think_through', 'other']) assert.equal(planVisuals(view({ intent, points })).balance, null, intent);
  assert.equal(planVisuals(view({ points: [point('benefit', 'B1'), point('drawback', 'D1')] })).balance, null);
  assert.equal(planVisuals(view({ points: [point('benefit', 'B1'), point('benefit', 'B2'), point('cost', 'C')] })).balance, null);
  assert.equal(planVisuals(view({ points: points.slice(0, 3) })).balance, null, 'three points need no summary');
});
