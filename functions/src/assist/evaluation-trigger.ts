// Founder-authorized, one-off evaluation trigger. NOT exported from functions/src/index.ts. When authorized, it is
// exported temporarily, deployed alone, run once and deleted. It has no HTTP endpoint: it runs only when a document is
// created in internalDecisionAssistantEval/, which security rules deny to every browser (no rule matches the path),
// so only the project owner's or the server's credentials can start it. It takes no user input: the questions are the
// fixed synthetic suite. It writes back structured outcomes only. The OpenAI key stays in Secret Manager.
import { defineSecret } from 'firebase-functions/params';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { EVAL_MAX_MICRO_USD, runEvaluation } from './evaluation';

const apiKey = defineSecret('OPENAI_API_KEY');

export const evaluateDecisionAssistantRun = onDocumentCreated(
  { document: 'internalDecisionAssistantEval/{runId}', secrets: [apiKey], maxInstances: 1, concurrency: 1, timeoutSeconds: 540, retry: false },
  async event => {
    const doc = event.data;
    const d = doc?.data();
    // Exact request shape only; anything else is ignored without a provider call.
    if (!doc || !d || Object.keys(d).sort().join(',') !== 'maxMicroUsd,requestedBy,suite' || d.suite !== 'decision-assistant-v1' ||
        d.requestedBy !== 'founder-authorized' || typeof d.maxMicroUsd !== 'number' || d.maxMicroUsd <= 0 || d.maxMicroUsd > EVAL_MAX_MICRO_USD) {
      if (doc) await doc.ref.update({ state: 'refused', finishedAt: FieldValue.serverTimestamp() });
      return;
    }
    await doc.ref.update({ state: 'running', startedAt: FieldValue.serverTimestamp() });
    try {
      const result = await runEvaluation(apiKey.value().trim(), fetch, d.maxMicroUsd);
      await doc.ref.update({ state: 'complete', result, finishedAt: FieldValue.serverTimestamp() });
    } catch {
      await doc.ref.update({ state: 'failed', finishedAt: FieldValue.serverTimestamp() });   // no provider or key details
    }
  },
);
