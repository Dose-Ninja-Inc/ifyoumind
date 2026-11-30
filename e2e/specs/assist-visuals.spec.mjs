// The visuals on /assist, driven by a canned reply (no model): they appear when useful, read without colour, pass axe
// and don't scroll sideways. The rules themselves are tested in test/assist-visuals.test.mjs.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture } from '../support/fixtures.mjs';

const cost = (value, per) => ({ status: 'value', value, unit: 'USD', per, origin: 'yours' });
const point = (kind, title) => ({ kind, title, detail: 'Illustrative detail for this test.', for_you: null, basis: 'general_knowledge', quote: null, verify: true });
const answer = { route: 'answer', intent: 'recommend', understood: 'Whether to switch from your current internet service.', answer: ['Illustrative reply used to test the layout.'],
  points: [point('benefit', 'Works where cables don’t reach'), point('benefit', 'A second, independent connection'), point('drawback', 'Needs a clear view of the sky'), point('consideration', 'How often you lose service now'), point('consideration', 'Whether both are worth keeping')],
  recommendation: { verdict: 'Illustrative view.', depends_on: [] }, to_check: [], question: null, follow_ups: [], removed: 0,
  comparison: { current: 'a', conclusion: [], options: [{ id: 'a', name: 'Current provider', quote: 'q', source: 'context' }, { id: 'b', name: 'Satellite service', quote: 'q', source: 'question' }],
    table: [{ criterion: { id: 'cost', name: 'Cost', kind: 'cost', better: 'lower' }, cells: { a: cost(70, 'month'), b: cost(120, 'month') } }] } };

test('visuals appear under the answer, with values in text', async ({ page }, info) => {
  const f = await createFixture('T93-assist-visuals');
  try {
    await page.route('**/assistDecision', route => {
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
      return route.request().method() === 'OPTIONS' ? route.fulfill({ status: 204, headers }) : route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ result: { state: 'ok', answer } }) });
    });
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await page.addStyleTag({ content: '.firebase-emulator-warning{display:none}' });   // emulator-only banner; it covers buttons on small screens
    const reject = page.getByRole('button', { name: 'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page.getByLabel('Your question').fill('Should I switch my internet service?');
    await page.getByLabel(/Send my questions/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    const turn = page.getByRole('article').first();
    await expect(turn.getByRole('region', { name: 'For and against at a glance' })).toContainText('Needs a clear view of the sky');
    const chart = turn.getByRole('figure');
    await expect(chart).toContainText('Cost, per year'); await expect(chart).toContainText('$840'); await expect(chart).toContainText('$1,440');
    await expect(chart).toContainText('from $70 a month');
    await expect(turn.getByRole('table')).toHaveCount(0);   // the chart already says it all
    const widths = await chart.locator('.fill').evaluateAll(els => els.map(e => e.getBoundingClientRect().width));
    expect(Math.abs(widths[0] / widths[1] - 840 / 1440)).toBeLessThan(0.02);
    await page.screenshot({ path: `test-results/assist-visuals/visuals-${info.project.name}.png`, fullPage: true });
    await expectAccessible(page);
    for (const w of [320, 390, 820, 1280]) { await page.setViewportSize({ width: w, height: 844 }); await expectNoHorizontalScroll(page); }
  } finally { await cleanupFixture(f).catch(() => {}); }
});
