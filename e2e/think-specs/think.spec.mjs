// Release 0 "Think it through": a general, browser-only decision conversation.
import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
// THINK_ORIGIN runs the same suite against a deployed preview channel.
const ORIGIN = process.env.THINK_ORIGIN || 'http://127.0.0.1:4317';
const test = base.extend({ page: async ({ page, context }, use) => {
  const offsite = [], writes = [], errors = [];
  await context.route('**/*', r => { const q = r.request(); if (new URL(q.url()).origin !== ORIGIN) { offsite.push(q.url()); return r.abort(); } if (!['GET', 'HEAD'].includes(q.method())) { writes.push(q.method()); return r.abort(); } return r.continue(); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/think/'); await use(page);
  // Privacy boundary, checked after every test: no request leaves the page, nothing is written or stored.
  expect(offsite).toEqual([]); expect(writes).toEqual([]); expect(errors).toEqual([]);
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, document.cookie, (await indexedDB.databases()).length])).toEqual([0, 0, '', 0]);
} });
const say = page => page.locator('.msg.ifym .body').last();
const click = (page, name) => page.locator('main').getByRole('button', { name, exact: true }).first().click();
async function axeClean(page) { const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze(); expect(r.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([]); }
async function noOverflow(page) { expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); }
async function number(page, value) { await page.locator('#n1').fill(value); await click(page, 'Next'); }

test('a brand-new decision, typed from scratch, reaches a computed, honest landing', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think it through.');
  await axeClean(page); await noOverflow(page);
  await page.getByLabel('What are you trying to decide?').fill('Should I renew my gym membership or buy a rowing machine?');
  await click(page, 'Let’s think it through');
  await expect(page.locator('.qbar .q')).toHaveText('Should I renew my gym membership or buy a rowing machine?');
  await click(page, 'Choosing between options');
  for (const o of ['Renew the gym', 'Buy a rowing machine']) { await page.locator('#opt').fill(o); await page.locator('#opt').press('Enter'); }
  await click(page, 'That’s all');
  await page.locator('#crit').fill('Monthly fee'); await click(page, 'Add'); await click(page, 'Yes, it’s an amount of money'); await page.locator('fieldset').first().getByRole('button', { name: 'Every month' }).click();
  await page.locator('#more').fill('Upfront cost'); await click(page, 'Add'); await click(page, 'Yes, it’s an amount of money'); await page.locator('fieldset').first().getByRole('button', { name: 'One time' }).click();
  await page.locator('#more').fill('Travel time'); await click(page, 'Add'); await click(page, 'Yes, another number (like minutes or miles)'); await page.locator('#unit').fill('minutes'); await click(page, 'Lower is better');
  await page.locator('#more').fill('Motivation'); await click(page, 'Add'); await click(page, 'No, it’s a judgment call');
  const thread = page.locator('.thread');
  await expect(thread).toContainText('“Motivation” goes on your “only you can weigh” list');
  await expect(thread).toContainText('Anything else that matters, besides “Monthly fee”, “Upfront cost” and “Travel time”?');
  await click(page, 'That’s everything');
  await expect(thread.locator('.idea')).toContainText('if they came out even, would “Motivation” settle it for you?');
  await expect(say(page)).toContainText('“Monthly fee” for Renew the gym: what’s your figure (per month)?');
  await number(page, '45');
  await expect(say(page)).toHaveText('And for Buy a rowing machine?');
  await number(page, '0');
  await expect(thread).toContainText('On “Monthly fee”, Buy a rowing machine comes out ahead');
  // The questions stay in the thread, so it reads as a conversation rather than a list of bare answers.
  await expect(thread.locator('.msg.ifym').filter({ hasText: '“Monthly fee” for Renew the gym' })).toHaveCount(1);
  await expect(thread.locator('.msg.ifym').filter({ hasText: /^ifYouMind\s*And for Buy a rowing machine\?$/ })).toHaveCount(1);
  // Interim look: see where things stand, then carry on exactly where you were.
  await page.getByRole('button', { name: 'Where do things stand so far?' }).click();
  const landing = page.locator('.landing');
  await expect(landing).toContainText('Where things stand so far');
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('Buy a rowing machine comes out ahead on monthly fee. “Upfront cost” and “Travel time” can’t be compared yet.');
  await axeClean(page); await noOverflow(page);
  await click(page, 'Keep going');
  await expect(say(page)).toContainText('“Upfront cost” for Renew the gym: what’s your figure?');
  await number(page, '0'); await number(page, '1100');
  await number(page, '20'); await number(page, '0');
  await page.locator('#hz').fill('2'); await click(page, 'Next');
  // 2 years: gym −45×24 = −1,080; rower −1,100. Gym is ahead on money; the rower catches up after 1,100/45 ≈ 24 months.
  await expect(page.locator('.thread')).toContainText('Renew the gym leaves you better off with money');
  await expect(page.locator('.thread')).toContainText('catches up after about 2 years');
  await click(page, 'Buy a rowing machine');               // Motivation: the person’s own judgment
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('It’s a trade-off: Renew the gym on the money, Buy a rowing machine on travel time.');
  await expect(landing).toContainText('Motivation: Buy a rowing machine fits better');
  await expect(page.locator('.map')).toContainText('Only you can weigh');
  await landing.getByText('“This is clearly the right choice.”').click();
  await expect(landing).toContainText('Can’t tell from your figures');
  await expect(landing.locator('.idea')).toContainText('Your judgment calls point to Buy a rowing machine, while your figures favor another option on the money');
  await axeClean(page); await noOverflow(page);
});

