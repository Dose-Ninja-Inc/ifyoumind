// The founder-only decision assistant callable. NOT DEPLOYED: functions/src/index.ts exports it only inside the local
// emulator. Deploying it is a separate, explicit authorization (see docs/product/decision-assistant/PROTOTYPE.md).
//
// Production path (when authorized): verified sign-in, explicit consent, the uid enrollment allowlist
// (ENABLE_DECISION_ASSISTANT + DECISION_ASSISTANT_ENROLLMENT, at most 10 ids), the transactional daily/monthly quota,
// one bounded OpenAI request using the existing secret, and a dedicated runtime service account when
// ASSIST_AI_RUNTIME_SERVICE_ACCOUNT is set (the same pattern as REPORT_AI_RUNTIME_SERVICE_ACCOUNT).
//
// Local preview path: only in the Functions emulator, only for a demo- project, only with
// DECISION_ASSISTANT_LOCAL_PREVIEW=true, only for verified emails in DECISION_ASSISTANT_LOCAL_EMAILS. It uses the
// simulated provider and never reads the key. Responses are marked preview: 'simulated'.
import { onCall } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { assistDecisionRequest, assistEnabled, generateAnswer, reserveAssist } from './assist-request';

const apiKey = defineSecret('OPENAI_API_KEY');
const emulator = process.env.FUNCTIONS_EMULATOR === 'true';

export function localPreview(env: NodeJS.ProcessEnv): boolean {
  return env.FUNCTIONS_EMULATOR === 'true' && /^demo-[a-z0-9-]+$/.test(env.GCLOUD_PROJECT || '') && env.DECISION_ASSISTANT_LOCAL_PREVIEW === 'true';
}
export function localPreviewEnabled(env: NodeJS.ProcessEnv, email: unknown, verified: unknown): boolean {
  if (!localPreview(env) || verified !== true || typeof email !== 'string') return false;
  const list = (env.DECISION_ASSISTANT_LOCAL_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
  return list.length > 0 && list.length <= 10 && list.includes(email.toLowerCase());
}

export const ASSIST_CALLABLE_OPTIONS = {
  secrets: emulator ? [] : [apiKey], timeoutSeconds: 60, maxInstances: 1, concurrency: 1, memory: '256MiB' as const,
  ...(process.env.ASSIST_AI_RUNTIME_SERVICE_ACCOUNT ? { serviceAccount: process.env.ASSIST_AI_RUNTIME_SERVICE_ACCOUNT } : {}),
};

export const assistDecision = onCall(ASSIST_CALLABLE_OPTIONS, async request => {
  if (localPreview(process.env)) {
    const native = process.env.DECISION_ASSISTANT_NATIVE_PREVIEW === 'true';
    const { simulatedAnswer } = await import('../preview/simulated-provider');
    const { simulatedNativeAnswer } = await import('../preview/native-provider');
    const { cleanNativeHistory } = await import('./native-companion');
    const result = await assistDecisionRequest(request, {
      enabled: () => localPreviewEnabled(process.env, request.auth?.token.email, request.auth?.token.email_verified),
      readKey: () => 'local-preview-no-key', reserve: (uid, actionId) => reserveAssist(uid, new Date(), actionId), generate: (inputs, _key, history) => native ? simulatedNativeAnswer(inputs, history) : simulatedAnswer(inputs, history),
      ...(native ? { cleanHistory: cleanNativeHistory } : {}),
    });
    return { ...result, preview: 'simulated' };
  }
  return assistDecisionRequest(request, { enabled: uid => assistEnabled(process.env, uid), readKey: () => apiKey.value().trim(), reserve: (uid, actionId) => reserveAssist(uid, new Date(), actionId), generate: generateAnswer });
});

/** Local preview only: the example questions the simulated provider understands. Verified, allowlisted callers only. */
export const assistPreviewExamples = onCall({ maxInstances: 1 }, async request => {
  if (!localPreviewEnabled(process.env, request.auth?.token.email, request.auth?.token.email_verified)) return { examples: [] };
  if (process.env.DECISION_ASSISTANT_NATIVE_PREVIEW === 'true') {
    const { NATIVE_EXAMPLES } = await import('../preview/native-provider');
    return { examples: NATIVE_EXAMPLES, researchPreview: process.env.DECISION_ASSISTANT_RESEARCH_PREVIEW === 'true' };
  }
  const { previewExamples } = await import('../preview/simulated-provider');
  return { examples: previewExamples(), researchPreview: process.env.DECISION_ASSISTANT_RESEARCH_PREVIEW === 'true' };
});

/** Mock research is reachable only through an explicit demo-emulator export; never reads a key. */
export const assistResearchPreview = onCall({ timeoutSeconds: 20, maxInstances: 1, concurrency: 1 }, async request => {
  const { researchPreviewRequest } = await import('./research-request');
  return researchPreviewRequest(request, process.env);
});
