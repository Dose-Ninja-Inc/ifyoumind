// Controlled access for the decision assistant prototype. PROTOTYPE ONLY: not exported from functions/src/index.ts,
// so no endpoint is deployed. Mirrors the production report-explanation controls: verified sign-in, explicit
// consent version, enrollment allowlist, disabled in the emulator, a transactional spend quota, one bounded
// provider request, and no storage of anything the person typed.
import { createHash } from 'node:crypto';
import { getFirestore } from 'firebase-admin/firestore';
import { HttpsError, CallableRequest } from 'firebase-functions/v2/https';
import { ASSIST_CONSENT, ASSIST_LIMITS, Answer, Correction, Inputs, MAX_CORRECTIONS, analyze, applyCorrections, validCorrection, validateFrame } from './decision-assistant';
import { CompanionView, Turn, cleanHistory, requestCompanion } from './companion';

// About $0.0025 reserved per new question (a fuller answer than a frame); $1 a month in total, so at most 400 a month.
export const ASSIST_QUOTA = { userDay: 6, founderDay: 20, globalDay: 50, globalMonth: 600, reservedMicroUsd: 2_500, monthlyMicroUsd: 1_000_000 } as const;

/** The quota counters live in their own database, so the runtime account never needs access to the (default) database. */
export const ASSIST_QUOTA_DATABASE = 'ai-assistant';
export function assistEnabled(env: NodeJS.ProcessEnv, uid: string): boolean {
  if (env.GCLOUD_PROJECT !== 'ifyoumind-473fe' || env.ENABLE_DECISION_ASSISTANT !== 'true' || env.FUNCTIONS_EMULATOR === 'true') return false;
  // Fail closed unless the least-privilege release configuration is complete.
  if (env.ASSIST_QUOTA_DATABASE !== ASSIST_QUOTA_DATABASE || !/^ifyoumind-ai-runtime@ifyoumind-473fe\.iam\.gserviceaccount\.com$/.test(env.ASSIST_AI_RUNTIME_SERVICE_ACCOUNT || '')) return false;
  const ids = (env.DECISION_ASSISTANT_ENROLLMENT || '').split(',').filter(Boolean);   // named people only; no "public" mode
  return ids.length > 0 && ids.length <= 10 && ids.every(id => /^[A-Za-z0-9_-]{1,128}$/.test(id)) && ids.includes(uid);
}

/**
 * Questions a day for one person. Only the single founder uid named in DECISION_ASSISTANT_FOUNDER gets the testing
 * allowance, and only while that uid is also enrolled. Unset, a list or anything unexpected means the ordinary limit.
 * The shared daily, monthly and spending limits apply to everyone, the founder included.
 */
export function userDayLimit(env: NodeJS.ProcessEnv, uid: string): number {
  const founder = env.DECISION_ASSISTANT_FOUNDER || '';
  const enrolled = (env.DECISION_ASSISTANT_ENROLLMENT || '').split(',');
  return /^[A-Za-z0-9_-]{1,128}$/.test(founder) && founder === uid && enrolled.includes(uid) ? ASSIST_QUOTA.founderDay : ASSIST_QUOTA.userDay;
}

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

/** Firestore reservation. Stores counters under a hashed uid only: never the question, context or pasted text. */
export async function reserveAssist(uid: string, now = new Date()): Promise<boolean> {
  // Production: the dedicated quota database. Emulator and tests: the default database.
  const db = process.env.ASSIST_QUOTA_DATABASE ? getFirestore(process.env.ASSIST_QUOTA_DATABASE) : getFirestore(), col = db.collection('internalDecisionAssistant');
  const global = col.doc('global'), user = col.doc('user-' + createHash('sha256').update(uid).digest('hex'));
  return db.runTransaction(async tx => {
    const [g, u] = await tx.getAll(global, user);
    const gd = g.data() || {}, ud = u.data() || {};
    const next = nextAssistQuota({ day: gd.day, month: gd.month, dayCount: gd.dayCount, monthCount: gd.monthCount, userDay: ud.day, userCount: ud.count }, now,
      userDayLimit(process.env, uid));
    if (!next) return false;
    tx.set(global, next.global); tx.set(user, next.user);
    return true;
  }, { maxAttempts: 3 });
}

export interface AssistDeps {
  /** Only the gated local native preview preserves extra context. Production uses the original cleaner. */
  cleanHistory?: (value: unknown) => Turn[];
  enabled: (uid: string) => boolean;
  readKey: () => string;
  reserve: (uid: string) => Promise<boolean>;
  generate: (inputs: Inputs, key: string, history: Turn[]) => Promise<{ view: CompanionView; usage: unknown } | { rejected: true; usage: unknown } | null>;
}
const text = (v: unknown, max: number) => typeof v === 'string' && v.length <= max ? v : null;

