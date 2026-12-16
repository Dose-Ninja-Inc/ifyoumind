import {test} from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {founderResearchPilot,ORIGINAL_HOTEL_PILOT,SECOND_HOTEL_PILOT,reservePilotQuota} from './founder-research-pilot.mjs';
const require=createRequire(import.meta.url);
const C=require('../../functions/lib/assist/research-conversation');
const {cleanHistory}=require('../../functions/lib/assist/companion');
const {openAIResearchProvider}=require('../../functions/lib/assist/openai-research-provider');

const select='https://www.meetselect.com/faq', elite='https://founderscard.com/';
const price='Select Membership is currently $895/year.';
const eliteBenefit='FoundersCard Elite offers member hotel benefits.';
const selectBenefit='SELECT membership offers member hotel benefits.';
const priceClaim=(excerpt,amount)=>({sourceUrl:select,excerpt,subjectId:'select-membership',kind:'annual_price',key:'annual_price',quantity:{value:amount,unit:'USD',period:'year',scope:excerpt}});
const initial={consent:'decision-assistant-v1',actionId:'initial',decisionId:'hotel-plan',
  question:'Should I add SELECT or replace FoundersCard Elite for hotel benefits?',
  context:'I have FoundersCard Elite at a locked-in rate of $595 a year. My itinerary is PRIVATE-HOTEL-DETAIL.',pasted:''};

function setup({conflicting=false,allowPaid=true,denyKind,scope=SECOND_HOTEL_PILOT,spent=new Set(),saved=new Map()}={}){
  const calls=[],docs=[],reservations=[],cacheReads=[];
  const now=()=>Date.parse('2026-12-15T19:00:00Z');
  const catalog=[priceClaim(price,'895'),
    {sourceUrl:elite,excerpt:eliteBenefit,subjectId:'founderscard-elite',kind:'benefit',key:'hotel',quantity:null},
    {sourceUrl:select,excerpt:selectBenefit,subjectId:'select-membership',kind:'benefit',key:'hotel',quantity:null}];
  if(conflicting)catalog.push(priceClaim('Select Membership is currently $795/year.','795'));
  const provider=openAIResearchProvider({enabled:true,readKey:()=> 'offline-intercepted',now,
    document:async url=>{
      docs.push(url);
      return {text:url===elite?eliteBenefit:[price,selectBenefit,conflicting?'Select Membership is currently $795/year.':''].join(' '),publishedOn:null,effectiveFrom:null,effectiveUntil:null};
    },
    http:async(_url,options)=>{
      const body=JSON.parse(options.body);calls.push(body);pilot.admitProvider(body);
      const search=body.tools.length>0, input=JSON.parse(body.input);
      const value=search?{claims:catalog}:{route:'answer',understood:'You want more value from hotel stays.',
        answer:['I would keep your current membership while comparing bookings you already plan to make. Both describe hotel benefits, but that does not prove identical booking terms or extra savings.'],
        question:null,evidenceRefs:input.citations.map(c=>c.id),assumptions:[],uncertainties:['Rates, hotel eligibility and lost grandfathered pricing remain uncertain.']};
      const message={type:'message',role:'assistant',status:'completed',content:[{type:'output_text',text:JSON.stringify(value),annotations:[]}]};
      const output=search?[{type:'web_search_call',status:'completed',action:{type:'search',sources:[{url:select},{url:elite}]}},message]:[message];
      return new Response(JSON.stringify({model:'gpt-6-luna',status:'completed',error:null,incomplete_details:null,
        usage:{input_tokens:400,output_tokens:100},tool_usage:{web_search:{num_requests:search?1:0}},output}),{headers:{'content-type':'application/json'}});
    },
  });
  const cacheKey=(uid,id,mode,queries)=>JSON.stringify([uid,id,mode,queries]);
  const persist=async(uid,id,kind,founder,date,weight)=>{
    reservations.push([uid,id,kind,founder,date,weight]);
    if(kind===denyKind || spent.has(id))return false;
    spent.add(id);
    return true;
  };
  const pilot=founderResearchPilot({scope,allowPaid,actor:{uid:'offline',authenticated:true,emailVerified:true,enrolled:true,founder:true},
    plan:(d,h)=>C.researchIntent(d,cleanHistory(h)),run:C.researchConversation,provider,clock:now,
    cache:{get:async(u,id,m,q)=>{
      cacheReads.push(id);
      return saved.get(cacheKey(u,id,m,q))??null;
    },
      put:async(u,id,m,q,_now,value)=>saved.set(cacheKey(u,id,m,q),{...value,usage:{inputTokens:0,outputTokens:0,searchCalls:0}})},
    reserve:(...args)=>reservePilotQuota(persist,...args),
  });
  return {pilot,calls,docs,reservations,cacheReads};
}

async function authorize(s,data=initial){
  const preview=await s.pilot.respond(data);
  assert.equal(preview.state,'consent_required',JSON.stringify(preview));
  assert.equal(s.calls.length,0);
  return {...data,research:{consent:preview.consentPreview.consent,confirmedQueries:preview.consentPreview.queries.map(q=>q.query)}};
}

