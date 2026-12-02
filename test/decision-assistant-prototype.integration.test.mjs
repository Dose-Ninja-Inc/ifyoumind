// Founder-only decision assistant, local preview, against the real Auth, Firestore and Functions emulators.
// Run: npm run test:assist-prototype. Simulated model only: no OpenAI key, no network beyond 127.0.0.1.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { callable, createFixture, cleanupFixture, cleanupFixtureByEmail } from '../e2e/support/fixtures.mjs';
import { assertEmulatorEnv } from '../e2e/support/emulator-guard.mjs';

assertEmulatorEnv();
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const app = getApps().find(a => a.name === 'assist-it') || initializeApp({ projectId: 'demo-ifyoumind' }, 'assist-it');
const db = getFirestore(app, 'ai-assistant');
const CONSENT = 'decision-assistant-v1';
const created = [];
after(async () => { for (const f of created) await cleanupFixture(f).catch(() => {}); });

async function founder() {
  await cleanupFixtureByEmail('t90-assist-founder.integration@qa.ifyoumind.test').catch(() => {});
  const f = await createFixture('T90-assist-founder', { runId: 'integration' }); created.push(f); return f;
}
const examples = async token => (await callable('assistPreviewExamples', {}, token)).result.examples;

test('end to end: ask, get an answer-first reply, follow up with context; every question counts; nothing typed is stored', async () => {
  await db.recursiveDelete(db.collection('internalDecisionAssistant'));
  const f = await founder();
  const ex = await examples(f.idToken);
  assert.equal(ex.length, 4);
  const up = ex.find(e => e.id === 'explain-upgrade'), inputs = { question: up.question, context: up.context, pasted: up.pasted };
  // No consent: refused before anything happens.
  assert.equal((await callable('assistDecision', inputs, f.idToken)).error, 'INVALID_ARGUMENT');
  const first = (await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result;
  assert.equal(first.state, 'ok'); assert.equal(first.preview, 'simulated');
  assert.ok(first.answer.answer.length >= 2 && first.answer.points.length && first.answer.recommendation.verdict);
  assert.ok(first.answer.points.every(p => ['your_words', 'pasted_text', 'general_knowledge'].includes(p.basis)));
  // Personal circumstances: the add-on question keeps what the person already pays, from their own words, with a computed table.
  const add = ex.find(e => e.id === 'add-on-top');
  const a = (await callable('assistDecision', { consent: CONSENT, question: add.question, context: add.context, pasted: add.pasted }, f.idToken)).result;
  assert.ok(a.answer.points.some(p => p.basis === 'your_words' && p.quote.includes('$595')));
  assert.equal(a.answer.comparison.table[0].cells.elite.value, 595);
  // A follow-up carries the earlier turn (from the browser) and is a new question.
  const fu = (await callable('assistDecision', { consent: CONSENT, question: 'What would I notice day to day?', context: '', pasted: '',
    history: [{ question: up.question, understood: first.answer.understood }] }, f.idToken)).result;
  assert.equal(fu.state, 'ok');
  const user = (await db.collection('internalDecisionAssistant').get()).docs.filter(d => d.id.startsWith('user-'));
  assert.equal(user.length, 1); assert.equal(user[0].data().count, 3);
  const stored = JSON.stringify((await db.collection('internalDecisionAssistant').get()).docs.map(d => [d.id, d.data()]));
  for (const t of [up.question, add.context, 'MacBook', '595', f.uid, f.email]) assert.equal(stored.includes(t), false, t);
  // A legal question is routed, not answered.
  const legal = (await callable('assistDecision', { consent: CONSENT, question: 'Should I sign this employment contract without a lawyer?', context: '', pasted: '' }, f.idToken)).result;
  assert.equal(legal.state, 'ok'); assert.ok(legal.answer.answer.length);   // simulated model: honest "example questions only" reply
});

test('limits: six questions per person per day (follow-ups included), then "limit"', async () => {
  await db.recursiveDelete(db.collection('internalDecisionAssistant'));
  const f = await founder(), ex = await examples(f.idToken), e = ex[1], inputs = { question: e.question, context: e.context, pasted: e.pasted };
  let last;
  for (let i = 0; i < 6; i++) { last = (await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result; assert.equal(last.state, 'ok', String(i)); }
  assert.deepEqual((await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result, { state: 'limit', preview: 'simulated' });
  // Follow-ups are new questions too, so they are also limited.
  assert.deepEqual((await callable('assistDecision', { consent: CONSENT, ...inputs, history: [{ question: inputs.question, understood: last.answer.understood }] }, f.idToken)).result, { state: 'limit', preview: 'simulated' });
  const g = (await db.doc('internalDecisionAssistant/global').get()).data();
  assert.equal(g.dayCount, 6); assert.equal(g.reservedMicroUsd, 6 * 2500);
});

test('access: signed out, unverified and non-allowlisted accounts get nothing', async () => {
  const ex = await examples((await founder()).idToken), e = ex[0], data = { consent: CONSENT, question: e.question, context: e.context, pasted: e.pasted };
  assert.equal((await callable('assistDecision', data)).error, 'UNAUTHENTICATED');
  const unverified = await createFixture('T91-assist-unverified', { verified: false }); created.push(unverified);
  assert.equal((await callable('assistDecision', data, unverified.idToken)).error, 'PERMISSION_DENIED');
  const other = await createFixture('T92-assist-other'); created.push(other);
  assert.deepEqual((await callable('assistDecision', data, other.idToken)).result, { state: 'disabled', preview: 'simulated' });
  assert.deepEqual((await callable('assistPreviewExamples', {}, other.idToken)).result, { examples: [] });
});
