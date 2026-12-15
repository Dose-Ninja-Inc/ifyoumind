// Existing Angular experience; intercepted callable bodies only. No research provider or cloud requests.
import { test, expect, expectAccessible, expectNoHorizontalScroll, signInThroughUi } from '../support/test.mjs';
import { createFixture, cleanupFixture } from '../support/fixtures.mjs';
const question='Is SELECT worth adding if I already have FoundersCard Elite?';
const view=(answer=['I would hold off until a distinct benefit fits your plans.'])=>({route:'answer',intent:'investigate',understood:'You want extra value beyond what you have.',answer,points:[],recommendation:{verdict:null,depends_on:[]},to_check:[],question:null,follow_ups:[],removed:0});
const query='SELECT membership US official annual membership fee hotel booking benefits terms';
const citation={id:'research_fixture',subjectId:'select-membership',url:'https://meetselect.com/qualification-fixture',title:'Controlled source fixture',excerpt:'SIMULATED SELECT membership annual fee USD 300.00 before taxes.',retrievedAt:'2026-12-03T18:00:00Z',verification:'fixture_validated_not_live'};
async function setup(page,info,enabled=true){
 const f=await createFixture('T90-assist-founder',{runId:'research-'+info.project.name+'-'+Date.now()});
 const calls=[];
 try {
 await page.route('**/assistPreviewExamples',route=>route.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,x-firebase-appcheck','access-control-allow-methods':'POST,OPTIONS'},json:{result:{examples:[{id:'research',question,context:'I have FoundersCard Elite at $595 a year. PRIVATE-CONTEXT',pasted:''}],researchPreview:enabled}}}));
 await page.route('**/assistDecision',route=>route.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,x-firebase-appcheck','access-control-allow-methods':'POST,OPTIONS'},json:{result:{state:'ok',answer:view(),preview:'simulated'}}}));
 await page.route('**/assistResearchPreview',async route=>{
  if(route.request().method()==='OPTIONS') return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,x-firebase-appcheck','access-control-allow-methods':'POST,OPTIONS'}});
  const data=route.request().postDataJSON().data;calls.push(data);
  if(calls.length===1 || !data.research && !calls.some(c=>c.research))return route.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,x-firebase-appcheck','access-control-allow-methods':'POST,OPTIONS'},json:{result:{state:'consent_required',simulation:true,notice:'Simulation only',citations:[],reusedEvidence:false,consentPreview:{consent:'decision-research-v1',queries:[{subjectId:'select-membership',query}],reservationMicroUsd:25000}}}});
  const corrected=/Actually/.test(data.question);
  return route.fulfill({headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,x-firebase-appcheck','access-control-allow-methods':'POST,OPTIONS'},json:{result:{state:'ok',simulation:true,notice:'Controlled research simulation. No live source verified.',reusedEvidence:corrected,
   answer:view([corrected?'Your stated rate is $650 a year; fixture replacement difference is $350.':'Your stated rate is $595 a year; fixture SELECT adds $300 a year.']),
   citations:[citation,{...citation,id:'attack',url:'javascript:alert(1)',title:'UNSAFE-LINK'}]}}});
 });
 await signInThroughUi(page,f,'/login?returnUrl='+encodeURIComponent('/assist'));
 // Existing native-preview QA convention: SDK emulator ribbon is not product UI. Keep actual consent untouched.
 await page.addStyleTag({content:'.firebase-emulator-warning{display:none}'});
 const reject=page.getByRole('button',{name:'Reject analytics'});await expect(reject).toBeVisible();await reject.click();
 await page.getByRole('button',{name:question,exact:true}).click();await page.getByLabel(/Send my questions|Use my question in/).check();await page.getByRole('button',{name:'Ask',exact:true}).click();
 await expect(page.getByRole('article')).toHaveCount(1);
 return {f,calls};
 } catch(error) { await cleanupFixture(f); throw error; }
}
test('research permission can be declined, then granted; corrections reuse and clear preserves isolation',async({page},info)=>{
 if(info.project.name==='mobile')await page.setViewportSize({width:320,height:844});
 const {f,calls}=await setup(page,info);
 try{
  await page.getByRole('button',{name:'Check public details'}).click();
  await expect(page.getByRole('heading',{name:'May I check these public details?'})).toBeFocused();
  const permission=page.getByRole('region',{name:'May I check these public details?'});
  await expect(permission).toContainText(query);await expect(permission).toContainText('$0.025');await expect(permission).not.toContainText('PRIVATE-CONTEXT');
  expect(calls).toHaveLength(1);expect(calls[0].research).toBeUndefined();
  await expectAccessible(page);await expectNoHorizontalScroll(page);
  await page.screenshot({path:'/private/tmp/ifyoumind-research-2c-'+info.project.name+'-consent.png',fullPage:true});
  await page.getByRole('button',{name:'No thanks'}).click();await expect(page.getByRole('article')).toHaveCount(1);expect(calls).toHaveLength(1);
  await expect(page.getByRole('button',{name:'Check public details'})).toBeFocused();
  await page.getByRole('button',{name:'Check public details'}).click();await page.getByRole('button',{name:'Allow public research'}).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  expect(calls.at(-1).research).toEqual({consent:'decision-research-v1',confirmedQueries:[query]});expect(calls.at(-1).actionId).toBe(calls.at(-2).actionId);
  await expect(page.getByRole('article').last()).toContainText('$595');await page.getByText('Sources and limits',{exact:true}).click();await expect(page.getByRole('link',{name:'Controlled source fixture'})).toHaveAttribute('href',citation.url);
  await expect(page.getByRole('link',{name:'UNSAFE-LINK'})).toHaveCount(0);
  await page.getByLabel('Ask a follow-up or correct me').fill('Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?');await page.getByRole('button',{name:'Ask',exact:true}).click();
  await expect(page.getByRole('article')).toHaveCount(3);await expect(page.getByRole('article').last()).toContainText('$350');await expect(page.getByRole('article').last()).toContainText('no new search');
  expect(calls.at(-1).decisionId).toBe(calls.at(-2).decisionId);expect(calls.at(-1).actionId).not.toBe(calls.at(-2).actionId);expect(calls.at(-1).research).toBeUndefined();
  await expectAccessible(page);await expectNoHorizontalScroll(page);
  await page.getByRole('button',{name:'Start a new question'}).click();await expect(page.getByRole('article')).toHaveCount(0);await expect(page.getByRole('heading',{name:'May I check these public details?'})).toHaveCount(0);
 }finally{await cleanupFixture(f);}
});
test('research consent controls stay hidden when capability is disabled',async({page},info)=>{
 const {f,calls}=await setup(page,info,false);try{await expect(page.getByRole('button',{name:'Check public details'})).toHaveCount(0);expect(calls).toHaveLength(0);}finally{await cleanupFixture(f);}
});