test('“whether” decisions, ranges, disagreeing sources and unknowns stay visibly uncertain until resolved', async ({ page }) => {
  await page.getByLabel('What are you trying to decide?').fill('Should we get solar panels?');
  await click(page, 'Let’s think it through'); await click(page, 'Whether to do something');
  await page.locator('#whether').fill('Install solar panels'); await click(page, 'Next');
  await expect(page.locator('.map .tags')).toContainText('Keep things as they are');
  await page.locator('#crit').fill('Electricity bill'); await click(page, 'Add'); await click(page, 'Yes, it’s an amount of money'); await page.locator('fieldset').first().getByRole('button', { name: 'Every month' }).click();
  await page.locator('#more').fill('Installation cost'); await click(page, 'Add'); await click(page, 'Yes, it’s an amount of money'); await page.locator('fieldset').first().getByRole('button', { name: 'One time' }).click();
  await page.locator('#more').fill('Roof condition'); await click(page, 'Add'); await click(page, 'Yes, another number (like minutes or miles)'); await page.locator('#unit').fill('years left'); await click(page, 'Higher is better');
  await click(page, 'That’s everything');
  await click(page, 'A range'); await page.locator('#n1').fill('20'); await page.locator('#n2').fill('60'); await click(page, 'Next');
  await number(page, '160');
  await expect(page.locator('.thread')).toContainText('On “Electricity bill”, Install solar panels comes out ahead');
  await click(page, 'Two sources disagree'); await page.locator('#n1').fill('14000'); await page.locator('#n2').fill('18500'); await page.locator('#s1').fill('Installer A'); await page.locator('#s2').fill('Installer B'); await click(page, 'Next');
  await number(page, '0');
  await click(page, 'I don’t know'); await click(page, 'I don’t know');
  await expect(page.locator('.thread')).toContainText('I can’t compare “Roof condition” yet');
  await expect(page.locator('.thread .idea')).toContainText(['Keeping things as they are has its own costs', 'Before the figures', 'Which source is more recent', 'Could you decide without it?']);
  await page.locator('#hz').fill('10'); await click(page, 'Next');
  const map = page.locator('.map');
  await expect(map.getByText('Sources differ')).toBeVisible();
  await expect(map).toContainText('To find out');
  await expect(map).toContainText('As you entered them. ifYouMind hasn’t checked any of them.');
  await expect(map.locator('.st-est')).toHaveText('Your range');
  const landing = page.locator('.landing');
  await expect(landing).toContainText('Check which “Installation cost” figure for Install solar panels is right');
  // Resolving the disagreement in the map updates the answer immediately.
  const before = await landing.getByRole('heading', { level: 2 }).textContent();
  await map.getByRole('button', { name: /Use \$14,000/ }).click();
  await expect(map.getByText('Sources differ')).toHaveCount(0);
  await expect(landing).not.toContainText('Check which “Installation cost”');
  await expect(map).toContainText('you chose Installer A over Installer B');
  // A choice between sources can be reconsidered.
  await map.getByRole('button', { name: 'Reconsider Installation cost for Install solar panels' }).click();
  await expect(map.getByText('Sources differ')).toBeVisible();
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText(before);
  await axeClean(page); await noOverflow(page);
});

