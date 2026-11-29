// Homepage prototype (/welcome/) → Release 0 (/think/): first impression, legibility, an honest handoff,
// and five people's decisions carried through to a result. Isolated preview only; nothing here is production.
import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const ORIGIN = process.env.THINK_ORIGIN || 'http://127.0.0.1:4317';
const test = base.extend({ page: async ({ page, context }, use) => {
  const offsite = [], writes = [], errors = [], urls = [];
  await context.route('**/*', r => { const q = r.request(); urls.push(q.url()); if (new URL(q.url()).origin !== ORIGIN) { offsite.push(q.url()); return r.abort(); } if (!['GET', 'HEAD'].includes(q.method())) { writes.push(q.method()); return r.abort(); } return r.continue(); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/welcome/'); await use(page);
  expect(offsite).toEqual([]); expect(writes).toEqual([]); expect(errors).toEqual([]);
  // The question travels only in the URL fragment, which is never part of a request.
  expect(urls.filter(u => /[?&]q=/.test(u))).toEqual([]);
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, document.cookie, (await indexedDB.databases()).length])).toEqual([0, 0, '', 0]);
} });
const click = (page, name) => page.locator('main').getByRole('button', { name, exact: true }).first().click();
const say = page => page.locator('.msg.ifym .body').last();
async function axeClean(page) { const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze(); expect(r.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([]); }
async function noOverflow(page) { expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); }
async function num(page, v) { await page.locator('#n1').fill(v); await click(page, 'Next'); }
async function crit(page, name, kind, extra) {
  await page.locator('.reply input').first().fill(name); await click(page, 'Add'); await click(page, kind);
  if (kind === 'Yes, it’s an amount of money') await page.locator('fieldset').nth(extra[0] === 'get' ? 1 : 0).getByRole('button', { name: extra[1] }).click();
  if (kind === 'Yes, another number (like minutes or miles)') { await page.locator('#unit').fill(extra[0]); await click(page, extra[1]); }
}
async function options(page, names) { await click(page, 'Choosing between options'); for (const o of names) { await page.locator('#opt').fill(o); await page.locator('#opt').press('Enter'); } await click(page, 'That’s all'); }
async function ask(page, question) {
  await page.getByLabel('What are you trying to decide?').fill(question);
  await page.getByRole('button', { name: 'Help me think it through' }).click();
  await expect(page.locator('.qbar .q')).toHaveText(question);
  expect(new URL(page.url()).hash).toBe('');          // the question is cleared from the address bar
}

test('first impression: one obvious action, plain words, large text and targets', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think through a decision, one step at a time.');
  await axeClean(page); await noOverflow(page);
  const fold = await page.evaluate(() => {
    const H = innerHeight, seen = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < H && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden'; });
    const text = seen.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    return {
      buttons: seen.filter(e => e.tagName === 'BUTTON').map(e => e.textContent.trim()),
      minFont: Math.min(...text.map(e => parseFloat(getComputedStyle(e).fontSize))),
      smallTargets: seen.filter(e => ['A', 'BUTTON', 'INPUT', 'SUMMARY'].includes(e.tagName)).filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent.trim()),
      words: text.map(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ')).join(' ').split(/\s+/).filter(Boolean).length,
    };
  });
  expect(fold.buttons).toEqual(['Help me think it through']);       // exactly one button on the first screen
  expect(fold.minFont).toBeGreaterThanOrEqual(16);
  expect(fold.smallTargets).toEqual([]);
  // The opening explains itself without product or data jargon.
  const hero = (await page.locator('.hero').innerText()).toLowerCase();
  for (const w of ['brief', 'report', 'dataset', 'data', ' ai ', 'insight', 'analytics', 'statement', 'illustrative', 'evidence']) expect(hero, w).not.toContain(w);
  // Extra guidance is there for those who want it, closed for everyone else.
  const help = page.locator('details.help');
  await expect(help).not.toHaveAttribute('open', '');
  await help.locator('summary').click();
  await expect(help).toContainText('ifYouMind won’t make the decision for you.');
  await axeClean(page);
  // An empty question gets a plain message, not a dead end.
  await page.getByRole('button', { name: 'Help me think it through' }).click();
  await expect(page.locator('#start-error')).toHaveText('Type your question first. A few words is fine.');
  await expect(page.locator('#question')).toBeFocused();
});

