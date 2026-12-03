/** Only public evidence. No personal context, question, quote, answer, email or model reasoning is persisted. */
import { createHash } from 'node:crypto';
import { getFirestore } from 'firebase-admin/firestore';
import { ResearchQuery, ResearchRetrieval } from './research-provider';
import { ASSIST_QUOTA_DATABASE } from './assist-quota';
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
export const EVIDENCE_TTL_MS = 3_600_000;
export interface ResearchEvidenceCache {
  get(uid: string, decision: string, mode: string, queries: ResearchQuery[], now: number): Promise<unknown | null>;
  put(uid: string, decision: string, mode: string, queries: ResearchQuery[], now: number, evidence: unknown): Promise<void>;
}
function cacheKey(uid: string, decision: string, mode: string, queries: ResearchQuery[]) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(uid) || !/^[A-Za-z0-9_-]{1,64}$/.test(decision) || !['mock', 'openai'].includes(mode)) throw new Error('cache scope');
  return hash(JSON.stringify([uid, decision, mode, queries]));
}
export function persistentResearchEvidenceCache(): ResearchEvidenceCache {
  const collection = () => getFirestore(ASSIST_QUOTA_DATABASE).collection('internalDecisionAssistantResearch');
  return {
    async get(uid, decision, mode, queries, now) {
      const value = (await collection().doc(cacheKey(uid, decision, mode, queries)).get()).data();
      if (!value || value.version !== 1 || !Number.isSafeInteger(value.savedAt) || value.savedAt > now || value.expiresAt !== value.savedAt + EVIDENCE_TTL_MS || now >= value.expiresAt) return null;
      return value.evidence ?? null;
    },
    async put(uid, decision, mode, queries, now, raw) {
      // Rebuild only the public contract; no arbitrary request/provider fields are persisted.
      const r = raw as ResearchRetrieval;
      const evidence = { mode: r.mode, sources: r.sources, claims: r.claims, ...(r.limitations?.length ? { limitations: r.limitations } : {}), usage: { inputTokens: 0, outputTokens: 0, searchCalls: 0 } };
      if (Buffer.byteLength(JSON.stringify(evidence)) > 100_000) throw new Error('cache bounds');
      await collection().doc(cacheKey(uid, decision, mode, queries)).set({ version: 1, savedAt: now, expiresAt: now + EVIDENCE_TTL_MS, evidence });
    },
  };
}
