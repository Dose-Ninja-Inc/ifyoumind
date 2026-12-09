'use strict';
// Controlled scripted synthesis, not a real-model intelligence evaluation. No HTTP or Firebase clients are invoked.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),checkpoint=path.join(root,'docs/agents/checkpoints/research-2d');
const fixture=require(path.join(checkpoint,'QUALIFIED_EXCERPTS.json'));
const {researchConversation:run}=require(path.join(root,'functions/lib/assist/research-conversation'));
const {exactExcerpt,recurringAnnualQuantity}=require(path.join(root,'functions/lib/assist/research-citations'));
async function evaluate(){
 const now=Date.parse(fixture.evidence[0].retrievedAt),cache=new Map(),calls={retrieve:0,synthesize:0,reservations:[]},requests=[];
 const sources=fixture.evidence.map((e,i)=>({id:'saved_'+i,url:e.url,title:new URL(e.url).hostname,publisher:new URL(e.url).hostname,text:e.excerpt,retrievedAt:e.retrievedAt,publishedOn:e.publishedOn,effectiveFrom:e.effectiveFrom,effectiveUntil:e.effectiveUntil,effectiveYear:null,content:'document'}));
 const claims=fixture.evidence.map((e,i)=>{assert.equal(exactExcerpt(e.excerpt,sources[i].text),e.excerpt);if(e.quantity)assert.deepEqual(recurringAnnualQuantity(e.excerpt,e.quantity),e.quantity);return {id:'claim_'+i,sourceId:sources[i].id,excerpt:e.excerpt,subjectId:e.subjectId,taxYear:null,quantity:e.quantity,kind:e.kind,key:e.key};});
 const deps={actor:{uid:'offline-reviewer',authenticated:true,emailVerified:true,enrolled:true,founder:true},now:()=>now,
 reserve:async(...args)=>{calls.reservations.push({kind:args[4],weight:args[5],simulated:true});return true;},
 cache:{get:async(u,d,m,q)=>cache.get(JSON.stringify([u,d,m,q]))??null,put:async(u,d,m,q,_n,r)=>cache.set(JSON.stringify([u,d,m,q]),r)},
 provider:{mode:'openai',enabled:true,execution:'intercepted',retrieve:async()=>{calls.retrieve++;return {mode:'openai',sources,claims,usage:{inputTokens:0,outputTokens:0,searchCalls:0}};},
 synthesize:async r=>{
  calls.synthesize++;requests.push(r);
  const changed=r.inputs.question.startsWith('Actually');
  const replacement=r.calculation?.mode==='replace';
  return {mode:'openai',usage:{inputTokens:0,outputTokens:0,searchCalls:0},reply:{route:'answer',understood:changed?'Your travel, dining and business usage has changed.':'You already hold a membership on a personal locked rate.',
   answer:[changed?'With regular travel, dining and business purchases, I would now investigate specific incremental benefits against trips and purchases you already plan. This does not yet justify buying another membership.':replacement?'I would keep your existing membership unless concrete benefits you would actually use justify the higher recurring cost and losing your locked rate.':'I would hold off on adding another membership until distinct usable benefits justify the entire extra fee.',
    'The sources suggest travel-category overlap; they do not establish identical hotel availability, rates, eligibility or benefits. Overlap is not additional value.',
    'Published benefit claims do not establish realized savings. No verified dining or business-spending benefit in this evidence establishes incremental value or a break-even usage count.'],
   question:'Which planned booking or purchase could you compare under both memberships?',evidenceRefs:r.citations.map(c=>c.id),assumptions:['Your stated locked rate remains available while you retain your membership.'],uncertainties:['Tax, fees, cancellation and personal eligibility are not verified.','Exact benefit overlap and usable incremental savings remain unknown.','Saved source evidence may no longer reflect available offers.']}};
 }} };
 const question='I have FoundersCard Elite at a locked-in rate of $595 a year. ';
 const data=(id,q)=>({consent:'decision-assistant-v1',actionId:id,decisionId:id,question:q,context:'',pasted:''});
 async function initial(d){const p=await run(d,deps);assert.equal(p.state,'consent_required');return run({...d,research:{consent:p.consentPreview.consent,confirmedQueries:p.consentPreview.queries.map(q=>q.query)}},deps);}
 const a=data('replace',question+'Would it make sense to replace FoundersCard Elite with SELECT?'),ra=await initial(a);
 const b=data('both',question+'Would adding SELECT while keeping FoundersCard Elite be worthwhile?'),rb=await initial(b);
 const c={...b,actionId:'habits',question:'Actually I travel frequently, dine out often and make regular business purchases. Is adding SELECT now worthwhile?',history:[{question:b.question,understood:rb.answer.understood}]},rc=await run(c,deps);
 for(const r of [ra,rb,rc]){
  assert.equal(r.state,'ok',r.failure);assert.ok(r.calculation);assert.equal(r.actualProviderRequests,0);
  assert.ok(r.answerEvidenceRefs.every(id=>r.citations.some(c=>c.id===id)));
  assert.ok(r.calculation.evidenceIds.every(id=>r.citations.some(c=>c.id===id&&c.quantity?.value==='895')));
  assert.ok(r.citations.every(c=>c.verification==='source_excerpt_validated'));
  assert.match(r.calculation.statements.join(' '),/\$595/);assert.doesNotMatch(r.calculation.statements.join(' '),/\$995/);
  assert.match(r.answer.answer.join(' '),/overlap/);assert.match(r.answer.to_check.join(' '),/unknown|not verified/);
 }
 assert.equal(ra.calculation.mode,'replace');assert.match(ra.calculation.statements.join(' '),/\$300 a year more/);
 assert.equal(rb.calculation.mode,'add');assert.match(rb.calculation.statements.join(' '),/\$895 a year on top/);
 assert.equal(rc.calculation.mode,'add');assert.equal(rc.reusedEvidence,true);assert.equal(calls.retrieve,2);assert.equal(calls.synthesize,3);
 assert.match(requests[2].history[0].question,/\$595/);assert.notEqual(rc.answer.answer[0],rb.answer.answer[0]);
 assert.equal(calls.reservations.at(-1).kind,'ordinary');
 const cases=[['replace',a,ra],['both',b,rb],['changed-habits',c,rc]].map(([name,input,r])=>({name,user:input.question,history:input.history??[],answer:r.answer.answer,question:r.answer.question,uncertainties:r.answer.to_check,calculation:r.calculation,citations:r.citations,evidenceReuse:r.reusedEvidence}));
 return {source:fixture.source,evidenceAsOf:fixture.evidence[0].retrievedAt,executedAt:new Date().toISOString(),status:'PASS offline contract checks only; recommendation text is scripted',cases,arithmeticOracle:{retainedRateCents:59500,selectRateCents:89500,replacementExtraAnnualCents:30000,holdingBothAnnualCents:149000,additionAnnualCents:89500,note:'Combined total is an evaluation oracle, not new application calculator output.'},calls,networkRequests:0,paidAIRequests:0,productionAccess:false,limitations:['Scripted recommendations establish no real-model judgment or benefit valuation.','Qualified excerpt fixtures preserve source hashes but are not complete documents or new retrievals.','No verified incremental savings or numeric break-even can be inferred from marketing claims.']};
}
module.exports={evaluate};
if(require.main===module)evaluate().then(r=>{const out=path.join(checkpoint,'PERSONALIZED_OFFLINE_EVALUATION.json');fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({status:r.status,cases:r.cases.map(c=>c.name),receipt:path.relative(root,out),networkRequests:0,paidAIRequests:0}));}).catch(e=>{console.error(e);process.exitCode=1;});
