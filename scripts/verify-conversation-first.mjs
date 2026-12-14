import {examples} from '../e2e/support/conversation-first-fixtures.mjs';
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),axe=require.resolve('axe-core/axe.min.js');
const out=path.resolve('docs/design/everyday-companion'),results=[];
const browser=await chromium.launch({channel:'chrome',headless:true});
try {for(const width of [1280,390,320]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 for(const [name,question,reply,expected] of [
 ['electricity','My electricity bill went up. What should I check?','The usage stayed the same.','Start with the usage and billing days'],
 ['internet','Compare Cable at $70 a month versus Fiber at $90 a month.','Actually Fiber is $80 a month.','lower Fiber quote'],
 ['membership','I have FoundersCard Elite at $595 a year. Should I add SELECT or replace my membership?',"I'd keep both.",'entire fee would be additional']]){
 await page.goto('http://127.0.0.1:'+(process.env.CONVERSATION_PORT||4327));await page.getByText('Scripted answers.',{exact:false}).waitFor();
 await page.evaluate(()=>document.fonts.ready);
 if(name==='electricity')await page.screenshot({path:path.join(out,`opening-${width}.jpg`),type:'jpeg',quality:80,fullPage:true});
 assert.equal(await page.getByRole('group',{name:'Example questions'}).getByRole('button').count(),3);
 await page.getByRole('heading',{name:'Let’s figure it out.'}).waitFor();
 const example=page.getByRole('button',{name:examples.find(e=>e.id===name).label,exact:true});
 await example.focus();await page.keyboard.press('Enter');
 await page.waitForFunction(value=>document.querySelector('#q').value===value,question);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'q');
 await page.getByRole('button',{name:'Ask',exact:true}).click();
 await page.getByText('Check the box to continue.').waitFor();
 assert.equal(await page.evaluate(()=>window.previewCalls.length),0);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'consent');
 await page.getByLabel(/Use my question/).check();await page.getByRole('button',{name:'Ask',exact:true}).click();
 await page.locator('article').waitFor();assert.equal(await page.locator('textarea').count(),1);
 assert.ok(await page.getByText('I haven’t looked anything up.',{exact:false}).isVisible());
 if(name==='internet'){
  assert.equal(await page.getByRole('figure').isVisible(),false);
  await page.getByText('Numbers and comparison',{exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.getByRole('figure').isVisible(),true);
  assert.match(await page.getByRole('figure').innerText(),/840/);await page.keyboard.press('Enter');
 }
 const composer=page.locator('#fu');
 if(name==='electricity'){
  await page.getByRole('button',{name:'I’m not sure'}).focus();await page.keyboard.press('Enter');
 }else{
  await composer.fill(reply);assert.equal(await page.getByRole('button',{name:'I’m not sure'}).count(),0);
  await page.getByRole('button',{name:'Send',exact:true}).click();
 }
 await page.getByText(expected,{exact:false}).waitFor();assert.equal(await page.locator('article').count(),2);assert.equal(await page.locator('textarea').count(),1);
 const calls=await page.evaluate(()=>window.previewCalls);assert.equal(calls.at(-1).history[0].replying,true);assert.equal(calls.at(-1).history[0].question,question);assert.equal(calls.at(-1).inputs.question,name==='electricity'?'I don’t know.':reply);
 if(name==='internet'){const latest=page.locator('article').last();await latest.getByText('Numbers and comparison',{exact:true}).click();assert.match(await latest.innerText(),/120/);assert.doesNotMatch(await latest.innerText(),/240/);}
 if(name==='membership')assert.ok(await page.getByText('SELECT pricing, benefit overlap and personal eligibility have not been researched.',{exact:false}).isVisible());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.addScriptTag({path:axe});const audit=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
 assert.deepEqual(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
 const send=await page.getByRole('button',{name:'Send',exact:true}).boundingBox();assert.ok(send.height>=44);
 await page.screenshot({path:path.join(out,`${name}-${width}.jpg`),type:'jpeg',quality:80,fullPage:true});
 await page.getByRole('button',{name:'Start a new question'}).click();assert.equal(await page.locator('article').count(),0);assert.equal(await page.getByLabel('Your question',{exact:true}).inputValue(),'');
 await page.waitForFunction(()=>document.activeElement.id==='q');
 results.push({name,width,status:'PASS',axeViolations:0,oneComposer:true,contextAndCorrection:true,clear:true,horizontalOverflow:false});
 }
 assert.deepEqual(errors,[]);await page.close();
}}finally{await browser.close();fs.writeFileSync(path.join(out,'VERIFICATION.json'),JSON.stringify({results,scripted:true,realModelAcceptance:false,newDependencies:false,paidCalls:0,productionAccess:false},null,2)+'\n');}
console.log(JSON.stringify({passed:results.length,total:9,receipt:path.join(out,'VERIFICATION.json')}));
