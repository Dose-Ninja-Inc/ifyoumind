// Existing Angular page + real local callable + scripted native tool protocol. No paid provider.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture, cleanupFixtureByEmail } from '../support/fixtures.mjs';

test('native preview: tool result, correction context, clear and open-ended advice', async ({ page }, info) => {
  const runId = `preview-${info.project.name}`;
  await cleanupFixtureByEmail(`t90-assist-founder.${runId}@qa.ifyoumind.test`).catch(() => {});
  const f = await createFixture('T90-assist-founder', { runId });
  const calls = [];
  page.on('request', r => { if (r.url().includes('/assistDecision') && r.method() === 'POST') calls.push(r.postDataJSON().data); });
  try {
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await page.addStyleTag({ content: '.firebase-emulator-warning{display:none}' });
    const reject = page.getByRole('button', { name: 'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await expect(page.getByRole('note')).toContainText('scripted answers');
    await page.getByRole('button', { name: /Compare Cable/ }).click();
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('article').first()).toContainText('$240');
    await expectAccessible(page);
    await page.getByLabel('Ask a follow-up or correct me').fill('Actually Fiber is $80 a month.');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    await expect(page.getByRole('article').last()).toContainText('$120');
    await expect(page.getByRole('article').last()).not.toContainText('$240');
    expect(calls.at(-1).history[0].localContext.calculation.candidate.amount).toBe(90);
    expect(calls.at(-1).history[0].localContext.said).toEqual(expect.arrayContaining([expect.stringContaining('$240')]));
    await expectNoHorizontalScroll(page);
    await page.getByRole('button', { name: 'Start a new question' }).click();
    await expect(page.getByRole('article')).toHaveCount(0);
    await page.getByText('More examples', {exact:true}).click();
    await page.getByRole('button', { name: /How can I make evenings/ }).click();
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('article').first()).toContainText('one essential task');
    expect(calls.at(-1).history).toBeUndefined();
    await expectAccessible(page);
  } finally { await cleanupFixture(f); }
});
