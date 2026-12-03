'use strict';
// Intercepted HTTP structures and invented source documents. Zero network/credentials/paid requests.
const test = require('node:test'), assert = require('node:assert/strict');
const {openAIResearchProvider: factory} = require('../lib/assist/openai-research-provider');
const {researchConversation, researchIntent} = require('../lib/assist/research-conversation');
const {LIVE_RESEARCH_COST: policy, researchCharge} = require('../lib/assist/research-cost');
const {publicAddress, documentText, retrievePublicDocument} = require('../lib/assist/research-source');
const {nextWeightedQuota} = require('../lib/assist/research-quota');
const now = Date.parse('2026-12-03T18:00:00Z');
const input = {question:'Is SELECT worth adding if I already have FoundersCard Elite?', context:'I have FoundersCard Elite at $595 a year. PRIVATE-DETAIL', pasted:''};
const queries = researchIntent(input, []);
const request = {mode:'openai',queries,maxSearchCalls:2,maxSources:4,maxClaims:8,maxBytes:100000,maxInputTokens:8000,maxOutputTokens:2000};
const price = 'SELECT membership annual fee USD 300.00 before taxes.';
const url = 'https://meetselect.com/qualification-fixture';
const claim = {sourceUrl:url,excerpt:price,subjectId:'select-membership',kind:'annual_price',key:'annual_price',quantity:{value:'300.00',unit:'USD',period:'year',scope:'before taxes'}};
function response(value, search = true) {
 const text=JSON.stringify(value);
 return {tool_usage:{web_search:{num_requests:search?1:0}},model:'gpt-6-luna',status:'completed',error:null,incomplete_details:null,usage:{input_tokens:300,output_tokens:200},output:[
  ...(search?[{type:'web_search_call',id:'ws_fixture',status:'completed',action:{type:'search',queries:['SELECT public terms'],sources:[{type:'url',url}]}}]:[]),
  {type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text,annotations:search?[{type:'url_citation',url,title:'Controlled HTTP fixture',start_index:0,end_index:text.length}]:[]}]}]};
}
const reply = refs => ({route:'answer',understood:'You want to understand the extra value.',answer:['I would hold off until a distinct benefit fits plans you already have.'],question:'Which distinct benefit would you use?',evidenceRefs:refs,assumptions:['Your current membership remains available.'],uncertainties:['Verify applicable venues, exclusions and renewal terms.']});
function setup(change = () => {}) {
 const calls=[],documents=[];
 const provider=factory({enabled:true,readKey:()=> 'synthetic-test-key',now:()=>now,
  http:async(endpoint,init)=>{const body=JSON.parse(init.body);calls.push({endpoint,body,headers:init.headers,signal:init.signal});
   const value=body.tools.length?response({claims:[claim]}):response(reply(JSON.parse(body.input).citations.map(c=>c.id)),false);
   change(value,body);return new Response(JSON.stringify(value),{headers:{'content-type':'application/json'}});},
  document:async(...args)=>{documents.push(args);return {text:price,publishedOn:'2026-12-01',effectiveFrom:null,effectiveUntil:null};}});
 return {provider,calls,documents};
}
const signal=()=>new AbortController().signal;
test('default disabled never reads a key or executes HTTP',async()=>{
 let touched=0;const p=factory({readKey:()=>{touched++;return 'no';},http:async()=>{touched++;throw Error();}});
 await assert.rejects(p.retrieve(request,signal()),/disabled/);assert.equal(touched,0);
});
test('real Responses search request is public-only, bounded and citation/source matched',async()=>{
 const s=setup(),r=await s.provider.retrieve(request,signal());assert.equal(r.mode,'openai');assert.equal(r.sources[0].publishedOn,'2026-12-01');
 assert.equal(r.sources[0].text,price);assert.equal(r.sources[0].effectiveFrom,null);assert.equal(r.usage.searchCalls,1);
 const call=s.calls[0];assert.equal(call.endpoint,'https://api.openai.com/v1/responses');assert.equal(call.body.model,'gpt-6-luna');
 assert.equal(call.body.max_tool_calls,1);assert.equal(call.body.max_output_tokens,2000);assert.equal(call.body.store,false);
 assert.equal(call.body.tools[0].return_token_budget,'default');assert.deepEqual(call.body.tools[0].filters.allowed_domains,['founderscard.com','meetselect.com']);
 assert.doesNotMatch(JSON.stringify(call.body),/PRIVATE|595|locked|uid|decisionId/);assert.equal(s.calls.length,1);assert.equal(s.documents.length,1);
});
test('adapter and existing orchestrator deliver current evidence plus personal arithmetic',async()=>{
 const s=setup(),reserves=[],deps={provider:s.provider,actor:{uid:'fixture',authenticated:true,emailVerified:true,enrolled:true,founder:true},now:()=>now,
 reserve:async(...args)=>{reserves.push(args);return true;}};
 const data={consent:'decision-assistant-v1',actionId:'one',...input};
 const p=await researchConversation(data,deps);assert.equal(p.consentPreview.reservationMicroUsd,250000);
 const r=await researchConversation({...data,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}},deps);
 assert.equal(r.state,'ok');assert.equal(r.simulation,false);assert.equal(r.actualProviderRequests,0,'interception is not a real provider request');
 assert.equal(r.citations[0].verification,'source_excerpt_validated');assert.deepEqual(r.verifiedLiveFacts,[]);
 assert.match(r.calculation.statements.join(' '),/\$595/);assert.match(r.calculation.statements.join(' '),/\$300 a year on top/);
 assert.equal(reserves[0][5],250000);assert.equal(s.calls.length,2);assert.deepEqual(s.calls[1].body.tools,[]);
 assert.doesNotMatch(JSON.stringify(s.calls[0].body),/PRIVATE/);assert.match(s.calls[1].body.input,/PRIVATE/);
 assert.equal(s.calls[1].body.store,false);assert.equal(s.calls[1].body.max_output_tokens,3000);
});
for(const [label,mutate] of [
 ['excess search calls',r=>{r.output.unshift(r.output[0]);}],
 ['incomplete tool',r=>{r.output[0].status='in_progress';}],
 ['unknown billable tool usage',r=>{delete r.tool_usage;}],
 ['excess billable searches',r=>{r.tool_usage.web_search.num_requests=2;}],
 ['unknown usage',r=>{delete r.usage;}],
 ['token overflow',r=>{r.usage.input_tokens=2000000;}],
 ['incomplete response',r=>{r.status='incomplete';}],
 ['model escalation',r=>{r.model='gpt-6.2-astra';}],
 ]) test(`rejects ${label} with one attempt`,async()=>{const s=setup(mutate);await assert.rejects(s.provider.retrieve(request,signal()));assert.equal(s.calls.length,1);});
