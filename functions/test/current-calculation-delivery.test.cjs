const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const N = require('../lib/assist/native-companion');
const C = require('../lib/assist/companion');
const fixture = require('./fixtures/smoke-current-result-delivery.json');
const receiptPath = path.resolve(__dirname, '../../docs/agents/checkpoints/CALCULATOR_SMOKE_2026-12-02.json');
const receipt = JSON.parse(fs.readFileSync(receiptPath,'utf8'));
const replay = async responses => {
 let calls=0;
 const r=await N.runNativeCompanion(fixture.input,fixture.history,async()=>{
  assert.ok(calls<responses.length,'no extra provider attempt');return structuredClone(responses[calls++]);
 });return {r,calls};
};
const final = (answer,extra={}) => {
 const response=structuredClone(fixture.providerResponses[1]);
 const body=JSON.parse(response.output[0].content[0].text);
 response.output[0].content[0].text=JSON.stringify({...body,answer,...extra});return response;
};
const withFinal = response => replay([fixture.providerResponses[0],response]);

test('exact smoke failure receipt/turn and visible provider outputs are preserved unchanged',()=>{
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(receiptPath)).digest('hex'),fixture.receiptSha256);
 const turn=receipt.journeys[0].turns[1];assert.deepEqual(turn.result,fixture.originalResult);assert.equal(turn.result.state,'unavailable');
 assert.equal(turn.user,fixture.input.question);
 for(let i=0;i<2;i++)assert.deepEqual(fixture.providerResponses[i].output,receipt.providerAttempts[turn.providerAttemptIndexes[i]].visibleProviderOutput);
});

test('exact failed real-provider turn delivers the current server-owned $120 result offline',async()=>{
 const {r,calls}=await replay(fixture.providerResponses);
 assert.ok(r);assert.deepEqual(r.view.answer,['On cost, Cable is about $120 a year cheaper than Fiber.']);
 assert.equal(r.view.comparison.table[0].cells.candidate.value,80);assert.equal(r.view.localContext.calculation.candidate.amount,80);
 assert.equal(r.view.removed,1);assert.equal(calls,2);assert.equal(r.usage.toolInvocations,1);
 assert.equal(r.usage.inputTokens,2103);assert.equal(r.usage.outputTokens,123);
});

for(const answer of [
 ['{{cost:0}}'],['{{cost:99}}'],['Here is the result: {{cost:0}}'],['{{cost:0}}','{{cost:0}}'],['The calculation is ready.'],
 ['It saves $999 a year.'],['Cable saves $70 a year.'],['The annual difference is 999.'],['The difference is nine hundred dollars.'],['The difference is 𝟡𝟡𝟡 a year.'],['Fiber is free.']
])test(`delivery does not depend on model numeric prose/marker: ${JSON.stringify(answer)}`,async()=>{
 const {r,calls}=await withFinal(final(answer));assert.ok(r);assert.equal(calls,2);
 assert.equal(r.view.answer.filter(p=>p.includes('$120')).length,1);
 assert.ok(r.view.answer.every(p=>!p.includes('{{')&&!p.includes('$999')&&!p.includes('$70')&&!p.includes('999')&&!p.includes('nine hundred')&&!p.includes('𝟡𝟡𝟡')&&!p.includes('Fiber is free')));
 assert.match(r.view.answer[0],/\$120/);
});

test('safe nonnumeric explanation and material caveats remain visible',async()=>{
 const {r}=await withFinal(final(['It saves $999. Reliability still matters. Check cancellation terms before switching.']));
 assert.ok(r);assert.deepEqual(r.view.answer,['On cost, Cable is about $120 a year cheaper than Fiber.','Reliability still matters. Check cancellation terms before switching.']);
});

for(const route of ['professional','harmful','not_a_question'])test(`validated ${route} route wins over a successful current calculation`,async()=>{
 const {r}=await withFinal(final(['{{cost:0}}'],{route}));assert.ok(r);assert.equal(r.view.route,route);assert.ok(r.view.refusal);
 assert.deepEqual(r.view.answer,[]);assert.equal(r.view.comparison,undefined);assert.equal(r.view.localContext.calculation,undefined);
});

for(const extra of [{route:'unknown'},{understood:null},{understood:'x'.repeat(401)},{question:[]},{unexpected:true}])test(`invalid final shape/route cannot be rescued by a calculation: ${Object.keys(extra).join()}`,async()=>{
 const {r}=await withFinal(final(['{{cost:0}}'],extra));assert.equal(r,null);
});

test('incomplete/refusal provider envelope does not expose earlier calculator output',async()=>{
 const incomplete=structuredClone(fixture.providerResponses[1]);incomplete.status='incomplete';assert.equal((await withFinal(incomplete)).r,null);
 const refusal=structuredClone(fixture.providerResponses[1]);refusal.output[0].content=[{type:'refusal',refusal:'Refused'}];assert.equal((await withFinal(refusal)).r,null);
});

test('no current tool invocation means no result delivery from historical calculation context',async()=>{
 const {r}=await replay([final(['Check reliability before switching.'])]);assert.ok(r);assert.deepEqual(r.view.answer,['Check reliability before switching.']);
 assert.equal(r.view.comparison,undefined);assert.equal(r.usage.toolInvocations,0);
 assert.equal((await replay([final(['{{cost:0}}'])])).r,null);
 assert.equal((await replay([final(['The difference is $120 a year.'])])).r,null);
});

test('stale or rejected current tool arguments never fall back to the prior $240 result',async()=>{
 const stale=structuredClone(fixture.providerResponses[0]);
 const args=JSON.parse(stale.output[0].arguments);args.candidate.evidence_id=receipt.journeys[0].turns[0].acceptedEvidenceIds[1];stale.output[0].arguments=JSON.stringify(args);
 const {r}=await replay([stale,final(['Please confirm the revised quote.'])]);assert.ok(r);assert.equal(r.view.comparison,undefined);assert.equal(r.view.localContext.calculation,undefined);
 assert.deepEqual(r.view.answer,['Please confirm the revised quote.']);
 assert.equal((await replay([stale,final(['The difference is $120 a year.'])])).r,null);
});

test('legacy companion still rejects an answer made only of unsupported money',()=>{
 const raw=JSON.parse(fixture.providerResponses[1].output[0].content[0].text);
 const reply={...raw,intent:'other',points:[],recommendation:{verdict:null,depends_on:[]},to_check:[],follow_ups:[],frame:null};
 assert.equal(C.inspectCompanion(reply,fixture.input,fixture.history),null);
});
