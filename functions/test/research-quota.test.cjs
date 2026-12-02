const { test } = require('node:test');
const assert = require('node:assert/strict');
const { OfflineResearchQuota, nextWeightedQuota } = require('../lib/assist/research-quota');
const now = new Date('2026-12-02T20:00:00Z');
const actor = { uid: 'offline', authenticated: true, emailVerified: true, enrolled: true, founder: true };
test('ordinary and research reserve weighted amounts from one existing pool', async () => {
  const q = new OfflineResearchQuota();
  assert.equal(await q.reserve(actor, 'ordinary', 'ordinary', now), true);
  assert.equal(await q.reserve(actor, 'research', 'research', now), true);
  assert.equal(q.snapshot().reservedMicroUsd, 27500); assert.equal(q.snapshot().monthCount, 2);
  assert.equal(q.gate(actor, now).remainingMicroUsd, 972500);
});
test('legacy counters conservatively consume ordinary reservations; invalid and future counters fail closed', () => {
  const s = { day: '2026-12-02', month: '2026-12', dayCount: 0, monthCount: 390 };
  assert.equal(nextWeightedQuota(s, now, true, 'research').global.reservedMicroUsd, 1000000);
  assert.equal(nextWeightedQuota({ ...s, reservedMicroUsd: 390 * 1600 }, now, true, 'research').global.reservedMicroUsd, 1000000);
  assert.equal(nextWeightedQuota({ ...s, monthCount: 391 }, now, true, 'research'), null);
  for (const extra of [{ reservedMicroUsd: -1 }, { reservedMicroUsd: 1, quotaVersion: 2 }, { quotaVersion: 2 }, { quotaVersion: 99 }, { reservedMicroUsd: NaN }, { month: '2027-01' }, { monthCount: -1 }, { dayCount: NaN }])
    assert.equal(nextWeightedQuota({ ...s, ...extra }, now, true, 'research'), null);
});
test('concurrent reservations are atomic, idempotent and never overdraw headroom', async () => {
  const q = new OfflineResearchQuota({ month: '2026-12', monthCount: 39, reservedMicroUsd: 975000 });
  const result = await Promise.all(Array.from({ length: 10 }, (_, i) => q.reserve({ ...actor, uid: 'user' + i }, 'action', 'research', now)));
  assert.equal(result.filter(Boolean).length, 1); assert.equal(q.snapshot().reservedMicroUsd, 1000000);
  const q2 = new OfflineResearchQuota();
  assert.deepEqual(await Promise.all([q2.reserve(actor, 'same', 'research', now), q2.reserve(actor, 'same', 'research', now)]), [true, false]);
  assert.equal(q2.snapshot().monthCount, 1);
});
test('unchanged user, founder and global day limits apply with monthly rollover', async () => {
  for (const [founder, limit] of [[false, 6], [true, 20]]) {
    const q = new OfflineResearchQuota(), a = { ...actor, founder };
    for (let i = 0; i < limit; i++) assert.equal(await q.reserve(a, 'a' + i, 'research', now), true);
    assert.equal(await q.reserve(a, 'over', 'research', now), false);
    assert.equal(await q.reserve(a, 'nextday', 'ordinary', new Date('2026-12-03T20:00:00Z')), true);
    assert.equal(await q.reserve(a, 'a0', 'research', new Date('2027-01-01T20:00:00Z')), true);
    assert.equal(q.snapshot().reservedMicroUsd, 25000);
  }
  assert.equal(nextWeightedQuota({ day: '2026-12-02', dayCount: 50 }, now, true, 'research'), null);
  assert.equal(nextWeightedQuota({ month: '2026-12', monthCount: 600 }, now, true, 'research'), null);
});
test('untrusted identities cannot reserve, and stored evidence contains no raw identity or personal content', async () => {
  const q = new OfflineResearchQuota();
  for (const extra of [{ authenticated: false }, { emailVerified: false }, { enrolled: false }, { founder: undefined }, { uid: '../evil' }])
    assert.equal(await q.reserve({ ...actor, ...extra }, 'action', 'research', now), false);
  assert.equal(await q.reserve(actor, 'action', 'research', now), true);
  assert.doesNotMatch(JSON.stringify(q.snapshot()), /offline|question|context|pasted/);
});