/**
 * First call: { consent, question, context, pasted } -> one model request -> validated frame + deterministic analysis.
 * Follow-up: the same inputs plus { frame, answers } -> re-validated against the inputs and re-analysed, with no model call.
 */
export async function assistDecisionRequest(request: Pick<CallableRequest<unknown>, 'auth' | 'data'>, deps: AssistDeps) {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in to use the decision assistant.');
  if (request.auth?.token.email_verified !== true) throw new HttpsError('permission-denied', 'Verify your email first.');
  const d = request.data;
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new HttpsError('invalid-argument', 'Invalid request.');
  const data = d as Record<string, unknown>;
  const allowed = ['answers', 'consent', 'context', 'corrections', 'frame', 'history', 'pasted', 'question'];
  if (Object.keys(data).some(k => !allowed.includes(k)) || data.consent !== ASSIST_CONSENT) throw new HttpsError('invalid-argument', 'Explicit consent is required.');
  const question = text(data.question, ASSIST_LIMITS.questionChars), context = text(data.context ?? '', ASSIST_LIMITS.contextChars), pasted = text(data.pasted ?? '', ASSIST_LIMITS.pastedChars);
  const history = (deps.cleanHistory ?? cleanHistory)(data.history);
  // A follow-up can be a short reply ("no"), and an answer to the assistant's question can be a single digit.
  if (!question || question.trim().length < (history.at(-1)?.replying ? 1 : history.length ? 2 : 5) || context === null || pasted === null) throw new HttpsError('invalid-argument', 'The question or text is too long.');
  const inputs: Inputs = { question, context, pasted };
  const answers: Answer[] = Array.isArray(data.answers) ? data.answers.slice(0, 6).filter(validAnswer) : [];
  if (data.corrections !== undefined && (!Array.isArray(data.corrections) || data.corrections.length > MAX_CORRECTIONS || !data.corrections.every(validCorrection)))
    throw new HttpsError('invalid-argument', 'Invalid correction.');
  const corrections = (data.corrections ?? []) as Correction[];
  if (data.frame !== undefined) {
    // Follow-ups never call the model. The returned frame is re-validated against the person's words, then their
    // corrections are applied on the server; a correction can change only how the decision is read.
    const validated = validateFrame(data.frame, inputs);
    if (!validated) throw new HttpsError('invalid-argument', 'That decision no longer matches your words. Start again.');
    const corrected = applyCorrections(validated, corrections);
    return { state: 'ok', source: 'previous-frame', frame: validated.frame, analysis: analyze(corrected.validated, answers), corrected: corrected.validated.frame, refusedCorrections: corrected.refused };
  }
  if (corrections.length) throw new HttpsError('invalid-argument', 'Corrections apply to an existing reading.');
  if (!deps.enabled(uid)) return { state: 'disabled' };
  const key = deps.readKey();
  if (!key) return { state: 'unavailable' };
  if (!await deps.reserve(uid)) return { state: 'limit' };
  try {
    // Earlier turns of this conversation come from the person's own browser; nothing is stored here.
    const result = await deps.generate(inputs, key, history);
    if (!result) return { state: 'unavailable' };   // no raw provider content is ever returned or logged
    if ('rejected' in result) return { state: 'ok', source: 'model', answer: NEED_MORE, usage: result.usage };
    return { state: 'ok', source: 'model', answer: result.view, usage: result.usage };
  } catch {
    return { state: 'unavailable' };
  }
}

function validAnswer(a: unknown): a is Answer {
  if (!a || typeof a !== 'object') return false;
  const x = a as Record<string, unknown>;
  const num = (v: unknown, max: number) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max;
  const id = (v: unknown) => typeof v === 'string' && v.length <= 24;
  if (x.kind === 'price') return id(x.option) && id(x.criterion) && num(x.value, 1e9) && ['once', 'hour', 'use', 'week', 'month', 'year'].includes(x.per as string);
  if (x.kind === 'usage') return id(x.option) && num(x.amount, 1e6) && (x.amount as number) > 0 && ['week', 'month', 'year'].includes(x.period as string);
  return (x.kind === 'would_use' || x.kind === 'priority') && Array.isArray(x.criteria) && x.criteria.length <= 8 && x.criteria.every(id);
}

/** The bounded provider call used when the assistant is enabled. */
export const generateAnswer = (inputs: Inputs, key: string, history: Turn[]) => requestCompanion(inputs, history, key);

/** When a reply can't be used, the person is asked for a little more rather than shown a hollow answer. */
export const NEED_MORE: CompanionView = { route: 'answer', intent: 'other', understood: 'I couldn’t put together an answer I can stand behind from that.',
  answer: ['Could you say a little more about what’s on your mind: what you’re weighing, what you already have, or what prompted the question?'],
  points: [], recommendation: { verdict: null, depends_on: [] }, to_check: [], question: null, follow_ups: [], removed: 0 };
