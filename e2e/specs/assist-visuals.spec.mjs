// The visuals on /assist, driven by a canned reply (no model): they appear when useful, read without colour, pass axe
// and don't scroll sideways. The rules themselves are tested in test/assist-visuals.test.mjs.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture } from '../support/fixtures.mjs';
import { sampleReply as answer } from '../support/assist-sample-reply.mjs';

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
    await page.getByLabel(/Send my questions/).check();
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
      await page.getByLabel(/Send my questions/).check();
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
