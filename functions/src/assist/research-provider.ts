/** Replaceable provider contract. This milestone accepts mock adapters only; no network implementation. */
import { Inputs } from './decision-assistant';
import { Turn } from './companion';
import { RetrievedSource } from './research-contract';
export interface ResearchQuery { subjectId: string; query: string; domains: readonly string[] }
export interface ResearchUsage { inputTokens: number; outputTokens: number; searchCalls: number }
export interface ResearchCitation { id: string; subjectId: string; url: string; title: string; excerpt: string;
  retrievedAt: string; publisher: string; publishedOn: string | null; effectiveFrom: string | null; effectiveUntil: string | null; verification: 'fixture_validated_not_live' | 'source_excerpt_validated'; quantity: { value: string; unit: string; period: string; scope: string } | null }
export interface ResearchFinding { subjectId: string; key: string; kind: 'annual_price' | 'benefit' | 'terms';
  status: 'fixture_validated' | 'source_excerpt_validated' | 'conflicting' | 'unavailable'; evidenceIds: string[] }
export interface ResearchCalculation { mode: 'add' | 'replace'; baseline: string; candidate: string; statements: string[];
  evidenceIds: string[]; personalReference: string; basis: 'user_quote_and_controlled_fixture' | 'user_quote_and_retrieved_source'; assumptions: string[] }
export interface ResearchSynthesis { mode: 'mock' | 'openai'; inputs: Inputs; history: Turn[]; citations: ResearchCitation[];
  findings: ResearchFinding[]; limitations?: string[]; calculation: ResearchCalculation | null; instructions: string;
  maxInputTokens: number; maxOutputTokens: number; store: false; tools: readonly never[] }
export interface ResearchProviderAccounting {
  phase: 'retrieval' | 'synthesis'; responseReceived: boolean; inputTokens: number | null; outputTokens: number | null; searchCalls: number | null;
  httpStatus: number | null; headersMs: number | null; bodyMs: number | null;
  documents: { attempted: number; retrieved: number; excerptMatched: number; verificationMs: number | null } | null;
  rejectedClaims: { index: number; reason: string }[];
}
export interface ResearchProvider {
  readonly mode: 'mock' | 'openai';
  readonly enabled?: boolean;
  readonly execution?: 'intercepted' | 'live';
  getAccounting?: (signal?: AbortSignal) => readonly ResearchProviderAccounting[];
  retrieve(request: { mode: 'mock' | 'openai'; queries: ResearchQuery[]; maxSearchCalls: 2; maxSources: 4; maxClaims: 8;
    maxBytes: number; maxInputTokens: number; maxOutputTokens: number }, signal: AbortSignal): Promise<unknown>;
  synthesize(request: ResearchSynthesis, signal: AbortSignal): Promise<unknown>;
}
/** Documented mock response shape; runtime validation remains mandatory. */
export interface ResearchRetrieval {
  mode: 'mock' | 'openai'; sources: RetrievedSource[]; limitations?: string[];
  claims: { id: string; sourceId: string; excerpt: string; subjectId: string; taxYear: null;
    quantity: ResearchCitation['quantity']; kind: ResearchFinding['kind']; key: string }[];
  usage: ResearchUsage;
}
