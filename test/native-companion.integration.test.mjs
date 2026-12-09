// Real demo emulator boundary, simulated native Responses provider. Never calls OpenAI.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { callable, createFixture, cleanupFixture, cleanupFixtureByEmail } from '../e2e/support/fixtures.mjs';
import { assertEmulatorEnv } from '../e2e/support/emulator-guard.mjs';
assertEmulatorEnv();
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: 'demo-ifyoumind' }, 'native-it'), 'ai-assistant');
const made = [];
after(async () => { for (const f of made) await cleanupFixture(f); });
const data = e => ({ consent: 'decision-assistant-v1', question: e.question, context: e.context, pasted: e.pasted });

test('native demo: all five acceptance paths, existing access/quota/privacy boundary', async () => {
  await db.recursiveDelete(db.collection('internalDecisionAssistant'));
  await cleanupFixtureByEmail('t90-assist-founder.integration@qa.ifyoumind.test').catch(() => {});
  const f = await createFixture('T90-assist-founder', { runId: 'integration' }); made.push(f);
  const examples = (await callable('assistPreviewExamples', {}, f.idToken)).result.examples;
  assert.equal(examples.length, 4); assert.ok(examples.every(e => e.id.startsWith('native-')));
  const cost = examples.find(e => e.id === 'native-cost');
  assert.equal((await callable('assistDecision', data(cost))).error, 'UNAUTHENTICATED');
  assert.equal((await callable('assistDecision', { ...data(cost), consent: 'bad' }, f.idToken)).error, 'INVALID_ARGUMENT');
  const other = await createFixture('T92-assist-other'); made.push(other);
  assert.equal((await callable('assistDecision', data(cost), other.idToken)).result.state, 'disabled');
  const unverified = await createFixture('T91-assist-unverified', { verified: false }); made.push(unverified);
  assert.equal((await callable('assistDecision', data(cost), unverified.idToken)).error, 'PERMISSION_DENIED');
  const answers = new Map();
  for (const e of examples) {
    const r = (await callable('assistDecision', data(e), f.idToken)).result;
    assert.equal(r.state, 'ok', e.id); assert.equal(r.preview, 'simulated'); assert.ok(r.answer.localContext);
    assert.equal(r.usage.toolInvocations, e.id === 'native-cost' ? 1 : 0); answers.set(e.id, r.answer);
  }
  const initial = answers.get('native-cost');
  const corrected = (await callable('assistDecision', { ...data(cost), question: 'Actually Fiber is $80 a month.',
    history: [{ question: cost.question, understood: initial.understood, localContext: initial.localContext }] }, f.idToken)).result;
  assert.equal(corrected.state, 'ok'); assert.match(corrected.answer.answer[0], /\$120/); assert.doesNotMatch(corrected.answer.answer.join(' '), /\$240/);
  const mac = examples.find(e => e.id === 'native-macbook'), first = answers.get(mac.id);
  const workload = (await callable('assistDecision', { ...data(mac), question: 'Actually I now do video editing every day.',
    history: [{ question: mac.question, understood: first.understood, localContext: first.localContext }] }, f.idToken)).result;
  assert.equal(workload.state, 'ok'); assert.match(workload.answer.answer[0], /changes my view/);
  assert.equal((await callable('assistDecision', data(cost), f.idToken)).result.state, 'limit');
  const snapshot = await db.collection('internalDecisionAssistant').get();
  const stored = JSON.stringify(snapshot.docs.map(d => [d.id, d.data()]));
  for (const sensitive of ['Cable', 'Fiber', 'MacBook', 'SELECT', 'video editing', f.uid, f.email, 'localContext']) assert.equal(stored.includes(sensitive), false);
  assert.equal((await db.doc('internalDecisionAssistant/global').get()).data().reservedMicroUsd, 6 * 2500);
});