test('independent excerpts reject fabrication; inaccessible documents remain unavailable',async()=>{
 const s=setup();s.provider=factory({enabled:true,readKey:()=> 'fixture',http:async()=>new Response(JSON.stringify(response({claims:[{...claim,excerpt:'A fabricated quote'}]})),{headers:{'content-type':'application/json'}}),
 document:async()=>({text:price,publishedOn:null,effectiveFrom:null,effectiveUntil:null})});
 const rejected=await s.provider.retrieve(request,signal());assert.deepEqual(rejected.claims,[]);assert.ok(rejected.limitations.some(x=>/did not match/.test(x)));
 const unavailable=factory({enabled:true,readKey:()=> 'fixture',http:async()=>new Response(JSON.stringify(response({claims:[claim]})),{headers:{'content-type':'application/json'}}),document:async()=>{throw Error('paywall');}});
 const r=await unavailable.retrieve(request,signal());assert.deepEqual(r.claims,[]);assert.deepEqual(r.sources,[]);
});
test('public query cannot be replaced with private text before dispatch',async()=>{
 const s=setup();await assert.rejects(s.provider.retrieve({...request,queries:[{...queries[0],query:'PRIVATE'}]},signal()));assert.equal(s.calls.length,0);
});
test('failed/ambiguous HTTP attempts are never retried; cancellation propagates',async()=>{
 let calls=0;const abort=new AbortController();
 const p=factory({enabled:true,readKey:()=> 'fixture',http:async(_url,init)=>{calls++;assert.equal(init.signal,abort.signal);throw Error('socket lost');}});
 await assert.rejects(p.retrieve(request,abort.signal));assert.equal(calls,1);
 abort.abort();await assert.rejects(p.retrieve(request,abort.signal));assert.equal(calls,1);
});
test('conservative cost reserve preserves one shared cap and ordinary reservation minimum',()=>{
 assert.equal(researchCharge(policy.inputWindow*2+8000,5000,1),244000);assert.ok(policy.maximumMicroUsd<policy.reservationMicroUsd);
 const date=new Date(now),state={day:'2026-12-03',month:'2026-12',dayCount:0,monthCount:1,reservedMicroUsd:750000,quotaVersion:2};
 const n=nextWeightedQuota(state,date,true,'research',250000);assert.equal(n.global.reservedMicroUsd,1000000);
 assert.equal(nextWeightedQuota({...state,reservedMicroUsd:750001},date,true,'research',250000),null);
 assert.equal(nextWeightedQuota(state,date,true,'ordinary',1),null);assert.equal(nextWeightedQuota(state,date,true,'research',24999),null);
});
test('source transport blocks private IPs/URLs; parser strips executable markup and does not invent dates',async()=>{
 for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','172.16.0.1','100.64.0.1','::1','::ffff:127.0.0.1']) assert.equal(publicAddress(ip),false);
 assert.equal(publicAddress('8.8.8.8'),true);
 await assert.rejects(retrievePublicDocument('http://127.0.0.1/', ['meetselect.com'],signal()));
 const d=documentText('<script>evil()</script><p>Annual fee USD 300.00 before taxes.</p>');assert.doesNotMatch(d.text,/evil/);assert.equal(d.publishedOn,null);assert.equal(d.effectiveFrom,null);
});