test('the example path opens a worked example with made-up figures', async ({ page }) => {
  await page.getByRole('link', { name: 'See a worked example first' }).click();
  await expect(page.locator('.qbar .q')).toHaveText('Should I keep paying for my storage unit or sell what’s in it?');
  await expect(page.locator('.thread')).toContainText('An example with made-up figures.');
  await expect(page.locator('.landing h2')).toHaveText(/^On the money, Sell the contents comes out ahead/);
  await axeClean(page); await noOverflow(page);
});

test('a 78-year-old weighing whether to downsize', async ({ page }) => {
  await page.getByRole('link', { name: 'Should we stay in our house or move somewhere smaller?' }).click();
  await expect(page.locator('.qbar .q')).toHaveText('Should we stay in our house or move somewhere smaller?');
  await expect(say(page)).toContainText('Are you choosing between options, or deciding whether to do something?');
  await expect(say(page)).toContainText('I don’t interpret what you type');     // honest about what it can't do
  await options(page, ['Stay in our house', 'Move somewhere smaller']);
  await crit(page, 'Monthly housing costs', 'Yes, it’s an amount of money', ['pay', 'Every month']);
  await crit(page, 'Money left after selling', 'Yes, it’s an amount of money', ['get', 'One time']);
  await crit(page, 'Being near the grandchildren', 'No, it’s a judgment call');
  await click(page, 'That’s everything');
  await num(page, '1900'); await click(page, 'A range'); await page.locator('#n1').fill('1300'); await page.locator('#n2').fill('1600'); await click(page, 'Next');
  await num(page, '0');
  await click(page, 'Two sources disagree'); await page.locator('#n1').fill('120000'); await page.locator('#n2').fill('95000'); await page.locator('#s1').fill('Real estate agent'); await page.locator('#s2').fill('Online estimate'); await click(page, 'Next');
  await page.locator('#hz').fill('5'); await click(page, 'Next');
  await click(page, 'Stay in our house');
  // 5 years: stay −1,900×60 = −114,000; move −96,000…−78,000 + 95,000…120,000 = −1,000…+42,000. Moving is ahead on money either way.
  const landing = page.locator('.landing');
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('On the money, Move somewhere smaller comes out ahead.');
  await expect(landing.locator('.idea')).toContainText('Your judgment calls point to Stay in our house, while your figures favor another option on the money.');
  await expect(page.locator('.map')).toContainText('Sources differ');
  await axeClean(page); await noOverflow(page);
});

test('a caregiver choosing between two home care services', async ({ page }) => {
  await ask(page, 'Which home care service should we choose?');
  await options(page, ['Sunrise Home Care', 'Helping Hands']);
  await crit(page, 'Monthly cost', 'Yes, it’s an amount of money', ['pay', 'Every month']);
  await crit(page, 'Different caregivers each month', 'Yes, another number (like minutes or miles)', ['caregivers', 'Lower is better']);
  await crit(page, 'How they treated my parent', 'No, it’s a judgment call');
  await click(page, 'That’s everything');
  await num(page, '2400');
  await click(page, 'Two sources disagree'); await page.locator('#n1').fill('2200'); await page.locator('#n2').fill('2650'); await page.locator('#s1').fill('Brochure'); await page.locator('#s2').fill('Phone call'); await click(page, 'Next');
  await num(page, '2'); await click(page, 'I don’t know');
  await page.locator('#hz').fill('12'); await click(page, 'months'); await click(page, 'Next');
  await click(page, 'Helping Hands');
  const landing = page.locator('.landing');
  // 2,400 vs 2,200–2,650 a month overlap: it says so and names the figure to check, rather than picking.
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('It comes down to “Monthly cost” for Helping Hands.');
  await expect(landing).toContainText('Check which “Monthly cost” figure for Helping Hands is right: $2,200 (Brochure) or $2,650 (Phone call).');
  await expect(landing).toContainText('Different caregivers each month: missing for Helping Hands.');
  await axeClean(page); await noOverflow(page);
});