test('“not sure yet” gets a gentle start, not a fake analysis', async ({ page }) => {
  await page.getByLabel('What are you trying to decide?').fill('Something about my career?');
  await click(page, 'Let’s think it through'); await click(page, 'I’m not sure yet');
  await page.locator('#starter').fill('My job feels stuck'); await click(page, 'Next');
  await click(page, 'Skip'); await page.locator('#starter').fill('Before my review in March'); await page.locator('#starter').press('Enter');
  const landing = page.locator('.landing');
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('You’ve made a start.');
  await expect(landing).toContainText('My job feels stuck');
  await expect(landing).toContainText('when you can name the options you’re choosing between');
  await expect(page.locator('.verdict')).toHaveCount(0);
  await axeClean(page);
});

test('examples use the same engine; changing evidence in the map changes the answer', async ({ page }) => {
  await page.getByRole('button', { name: 'Which daycare should we choose?' }).click();
  const h = page.locator('.landing h2');
  await expect(h).toHaveText('Little Oaks comes out ahead on distance from home, but it still depends on “Monthly fee” for Little Oaks.');
  await page.locator('.map').getByRole('button', { name: /Use \$1,620/ }).click();
  await expect(h).toHaveText('It’s a trade-off: Brightside on the money, Little Oaks on distance from home.');
  await page.locator('.map').getByRole('button', { name: 'Add Infants per adult for Brightside' }).click();
  await page.locator('#n1').fill('3'); await page.locator('.map').getByRole('button', { name: 'Update' }).click();
  await expect(h).toContainText('Brightside on infants per adult');
  await page.getByRole('button', { name: 'Start over' }).click();
  await page.getByRole('button', { name: 'Lease or buy my next car?' }).click();
  await expect(h).toHaveText('It comes down to “What I’d own at the end” for Buy with a loan.');
  await expect(page.locator('.map')).toContainText('above about $7,903');
  await axeClean(page); await noOverflow(page);
});

test('keyboard only, summary copy, and reload clears everything', async ({ page, context, browserName }, info) => {
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  await expect(page.locator('#question')).toBeFocused();
  await page.keyboard.type('Should I take the train or drive to work?'); await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Choosing between options' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#opt')).toBeFocused();
  await page.keyboard.type('Train'); await page.keyboard.press('Enter'); await page.keyboard.type('Drive'); await page.keyboard.press('Enter');
  await click(page, 'That’s all');
  await page.keyboard.type('Commute time'); await page.keyboard.press('Enter');
  await click(page, 'Yes, another number (like minutes or miles)'); await page.keyboard.type('minutes'); await click(page, 'Lower is better');
  await click(page, 'That’s everything');
  await page.keyboard.type('55'); await page.keyboard.press('Enter'); await page.keyboard.type('35'); await page.keyboard.press('Enter');
  await expect(page.locator('.landing h2')).toHaveText('On everything you could put a number on, Drive comes out ahead.');
  if (info.project.name === 'desktop') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByRole('button', { name: 'Copy my summary' }).click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain('My question: Should I take the train or drive to work?'); expect(text).toContain('Nothing was saved');
  }
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think it through.');
  await expect(page.locator('.qbar')).toHaveCount(0);
});

