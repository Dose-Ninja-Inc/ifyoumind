import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SOURCE, buildSmokeHarness, prepareSmoke, smokeValidation } from './calculator-smoke.mjs';
const root = process.cwd();
const original = fs.readFileSync('scripts/assist-evaluation/real1.mjs','utf8');
const receiptBytes = fs.readFileSync('docs/product/decision-assistant/REAL_INTELLIGENCE_EVAL_1_RESUMED.json');
const receipt = JSON.parse(receiptBytes);

test('exact frozen harness/cases reused with three turns, six attempts and $0.0075 cap',()=>{
 const {code,manifest}=prepareSmoke(root);
 assert.equal(manifest.source,SOURCE);assert.equal(manifest.turns,3);assert.equal(manifest.maxProviderAttempts,6);assert.equal(manifest.maximumReservedMicroUsd,7500);
 assert.deepEqual(manifest.journeys[0].questions,receipt.journeys[2].turns.map(t=>t.user));
 assert.equal(manifest.journeys[0].context,receipt.journeys[2].context);
 assert.deepEqual(manifest.journeys[1].questions,[receipt.journeys[0].turns[0].user]);
 assert.equal(manifest.journeys[1].context,receipt.journeys[0].context);
 assert.equal((code.match(/length>=6/g)||[]).length,2);assert.equal((code.match(/>7500/g)||[]).length,2);
 assert.ok(code.includes('for(let i=0;i<3;i++)'));assert.ok(code.includes('feasibleTurns===3'));
 for(const marker of ['R.reserveAssist(id)','N.runNativeCompanion(i,h,provider)',"db.settings({auth:firestoreAuth})",'getAuth(identityApp).getUser(uid)',"getFirestore(adminApp,'ai-assistant')",'const history=historyToSend(turns)','entries.push({question:inputs.question,view:result.answer})'])assert.ok(code.includes(marker),marker);
 assert.ok(code.indexOf('if(!turn.smokeValidation.passed)')<code.indexOf('entries.push({question:inputs.question,view:result.answer})'));
 assert.equal(fs.readFileSync('scripts/assist-evaluation/real1.mjs','utf8'),original);
});

test('changed parent or captured evidence fails closed',()=>{
 assert.throws(()=>buildSmokeHarness(original+'\n',receiptBytes),/mismatch/);
 assert.throws(()=>buildSmokeHarness(original,Buffer.from('{}')),/mismatch/);
});

function numericFixture(gap, fiber){
 const idA='cost_'+'a'.repeat(20),idB='cost_'+'b'.repeat(20);
 const view=structuredClone(receipt.journeys[2].turns[0].result.answer);
 view.answer=[`On cost, Cable is about $${gap} a year cheaper than Fiber.`];
 view.comparison.table[0].cells.candidate.value=fiber;
 const turn={result:{answer:view,usage:{toolInvocations:1}},providedEvidence:[{id:idA},{id:idB}],toolFeedback:{inserts:[{text:view.answer[0]}]}};
 const call={name:'compare_stated_costs',arguments:JSON.stringify({mode:'compare',baseline:{name:'Cable',evidence_id:idA},candidate:{name:'Fiber',evidence_id:idB}})};
 return {turn,attempts:[{status:'response_received',returnedModel:'gpt-6-luna',inputTokens:100,outputTokens:100,tools:[call]}]};
}

test('offline smoke gates accept correct $240/$120 references and reject stale/wrong/unknown results',()=>{
 for(const [index,gap,fiber] of [[0,240,90],[1,120,80]]){
  const f=numericFixture(gap,fiber),r=smokeValidation(f.turn,f.attempts,index);
  assert.equal(r.passed,true);assert.equal(r.acceptedEvidenceIds.length,2);
 }
 const old=numericFixture(240,90);assert.equal(smokeValidation(old.turn,old.attempts,1).passed,false);
 const forged=numericFixture(120,80);forged.turn.providedEvidence=[];assert.equal(smokeValidation(forged.turn,forged.attempts,1).passed,false);
 const rejected=numericFixture(120,80);rejected.turn.toolFeedback.error='invalid_or_ungrounded_arguments';assert.equal(smokeValidation(rejected.turn,rejected.attempts,1).passed,false);
 const unknown=numericFixture(120,80);unknown.attempts[0].inputTokens=null;assert.equal(smokeValidation(unknown.turn,unknown.attempts,1).passed,false);
});

test('qualitative turn is independent/no tool; opinion and research limits remain human review',()=>{
 const turn={result:{answer:receipt.journeys[0].turns[0].result.answer,usage:{toolInvocations:0}},providedEvidence:[],calculatorAvailable:false};
 const attempts=[{status:'response_received',returnedModel:'gpt-6-luna',inputTokens:100,outputTokens:100,tools:[]}];
 const r=smokeValidation(turn,attempts,2);assert.equal(r.passed,true);assert.equal(r.reviewRequired.length,2);
 assert.equal(smokeValidation({...turn,calculatorAvailable:true},attempts,2).passed,false);
});

test('preparation command validates generated syntax offline; explicit paid gate required',()=>{
 const before=fs.readFileSync('scripts/assist-evaluation/real1.mjs');
 const ready=spawnSync(process.execPath,['scripts/assist-evaluation/calculator-smoke.mjs','--check'],{encoding:'utf8'});
 assert.equal(ready.status,0,ready.stderr);const manifest=JSON.parse(ready.stdout);
 assert.equal(manifest.networkAccess,false);assert.equal(manifest.credentialAccess,false);assert.equal(manifest.providerRequests,0);assert.equal(manifest.quotaReservations,0);
 const parent=fs.mkdtempSync(path.join(os.tmpdir(),'ifyoumind-smoke-gate-')),out=path.join(parent,'not-created');
 const blocked=spawnSync(process.execPath,['scripts/assist-evaluation/calculator-smoke.mjs',out],{encoding:'utf8'});
 assert.equal(blocked.status,1);assert.equal(fs.existsSync(out),false);
 fs.rmSync(parent,{recursive:true});assert.deepEqual(fs.readFileSync('scripts/assist-evaluation/real1.mjs'),before);
});
