// Founder-only decision companion, local preview: the real page, the real callable in the Functions emulator, the
// simulated model (hand-written example answers). Desktop and mobile; accessibility checked at each step.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture, cleanupFixtureByEmail } from '../support/fixtures.mjs';

const founder = async project => {
  const runId = `preview-${project}`;
  await cleanupFixtureByEmail(`t90-assist-founder.${runId}@qa.ifyoumind.test`).catch(() => {});
  return createFixture('T90-assist-founder', { runId });
};

test('a founder asks in plain words, gets an answer that explains, sees where each point comes from, and follows up', async ({ page }, info) => {
  const f = await founder(info.project.name);
  const calls = [];
  page.on('request', r => { if (r.url().includes('/assistDecision')) calls.push(r.postDataJSON().data); });
  // The Auth emulator's own warning bar (local testing only) covers the bottom of small screens; hide it as other specs do.
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.firebase-emulator-warning{display:none!important}'; document.head.appendChild(st); }));
  try {
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await expect(page.getByRole('heading', { name: 'Let’s figure it out.' })).toBeVisible();
    // Decline optional analytics so the consent banner doesn't cover the follow-up box on small screens.
    const reject = page.getByRole('button', { name: 'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await expect(page.getByRole('note')).toContainText('scripted answers');
    await expectAccessible(page);

    // Ask: an explanatory question, not a comparison. Consent first.
    await page.getByRole('button', { name: /Why should I upgrade my MacBook Air M2/ }).click();
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('alert').first()).toContainText('Tick the box');
    expect(calls).toEqual([]);
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();

    // Understand + explain: the answer leads, and it explains rather than quoting a price.
    const turn = page.getByRole('article').first();
    await expect(turn.getByRole('heading', { level: 2 })).toBeFocused();
    await expect(turn.locator('.para').first()).toContainText('you may not need to');   // "why" keeps its first paragraph in view
    await expect(turn.getByText('The reasons people upgrade are usually specific')).toBeVisible();
    await expect(turn.getByRole('heading', { name: 'Recommendation' })).toBeVisible();
    await expect(turn.getByText('General knowledge · check', { exact: true }).first()).toBeVisible();
    await expect(turn.getByRole('heading', { name: /^(Worth checking before you decide|Other things to check)$/ })).toBeAttached();
    await expect(turn.locator('.check-single, .list li').first()).toBeVisible();
    await expect(turn).toContainText('I haven’t looked anything up.');
    await expect(turn).not.toContainText('$');
    await page.screenshot({ path: `test-results/assist-prototype/explain-${info.project.name}.png`, fullPage: true });
    await expectAccessible(page);

    // Explore: a suggested follow-up continues the conversation with the earlier turn as context.
    await page.getByRole('button', { name: 'What would I notice day to day with a newer model?' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    expect(calls.at(-1).history).toEqual([{ question: 'Why should I upgrade my MacBook Air M2 to a more modern version?', understood: expect.any(String), told: expect.stringContaining('Keep your M2') }]);   // the view travels with the follow-up

    // Personal circumstances: what they already have changes the question; their own figure is shown and sourced.
    await page.getByRole('button', { name: 'Start a new question' }).click();
    await page.getByRole('button', { name: /Is SELECT worth adding/ }).click();
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    const add = page.getByRole('article').first();
    await expect(add.getByRole('heading', { level: 2 })).toContainText('already have FoundersCard Elite');
    const owned = add.locator('.considerations li').filter({ hasText: 'You already pay for Elite' });
    await expect(owned.getByText('You told me', { exact: true })).toBeVisible();
    await owned.locator('summary').click();
    await expect(owned.getByText('From what you told me: “grandfathered rate of $595 a year”')).toBeVisible();
    await add.getByText('Show the figures', {exact:true}).click();
    await expect(add.getByText('FoundersCard Elite: annual fee $595 a year')).toBeVisible();   // one figure is a sentence, not a table
    await expect(add.getByRole('table')).toHaveCount(0);
    await expect(add.getByRole('figure')).toHaveCount(0);
    await page.screenshot({ path: `test-results/assist-prototype/personal-${info.project.name}.png`, fullPage: true });
    await expectAccessible(page);

    // Issue #157: the assistant asks, the person answers. Its question is never a button that sends it as theirs.
    const price = 'What Select price were you quoted?';
    await expect(page.getByRole('button', { name: price })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Suggested follow-ups' }).getByRole('button')).toHaveText(['Should I switch to SELECT instead of adding it?', 'How do I work out which benefits I actually use?']);
    const box = page.getByLabel(price);
    await page.getByRole('button', { name: 'Send answer' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Write your answer first.' })).toBeVisible();
    const sentBefore = calls.length;
    await box.fill('About $300 a year');
    await expect(page.getByText('Write your answer first.')).toHaveCount(0);
    await expectAccessible(page);
    const size = page.viewportSize();
    for (const w of [320, 390, 820, 1280]) { await page.setViewportSize({ width: w, height: 844 }); await expectNoHorizontalScroll(page); }
    await page.setViewportSize(size);
    await page.locator('form.follow').screenshot({ path: `test-results/assist-prototype/question-${info.project.name}.png` });
    await page.getByRole('button', { name: 'Send answer' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    expect(calls.length).toBe(sentBefore + 1);
    expect(calls.at(-1)).toMatchObject({ question: 'About $300 a year', context: expect.stringContaining('$595 a year'), consent: 'decision-assistant-v1' });
    expect(calls.at(-1).history.at(-1)).toMatchObject({ question: 'Is SELECT worth adding if I already have FoundersCard Elite?', asked: price, replying: true });
    const second = page.getByRole('article').nth(1);
    await expect(second).toContainText('You answered');
    await expect(second).toContainText('About $300 a year');
    await expect(second.locator('.you')).not.toContainText(price);
    await expect(add.locator('.clarification-history')).toHaveText(price);
    await expect(second).not.toContainText('haven’t told me');
    await expect(page.getByLabel(price)).toHaveCount(0);   // answered: not asked again
    await second.screenshot({ path: `test-results/assist-prototype/answered-${info.project.name}.png` });
    await expectAccessible(page);

    // Correct it in plain words: a follow-up, not a form.
    await page.getByLabel('Ask a follow-up or correct me').fill('Actually, should I switch to SELECT instead of adding it?');
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('article')).toHaveCount(3);
    expect(calls.at(-1).history[1]).toMatchObject({ question: 'About $300 a year', answered: price });

    for (const w of [320, 390, 820, 1280]) { await page.setViewportSize({ width: w, height: 844 }); await expectNoHorizontalScroll(page); }
    expect(calls.every(c => c.consent === 'decision-assistant-v1')).toBe(true);
  } finally { await cleanupFixture(f).catch(() => {}); }
});

// A canned reply (no model, no quota): this is about what the page sends.
test('not knowing is an answer: one tap replies to the question, as the person', async ({ page }) => {
  const f = await createFixture('T94-assist-unsure');
  try {
    const answer = { route: 'answer', intent: 'recommend', understood: 'Whether to add it.', answer: ['Illustrative reply.'], points: [], recommendation: { verdict: null, depends_on: [] },
      to_check: [], question: 'How often would you use it?', follow_ups: [], removed: 0 };
    const calls = [];
    await page.route('**/assistDecision', route => {
      const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      calls.push(route.request().postDataJSON().data);
      return route.fulfill({ status: 200, headers, contentType: 'application/json', body: JSON.stringify({ result: { state: 'ok', answer } }) });
    });
    await signInThroughUi(page, f, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await page.addStyleTag({ content: '.firebase-emulator-warning{display:none}' });   // emulator-only banner; it covers buttons on small screens
    const reject = page.getByRole('button', { name: 'Reject analytics' });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page.getByLabel('Your question').fill('Is it worth adding?');
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    await page.getByRole('button', { name: 'I don’t know' }).click();
    await expect(page.getByRole('article')).toHaveCount(2);
    expect(calls.at(-1)).toMatchObject({ question: 'I don’t know.', consent: 'decision-assistant-v1' });
    expect(calls.at(-1).history.at(-1)).toMatchObject({ asked: 'How often would you use it?', replying: true });
    await expect(page.getByRole('article').nth(1)).toContainText('You answered');
  } finally { await cleanupFixture(f).catch(() => {}); }
});

test('a signed-in account that is not on the allowlist sees a plain message, and no examples', async ({ page }) => {
  const other = await createFixture('T92-assist-other');
  try {
    await signInThroughUi(page, other, '/login?returnUrl=' + encodeURIComponent('/assist'));
    await expect(page.getByRole('heading', { name: 'Let’s figure it out.' })).toBeVisible();
    await expect(page.getByRole('note')).toHaveCount(0);
    await page.getByLabel('Your question').fill('Should I cancel my streaming bundle?');
    await page.getByLabel(/Send my questions|Use my question in/).check();
    await page.getByRole('button', { name: 'Ask' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'isn’t open to this account yet' })).toBeVisible();
    await expectAccessible(page);
  } finally { await cleanupFixture(other).catch(() => {}); }
});

test('signed out: /assist goes to sign in', async ({ page }) => {
  await page.goto('/assist');
  await expect(page).toHaveURL(/\/login\?/);
});
