'use strict';
const test=require('node:test'),assert=require('node:assert/strict');const {EventEmitter}=require('node:events');const {PassThrough}=require('node:stream');
const {retrievePublicDocument:read}=require('../lib/assist/research-source');const url='https://meetselect.com/qualification-fixture',domains=['meetselect.com'];
function transport(responses,addresses=[{address:'8.8.8.8'}]){
 const calls=[];return {calls,lookup:async()=>addresses,request:(u,options,callback)=>{
  calls.push({url:u.href,options});const req=new EventEmitter();req.destroy=error=>{req.emit('error',error);return req;};
  req.end=()=>queueMicrotask(()=>{const value=responses.shift();const res=new PassThrough();res.statusCode=value.status??200;res.headers={'content-type':value.type??'text/html',...(value.location?{location:value.location}:{})};callback(res);res.end(value.body??'A public excerpt.');});return req;
 }};
}
test('independent document transport pins public DNS, preserves publication metadata and sends no credentials',async()=>{
 const t=transport([{body:'<meta property="article:published_time" content="2026-12-01"><p>Annual fee USD 300.00 before taxes.</p>'}]);
 const d=await read(url,domains,new AbortController().signal,0,t);assert.equal(d.publishedOn,'2026-12-01');assert.equal(d.effectiveFrom,null);assert.match(d.text,/USD 300.00/);
 const options=t.calls[0].options;assert.equal(options.family,4);assert.equal(options.headers.Authorization,undefined);assert.equal(options.headers.Cookie,undefined);
 options.lookup('meetselect.com',{},(error,address,family)=>{assert.equal(error,null);assert.equal(address,'8.8.8.8');assert.equal(family,4);});
});
test('mixed private DNS blocks before connection; redirects are revalidated and bounded',async()=>{
 const mixed=transport([],[{address:'8.8.8.8'},{address:'127.0.0.1'}]);await assert.rejects(read(url,domains,new AbortController().signal,0,mixed));assert.equal(mixed.calls.length,0);
 const redirect=transport([{status:302,location:'http://169.254.169.254/'}]);await assert.rejects(read(url,domains,new AbortController().signal,0,redirect));assert.equal(redirect.calls.length,1);
 const loop=transport([{status:302,location:'/again'},{status:302,location:'/again'}]);await assert.rejects(read(url,domains,new AbortController().signal,0,loop));assert.equal(loop.calls.length,2);
});
test('oversize, unsupported media, inaccessible status and pre-cancelled reads fail closed',async()=>{
 for(const fixture of [{body:'x'.repeat(262145)},{type:'application/pdf'},{status:403}])await assert.rejects(read(url,domains,new AbortController().signal,0,transport([fixture])));
 const controller=new AbortController();controller.abort();const t=transport([]);await assert.rejects(read(url,domains,controller.signal,0,t));assert.equal(t.calls.length,0);
});

test('explicit offer validity is preserved conservatively; retrieval never supplies missing dates',()=>{
 const {documentText}=require('../lib/assist/research-source');
 const d=documentText('<script type="application/ld+json">{"@type":"Offer","priceValidUntil":"2025-01-01","validFrom":"2024-01-01","datePublished":"2024-01-01"}</script><p>Archived offer</p>');
 assert.equal(d.effectiveUntil,'2025-01-01');assert.equal(d.effectiveFrom,'2024-01-01');assert.equal(d.publishedOn,'2024-01-01');assert.doesNotMatch(d.text,/@type/);
});

const bodyAt=(bytes,text='Select Membership is currently $795/year.')=>{
 const shell='<script></script><p>'+text+'</p>';
 return '<script>'+ 'x'.repeat(bytes-Buffer.byteLength(shell))+'</script><p>'+text+'</p>';
};
test('legitimate script-heavy document at 256 KiB retains exact evidence; one extra byte fails',async()=>{
 const signal=new AbortController().signal;
 const d=await read(url,domains,signal,0,transport([{body:bodyAt(262144)}]));
 assert.equal(d.text,'Select Membership is currently $795/year.');assert.equal(d.publishedOn,null);
 await assert.rejects(read(url,domains,signal,0,transport([{body:bodyAt(262145)}])),/source size/);
 await assert.rejects(read(url,domains,signal,0,transport([{body:'x'.repeat(20001)}])),/source text bounds/);
});
test('four documents share 1 MiB; exhausted or malformed budget blocks before DNS/connection',async()=>{
 const signal=new AbortController().signal,budget={remainingBytes:1048576};
 for(let i=0;i<4;i++)await read(url,domains,signal,0,transport([{body:bodyAt(262144)}]),budget);
 assert.equal(budget.remainingBytes,0);
 for(const remainingBytes of [0,-1,NaN,Infinity,1048577]){
  const t=transport([]);await assert.rejects(read(url,domains,signal,0,t,{remainingBytes}));assert.equal(t.calls.length,0);
 }
});
test('redirect and rejected response bytes consume the shared budget; no partial evidence is returned',async()=>{
 const signal=new AbortController().signal;
 const t=transport([{status:302,location:'/faq/63',body:'x'.repeat(100)},{body:bodyAt(262144)}]);
 const budget={remainingBytes:262244};await read(url,domains,signal,0,t,budget);assert.equal(budget.remainingBytes,0);
 const over=transport([{status:302,location:'/faq/63',body:'x'.repeat(101)},{body:bodyAt(262144)}]);
 await assert.rejects(read(url,domains,signal,0,over,{remainingBytes:262244}),/source size/);
 const rejected={remainingBytes:1048576};await assert.rejects(read(url,domains,signal,0,transport([{status:403,body:'denied'}]),rejected));assert.equal(rejected.remainingBytes,1048570);
});
