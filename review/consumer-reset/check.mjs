import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { scenarios } from './scripted-review.ts';
const url = 'http://127.0.0.1:4328';
const results = [];
const out = 'test-results/consumer-reset';
await mkdir(out,{recursive:true});
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : {}), args:['--no-sandbox'] });
const page = await browser.newPage({ viewport:{width:1280,height:900}, serviceWorkers:'block' });
// Fail closed: intercept before navigation, abort and record any unexpected request.
const blocked = [];
await page.route('**/*', route => { const u=route.request().url(); if(u.startsWith(url+'/')) return route.continue(); blocked.push(u); return route.abort('blockedbyclient'); });
const failures = [], external = [], transcripts = [];
page.on('pageerror', e=>failures.push(e.message));
page.on('request', r=>{ if (!r.url().startsWith(url+'/')) external.push(r.url()); });
async function axe(label) {
  // Test-only browser injection via CDP. Do not relax the review CSP.
  await page.evaluate(await readFile('node_modules/axe-core/axe.min.js','utf8'));
  const violations = await page.evaluate(async()=> (await window.axe.run()).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})));
  assert.deepEqual(violations,[],label);
}
async function noOverflow() {
  const sizes = await page.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(sizes.body <= sizes.viewport,JSON.stringify(sizes));
}
async function start(s) {
  await page.goto(url);
  await page.getByLabel('Your question',{exact:true}).fill(s.question);
  await page.getByLabel(/Send my questions|Use my question in/).check();
  await page.getByRole('button',{name:'Ask',exact:true}).click();
  await page.getByRole('article').first().waitFor();
}
try {
  await page.goto(url);
  await page.getByRole('heading',{name:'Let’s figure it out.'}).waitFor();
  await page.getByLabel('Your question',{exact:true}).fill(scenarios[0].question);
  await page.getByRole('button',{name:'Ask',exact:true}).click();
  assert.ok(await page.getByText('Tick the box to agree').isVisible());
  assert.equal(await page.getByRole('article').count(),0);
  await axe('entry'); results.push('Consent blocks first turn; entry axe');
  for (const s of scenarios) {
    await start(s);
    assert.ok(await page.getByText(s.verdict,{exact:true}).isVisible(),s.id);
    assert.equal(await page.locator('.you').count(),1);
    assert.equal(await page.locator('textarea:visible').count(),1);
    assert.ok(await page.getByText(s.limit,{exact:true}).isVisible());
    assert.equal(await page.getByRole('complementary').count(),0);
    assert.equal(await page.getByRole('button',{name:'Check public details'}).count(),0);
    const first = await page.getByRole('article').first().innerText();
    for (const width of [1280,390,320]) {
      await page.setViewportSize({width,height:900});
      await noOverflow();
      if (s.id === 'coworking') {
        await axe('coworking '+width);
        await page.evaluate(()=>window.scrollTo(0,0));
        await page.screenshot({path:out+'/after-'+width+'.png',fullPage:true});
      }
    }
    if (s.id==='membership') {
      const evidence = page.getByText('Evidence for Your existing rate',{exact:true});
      assert.ok(await page.getByText('From what you told me: “$595 annually”',{exact:true}).isHidden());
      await evidence.focus(); await page.keyboard.press('Enter');
      assert.ok(await page.getByText('From what you told me: “$595 annually”',{exact:true}).isVisible());
      await axe('expanded evidence');
    }
    if (s.id==='calculator') {
      const d=page.getByText('Show the figures',{exact:true});
      assert.ok(await page.getByRole('figure').isHidden());
      await d.focus(); await page.keyboard.press('Enter');
      assert.ok(await page.getByRole('figure').isVisible());
      assert.ok((await page.getByRole('figure').innerText()).includes('$1,080'));
      await axe('expanded figures');
    }
    await page.getByLabel(s.clarification,{exact:true}).fill(s.reply);
    await page.getByRole('button',{name:'Send answer',exact:true}).click();
    await page.getByRole('article').nth(1).waitFor();
    assert.ok(await page.getByText(s.follow,{exact:true}).isVisible(),s.id);
    assert.equal(await page.locator('textarea:visible').count(),1);
    assert.ok(await page.getByLabel('Ask a follow-up or correct me').isVisible());
    await noOverflow();
    await axe(s.id+' follow-up 320');
    if (s.id==='calculator') {
      await page.getByText('Show the figures',{exact:true}).last().click();
      assert.ok((await page.getByRole('figure').last().innerText()).includes('$960'));
    }
    transcripts.push({id:s.id,first,follow:await page.getByRole('article').nth(1).innerText()});
    results.push(s.id+': initial/follow-up, 1280/390/320 no overflow, follow-up axe');
  }
  await start(scenarios[0]);
  await page.getByRole('button',{name:'I don’t know',exact:true}).click();
  assert.ok(await page.getByText('That is okay. Keep this as an open question',{exact:false}).isVisible());
  await page.getByRole('button',{name:'Start a new question'}).click();
  assert.equal(await page.getByRole('article').count(),0);
  assert.equal(await page.getByLabel(/Send my questions|Use my question in/).isChecked(),false);
  results.push('Uncertainty and clear reset');
  await page.getByLabel('Your question',{exact:true}).fill('What should I do about an unfamiliar decision?');
  await page.getByLabel(/Send my questions|Use my question in/).check();
  await page.getByRole('button',{name:'Ask',exact:true}).click();
  assert.ok(await page.getByText('This local review has scripted conversations only.',{exact:false}).isVisible());
  results.push('Unknown question fails honestly');
  assert.deepEqual(blocked,[]); assert.deepEqual(external,[]); assert.deepEqual(failures,[]);
  results.push('No external browser requests or page exceptions');
  console.log(results.join('\n'));
} finally {
  await writeFile(out+'/results.json',JSON.stringify({results,external,blocked,failures,transcripts},null,2));
  await browser.close();
}
