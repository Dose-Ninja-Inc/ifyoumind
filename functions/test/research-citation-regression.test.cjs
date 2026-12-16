'use strict';
// Recorded provider output + controlled document/HTTP fixtures. No source lookup, credentials or paid request.
const test=require('node:test'),assert=require('node:assert/strict');
const receipt=require('../../docs/agents/checkpoints/research-2c/LIVE_EVALUATION_1.json');
const {openAIResearchProvider:factory,RESEARCH_EXTRACTION_SCHEMA:schema}=require('../lib/assist/openai-research-provider');
const {canonicalResearchSourceUrl:canonical,approvedSourceUrl:approved}=require('../lib/assist/research-contract');
const {researchConversation:run,researchIntent,LIVE_RESEARCH_DEADLINE_MS}=require('../lib/assist/research-conversation');
const {citationExcerpt,recurringAnnualQuantity:annual}=require('../lib/assist/research-citations');
const attempt=receipt.providerAttempts[0],user=receipt.turns[0].user,now=Date.parse(attempt.startedAt);
const promo='Apply for FoundersCard All Access Elite Membership at the preferred rate of $595 (renewing at $995 annually)';
const faq='Select Membership is currently $795/year. Members are typically grandfathered in at the rate at which they join so long as their membership remains active.';
function captured(){return {model:attempt.returnedModel,status:attempt.providerStatus,error:null,incomplete_details:null,
 usage:{input_tokens:attempt.inputTokens,output_tokens:attempt.outputTokens},tool_usage:{web_search:{num_requests:attempt.billableSearchCalls}},output:structuredClone(attempt.visibleProviderOutput)};}
const reply=refs=>({route:'answer',understood:'You want incremental value beyond your current membership.',answer:['I would hold off unless the distinct benefits match plans you already intend to use.'],question:null,evidenceRefs:refs,assumptions:['Your existing personal rate is retained.'],uncertainties:['Confirm taxes, exclusions, eligibility and current offer applicability.']});
function setup(change=()=>{},{respond,clock=()=>now,readDocument}={}){
 const calls=[],documents=[];const provider=factory({enabled:true,readKey:()=> 'offline-test-only',now:()=>now,
 http:async(_url,init)=>{const body=JSON.parse(init.body);calls.push(body);let raw;
  if(body.tools.length)raw=captured();else{const text=JSON.stringify(reply(JSON.parse(body.input).citations.map(c=>c.id)));raw={model:'gpt-6-luna',status:'completed',error:null,incomplete_details:null,usage:{input_tokens:400,output_tokens:100},tool_usage:{web_search:{num_requests:0}},output:[{type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text,annotations:[]}]}]};}
  change(raw,body);return respond?respond(raw,body,init.signal):jsonResponse(raw);},
 document:async(url,_domains,signal)=>{documents.push(url);if(readDocument)return readDocument(signal);return {text:url.includes('founderscard.com')?promo:faq,publishedOn:null,effectiveFrom:null,effectiveUntil:null};}});
 const deps={provider,actor:{uid:'offline',authenticated:true,emailVerified:true,enrolled:true,founder:true},now:clock,reserve:async()=>true};
 return {calls,documents,provider,deps};
}
const jsonResponse=raw=>new Response(JSON.stringify(raw),{headers:{'content-type':'application/json'}});
const request={mode:'openai',queries:researchIntent(user,[]),maxSearchCalls:2,maxSources:4,maxClaims:8,maxBytes:100000,maxInputTokens:8000,maxOutputTokens:2000};
async function permitted(s,data={consent:'decision-assistant-v1',actionId:'first',...user}){const p=await run(data,s.deps);assert.equal(p.state,'consent_required');return {...data,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}};}
function alterClaims(raw,fn){const part=raw.output.find(o=>o.type==='message').content[0],value=JSON.parse(part.text);fn(value.claims);part.text=JSON.stringify(value);
 // For modified adversarial fixtures, keep explicit in-range annotations to isolate the changed claim.
 part.annotations=part.annotations.map(a=>({...a,start_index:0,end_index:Math.min(100,part.text.length)}));}

