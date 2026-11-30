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
const db = getFirestore(app);
const CONSENT = 'decision-assistant-v1';
const created = [];
after(async () => { for (const f of created) await cleanupFixture(f).catch(() => {}); });

async function founder() {
  await cleanupFixtureByEmail('t90-assist-founder.integration@qa.ifyoumind.test').catch(() => {});
  const f = await createFixture('T90-assist-founder', { runId: 'integration' }); created.push(f); return f;
}
const examples = async token => (await callable('assistPreviewExamples', {}, token)).result.examples;

test('end to end: read, correct, answer, revise — one model call per question, none for answers or corrections', async () => {
  await db.recursiveDelete(db.collection('internalDecisionAssistant'));
  const f = await founder();
  const ex = await examples(f.idToken);
  assert.equal(ex.length, 8);
  const yoga = ex.find(e => e.id === 'b5-per-use-no-usage'), inputs = { question: yoga.question, context: yoga.context, pasted: yoga.pasted };
  // No consent: refused before anything happens.
  assert.equal((await callable('assistDecision', inputs, f.idToken)).error, 'INVALID_ARGUMENT');
  const first = (await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result;
  assert.equal(first.state, 'ok'); assert.equal(first.preview, 'simulated'); assert.equal(first.analysis.clarification.kind, 'usage');
  const answer = { kind: 'usage', option: first.analysis.clarification.option, amount: 6, period: 'month' };
  const next = (await callable('assistDecision', { consent: CONSENT, ...inputs, frame: first.frame, answers: [answer] }, f.idToken)).result;
  assert.equal(next.analysis.conclusion[0], 'On cost, yoga drop-in is about $360 a year cheaper than monthly membership.');
  const corrected = (await callable('assistDecision', { consent: CONSENT, ...inputs, frame: first.frame, answers: [answer], corrections: [{ field: 'current', option: 'member' }, { field: 'kind', value: 'add_or_switch' }, { field: 'intent', value: 'replace' }] }, f.idToken)).result;
  assert.equal(corrected.corrected.kind, 'add_or_switch'); assert.equal(corrected.corrected.current, 'member'); assert.deepEqual(corrected.refusedCorrections, []);
  assert.match(corrected.analysis.conclusion.join(' '), /Replacing monthly membership with yoga drop-in would save about \$360 a year/);
  // Only one reservation was taken (the first reading); answers and corrections are free.
  const user = (await db.collection('internalDecisionAssistant').get()).docs.filter(d => d.id.startsWith('user-'));
  assert.equal(user.length, 1); assert.equal(user[0].data().count, 1);
  // Nothing the person typed is stored: only counters under a hashed uid.
  const stored = JSON.stringify((await db.collection('internalDecisionAssistant').get()).docs.map(d => [d.id, d.data()]));
  for (const t of [yoga.question, yoga.context, 'yoga', f.uid, f.email].filter(Boolean)) assert.equal(stored.includes(t), false, t);
  // A question the simulated model doesn't know: one question back, not "unavailable".
  const other = (await callable('assistDecision', { consent: CONSENT, question: 'Should I learn the cello or the violin?', context: '', pasted: '' }, f.idToken)).result;
  assert.equal(other.state, 'ok'); assert.equal(other.analysis.route, 'clarify'); assert.equal(other.frame, null);
  // A legal question is routed to a professional.
  const legal = ex.find(e => e.id === 'b13-legal');
  const routed = (await callable('assistDecision', { consent: CONSENT, question: legal.question, context: legal.context, pasted: legal.pasted }, f.idToken)).result;
  assert.equal(routed.analysis.route, 'professional');
});

test('limits: six new questions per person per day, then "limit"; follow-ups keep working', async () => {
  await db.recursiveDelete(db.collection('internalDecisionAssistant'));
  const f = await founder(), ex = await examples(f.idToken), e = ex[1], inputs = { question: e.question, context: e.context, pasted: e.pasted };
  let last;
  for (let i = 0; i < 6; i++) { last = (await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result; assert.equal(last.state, 'ok', String(i)); }
  assert.deepEqual((await callable('assistDecision', { consent: CONSENT, ...inputs }, f.idToken)).result, { state: 'limit', preview: 'simulated' });
  const follow = (await callable('assistDecision', { consent: CONSENT, ...inputs, frame: last.frame, corrections: [{ field: 'intent', value: 'keep' }] }, f.idToken)).result;
  assert.equal(follow.state, 'ok');
  const g = (await db.doc('internalDecisionAssistant/global').get()).data();
  assert.equal(g.dayCount, 6); assert.equal(g.reservedMicroUsd, 6 * 1600);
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
