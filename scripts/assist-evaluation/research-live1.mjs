// Single authorized evaluation of frozen 2C source. No product changes, provider retries or activation.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const ROOT=process.cwd(),SOURCE='c3bdc08b03e5b616e1347df9e975a03342c78f48',PROJECT='ifyoumind-473fe';
const OUT=process.argv[2];
if(!OUT||!path.isAbsolute(OUT)||process.argv[3]!=='--founder-authorized'||fs.existsSync(OUT))throw Error('new absolute receipt directory and founder authorization required');
fs.mkdirSync(OUT,{recursive:true,mode:0o700});
const ledger={evaluation:'Controlled Live Research Evaluation 1',source:SOURCE,authorization:'Founder authorized one live evaluation; accepts documented billing-bound limitation.',
 limits:{providerRequests:3,searchEnabledRequests:1,synthesisRequests:2,webSearchCalls:1,reservedMicroUsd:252500,automaticRetries:0},startedAt:new Date().toISOString(),
 status:'preflight',preflight:null,reservations:[],providerAttempts:[],sources:[],turns:[],actualInvoiceCharge:'unverified',stopReason:null};
const save=()=>fs.writeFileSync(path.join(OUT,'ledger.json'),JSON.stringify(ledger,null,2)+'\n',{mode:0o600});
let stage='frozen_source',fatal=null,adminApp,identityApp;
const safeError=code=>{fatal??=code;throw Error(code);};
const require=createRequire(path.join(ROOT,'package.json')),fnRequire=createRequire(path.join(ROOT,'functions/package.json'));
save();
try{
 if(execFileSync('git',['diff',SOURCE,'--','functions/src','functions/package.json','functions/package-lock.json','functions/tsconfig.json','src/app/assist'],{encoding:'utf8'}).trim())safeError('frozen_source_mismatch');
 const snapshot=fs.mkdtempSync(path.join(os.tmpdir(),'ifyoumind-research-live1-source-'));
 const archive=execFileSync('git',['archive',SOURCE,'functions/src','functions/tsconfig.json','functions/package.json','functions/package-lock.json'],{maxBuffer:20*1024*1024});
 execFileSync('tar',['-x','-C',snapshot],{input:archive});fs.symlinkSync(path.join(ROOT,'functions/node_modules'),path.join(snapshot,'functions/node_modules'));
 execFileSync(process.execPath,[path.join(ROOT,'functions/node_modules/typescript/bin/tsc'),'-p',path.join(snapshot,'functions/tsconfig.json')],{stdio:'pipe'});
 const frozen=createRequire(path.join(snapshot,'functions/package.json'));
 const R=frozen('./lib/assist/assist-request.js'),Q=frozen('./lib/assist/research-quota.js'),P=frozen('./lib/assist/persistent-quota.js');
 const C=frozen('./lib/assist/research-conversation.js'),A=frozen('./lib/assist/openai-research-provider.js'),S=frozen('./lib/assist/research-source.js');
 const E=frozen('./lib/assist/research-evidence-cache.js'),B=frozen('./lib/assist/research-cost.js');
 ledger.sourceArchiveSha256=createHash('sha256').update(archive).digest('hex');ledger.compilation='frozen source compiled; existing successful verification reused';save();
 stage='existing_credentials';
 const auth=require('firebase-tools/lib/auth.js'), scopes=require('firebase-tools/lib/scopes.js');
 const acct=auth.getGlobalDefaultAccount();
 if(!acct?.tokens?.refresh_token) safeError('existing_firebase_login_unavailable');
 const token=await auth.getAccessToken(acct.tokens.refresh_token,[scopes.CLOUD_PLATFORM,scopes.FIREBASE_PLATFORM]);
 const accessToken=token.access_token||token;
 if(typeof accessToken!=='string') safeError('existing_oauth_token_unavailable');
 const headers={authorization:`Bearer ${accessToken}`,'x-goog-user-project':PROJECT};
 const googleRead=async url=>{ const r=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(15000)}); if(!r.ok)safeError(`preflight_google_http_${r.status}`);return r.json(); };
 stage='existing_enrollment';
 const deployed=await googleRead(`https://cloudfunctions.googleapis.com/v2/projects/${PROJECT}/locations/us-central1/functions/assistDecision`);
 const env=deployed.serviceConfig?.environmentVariables||{};
 const ids=(env.DECISION_ASSISTANT_ENROLLMENT||'').split(',').filter(Boolean), uid=env.DECISION_ASSISTANT_FOUNDER;
 if(ids.length!==1||ids[0]!==uid||!R.assistEnabled(env,uid))safeError('existing_founder_enrollment_invalid');
 if(deployed.serviceConfig?.serviceAccountEmail!==`ifyoumind-ai-runtime@${PROJECT}.iam.gserviceaccount.com`)safeError('runtime_boundary_mismatch');
 for(const key of ['ENABLE_DECISION_ASSISTANT','DECISION_ASSISTANT_ENROLLMENT','DECISION_ASSISTANT_FOUNDER','ASSIST_QUOTA_DATABASE','ASSIST_AI_RUNTIME_SERVICE_ACCOUNT']) process.env[key]=env[key];
 process.env.GCLOUD_PROJECT=PROJECT;
 if(process.env.FUNCTIONS_EMULATOR||process.env.FIRESTORE_EMULATOR_HOST)safeError('unexpected_emulator_environment');
 stage='existing_verified_identity';
 const {initializeApp,deleteApp,applicationDefault}=fnRequire('firebase-admin/app');
 // Reuse the exact Firebase CLI account/token pattern from scripts/assist-release/verify.mjs.
 // Auth accepts the token adapter. Firestore Admin requires an ADC-compatible bootstrap, then
 // receives an explicit GoogleAuth client through public Firestore settings BEFORE any access.
 // The default credential is never resolved: no ambient ADC identity/file/metadata fallback.
 identityApp=initializeApp({projectId:PROJECT,credential:{getAccessToken:async()=>({access_token:accessToken,expires_in:3600})}},'eval1-founder-identity');
 const {GoogleAuth,OAuth2Client}=fnRequire('google-auth-library');
 const oauthClient=new OAuth2Client();
 oauthClient.setCredentials({access_token:accessToken,expiry_date:typeof token.expires_at==='number'?token.expires_at:Date.now()+3600000});
 const firestoreAuth=new GoogleAuth({projectId:PROJECT,authClient:oauthClient});
 adminApp=initializeApp({projectId:PROJECT,credential:applicationDefault()});
 const {getAuth}=fnRequire('firebase-admin/auth');
 const founder=await getAuth(identityApp).getUser(uid);
 const loggedInEmail=acct.user?.email??acct.email;
 if(founder.disabled||!founder.emailVerified||!loggedInEmail||founder.email?.toLowerCase()!==loggedInEmail.toLowerCase())safeError('logged_in_identity_not_verified_enrolled_founder');
 stage='quota_headroom';
 const {getFirestore}=fnRequire('firebase-admin/firestore');const db=getFirestore(adminApp,'ai-assistant');db.settings({auth:firestoreAuth});
 if(db.databaseId!=='ai-assistant'||db.projectId!==PROJECT||getFirestore('ai-assistant')!==db)safeError('named_database_mismatch');
 const col=db.collection('internalDecisionAssistant');const userRef=col.doc('user-'+createHash('sha256').update(uid).digest('hex'));
 const [g,u]=await db.getAll(col.doc('global'),userRef),gd=g.data()||{},ud=u.data()||{},date=new Date();
 let projected={...gd,userDay:ud.day,userCount:ud.count};
 for(const [kind,weight] of [['research',250000],['ordinary',2500]]){
  const next=Q.nextWeightedQuota(projected,date,true,kind,weight);if(!next)safeError('insufficient_existing_quota_headroom');
  projected={...next.global,userDay:next.user.day,userCount:next.user.count};
 }
 ledger.preflight={sourcePinned:true,verifiedMatchingEnrolledFounder:true,unchangedLeastPrivilegeRuntime:true,existingFirebaseCliCredentialPattern:true,
 namedDatabase:'ai-assistant',sameClientAsReservationWriter:true,headroomForEntireEvaluation:true,projectedReservationMicroUsd:252500,configurationChanges:0};save();
 stage='existing_secret_access';
 const binding=(deployed.serviceConfig.secretEnvironmentVariables||[]).find(v=>v.key==='OPENAI_API_KEY');
 if(!binding||binding.secret!=='OPENAI_API_KEY')safeError('existing_secret_binding_invalid');
 const secret=await googleRead(`https://secretmanager.googleapis.com/v1/projects/${PROJECT}/secrets/OPENAI_API_KEY/versions/${binding.version}:access`);
 const key=Buffer.from(secret.payload?.data||'','base64').toString('utf8').trim();if(!key)safeError('existing_secret_empty');
 let activeTurn,activeReservation;const decisionId=randomUUID();
 const input={question:'Is SELECT worth adding if I already have FoundersCard Elite?',context:'I have FoundersCard Elite at a locked-in rate of $595 a year. I travel occasionally and care about benefits I will actually use. Do not assume a SELECT price or benefit.',pasted:''};
 const publicQueries=C.researchIntent(input,[]);
 const http=async(url,options)=>{
  if(fatal)safeError(fatal);
  if(url!=='https://api.openai.com/v1/responses'||options.redirect!=='error'||!activeReservation)safeError('provider_transport_or_reservation');
  const body=JSON.parse(options.body),search=body.tools?.some(t=>t.type==='web_search');
  const searches=ledger.providerAttempts.filter(a=>a.kind==='search').length,syntheses=ledger.providerAttempts.filter(a=>a.kind==='synthesis').length;
  if(ledger.providerAttempts.length>=3||search&&searches>=1||!search&&syntheses>=2)safeError('provider_request_cap');
  if(body.model!=='gpt-6-luna'||body.store!==false||body.service_tier!=='default'||body.parallel_tool_calls!==false)safeError('provider_policy');
  if(search){
   if(body.max_tool_calls!==1||body.tools.length!==1||body.max_output_tokens!==2000||JSON.stringify(JSON.parse(body.input))!==JSON.stringify({publicQueries}))safeError('search_policy_or_private_query');
  }else if(body.tools.length||body.tool_choice!=='none'||body.max_output_tokens!==3000)safeError('synthesis_policy');
  const attempt={turn:activeTurn.number,kind:search?'search':'synthesis',requestedModel:body.model,status:'attempted',startedAt:new Date().toISOString(),
   httpStatus:null,latencyMs:null,inputTokens:null,outputTokens:null,billableSearchCalls:null,estimatedStandardMicroUsd:null,conservativeMicroUsd:null};
  ledger.providerAttempts.push(attempt);save();const started=performance.now();
  try{
   const response=await fetch(url,options);attempt.httpStatus=response.status;attempt.requestId=response.headers.get('x-request-id');
   if(!response.body)safeError('empty_provider_body');
   const reader=response.body.getReader(),chunks=[];let bytes=0;
   try{for(;;){const r=await reader.read();if(r.done)break;bytes+=r.value.byteLength;if(bytes>100000)safeError('provider_response_size');chunks.push(r.value);}}
   finally{await reader.cancel().catch(()=>undefined);}
   const bytesRead=Buffer.concat(chunks);let raw;try{raw=JSON.parse(bytesRead.toString('utf8'));}catch{safeError('unparseable_provider_response');}
   attempt.latencyMs=Math.round((performance.now()-started)*1000)/1000;
   if(!response.ok){
    attempt.status='http_failure';const e=raw.error||{};attempt.error={type:e.type??null,code:e.code??null,param:e.param??null};
    if(response.status===400&&e.type==='invalid_request_error'&&typeof e.message==='string'&&!/api.?key|Bearer|sk-|access.?token/i.test(e.message))attempt.error.message=e.message.slice(0,800);
    save();safeError('provider_http_'+response.status);
   }
   attempt.returnedModel=raw.model??null;attempt.providerStatus=raw.status??null;
   attempt.visibleProviderOutput=(raw.output||[]).filter(o=>o.type!=='reasoning');
   const usage=raw.usage,billable=raw.tool_usage?.web_search?.num_requests;
   if(!Number.isSafeInteger(usage?.input_tokens)||usage.input_tokens<1||!Number.isSafeInteger(usage?.output_tokens)||usage.output_tokens<1||!Number.isSafeInteger(billable)||billable<0)safeError('unknown_usage_or_billing');
   attempt.inputTokens=usage.input_tokens;attempt.outputTokens=usage.output_tokens;attempt.reasoningTokens=usage.output_tokens_details?.reasoning_tokens??null;attempt.billableSearchCalls=billable;
   attempt.estimatedStandardMicroUsd=Math.ceil(usage.input_tokens/10+usage.output_tokens/2)+billable*10000;
   attempt.conservativeMicroUsd=B.researchCharge(usage.input_tokens,usage.output_tokens,billable);
   const toolItems=(raw.output||[]).filter(o=>o.type==='web_search_call');
   if(raw.model!=='gpt-6-luna'||raw.status!=='completed'||raw.error!=null||raw.incomplete_details!=null
    ||billable!==(search?1:0)||toolItems.length!==(search?1:0)||usage.input_tokens>(search?1844000:8000)||usage.output_tokens>(search?2000:3000))safeError('unexpected_provider_usage_or_response');
   if(ledger.providerAttempts.reduce((s,a)=>s+(a.billableSearchCalls??0),0)>1||ledger.providerAttempts.reduce((s,a)=>s+(a.conservativeMicroUsd??0),0)>252500)safeError('evaluation_consumption_cap');
   attempt.status='response_received';save();
   return new Response(bytesRead,{status:response.status,headers:response.headers});
  }catch(error){attempt.latencyMs??=Math.round((performance.now()-started)*1000)/1000;if(attempt.status==='attempted')attempt.status='transport_or_validation_failure';save();if(!fatal)fatal='provider_transport_failure_or_ambiguous_billing';throw error;}
 };
 const adapter=A.openAIResearchProvider({enabled:true,readKey:()=>key,http,document:async(url,domains,signal)=>{
  if(fatal)safeError(fatal);if(ledger.sources.length>=4)safeError('source_invocation_cap');
  const source={url,status:'attempted',startedAt:new Date().toISOString()};ledger.sources.push(source);save();const start=performance.now();
  try{const doc=await S.retrievePublicDocument(url,domains,signal);source.status='retrieved';source.latencyMs=performance.now()-start;source.textSha256=createHash('sha256').update(doc.text).digest('hex');source.textChars=doc.text.length;source.publishedOn=doc.publishedOn;source.effectiveFrom=doc.effectiveFrom;source.effectiveUntil=doc.effectiveUntil;save();return doc;}
  catch(error){source.status='failed';source.latencyMs=performance.now()-start;save();fatal??='source_retrieval_failure';throw error;}
 }});
 // The wrapper is a real HTTP transport, not an intercepted fixture; label it truthfully in the public interface.
 const provider={...adapter,execution:'live'};
 const deps={actor:{uid,authenticated:true,emailVerified:true,enrolled:true,founder:true},provider,cache:E.persistentResearchEvidenceCache(),now:Date.now,
  reserve:async(user,id,founder,now,kind='research',weight)=>{
   if(fatal)safeError(fatal);
   if(ledger.reservations.reduce((s,r)=>s+r.reservedMicroUsd,0)+(weight??0)>252500||ledger.reservations.length>=2)safeError('reservation_cap');
   const entry={turn:activeTurn.number,kind,reservedMicroUsd:weight,state:'attempted',actionId:id};ledger.reservations.push(entry);save();
   try{const ok=await P.reserveWeightedQuota(user,id,kind,founder,now,weight);entry.state=ok?'reserved':'denied';save();if(!ok)safeError('reservation_denied_or_replayed');activeReservation=entry;return true;}
   catch(error){if(entry.state==='attempted')entry.state='unknown';save();fatal??='reservation_failed_or_ambiguous';throw error;}
  }};
 ledger.status='running';stage='evaluation';save();
 let history=[];
 for(let index=0;index<2;index++){
  const user=index===0?input:{...input,question:'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?'};
  const data={consent:'decision-assistant-v1',...user,history,actionId:randomUUID(),decisionId};
  activeTurn={number:index+1,user,startedAt:new Date().toISOString(),result:null};activeReservation=null;ledger.turns.push(activeTurn);save();
  if(index===0){
   const preview=await C.researchConversation(data,deps);activeTurn.consentPreview=preview;
   if(fatal||preview.state!=='consent_required'||preview.consentPreview.reservationMicroUsd!==250000)safeError(fatal||'unexpected_consent_preview');
   data.research={consent:preview.consentPreview.consent,confirmedQueries:preview.consentPreview.queries.map(q=>q.query)};
  }
  const start=performance.now(),priorRequests=ledger.providerAttempts.length,priorSources=ledger.sources.length;
  const result=await C.researchConversation(data,deps);activeTurn.result=result;activeTurn.latencyMs=performance.now()-start;save();
  if(fatal)safeError(fatal);
  if(result.state!=='ok'||!result.answer||result.answer.route!=='answer')safeError('conversation_'+(result.failure||result.state));
  if(result.actualProviderRequests!==(index===0?2:1)||ledger.providerAttempts.length-priorRequests!==(index===0?2:1))safeError('unexpected_turn_provider_count');
  if(index===1&&(!result.reusedEvidence||result.usage.searchCalls!==0||ledger.sources.length!==priorSources||result.reservationMicroUsd!==2500))safeError('correction_did_not_reuse_evidence');
  activeTurn.verification={answerDelivered:true,reusedEvidence:result.reusedEvidence,searchCalls:result.usage.searchCalls,
   calculation:result.calculation,sourceExcerptReferences:result.citations.map(c=>c.id),qualitativeFounderReviewRequired:true};
  history=[...history,{question:user.question,understood:result.answer.understood,...(result.answer.question?{asked:result.answer.question}:{})}];save();
 }
 ledger.status='completed';ledger.stopReason='two turns completed; no further requests authorized';
}catch(error){ledger.status='stopped';ledger.stopReason=fatal||stage+'_failed';ledger.failedStage=stage;}
finally{
 ledger.finishedAt=new Date().toISOString();ledger.summary={providerRequests:ledger.providerAttempts.length,reservedMicroUsd:ledger.reservations.filter(r=>r.state==='reserved').reduce((s,r)=>s+r.reservedMicroUsd,0),
  unknownReservations:ledger.reservations.filter(r=>r.state==='unknown').length,unknownProviderUsage:ledger.providerAttempts.filter(a=>a.inputTokens===null).length,
  confirmedBillableSearchCalls:ledger.providerAttempts.reduce((s,a)=>s+(a.billableSearchCalls??0),0),
  estimatedStandardMicroUsd:ledger.providerAttempts.reduce((s,a)=>s+(a.estimatedStandardMicroUsd??0),0),conservativeAccountedMicroUsd:ledger.providerAttempts.reduce((s,a)=>s+(a.conservativeMicroUsd??0),0)};save();
 const {deleteApp}=fnRequire('firebase-admin/app');if(identityApp)await deleteApp(identityApp).catch(()=>undefined);if(adminApp)await deleteApp(adminApp).catch(()=>undefined);
 console.log(JSON.stringify({status:ledger.status,reason:ledger.stopReason,output:OUT,summary:ledger.summary}));
 if(ledger.status!=='completed')process.exitCode=1;
}
