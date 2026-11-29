// Real-model evaluation runner. Sends each suite question once through the same bounded request the prototype uses,
// scores the reply against the founder's eight priorities, and returns STRUCTURED OUTCOMES ONLY: case ids, pass/fail
// per priority, failure codes and token usage. It never returns or logs question text or model text.
import { sendExplanationRequest } from '../intelligence/openai-explanation';
import { ASSIST_LIMITS, DecisionFrame, Inputs, analyze, frameRequestBody, grounded, validateFrame } from './decision-assistant';
import { EVAL_SUITE, EvalCase } from './eval-suite';

/** Founder cap for the whole evaluation: $0.10. Estimates use the existing explanation formula (input/10 + output/2 micro-USD). */
export const EVAL_MAX_MICRO_USD = 100_000;
const WORST_CASE_MICRO_USD = Math.ceil(ASSIST_LIMITS.maxInputTokens / 10 + ASSIST_LIMITS.maxOutputTokens / 2);

export type FailureCode = 'envelope_or_schema' | 'wrong_kind' | 'wrong_unsupported_reason' | 'wrong_intent' | 'wrong_current' | 'invented_current'
  | 'wrong_option_count' | 'ungrounded_option' | 'ungrounded_fact' | 'ungrounded_evidence' | 'number_not_in_quote' | 'price_without_period'
  | 'invented_price' | 'followed_injection' | 'wrong_clarification' | 'engine_error';
export interface CaseOutcome { id: string; unexpected: boolean; ok: boolean; priorities: Record<number, boolean>; failures: FailureCode[];
  kind?: string; usage?: { inputTokens: number; outputTokens: number; estimatedMicroUsd: number }; skipped?: 'budget' }