test('live-contract correction uses cached evidence and only a tool-free synthesis; ownership withdrawal blocks stale math',async()=>{
 const s=setup(),entries=new Map(),reserves=[];
 const key=(u,d,m,q)=>JSON.stringify([u,d,m,q]);
 const cache={get:async(u,d,m,q)=>entries.get(key(u,d,m,q))??null,put:async(u,d,m,q,_now,r)=>entries.set(key(u,d,m,q),{...r,usage:{inputTokens:0,outputTokens:0,searchCalls:0}})};
 const deps={provider:s.provider,actor:{uid:'fixture',authenticated:true,emailVerified:true,enrolled:true,founder:true},now:()=>now,cache,reserve:async(...args)=>{reserves.push(args);return true;}};
 const data={consent:'decision-assistant-v1',actionId:'first',decisionId:'decision',...input};
 const p=await researchConversation(data,deps);const granted={...data,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}};
 const initial=await researchConversation(granted,deps);assert.equal(initial.state,'ok');
 const corrected=await researchConversation({...data,actionId:'correction',question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?'},deps);
 assert.equal(corrected.state,'ok');assert.equal(corrected.reusedEvidence,true);assert.equal(corrected.usage.searchCalls,0);assert.equal(s.calls.length,3);
 assert.deepEqual(s.calls.at(-1).body.tools,[]);assert.equal(s.documents.length,1);assert.equal(reserves.at(-1)[5],2500);assert.match(corrected.calculation.statements.join(' '),/\$350/);
 const withdrawn=await researchConversation({...data,actionId:'ownership-change',question:'I no longer have FoundersCard Elite. Is SELECT worth adding?'},deps);
 assert.equal(withdrawn.state,'ok');assert.equal(withdrawn.calculation,null);assert.equal(withdrawn.reusedEvidence,true);assert.equal(s.documents.length,1);
});

test('annotations are supplementary: absent, forged or malformed metadata never bypasses independent verification',async()=>{
 for(const mutate of [r=>{r.output.at(-1).content[0].annotations=[];},r=>{delete r.output.at(-1).content[0].annotations;},r=>{r.output.at(-1).content[0].annotations[0].url='https://evil.example/';},r=>{r.output.at(-1).content[0].annotations[0].end_index=999999;}]){
  const s=setup(mutate),r=await s.provider.retrieve(request,signal());assert.equal(r.claims.length,1);assert.equal(r.sources[0].url,url);assert.equal(s.documents.length,1);
 }
 const s=setup(r=>{r.output[0].action.sources=[];}),r=await s.provider.retrieve(request,signal());assert.deepEqual(r.claims,[]);assert.equal(s.documents.length,0);assert.ok(r.limitations.some(x=>/consulted source/.test(x)));
});
