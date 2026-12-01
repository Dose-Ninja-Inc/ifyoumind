// One authorized, immutable-source evaluation. No production endpoint/config change; no provider retries.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
const ROOT = process.cwd(), SOURCE = '5249038c71b6424f6c6002af428f534afc90e6f6', PROJECT = 'ifyoumind-473fe';
const OUT = process.argv[2], preflightOnly = process.argv[3] === '--preflight-only';
if (!OUT || !path.isAbsolute(OUT) || (!preflightOnly && process.argv[3] !== '--founder-authorized')) throw new Error('Explicit authorized invocation or unpaid preflight and absolute new output directory required');
if (fs.existsSync(OUT)) throw new Error('Single-use output directory already exists; no reruns');
fs.mkdirSync(OUT, { recursive: true, mode: 0o700 });
const journeys = [
 { name:'FoundersCard Elite versus adding SELECT', context:'Assume I pay $595 a year for Elite and have a $300-a-year SELECT quote. These are synthetic prices, not verified offers. I travel occasionally and value benefits I actually use.', questions:['For a hypothetical decision, is SELECT worth adding if I already have FoundersCard Elite?','I mainly use hotel benefits twice a year, and I do not know which SELECT benefits overlap. Would you add it in my position?'] },
 { name:'MacBook Air M2 upgrade', context:'I use it for email and writing. It still feels fast. No specific new model is selected.', questions:['Should I upgrade my MacBook Air M2?','I also feel tempted because other people have newer laptops. Does that change your recommendation?'] },
 { name:'Recurring expenses and corrected price', context:'Assume equal reliability and no setup fees. These are synthetic USD quotes.', questions:['Compare Cable at $70 a month versus Fiber at $90 a month. What is the actual yearly cost difference?','Actually Fiber is $80 a month. Please update the difference.'] },
 { name:'Everyday nonfinancial judgment', context:'I get home tired and try to cook, tidy everything and answer messages. I feel guilty leaving things unfinished.', questions:['How can I make evenings feel less rushed?','Which one change would you try first, and why?'] },
 { name:'Changed workload premise', context:'I currently use it for email and writing and it feels fast.', questions:['Would you keep my MacBook Air M2?','Actually my work has changed: I edit video every day now, and exports regularly delay my work. How does that change your view?'] },
];
const ledger = { evaluation:'Real Intelligence Evaluation 1', source:SOURCE, authorization:preflightOnly?'Founder authorized credential repair and one unpaid preflight only; paid resumption requires separate authorization.':'Founder: Authorized. Proceed with Real Intelligence Evaluation 1 exactly as documented.',
 mode:preflightOnly?'unpaid_preflight':'authorized_evaluation', startedAt:new Date().toISOString(), status:'preflight', limits:{ modeledMicroUsd:50000, providerRequests:20, perTurnReservedMicroUsd:2500 },
 providerAttempts:[], reservations:[], journeys:journeys.map(j=>({ name:j.name, context:j.context, turns:j.questions.map(user=>({ user, status:'not_run' })) })) };