test('a 30-year-old comparing job offers', async ({ page }) => {
  await ask(page, 'Which job offer should I take?');
  await options(page, ['Northwind', 'Bluebird Labs']);
  await crit(page, 'Salary', 'Yes, it’s an amount of money', ['get', 'Every year']);
  await crit(page, 'Commute', 'Yes, another number (like minutes or miles)', ['minutes', 'Lower is better']);
  await crit(page, 'Room to grow', 'No, it’s a judgment call');
  await click(page, 'That’s everything');
  await num(page, '78000'); await num(page, '85000'); await num(page, '25'); await num(page, '55');
  await page.locator('#hz').fill('1'); await click(page, 'Next');
  await click(page, 'Bluebird Labs');
  await expect(page.locator('.landing h2')).toHaveText('It’s a trade-off: Bluebird Labs on the money, Northwind on commute.');
  await axeClean(page); await noOverflow(page);
});

test('a small business owner deciding whether to hire, with an interim look', async ({ page }) => {
  await page.getByRole('link', { name: 'Should I hire someone for my business this year?' }).click();
  await click(page, 'Whether to do something');
  await page.locator('#whether').fill('Hire a part-time assistant'); await click(page, 'Next');
  await crit(page, 'Wages', 'Yes, it’s an amount of money', ['pay', 'Every month']);
  await crit(page, 'Extra sales', 'Yes, it’s an amount of money', ['get', 'Every month']);
  await crit(page, 'My hours each week', 'Yes, another number (like minutes or miles)', ['hours', 'Lower is better']);
  await click(page, 'That’s everything');
  await num(page, '1800'); await num(page, '0');
  await click(page, 'A range'); await page.locator('#n1').fill('1000'); await page.locator('#n2').fill('3000'); await click(page, 'Next');
  await num(page, '0');
  await page.getByRole('button', { name: 'Where do things stand so far?' }).click();
  await expect(page.locator('.landing')).toContainText('Where things stand so far');
  await click(page, 'Keep going');
  await num(page, '35'); await num(page, '50');
  await page.locator('#hz').fill('1'); await click(page, 'Next');
  // Over a year: hire −21,600 + 12,000…36,000 = −9,600…+14,400 vs 0. Overlaps, so it names the figure that decides it.
  await expect(page.locator('.landing h2')).toHaveText('Hire a part-time assistant comes out ahead on my hours each week, but it still depends on “Extra sales” for Hire a part-time assistant.');
  await expect(page.locator('.map')).toContainText('If “Extra sales” for Hire a part-time assistant is above about $1,800');
  await axeClean(page); await noOverflow(page);
});

test('a question nobody anticipated, with no figures known yet', async ({ page }) => {
  await ask(page, 'Should I adopt a retired greyhound now or wait until spring?');
  await options(page, ['Adopt now', 'Wait until spring']);
  await crit(page, 'Upfront costs', 'Yes, it’s an amount of money', ['pay', 'One time']);
  await crit(page, 'Feeling ready', 'No, it’s a judgment call');
  await click(page, 'That’s everything');
  await click(page, 'I don’t know'); await click(page, 'I don’t know');
  await click(page, 'Wait until spring');
  // No invented answer: it says what's missing and what to find out.
  await expect(page.locator('.landing h2')).toHaveText('Not enough numbers to compare yet. Here’s what would make it possible.');
  await expect(page.locator('.landing')).toContainText('Find “Upfront costs” for Adopt now.');
  await axeClean(page); await noOverflow(page);
});

test('the homepage and Release 0 share one theme, so moving between them is seamless', async ({ page }) => {
  const home = await page.evaluate(() => { const b = getComputedStyle(document.body), btn = getComputedStyle(document.querySelector('.ask button')); return [b.backgroundColor, b.color, btn.backgroundColor, btn.color]; });
  await page.getByLabel('What are you trying to decide?').fill('Should I repaint the kitchen or replace the cabinets?');
  await page.getByRole('button', { name: 'Help me think it through' }).click();
  await expect(page.locator('.qbar')).toBeVisible();
  const think = await page.evaluate(() => { const h = getComputedStyle(document.querySelector('app-think')); return [h.backgroundColor, h.color]; });
  expect(think).toEqual(home.slice(0, 2));
  await click(page, 'Choosing between options'); await page.locator('#opt').fill('Repaint'); await click(page, 'Add');
  await page.mouse.move(0, 0);                         // measure the resting colour, not the hover colour
  const primary = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.primary')); return [s.backgroundColor, s.color]; });
  expect(primary).toEqual(home.slice(2));
  // The wordmark returns to the homepage of this candidate.
  await expect(page.getByRole('link', { name: 'ifYouMind home' })).toHaveAttribute('href', '/welcome/');
  await axeClean(page);
});
