// The visuals on /assist, driven by a canned reply (no model): they appear when useful, read without colour, pass axe
// and don't scroll sideways. The rules themselves are tested in test/assist-visuals.test.mjs.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture } from '../support/fixtures.mjs';
import { sampleReply as answer } from '../support/assist-sample-reply.mjs';

// A visual-only master build intentionally has no backend preview function. Keep this response-only
// suite independent of that optional development endpoint; never allow/ignore its browser errors.
test.beforeEach(async ({ page }) => {
  await page.route('**/assistPreviewExamples', route => {
    const headers = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
    return route.request().method() === 'OPTIONS' ? route.fulfill({ status:204, headers }) : route.fulfill({ status:200, headers, contentType:'application/json', body:JSON.stringify({ result:{ examples:[] } }) });
  });
});

test('the recommendation and picture lead; detail and sources open on a tap', async ({ page }, info) => {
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
    await page.getByLabel(/Send my questions|Use my question/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    const turn = page.getByRole('article').first();
    await expect(turn.getByRole('heading', { level: 2 })).toBeVisible();
    // The recommendation leads; unstructured qualifications are never hidden.
    await expect(turn.locator('.verdict')).toContainText('find the cause of the drops');
    await expect(turn.getByText('A satellite service is most useful')).toBeVisible();
    await expect(turn.getByRole('list').filter({ hasText: 'How costly an outage is for you' }).first()).toBeVisible();
    await expect(turn.getByText('Whether you have a clear view of the sky')).toHaveCount(1);   // exact duplicate removed
    // Caveats in point prose remain visible. Only exact source quotes use disclosure.
    const card = turn.locator('.cards li').filter({ hasText: 'Needs a clear view of the sky' });
    await expect(card.getByText('General knowledge · check')).toBeVisible();
    await expect(card.getByText('Trees, roofs and tall buildings')).toBeVisible();
    const evidence = turn.getByText('Evidence for An independent fallback');
    await expect(turn.getByText('From what you told me: “I need a backup for work”')).toBeHidden();
    await evidence.focus(); await page.keyboard.press('Enter');
    await expect(turn.getByText('From what you told me: “I need a backup for work”')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(turn.getByText('From what you told me: “I need a backup for work”')).toBeHidden();
    await expect(turn.getByText('Current hardware and monthly charges')).toBeVisible();
    await expect(turn.getByRole('table')).toHaveCount(0);
    await expect(turn.getByText('about $600 a year cheaper')).toBeVisible();   // the calculator's own sentence stays
    await expect(turn.getByRole('figure')).toBeHidden();
    await turn.getByText('Numbers and comparison', { exact:true }).click();
    const chart = turn.getByRole('figure');
    await expect(chart).toContainText('Cost, per year'); await expect(chart).toContainText('$840'); await expect(chart).toContainText('$1,440');
    await expect(chart).toContainText('from $70 a month');
    const widths = await chart.locator('.fill').evaluateAll(els => els.map(e => e.getBoundingClientRect().width));
    expect(Math.abs(widths[0] / widths[1] - 840 / 1440)).toBeLessThan(0.02);
    await page.screenshot({ path: `test-results/assist-visuals/visuals-${info.project.name}.png`, fullPage: true, scale: 'css' });
    await expectAccessible(page);
    for (const d of await turn.locator('details > summary').all()) await d.click();   // everything opened: still accessible
    await expectAccessible(page);
    for (const w of [320, 390, 820, 1280]) { await page.setViewportSize({ width: w, height: 844 }); await expectNoHorizontalScroll(page); }
  } finally { await cleanupFixture(f).catch(() => {}); }
});

// These are presentation regressions for mandatory product cases, not a model evaluation.
import { decisionCases } from '../support/assist-decision-cases.mjs';
for (const scenario of decisionCases) {
  test(`decision case ${scenario.id}: qualifications stay visible and no unsupported chart appears`, async ({ page }) => {
    const f = await createFixture(`T95-${scenario.id}`);
    try {
      await page.route('**/assistDecision', route => {
        const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
        return route.request().method() === 'OPTIONS' ? route.fulfill({ status: 204, headers }) : route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ result: { state: 'ok', answer: scenario.answer } }) });
      });
      await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
      await page.addStyleTag({ content: '.firebase-emulator-warning{display:none}' });
      const reject = page.getByRole('button', { name: 'Reject analytics' });
      if (await reject.isVisible().catch(() => false)) await reject.click();
      await page.getByLabel('Your question').fill(scenario.question);
      await page.getByLabel(/Send my questions|Use my question/).check();
      await page.getByRole('button', { name: 'Ask' }).click();
      const turn = page.getByRole('article').first();
      await expect(turn.getByText(scenario.visible, { exact: false })).toBeVisible();
      await expect(turn.getByRole('figure')).toHaveCount(0);
      await expect(page.getByRole('button', { name: scenario.answer.question, exact: true })).toHaveCount(0);
      await expect(page.getByLabel(scenario.answer.question)).toBeVisible();
      if (scenario.absent) await expect(turn).not.toContainText(scenario.absent);
      await expectAccessible(page);
      for (const width of [320, 390]) { await page.setViewportSize({ width, height: 844 }); await expectNoHorizontalScroll(page); }
    } finally { await cleanupFixture(f).catch(() => {}); }
  });
}

