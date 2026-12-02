// Public demo frontend only. No Auth login, backend emulator, model, analytics or cloud calls.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium, devices } from 'playwright';
import { bundleProblems } from '../support/emulator-guard.mjs';
const require = createRequire(import.meta.url);
const { PNG } = require(path.join(path.dirname(require.resolve('playwright-core/package.json')), 'lib/utilsBundle.js'));
const base = process.env.FOCUSED_VISUAL_BASE_URL || 'http://127.0.0.1:4325';
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(process.env.GOOGLE_APPLICATION_CREDENTIALS, undefined, 'no cloud credential file');
const { readdir } = await import('node:fs/promises');
const bundleDir = 'dist/ifyoumind-local/browser';
const main = (await readdir(bundleDir)).find(n => /^main.*\.js$/.test(n));
assert.ok(main); assert.deepEqual(bundleProblems(await readFile(path.join(bundleDir, main), 'utf8')), []);
const out = process.env.FOCUSED_VISUAL_OUT || 'test-results/homepage-consent';
await mkdir(out, { recursive: true });
const result = { sourceSha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), platform: process.platform,
  browser: '', captures: [], consent: [], actualProviderCalls: 0, cloudRequestsSent: 0 };
const style = await readFile('e2e/support/visual-identity.css', 'utf8'); // Existing emulator warning only; never consent.
const settings = { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css', style };
const browser = await chromium.launch(); result.browser = browser.version();
async function pageFor(width, height) {
  const context = await browser.newContext({ ...devices[width < 800 ? 'Pixel 7' : 'Desktop Chrome'],
    viewport: { width, height }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC' });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  const analyticsAttempts = [];
  await page.route('**/*', r => {
    const host = new URL(r.request().url()).hostname;
    if (/(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net)$/.test(host)) analyticsAttempts.push(host);
    if (r.request().url().includes('getSampleDecisionReport')) return r.fulfill({ status: 503, json: { error: { status: 'UNAVAILABLE', message: 'Local consent fixture' } } });
    return new URL(r.request().url()).origin === base ? r.continue() : r.abort();
  });
  return { context, page, analyticsAttempts };
}
function crop(bytes, box) {
  const im = PNG.sync.read(bytes), part = new PNG({ width: Math.floor(box.width), height: Math.floor(box.height) });
  PNG.bitblt(im, part, Math.floor(box.x), Math.floor(box.y), part.width, part.height, 0, 0); return part;
}
const paint = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
try {
  for (const width of [390, 1280]) {
    const { context, page } = await pageFor(width, width === 390 ? 844 : 900);
    await page.goto(base + '/'); const action = page.getByRole('button', { name: /mostly school charges/ });
    await action.waitFor(); await page.evaluate(() => document.fonts.ready);
    const box = await page.locator('#hero-title').boundingBox(); assert.ok(box);
    const initial = await page.screenshot(settings);
    await action.click(); await page.locator('.statement-check:not([hidden]) .check-finding').waitFor();
    const scrollAtReveal = await page.evaluate(() => scrollY);
    const unprepared = await page.screenshot(settings);
    await page.evaluate(() => window.scrollTo(0, 0)); await paint(page);
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.equal(await page.locator('#hero-title').isVisible(), true);
    const clean = await page.screenshot(settings);
    const initialPixels = crop(initial, box), unpreparedPixels = crop(unprepared, box), cleanPixels = crop(clean, box);
    const originalHeadingPreserved = initialPixels.data.equals(unpreparedPixels.data);
    const cleanHeadingPreserved = initialPixels.data.equals(cleanPixels.data);
    const entry = { width, scrollAtReveal, originalHeadingPreserved, cleanHeadingPreserved,
      classification: originalHeadingPreserved ? 'not_reproduced' : cleanHeadingPreserved ? 'capture_artifact' : 'unresolved',
      headingText: await page.locator('#hero-title').innerText() };
    result.captures.push(entry);
    for (const [name, bytes] of [['initial', initial], ['unprepared', unprepared], ['clean', clean]])
      await writeFile(path.join(out, `${name}-${width}.png`), bytes);
    assert.ok(cleanHeadingPreserved, 'clean full-page capture must retain the original welcome heading pixels');
    assert.match(await page.locator('.statement-check:not([hidden]) .check-finding').innerText(), /School charges added \$240/);
    console.log('PASS revealed homepage', JSON.stringify(entry)); await context.close();
  }
  for (const [width, height] of [[320, 568], [375, 667], [390, 844]]) {
    for (const route of ['/', '/register', '/login', '/pricing', '/sample-report']) {
      const { context, page, analyticsAttempts } = await pageFor(width, height);
      await page.goto(base + route); await page.addStyleTag({ content: style });
      await page.getByRole('region', { name: 'Optional analytics' }).waitFor();
      const action = route === '/register' ? page.getByRole('button', { name: 'Create free account', exact: true })
        : route === '/pricing' ? page.getByRole('link', { name: 'Try a free example', exact: true })
        : route === '/sample-report' ? page.getByRole('button', { name: 'Try again', exact: true }) : page.locator('button[type="submit"]');
      await action.waitFor();
      if (route === '/login') {
        await page.getByLabel('Email', { exact: true }).fill('synthetic@qa.ifyoumind.test');
        await page.getByLabel('Password', { exact: true }).fill('offline-not-submitted');
      }
      await page.evaluate(() => document.fonts.ready);
      const geometry = () => action.evaluate(n => {
        const r = n.getBoundingClientRect(), banner = document.querySelector('.cookie-consent-banner').getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return { top: r.top, bottom: r.bottom, bannerTop: banner.top, centerReachable: !!hit && (hit === n || n.contains(hit)), clear: r.top >= 0 && r.bottom <= banner.top };
      });
      const initial = await geometry(); await page.keyboard.press('Control+Home');
      let tabs = 0; for (; tabs < 40; tabs++) { await page.keyboard.press('Tab'); if (await action.evaluate(n => document.activeElement === n)) break; }
      assert.ok(tabs < 40, 'primary action must be reachable by keyboard'); await paint(page);
      const keyboard = await geometry(); assert.ok(keyboard.clear && keyboard.centerReachable, `${route} ${width} focused primary action obscured`);
      assert.ok(keyboard.bannerTop - keyboard.bottom >= 3, 'primary focus outline must clear the fixed banner');
      await action.click({ trial: true }); // Hit-test only: no registration, authentication or navigation submitted.
      const pointer = await geometry(); assert.ok(pointer.centerReachable);
      await page.getByRole('button', { name: 'Manage', exact: true }).click();
      await page.getByRole('heading', { name: 'Analytics preferences' }).waitFor();
      assert.equal(await page.getByRole('checkbox', { name: 'Allow optional analytics' }).isChecked(), false);
      await page.getByRole('button', { name: 'Close', exact: true }).click();
      assert.equal(await page.getByRole('region', { name: 'Optional analytics' }).isVisible(), true);
      assert.equal(await page.evaluate(() => localStorage.getItem('ifyoumind_cookie_consent')), null);
      // Ordinary localhost builds deliberately never initialize the analytics tracker.
      // Verify absence of the tag and attempted collection, not a withdrawal flag
      // that is only set by an initialized tracker. Keep dedicated GA4 tests unchanged.
      assert.equal(await page.evaluate(() => typeof window.gtag), 'undefined');
      assert.equal(await page.locator('script[src*="googletagmanager.com"], iframe[src*="googletagmanager.com"], #ifyoumind-ga4').count(), 0);
      assert.notEqual(await page.evaluate(() => window['ga-disable-G-NRT31062LW']), false);
      assert.deepEqual(analyticsAttempts, [], 'no attempted analytics requests before consent');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      result.consent.push({ width, height, route, initial, keyboard, pointer, optionalAnalytics: false, consentStillPending: true });
      console.log('PASS consent', width, route); await context.close();
    }
  }
} finally { await writeFile(path.join(out, 'result.json'), JSON.stringify(result, null, 2) + '\n'); await browser.close(); }
