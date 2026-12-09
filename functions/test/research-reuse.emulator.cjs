'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {initializeApp,deleteApp}=require('firebase-admin/app');const {getFirestore}=require('firebase-admin/firestore');
assert.match(process.env.FIRESTORE_EMULATOR_HOST||'',/^127\.0\.0\.1:\d+$/);assert.equal(process.env.GCLOUD_PROJECT,'demo-ifyoumind');
const app=initializeApp({projectId:'demo-ifyoumind'}),db=getFirestore('ai-assistant'),quota=db.collection('internalDecisionAssistant'),cacheCol=db.collection('internalDecisionAssistantResearch');
const {researchConversation:run}=require('../lib/assist/research-conversation');const {persistentResearchEvidenceCache:cache}=require('../lib/assist/research-evidence-cache');
const {reserveWeightedQuota:reserve}=require('../lib/assist/persistent-quota');const {mockedResearchProvider:mock}=require('../lib/preview/research-provider');
const initial=Date.parse('2026-12-03T18:00:00Z');
function setup(){let time=initial;const calls={retrieve:0,synthesize:0};const p=mock(()=>time),original=p.retrieve,synth=p.synthesize;
 p.retrieve=async(...args)=>{calls.retrieve++;return original(...args);};p.synthesize=async(...args)=>{calls.synthesize++;return synth(...args);};
 return {calls,clock:value=>{time=value;},deps:{actor:{uid:'synthetic',authenticated:true,emailVerified:true,enrolled:true,founder:true},provider:p,cache:cache(),now:()=>time,
 reserve:(uid,id,founder,now,kind='research',weight)=>reserve(uid,id,kind,founder,now,weight)}};}
const data=()=>({consent:'decision-assistant-v1',actionId:'first',decisionId:'one-decision',question:'Is SELECT worth adding if I have FoundersCard Elite?',context:'I have FoundersCard Elite at $595 a year. PRIVATE-CONTEXT',pasted:''});
async function consent(d,deps){const p=await run(d,deps);assert.equal(p.state,'consent_required');return {...d,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}};}
test.beforeEach(async()=>{await db.recursiveDelete(quota);await db.recursiveDelete(cacheCol);});
test.after(async()=>{await db.recursiveDelete(quota);await db.recursiveDelete(cacheCol);await deleteApp(app);});
test('personal correction reuses validated evidence, recalculates and reserves ordinary weight only',async()=>{
 const s=setup(),first=await run(await consent(data(),s.deps),s.deps);assert.equal(first.state,'ok');
 const corrected={...data(),actionId:'correction',question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?',history:[{question:data().question,understood:first.answer.understood,asked:first.answer.question}]};
 const r=await run(corrected,s.deps);assert.equal(r.state,'ok');assert.equal(r.reusedEvidence,true);assert.equal(r.usage.searchCalls,0);assert.equal(r.reservationMicroUsd,2500);
 assert.match(r.calculation.statements.join(' '),/\$350/);assert.doesNotMatch(r.calculation.statements.join(' '),/\$295/);assert.notEqual(r.answer.question,first.answer.question,'do not repeat the same clarification');
 assert.equal(s.calls.retrieve,1);assert.equal(s.calls.synthesize,2);const q=(await quota.doc('global').get()).data();assert.equal(q.reservedMicroUsd,27500);assert.equal(q.monthCount,2);
 const stored=JSON.stringify((await cacheCol.get()).docs.map(d=>d.data()));assert.doesNotMatch(stored,/595|650|PRIVATE|context|question|understood|personalReference/);
 assert.equal((await run(corrected,s.deps)).state,'limit');assert.equal(s.calls.synthesize,2);
});
test('cache cannot cross users, decisions, public subject sets or expiry',async()=>{
 const s=setup();assert.equal((await run(await consent(data(),s.deps),s.deps)).state,'ok');
 for(const [d,deps] of [[{...data(),actionId:'other-decision',decisionId:'other'},s.deps],[{...data(),actionId:'other-user'},{...s.deps,actor:{...s.deps.actor,uid:'other'}}],
 [{...data(),actionId:'other-topic',question:'MacBook Air M2 specifications?',context:''},s.deps]]) assert.equal((await run(d,deps)).state,'consent_required');
 s.clock(initial+3600001);assert.equal((await run({...data(),actionId:'expired'},s.deps)).state,'consent_required');assert.equal(s.calls.retrieve,1);
});
test('failed synthesis retains evidence and reservation; an explicit new action reuses instead of researching again',async()=>{
 const s=setup(),original=s.deps.provider.synthesize;let fail=true;s.deps.provider.synthesize=async(...args)=>{if(fail)throw Error('unknown response');return original(...args);};
 const permitted=await consent(data(),s.deps);assert.equal((await run(permitted,s.deps)).state,'unavailable');assert.equal(s.calls.retrieve,1);
 assert.equal((await run(permitted,s.deps)).state,'limit');fail=false;
 const r=await run({...data(),actionId:'new-explicit-action'},s.deps);assert.equal(r.state,'ok');assert.equal(r.reusedEvidence,true);assert.equal(s.calls.retrieve,1);
 assert.equal((await quota.doc('global').get()).data().reservedMicroUsd,27500);
});
test('corrupt cached source is rejected without another search or stale numeric delivery',async()=>{
 const s=setup();await run(await consent(data(),s.deps),s.deps);const doc=(await cacheCol.get()).docs[0],v=doc.data();v.evidence.sources[0].url='https://evil.example/';await doc.ref.set(v);
 const r=await run({...data(),actionId:'bad-cache'},s.deps);assert.equal(r.state,'unavailable');assert.equal(r.calculation,null);assert.equal(s.calls.retrieve,1);
});
test('larger live preflight weight atomically respects the unchanged shared monthly cap',async()=>{
 await quota.doc('global').set({day:'2026-12-03',month:'2026-12',dayCount:0,monthCount:1,reservedMicroUsd:750000,quotaVersion:2});
 const r=await Promise.all([reserve('synthetic','one','research',true,new Date(initial),250000),reserve('other','two','research',false,new Date(initial),250000)]);
 assert.equal(r.filter(Boolean).length,1);assert.equal((await quota.doc('global').get()).data().reservedMicroUsd,1000000);
 assert.equal(await reserve('synthetic','ordinary','ordinary',true,new Date(initial)),false);
});
