// Public-document-only qualification. No live OpenAI requests, Firebase access, credentials or quota writer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {lookup} from 'node:dns/promises';
import {request} from 'node:https';
const ROOT=process.cwd(),OUT=process.argv[2],SOURCE=process.argv[3]||'046e185d0d4319c3247471ad2e8a112d964b5208',reuse=process.argv[4]==='--reuse-public-receipt';
if(!OUT||!path.isAbsolute(OUT)||(fs.existsSync(OUT)&&!reuse)||!/^[a-f0-9]{40}$/.test(SOURCE))throw Error('new absolute output directory and exact source required');
fs.mkdirSync(OUT,{recursive:true,mode:0o700});
const prior=reuse?JSON.parse(fs.readFileSync(path.join(OUT,'ledger.json'),'utf8')):null;
if(prior&&prior.source!==SOURCE)throw Error('receipt/source mismatch');
const require=createRequire(path.join(ROOT,'package.json')),ts=require('typescript'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ifm-public-source-'));
for(const name of ['research-contract','research-source','research-citations']){
 const text=execFileSync('git',['show',`${SOURCE}:functions/src/assist/${name}.ts`],{encoding:'utf8'});
 fs.writeFileSync(path.join(tmp,name+'.js'),ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText);
}
const frozen=createRequire(path.join(tmp,'qualification.cjs')),{retrievePublicDocument}=frozen('./research-source.js');
const {PUBLIC_SUBJECTS,canonicalResearchSourceUrl:canonical,researchSourceIdentity:identity}=frozen('./research-contract.js');
const {citationExcerpt,exactExcerpt}=frozen('./research-citations.js');
const receipts=[1,2].map(n=>JSON.parse(fs.readFileSync(path.join(ROOT,`docs/agents/checkpoints/research-2c/LIVE_EVALUATION_${n}.json`),'utf8')));
const domains=['founderscard.com','meetselect.com'],urls=new Map(),claims=[];
for(const [i,r]of receipts.entries()){
 const output=r.providerAttempts[0].visibleProviderOutput,part=output.find(o=>o.type==='message').content[0],proposed=JSON.parse(part.text).claims,consulted=new Map();
 const add=raw=>{const url=canonical(raw,domains),key=url||raw;if(!urls.has(key))urls.set(key,{url:url||raw,canonical:url,status:url?'pending':'blocked_url_policy',hops:[]});};
 for(const tool of output.filter(o=>o.type==='web_search_call'))for(const s of tool.action.sources||[]){add(s.url);const key=identity(s.url,domains),url=canonical(s.url,domains);if(key&&url&&!consulted.has(key))consulted.set(key,url);}
 for(const a of part.annotations||[])if(a.type==='url_citation')add(a.url);
 for(const [index,c]of proposed.entries()){
  add(c.sourceUrl);const scope=PUBLIC_SUBJECTS.find(s=>s.id===c.subjectId)?.domains||[],key=identity(c.sourceUrl,scope),url=key&&consulted.get(key);
  const quote=url?citationExcerpt(c.excerpt,url,scope,new Set(consulted.keys())):null;
  claims.push({evaluation:i+1,index,subjectId:c.subjectId,requestedUrl:c.sourceUrl,consultedUrl:url||null,excerpt:quote,kind:c.kind});
 }
}
if(prior)for(const entry of prior.documents)urls.set(entry.canonical||entry.url,entry);
const ledger=prior??{qualification:'Public source retrieval only',source:SOURCE,startedAt:new Date().toISOString(),openAIRequests:0,quotaReservations:0,productionAccess:false,limits:{transferBytes:65536,textChars:20000,redirects:1,requestTimeoutMs:4000},documents:[...urls.values()],claims:[]};
const save=()=>fs.writeFileSync(path.join(OUT,'ledger.json'),JSON.stringify(ledger,null,2)+'\n',{mode:0o600});save();
for(const entry of urls.values()){
 if(!entry.canonical||entry.status!=='pending')continue;
 const started=performance.now(),chunksByHop=[];
 const transport={lookup:async host=>{const result=await lookup(host,{all:true,family:4});entry.dns??=[];entry.dns.push({host,addresses:result.map(a=>a.address)});return result;},
 request:(url,options,callback)=>{
  const hop={url:url.href,status:null,bytes:0};entry.hops.push(hop);const chunks=[];chunksByHop.push(chunks);
  return request(url,options,res=>{hop.status=res.statusCode;hop.type=res.headers['content-type'];hop.encoding=res.headers['content-encoding']??null;hop.contentLength=res.headers['content-length']??null;hop.location=res.headers.location??null;
   res.on('data',c=>{hop.bytes+=c.length;const retained=chunks.reduce((n,b)=>n+b.length,0);if(retained<65536)chunks.push(c.subarray(0,65536-retained));});callback(res);});}};
 try{const doc=await retrievePublicDocument(entry.canonical,domains,AbortSignal.timeout(12000),0,transport);entry.status='retrieved';entry.textChars=doc.text.length;entry.textSha256=createHash('sha256').update(doc.text).digest('hex');entry.publishedOn=doc.publishedOn;entry.effectiveFrom=doc.effectiveFrom;entry.effectiveUntil=doc.effectiveUntil;
  fs.writeFileSync(path.join(OUT,createHash('sha256').update(entry.url).digest('hex')+'.txt'),doc.text,{mode:0o600});
 }catch(error){entry.status='unavailable';entry.error={code:error.code??null,message:error.message};}
 entry.latencyMs=Math.round(performance.now()-started);
 for(const [i,chunks]of chunksByHop.entries())fs.writeFileSync(path.join(OUT,createHash('sha256').update(entry.url).digest('hex')+`-hop${i}.body`),Buffer.concat(chunks),{mode:0o600});
 save();console.log(JSON.stringify({url:entry.url,status:entry.status,error:entry.error?.message,bytes:entry.hops.map(h=>h.bytes),ms:entry.latencyMs}));
}
ledger.claims=[];
for(const c of claims){const doc=c.consultedUrl&&urls.get(c.consultedUrl);let matched=null;if(doc?.status==='retrieved'&&c.excerpt)matched=exactExcerpt(c.excerpt,fs.readFileSync(path.join(OUT,createHash('sha256').update(doc.url).digest('hex')+'.txt'),'utf8'));
 ledger.claims.push({...c,status:!c.consultedUrl?'unconsulted':!doc||doc.status!=='retrieved'?'document_unavailable':!c.excerpt?'unsupported_markup':matched?'exact_match':'excerpt_mismatch',matchedExcerpt:matched});}
ledger.finishedAt=new Date().toISOString();ledger.summary={retrieved:ledger.documents.filter(d=>d.status==='retrieved').length,unavailable:ledger.documents.filter(d=>d.status==='unavailable').length,blocked:ledger.documents.filter(d=>d.status==='blocked_url_policy').length,matchedClaims:ledger.claims.filter(c=>c.status==='exact_match').length};save();console.log(JSON.stringify(ledger.summary));

// Reuse the freshly obtained public documents, never fabricated text or truncated oversized bodies.
// Provider metadata is replayed from the old receipts; the HTTP callback below never opens a connection.
const adapterRoot=fs.mkdtempSync(path.join(os.tmpdir(),'ifm-public-adapter-'));
const archive=execFileSync('git',['archive',SOURCE,'functions/src','functions/tsconfig.json','functions/package.json'],{maxBuffer:20*1024*1024});
execFileSync('tar',['-x','-C',adapterRoot],{input:archive});fs.symlinkSync(path.join(ROOT,'functions/node_modules'),path.join(adapterRoot,'functions/node_modules'));
execFileSync(process.execPath,[path.join(ROOT,'functions/node_modules/typescript/bin/tsc'),'-p',path.join(adapterRoot,'functions/tsconfig.json')],{stdio:'pipe'});
const adapterRequire=createRequire(path.join(adapterRoot,'functions/package.json')),{openAIResearchProvider}=adapterRequire('./lib/assist/openai-research-provider.js');
const {researchIntent}=adapterRequire('./lib/assist/research-conversation.js');
ledger.partialEvidence=[];
for(const [index,r]of receipts.entries()){
 const a=r.providerAttempts[0];let replays=0;
 const adapter=openAIResearchProvider({enabled:true,readKey:()=> 'captured-response-replay-not-a-credential',http:async()=>{
  replays++;return new Response(JSON.stringify({model:a.returnedModel,status:a.providerStatus,error:null,incomplete_details:null,usage:{input_tokens:a.inputTokens,output_tokens:a.outputTokens},tool_usage:{web_search:{num_requests:a.billableSearchCalls}},output:a.visibleProviderOutput}),{headers:{'content-type':'application/json'}});
 },document:async url=>{
  const entry=urls.get(url);if(!entry||entry.status!=='retrieved')throw Error('actual source was unavailable under existing safeguards');
  return {text:fs.readFileSync(path.join(OUT,createHash('sha256').update(entry.url).digest('hex')+'.txt'),'utf8'),publishedOn:entry.publishedOn,effectiveFrom:entry.effectiveFrom,effectiveUntil:entry.effectiveUntil};
 }});
 const result=await adapter.retrieve({mode:'openai',queries:researchIntent(r.turns[0].user,[]),maxSearchCalls:2,maxSources:4,maxClaims:8,maxBytes:100000,maxInputTokens:8000,maxOutputTokens:2000},AbortSignal.timeout(12000));
 if(replays!==1||!result.claims.length||!result.limitations.length||result.claims.some(c=>c.subjectId==='select-membership'))throw Error('unexpected actual partial-evidence result');
 ledger.partialEvidence.push({evaluation:index+1,providerMetadataReplayed:true,newProviderRequests:0,synthesisRequests:0,verifiedSources:result.sources.map(({text,...s})=>s),verifiedClaims:result.claims,limitations:result.limitations,selectPrice:'unverified; recurring comparison withheld'});
}
ledger.publicHttpsRequests=ledger.documents.reduce((n,d)=>n+d.hops.length,0);ledger.finishedAt=new Date().toISOString();save();
console.log(JSON.stringify({partialEvidence:ledger.partialEvidence.map(p=>({evaluation:p.evaluation,verifiedSources:p.verifiedSources.length,verifiedClaims:p.verifiedClaims.length,limitations:p.limitations})),publicHttpsRequests:ledger.publicHttpsRequests,newProviderRequests:0,quotaReservations:0}));
