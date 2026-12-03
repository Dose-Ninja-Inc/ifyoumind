// Founder-authorized, one-off evaluation trigger. NOT exported from functions/src/index.ts. When authorized, it is
// exported temporarily, deployed alone, run once and deleted. It has no HTTP endpoint: it runs only when a document is
// created in internalDecisionAssistantEval/, which security rules deny to every client (no rule matches the path), so
// only the project owner's or the server's credentials can start it. It takes no user input: the questions are the
// fixed synthetic suite. It writes back structured outcomes only and logs nothing. The OpenAI key stays in Secret Manager.
import { defineSecret } from 'firebase-functions/params';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { EVAL_MAX_MICRO_USD, EVAL_SUITE_ID, runEvaluation } from './evaluation';

const apiKey = defineSecret('OPENAI_API_KEY');
/** One ledger per suite: each authorized evaluation has its own single run and its own cap. */
export const ledgerPath = (suite = EVAL_SUITE_ID) => `internalDecisionAssistantEvalLedger/${suite}`;

type Decision = { action: 'skip' } | { action: 'refuse'; reason: 'shape' | 'budget' | 'already-run' } | { action: 'claim'; ledger: { reservedMicroUsd: number; runs: number } };
/**
 * Exactly one authorized run, ever, within the founder cap. A run document that already has a state (a duplicate
 * or retried delivery) is skipped. The whole budget is reserved in the ledger before any model call, so parallel or
 * repeated starts can never spend more than the cap in total.
 */
export function claimDecision(run: Record<string, unknown> | undefined, ledger: Record<string, unknown> | undefined, cap = EVAL_MAX_MICRO_USD): Decision {
  if (!run || 'state' in run) return { action: 'skip' };
  if (Object.keys(run).sort().join(',') !== 'maxMicroUsd,requestedBy,suite' || run.suite !== EVAL_SUITE_ID || run.requestedBy !== 'founder-authorized' ||
      typeof run.maxMicroUsd !== 'number' || !Number.isSafeInteger(run.maxMicroUsd) || run.maxMicroUsd <= 0 || run.maxMicroUsd > cap) return { action: 'refuse', reason: 'shape' };
  const reserved = typeof ledger?.reservedMicroUsd === 'number' ? ledger.reservedMicroUsd : 0;
  const runs = typeof ledger?.runs === 'number' ? ledger.runs : 0;
  if (runs >= 1) return { action: 'refuse', reason: 'already-run' };
  if (reserved + run.maxMicroUsd > cap) return { action: 'refuse', reason: 'budget' };
  return { action: 'claim', ledger: { reservedMicroUsd: reserved + run.maxMicroUsd, runs: runs + 1 } };
}

/** The function may run for 540 s; no evaluation call starts unless it can finish (30 s) before 480 s, leaving time to store. */
export const FUNCTION_TIMEOUT_S = 540;
export const RUN_DEADLINE_MS = 480_000;

/** Firestore refuses undefined values: the structured result is normalised to plain JSON before it is stored. */
export function storable<T>(value: T): T { return JSON.parse(JSON.stringify(value)); }

export const evaluateDecisionAssistantRun = onDocumentCreated(
  { document: 'internalDecisionAssistantEval/{runId}', secrets: [apiKey], maxInstances: 1, concurrency: 1, timeoutSeconds: FUNCTION_TIMEOUT_S, retry: false },
  async event => {
    const ref = event.data?.ref;
    if (!ref) return;
    const db = getFirestore(), ledgerRef = db.doc(ledgerPath());
    const decision = await db.runTransaction(async tx => {
      const [run, ledger] = await tx.getAll(ref, ledgerRef);
      const d = claimDecision(run.data(), ledger.data());
      if (d.action === 'claim') { tx.update(ref, { state: 'running', startedAt: FieldValue.serverTimestamp() }); tx.set(ledgerRef, d.ledger); }
      else if (d.action === 'refuse') tx.update(ref, { state: 'refused', reason: d.reason, finishedAt: FieldValue.serverTimestamp() });
      return d;
    });
    if (decision.action !== 'claim') return;
    const max = (await ref.get()).data()?.maxMicroUsd as number;
    let stage = 'run';
    try {
      // Checkpoints: the plan, then every case the moment it is scored, each its own document under the run, so a later
      // failure cannot lose earlier results. Ids, codes and numbers only (the same structured outcome as the result).
      const startedAt = Date.now();
      const result = storable(await runEvaluation(apiKey.value().trim(), fetch, max, undefined, {
        deadlineAt: startedAt + RUN_DEADLINE_MS,
        onPlan: async plan => { await ref.update({ plan: storable(plan) }); },
        onOutcome: async (i, outcome, spent) => { await ref.collection('outcomes').doc(String(i).padStart(2, '0')).set(storable({ ...outcome, spentMicroUsd: spent })); },
      }));
      stage = 'store';
      await ref.update({ state: 'complete', result, finishedAt: FieldValue.serverTimestamp() });
      stage = 'ledger';
      await ledgerRef.update({ spentMicroUsd: result.spentMicroUsd });
    } catch (e) {
      // Only the stage and the error's class or code are recorded: never a message, provider, key or content detail.
      const code = e && typeof e === 'object' && 'code' in e && /^[A-Za-z0-9_-]{1,40}$/.test(String((e as { code: unknown }).code)) ? String((e as { code: unknown }).code) : null;
      await ref.update({ state: 'failed', failedStage: stage, errorType: e instanceof Error ? e.constructor.name.slice(0, 40) : 'unknown', ...(code ? { errorCode: code } : {}), finishedAt: FieldValue.serverTimestamp() });
    }
  },
);
