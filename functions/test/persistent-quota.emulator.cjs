// Demo-only real Firestore transactions, no Auth/provider credentials, cloud fallback or model requests.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { initializeApp, deleteApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
assert.match(process.env.FIRESTORE_EMULATOR_HOST || '', /^127\.0\.0\.1:\d+$/, 'loopback emulator required');
assert.equal(process.env.GCLOUD_PROJECT, 'demo-ifyoumind', 'demo project required');
const app = initializeApp({ projectId: 'demo-ifyoumind' });
const db = getFirestore('ai-assistant'), col = db.collection('internalDecisionAssistant');
const { reserveWeightedQuota: reserve } = require('../lib/assist/persistent-quota');
const R = require('../lib/assist/assist-request');
const now = new Date('2026-12-02T20:00:00Z');
Object.assign(process.env, { ASSIST_QUOTA_DATABASE: 'ai-assistant', DECISION_ASSISTANT_FOUNDER: 'founder', DECISION_ASSISTANT_ENROLLMENT: 'founder,other' });
const user = uid => col.doc('user-' + createHash('sha256').update(uid).digest('hex'));
const state = async () => (await col.doc('global').get()).data();
const count = async () => (await col.get()).size;
const globalState = (extra = {}) => ({ day: '2026-12-02', month: '2026-12', dayCount: 0, monthCount: 0, ...extra });
const burst = async jobs => {
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === 'rejected') assert.equal(r.reason.code, 10, 'only bounded transaction contention may reject');
  return results.filter(r => r.status === 'fulfilled' && r.value).length;
};
test.beforeEach(async () => { await db.recursiveDelete(col); });
test.after(async () => { await db.recursiveDelete(col); await deleteApp(app); });
test('migrates lower-rate legacy balance without resetting counts or unrelated metadata', async () => {
  await col.doc('global').set(globalState({ dayCount: 6, monthCount: 6, reservedMicroUsd: 9600, retained: 'legacy' }));
  await user('founder').set({ day: '2026-12-02', count: 6, retained: 'legacy' });
  assert.equal(await R.reserveAssist('founder', now, 'migrate'), true);
  assert.deepEqual(await state(), globalState({ dayCount: 7, monthCount: 7, reservedMicroUsd: 17500, quotaVersion: 2, retained: 'legacy' }));
  assert.deepEqual((await user('founder').get()).data(), { day: '2026-12-02', count: 7, retained: 'legacy' });
});
test('missing legacy spend derives conservatively from count; ordinary respects weighted research balance', async () => {
  await col.doc('global').set(globalState({ monthCount: 390 }));
  assert.equal(await reserve('founder', 'last-research', 'research', true, now), true);
  assert.equal((await state()).reservedMicroUsd, 1000000);
  assert.equal(await R.reserveAssist('founder', now, 'over'), false);
  assert.equal((await state()).monthCount, 391); assert.equal(await count(), 3);
});
test('concurrent mixed reservations stop exactly at shared spending headroom', async () => {
  await col.doc('global').set(globalState({ monthCount: 39, reservedMicroUsd: 975000 }));
  const granted = await burst(Array.from({ length: 6 }, (_, i) => reserve('person' + i, 'mixed', i % 2 ? 'ordinary' : 'research', false, now)));
  assert.ok(granted >= 1); const g = await state(); assert.ok(g.reservedMicroUsd <= 1000000);
  const docs = (await col.get()).docs, receipts = docs.filter(d => d.id.startsWith('reservation-'));
  assert.equal(receipts.length, granted); assert.equal(g.monthCount, 39 + granted);
  assert.equal(g.reservedMicroUsd, 975000 + receipts.reduce((n, d) => n + d.data().reservedMicroUsd, 0));
  const usedByPeople = docs.filter(d => d.id.startsWith('user-')).reduce((n, d) => n + d.data().count, 0);
  assert.equal(usedByPeople, granted);
  // Fill any ordinary headroom left by contention, then prove neither weight can pass the ceiling.
  let i = 0; while (await reserve('fill' + i, 'fill', 'ordinary', false, now)) { assert.ok(++i <= 10); }
  assert.equal((await state()).reservedMicroUsd, 1000000);
  assert.equal(await reserve('founder', 'over', 'research', true, now), false);
});
test('concurrent duplicate IDs reserve once, survive month rollover and cannot change action kind', async () => {
  assert.equal(await burst(Array.from({ length: 5 }, () => reserve('founder', 'same', 'research', true, now))), 1);
  assert.equal(await R.reserveAssist('founder', now, 'same'), false);
  assert.equal(await reserve('founder', 'same', 'research', true, new Date('2027-01-01T00:00:00Z')), false);
  assert.equal((await state()).reservedMicroUsd, 25000); assert.equal((await state()).monthCount, 1);
  assert.equal(await reserve('other', 'same', 'ordinary', false, now), true, 'IDs are scoped to identity');
});
test('ordinary wrapper preserves founder and ordinary daily limits under contention', async () => {
  await col.doc('global').set(globalState({ dayCount: 24, monthCount: 24, reservedMicroUsd: 24 * 2500 }));
  await user('founder').set({ day: '2026-12-02', count: 19 });
  await user('other').set({ day: '2026-12-02', count: 5 });
  assert.equal(await burst(Array.from({ length: 3 }, (_, i) => R.reserveAssist('founder', now, 'f' + i))), 1);
  assert.equal(await burst(Array.from({ length: 3 }, (_, i) => R.reserveAssist('other', now, 'o' + i))), 1);
  assert.equal((await user('founder').get()).data().count, 20);
  assert.equal((await user('other').get()).data().count, 6);
  assert.equal((await state()).dayCount, 26);
});
test('global day/month limits, invalid balances and future dates deny without partial writes', async () => {
  for (const extra of [{ dayCount: 50 }, { monthCount: 600 }, { month: '2027-01' }, { day: '2027-01-01' },
    { monthCount: 1, reservedMicroUsd: -1 }, { monthCount: 1, quotaVersion: 2, reservedMicroUsd: 100 },
    { monthCount: 1, quotaVersion: 2 }, { month: 'invalid' }, { day: '', dayCount: 2 }, { quotaVersion: 99 }]) {
    await db.recursiveDelete(col); const original = globalState(extra); await col.doc('global').set(original);
    assert.equal(await reserve('founder', 'invalid', 'ordinary', true, now), false, JSON.stringify(extra));
    assert.deepEqual(await state(), original); assert.equal(await count(), 1);
  }
});
test('new day preserves weighted monthly spend; new month resets only period counters', async () => {
  await col.doc('global').set(globalState({ dayCount: 2, monthCount: 2, reservedMicroUsd: 50000, quotaVersion: 2 }));
  await user('founder').set({ day: '2026-12-02', count: 2 });
  assert.equal(await R.reserveAssist('founder', new Date('2026-12-03T00:00:00Z'), 'day'), true);
  assert.deepEqual([ (await state()).dayCount, (await state()).monthCount, (await state()).reservedMicroUsd ], [1, 3, 52500]);
  assert.equal(await reserve('founder', 'month', 'research', true, new Date('2027-01-01T00:00:00Z')), true);
  assert.deepEqual([ (await state()).dayCount, (await state()).monthCount, (await state()).reservedMicroUsd ], [1, 1, 25000]);
});
test('named database and hashed content-free receipts; legacy calls without IDs still work', async () => {
  assert.equal(await R.reserveAssist('founder', now), true); assert.equal(await R.reserveAssist('founder', now), true);
  const docs = (await col.get()).docs;
  assert.equal(docs.filter(d => d.id.startsWith('reservation-')).length, 2);
  const stored = JSON.stringify(docs.map(d => [d.id, d.data()]));
  assert.doesNotMatch(stored, /founder|question|context|pasted/);
  assert.equal((await getFirestore().collection('internalDecisionAssistant').get()).size, 0);
  process.env.ASSIST_QUOTA_DATABASE = '(default)';
  try { assert.equal(await R.reserveAssist('founder', now), false); }
  finally { process.env.ASSIST_QUOTA_DATABASE = 'ai-assistant'; }
  assert.equal(await count(), 4);
});
test('handler auth/consent/enrollment checks precede reservation; replay never invokes generation twice', async () => {
  let generated = 0, attempted = 0;
  const auth = { uid: 'founder', token: { email_verified: true } };
  const data = { consent: 'decision-assistant-v1', question: 'Should I keep my membership?', context: '', pasted: '', actionId: 'handler' };
  const deps = { enabled: () => true, readKey: () => 'offline-unused',
    reserve: async (uid, id) => { attempted++; return R.reserveAssist(uid, now, id); },
    generate: async () => { generated++; return { view: R.NEED_MORE, usage: {} }; } };
  for (const request of [{ data }, { auth: { uid: 'founder', token: {} }, data }, { auth, data: { ...data, consent: 'yes' } }, { auth, data: { ...data, actionId: '../private' } }])
    await assert.rejects(R.assistDecisionRequest(request, deps));
  assert.equal((await R.assistDecisionRequest({ auth, data }, { ...deps, enabled: () => false })).state, 'disabled');
  assert.equal(attempted, 0); assert.equal(await count(), 0);
  assert.equal((await R.assistDecisionRequest({ auth, data }, deps)).state, 'ok');
  assert.equal((await R.assistDecisionRequest({ auth, data }, deps)).state, 'limit');
  assert.equal(generated, 1); assert.equal((await state()).monthCount, 1);
});
