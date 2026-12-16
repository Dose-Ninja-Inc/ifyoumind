import { Injectable, inject } from '@angular/core';
import { approvedSourceUrl, PUBLIC_SUBJECTS } from './research-contract';
import { Functions, httpsCallable } from '@angular/fire/functions';

// Founder-only decision assistant. Shapes mirror functions/src/assist (decision-assistant.ts, assist-request.ts).
export const ASSIST_CONSENT = 'decision-assistant-v1';
export type Per = 'once' | 'hour' | 'use' | 'week' | 'month' | 'year';
export interface Inputs { question: string; context: string; pasted: string }
export interface FrameOption { id: string; name: string; quote: string; source: 'question' | 'context' | 'pasted'; implicit?: boolean }
export interface Criterion { id: string; name: string; kind: 'cost' | 'feature' | 'measure'; better: 'higher' | 'lower' | null }
export interface Cell { status: 'included' | 'not_included' | 'value' | 'unknown'; value?: number; unit?: string | null; per?: Per | null; origin?: 'yours' | 'supplied' | 'answer' | 'implied'; quote?: string }
export interface Clarification { kind: 'price' | 'usage' | 'would_use' | 'priority' | 'what_matters' | 'describe'; known?: number; question: string; why: string; option?: string; criterion?: string; per?: string; choices?: { id: string; name: string }[] }
export interface Analysis {
  kind: 'compare' | 'add_or_switch' | 'buy_or_not' | 'change' | 'claim' | 'unsupported'; route: 'analyze' | 'research' | 'professional' | 'clarify' | 'refuse' | 'not_a_decision';
  intent: 'add' | 'replace' | 'keep' | 'cancel' | 'either' | null; unsupported?: string; claim?: string; options: FrameOption[]; current: string | null;
  currentBasis: 'owns' | 'does_now' | null; table: { criterion: Criterion; cells: Record<string, Cell> }[]; personal: { text: string; quote: string }[];
  preferred: string[]; unknowns: string[]; clarification: Clarification | null; conclusion: string[]; uncertain: string[];
}
export type Answer = { kind: 'price'; option: string; criterion: string; value: number; per: Per } | { kind: 'usage'; option: string; amount: number; period: 'week' | 'month' | 'year' }
  | { kind: 'would_use' | 'priority'; criteria: string[] };
export type Correction = { field: 'intent'; value: 'add' | 'replace' | 'keep' | 'cancel' | 'either' } | { field: 'current'; option: string | null } | { field: 'kind'; value: 'compare' | 'add_or_switch' };
/** The answer-first reply (functions/src/assist/companion.ts CompanionView). */
export interface Point { kind: 'benefit' | 'drawback' | 'consideration' | 'cost'; title: string; detail: string; for_you: string | null; basis: 'your_words' | 'pasted_text' | 'general_knowledge'; quote: string | null; verify: boolean }
export interface CompanionView {
  route: 'answer' | 'professional' | 'harmful' | 'not_a_question'; intent: string; understood: string; answer: string[]; points: Point[];
  recommendation: { verdict: string | null; depends_on: string[] }; to_check: string[]; question: string | null; follow_ups: string[]; refusal?: string;
  comparison?: { options: FrameOption[]; current: string | null; table: Analysis['table']; conclusion: string[] }; removed: number;
  /** Local native emulator only; never treated as evidence without server revalidation. */
  localContext?: { said: string[]; calculation?: unknown };
}
export interface Turn { question: string; understood: string; asked?: string; told?: string; answered?: string; replying?: boolean; localContext?: { said: string[]; calculation?: unknown } }
export interface AssistResult { state: 'ok' | 'disabled' | 'limit' | 'unavailable'; answer?: CompanionView; preview?: 'simulated' }
export interface PreviewExample extends Inputs { id: string }

export interface ResearchReply { state: 'ok' | 'consent_required' | 'declined' | 'invalid' | 'not_found' | 'disabled' | 'limit' | 'unavailable';
  answer?: CompanionView; notice: string; simulation: boolean; reusedEvidence: boolean; failure?: string;
  consentPreview?: { consent: string; queries: { subjectId: string; query: string }[]; reservationMicroUsd: number };
  citations: { id: string; subjectId: string; url: string; title: string; excerpt: string; retrievedAt: string; verification: string }[];
}

@Injectable({ providedIn: 'root' })
export class AssistService {
  private readonly functions = inject(Functions);
  researchEnabled = false;
  readonly researchFirst: boolean = false;
  async research(inputs: Inputs, history: Turn[], actionId: string, decisionId: string, research?: { consent: string; confirmedQueries: string[] }): Promise<ResearchReply> {
    if (!this.researchEnabled) throw new Error('Research disabled');
    const r = (await httpsCallable<object, ResearchReply>(this.functions, 'assistResearchPreview')({ consent: ASSIST_CONSENT, ...inputs, history, actionId, decisionId, ...(research ? { research } : {}) })).data;
    // Defense in depth for escaped clickable citations, including intercepted preview responses.
    r.citations = (r.citations ?? []).filter(c => { const s = PUBLIC_SUBJECTS.find(s => s.id === c.subjectId); return s && approvedSourceUrl(c.url, s.domains); });
    return r;
  }
  /** A new question: one bounded model request (counted against the daily and monthly limits). */
  async start(inputs: Inputs): Promise<AssistResult> {
    return (await httpsCallable<object, AssistResult>(this.functions, 'assistDecision')({ consent: ASSIST_CONSENT, ...inputs })).data;
  }
  /** A follow-up: the new question plus earlier turns from this page (kept only in this browser). Counts as a new question. */
  async followUp(inputs: Inputs, history: Turn[]): Promise<AssistResult> {
    return (await httpsCallable<object, AssistResult>(this.functions, 'assistDecision')({ consent: ASSIST_CONSENT, ...inputs, history })).data;
  }
  /** Local preview only: the example questions the simulated model understands. Empty anywhere else. */
  async examples(): Promise<PreviewExample[]> {
    // The examples function exists only in the local emulator preview; production never calls it. Same test as
    // firebase.config's useLocalEmulators (not imported here, so the config stays in the main bundle).
    if (typeof window === 'undefined' || !['localhost', '127.0.0.1'].includes(window.location.hostname)) return [];
    try { const r = (await httpsCallable<object, { examples: PreviewExample[]; researchPreview?: boolean }>(this.functions, 'assistPreviewExamples')({})).data; this.researchEnabled = r.researchPreview === true; return r.examples; } catch { return []; }
  }
}
