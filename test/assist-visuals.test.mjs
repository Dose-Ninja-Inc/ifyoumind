// Compile pure presentation rules so the same tests run on Node 20 and Node 22.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const source = fs.readFileSync(new URL('../src/app/assist/visuals.ts', import.meta.url), 'utf8');
const calc = fs.readFileSync(new URL('../src/app/assist/calculations.ts', import.meta.url), 'utf8');
const calcJs = ts.transpileModule(calc, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const calcUrl = 'data:text/javascript;base64,' + Buffer.from(calcJs).toString('base64');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText.replace("'./calculations'", JSON.stringify(calcUrl));
const { planAnswer, cardShowsForYou } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

const view = over => ({ route: 'answer', intent: 'recommend', understood: 'u', answer: ['a'], points: [], recommendation: { verdict: null, depends_on: [] }, to_check: [], question: null, follow_ups: [], removed: 0, ...over });
const option = (id, name, extra = {}) => ({ id, name, quote: name, source: 'question', ...extra });
const money = (value, per, origin = 'yours') => ({ status: 'value', value, unit: 'USD', per, origin });
const comparison = (cells, options = [option('a', 'Current'), option('b', 'Other')]) => ({ options, current: 'a', conclusion: [], table: [{ criterion: { id: 'cost', name: 'Cost', kind: 'cost', better: 'lower' }, cells }] });
const point = (kind, title) => ({ kind, title, detail: 'd', for_you: null, basis: 'general_knowledge', quote: null, verify: false });

test('text only by default', () => {
  assert.deepEqual(planAnswer(view({})), { verdict: null, shown: ['a'], more: [], changers: [], checks: [], cards: [], paired: false, charts: [], table: false, lines: [] });
  const referred = planAnswer(view({ route: 'professional', answer: ['p1'], recommendation: { verdict: 'V', depends_on: [] }, points: [point('benefit', 'B'), point('drawback', 'D')], comparison: comparison({ a: money(1, 'month'), b: money(2, 'month') }) }));
  assert.deepEqual([referred.charts, referred.table, referred.shown, referred.more], [[], false, ['p1'], []], 'a referral is never drawn or folded away');
});

test('two recurring costs share a yearly scale; the original figure stays visible', () => {
  const p = planAnswer(view({ comparison: comparison({ a: money(70, 'month'), b: money(1200, 'year', 'supplied') }) }));
  assert.equal(p.charts.length, 1); assert.equal(p.charts[0].title, 'Cost, per year');
  assert.deepEqual(p.charts[0].bars.map(b => [b.value, b.given, b.converted, b.pasted, b.current]), [[840, '$70 a month', true, false, true], [1200, '$1,200 a year', false, true, false]]);
  assert.deepEqual(p.charts[0].bars.map(b => b.share), [0.7, 1]);
  assert.equal(p.table, false, 'the chart shows everything, so no duplicate table');
});

test('the table stays when the chart cannot show everything', () => {
  const three = [option('a', 'Current'), option('b', 'Other'), option('c', 'Third')];
  const gap = planAnswer(view({ comparison: comparison({ a: money(70, 'month'), b: money(120, 'month') }, three) }));
  assert.equal(gap.charts.length, 1); assert.equal(gap.table, true);
  const c = comparison({ a: money(70, 'month'), b: money(120, 'month') });
  c.table.push({ criterion: { id: 'speed', name: 'Speed', kind: 'measure', better: 'higher' }, cells: { a: { status: 'value', value: 100, unit: 'Mbps' }, b: { status: 'value', value: 200, unit: 'Mbps' } } });
  assert.equal(planAnswer(view({ comparison: c })).table, true);
});

test('never mixes one-off with recurring, never charts hourly or per-use, never charts one value', () => {
  for (const cells of [{ a: money(595, 'year') }, { a: money(70, 'month'), b: money(349, 'once') }, { a: money(20, 'hour'), b: money(30, 'hour') },
    { a: money(3, 'use'), b: money(70, 'month') }, { a: money(0, 'month'), b: money(0, 'month') }])
    assert.deepEqual(planAnswer(view({ comparison: comparison(cells) })).charts, [], JSON.stringify(cells));
});

test('an implied "without it: $0" is never charted or counted (issue #153)', () => {
  const p = planAnswer(view({ comparison: comparison({ a: money(1200, 'once'), _without: money(0, 'month', 'implied') },
    [option('a', 'A newer version'), option('_without', 'Without it', { implicit: true })]) }));
  assert.deepEqual(p.charts, []); assert.equal(p.table, false);
  assert.deepEqual(p.lines, [{ name: 'A newer version', facts: 'cost $1,200 one-off' }]);
});

test('a recommendation never hides a qualification carried only by prose', () => {
  const answer = ['p1', 'p2', 'p3'], recommendation = { verdict: 'V', depends_on: [] }, points = [point('benefit', 'B'), point('drawback', 'D')];
  assert.deepEqual([planAnswer(view({ answer, recommendation, points })).shown, planAnswer(view({ answer, recommendation, points })).more], [answer, []]);
  const why = planAnswer(view({ intent: 'explain', answer, recommendation, points }));
  assert.deepEqual([why.shown, why.more], [answer, []]);
  for (const over of [{ points }, { recommendation, points: [point('benefit', 'B')] }, { recommendation }])
    assert.deepEqual(planAnswer(view({ answer, ...over })).shown, answer, JSON.stringify(over));
});

test('cards keep every point, its source and its detail; no scores or counts are made', () => {
  const points = [point('consideration', 'K'), { ...point('benefit', 'B'), basis: 'your_words', quote: 'my words', for_you: 'short' }, point('cost', 'C'), { ...point('drawback', 'D'), verify: true, for_you: 'x'.repeat(91) }];
  const p = planAnswer(view({ points }));
  assert.deepEqual(p.cards.map(c => [c.label, c.title, c.source]), [['Upside', 'B', 'You told me'], ['Downside', 'D', 'General knowledge · check'], ['Cost', 'C', 'General knowledge'], ['Consider', 'K', 'General knowledge']]);
  assert.equal(p.cards[0].quote, 'my words'); assert.ok(p.cards.every(c => c.detail === 'd'));
  assert.deepEqual(p.cards.slice(0, 2).map(cardShowsForYou), [true, false]);
  assert.doesNotMatch(JSON.stringify(Object.keys(p)), /score|weight|confidence|count/i);
  assert.equal(p.paired, true);
  for (const intent of ['compare', 'investigate', 'think_through', 'other']) assert.equal(planAnswer(view({ intent, points })).paired, false, intent);
});

test('only exact duplicate checks are removed; similar wording may change meaning', () => {
  const recommendation = { verdict: 'V', depends_on: ['Whether you have a clear view of the sky', 'The price of the equipment'] };
  const p = planAnswer(view({ recommendation, to_check: ['Do you have a clear view of the sky', 'The price of the monthly service', 'Outage history'] }));
  assert.deepEqual(p.changers, recommendation.depends_on);
  assert.deepEqual(p.checks, ['Do you have a clear view of the sky', 'The price of the monthly service', 'Outage history']);
  assert.deepEqual(planAnswer(view({ to_check: ['A'], recommendation: { verdict: null, depends_on: ['A thing'] } })).changers, [], 'no recommendation, nothing for it to depend on');
});


test('no currency mixing, ungrounded origins, excessive precision or overflowing bars', () => {
  for (const bad of [{ ...money(100, 'month'), unit: 'EUR' }, { ...money(100, 'month'), unit: null },
    { ...money(100, 'month'), origin: undefined }, money(0.001, 'month'), money(Number.MAX_SAFE_INTEGER, 'month'), money(Infinity, 'month'), money(-1, 'month')]) {
    assert.deepEqual(planAnswer(view({ comparison: comparison({ a: money(70, 'month'), b: bad }) })).charts, []);
  }
  const decimal = planAnswer(view({ comparison: comparison({ a: money(0.29, 'month'), b: money(0.58, 'month') }) }));
  assert.deepEqual(decimal.charts[0].bars.map(b => b.value), [3.48, 6.96]);
});

test('negation and long material qualifications survive unchanged; only literal repeats disappear', () => {
  const warning = 'This is not a verified quote. Eligibility and local taxes could change the decision.';
  const p = planAnswer(view({ answer: ['V', warning, warning], recommendation: { verdict: 'V', depends_on: ['You are eligible'] },
    points: [point('benefit', 'B'), point('drawback', 'D')], to_check: ['You are not eligible', 'You are eligible'] }));
  assert.deepEqual(p.shown, [warning]); assert.deepEqual(p.more, []);
  assert.deepEqual(p.checks, ['You are not eligible']);
});