test('a stated zero cost draws no positive-width bar', async ({ page }) => {
  const f = await createFixture('T97-zero-cost');
  const zero = structuredClone(answer);
  zero.comparison.table[0].cells.a.value = 0;
  zero.comparison.conclusion = [];
  try {
    await page.route('**/assistDecision', route => {
      const headers = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
      return route.request().method() === 'OPTIONS' ? route.fulfill({ status:204, headers }) : route.fulfill({ status:200, headers, contentType:'application/json', body:JSON.stringify({ result:{ state:'ok', answer:zero } }) });
    });
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await page.addStyleTag({ content:'.firebase-emulator-warning{display:none}' });
    const reject = page.getByRole('button', { name:'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page.getByLabel('Your question').fill('Compare the figures I supplied.');
    await page.getByLabel(/Send my questions|Use my question/).check();
    await page.getByRole('button', { name:'Ask' }).click();
    await page.getByText('Numbers and comparison', { exact:true }).click();
    const figure = page.getByRole('figure');
    await expect(figure).toContainText('$0');
    await expect(figure.locator('.fill').first()).toHaveCSS('width', '0px');
  } finally { await cleanupFixture(f).catch(() => {}); }
});

test('clearing during a follow-up prevents its late reply from restoring private context', async ({ page }) => {
  const f = await createFixture('T98-clear-pending');
  let release, started;
  const pending = new Promise(resolve => { release = resolve; });
  const requested = new Promise(resolve => { started = resolve; });
  let count = 0;
  try {
    await page.route('**/assistDecision', async route => {
      const headers = { 'access-control-allow-origin':'*', 'access-control-allow-headers':'*', 'access-control-allow-methods':'POST, OPTIONS' };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status:204, headers });
      const n = ++count;
      if (n === 2) { started(); await pending; }
      const response = { ...decisionCases[2].answer, understood:n === 2 ? 'Stale private decision' : n === 3 ? 'Your new decision' : 'Initial decision', question:null };
      await route.fulfill({ status:200, headers, contentType:'application/json', body:JSON.stringify({ result:{ state:'ok', answer:response } }) });
    });
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await page.addStyleTag({ content:'.firebase-emulator-warning{display:none}' });
    const reject = page.getByRole('button', { name:'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page.getByLabel('Your question').fill('My initial private decision.');
    await page.getByLabel(/Send my questions|Use my question/).check();
    await page.getByRole('button', { name:'Ask' }).click();
    await expect(page.getByRole('article')).toHaveCount(1);
    await page.locator('#fu').fill('Old private follow-up.');
    await page.getByRole('button', { name:'Send' }).click();
    await requested;
    await page.getByRole('button', { name:'Start a new question' }).click();
    await expect(page.getByRole('article')).toHaveCount(0);
    await expect(page.getByLabel(/Send my questions|Use my question/)).not.toBeChecked();
    await page.getByLabel('Your question').fill('A different new question.');
    await page.getByLabel(/Send my questions|Use my question/).check();
    await page.getByRole('button', { name:'Ask' }).click();
    await expect(page.getByRole('heading', { name:'Your new decision', exact:true })).toBeVisible();
    const done = page.waitForResponse(r => r.url().endsWith('/assistDecision') && r.request().postDataJSON()?.data?.question === 'Old private follow-up.');
    release(); await (await done).finished();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(page.getByRole('heading', { name:'Your new decision', exact:true })).toBeVisible();
    await expect(page.getByText('Stale private decision')).toHaveCount(0);
    expect(count).toBe(3);
    await expectAccessible(page);
  } finally { release(); await page.unrouteAll({ behavior:'wait' }); await cleanupFixture(f).catch(() => {}); }
});
