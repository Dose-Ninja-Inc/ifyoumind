// One authorized, immutable-source evaluation. No production endpoint/config change; no provider retries.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { founderResearchPilot, ORIGINAL_HOTEL_PILOT, SECOND_HOTEL_PILOT, PILOT_LIMITS, requireSecondHotelPilot, reservePilotQuota } from './founder-research-pilot.mjs';
const ROOT = process.cwd(), SOURCE = process.env.IFYOUMIND_FROZEN_SHA || execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(), PROJECT = 'ifyoumind-473fe';
const mode = process.argv[2] ?? '--plan-only';
if (!['--plan-only','--preflight-only','--founder-authorized-research-pilot','--consumer-journey-only'].includes(mode) || !/^[a-f0-9]{40}$/.test(SOURCE)) throw Error('invalid_preview_mode');
const allowPaid = mode === '--founder-authorized-research-pilot';
const journeyOnly = mode === '--consumer-journey-only';
const scope = journeyOnly ? null : requireSecondHotelPilot(mode === '--plan-only' && process.argv[3] === undefined
  ? SECOND_HOTEL_PILOT : process.argv[3]?.match(/^--pilot=(.+)$/)?.[1]);
if (allowPaid && process.env.IFYOUMIND_FROZEN_SHA !== SOURCE) throw Error('explicit_pilot_commit_required');
const OUT = fs.mkdtempSync('/private/tmp/ifm-founder-preview-');
const receipt = {source:SOURCE,mode,scope,limits:PILOT_LIMITS,attempts:[],reservations:[],results:[]};
const save = () => fs.writeFileSync(path.join(OUT,'receipt.json'),JSON.stringify(receipt,null,2)+'\n',{mode:0o600});
let stage='source', adminApp, identityApp;
const require = createRequire(path.join(ROOT,'package.json'));
const fnRequire = createRequire(path.join(ROOT,'functions/package.json'));
const safeError = code => { throw new Error(code); };
try {
 const diff=execFileSync('git',['diff',SOURCE,'--','functions/src','functions/package.json','functions/package-lock.json','functions/tsconfig.json','src/app/assist','review/consumer-reset'],{cwd:ROOT,encoding:'utf8'});
 if(diff.trim() || execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()!==SOURCE) safeError('frozen_source_mismatch');
 const snapshot=fs.mkdtempSync(path.join(os.tmpdir(),'ifyoumind-eval1-source-'));
 const archive=execFileSync('git',['archive',SOURCE,'functions/src','functions/tsconfig.json','functions/package.json','functions/package-lock.json','src/app/assist/history.ts'],{cwd:ROOT,maxBuffer:20*1024*1024});
 execFileSync('tar',['-x','-C',snapshot],{input:archive});
 fs.symlinkSync(path.join(ROOT,'functions/node_modules'),path.join(snapshot,'functions/node_modules'));
 execFileSync(process.execPath,[path.join(ROOT,'functions/node_modules/typescript/bin/tsc'),'-p',path.join(snapshot,'functions/tsconfig.json')],{stdio:'pipe'});
 const frozenRequire=createRequire(path.join(snapshot,'functions/package.json'));
 const N=frozenRequire('./lib/assist/native-companion.js'), R=frozenRequire('./lib/assist/assist-request.js');
 receipt.sourceArchiveSha256=createHash('sha256').update(archive).digest('hex');
 receipt.compilation='frozen source compiled'; save();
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
 if (journeyOnly) {
   stage='consumer_journey';
   const {serveConsumerJourney}=await import('./journey-server.mjs');
   const expires=Math.min(Date.now()+45*60_000,(token.expires_at ?? Date.now()+45*60_000)-30_000);
   receipt.preflight={verifiedEnrolledFounder:true,providerRequests:0,quotaWrites:0};
   save();
   const authorize=async()=>{
     const owner=await getAuth(identityApp).getUser(uid);
     if(owner.disabled || !owner.emailVerified || owner.email?.toLowerCase()!==loggedInEmail.toLowerCase()) return false;
     const current=await googleRead(`https://cloudfunctions.googleapis.com/v2/projects/${PROJECT}/locations/us-central1/functions/assistDecision`);
     const config=current.serviceConfig?.environmentVariables ?? {};
     return current.serviceConfig?.serviceAccountEmail===deployed.serviceConfig.serviceAccountEmail &&
       config.DECISION_ASSISTANT_ENROLLMENT===uid && config.DECISION_ASSISTANT_FOUNDER===uid && R.assistEnabled(config,uid);
   };
   const providerDisabled=()=>{ throw Error('local_journey_provider_disabled'); };
   await serveConsumerJourney(OUT,expires,authorize,data=>R.assistDecisionRequest({
     data,auth:{uid,token:{email_verified:true}},
   },{
     enabled:requestedUid=>requestedUid===uid,
     readKey:()=>'',reserve:providerDisabled,generate:providerDisabled,
   }));
 } else {
 const db = fnRequire('firebase-admin/firestore').getFirestore(adminApp, 'ai-assistant');
 db.settings({auth:firestoreAuth});
 if (db.databaseId !== 'ai-assistant' || db.projectId !== PROJECT ||
     fnRequire('firebase-admin/firestore').getFirestore('ai-assistant') !== db) safeError('named_quota_database_mismatch');

 stage = 'weighted_quota_and_provider_limits';
 const Q=frozenRequire('./lib/assist/research-quota.js');
 const B=frozenRequire('./lib/assist/research-cost.js').LIVE_RESEARCH_COST;
 const L=frozenRequire('./lib/assist/research-source.js').PUBLIC_SOURCE_LIMITS;
 const A=frozenRequire('./lib/assist/openai-research-provider.js');
 const C=frozenRequire('./lib/assist/research-conversation.js');
 const P=frozenRequire('./lib/assist/persistent-quota.js');
 const E=frozenRequire('./lib/assist/research-evidence-cache.js');
 const {cleanHistory}=frozenRequire('./lib/assist/companion.js');
 const binding = deployed.serviceConfig.secretEnvironmentVariables?.find(v=>v.key==='OPENAI_API_KEY');
 if (binding?.secret !== 'OPENAI_API_KEY' || !/^(?:[1-9][0-9]*|latest)$/.test(binding.version)) safeError('existing_secret_binding_invalid');
 if (B.model!==N.NATIVE_MODEL || B.maxToolCalls!==1 || B.reservationMicroUsd!==250_000 ||
     B.retrievalOutputTokens!==2000 || B.synthesisInputTokens!==8000 || B.synthesisOutputTokens!==3000 ||
     B.maximumMicroUsd>B.reservationMicroUsd || L.aggregateBytes!==1_048_576 || L.responseBytes!==262_144) safeError('provider_contract_mismatch');
 const col=db.collection('internalDecisionAssistant'), today=new Date();
 const reservationDoc = actionId => col.doc('reservation-' + createHash('sha256').update(uid + '\n' + actionId).digest('hex'));
 const [global,user,originalResearch,originalCorrection,secondResearch,secondCorrection]=await db.getAll(
   col.doc('global'),col.doc('user-'+createHash('sha256').update(uid).digest('hex')),
   reservationDoc(ORIGINAL_HOTEL_PILOT+'-research'),reservationDoc(ORIGINAL_HOTEL_PILOT+'-ordinary'),
   reservationDoc(scope+'-research'),reservationDoc(scope+'-ordinary'),
 );
 const original = originalResearch.data();
 receipt.pilotLedger = {
   originalResearchIntact: original?.quotaVersion===2 && original.kind==='research' &&
     original.state==='reserved' && original.reservedMicroUsd===250_000,
   originalCorrectionExists: originalCorrection.exists,
   secondResearchUnused: !secondResearch.exists,
   secondCorrectionUnused: !secondCorrection.exists,
 };
 save();
 if (!receipt.pilotLedger.originalResearchIntact || receipt.pilotLedger.originalCorrectionExists) safeError('unexpected_original_pilot_ledger');
 if (!receipt.pilotLedger.secondResearchUnused || !receipt.pilotLedger.secondCorrectionUnused) safeError('second_pilot_already_reserved');
 let projected={...global.data(),userDay:user.data()?.day,userCount:user.data()?.count};
 const {ASSIST_QUOTA} = frozenRequire('./lib/assist/assist-quota.js');
 const quotaMonth = today.toISOString().slice(0,7);
 const recorded = projected.reservedMicroUsd;
 receipt.quotaProjection = {
   quotaMonth, requiredMicroUsd:PILOT_LIMITS.reservations,
   recordedMonthlyHeadroomMicroUsd:projected.quotaVersion===2 && projected.month===quotaMonth &&
     Number.isSafeInteger(recorded) && recorded>=0 && recorded<=ASSIST_QUOTA.monthlyMicroUsd
     ? ASSIST_QUOTA.monthlyMicroUsd-recorded : null,
   deniedAction:null,
 };
 for (const [kind,weight] of [['research',250_000],['ordinary',2_500]]) {
   const next=Q.nextWeightedQuota(projected,today,true,kind,weight);
   if (!next) {
     receipt.quotaProjection.deniedAction=kind;
     save();
     safeError('insufficient_existing_quota_headroom');
   }
   projected={...next.global,userDay:next.user.day,userCount:next.user.count};
 }
 receipt.preflight={status:'passed',verifiedEnrolledFounder:true,namedDatabase:db.databaseId,
   headroomForBothReservations:true,plannedReservationMicroUsd:PILOT_LIMITS.reservations,bindingMetadataOnly:!allowPaid,providerContract:B,
   sourceLimits:L,remoteProviderBehavior:'not_exercised',providerRequests:0,quotaWrites:0};
 save();
 if (mode === '--preflight-only') {
   console.log(JSON.stringify({status:'preflight_passed',receipt:path.join(OUT,'receipt.json'),providerRequests:0,quotaWrites:0}));
 } else {
 let key='';
 if (allowPaid) {
   stage='existing_secret_access';
   const secret=await googleRead('https://secretmanager.googleapis.com/v1/projects/'+PROJECT+'/secrets/OPENAI_API_KEY/versions/'+binding.version+':access');
   key=Buffer.from(secret.payload?.data??'','base64').toString('utf8').trim();
   if (!key) safeError('existing_secret_empty');
 }
 const preview = founderResearchPilot({
   scope,actor:{uid,authenticated:true,emailVerified:true,enrolled:true,founder:true},allowPaid,
   plan:(data,history)=>C.researchIntent({question:typeof data.question==='string'?data.question:'',
     context:typeof data.context==='string'?data.context:'',pasted:''},cleanHistory(history)),
   run:C.researchConversation,cache:allowPaid?E.persistentResearchEvidenceCache():undefined,
   provider:A.openAIResearchProvider({enabled:true,readKey:()=>key,http:async(url,options)=>{
     const body=JSON.parse(options.body);
     if (url!=='https://api.openai.com/v1/responses' || options.redirect!=='error' || body.model!==B.model ||
         body.store!==false || body.service_tier!=='default' || body.parallel_tool_calls!==false ||
         (body.tools.length ? body.tools.length!==1 || body.tools[0].type!=='web_search' || body.max_tool_calls!==1 ||
           body.max_output_tokens!==B.retrievalOutputTokens : body.tool_choice!=='none' || body.max_output_tokens!==B.synthesisOutputTokens))
       safeError('provider_policy_mismatch');
     preview.admitProvider(body);
     const attempt={phase:body.tools.length?'retrieval':'synthesis',startedAt:new Date().toISOString(),status:'attempted'};
     receipt.attempts.push(attempt);save();
     const start=Date.now();
     try { const response=await fetch(url,options);attempt.httpStatus=response.status;return response; }
     finally {attempt.headerLatencyMs=Date.now()-start;save();}
   }}),
   reserve:async(uid,actionId,founder,now,kind,weight)=>{
     const entry={kind,weight,state:'attempted'};
     receipt.reservations.push(entry);save();
     const ok=await reservePilotQuota(P.reserveWeightedQuota,uid,actionId,founder,now,kind,weight);
     entry.state=ok?'reserved':'denied';save();return ok;
   },
 });
 const {createServer} = await import('node:http');
 const {randomBytes,timingSafeEqual} = await import('node:crypto');
 const {readFile,stat} = await import('node:fs/promises');
 const root = path.resolve(ROOT,'dist/assist-review/browser');
 await stat(path.join(root,'index.html'));
 const port = 4336, authority = '127.0.0.1:' + port, origin = 'http://' + authority;
 const capability = randomBytes(32).toString('hex');
 const expected = Buffer.from('Bearer ' + capability);
 const launcher = path.join(OUT,'OPEN_FOUNDER_PREVIEW.html');
 const startUrl = origin + '/#' + capability;
 fs.writeFileSync(launcher, '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>ifYouMind founder preview</title><a href="' + startUrl + '">Open ifYouMind founder preview</a></html>', {mode:0o600});
 const mediaTypes = {'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.woff2':'font/woff2'};
 let busy = false;
 const expires = Math.min(Date.now()+45*60_000, (token.expires_at ?? Date.now()+45*60_000)-30_000);
 const server = createServer(async (req,res) => {
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Referrer-Policy','no-referrer');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'");
   const respond = (status,data) => {res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
   try {
     if (req.headers.host !== authority || Date.now() >= expires) return respond(403,{state:'disabled'});
     const url = new URL(req.url, origin);
     if (req.method === 'GET') {
       const file = path.resolve(root,'.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
       if (!file.startsWith(root+path.sep) || !mediaTypes[path.extname(file)]) return respond(404,{state:'disabled'});
       const bytes = await readFile(file);
       res.writeHead(200,{'Content-Type':mediaTypes[path.extname(file)]});
       res.end(bytes);
       return;
     }
     if (req.method !== 'POST' || url.pathname !== '/api/research') return respond(404,{state:'disabled'});
     const actual = Buffer.from(req.headers.authorization ?? '');
     if (req.headers.origin !== origin || actual.length !== expected.length || !timingSafeEqual(actual,expected)) return respond(403,{state:'disabled'});
     if (busy) return respond(429,{state:'limit'});
     if (req.headers['content-type'] !== 'application/json') return respond(400,{state:'invalid'});
     busy = true;
     try {
       const chunks = []; let size = 0;
       for await (const chunk of req) {
         size += chunk.length;
         if (size > 24_576) return respond(413,{state:'invalid'});
         chunks.push(chunk);
       }
       const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
       if (data?.consent !== 'decision-assistant-v1' || typeof data.actionId !== 'string') return respond(400,{state:'invalid'});
       const owner = await getAuth(identityApp).getUser(uid);
       if (owner.disabled || !owner.emailVerified || owner.email?.toLowerCase() !== loggedInEmail.toLowerCase()) return respond(403,{state:'disabled'});
       const current = await googleRead(`https://cloudfunctions.googleapis.com/v2/projects/${PROJECT}/locations/us-central1/functions/assistDecision`);
       const config = current.serviceConfig?.environmentVariables ?? {};
       const binding = current.serviceConfig?.secretEnvironmentVariables?.find(v=>v.key==='OPENAI_API_KEY');
       if (current.serviceConfig?.serviceAccountEmail !== deployed.serviceConfig.serviceAccountEmail ||
           config.DECISION_ASSISTANT_ENROLLMENT !== uid || config.DECISION_ASSISTANT_FOUNDER !== uid ||
           !R.assistEnabled({...config,GCLOUD_PROJECT:PROJECT},uid) || binding?.secret !== 'OPENAI_API_KEY' ||
           !/^(?:[1-9][0-9]*|latest)$/.test(binding.version)) return respond(403,{state:'disabled'});
       const started=performance.now();
       const result=await preview.respond(data);
       // Record accounting and citation provenance without storing personal messages.
       receipt.lastResult={state:result.state,failure:result.failure,elapsedMs:Math.round(performance.now()-started),
         usage:result.usage,usageComplete:result.usageComplete,providerRequests:receipt.attempts.length,
         modeledMicroUsd:result.modeledMicroUsd,knownModeledMicroUsd:result.knownModeledMicroUsd,
         providerAccounting:result.providerAccounting,reusedEvidence:result.reusedEvidence,
         sources:result.citations?.map(({url,subjectId,retrievedAt,verification})=>({url,subjectId,retrievedAt,verification}))};
       receipt.results.push(receipt.lastResult);
       save();
       respond(200,result);
     } catch { respond(400,{state:'unavailable'}); }
     finally { busy = false; }
   } catch { respond(404,{state:'unavailable'}); }
 });
 server.requestTimeout = 60_000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 console.log(JSON.stringify({status:'founder_preview_ready',origin,launcher,expiresAt:new Date(expires).toISOString(),providerRequestsAtStartup:0}));
 await new Promise(resolve=>{const timer=setTimeout(()=>server.close(),Math.max(0,expires-Date.now()));server.once('close',()=>{clearTimeout(timer);resolve();});});
 }
 }
} catch(error) {
 console.error(JSON.stringify({status:'preview_stopped',stage,code:/^[a-z0-9_]+$/.test(error.message)?error.message:'preview_setup_failed'}));
 process.exitCode=1;
} finally {
 const {deleteApp} = fnRequire('firebase-admin/app');
 if(identityApp) await deleteApp(identityApp);
 if(adminApp) await deleteApp(adminApp);
}
