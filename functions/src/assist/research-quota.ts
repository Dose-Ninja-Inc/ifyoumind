/** Shared weighted quota step and offline rehearsal. Persistent adapter lives in persistent-quota.ts. */
import { createHash } from 'node:crypto';
import { ASSIST_QUOTA, QuotaState, nextAssistQuota } from './assist-quota';
import { RESEARCH_RESERVATION_MICRO_USD, TrustedResearchGate } from './research-contract';
export type ResearchActionKind = 'ordinary' | 'research';
export interface WeightedQuotaState extends QuotaState { reservedMicroUsd?: number; quotaVersion?: number }
export interface ResearchActor { uid: string; authenticated: boolean; emailVerified: boolean; enrolled: boolean; founder: boolean }
const validActor = (a: ResearchActor) => a?.authenticated === true && a.emailVerified === true && a.enrolled === true
  && typeof a.founder === 'boolean' && typeof a.uid === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(a.uid);
function reserved(s: WeightedQuotaState, now: Date): number | null {
  if (!Number.isFinite(now.getTime())) return null;
  if (s.quotaVersion !== undefined && s.quotaVersion !== 2) return null;
  if ((s.month !== undefined && !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(s.month))
    || (s.month === undefined && (s.monthCount !== undefined || s.reservedMicroUsd !== undefined || s.quotaVersion === 2))) return null;
  if (s.month !== now.toISOString().slice(0, 7)) return 0;
  const count = s.monthCount ?? 0;
  if (!Number.isSafeInteger(count) || count < 0) return null;
  const floor = count * ASSIST_QUOTA.reservedMicroUsd;
  const n = s.reservedMicroUsd ?? (s.quotaVersion === 2 ? NaN : floor);
  if (!Number.isSafeInteger(n) || n < 0 || n > ASSIST_QUOTA.monthlyMicroUsd || floor > ASSIST_QUOTA.monthlyMicroUsd) return null;
  // Legacy counters sometimes used a lower ordinary rate. Never reduce an existing weighted balance.
  if (s.quotaVersion === 2 && n < floor) return null;
  return Math.max(n, floor);
}
/** Both ordinary and research actions share the existing $1 pool and count limits. No automatic refund. */
export function nextWeightedQuota(s: WeightedQuotaState, now: Date, founder: boolean, kind: ResearchActionKind, reservationMicroUsd?: number) {
  if (!['ordinary', 'research'].includes(kind) || typeof founder !== 'boolean' || !Number.isFinite(now.getTime())) return null;
  // Corrupt/missing date keys must not turn existing counts or a weighted balance into a fresh pool.
  const validDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
    && Number.isFinite(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
  if ([s.day, s.userDay].some(v => v !== undefined && !validDay(v))
    || [s.dayCount, s.monthCount, s.userCount].some(v => v !== undefined && (!Number.isSafeInteger(v) || v < 0))
    || (s.day === undefined && s.dayCount !== undefined) || (s.userDay === undefined && s.userCount !== undefined)
    || (s.quotaVersion === 2 && [s.day, s.dayCount, s.month, s.monthCount, s.reservedMicroUsd].some(v => v === undefined))) return null;
  const next = nextAssistQuota(s, now, founder ? ASSIST_QUOTA.founderDay : ASSIST_QUOTA.userDay), used = reserved(s, now);
  const minimum = kind === 'research' ? RESEARCH_RESERVATION_MICRO_USD : ASSIST_QUOTA.reservedMicroUsd;
  const weight = reservationMicroUsd ?? minimum;
  if (!Number.isSafeInteger(weight) || weight < minimum || weight > ASSIST_QUOTA.monthlyMicroUsd || (kind === 'ordinary' && weight !== minimum)) return null;
  if (!next || used === null || used + weight > ASSIST_QUOTA.monthlyMicroUsd) return null;
  return { ...next, global: { ...next.global, reservedMicroUsd: used + weight, quotaVersion: 2 } };
}

export class OfflineResearchQuota {
  readonly mode = 'offline_memory' as const;
  private state: WeightedQuotaState;
  private users = new Map<string, { day: string; count: number }>();
  private seen = new Set<string>();
  private tail: Promise<void> = Promise.resolve();
  constructor(initial: WeightedQuotaState = {}) { this.state = { ...initial }; }
  private key(a: ResearchActor) { return createHash('sha256').update(a.uid).digest('hex'); }
  private combined(a: ResearchActor): WeightedQuotaState {
    const user = this.users.get(this.key(a));
    return { ...this.state, userDay: user?.day, userCount: user?.count };
  }
  gate(a: ResearchActor, now: Date): TrustedResearchGate {
    const authorized = validActor(a), used = reserved(this.state, now);
    return { authenticated: authorized, emailVerified: authorized, enrolled: authorized,
      remainingMicroUsd: used === null ? 0 : ASSIST_QUOTA.monthlyMicroUsd - used,
      actionCountRemaining: authorized && nextWeightedQuota(this.combined(a), now, a.founder, 'research') ? 1 : 0 };
  }
  reserve(a: ResearchActor, actionId: string, kind: ResearchActionKind, now: Date): Promise<boolean> {
    const task = this.tail.then(() => {
      if (!validActor(a) || !/^[A-Za-z0-9_-]{1,64}$/.test(actionId) || !Number.isFinite(now.getTime())) return false;
      const month = now.toISOString().slice(0, 7), id = month + ':' + this.key(a) + ':' + actionId;
      if (this.seen.has(id)) return false;
      const next = nextWeightedQuota(this.combined(a), now, a.founder, kind);
      if (!next) return false;
      if (this.state.month !== month) this.seen.clear();
      this.state = next.global; this.users.set(this.key(a), next.user); this.seen.add(id);
      return true;
    });
    this.tail = task.then(() => undefined, () => undefined);
    return task;
  }
  /** Content-free local evidence for tests; never a production accounting API. */
  snapshot(): WeightedQuotaState { return { ...this.state }; }
}