test('corrections without restarting: rename, add and remove options and what matters', async ({ page }) => {
  await page.getByRole('button', { name: 'Which daycare should we choose?' }).click();
  const h = page.locator('.landing h2'), map = page.locator('.map'), thread = page.locator('.thread');
  const original = 'Little Oaks comes out ahead on distance from home, but it still depends on “Monthly fee” for Little Oaks.';
  await expect(h).toHaveText(original);
  // Rename: figures are kept, the answer uses the new name.
  await map.getByRole('button', { name: 'Edit' }).first().click();
  await map.getByLabel('Rename Little Oaks').fill('Little Oaks Center'); await map.getByLabel('Rename Little Oaks').press('Tab');
  await expect(h).toHaveText(original.replaceAll('Little Oaks', 'Little Oaks Center'));
  await expect(map).toContainText('Distance from home for Little Oaks Center: 1.2 miles');
  await axeClean(page); await noOverflow(page);
  // Add an option: the conversation asks only for what the new option is missing.
  await map.getByLabel('New option').fill('A nanny share'); await map.getByRole('button', { name: 'Add option' }).click();
  await expect(say(page)).toContainText('“Monthly fee” for A nanny share: what’s your figure (per month)?');
  await number(page, '2100');
  await expect(say(page)).toHaveText('“Distance from home” for A nanny share: what’s your figure (in miles)?');
  await number(page, '0'); await number(page, '2');
  await expect(thread).toContainText('With a new option, your judgment calls need another look.');
  await click(page, 'Little Oaks Center');           // How the staff felt, asked again for three options
  await expect(h).toBeVisible();
  await expect(map).toContainText('Infants per adult for Brightside');
  // Remove it again: every other figure is exactly as before.
  await map.getByRole('button', { name: 'Edit' }).first().click();
  await map.getByRole('button', { name: 'Remove A nanny share' }).click();
  await expect(h).toHaveText(original.replaceAll('Little Oaks', 'Little Oaks Center'));
  await expect(map).not.toContainText('A nanny share');
  await expect(map.getByRole('button', { name: 'Remove Brightside' })).toBeDisabled();   // a decision needs two options
  await map.getByRole('button', { name: 'Done' }).click();
  // Remove something that matters, then add something new from the map.
  await map.getByRole('button', { name: 'Edit' }).nth(1).click();
  await map.getByRole('button', { name: 'Remove Monthly fee' }).click();
  await expect(h).toHaveText('Little Oaks Center comes out ahead on distance from home. “Infants per adult” can’t be compared yet.');
  await map.getByLabel('Something else that matters').fill('Outdoor space'); await map.getByRole('button', { name: 'Add', exact: true }).click();
  await click(page, 'Yes, another number (like minutes or miles)'); await page.locator('#unit').fill('sq ft'); await click(page, 'Higher is better');
  await number(page, '400'); await number(page, '1500');
  await expect(h).toHaveText('It’s a trade-off: Little Oaks Center on distance from home, Brightside on outdoor space.');
  await expect(map).toContainText('Distance from home for Brightside: 4.8 miles');
  await axeClean(page); await noOverflow(page);
});

test('unfamiliar decisions: judgment-only gets a mirror, not an answer; limits are stated up front', async ({ page }) => {
  await page.getByLabel('What are you trying to decide?').fill('Should I bring up the money my brother owes me, or let it go?');
  await click(page, 'Let’s think it through');
  // The limits are offered where people choose how to start: claims and group decisions are named honestly.
  await page.locator('.reply .cant summary').click();
  await expect(page.locator('.reply .cant')).toContainText('Tell you whether a claim is true.');
  await expect(page.locator('.reply .cant')).toContainText('Combine several people’s priorities.');
  await click(page, 'Choosing between options');
  for (const o of ['Bring it up', 'Let it go']) { await page.locator('#opt').fill(o); await page.locator('#opt').press('Enter'); }
  await click(page, 'That’s all');
  for (const c of ['Keeping things easy between us', 'Not feeling resentful']) { await page.locator('.reply input').first().fill(c); await click(page, 'Add'); await click(page, 'No, it’s a judgment call'); }
  await click(page, 'That’s everything');
  await click(page, 'Let it go'); await click(page, 'Bring it up');
  const landing = page.locator('.landing');
  await expect(landing.getByRole('heading', { level: 2 })).toHaveText('This decision is about what matters to you. Here are your priorities, side by side.');
  await expect(landing.locator('.idea')).toHaveText('Something to think about“Keeping things easy between us” points to Let it go; “Not feeling resentful” points to Bring it up. If you could protect only one of those, which would it be?');
  // No figure sections padding out a decision that has no figures.
  await expect(landing).not.toContainText('What your figures show');
  await expect(landing.locator('.stmt')).toHaveCount(0);
  await expect(landing).toContainText('Decide which of your priorities matters most to you.');
  await axeClean(page); await noOverflow(page);
});
