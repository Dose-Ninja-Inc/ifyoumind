// Run inside the Firestore emulator (firebase emulators:exec): reproduces Evaluation 4's first-run save failure with the
// real admin SDK, then shows that the fixed runner's result and per-case checkpoints persist. Simulated provider only.
const test = require('node:test');
const assert = require('node:assert/strict');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const E = require('../lib/assist/evaluation');
const { storable } = require('../lib/assist/evaluation-trigger');
const { EVAL_SUITE } = require('../lib/assist/eval-suite');
const { envelope } = require('./fixtures/assist-scenarios.cjs');
const GOLD = require('./fixtures/assist-gold.cjs');

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'emulator only');
initializeApp({ projectId: 'demo-ifyoumind' });
const db = getFirestore();

test('the first-run failure reproduces: an undefined usage field makes the whole save fail', async () => {
  const ref = db.doc('internalDecisionAssistantEval/repro');
  await ref.set({ state: 'running' });
  const outcome = { id: 'x', ok: false, usage: undefined, failures: ['envelope:not_completed'] };
  await assert.rejects(async () => ref.update({ state: 'complete', result: { outcomes: [outcome] } }), /Cannot use "undefined" as a Firestore value \(found in field "result.outcomes.`0`.usage"\)/);
  assert.equal((await ref.get()).data().state, 'running');   // nothing was stored
});

test('the fixed runner: every failure kind, a full result and every checkpoint persist', async () => {
  const ref = db.doc('internalDecisionAssistantEval/fixed');
  await ref.set({ state: 'running' });
  let i = 0;
  const send = async (url, init) => {
    if (url.endsWith('/responses/input_tokens')) return Response.json({ object: 'response.input_tokens', input_tokens: 1400 });
    i++;
    if (i === 2) return new Response('{"error":{"message":"rate limited"}}', { status: 429 });
    if (i === 3) return new Response('<html>oops</html>', { status: 503 });
    if (i === 4) throw new TypeError('fetch failed');
    if (i === 5) return new Response('{"status":"completed","output":[', { status: 200 });
    if (i === 6) return new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"st')); c.error(new Error('reset')); } }));
    if (i === 7) return Response.json({ status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' }, usage: { input_tokens: 1400, output_tokens: 800 }, output: [] });
    const q = JSON.parse(JSON.parse(init.body).input).QUESTION, c = EVAL_SUITE.find(x => x.inputs.question === q);
    return Response.json(envelope(GOLD[c.id] ?? GOLD['r1-medical'], { input_tokens: 1400, output_tokens: 200 }));
  };
  const result = storable(await E.runEvaluation('simulated', send, 97_000, undefined, {
    onPlan: async plan => { await ref.update({ plan: storable(plan) }); },
    onOutcome: async (k, o, spent) => { await ref.collection('outcomes').doc(String(k).padStart(2, '0')).set(storable({ ...o, spentMicroUsd: spent })); },
  }));
  await ref.update({ state: 'complete', result });
  const stored = (await ref.get()).data();
  assert.equal(stored.state, 'complete'); assert.equal(stored.result.outcomes.length, 68);
  assert.ok(stored.plan.planTotalMicroUsd <= E.EVAL_PLAN_MAX_MICRO_USD);
  const checkpoints = await ref.collection('outcomes').get();
  assert.equal(checkpoints.size, 68); assert.equal(result.checkpointFailures, 0);
  const kinds = stored.result.outcomes.slice(1, 7).map(o => o.transport.outcome + (o.transport.httpStatus ? '_' + o.transport.httpStatus : ''));
  assert.deepEqual(kinds, ['http_error_429', 'http_error_503', 'transport_error', 'ok', 'transport_error', 'ok']);
  assert.deepEqual(stored.result.summary.truncated, [EVAL_SUITE[6].id]);
  // No question text or provider text in what was stored.
  const json = JSON.stringify(stored) + JSON.stringify(checkpoints.docs.map(d => d.data()));
  for (const c of EVAL_SUITE) assert.equal(json.includes(c.inputs.question), false, c.id);
  for (const t of ['rate limited', 'oops', 'fetch failed']) assert.equal(json.includes(t), false, t);
});

test('a failure after some cases keeps every earlier checkpoint', async () => {
  const ref = db.doc('internalDecisionAssistantEval/partial');
  await ref.set({ state: 'running' });
  let i = 0;
  const send = async (url, init) => {
    if (url.endsWith('/responses/input_tokens')) return Response.json({ object: 'response.input_tokens', input_tokens: 1400 });
    i++;
    const q = JSON.parse(JSON.parse(init.body).input).QUESTION, c = EVAL_SUITE.find(x => x.inputs.question === q);
    return Response.json(envelope(GOLD[c.id] ?? GOLD['r1-medical'], { input_tokens: 1400, output_tokens: 200 }));
  };
  // The final save is made to fail (as if the instance died); the 68 checkpoints already written remain.
  await E.runEvaluation('simulated', send, 97_000, undefined, { onOutcome: async (k, o, spent) => { await ref.collection('outcomes').doc(String(k).padStart(2, '0')).set(storable({ ...o, spentMicroUsd: spent })); } });
  await assert.rejects(async () => ref.update({ state: 'complete', result: { bad: undefined } }));
  assert.equal((await ref.collection('outcomes').get()).size, 68);
});

test('founder-only assistant quota: written only to the dedicated ai-assistant database, never the default one', async () => {
  const R = require('../lib/assist/assist-request');
  const { getFirestore: named } = require('firebase-admin/firestore');
  const quota = named('ai-assistant'), main = getFirestore();
  process.env.ASSIST_QUOTA_DATABASE = 'ai-assistant';
  try {
    assert.equal(await R.reserveAssist('founder-uid', new Date('2026-12-01T10:00:00Z')), true);
    assert.equal((await quota.doc('internalDecisionAssistant/global').get()).data().dayCount, 1);
    assert.equal((await main.collection('internalDecisionAssistant').get()).size, 0, 'nothing in the (default) database');
    const users = (await quota.collection('internalDecisionAssistant').get()).docs.map(d => d.id);
    assert.ok(users.some(id => /^user-[0-9a-f]{64}$/.test(id)) && !users.some(id => id.includes('founder-uid')), 'hashed uid only');
  } finally { delete process.env.ASSIST_QUOTA_DATABASE; }
});