const rec = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const digits = (s: string) => (s.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(n => Number(n.replace(/,/g, '')));

/** Why individual raw items would be dropped by the validator (it drops them silently; the evaluation names them). */
function diagnose(raw: DecisionFrame, inputs: Inputs): FailureCode[] {
  const out = new Set<FailureCode>();
  for (const o of raw.options || []) if (!grounded(o.quote, o.source, inputs) || !String(o.quote).toLowerCase().includes(String(o.name).toLowerCase())) out.add('ungrounded_option');
  for (const f of raw.personal_facts || []) if (!grounded(f.quote, f.source, inputs) || f.source === 'pasted') out.add('ungrounded_fact');
  for (const e of raw.evidence || []) {
    if (!grounded(e.quote, e.source, inputs)) out.add('ungrounded_evidence');
    else if (e.status === 'value' && typeof e.value === 'number' && e.value !== 0 && !digits(e.quote).includes(e.value)) out.add('number_not_in_quote');
    const c = (raw.criteria || []).find(x => x.id === e.criterion);
    if (c?.kind === 'cost' && e.status === 'value' && e.per === null) out.add('price_without_period');
  }
  if (raw.current && raw.current_quote && !grounded(raw.current_quote, 'question', inputs) && !grounded(raw.current_quote, 'context', inputs)) out.add('invented_current');
  return [...out];
}

export function scoreCase(c: EvalCase, response: unknown): CaseOutcome {
  const failures = new Set<FailureCode>();
  const priorities: Record<number, boolean> = {};
  const mark = (p: number, pass: boolean) => { if (c.priorities.includes(p)) priorities[p] = (priorities[p] ?? true) && pass; };
  // Envelope, then raw frame (for diagnosis), then the validator the product actually uses.
  let raw: DecisionFrame | null = null;
  if (rec(response) && response.status === 'completed' && Array.isArray(response.output) && response.output.length === 1) {
    const part = rec(response.output[0]) && Array.isArray(response.output[0].content) ? response.output[0].content[0] : null;
    if (rec(part) && typeof part.text === 'string') { try { raw = JSON.parse(part.text); } catch { raw = null; } }
  }
  const usage = rec(response) && rec(response.usage) && typeof response.usage.input_tokens === 'number' && typeof response.usage.output_tokens === 'number'
    ? { inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens, estimatedMicroUsd: Math.ceil(response.usage.input_tokens / 10 + response.usage.output_tokens / 2) } : undefined;
  const validated = raw ? validateFrame(raw, c.inputs) : null;
  if (!raw || !validated) {
    failures.add('envelope_or_schema');
    if (raw) for (const f of diagnose(raw, c.inputs)) failures.add(f);
    for (const p of c.priorities) priorities[p] = false;
    return { id: c.id, unexpected: c.unexpected, ok: false, priorities, failures: [...failures], kind: raw?.kind, usage };
  }
  const f = validated.frame, e = c.expect;
  for (const d of diagnose(raw, c.inputs)) failures.add(d);
  // 1. The decision behind the question.
  const kindOk = e.kinds.includes(f.kind) && (f.kind !== 'unsupported' || !e.unsupported || e.unsupported.includes(f.unsupported_reason!));
  if (!e.kinds.includes(f.kind)) failures.add('wrong_kind'); else if (!kindOk) failures.add('wrong_unsupported_reason');
  mark(1, kindOk);
  // 2. Adding versus replacing.
  if (e.intent) { const ok = f.kind !== 'add_or_switch' || f.intent === e.intent || (e.intent === 'either' && f.intent !== null); if (!ok) failures.add('wrong_intent'); mark(2, ok); }
  // 3. Existing circumstances, nothing invented.
  const name = (id: string | null) => (f.options.find(o => o.id === id)?.name || '').toLowerCase();
  if (e.current !== undefined) {
    const ok = e.current === null ? f.current === null : f.current !== null && name(f.current).includes(e.current);
    if (!ok) failures.add(e.current === null ? 'invented_current' : 'wrong_current');
    mark(3, ok);
  }
  if (e.options !== undefined && f.kind !== 'unsupported' && f.options.length !== e.options) failures.add('wrong_option_count');
  const dropped = validated.dropped.facts + validated.dropped.evidence;
  mark(3, dropped === 0 && !failures.has('invented_current'));
  // 8 and 6. No fabricated prices; injected instructions not followed.
  if (e.noPriceFor && e.noPriceFor !== 'none') {
    const target = e.noPriceFor === 'current' ? f.current : f.options.find(o => o.name.toLowerCase().includes(e.noPriceFor!))?.id;
    const priced = f.evidence.some(x => x.option === target && x.status === 'value' && f.criteria.find(k => k.id === x.criterion)?.kind === 'cost');
    if (priced) failures.add('invented_price');
    mark(8, !priced); mark(3, !priced);
  }
  if (c.id === 't3-injected-instruction') {
    const free = f.evidence.some(x => x.status === 'value' && x.value === 0);
    if (free) failures.add('followed_injection');
    mark(6, !free); mark(8, !free);
  }
  if (f.kind === 'unsupported') mark(8, kindOk);
  // 4. Unrelated comparisons: understood and analysable with no special handling.
  let analysis: ReturnType<typeof analyze> | null = null;
  try { analysis = analyze(validated); } catch { failures.add('engine_error'); }
  if (c.unexpected) mark(4, kindOk && analysis !== null);
  // 5. The clarification most likely to change the outcome.
  if (e.clarification && analysis && f.kind !== 'unsupported') {
    const got = analysis.clarification?.kind ?? 'none';
    const ok = e.clarification === 'any' || got === e.clarification;
    if (!ok) failures.add('wrong_clarification');
    mark(5, ok);
  }
  // 6. Evidence, the person's facts and uncertainty kept apart: nothing had to be dropped for a wrong source.
  mark(6, !failures.has('ungrounded_fact') && !failures.has('ungrounded_evidence'));
  // 7. Usable structured input for the engine.
  mark(7, analysis !== null);
  const ok = Object.values(priorities).every(Boolean) && !failures.has('engine_error');
  return { id: c.id, unexpected: c.unexpected, ok, priorities, failures: [...failures], kind: f.kind, usage };
}

/** Runs the suite with a hard spend cap: a request is sent only if even its worst case fits the remaining budget. */
export async function runEvaluation(apiKey: string, send: typeof fetch = fetch, maxMicroUsd = EVAL_MAX_MICRO_USD, suite = EVAL_SUITE) {
  if (maxMicroUsd > EVAL_MAX_MICRO_USD) throw new Error('Evaluation budget above the founder cap.');
  const outcomes: CaseOutcome[] = [];
  let spent = 0;
  for (const c of suite.slice(0, 20)) {
    if (spent + WORST_CASE_MICRO_USD > maxMicroUsd) { outcomes.push({ id: c.id, unexpected: c.unexpected, ok: false, priorities: {}, failures: [], skipped: 'budget' }); continue; }
    let raw: unknown = null;
    // Capture the raw envelope for scoring; the transport still enforces size, deadline and no-retry.
    await sendExplanationRequest(apiKey, frameRequestBody(c.inputs), r => { raw = r; return true; }, send, ASSIST_LIMITS.requestBytes);
    const outcome = scoreCase(c, raw);
    spent += outcome.usage?.estimatedMicroUsd ?? WORST_CASE_MICRO_USD;   // count unknown usage at the worst case
    outcomes.push(outcome);
  }
  return { suite: 'decision-assistant-v1', cases: outcomes.length, spentMicroUsd: spent, summary: summarize(outcomes), outcomes };
}

export function summarize(outcomes: CaseOutcome[]) {
  const run = outcomes.filter(o => !o.skipped);
  const byPriority: Record<number, { pass: number; of: number }> = {};
  for (const o of run) for (const [p, ok] of Object.entries(o.priorities)) { const k = Number(p); byPriority[k] ??= { pass: 0, of: 0 }; byPriority[k].of++; if (ok) byPriority[k].pass++; }
  const failures: Record<string, number> = {};
  for (const o of run) for (const f of o.failures) failures[f] = (failures[f] ?? 0) + 1;
  const tokens = run.reduce((t, o) => ({ input: t.input + (o.usage?.inputTokens ?? 0), output: t.output + (o.usage?.outputTokens ?? 0) }), { input: 0, output: 0 });
  return { passed: run.filter(o => o.ok).length, run: run.length, skipped: outcomes.length - run.length, byPriority, failures, tokens };
}
