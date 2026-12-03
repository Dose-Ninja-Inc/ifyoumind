'use strict';
// New research journey only: actual persistent quota transactions, synthetic identity/documents, zero providers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { initializeApp, deleteApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^127\.0\.0\.1:\d+$/);
assert.equal(process.env.GCLOUD_PROJECT, 'demo-ifyoumind');
for (const key of ['GOOGLE_APPLICATION_CREDENTIALS', 'OPENAI_API_KEY', 'GOOGLE_OAUTH_ACCESS_TOKEN']) assert.equal(process.env[key], undefined, 'credentials forbidden');
const app = initializeApp({ projectId: 'demo-ifyoumind' });
const db = getFirestore('ai-assistant'), col = db.collection('internalDecisionAssistant');
const { researchPreviewRequest: handle } = require('../lib/assist/research-request');
const { researchConversation: run } = require('../lib/assist/research-conversation');
const { reserveWeightedQuota: reserve } = require('../lib/assist/persistent-quota');
const { mockedResearchProvider } = require('../lib/preview/research-provider');
const now = Date.parse('2026-12-03T18:00:00Z');
const env = { FUNCTIONS_EMULATOR: 'true', GCLOUD_PROJECT: 'demo-ifyoumind', FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST,
  DECISION_ASSISTANT_LOCAL_PREVIEW: 'true', DECISION_ASSISTANT_RESEARCH_PREVIEW: 'true', DECISION_ASSISTANT_LOCAL_EMAILS: 'synthetic@example.test', DECISION_ASSISTANT_FOUNDER: 'synthetic' };
const auth = { uid: 'synthetic', token: { email: 'synthetic@example.test', email_verified: true } };
const data = () => ({ consent: 'decision-assistant-v1', actionId: 'membership', question: 'Is SELECT worth adding if I already have FoundersCard Elite?',
  context: 'I have FoundersCard Elite at a locked-in rate of $595 a year. I rarely travel.', pasted: '' });
const request = () => ({ auth, data: data() });
const state = async () => (await col.doc('global').get()).data();
const grant = async req => {
  const result = await handle(req, env, () => now); assert.equal(result.state, 'consent_required');
  return { ...req, data: { ...req.data, research: { consent: result.consentPreview.consent, confirmedQueries: result.consentPreview.queries.map(q => q.query) } } };
};
test.beforeEach(async () => { await db.recursiveDelete(col); });
test.after(async () => { await db.recursiveDelete(col); await deleteApp(app); });
test('complete consented handler journey, correction and exact persistent receipt accounting', async () => {
  const first = request(), preview = await handle(first, env, () => now);
  assert.equal((await col.get()).size, 0);
  const permitted = await grant(first), answer = await handle(permitted, env, () => now);
  assert.equal(answer.state, 'ok'); assert.equal(answer.calculation.mode, 'add');
  assert.match(answer.calculation.statements.join(' '), /\$300/);
  assert.equal((await state()).reservedMicroUsd, 25000); assert.equal((await state()).monthCount, 1);
  const correction = { auth, data: { ...data(), actionId: 'corrected', question: 'Actually FoundersCard Elite is $650 a year. Is SELECT worth adding?',
    history: [{ question: first.data.question, understood: answer.answer.understood }] } };
  const correctedRequest = await grant(correction);
  const corrected = await handle(correctedRequest, env, () => now);
  assert.equal(corrected.state, 'ok'); assert.match(corrected.calculation.statements.join(' '), /\$350/);
  assert.equal((await state()).reservedMicroUsd, 50000); assert.equal((await state()).monthCount, 2);
  assert.equal((await getFirestore().collection('internalDecisionAssistant').get()).size, 0);
  const persisted = JSON.stringify((await col.get()).docs.map(d => d.data()));
  assert.doesNotMatch(persisted, /FoundersCard|SELECT|595|650|synthetic@example|question|context|membership/);
  if (process.env.RESEARCH_2B_RECEIPT) fs.writeFileSync(process.env.RESEARCH_2B_RECEIPT, JSON.stringify({
    mode: 'controlled_mock', liveRequests: 0, actualApiSpend: 0,
    conversation: [{ user: first.data, assistant: preview }, { user: permitted.data, assistant: answer }, { user: correctedRequest.data, assistant: corrected }],
    persistentQuota: await state(),
  }, null, 2) + '\n');
});
test('concurrent same action executes once through persistent replay protection', async () => {
  const req = await grant(request());
  const results = await Promise.all([handle(req, env, () => now), handle(req, env, () => now), handle(req, env, () => now)]);
  assert.equal(results.filter(r => r.state === 'ok').length, 1);
  assert.equal(results.filter(r => r.state === 'limit').length, 2);
  assert.equal((await state()).monthCount, 1); assert.equal((await state()).reservedMicroUsd, 25000);
});
test('shared monthly cap stops research and ordinary reservations without a second budget pool', async () => {
  await col.doc('global').set({ day: '2026-12-03', month: '2026-12', dayCount: 0, monthCount: 1, reservedMicroUsd: 975000, quotaVersion: 2 });
  const req = await grant(request());
  assert.equal((await handle(req, env, () => now)).state, 'ok'); assert.equal((await state()).reservedMicroUsd, 1000000);
  assert.equal(await reserve('synthetic', 'ordinary', 'ordinary', true, new Date(now)), false);
  assert.equal((await handle({ ...req, data: { ...req.data, actionId: 'over' } }, env, () => now)).state, 'limit');
  assert.equal((await state()).monthCount, 2);
});
test('provider failure retains persistent reservation; replay never triggers another provider attempt', async () => {
  const req = await grant(request()); let retrieves = 0;
  const provider = mockedResearchProvider(() => now, 'failure'), original = provider.retrieve;
  provider.retrieve = async (...args) => { retrieves++; return original(...args); };
  const deps = { actor: { uid: 'synthetic', authenticated: true, emailVerified: true, enrolled: true, founder: true }, provider, now: () => now,
    reserve: (uid, id, founder, date) => reserve(uid, id, 'research', founder, date) };
  assert.equal((await run(req.data, deps)).state, 'unavailable');
  assert.equal((await run(req.data, deps)).state, 'limit'); assert.equal(retrieves, 1);
  assert.equal((await state()).reservedMicroUsd, 25000);
});
test('legacy ordinary receipt prevents cross-kind research replay', async () => {
  assert.equal(await reserve('synthetic', 'membership', 'ordinary', true, new Date(now)), true);
  const req = await grant(request()); assert.equal((await handle(req, env, () => now)).state, 'limit');
  assert.equal((await state()).reservedMicroUsd, 2500); assert.equal((await state()).monthCount, 1);
});
test('production/non-demo/disabled/unverified/unallowlisted requests never write', async () => {
  for (const change of [{ FUNCTIONS_EMULATOR: 'false' }, { GCLOUD_PROJECT: 'ifyoumind-473fe' }, { DECISION_ASSISTANT_RESEARCH_PREVIEW: 'false' },
    { FIRESTORE_EMULATOR_HOST: '' }, { DECISION_ASSISTANT_LOCAL_EMAILS: '' }]) assert.equal((await handle(request(), { ...env, ...change }, () => now)).state, 'disabled');
  assert.equal((await handle({ ...request(), auth: undefined }, env, () => now)).state, 'disabled');
  assert.equal((await handle({ ...request(), auth: { ...auth, token: { ...auth.token, email_verified: false } } }, env, () => now)).state, 'disabled');
  assert.equal((await col.get()).size, 0);
});
