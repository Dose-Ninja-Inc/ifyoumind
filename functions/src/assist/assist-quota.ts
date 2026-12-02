/** Shared pure quota constants and legacy count step; no transport. */
// About $0.0025 reserved per new question (a fuller answer than a frame); $1 a month in total, so at most 400 a month.
export const ASSIST_QUOTA = { userDay: 6, founderDay: 20, globalDay: 50, globalMonth: 600, reservedMicroUsd: 2_500, monthlyMicroUsd: 1_000_000 } as const;

/** The quota counters live in their own database, so the runtime account never needs access to the (default) database. */
export const ASSIST_QUOTA_DATABASE = 'ai-assistant';
export interface QuotaState { day?: string; month?: string; dayCount?: number; monthCount?: number; userDay?: string; userCount?: number }
/** Pure quota step. Returns the next state, or null when any limit would be passed or the stored state is invalid. */
export function nextAssistQuota(s: QuotaState, now: Date, userDay: number = ASSIST_QUOTA.userDay) {
  const day = now.toISOString().slice(0, 10), month = day.slice(0, 7);
  const n = (v: unknown) => v === undefined ? 0 : typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : NaN;
  if ((s.day && s.day > day) || (s.userDay && s.userDay > day) || (s.month && s.month > month)) return null;
  const dayCount = s.day === day ? n(s.dayCount) : 0, monthCount = s.month === month ? n(s.monthCount) : 0, userCount = s.userDay === day ? n(s.userCount) : 0;
  if ([dayCount, monthCount, userCount].some(Number.isNaN)) return null;
  if (dayCount >= ASSIST_QUOTA.globalDay || monthCount >= ASSIST_QUOTA.globalMonth || userCount >= userDay ||
      (monthCount + 1) * ASSIST_QUOTA.reservedMicroUsd > ASSIST_QUOTA.monthlyMicroUsd) return null;
  return { global: { day, month, dayCount: dayCount + 1, monthCount: monthCount + 1, reservedMicroUsd: (monthCount + 1) * ASSIST_QUOTA.reservedMicroUsd },
    user: { day, count: userCount + 1 } };
}

