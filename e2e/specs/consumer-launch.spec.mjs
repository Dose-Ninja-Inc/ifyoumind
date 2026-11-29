// Consumer-first launch: the production homepage opens with one question and hands it to the browser-only
// Release 0 page (/think/). These journeys are synthetic QA, not real users.
import { test, expect, expectAccessible, expectNoHorizontalScroll } from '../support/test.mjs';

const click = (page, name) => page.locator('main').getByRole('button', { name, exact: true }).first().click();
async function num(page, v) { await page.locator('#n1').fill(v); await click(page, 'Next'); }
async function crit(page, name, kind, extra) {
  await page.locator('.reply input').first().fill(name); await click(page, 'Add'); await click(page, kind);
  if (kind === 'Yes, it’s an amount of money') await page.locator('fieldset').nth(extra[0] === 'get' ? 1 : 0).getByRole('button', { name: extra[1] }).click();
  if (kind === 'Yes, another number (like minutes or miles)') { await page.locator('#unit').fill(extra[0]); await click(page, extra[1]); }
}
async function options(page, names) { await click(page, 'Choosing between options'); for (const o of names) { await page.locator('#opt').fill(o); await page.locator('#opt').press('Enter'); } await click(page, 'That’s all'); }
/** Records every request URL so a test can prove the typed question never left the browser. */
function watchRequests(page) { const urls = []; page.context().on('request', r => urls.push(r.url())); return urls; }
async function ask(page, question) {
  await page.getByLabel('What are you trying to decide?').fill(question);
  await page.getByRole('button', { name: 'Help me think it through' }).click();
  await expect(page).toHaveURL(/\/think\/$/);                      // the fragment is read, then cleared
  await expect(page.locator('.qbar .q')).toHaveText(question);
  return storageSnapshot(page);
}
/** The decision page itself stores nothing: browser storage is exactly what the homepage left when /think/ opened. */
async function storageSnapshot(page) {
  return page.evaluate(async () => [Object.keys(localStorage).sort(), Object.keys(sessionStorage).sort(), (await indexedDB.databases()).map(d => d.name).sort(), document.cookie]);
}

test('first impression: one question, one action, plain words, legible at every width', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think through a decision, one step at a time.');
  // Sign in is the only header action; other paths remain in the page and the footer.
  const header = page.locator('app-journey-navigation');
  await expect(header.getByRole('link')).toHaveText(['ifyoumind', 'Sign in']);
  await expect(page.locator('app-site-footer').getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  const hero = page.locator('#try');
  await expect(hero.getByRole('button')).toHaveText(['Help me think it through']);
  const text = (await hero.innerText()).toLowerCase();
  for (const w of ['brief', 'report', 'dataset', 'insight', 'analytics', 'statement', 'illustrative', 'evidence']) expect(text, w).not.toContain(w);
  expect(text).not.toMatch(/\bai\b/);
  for (const width of info.project.name === 'mobile' ? [320, 390] : [1280]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : width === 390 ? 844 : 800 });
    const m = await hero.evaluate(el => {
      const shown = [...el.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
      return { minFont: Math.min(...shown.map(e => parseFloat(getComputedStyle(e).fontSize))),
        small: [...el.querySelectorAll('a, button, input, summary')].filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent.trim()) };
    });
    expect(m.minFont, `smallest hero text at ${width}px`).toBeGreaterThanOrEqual(16);
    expect(m.small, `targets under 44px at ${width}px`).toEqual([]);
    await expectNoHorizontalScroll(page);
  }
  await expectAccessible(page);
  // Extra guidance is there for those who want it and closed for everyone else.
  const help = page.locator('details.welcome-help');
  await expect(help).not.toHaveAttribute('open', '');
  await help.locator('summary').click();
  await expect(help).toContainText('ifYouMind won’t make the decision for you.');
  await expectAccessible(page);
  // An empty question gets a plain message.
  await page.getByRole('button', { name: 'Help me think it through' }).click();
  await expect(page.locator('#welcome-error')).toHaveText('Type your question first. A few words is fine.');
  await expect(page.getByLabel('What are you trying to decide?')).toBeFocused();
});

test('on a phone the question and its button sit above the consent banner on first visit', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout');
  for (const [width, height] of [[390, 844], [375, 667], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const banner = page.locator('app-cookie-consent-banner [role="region"], app-cookie-consent-banner section, app-cookie-consent-banner > *').first();
    await expect(banner).toBeVisible();
    // Local builds add a 'Running in emulator mode' bar at the very bottom; production has none.
    const top = (await banner.boundingBox()).y;
    for (const target of [page.getByLabel('What are you trying to decide?'), page.getByRole('button', { name: 'Help me think it through' })]) {
      const box = await target.boundingBox();
      expect(box.y + box.height, `visible above the consent banner at ${width}×${height}`).toBeLessThanOrEqual(top);
    }
    // The example placeholder fits without being cut off.
    expect(await page.getByLabel('What are you trying to decide?').evaluate(el => {
      const cs = getComputedStyle(el), ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      return ctx.measureText(el.placeholder).width <= el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }), `placeholder fits at ${width}px`).toBe(true);
  }
});

