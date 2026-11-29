import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { homepageHeadingContrasts } from '../support/homepage-contrast.mjs';

const origin = 'http://127.0.0.1:4316';
const sizesByProject = {
  desktop: [[1024, 800], [1440, 900]],
  mobile: [[375, 812], [390, 844]],
  narrow: [[320, 568], [768, 1024]],
};

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
});

async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

async function accessible(page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
}

// Consumer-first homepage (founder GO, 2026-11-29): one question-led hero; Wow 4.0 is unchanged in #bills.
test('homepage fits six reference widths with a question-led hero and the flagship bill example intact', async ({ page }, info) => {
  for (const [width, height] of sizesByProject[info.project.name]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think through a decision, one step at a time.');
    await expect(page.getByRole('button', { name: 'Help me think it through' })).toBeInViewport({ ratio: 1 });
    await page.locator('#bills-title').scrollIntoViewIfNeeded();
    const heroAction = page.getByRole('button', { name: /mostly school charges/ });
    await expect(heroAction).toBeVisible();
    if (width >= 375) { await heroAction.scrollIntoViewIfNeeded(); await expect(heroAction).toBeInViewport({ ratio: 1 }); }
    await expect(heroAction).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#discovery-answer')).toBeHidden();
    await expect(page.locator('.hero-art')).toHaveCount(0);
    await expect(page.locator('.hero-copy').getByRole('button')).toHaveCount(0);
    await expect(page.locator('.statement')).toHaveCount(3);
    const feature = page.locator('#business');
    await feature.locator('.example-label').scrollIntoViewIfNeeded();
    await expect(feature.locator('.example-label')).toBeInViewport({ ratio: 1 });
    await expect(feature.getByRole('heading', { name: 'Why did my property taxes go up?', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(feature.getByText('+$420', { exact: true })).toBeInViewport({ ratio: 1 });
    await heroAction.click();
    await expect(heroAction).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => [...document.fonts]
      .filter(font => font.family.includes('Instrument Serif') && font.status === 'loaded').length)).toBeGreaterThanOrEqual(1);
    await expect(page.locator('#bills')).toContainText('Try this made-up property tax example');
    const reports = page.getByRole('region', { name: 'Decision Reports', exact: true });
    await expect(reports.getByRole('link', { name: 'Start a Free Brief' })).toHaveAttribute('href', '/register?returnUrl=%2Fdecide%3Ftype%3Dbusiness');
    await expect(reports).toContainText('The $79 one-time Decision Report adds up to three comparison cities, a sourced market analysis and an action plan.');
    await expect(reports.getByRole('link', { name: 'View a Sample Report' })).toHaveAttribute('href', '/sample-report');
    await expect(feature.getByRole('button', { pressed: true })).toHaveText('Property taxes');
    const check = feature.locator('.statement-check:not([hidden])');
    await expect(check).toContainText('Supported by these numbers');
    await expect(check).toContainText('School charges added $240 of the $420 increase.');
    await expect(check.getByRole('table', { name: 'Source cells used' })).toContainText('2640.00');
    await expect(check).toContainText('($240.00 ÷ $420.00) × 100 = 57.1%');
    const summary = feature.locator('.home-evidence summary');
    await expect(summary).toHaveText('Show the evidence', { useInnerText: true });
    await expect(summary).toBeVisible();
    await expect(feature.locator('.home-evidence').getByRole('table')).toHaveCount(0);
    await expect(feature.locator('.home-evidence')).not.toHaveAttribute('open');
    await expect(feature.getByRole('link', { name: 'Open the full tax example' })).toHaveAttribute('href', '/discover/?example=tax');
    const targets = feature.locator('.question-option, .statement, summary');
    for (const { width: w, height: h } of await targets.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()))) {
      expect(w).toBeGreaterThanOrEqual(44);
      expect(h).toBeGreaterThanOrEqual(44);
    }
    await noOverflow(page);
    await accessible(page);
    const headings = await homepageHeadingContrasts(page);
    expect(headings).toHaveLength(6);
    for (const heading of headings) {
      expect(heading.minimumRatio, heading.text).toBeGreaterThanOrEqual(heading.fontSize >= 24 ? 3 : 4.5);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: info.outputPath(`homepage-${width}.png`), fullPage: true, scale: 'css' });
  }
});

