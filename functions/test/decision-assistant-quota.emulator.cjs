// Run inside the Firestore emulator: the real transaction under concurrent requests, with the founder allowance.
//   npx firebase emulators:exec --project demo-ifyoumind --only firestore "node --test functions/test/decision-assistant-quota.emulator.cjs"
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const R = require('../lib/assist/assist-request');

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'emulator only');
initializeApp({ projectId: 'demo-ifyoumind' });
// The dedicated quota database, as in production.
Object.assign(process.env, { ASSIST_QUOTA_DATABASE: 'ai-assistant', DECISION_ASSISTANT_ENROLLMENT: 'founder-uid,other-uid', DECISION_ASSISTANT_FOUNDER: 'founder-uid' });
const col = getFirestore('ai-assistant').collection('internalDecisionAssistant');
const userDoc = uid => col.doc('user-' + createHash('sha256').update(uid).digest('hex'));
const now = new Date('2026-11-30T16:00:00Z');
test.after(async () => { for (const d of await col.listDocuments()) await d.delete(); });

// A burst may be refused by transaction contention (it then reserves nothing); it must never be granted past the limit.
async function burst(uid, size) {
  const results = await Promise.allSettled(Array.from({ length: size }, () => R.reserveAssist(uid, now)));
  return results.filter(r => r.status === 'fulfilled' && r.value === true).length;
}
async function fill(uid) { let n = 0; while (await R.reserveAssist(uid, now)) { n++; assert.ok(n <= 60, 'runaway'); } return n; }

test('from six already used, concurrent requests give the founder at most fourteen more and keep the history', async () => {
  await col.doc('global').set({ day: '2026-11-30', month: '2026-11', dayCount: 6, monthCount: 6, reservedMicroUsd: 9_600 });
  await userDoc('founder-uid').set({ day: '2026-11-30', count: 6 });
  const granted = await burst('founder-uid', 40);
  assert.ok(granted >= 1 && granted <= 14, String(granted));
  assert.equal((await userDoc('founder-uid').get()).data().count, 6 + granted);   // every grant counted exactly once
  assert.equal(granted + await fill('founder-uid'), 14);
  assert.equal((await userDoc('founder-uid').get()).data().count, 20);
  const g = (await col.doc('global').get()).data();
  assert.deepEqual([g.dayCount, g.monthCount, g.reservedMicroUsd], [20, 20, 20 * 2_500]);
});

test('another enrolled person still gets six, even under concurrency', async () => {
  const granted = await burst('other-uid', 20);
  assert.ok(granted <= 6, String(granted));
  assert.equal(granted + await fill('other-uid'), 6);
});

test('nothing is written to the default database', async () => {
  assert.equal((await getFirestore().collection('internalDecisionAssistant').get()).size, 0);
});

test('the monthly spending cap stops the founder too, with allowance left', async () => {
  await col.doc('global').set({ day: '2026-11-30', month: '2026-11', dayCount: 0, monthCount: 398 });
  await userDoc('founder-uid').set({ day: '2026-11-29', count: 20 });
  const granted = await burst('founder-uid', 20);
  assert.ok(granted <= 2, String(granted));
  assert.equal(granted + await fill('founder-uid'), 2);
  assert.equal((await col.doc('global').get()).data().reservedMicroUsd, 1_000_000);
});