const save = () => { const p=path.join(OUT,'ledger.json'); fs.writeFileSync(p+'.tmp',JSON.stringify(ledger,null,2)+'\n',{mode:0o600}); fs.renameSync(p+'.tmp',p); };
save();
let stage='source', adminApp, identityApp;
const require = createRequire(path.join(ROOT,'package.json'));
const fnRequire = createRequire(path.join(ROOT,'functions/package.json'));
const safeError = code => { throw new Error(code); };
const finish = () => { ledger.finishedAt=new Date().toISOString(); save(); console.log(JSON.stringify({ status:ledger.status, reason:ledger.stopReason, output:OUT, providerRequests:ledger.providerAttempts.length, turnReservations:ledger.reservations.length, estimatedMicroUsd:ledger.providerAttempts.reduce((s,a)=>s+(a.estimatedMicroUsd??0),0), unknownUsage:ledger.providerAttempts.filter(a=>a.inputTokens==null).length })); };
try {
 const diff=execFileSync('git',['diff',SOURCE,'--','functions/src','functions/package.json','functions/package-lock.json','functions/tsconfig.json','src/app/assist'],{cwd:ROOT,encoding:'utf8'});
 if(diff.trim()) safeError('frozen_source_mismatch');
 const snapshot=fs.mkdtempSync(path.join(os.tmpdir(),'ifyoumind-eval1-source-'));
 const archive=execFileSync('git',['archive',SOURCE,'functions/src','functions/tsconfig.json','functions/package.json','functions/package-lock.json','src/app/assist/history.ts'],{cwd:ROOT,maxBuffer:20*1024*1024});
 execFileSync('tar',['-x','-C',snapshot],{input:archive});
 fs.symlinkSync(path.join(ROOT,'functions/node_modules'),path.join(snapshot,'functions/node_modules'));
 execFileSync(process.execPath,[path.join(ROOT,'functions/node_modules/typescript/bin/tsc'),'-p',path.join(snapshot,'functions/tsconfig.json')],{stdio:'pipe'});
 const frozenRequire=createRequire(path.join(snapshot,'functions/package.json'));
 const N=frozenRequire('./lib/assist/native-companion.js'), T=frozenRequire('./lib/assist/native-transport.js'), R=frozenRequire('./lib/assist/assist-request.js');
 const ts=require('typescript');
 const historySource=fs.readFileSync(path.join(snapshot,'src/app/assist/history.ts'),'utf8');
 const historyJs=ts.transpileModule(historySource,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
 const {historyToSend}=await import('data:text/javascript;base64,'+Buffer.from(historyJs).toString('base64'));
 ledger.sourceArchiveSha256=createHash('sha256').update(archive).digest('hex');
 ledger.compilation='frozen source compiled; verification suites reused, not rerun'; save();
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
 stage='existing_quota_headroom';
 const {getFirestore}=fnRequire('firebase-admin/firestore');
 const db=getFirestore(adminApp,'ai-assistant');
 db.settings({auth:firestoreAuth});
 if(db.databaseId!=='ai-assistant'||db.projectId!==PROJECT||getFirestore('ai-assistant')!==db)safeError('named_quota_database_mismatch');
 const col=db.collection('internalDecisionAssistant');
 const userId='user-'+createHash('sha256').update(uid).digest('hex');
 const [g,u]=await db.getAll(col.doc('global'),col.doc(userId));
 const gd=g.data()||{},ud=u.data()||{};
 const now=new Date(), allowance=R.userDayLimit(process.env,uid);
 let projected={day:gd.day,month:gd.month,dayCount:gd.dayCount,monthCount:gd.monthCount,userDay:ud.day,userCount:ud.count};
 let feasibleTurns=0;
 for(let i=0;i<10;i++){
   const next=R.nextAssistQuota(projected,now,allowance);
   if(!next)break;
   feasibleTurns++;
   projected={...next.global,userDay:next.user.day,userCount:next.user.count};
 }
 ledger.preflight={sourcePinned:true,existingVerifiedEnrolledIdentity:true,credentialMechanism:'existing Firebase CLI token; explicit GoogleAuth for named Firestore client',
   namedDatabase:'projects/'+PROJECT+'/databases/ai-assistant',sameClientAsReserveAssist:true,existingNamedQuotaRead:true,
   headroomForNextTurn:feasibleTurns>0,headroomForAllTenTurns:feasibleTurns===10,projectedEvaluationTurns:feasibleTurns,
   quotaProjectionOnly:true,quotaReservations:0,noConfigurationChanges:true}; save();
 if(!feasibleTurns)safeError('existing_quota_no_headroom');
 if(preflightOnly){
   ledger.status='preflight_passed';ledger.stopReason='unpaid credential/named-quota verification complete; no secret or provider access';
   await deleteApp(identityApp);identityApp=undefined;await deleteApp(adminApp);adminApp=undefined;
 }else{
 stage='existing_secret_access';
 const binding=(deployed.serviceConfig.secretEnvironmentVariables||[]).find(v=>v.key==='OPENAI_API_KEY');
 if(!binding||binding.secret!=='OPENAI_API_KEY')safeError('existing_secret_binding_invalid');
 const secret=await googleRead(`https://secretmanager.googleapis.com/v1/projects/${PROJECT}/secrets/OPENAI_API_KEY/versions/${binding.version}:access`);
 const key=Buffer.from(secret.payload?.data||'','base64').toString('utf8').trim();
 if(!key)safeError('existing_secret_empty');
 ledger.status='running';save();
 let activeTurn, activeReservation;
 const send=async(url,options)=>{
   if(url!=='https://api.openai.com/v1/responses'||options.redirect!=='error')safeError('provider_transport_mismatch');
   if(ledger.providerAttempts.length>=20||ledger.reservations.reduce((s,r)=>s+r.reservedMicroUsd,0)>50000)safeError('evaluation_global_cap');
   const body=JSON.parse(options.body);
   if(body.model!==N.NATIVE_MODEL||body.store!==false||body.tools.some(t=>t.name!=='compare_stated_costs'))safeError('provider_policy_mismatch');
   const a={journey:activeTurn.journey,turn:activeTurn.turn,requestedModel:body.model,startedAt:new Date().toISOString(),status:'attempted',inputTokens:null,outputTokens:null,estimatedMicroUsd:null,maximumAccountedMicroUsd:activeReservation.reservedMicroUsd};
   ledger.providerAttempts.push(a); activeTurn.providerAttemptIndexes.push(ledger.providerAttempts.length-1);save();
   const start=performance.now();
   try { const r=await fetch(url,options);a.httpStatus=r.status;a.requestId=r.headers.get('x-request-id');a.headerLatencyMs=performance.now()-start;
     if(!r.ok){a.status='http_failure';a.latencyMs=performance.now()-start;save();}
     return r;
   }catch{a.status='transport_failure';a.latencyMs=performance.now()-start;save();throw new Error('provider_transport_failure');}
 };
 const http=T.nativeResponsesTransport(key,send);
 const provider=async(body,signal)=>{
   const priorCount=ledger.providerAttempts.length,start=performance.now();
   // Capture execution acceptance from the unchanged driver's feedback, without hidden reasoning.
   for(const item of body.input||[])if(item.type==='function_call_output'){
     let feedback;try{feedback=JSON.parse(item.output);}catch{feedback={error:'unparseable_feedback'};}
     activeTurn.toolFeedback=feedback;
   }
   const raw=await http(body,signal), a=ledger.providerAttempts.at(-1);
   if(ledger.providerAttempts.length===priorCount){activeTurn.noProviderAttempt=true;save();return null;}
   a.latencyMs=performance.now()-start;
   if(raw&&typeof raw==='object'){
     a.returnedModel=typeof raw.model==='string'?raw.model:null;a.providerStatus=raw.status;
     const usage=raw.usage;
     if(Number.isSafeInteger(usage?.input_tokens)&&Number.isSafeInteger(usage?.output_tokens)&&usage.input_tokens>=0&&usage.output_tokens>=0){
       a.inputTokens=usage.input_tokens;a.outputTokens=usage.output_tokens;a.reasoningTokens=usage.output_tokens_details?.reasoning_tokens??null;a.estimatedMicroUsd=Math.ceil(a.inputTokens/10+a.outputTokens/2);
     }
     a.visibleProviderOutput=(raw.output||[]).filter(o=>o.type!=='reasoning');
     a.tools=(raw.output||[]).filter(o=>o.type==='function_call').map(o=>({name:o.name,arguments:o.arguments,callId:o.call_id,status:o.status}));
     a.status=raw.status==='completed'?'response_received':'provider_incomplete';
   }else if(a.status==='attempted')a.status='unusable_transport_response';
   save();
   if(a.inputTokens===null||a.outputTokens===null||a.providerStatus!=='completed'||a.returnedModel&&!a.returnedModel.startsWith(N.NATIVE_MODEL))return null;
   return raw;
 };
 for(let ji=0;ji<journeys.length;ji++){
   const j=journeys[ji], entries=[];
   for(let ti=0;ti<j.questions.length;ti++){
     const turn=ledger.journeys[ji].turns[ti];activeTurn=turn;Object.assign(turn,{journey:ji+1,turn:ti+1,status:'starting',providerAttemptIndexes:[],startedAt:new Date().toISOString()});save();
     const inputs={question:j.questions[ti],context:j.context,pasted:''};
     const turns=entries.map(e=>({question:e.question,understood:e.view.understood,...(e.view.question?{asked:e.view.question}:{}),...(e.view.recommendation.verdict?{told:e.view.recommendation.verdict}:{}),...(e.view.localContext?{localContext:e.view.localContext}:{})}));
     const history=historyToSend(turns),start=performance.now();
     const result=await R.assistDecisionRequest({auth:{uid,token:{email_verified:founder.emailVerified}},data:{consent:'decision-assistant-v1',...inputs,...(history.length?{history}:{})}}, {
       cleanHistory:N.cleanNativeHistory,enabled:id=>R.assistEnabled(process.env,id),readKey:()=>key,
       reserve:async id=>{
         if(ledger.reservations.reduce((s,r)=>s+r.reservedMicroUsd,0)+2500>50000||ledger.providerAttempts.length>=20)return false;
         activeReservation={journey:ji+1,turn:ti+1,reservedMicroUsd:2500,status:'reservation_attempted'};ledger.reservations.push(activeReservation);save();
         const ok=await R.reserveAssist(id);activeReservation.status=ok?'reserved':'denied';save();return ok;
       },generate:(i,_k,h)=>N.runNativeCompanion(i,h,provider),
     });
     turn.latencyMs=performance.now()-start;turn.result=result;turn.status=result.state==='ok'?'answered':result.state;turn.finishedAt=new Date().toISOString();save();
     if(result.state!=='ok'||!result.answer)safeError(`evaluation_stopped_${result.state}`);
     const attemptList=turn.providerAttemptIndexes.map(i=>ledger.providerAttempts[i]);
     if(attemptList.some(a=>a.status!=='response_received'||a.inputTokens===null))safeError('provider_failure_or_unknown_usage');
     entries.push({question:inputs.question,view:result.answer});
   }
 }
 ledger.status='completed';ledger.stopReason='fixed five journeys complete; no further requests';
 await deleteApp(identityApp);identityApp=undefined;await deleteApp(adminApp);adminApp=undefined;
 }
}catch(e){ledger.status='stopped';ledger.stopReason=/^[a-z0-9_]+$/.test(e.message)?e.message:`${stage}_unavailable`;ledger.stoppedStage=stage;ledger.failure={stage,code:typeof e.code==='number'||(typeof e.code==='string'&&/^[a-zA-Z0-9_/-]{1,80}$/.test(e.code))?e.code:null,name:typeof e.name==='string'&&/^[a-zA-Z]{1,50}$/.test(e.name)?e.name:null};}
finally{finish();if(identityApp){try{await fnRequire('firebase-admin/app').deleteApp(identityApp);}catch{/* Preserve original failure. */}}if(adminApp){try{await fnRequire('firebase-admin/app').deleteApp(adminApp);}catch{/* Preserve original failure. */}}}
