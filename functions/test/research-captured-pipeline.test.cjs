'use strict';
// Both genuine provider captures, independently controlled HTTP document fixtures and scripted synthesis.
// These fixture documents do NOT establish current real-world offers; no network or quota writes occur.
const test=require('node:test'),assert=require('node:assert/strict');
const receipts=[1,2].map(n=>require(`../../docs/agents/checkpoints/research-2c/LIVE_EVALUATION_${n}.json`));
const {openAIResearchProvider:factory}=require('../lib/assist/openai-research-provider');
const {researchConversation:run}=require('../lib/assist/research-conversation');
const {researchSourceIdentity:identity}=require('../lib/assist/research-contract');
const docs={
 'https://founderscard.com/apply?code=FC24ELITE':'Apply for FoundersCard All Access Elite Membership at the preferred rate of $595 (renewing at $995 annually), and a receive a complimentary All Access Elite companion Membership.',
 'https://meetselect.com/faq':'Select Membership is currently $795/year. Members are typically grandfathered in at the rate at which they join so long as their membership remains active.',
 'https://founderscard.com/':'Access elite status, corporate-negotiated rates and preferred privileges that give you an advantage wherever business takes you.',
 'https://meetselect.com/faq/63':"Select's one-of-kind, world-leading hotel program provides members with unpublished rates up to 60% off, VIP status, complimentary credits, complimentary breakfast, upgrades, and other amenities at over a million properties worldwide, including Four Seasons, Rosewood, Hyatt, Marriott, Hilton, Ritz Carlton, and many others. Members receive priority access, 15 - 40% off the full bill, complimentary cocktails or small plates for their party at hundreds of the country’s premier restaurants.",
};
function setup(receipt,{mutate=()=>{},document=url=>docs[identity(url,['founderscard.com','meetselect.com'])]}={}){
 const a=receipt.providerAttempts[0],time=Date.parse(a.startedAt),calls=[],fetches=[],cacheData=new Map(),reservations=[];
 const provider=factory({enabled:true,readKey:()=> 'intercepted-only',now:()=>time,http:async(_url,init)=>{
  const body=JSON.parse(init.body);calls.push(body);let raw;
  if(body.tools.length){raw={model:a.returnedModel,status:a.providerStatus,error:null,incomplete_details:null,usage:{input_tokens:a.inputTokens,output_tokens:a.outputTokens},tool_usage:{web_search:{num_requests:a.billableSearchCalls}},output:structuredClone(a.visibleProviderOutput)};mutate(raw);}
  else {const supplied=JSON.parse(body.input);raw={model:'gpt-6-luna',status:'completed',error:null,incomplete_details:null,usage:{input_tokens:500,output_tokens:100},tool_usage:{web_search:{num_requests:0}},output:[{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:JSON.stringify({route:'answer',understood:'You want incremental value beyond the membership you already hold.',answer:['I would hold off unless a distinct benefit fits plans you already intend to use.'],question:null,evidenceRefs:supplied.citations.map(c=>c.id),assumptions:['Your personal locked-in rate remains available.'],uncertainties:['Actual overlap, exclusions and offer eligibility remain uncertain.']}),annotations:[]}]}]};}
  return new Response(JSON.stringify(raw),{headers:{'content-type':'application/json'}});
 },document:async url=>{fetches.push(url);const text=await document(url);if(text===undefined)throw Error('inaccessible fixture');return {text,publishedOn:null,effectiveFrom:null,effectiveUntil:null};}});
 const key=(u,d,m,q)=>JSON.stringify([u,d,m,q]);const deps={provider,actor:{uid:'offline',authenticated:true,emailVerified:true,enrolled:true,founder:true},now:()=>time,
 reserve:async(...args)=>{reservations.push(args);return true;},cache:{get:async(u,d,m,q)=>cacheData.get(key(u,d,m,q))??null,put:async(u,d,m,q,_now,r)=>cacheData.set(key(u,d,m,q),{...r,usage:{inputTokens:0,outputTokens:0,searchCalls:0}})}};
 const data={consent:'decision-assistant-v1',actionId:'initial',decisionId:'same-decision',...receipt.turns[0].user};
 return {provider,deps,data,calls,fetches,reservations};
}
async function first(s){const p=await run(s.data,s.deps);assert.equal(p.state,'consent_required');return run({...s.data,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}},s.deps);}
function editClaims(raw,edit){const p=raw.output.find(o=>o.type==='message').content[0],v=JSON.parse(p.text);edit(v.claims);p.text=JSON.stringify(v);}
for(const [index,receipt] of receipts.entries()){
 test(`capture ${index+1}: full verified pipeline, personal arithmetic and correction reuse`,async()=>{
  const s=setup(receipt),r=await first(s);assert.equal(r.state,'ok',JSON.stringify({failure:r.failure,limits:r.evidenceLimitations,accounting:r.providerAccounting}));
  assert.match(r.calculation.statements.join(' '),/\$795 a year on top/);assert.match(r.calculation.statements.join(' '),/\$200 a year more/);assert.match(r.calculation.statements.join(' '),/\$595/);
  assert.ok(r.citations.every(c=>c.verification==='source_excerpt_validated'&&s.fetches.includes(c.url)));assert.ok(s.fetches.includes('https://www.meetselect.com/faq'));
  assert.equal(r.usage.inputTokens,receipt.providerAttempts[0].inputTokens+500);assert.equal(r.usage.searchCalls,1);
  const n=s.fetches.length,corrected=await run({...s.data,actionId:'correction',question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?',history:[{question:s.data.question,understood:r.answer.understood}]},s.deps);
  assert.equal(corrected.state,'ok');assert.equal(corrected.reusedEvidence,true);assert.equal(corrected.usage.searchCalls,0);assert.match(corrected.calculation.statements.join(' '),/\$145 a year more/);assert.equal(s.fetches.length,n);assert.equal(s.calls.length,3);assert.deepEqual(s.calls[2].tools,[]);
  assert.equal(s.reservations.at(-1)[4],'ordinary');assert.equal(s.reservations.at(-1)[5],2500);
  assert.deepEqual(corrected.evidenceLimitations,r.evidenceLimitations,'partial-evidence caveats survive cache reuse');
 });
 test(`capture ${index+1}: inaccessible documents permit partial evidence with server-owned uncertainty`,async()=>{
  const s=setup(receipt,{document:url=>url.includes('founderscard.com')?undefined:docs[identity(url,['meetselect.com'])]}),r=await first(s);
  assert.equal(r.state,'ok');assert.ok(r.citations.every(c=>c.subjectId==='select-membership'));assert.ok(r.answer.to_check.some(x=>/inaccessible/.test(x)));assert.ok(r.evidenceLimitations.length);assert.match(r.calculation.statements.join(' '),/\$595/);
 });
 test(`capture ${index+1}: mismatched price excerpts are individually excluded and cannot drive math`,async()=>{
  const s=setup(receipt,{document:url=>identity(url,['meetselect.com'])==='https://meetselect.com/faq'?'Members are typically grandfathered in at the rate at which they join so long as their membership remains active.':docs[identity(url,['founderscard.com','meetselect.com'])]}),r=await first(s);
  assert.equal(r.state,'ok');assert.equal(r.calculation,null);assert.ok(!r.citations.some(c=>c.quantity?.value==='795'));assert.ok(r.findings.some(f=>f.subjectId==='select-membership'&&f.kind==='annual_price'&&f.status==='unavailable'));assert.ok(r.answer.to_check.some(x=>/did not match/.test(x)));
 });
 test(`capture ${index+1}: insufficient evidence never synthesizes or fabricates citations`,async()=>{
  const s=setup(receipt,{document:()=>undefined}),r=await first(s);assert.equal(r.state,'not_found');assert.deepEqual(r.citations,[]);assert.equal(r.calculation,null);assert.equal(s.calls.length,1);assert.ok(r.evidenceLimitations.some(x=>/inaccessible/.test(x)));assert.equal(r.usage.inputTokens,receipt.providerAttempts[0].inputTokens);assert.equal(r.usageComplete,true);
  const next=await run({...s.data,actionId:'correction',question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?'},s.deps);assert.equal(next.state,'consent_required');assert.equal(s.calls.length,1);
 });
}
test('reviewed aliases preserve path/offer identity and never authorize other hosts',()=>{
 const d=['meetselect.com','founderscard.com'];assert.equal(identity('https://meetselect.com/faq',d),identity('https://www.meetselect.com/faq',d));
 assert.equal(identity('https://www.founderscard.com/apply?code=A',d),identity('https://founderscard.com/apply?code=A&utm_source=openai',d));
 assert.notEqual(identity('https://founderscard.com/apply?code=A',d),identity('https://www.founderscard.com/apply?code=B',d));assert.notEqual(identity('https://m.meetselect.com/faq',d),identity('https://meetselect.com/faq',d));
 assert.notEqual(identity('https://www.apple.com/specs',['apple.com']),identity('https://apple.com/specs',['apple.com']),'no unreviewed automatic alias');
 assert.equal(identity('https://meetselect.com.evil.example/faq',d),null);
});
test('unconsulted candidate URL is rejected individually even if provider annotations endorse it',async()=>{
 const s=setup(receipts[1],{mutate:raw=>{editClaims(raw,claims=>{claims[0].sourceUrl='https://founderscard.com/apply?code=NOT_CONSULTED';});raw.output.find(o=>o.type==='message').content[0].annotations=[{type:'url_citation',url:'https://founderscard.com/apply?code=NOT_CONSULTED',title:'Unconsulted candidate',start_index:0,end_index:100}];}}),r=await first(s);
 assert.equal(r.state,'ok');assert.ok(s.fetches.every(x=>!x.includes('NOT_CONSULTED')));assert.ok(r.citations.every(c=>!c.excerpt.includes('companion Membership')));assert.ok(r.answer.to_check.some(x=>/consulted source/.test(x)));
});
