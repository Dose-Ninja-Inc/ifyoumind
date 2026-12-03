/** Local callable handler; no secret and no production enablement path. */
import { CallableRequest } from 'firebase-functions/v2/https';
import { researchConversation } from './research-conversation';
import { persistentResearchEvidenceCache } from './research-evidence-cache';
import { reserveWeightedQuota } from './persistent-quota';
import { mockedResearchProvider } from '../preview/research-provider';

export async function researchPreviewRequest(request: Pick<CallableRequest<unknown>, 'auth' | 'data'>,
  env: NodeJS.ProcessEnv, clock: () => number = Date.now) {
  const email = request.auth?.token.email;
  const list = (env.DECISION_ASSISTANT_LOCAL_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  // No injected request field can authorize identity, founder status, provider mode or quota headroom.
  if (env.FUNCTIONS_EMULATOR !== 'true' || !/^demo-[a-z0-9-]+$/.test(env.GCLOUD_PROJECT || '')
    || !/^127\.0\.0\.1:\d+$/.test(env.FIRESTORE_EMULATOR_HOST || '') || env.DECISION_ASSISTANT_LOCAL_PREVIEW !== 'true'
    || env.DECISION_ASSISTANT_RESEARCH_PREVIEW !== 'true' || !request.auth || request.auth.token.email_verified !== true
    || typeof email !== 'string' || !list.length || list.length > 10 || !list.includes(email.toLowerCase())) return { state: 'disabled' as const };
  return researchConversation(request.data, {
    actor: { uid: request.auth.uid, authenticated: true, emailVerified: true, enrolled: true, founder: env.DECISION_ASSISTANT_FOUNDER === request.auth.uid },
    provider: mockedResearchProvider(clock), now: clock, cache: persistentResearchEvidenceCache(),
    reserve: (uid, id, founder, date, kind = 'research', weight) => reserveWeightedQuota(uid, id, kind, founder, date, weight),
  });
}