test('the three examples replace the statements, reset evidence and announce the new example', async ({ page }, info) => {
  for (const [width, height] of sizesByProject[info.project.name]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const first = page.getByRole('button', { name: /mostly school charges/ });
    await first.click();
    await expect(page.locator('#discovery-answer')).toBeVisible();
    await expect(first).toBeFocused();
    const feature = page.locator('#business');
    const city = feature.getByRole('button', { name: 'Compare cities', exact: true });
    const electricity = feature.getByRole('button', { name: 'Electricity bills', exact: true });
    const tax = feature.getByRole('button', { name: 'Property taxes', exact: true });
    const evidence = feature.locator('details');
    const summary = evidence.locator('summary');
    const announcement = feature.getByRole('status');

    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(summary).toBeFocused();
    await expect(evidence).toHaveAttribute('open', '');
    await expect(summary).toHaveText('Hide the evidence', { useInnerText: true });
    await page.keyboard.press('Space');
    await expect(summary).toBeFocused();
    await expect(evidence).not.toHaveAttribute('open');
    await expect(summary).toHaveText('Show the evidence', { useInnerText: true });
    await page.keyboard.press('Space');
    await expect(evidence).toHaveAttribute('open', '');
    await expect(evidence).toContainText('School: $2,640.00 − $2,400.00 = +$240.00');
    await expect(evidence.locator('.evidence-content > p').first()).toHaveText('($240.00 ÷ $420.00) × 100 = 57.1%');
    await expect(evidence.getByText('($240.00 ÷ $420.00) × 100 = 57.1%', { exact: true })).toHaveCount(1);
    await expect(evidence.getByRole('table', { name: 'Total tax source cells' })).toContainText('4200.00');
    await expect(evidence.getByRole('table', { name: 'Total tax source cells' })).toContainText('4620.00');
    await expect(evidence.getByRole('table', { name: 'How the charges add up source cells' })).toContainText('2640.00');
    await expect(evidence.locator('.evidence-limit')).toContainText('look up your assessed value and local tax rates');
    await expect(evidence.locator('.evidence-limit')).toContainText('assessment notice and exemptions');
    const fullTax = feature.getByRole('link', { name: 'Open the full tax example' });
    await expect(fullTax).toBeVisible();
    await expect(fullTax).toHaveAttribute('href', '/discover/?example=tax');
    expect((await fullTax.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await noOverflow(page);
    await accessible(page);

    await electricity.focus();
    await page.keyboard.press('Enter');
    await expect(electricity).toBeFocused();
    await expect(feature.getByRole('button', { pressed: true })).toHaveText('Electricity bills');
    await expect(tax).toHaveAttribute('aria-pressed', 'false');
    await expect(evidence).not.toHaveAttribute('open');
    await expect(summary).toHaveText('Show the evidence', { useInnerText: true });
    await expect(announcement).toContainText('Electricity bills. Did my bill rise faster than my energy use?');
    await expect(feature.locator('.statement[aria-expanded="true"]')).toHaveCount(0);
    // Check after the updated answer has painted, not only before a queued focus move.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(electricity).toBeFocused();
    await expect(feature.locator('.example-label')).toBeVisible();
    await expect(feature.locator('.example-figure')).toContainText('+21%');
    await feature.getByRole('button', { name: /explains all of it/ }).click();
    await expect(feature.locator('.statement-check:not([hidden])')).toContainText('Not supported by these numbers');
    await expect(feature.locator('.statement-check:not([hidden])')).toContainText('The bill rose +21%; energy use rose +10%.');
    await expect(announcement).toContainText('Not supported by these numbers. The bill rose +21%; energy use rose +10%.');
    await expect(feature.getByRole('link', { name: 'Explore the electricity example' })).toHaveAttribute('href', '/discover/?example=electricity');
    await expect(page).toHaveURL(origin + '/');
    await noOverflow(page);
    await accessible(page);
    await feature.screenshot({ path: info.outputPath(`electricity-${width}.png`), scale: 'css' });

    await summary.click();
    await expect(evidence).toContainText('$145.20 − $120.00 = +$25.20');
    await expect(evidence).not.toContainText('$2,640.00');
    await expect(evidence.getByRole('table', { name: 'Energy used source cells' })).toContainText('E3');
    await expect(evidence.getByRole('table', { name: 'Energy used source cells' })).toContainText('660');
    await noOverflow(page);
    await accessible(page);

    await city.click();
    await expect(feature.getByRole('button', { pressed: true })).toHaveText('Compare cities');
    await expect(evidence).not.toHaveAttribute('open');
    await expect(announcement).toContainText('Compare cities. How do Austin and Charlotte compare?');
    await expect(feature.getByText('Public Census sample', { exact: true })).toBeVisible();
    await expect(feature.getByRole('heading', { name: 'How do Austin and Charlotte compare?' })).toBeVisible();
    await feature.getByRole('button', { name: /better for a coffee shop/ }).click();
    await expect(feature.locator('.statement-check:not([hidden])')).toContainText('Can’t tell from these numbers');
    await expect(feature.locator('.statement-check:not([hidden])')).toContainText('Check local demand, competition, and rent before choosing a site.');
    await expect(feature.getByRole('link', { name: 'View the Full Sample Report' })).toHaveAttribute('href', '/sample-report');
    await summary.click();
    const table = evidence.getByRole('table', { name: 'City estimates from the public Business sample' });
    for (const cityName of ['Austin, TX', 'Charlotte, NC']) {
      await expect(table.getByRole('columnheader', { name: cityName })).toBeVisible();
    }
    await expect(table.getByRole('rowheader', { name: 'Median household income' })).toBeVisible();
    await expect(table.getByRole('cell', { name: '$93,658', exact: true })).toBeVisible();
    await expect(table.getByRole('cell', { name: '+5.4%', exact: true })).toBeVisible();
    await expect(evidence).toContainText('2.4 percentage points');
    await expect(evidence).toContainText('October 11, 2026 snapshot');
    await expect(page.locator('#data-sources')).toContainText('2015–2019 with 2020–2024');
    await expect(evidence.getByRole('link', { name: /Population table/ })).toBeVisible();
    await expect(evidence.getByRole('link', { name: /Income table/ })).toBeVisible();
    await expect(evidence).not.toContainText('660 kWh');
    await noOverflow(page);
    await accessible(page);

    await tax.click();
    await expect(feature.getByRole('button', { pressed: true })).toHaveText('Property taxes');
    await expect(evidence).not.toHaveAttribute('open');
    await expect(announcement).toContainText('Property taxes. Why did my property taxes go up?');
    await expect(fullTax).toBeVisible();
    await expect(feature.getByRole('heading', { name: 'Why did my property taxes go up?' })).toBeVisible();
  }
});

test('primary action opens property-tax findings and the secondary discovery link offers both bill examples', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Electricity bills', exact: true }).click();
  await page.getByRole('button', { name: 'Property taxes', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Property taxes', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: 'Open the full tax example' }).click();
  await expect(page).toHaveURL(origin + '/discover/?example=tax');
  await expect(page.locator('.finding')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Your total rose by $420.00.', exact: true })).toBeVisible();
  await page.locator('.finding summary').first().click();
  await expect(page.getByRole('table')).toContainText('4200.00');
  await expect(page.getByRole('table')).toContainText('4620.00');
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Check a bill', exact: true }).click();
  await expect(page).toHaveURL(origin + '/discover/');
  await page.getByRole('button', { name: 'Try electricity example', exact: true }).click();
  await expect(page.locator('.finding')).toHaveCount(5);
  await expect(page.getByRole('heading', { name: 'Your total rose by $25.20.', exact: true })).toBeVisible();
});

test('example query allowlist and private offline discovery are preserved', async ({ page, context }) => {
  await page.goto('/discover/?example=unknown&file=private.csv');
  await expect(page.locator('.finding')).toHaveCount(0);
  await page.goto('/discover/?example=electricity');
  await expect(page.locator('.finding')).toHaveCount(5);
  await context.setOffline(true);
  await page.locator('.finding summary').first().click();
  await expect(page.getByRole('table')).toContainText('145.20');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
  await page.getByRole('button', { name: 'Clear & choose another', exact: true }).click();
  await page.getByRole('button', { name: 'Try property tax example', exact: true }).click();
  await expect(page.locator('.finding')).toHaveCount(3);
  await context.setOffline(false);
});

test('homepage navigation, guides, legal pages and report offers lead to existing destinations', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Compare cities' }).click();
  // Sources live with the evidence; the footer no longer carries a homepage-only "Data Sources" link.
  await expect(page.getByRole('link', { name: 'Data Sources', exact: true })).toHaveCount(0);
  await page.locator('#business').getByText('Show the evidence', { exact: true }).click();
  await expect(page.locator('#data-sources')).toBeVisible();
  await expect(page.locator('#data-sources').getByRole('link', { name: 'U.S. Census ACS' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View the Full Sample Report' })).toHaveAttribute('href', '/sample-report');
  const paths = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(link => link.getAttribute('href')))]);
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
  const reports = page.getByRole('region', { name: 'Decision Reports' });
  await expect(reports.getByRole('link', { name: 'View a Sample Report' })).toHaveAttribute('href', '/sample-report');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  await expect(footer.getByRole('link', { name: 'Terms', exact: true })).toHaveAttribute('href', '/terms-of-conduct');
  await expect(footer.getByRole('link', { name: 'Privacy', exact: true })).toHaveAttribute('href', '/privacy-policy');
  await expect(footer.getByRole('link', { name: 'Analytics choices', exact: true })).toHaveAttribute('href', '/privacy-policy#analytics');
  await expect(footer.getByRole('link', { name: 'Sources & methodology', exact: true })).toHaveAttribute('href', '/guides/sources-and-methodology/');
  await expect(footer.getByRole('link', { name: 'email us', exact: true })).toHaveAttribute('href', 'mailto:support@ifyoumind.com?subject=Organization%20inquiry');
  await expect(footer).toContainText('support@ifyoumind.com');
});

test('keyboard opens the compact menu, Escape restores focus, and text spacing preserves actions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // The homepage header shows only Sign in (founder decision); the compact menu lives on every other page.
  await page.goto('/');
  await page.getByRole('link', { name: 'Skip to content', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('banner').getByRole('link', { name: 'ifYouMind home', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in', exact: true })).toBeFocused();
  await expect(page.locator('.mobile-navigation')).toBeHidden();
  await page.goto('/discover/');
  const menu = page.locator('.mobile-navigation');
  const summary = menu.locator('summary');
  const header = page.getByRole('banner');
  await page.getByRole('link', { name: 'Skip to discovery', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(header.getByRole('link', { name: 'ifYouMind home', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('open', '');
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link', { name: 'Check a bill' })).toBeFocused();
  await expect(menu.getByRole('link', { name: 'Check a bill' })).toHaveAttribute('href', '/discover/');
  await expect(menu.getByRole('link', { name: 'Compare cities' })).toHaveAttribute('href', '/?example=cities#business');
  await expect(menu.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/guides/');
  await expect(menu.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
  await expect(menu.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open');
  await expect(summary).toBeFocused();
  await page.goto('/?example=tax');
  await page.getByRole('button', { name: /mostly school charges/ }).click();
  expect(await page.locator('.hero .example-link').evaluate(node => getComputedStyle(node).transitionDuration)).toBe('0s');
  await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
  await page.setViewportSize({ width: 320, height: 568 });
  await noOverflow(page);
  await expect(page.getByRole('link', { name: 'Open the full tax example', exact: true })).toBeVisible();
  await page.emulateMedia({ forcedColors: 'active' });
  const help = page.locator('.welcome-help summary');
  await help.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(help).toBeFocused();
  expect(await help.evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
  const selected = page.locator('.question-option[aria-pressed="true"]');
  expect(await selected.evaluate(node => getComputedStyle(node).textDecorationLine)).toContain('underline');
  await selected.focus();
  expect(await selected.evaluate(node => getComputedStyle(node).outlineStyle)).toBe('solid');
  await page.locator('.home-evidence summary').click();
  await noOverflow(page);
});