test('captured response normalizes tracking, preserves the actual offer code, and verifies clean source quotations',async()=>{
 const s=setup(),r=await s.provider.retrieve(request,new AbortController().signal);
 assert.equal(r.claims.length,4);assert.equal(r.sources.length,2);assert.equal(s.documents.length,2);
 assert.ok(s.documents.includes('https://founderscard.com/apply?code=FC24ELITE'));assert.ok(s.documents.includes('https://www.meetselect.com/faq'));
 assert.ok(r.claims.every(c=>!/[“”]|https?:\/\/|\]\(/.test(c.excerpt)));
 assert.deepEqual(r.claims.filter(c=>c.kind==='annual_price').map(c=>[c.key,c.quantity.value,c.quantity.period]),[['annual_price','995','year'],['annual_price','795','year']]);
 const initial=r.claims.find(c=>c.key==='promotional_terms');assert.equal(initial.quantity,null);assert.match(initial.excerpt,/preferred rate of \$595/);
 assert.ok(!r.claims.some(c=>c.quantity?.value==='595'));assert.ok(!r.claims.some(c=>c.excerpt.includes('…')));
 const accounting=s.provider.getAccounting();assert.deepEqual(accounting[0].rejectedClaims.map(c=>c.reason),['ambiguous_promotional_quantity_preserved_as_terms','abridged_quote_not_verbatim']);
 assert.deepEqual(r.usage,{inputTokens:12959,outputTokens:639,searchCalls:1});
 const {verificationMs,...documents}=accounting[0].documents;
 assert.deepEqual(documents,{attempted:2,retrieved:2,excerptMatched:2});
 assert.ok(verificationMs>=0);
});
test('known tracking keys alone are removed; offer identity and protections remain exact',()=>{
 const domains=['founderscard.com'];assert.equal(canonical('https://founderscard.com/apply?code=FC24ELITE&utm_source=openai',domains),'https://founderscard.com/apply?code=FC24ELITE');
 assert.notEqual(canonical('https://founderscard.com/apply?code=OTHER&utm_source=openai',domains),canonical('https://founderscard.com/apply?code=FC24ELITE',domains));
 assert.equal(canonical('https://founderscard.com/tos?utm_source=openai&gclid=tracking',domains),'https://founderscard.com/tos');
 for(const url of ['http://founderscard.com/apply?code=X','https://founderscard.com.evil.example/?code=X','https://user:password@founderscard.com/?code=X',
 'https://founderscard.com:444/?code=X','https://founderscard.com/?account=private&utm_source=openai','https://founderscard.com/?ref=offer&utm_source=openai',
 'https://founderscard.com/?code=A&code=B','https://founderscard.com/?code=PRIVATE%20DATA','https://founderscard.com/?code=X#fragment','https://founderscard.com\\@evil.example/']) assert.equal(canonical(url,domains),null,url);
 assert.equal(approved('https://founderscard.com/?utm_source=openai',domains),false,'tracking must pass explicit normalization');
});
test('markup stripping is citation-bound and never broad Markdown or quote rewriting',()=>{
 const domains=['meetselect.com'],url='https://meetselect.com/faq',cited=new Set([url]);
 assert.equal(citationExcerpt('“A quote” ([source](https://meetselect.com/faq?utm_source=openai))',url,domains,cited),'“A quote”');
 for(const text of ['A quote ([source](https://meetselect.com/other))','A quote ([source](https://evil.example/faq))','A [claim](https://meetselect.com/faq) in text']) assert.equal(citationExcerpt(text,url,domains,cited),null);
});
test('promotional, mixed, ungrounded and ambiguous periods cannot be recurring annual operands',()=>{
 const q={value:'595',unit:'USD',period:'year',scope:'model description'};
 for(const quote of ['First year $595; renews at $995 annually.','A preferred rate of $595 a year.','$595 once.','$595 a month, billed annually.','$995/year.']) assert.equal(annual(quote,q),null,quote);
 assert.equal(annual('renewing at $995 annually',{...q,value:'995'}).value,'995');assert.equal(annual('Select Membership is currently $795/year.',{...q,value:'795'}).value,'795');
 const priceBranch=schema.properties.claims.items.anyOf[0].properties;assert.deepEqual(priceBranch.key.enum,['annual_price']);assert.deepEqual(priceBranch.quantity.properties.period.enum,['year']);
});
test('captured regression reaches synthesis and calculates from $595, then $650, using recurring SELECT fee only',async()=>{
 const s=setup(),entries=new Map();s.deps.cache={get:async(uid,d,m,q)=>entries.get(JSON.stringify([uid,d,m,q]))??null,put:async(uid,d,m,q,_now,r)=>entries.set(JSON.stringify([uid,d,m,q]),{...r,usage:{inputTokens:0,outputTokens:0,searchCalls:0}})};
 const data={consent:'decision-assistant-v1',actionId:'first',decisionId:'same-decision',...user};
 const first=await run(await permitted(s,data),s.deps);assert.equal(first.state,'ok');assert.match(first.calculation.statements.join(' '),/\$595/);assert.match(first.calculation.statements.join(' '),/\$795 a year on top/);assert.match(first.calculation.statements.join(' '),/\$200 a year more/);
 assert.equal(first.providerAccounting.length,2);assert.equal(first.usage.inputTokens,13359);assert.equal(first.usage.outputTokens,739);assert.equal(first.usageComplete,true);
 const second=await run({...data,actionId:'corrected',question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?'},s.deps);
 assert.equal(second.state,'ok');assert.equal(second.reusedEvidence,true);assert.equal(second.usage.searchCalls,0);assert.match(second.calculation.statements.join(' '),/\$145 a year more/);
 assert.equal(s.calls.length,3);assert.equal(s.documents.length,2);assert.equal(second.providerAccounting.length,1);assert.equal(second.providerAccounting[0].documents,null);assert.equal(second.usage.inputTokens,400,'earlier response usage is not counted again');
});
for(const [name,mutate] of [
 ['no consulted URLs',raw=>{raw.output[0].action.sources=[];}],
 ['unsupported model',raw=>{raw.model='unexpected-model';}],
 ['malformed claim JSON',raw=>{raw.output.find(o=>o.type==='message').content[0].text='{';}],
])test(`rejected ${name} retains the actual captured consumption`,async()=>{
 const s=setup((raw,body)=>{if(body.tools.length)mutate(raw);});const r=await run(await permitted(s),s.deps);
 assert.equal(r.state,name==='no consulted URLs'?'not_found':'unavailable');assert.deepEqual(r.usage,{inputTokens:12959,outputTokens:639,searchCalls:1});assert.equal(r.modeledMicroUsd,11940);assert.equal(r.usageComplete,true);assert.equal(r.providerAccounting.length,1);assert.equal(s.calls.length,1);
});
test('independent quote mismatch still fails closed and retains usage; no source text is invented',async()=>{
 const s=setup();const original=s.provider;
 const provider=factory({enabled:true,readKey:()=> 'offline',now:()=>now,http:async()=>new Response(JSON.stringify(captured()),{headers:{'content-type':'application/json'}}),document:async()=>({text:'No cited offer exists in this controlled document.',publishedOn:null,effectiveFrom:null,effectiveUntil:null})});
 s.deps.provider=provider;const r=await run(await permitted(s),s.deps);assert.equal(r.state,'not_found');assert.equal(r.calculation,null);assert.equal(r.usage.inputTokens,12959);assert.deepEqual(r.citations,[]);assert.ok(r.evidenceLimitations.some(x=>/did not match/.test(x)));assert.equal(original.getAccounting().length,0);
});
test('missing billable usage stays unknown rather than becoming a zero-charge claim',async()=>{
 const s=setup(raw=>{delete raw.tool_usage;});const r=await run(await permitted(s),s.deps);
 assert.equal(r.state,'unavailable');assert.equal(r.usage.inputTokens,12959);assert.equal(r.usage.outputTokens,639);assert.equal(r.usageComplete,false);assert.equal(r.providerAccounting[0].searchCalls,null);assert.equal(r.modeledMicroUsd,null,'the total is unknown when billing metadata is missing');assert.equal(r.knownModeledMicroUsd,1940);
});

test('a different offer parameter is excluded individually, never stripped or substituted',async()=>{
 const s=setup((raw,body)=>{if(body.tools.length)alterClaims(raw,claims=>{claims[0].sourceUrl='https://founderscard.com/apply?code=OTHER';});});
 const r=await run(await permitted(s),s.deps);assert.equal(r.state,'ok');assert.ok(r.evidenceLimitations.some(x=>/consulted source/.test(x)));assert.ok(s.documents.every(x=>!x.includes('OTHER')));assert.ok(r.citations.every(c=>!c.excerpt.includes('preferred rate')));
});

test('a live-adapter turn completes after the prior ten-second cutoff with full per-phase accounting',async()=>{
 let elapsed=0;
 const s=setup(undefined,{clock:()=>now+elapsed,respond:(raw,body)=>{
   elapsed+=body.tools.length?9_000:5_000;
   return jsonResponse(raw);
 }});
 const r=await run(await permitted(s),s.deps);
 assert.equal(elapsed,14_000);
 assert.equal(r.state,'ok');
 assert.equal(r.usageComplete,true);
 assert.equal(r.modeledMicroUsd,r.knownModeledMicroUsd);
 assert.ok(r.citations.length>0);
 assert.deepEqual(r.providerAccounting.map(x=>[x.phase,x.httpStatus,x.responseReceived]),[['retrieval',200,true],['synthesis',200,true]]);
 assert.equal(s.calls.length,2);
});

test('a synthesis body that stalls at the live deadline is cancelled and billing stays partial',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let reading, cancelled=false;
 const bodyStarted=new Promise(resolve=>{reading=resolve;});
 const s=setup(undefined,{respond:(raw,body)=>{
   if(body.tools.length)return jsonResponse(raw);
   return new Response(new ReadableStream({
     start(controller){controller.enqueue(new TextEncoder().encode('{"usage":'));},
     pull(){reading();return new Promise(()=>{});},
     cancel(){cancelled=true;},
   }),{headers:{'content-type':'application/json'}});
 }});
 const result=run(await permitted(s),s.deps);
 await bodyStarted;
 t.mock.timers.tick(LIVE_RESEARCH_DEADLINE_MS-1);
 assert.equal(cancelled,false);
 t.mock.timers.tick(1);
 const r=await result;
 assert.equal(cancelled,true);
 assert.equal(r.failure,'deadline');
 assert.equal(r.reservationState,'reserved');
 assert.equal(r.usageComplete,false);
 assert.equal(r.modeledMicroUsd,null);
 assert.equal(r.knownModeledMicroUsd,11940);
 assert.deepEqual(r.usage,{inputTokens:12959,outputTokens:639,searchCalls:1});
 assert.deepEqual(r.citations,[]);
 assert.equal(s.calls.length,2);
 const synthesis=r.providerAccounting[1];
 assert.equal(synthesis.httpStatus,200);
 assert.ok(synthesis.headersMs>=0);
 assert.equal(synthesis.bodyMs,null);
 assert.equal(synthesis.responseReceived,false);
 assert.equal(synthesis.inputTokens,null);
});

test('a stalled independent document is counted as attempted and the deadline prevents synthesis',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 let started;
 const documentStarted=new Promise(resolve=>{started=resolve;});
 const s=setup(undefined,{readDocument:signal=>new Promise((_resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
   started();
 })});
 const result=run(await permitted(s),s.deps);
 await documentStarted;
 t.mock.timers.tick(LIVE_RESEARCH_DEADLINE_MS);
 const r=await result;
 assert.equal(r.failure,'deadline');
 assert.equal(r.usageComplete,true);
 assert.equal(r.modeledMicroUsd,11940);
 assert.deepEqual(r.providerAccounting[0].documents,{attempted:1,retrieved:0,excerptMatched:0,verificationMs:null});
 assert.deepEqual(r.citations,[]);
 assert.equal(s.calls.length,1);
});
