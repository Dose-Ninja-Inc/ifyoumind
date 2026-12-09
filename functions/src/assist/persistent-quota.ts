/** Internal quota persistence only. No callable, research transport or activation flag.
 * Callers must validate auth, verified email, enrollment and versioned consent BEFORE reserving.
 */
import { createHash } from 'node:crypto';
import { getFirestore } from 'firebase-admin/firestore';
import { ASSIST_QUOTA, ASSIST_QUOTA_DATABASE } from './assist-quota';
import { RESEARCH_RESERVATION_MICRO_USD } from './research-contract';
import { ResearchActionKind, nextWeightedQuota } from './research-quota';
const hash = (s: string) => createHash('sha256').update(s).digest('hex');

/** Both action kinds use the same existing global/user documents and one atomic transaction.
 * Duplicate IDs return false (never permission to repeat a provider call). Receipts survive month rollover.
 * No refunds or provider retries. Firestore transaction retries execute counter logic only.
 */
export async function reserveWeightedQuota(uid: string, actionId: string, kind: ResearchActionKind, founder: boolean, now = new Date(), reservationMicroUsd?: number): Promise<boolean> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid) || !/^[A-Za-z0-9_-]{1,64}$/.test(actionId)
    || !['ordinary', 'research'].includes(kind) || typeof founder !== 'boolean' || !Number.isFinite(now.getTime())) return false;
  // Never fall back to (default), including in emulator tests. Reject a misconfigured database before I/O.
  if (process.env.ASSIST_QUOTA_DATABASE && process.env.ASSIST_QUOTA_DATABASE !== ASSIST_QUOTA_DATABASE) return false;
  const db = getFirestore(ASSIST_QUOTA_DATABASE), col = db.collection('internalDecisionAssistant');
  const global = col.doc('global'), user = col.doc('user-' + hash(uid));
  const receipt = col.doc('reservation-' + hash(uid + '\n' + actionId));
  return db.runTransaction(async tx => {
    const [g, u, prior] = await tx.getAll(global, user, receipt);
    if (prior.exists) return false;
    const gd = g.data() ?? {}, ud = u.data() ?? {};
    const next = nextWeightedQuota({ day: gd.day, month: gd.month, dayCount: gd.dayCount, monthCount: gd.monthCount,
      reservedMicroUsd: gd.reservedMicroUsd, quotaVersion: gd.quotaVersion, userDay: ud.day, userCount: ud.count }, now, founder, kind, reservationMicroUsd);
    if (!next) return false;
    // Preserve unrelated legacy metadata while atomically migrating the authoritative quota fields.
    tx.set(global, next.global, { merge: true }); tx.set(user, next.user, { merge: true });
    tx.create(receipt, { quotaVersion: 2, kind, month: next.global.month,
      reservedMicroUsd: reservationMicroUsd ?? (kind === 'research' ? RESEARCH_RESERVATION_MICRO_USD : ASSIST_QUOTA.reservedMicroUsd), state: 'reserved' });
    return true;
  }, { maxAttempts: 3 });
}
