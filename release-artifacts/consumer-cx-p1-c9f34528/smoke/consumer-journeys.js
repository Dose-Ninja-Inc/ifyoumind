// R2 consumer-journey verification. Serves the FROZEN R2 package as https://ifyoumind.com locally (no network to
// production or Google; Google requests counted and answered locally; consent never granted), and reads the
// current production homepage (R1) only to compare statement verdicts. Usage: node r2-journeys.js <dist> <axe> <out.json>
const { chromium } = require('playwright'); const fs = require('fs'); const { serve, resolveFile, exe } = require('./measure.js');
const [dist, AXE, OUT] = process.argv.slice(2);
// LIVE=1: test production directly (Google aborted). BASE_DIST: package whose verdicts must match (e.g. previous release).
const LIVE = process.env.LIVE === '1'; const BASE = process.env.BASE_DIST;
const R = require('path').resolve(dist);
const results = []; const ok = (name, pass, detail) => { results.push({ name, pass: !!pass, detail }); console.log(pass ? 'PASS' : 'FAIL', name, detail !== undefined ? JSON.stringify(detail).slice(0, 300) : ''); };
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(name + ' (error)', false, e.message.split('\n')[0]); } };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const SIZES = [['desktop', 1280, 800, false], ['mobile', 390, 844, true], ['narrow', 320, 568, true]];
async function axe(p) { await p.addScriptTag({ path: AXE }); return p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => v.id + ':' + v.nodes.length)); }
async function verdicts(p, base) {
  const out = {};
  for (const ex of ['Property taxes', 'Electricity bills', 'Compare cities']) {
    await p.goto(base); await p.waitForLoadState('networkidle').catch(() => {});
    await p.getByRole('group', { name: 'Other examples' }).getByRole('button', { name: ex }).click();
    const buttons = p.locator('#business .statement');
    for (let i = 0; i < await buttons.count(); i++) {
      const b = buttons.nth(i); await b.click(); const panel = p.locator('#' + await b.getAttribute('aria-controls'));
      await panel.waitFor({ state: 'visible' }); await p.waitForTimeout(400);
      out[ex + ' #' + (i + 1) + ' ' + (await b.innerText()).trim()] = (await panel.innerText()).replace(/\s+/g, ' ').trim();
    }
  }
  return out;
}
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  // 0. Evidence and verdicts: R2 package vs current production (read-only GETs; Google blocked; no consent).
  await step('verdicts', async () => {
    const live = await b.newContext({ viewport: { width: 1280, height: 800 } }); await live.route(/google|doubleclick/, r => r.abort());
    const lp = await live.newPage(); const L = await verdicts(lp, 'https://ifyoumind.com/'); await live.close();
    const { serve: serveBase } = BASE ? (() => { process.argv[2] = BASE; delete require.cache[require.resolve('./measure.js')]; const m = require('./measure.js'); process.argv[2] = dist; return m; })() : { serve };
    const loc = await b.newContext({ viewport: { width: 1280, height: 800 } }); const g = []; await serveBase(loc, g);
    const rp = await loc.newPage(); const N = await verdicts(rp, 'https://ifyoumind.com/'); await loc.close();
    const keys = Object.keys(L); const same = keys.filter(k => N[k] === L[k]);
    ok(`statement verdicts, findings and source cells identical to production (${same.length}/${keys.length})`, keys.length === 9 && same.length === 9, keys.filter(k => N[k] !== L[k]));
    ok('verdicts: 0 Google requests', g.length === 0, g);
  });
  for (const [vn, w, h, m] of SIZES) {
    // bypassCSP only so axe can be injected into /discover/; the page's own CSP is verified separately in preflight.
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, userAgent: m ? UA : undefined, bypassCSP: true }); const g = [];
    if (LIVE) await c.route(/googletagmanager|google-analytics|analytics\.google|doubleclick/, r => { g.push(r.request().url().split('?')[0]); return r.abort(); }); else await serve(c, g);
    const p = await c.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message.slice(0, 120)));
    const header = () => p.locator('app-journey-navigation');
    // Wait for Angular to render the shared header and footer (lazy route chunks arrive after the load event on the real network).
    const rendered = async () => { await header().locator('a.brand').waitFor(); await p.locator('app-site-footer footer').waitFor(); };
    const openMenu = async () => { await rendered(); const s = header().locator('summary'); if (await s.isVisible()) { await s.click(); } };
    // A. New visitor: example -> statement -> Start a Free Brief -> registration.
    await step(`${vn} A`, async () => {
      await p.goto('https://ifyoumind.com/?utm_source=instagram'); await p.getByRole('button', { name: /mostly school charges/ }).click();
      ok(`${vn} A1 statement shows verdict`, (await p.locator('.statement-check:not([hidden])').textContent()).includes('Supported by these numbers'));
      const brief = p.getByRole('link', { name: 'Start a Free Brief', exact: true });
      ok(`${vn} A2 signed-out brief CTA goes to registration with return path`, (await brief.getAttribute('href')) === '/register?returnUrl=%2Fdecide%3Ftype%3Dbusiness');
      await brief.click(); await p.waitForURL(/\/register\?returnUrl=/);
      ok(`${vn} A3 registration says what it is`, await p.getByRole('heading', { name: 'Start your free city brief.' }).isVisible());
      await p.waitForTimeout(500); const signin = await p.locator('.auth-card').getByRole('link', { name: 'Sign in', exact: true }).getAttribute('href');
      ok(`${vn} A4 sign-in link keeps return path`, signin === '/login?returnUrl=%2Fdecide%3Ftype%3Dbusiness', signin);
      ok(`${vn} A5 registration axe`, (await axe(p)).length === 0);
    });
    // B. Manual bill entry, no CSV: property tax and electricity.
    await step(`${vn} B`, async () => {
      await p.goto('https://ifyoumind.com/discover/'); await p.getByRole('button', { name: 'Type my property tax bills' }).click();
      const ed = p.locator('#editor');
      await p.waitForFunction(() => document.activeElement && document.activeElement.getAttribute('aria-label') === 'Earlier bill Tax year', null, { timeout: 5000 }).catch(() => {});
      ok(`${vn} B1 first field focused`, await ed.getByRole('textbox', { name: 'Earlier bill Tax year' }).evaluate(e => e === document.activeElement));
      for (const [l, a, z] of [['Tax year', '2024', '2025'], ['County', '900', '990'], ['School', '2400', '2640'], ['Municipal', '900', '990'], ['Total billed', '4200', '4620']]) {
        await ed.getByRole('textbox', { name: new RegExp('^Earlier bill ' + l) }).fill(a); await ed.getByRole('textbox', { name: new RegExp('^Later bill ' + l) }).fill(z);
      }
      await ed.getByRole('button', { name: 'Show what changed' }).click();
      ok(`${vn} B2 typed tax bills give 3 findings, total +$420.00`, (await p.locator('.finding').count()) === 3 && (await p.getByRole('heading', { name: 'Your total rose by $420.00.' }).isVisible()));
      ok(`${vn} B3 typed result axe`, (await axe(p)).length === 0);
      await p.goto('https://ifyoumind.com/discover/?example=electricity&input=type'); const e2 = p.locator('#editor');
      for (const [l, a, z] of [['Period start', '2025-07-01', '2026-07-01'], ['Period end', '2025-08-01', '2026-08-01'], ['Consumption', '600', '660'], ['Total billed', '120.00', '145.20']]) {
        await e2.getByRole('textbox', { name: new RegExp('^Earlier bill ' + l) }).fill(a); await e2.getByRole('textbox', { name: new RegExp('^Later bill ' + l) }).fill(z);
      }
      await e2.getByRole('button', { name: 'Show what changed' }).click();
      ok(`${vn} B4 typed electricity bills give findings without a guessed split`, (await p.locator('.finding').count()) >= 3 && (await p.locator('main').innerText()).includes('We can’t identify the fixed and variable split.'));
      const st = await p.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]);
      ok(`${vn} B5 nothing stored in the browser`, st[0] === 0 && st[1] === 0 && st[2] === '', st);
    });
    // C. Shared navigation.
    await step(`${vn} C`, async () => {
      await p.goto('https://ifyoumind.com/pricing'); await openMenu();
      const links = await header().getByRole('link').evaluateAll(a => a.filter(x => x.getBoundingClientRect().width > 0).map(x => [x.innerText.trim(), x.getAttribute('href')]));
      const want = [['ifyoumind', '/'], ['Check a bill', '/discover/'], ['Compare cities', '/?example=cities#business'], ['Guides', '/guides/'], ['Pricing', '/pricing'], ['Sign in', '/login']];
      ok(`${vn} C1 header: Check a bill · Compare cities · Guides · Pricing · Sign in`, JSON.stringify(links) === JSON.stringify(want), links);
      await header().getByRole('link', { name: 'Compare cities' }).click(); await p.waitForURL(/example=cities/);
      ok(`${vn} C2 Compare cities opens the city example`, await p.getByRole('group', { name: 'Other examples' }).getByRole('button', { name: 'Compare cities', pressed: true }).waitFor({ timeout: 10000 }).then(() => true, () => false));
      await openMenu(); await header().getByRole('link', { name: 'Check a bill' }).click(); await p.waitForURL(/\/discover\/$/);
      ok(`${vn} C3 Check a bill opens the bill tool`, await p.getByRole('heading', { name: 'Choose a bill.' }).isVisible());
      ok(`${vn} C4 bill tool header shows Sign in, not Account`, (await header().getByRole('link', { name: 'Account', exact: true }).count()) === 0);
    });
    // D. Footer, legal, support, Sources & methodology, 404.
    await step(`${vn} D`, async () => {
      await p.goto('https://ifyoumind.com/'); await rendered(); const f = p.getByRole('contentinfo');
      const hrefs = await f.getByRole('link').evaluateAll(a => a.map(x => [x.innerText.trim(), x.getAttribute('href')]));
      const unresolved = hrefs.filter(([, h]) => h.startsWith('/') && !h.startsWith('/?') && resolveFileExists(h) === false && !['/login', '/register'].includes(h));
      ok(`${vn} D1 footer links resolve in the package or are mailto`, hrefs.length === 13 && unresolved.length === 0 && hrefs.every(([, h]) => h.startsWith('/') || h.startsWith('mailto:support@ifyoumind.com')), hrefs);
      ok(`${vn} D2 support address visible as text`, (await f.innerText()).includes('support@ifyoumind.com'));
      await f.getByRole('link', { name: 'Sources & methodology' }).click(); await p.waitForURL(/sources-and-methodology/);
      ok(`${vn} D3 Sources & methodology page`, (await p.locator('h1').innerText()) === 'Sources and methodology' && (await axe(p)).length === 0);
      for (const path of ['/privacy-policy', '/terms-of-conduct']) {
        await p.goto('https://ifyoumind.com' + path); await p.locator('main').waitFor();
        ok(`${vn} D4 ${path} shared header and footer, axe 0`, (await header().count()) === 1 && (await p.getByRole('contentinfo').count()) === 1 && (await axe(p)).length === 0);
      }
      await p.goto('https://ifyoumind.com/privacy-policy#analytics'); await p.waitForTimeout(800);
      ok(`${vn} D5 Analytics choices reaches the preferences control`, await p.getByRole('button', { name: 'Manage analytics preferences' }).isVisible());
      const nf = LIVE ? await (await fetch('https://ifyoumind.com/r2-verify-missing-page')).text() : fs.readFileSync(require('path').join(R, '404.html'), 'utf8');
      ok(`${vn} D6 404 recovery links`, ['/discover/', '/?example=cities#business', '/guides/', '/pricing'].every(h => nf.includes(`href="${h}"`)));
    });
    // E. Pricing -> $79 offer.
    await step(`${vn} E`, async () => {
      await p.goto('https://ifyoumind.com/pricing'); const offer = p.getByRole('article', { name: 'One-time Decision Report' }); await offer.waitFor();
      ok(`${vn} E1 pay-once offers lead; monthly listed after`, JSON.stringify(await p.locator('section.offer-section h2').allInnerTexts()) === JSON.stringify(['Start free, or pay once', 'Monthly subscriptions']));
      ok(`${vn} E2 Starter and Plus disabled and labelled`, (await p.getByRole('button', { name: 'Starter enrollment currently unavailable' }).isDisabled()) && (await p.getByRole('button', { name: 'Plus enrollment currently unavailable' }).isDisabled()));
      await p.getByRole('link', { name: /One-time report · \$79/ }).click(); await p.waitForTimeout(800);
      ok(`${vn} E3 $79 jump stays on Pricing and focuses the offer`, p.url() === 'https://ifyoumind.com/pricing' && await offer.evaluate(e => e === document.activeElement));
      ok(`${vn} E4 pricing axe`, (await axe(p)).length === 0);
    });
    // F. Signed-out returning-user routes land on sign-in (signed-in flows: emulator suite).
    await step(`${vn} F`, async () => {
      for (const path of ['/decisions', '/account']) { await p.goto('https://ifyoumind.com' + path); await p.waitForURL(/\/login/, { timeout: 15000 }); }
      ok(`${vn} F1 saved decisions and account require sign-in`, /\/login/.test(p.url()));
    });
    ok(`${vn} 0 Google requests with consent pending`, g.length === 0, g);
    ok(`${vn} no page errors`, errors.length === 0, errors);
    await c.close();
  }
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), pass: results.every(r => r.pass), total: results.length, passed: results.filter(r => r.pass).length, results }, null, 1));
  await b.close();
})();
function resolveFileExists(h) { const p = h.split('#')[0]; const path = require('path'); return [p, p + '.html', path.join(p, 'index.html')].some(x => { const f = path.join(R, x); return f.startsWith(R) && fs.existsSync(f) && fs.statSync(f).isFile(); }); }
