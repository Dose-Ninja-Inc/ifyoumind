// Public Firebase Admin client + public Settings only. Isolated demo transport qualification.
const test = require('node:test'), assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto'), { createRequire } = require('node:module');
require('../fixtures/firestore-upstream/firestore-emulator-only.cjs').emulatorOnly();
const req = createRequire(path.resolve('functions/package.json'));
const sdk = path.resolve('functions/node_modules/@google-cloud/firestore');
const sdkRequire = createRequire(sdk + '/package.json');
const grpc = sdkRequire('@grpc/grpc-js'), loader = sdkRequire('@grpc/proto-loader');
const { initializeApp, deleteApp } = req('firebase-admin/app');
const { getFirestore } = req('firebase-admin/firestore');
const service = grpc.loadPackageDefinition(loader.fromJSON(require(sdk + '/build/protos/v1.json'), {
  keepCase: false, longs: String, enums: String, defaults: true, oneofs: true,
})).google.firestore.v1.Firestore.service;
const database = 'projects/demo-ifyoumind/databases/(default)';
const metadata = () => { const m = new grpc.Metadata(); m.set('authorization', 'Bearer owner'); return m; };
const results = [], events = [], apps = [], active = new Set();
const transport = process.env.FIRESTORE_STREAM_QUALIFICATION_MODE || 'code-aware';
assert.ok(['legacy','code-aware'].includes(transport));
let direct, base, upstream, server, port, mode = 'normal', injected = 0, calls = 0, cancelled = 0, generation = 0, tearingDown = false;
const fail = (call, code) => { active.delete(call); call.emit('error', Object.assign(Error('Synthetic streaming fault'), { code })); };
function client(budget = false) {
  process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:' + port;
  const app = initializeApp({ projectId: 'demo-ifyoumind' }, 'streams-' + randomUUID()); apps.push(app);
  const db = getFirestore(app);
  db.settings({ gaxServerStreamingRetries: transport === 'code-aware', ...(budget ? { clientConfig: { interfaces: { 'google.firestore.v1.Firestore': {
    retry_params: { default: { initial_retry_delay_millis: 20, retry_delay_multiplier: 1.3, max_retry_delay_millis: 50,
      initial_rpc_timeout_millis: 100, rpc_timeout_multiplier: 1, max_rpc_timeout_millis: 100, total_timeout_millis: 300 } },
    methods: { RunQuery: { timeout_millis: 100 } },
  } } } } : {}) });
  return db;
}
const query = db => db.doc(base.path).collection('ordered').orderBy('n');
const ids = snapshot => snapshot.docs.map(d => d.id);
const expected = ['a', 'b', 'c', 'd', 'e', 'f'];
async function until(predicate, ms = 2000) {
  const end = Date.now() + ms;
  while (!predicate()) { assert.ok(Date.now() < end, 'resource cleanup deadline'); await new Promise(r => setTimeout(r, 10)); }
}
test.before(async () => {
  const app = initializeApp({ projectId: 'demo-ifyoumind' }, 'streams-seed-' + randomUUID()); apps.push(app);
  direct = getFirestore(app); base = direct.collection('transactionDiagnostics').doc(randomUUID());
  await base.set({ synthetic: true, count: 0 });
  for (const [n, id] of expected.entries()) await base.collection('ordered').doc(id).set({ n, synthetic: true });
  upstream = new grpc.Client('127.0.0.1:8080', grpc.credentials.createInsecure());
  server = new grpc.Server(); const handlers = {};
  for (const [name, def] of Object.entries(service)) {
    if (def.requestStream) continue;
    if (def.responseStream) handlers[name] = call => {
      const request = call.request;
      if (tearingDown) return fail(call, 7);
      const parent = database + '/documents/' + base.path;
      const allowed = request.database === database || request.parent === parent || request.parent?.startsWith(parent + '/');
      if (!allowed || (request.documents || []).some(d => d !== parent && !d.startsWith(parent + '/'))) return fail(call, 7);
      const owner = generation; active.add(call); call.once('close', () => active.delete(call)); call.once('cancelled', () => { if (owner === generation) cancelled++; active.delete(call); });
      calls++; const deadline = call.getDeadline(); events.push({ mode, method: name, phase: 'request', deadlineRemainingMs: Number.isFinite(Number(deadline)) ? Number(deadline)-Date.now() : null });
      const target = name === 'RunQuery' || (mode === 'document-unavailable' && name === 'BatchGetDocuments');
      if (target && mode === 'hang') return; // No response: the public SDK deadline/cancellation must end it.
      if (target && ['query-unavailable','document-unavailable','query-invalid','query-denied'].includes(mode) && !injected) {
        injected++; const code = mode === 'query-invalid' ? 3 : mode === 'query-denied' ? 7 : 14;
        events.push({ mode, method: name, phase: 'fault', code }); return fail(call, code);
      }
      const stream = upstream.makeServerStreamRequest(def.path, def.requestSerialize, def.responseDeserialize,
        request, metadata(), { deadline: Date.now() + 10000 });
      let cut = false;
      stream.on('data', data => {
        if (cut) return;
        call.write(data);
        if (mode === 'cancel-after-row' && name === 'RunQuery' && data.document && !injected) { injected++; cut = true; stream.cancel(); return; }
        if (mode === 'partial-query' && name === 'RunQuery' && data.document && !injected) {
          injected++; cut = true; stream.cancel(); events.push({ mode, method: name, phase: 'fault-after-real-row', code: 14 });
          fail(call, 14);
        }
      });
      stream.on('end', () => { if (!cut) { active.delete(call); call.end(); } });
      stream.on('error', e => { if (!cut && !call.cancelled) fail(call, e.code); });
      call.once('cancelled', () => stream.cancel());
    };
    else handlers[name] = (call, callback) => {
      if (call.request.database !== database) return callback(Object.assign(Error('Demo only'), { code: 7 }));
      upstream.makeUnaryRequest(def.path, def.requestSerialize, def.responseDeserialize, call.request,
        metadata(), { deadline: Date.now() + 10000 }, callback);
    };
  }
  server.addService(service, handlers);
  port = await new Promise((resolve, reject) => server.bindAsync('127.0.0.1:0', grpc.ServerCredentials.createInsecure(), (e,p) => e ? reject(e) : resolve(p)));
});
test.afterEach(async () => {
  // Cleanup follows the recorded assertion outcome; it cannot satisfy a cancellation assertion.
  tearingDown = true;
  for (const call of [...active]) { events.push({ mode, phase: 'teardown-cleanup' }); fail(call, 1); }
  for (const app of apps.splice(1)) await deleteApp(app);
});
test.after(async () => {
  server?.forceShutdown(); upstream?.close(); process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
  if (base) await direct.recursiveDelete(base); for (const app of apps.splice(0)) await deleteApp(app);
  await fs.mkdir('test-results/phase3-reliability', { recursive: true });
  await fs.writeFile('test-results/phase3-reliability/streaming.json', JSON.stringify({
    kind: 'Firebase Admin public getFirestore/settings; synthetic proxy faults', transport,
    scope: results.length === 13 ? 'complete' : 'targeted subset',
    status: results.some(r => r.status !== 'PASS') ? 'FAIL' : results.length === 13 ? 'PASS' : 'PARTIAL', results, events,
  }, null, 2) + '\n');
});
function contract(name, fault, fn, timeout = 12000) {
  test(name, { timeout }, async t => {
    mode = fault; injected = 0; calls = 0; cancelled = 0; generation++; tearingDown = false;
    const row = { name, mode, status: 'RUNNING' }; results.push(row); const start = Date.now();
    const aborted = () => { row.status = 'CANCELLED'; };
    t.signal.addEventListener('abort', aborted, { once: true });
    try { await fn(row); row.status = t.signal.aborted ? 'CANCELLED' : 'PASS'; }
    catch (e) { row.status = t.signal.aborted ? 'CANCELLED' : 'FAIL'; row.error = { code: e.code, message: e.message }; throw e; }
    finally { t.signal.removeEventListener('abort', aborted); Object.assign(row, { calls, injected, cancelled, activeAtEnd: active.size, milliseconds: Date.now() - start }); }
  });
}
contract('document/getAll reads complete in requested order, including missing documents', 'normal', async () => {
  const db = client(); const read = await db.doc(base.path).get(); assert.equal(read.get('count'), 0);
  const all = await db.getAll(db.doc(base.path + '/ordered/f'), db.doc(base.path + '/ordered/a'), db.doc(base.path + '/ordered/missing'));
  assert.deepEqual(all.map(d => [d.id,d.exists]), [['f',true],['a',true],['missing',false]]);
});
contract('collection query and aggregate query complete with correct values', 'normal', async () => {
  const db = client(); assert.deepEqual(ids(await query(db).get()), expected); assert.equal((await query(db).count().get()).data().count, 6);
});
contract('pagination has no omissions/duplicates and terminates on an empty page', 'normal', async () => {
  const db = client(), seen = []; let last;
  for (let page = 0; page < 4; page++) { const q = last ? query(db).startAfter(last) : query(db); const s = await q.limit(2).get();
    seen.push(...ids(s)); if (s.empty) break; last = s.docs.at(-1); }
  assert.deepEqual(seen, expected); assert.equal(new Set(seen).size, 6);
});
contract('empty query/aggregate/stream terminate rather than hang', 'normal', async () => {
  const q = query(client()).where('n','>',100); assert.equal((await q.get()).empty,true); assert.equal((await q.count().get()).data().count,0);
  const rows=[]; for await(const d of q.stream()) rows.push(d.id); assert.deepEqual(rows,[]);
});
contract('ordinary query stream completes once with ordered unique rows', 'normal', async () => {
  const stream=query(client()).stream(), rows=[]; let ends=0; stream.on('end',()=>ends++);
  for await(const d of stream)rows.push(d.id); assert.deepEqual(rows,expected); assert.equal(ends,1);
});
for(const fault of ['document-unavailable','query-unavailable'])contract(fault+' retries a safe pre-response error',fault,async()=>{
  const db=client(); if(fault.startsWith('document'))assert.equal((await db.doc(base.path).get()).get('count'),0);else assert.deepEqual(ids(await query(db).get()),expected);
  assert.equal(injected,1); assert.equal(calls,2);
});
for(const [fault,code] of [['query-invalid',3],['query-denied',7]])contract(fault+' remains terminal',fault,async()=>{
  await assert.rejects(query(client()).get(), e=>e.code===code); assert.equal(injected,1); assert.equal(calls,1);
});
contract('partial-response query recovers complete ordered unique results', 'partial-query', async row => {
  const snapshot=await query(client()).get(); row.ids=ids(snapshot); assert.equal(injected,1); assert.deepEqual(row.ids,expected);
});
for(const [label,fault] of [['before-response','hang'],['after-real-row','cancel-after-row']])contract('stream cancellation '+label+' releases the upstream RPC',fault,async()=>{
  const stream=query(client()).stream(); stream.on('error',()=>{});
  const received = fault === 'hang' ? null : new Promise(resolve => stream.once('data', resolve));
  stream.resume();
  if (received) { const first = await received; assert.equal(first.id, 'a'); } else await until(()=>calls>0);
  const closed=new Promise(r=>stream.once('close',r)); stream.destroy(); await closed;
  await until(()=>cancelled>0 && active.size===0);
});
contract('public test deadline ends a hanging read and cleans its resources', 'hang', async () => {
  const db=client(true), pending=query(db).get(); pending.catch(()=>{});
  await until(()=>calls>0);
  const first=events.findLast(e=>e.mode==='hang'&&e.phase==='request');
  assert.ok(first.deadlineRemainingMs!==null && first.deadlineRemainingMs<=1000, 'public RPC budget must be present on the server request');
  const begun=Date.now(); await assert.rejects(pending,e=>e.code===4);
  assert.ok(Date.now()-begun<5000,'test-only 100ms RPC / 300ms GAX budget must bound the hanging read');
  await until(()=>active.size===0); assert.ok(cancelled>0); assert.equal((await direct.doc(base.path).get()).get('count'),0);
}, 12000);