test('preview is unpaid, private query is excluded, and decline or altered queries never reserve',async()=>{
  const s=setup(), approved=await authorize(s);
  assert.match(approved.research.confirmedQueries.join(' '),/hotel booking/);
  assert.doesNotMatch(approved.research.confirmedQueries.join(' '),/595|PRIVATE/);
  assert.equal((await s.pilot.respond({...approved,research:{...approved.research,consent:'declined'}})).state,'declined');
  assert.equal((await s.pilot.respond({...approved,research:{...approved.research,confirmedQueries:['PRIVATE-HOTEL-DETAIL']}})).state,'invalid');
  assert.deepEqual([s.calls.length,s.docs.length,s.reservations.length],[0,0,0]);
  const disabled=setup({allowPaid:false});
  assert.equal((await disabled.pilot.respond(await authorize(disabled))).state,'limit');
  assert.deepEqual([disabled.calls.length,disabled.reservations.length],[0,0]);
});

test('pilot identifier v2 isolates consent and evidence and preserves comparison and correction',async()=>{
  const originalResearch=ORIGINAL_HOTEL_PILOT+'-research';
  const spent=new Set([originalResearch]);
  const s=setup({spent}), first=await s.pilot.respond(await authorize(s));
  const scopedDecision=createHash('sha256').update(SECOND_HOTEL_PILOT+'\n'+initial.decisionId).digest('hex');
  assert.ok(s.cacheReads.length>0 && s.cacheReads.every(id=>id===scopedDecision));
  assert.equal(first.state,'ok',JSON.stringify(first));
  assert.equal(first.calculation,null);
  assert.match(first.answer.question,/keep both/);
  assert.equal(first.citations.length,3);
  assert.doesNotMatch(JSON.stringify(s.calls[0]),/595|PRIVATE/);
  const later=await s.pilot.respond({...initial,actionId:'correction',
    question:"I'd keep both. For the same stays and terms, my non-overlapping hotel savings would be $900 a year.",
    history:[{question:initial.question,understood:first.answer.understood,asked:first.answer.question,replying:true}]});
  assert.equal(later.state,'ok',JSON.stringify(later));
  assert.equal(later.reusedEvidence,true);
  assert.equal(later.usage.searchCalls,0);
  assert.equal(later.calculation?.mode,'add');
  assert.match(later.calculation.statements.join(' '),/\$595.*\$895.*exceed.*\$5/);
  assert.deepEqual(s.calls.map(c=>!!c.tools.length),[true,false,false]);
  const date=new Date('2026-12-15T19:00:00Z');
  assert.deepEqual(s.reservations,[
    ['offline','consumer-reset-hotel-pilot-v2-research','research',true,date,250_000],
    ['offline','consumer-reset-hotel-pilot-v2-ordinary','ordinary',true,date,2_500],
  ]);
  assert.equal((await s.pilot.respond({...initial,actionId:'more'})).state,'limit');
  assert.deepEqual([...spent],[originalResearch,SECOND_HOTEL_PILOT+'-research',SECOND_HOTEL_PILOT+'-ordinary']);

  const restarted=setup({spent});
  const replay=await restarted.pilot.respond(await authorize(restarted,{...initial,actionId:'different',decisionId:'different'}));
  assert.equal(replay.failure,'reservation_denied_or_replayed');
  assert.deepEqual([restarted.calls.length,restarted.docs.length,restarted.reservations.length],[0,0,1]);
  assert.equal(spent.size,3);
});

test('pilot identifier v1 and arbitrary scopes are denied before any reservation or call',()=>{
  const spent=new Set([ORIGINAL_HOTEL_PILOT+'-research']);
  assert.throws(()=>setup({scope:ORIGINAL_HOTEL_PILOT,spent}),{message:'original_hotel_pilot_closed'});
  assert.throws(()=>setup({scope:'consumer-reset-hotel-pilot-v3',spent}),{message:'explicit_second_hotel_pilot_required'});
  assert.deepEqual([...spent],[ORIGINAL_HOTEL_PILOT+'-research']);
});
test('persistent reservation denial stops the pilot before retrieval or provider calls',async()=>{
  const s=setup({denyKind:'research'}), approved=await authorize(s);
  const result=await s.pilot.respond(approved);
  assert.equal(result.state,'limit');
  assert.equal(result.failure,'reservation_denied_or_replayed');
  assert.equal(result.reservationState,'denied');
  assert.equal((await s.pilot.respond(approved)).failure,'pilot_stopped');
  assert.deepEqual([s.calls.length,s.docs.length,s.reservations.length],[0,0,1]);
});

test('replacement preserves the $595 basis and warns of losing a locked rate',async()=>{
  const s=setup(), data={...initial,question:'Should I replace FoundersCard Elite with SELECT for hotel benefits?'};
  const result=await s.pilot.respond(await authorize(s,data));
  assert.equal(result.state,'ok');
  assert.equal(result.calculation?.mode,'replace');
  assert.match(result.calculation.statements.join(' '),/\$595.*\$300.*forfeit.*unverified/);
  assert.doesNotMatch(result.calculation.statements.join(' '),/extra hotel savings would/);
});
test('conflicting public prices stay out of arithmetic',async()=>{
  const s=setup({conflicting:true}), data={...initial,question:'Should I add SELECT while keeping FoundersCard Elite?'};
  const result=await s.pilot.respond(await authorize(s,data));
  assert.equal(result.state,'ok');
  assert.equal(result.calculation,null);
  assert.equal(result.findings.find(x=>x.subjectId==='select-membership'&&x.key==='annual_price').status,'conflicting');
  assert.match(result.answer.to_check.join(' '),/annual_price conflicting/);
});