test('the example path and Wow 4.0 bill example both still work', async ({ page }) => {
  await page.goto('/');
  // Wow 4.0 is unchanged, now in “Already have a bill or a city in mind?”.
  const bills = page.locator('#bills');
  await expect(bills.getByRole('heading', { level: 2, name: 'Already have a bill or a city in mind?' })).toBeVisible();
  await bills.getByRole('button', { name: /mostly school charges/ }).click();
  await expect(page.locator('.statement-check:not([hidden])')).toContainText('School charges added $240 of the $420 increase.');
  await expect(bills.getByRole('link', { name: 'check your own bill' })).toHaveAttribute('href', '/discover/');
  await page.getByRole('link', { name: 'See a worked example first' }).click();
  await expect(page.locator('.qbar .q')).toHaveText('Should I keep paying for my storage unit or sell what’s in it?');
  const before = await storageSnapshot(page);
  await expect(page.locator('.landing h2')).toHaveText(/^On the money, Sell the contents comes out ahead/);
  await expect(page.locator('.preview')).toHaveText('Nothing is saved');
  await expectAccessible(page); await expectNoHorizontalScroll(page);
  expect(await storageSnapshot(page)).toEqual(before);
  // The wordmark returns to the homepage.
  await page.getByRole('link', { name: 'ifYouMind home' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think through a decision, one step at a time.');
});

test('a 78-year-old weighing whether to downsize', async ({ page }) => {
  const urls = watchRequests(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Should we stay in our house or move somewhere smaller?' }).click();
  await expect(page.locator('.qbar .q')).toHaveText('Should we stay in our house or move somewhere smaller?');
  const before = await storageSnapshot(page);
  await expect(page.locator('.msg.ifym .body').last()).toContainText('I don’t interpret what you type');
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
  // 5 years: stay −1,900×60 = −114,000; move −96,000…−78,000 + 95,000…120,000 = −1,000…+42,000.
  await expect(page.locator('.landing h2')).toHaveText('On the money, Move somewhere smaller comes out ahead.');
  await expect(page.locator('.landing .idea')).toContainText('Your judgment calls point to Stay in our house, while your figures favor another option on the money.');
  await expectAccessible(page); await expectNoHorizontalScroll(page);
  expect(await storageSnapshot(page)).toEqual(before);
  expect(urls.filter(u => /stay|grandchildren|120000/i.test(decodeURIComponent(u)))).toEqual([]);
});

test('a caregiver choosing between two home care services', async ({ page }) => {
  const urls = watchRequests(page);
  await page.goto('/');
  const before = await ask(page, 'Which home care service should we choose?');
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
  await expect(page.locator('.landing h2')).toHaveText('It comes down to “Monthly cost” for Helping Hands.');
  await expect(page.locator('.landing')).toContainText('Check which “Monthly cost” figure for Helping Hands is right: $2,200 (Brochure) or $2,650 (Phone call).');
  await expectAccessible(page);
  expect(await storageSnapshot(page)).toEqual(before);
  expect(urls.filter(u => /home care|home%20care/i.test(u))).toEqual([]);
});

test('a 30-year-old comparing job offers', async ({ page }) => {
  await page.goto('/');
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
  await expectNoHorizontalScroll(page);
});

test('a small business owner deciding whether to hire, with an interim look', async ({ page }) => {
  await page.goto('/');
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
  await expect(page.locator('.landing h2')).toHaveText('Hire a part-time assistant comes out ahead on my hours each week, but it still depends on “Extra sales” for Hire a part-time assistant.');
  await expect(page.locator('.map')).toContainText('If “Extra sales” for Hire a part-time assistant is above about $1,800');
});

test('a question nobody anticipated, with no figures known yet', async ({ page }) => {
  await page.goto('/');
  await ask(page, 'Should I adopt a retired greyhound now or wait until spring?');
  await options(page, ['Adopt now', 'Wait until spring']);
  await crit(page, 'Upfront costs', 'Yes, it’s an amount of money', ['pay', 'One time']);
  await crit(page, 'Feeling ready', 'No, it’s a judgment call');
  await click(page, 'That’s everything');
  await click(page, 'I don’t know'); await click(page, 'I don’t know');
  await click(page, 'Wait until spring');
  await expect(page.locator('.landing h2')).toHaveText('Not enough numbers to compare yet. Here’s what would make it possible.');
  await expect(page.locator('.landing')).toContainText('Find “Upfront costs” for Adopt now.');
});

for (const scheme of ['dark', 'light']) {
  test.describe(`${scheme} appearance`, () => {
    test.use({ colorScheme: scheme });
    test(`homepage and decision page share one ${scheme} theme`, async ({ page }) => {
      await page.goto('/');
      const home = await page.evaluate(() => {
        const b = getComputedStyle(document.body), btn = getComputedStyle(document.querySelector('.welcome-ask button'));
        return [b.backgroundColor, getComputedStyle(document.querySelector('h1')).color, btn.backgroundColor, btn.color];
      });
      expect(home[0]).toBe(scheme === 'light' ? 'rgb(250, 251, 252)' : 'rgb(9, 13, 23)');
      await expectAccessible(page);
      await ask(page, 'Should I repaint the kitchen or replace the cabinets?');
      const think = await page.evaluate(() => { const h = getComputedStyle(document.querySelector('app-think')); return [h.backgroundColor, h.color]; });
      expect(think).toEqual(home.slice(0, 2));
      await click(page, 'Choosing between options'); await page.locator('#opt').fill('Repaint'); await click(page, 'Add');
      await page.mouse.move(0, 0);
      const primary = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.primary')); return [s.backgroundColor, s.color]; });
      expect(primary).toEqual(home.slice(2));
      await expectAccessible(page);
      // Pages that are not being replaced keep today's dark appearance.
      await page.goto('/pricing');
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(9, 13, 23)');
      await expect(page.locator('app-journey-navigation a[href="/discover/"]').first()).toBeAttached();   // full navigation elsewhere
    });
  });
}
