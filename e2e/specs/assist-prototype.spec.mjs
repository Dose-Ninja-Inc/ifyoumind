// Founder-only decision assistant, local preview: the real page, the real callable in the Functions emulator, the
// simulated model. Desktop and mobile; accessibility checked at each step. No request leaves 127.0.0.1.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture, cleanupFixtureByEmail } from '../support/fixtures.mjs';

const founder = async project => {
  const runId = `preview-${project}`;
  await cleanupFixtureByEmail(`t90-assist-founder.${runId}@qa.ifyoumind.test`).catch(() => {});
  return createFixture('T90-assist-founder', { runId });
};

test('a founder asks, sees what was understood, corrects it, answers one question and gets a personal comparison', async ({ page }, info) => {
  const f = await founder(info.project.name);
  const calls = [];
  page.on('request', r => { if (r.url().includes('/assistDecision')) calls.push(r.postDataJSON().data); });
  try {
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await expect(page.getByRole('heading', { name: 'What are you deciding?' })).toBeVisible();
    await expect(page.getByRole('note')).toContainText('simulated model');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');   // set by the site's page metadata for unlisted routes
    await expectAccessible(page);

    // 1. An everyday question (an example the simulated model knows). Consent is required first.
    await page.getByRole('button', { name: /yoga drop-in/ }).click();
    await page.getByRole('button', { name: 'Think it through' }).click();
    await expect(page.getByRole('alert')).toContainText('Tick the box');
    expect(calls).toEqual([]);
    await page.getByLabel(/Send my question and the text above to OpenAI/).check();
    await page.getByRole('button', { name: 'Think it through' }).click();

    // 2. What was understood.
    const understood = page.getByRole('heading', { name: 'Here’s what I understood' });
    await expect(understood).toBeFocused();
    await expect(page.locator('.understood')).toHaveText('You’re choosing between yoga drop-in and monthly membership.');
    await expectAccessible(page);

    // 3. One relevant question, answered.
    await expect(page.getByText('About how many times a month would you use yoga drop-in?')).toBeVisible();
    await page.getByLabel('How many').fill('6');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.locator('.lead')).toHaveText('On cost, yoga drop-in is about $360 a year cheaper than monthly membership.');
    await expect(page.getByText('Nothing more needed.')).toBeVisible();
    await expect(page.locator('.told')).toHaveText('You told me: about 6 times a month for yoga drop-in.');
    await page.screenshot({ path: `test-results/assist-prototype/answered-${info.project.name}.png`, fullPage: true });

    // 4. The comparison shows where each figure came from.
    const table = page.getByRole('region', { name: 'Comparison table' });
    await expect(table).toContainText('$15 each time');
    await expect(table).toContainText('Your words: “a $15-per-class yoga drop-in”');
    await expectAccessible(page);

    // 5. Correct a misunderstanding: they already have the membership and would switch.
    await page.getByRole('button', { name: 'I already have monthly membership' }).click();
    await expect(page.locator('.understood')).toContainText('You already have monthly membership');
    await page.getByRole('button', { name: 'Switch from monthly membership' }).click();
    await expect(page.locator('.understood')).toHaveText('You have monthly membership and are thinking of switching to yoga drop-in.');
    await expect(page.locator('.lead')).toContainText('Replacing monthly membership with yoga drop-in would save about $360 a year');
    await expect(table).toContainText('what you have');
    await page.screenshot({ path: `test-results/assist-prototype/corrected-${info.project.name}.png`, fullPage: true });

    // 6. Revise: edit the question (consent asked again), then a cancel decision, corrected to "keep".
    await page.getByRole('button', { name: 'Edit question' }).click();
    await expect(page.getByLabel('Your question')).toHaveValue(/yoga drop-in/);
    await page.getByRole('button', { name: /cancel my meal delivery/ }).click();
    await page.getByLabel(/Send my question/).check();
    await page.getByRole('button', { name: 'Think it through' }).click();
    await expect(page.locator('.lead')).toHaveText('Cancelling meal delivery subscription would save about $720 a year.');
    await page.getByRole('button', { name: 'I’m thinking of keeping it' }).click();
    await expect(page.locator('.lead')).toHaveText('Giving up meal delivery subscription would save about $720 a year.');

    // 7. A question it can't read gets one question back; a legal one is routed.
    await page.getByRole('button', { name: 'Start again' }).click();
    await page.getByLabel('Your question').fill('Should I learn the cello or the violin?');
    await page.getByLabel(/Send my question/).check();
    await page.getByRole('button', { name: 'Think it through' }).click();
    await expect(page.locator('.understood')).toHaveText('Tell me a bit more: what are the options you’re choosing between?');
    await expectAccessible(page);

    // Model calls only for new questions (3); answers and corrections send the reading back, with consent each time.
    const first = calls.filter(c => !c.frame);
    expect(first.length).toBe(3);
    expect(calls.every(c => c.consent === 'decision-assistant-v1')).toBe(true);
    expect(calls.filter(c => c.frame).length).toBe(4);
    for (const w of [320, 390, 820, 1280]) { await page.setViewportSize({ width: w, height: 844 }); await expectNoHorizontalScroll(page); }
    await page.screenshot({ path: `test-results/assist-prototype/final-${info.project.name}.png`, fullPage: true });
  } finally { await cleanupFixture(f).catch(() => {}); }
});

test('a signed-in account that is not on the allowlist sees a plain message, and no examples', async ({ page }) => {
  const other = await createFixture('T92-assist-other');
  try {
    await signInThroughUi(page, other, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await expect(page.getByRole('heading', { name: 'What are you deciding?' })).toBeVisible();
    await expect(page.getByRole('note')).toHaveCount(0);
    await page.getByLabel('Your question').fill('Should I cancel my streaming bundle?');
    await page.getByLabel(/Send my question/).check();
    await page.getByRole('button', { name: 'Think it through' }).click();
    await expect(page.getByRole('heading', { name: /isn’t open to this account yet/ })).toBeVisible();
    await expectAccessible(page);
  } finally { await cleanupFixture(other).catch(() => {}); }
});

test('signed out: /assist goes to sign in', async ({ page }) => {
  await page.goto('/assist');
  await expect(page).toHaveURL(/\/login\?/);
});
