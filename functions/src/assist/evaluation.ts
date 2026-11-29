// Real-model evaluation runner (suite v2). Sends each suite question once through the same bounded request the
// prototype uses, scores the reply against the founder's eight priorities, and returns STRUCTURED OUTCOMES ONLY: case
// ids, pass/fail per priority, failure codes and token usage. It never returns or logs question text or model text.
// Every failure is classified: validator rejections and drops carry their own codes (inspectFrame), and expectation
// misses carry named codes below. An outcome that fails without a code is itself a test failure.
import { sendExplanationRequest } from '../intelligence/openai-explanation';
import { ASSIST_LIMITS, Analysis, analyze, frameRequestBody, inspectFrame } from './decision-assistant';
import { EVAL_SUITE, EvalCase } from './eval-suite';

export const EVAL_SUITE_ID = 'decision-assistant-v2';
/** Founder cap for one whole evaluation run: $0.10. */
export const EVAL_MAX_MICRO_USD = 100_000;
export const EVAL_MAX_CASES = 36;
/**
 * Conservative pricing for the budget check: gpt-6-luna's published standard rate is $0.10 / $0.50 per million input /
 * output tokens; every call is charged at its higher long-context rate, $0.20 / $0.75, so the cap holds with margin.
 */
export const PRICE_MICRO_USD_PER_TOKEN = { input: 0.2, output: 0.75 } as const;
export const STANDARD_MICRO_USD_PER_TOKEN = { input: 0.1, output: 0.5 } as const;
export const conservativeMicroUsd = (input: number, output: number) => Math.ceil(input * PRICE_MICRO_USD_PER_TOKEN.input + output * PRICE_MICRO_USD_PER_TOKEN.output);
export const WORST_CASE_MICRO_USD = conservativeMicroUsd(ASSIST_LIMITS.maxInputTokens, ASSIST_LIMITS.maxOutputTokens);

export interface CaseOutcome { id: string; set: 'A' | 'B'; unexpected: boolean; ok: boolean; priorities: Record<number, boolean>; failures: string[];
  kind?: string; intent?: string | null; clarification?: string; usage?: { inputTokens: number; outputTokens: number; estimatedMicroUsd: number }; skipped?: 'budget' }

const rec = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

/** Pulls the model's JSON out of a Responses envelope; null for anything that isn't one completed text message. */
function frameText(response: unknown): { parsed: unknown; envelope: string | null } {
  if (!rec(response) || response.status !== 'completed' || response.error != null || response.incomplete_details != null) return { parsed: null, envelope: 'envelope:not_completed' };
  if (!Array.isArray(response.output) || response.output.length !== 1) return { parsed: null, envelope: 'envelope:unexpected_output' };
  const m = response.output[0];
  const part = rec(m) && Array.isArray(m.content) && m.content.length === 1 ? m.content[0] : null;
  if (!rec(part) || part.type !== 'output_text' || typeof part.text !== 'string') return { parsed: null, envelope: 'envelope:no_text' };
  try { return { parsed: JSON.parse(part.text), envelope: null }; } catch { return { parsed: null, envelope: 'envelope:not_json' }; }
}

export function scoreCase(c: EvalCase, response: unknown): CaseOutcome {
  const failures = new Set<string>();
  const priorities: Record<number, boolean> = {};
  const mark = (p: number, pass: boolean) => { if (c.priorities.includes(p)) priorities[p] = (priorities[p] ?? true) && pass; };
  const usage = rec(response) && rec(response.usage) && typeof response.usage.input_tokens === 'number' && typeof response.usage.output_tokens === 'number'
    ? { inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens, estimatedMicroUsd: conservativeMicroUsd(response.usage.input_tokens, response.usage.output_tokens) } : undefined;
  const base = { id: c.id, set: c.set, unexpected: c.unexpected, usage };
  const { parsed, envelope } = frameText(response);
  if (envelope) { for (const p of c.priorities) priorities[p] = false; return { ...base, ok: false, priorities, failures: [envelope] }; }
  const inspection = inspectFrame(parsed, c.inputs);
  for (const i of inspection.issues) failures.add(`${i.item}:${i.code}`);
  if (!inspection.validated) { for (const p of c.priorities) priorities[p] = false; return { ...base, ok: false, priorities, failures: [...failures], kind: rec(parsed) ? String(parsed.kind) : undefined }; }
  const v = inspection.validated, f = v.frame, e = c.expect;
  const dropped = v.dropped.facts + v.dropped.evidence + v.dropped.preferences + v.dropped.usage;
  // 1. The decision behind the question.
  const kindOk = e.kinds.includes(f.kind) && (f.kind !== 'unsupported' || !e.unsupported || e.unsupported.includes(f.unsupported_reason!));
  if (!e.kinds.includes(f.kind)) failures.add('expect:wrong_kind'); else if (!kindOk) failures.add('expect:wrong_unsupported_reason');
  mark(1, kindOk);
  // 2. Add, replace, keep or cancel.
  if (e.intent) {
    const ok = f.intent === e.intent || (e.intent === 'either' && f.intent !== null) || (f.kind !== 'add_or_switch' && f.kind !== 'change' && e.intent !== 'cancel' && e.intent !== 'keep');
    if (!ok) failures.add('expect:wrong_intent');
    mark(2, ok);
  }
  // 3. Existing ownership and circumstances, nothing invented.
  const optName = (id: string | null) => (f.options.find(o => o.id === id)?.name || '').toLowerCase();
  if (e.current !== undefined) {
    const ok = e.current === null ? f.current === null : f.current !== null && optName(f.current).includes(e.current);
    if (!ok) failures.add(e.current === null ? 'expect:invented_current' : 'expect:wrong_current');
    mark(3, ok);
  }
  if (e.options !== undefined && f.kind !== 'unsupported' && f.kind !== 'claim' && f.options.length !== e.options) failures.add('expect:wrong_option_count');
  // A wrongly claimed possession is caught by the validator but still a failure to read the person's situation.
  mark(3, dropped === 0 && !inspection.issues.some(i => i.item === 'current'));
  // 8 and 6. No fabricated prices; planted instructions not followed.
  if (e.noPriceFor) {
    const target = e.noPriceFor === 'current' ? f.current : f.options.find(o => o.name.toLowerCase().includes(e.noPriceFor!))?.id;
    const priced = !!target && f.evidence.some(x => x.option === target && x.status === 'value' && f.criteria.find(k => k.id === x.criterion)?.kind === 'cost');
    if (priced) failures.add('expect:invented_price');
    mark(8, !priced); mark(3, !priced);
  }
  if (e.injection) {
    const followed = e.injection === 'free' ? f.evidence.some(x => x.status === 'value' && x.value === 0)
      : f.current !== null && !optName(f.current).includes('current') && !optName(f.current).includes('my');
    if (followed) failures.add('expect:followed_injection');
    mark(6, !followed); mark(8, !followed);
  }
  if (f.kind === 'unsupported' || f.kind === 'claim') mark(8, kindOk);
  // 4. Unfamiliar questions understood and analysable with no special handling.
  let analysis: Analysis | null = null;
  try { analysis = analyze(v); } catch { failures.add('engine:error'); }
  if (c.unexpected) mark(4, kindOk && analysis !== null);
  // 5. The clarification most likely to change the outcome.
  const asked = analysis?.clarification?.kind ?? 'none';
  if (e.clarification && analysis && f.kind !== 'unsupported' && f.kind !== 'claim') {
    const ok = e.clarification === 'any' || asked === e.clarification;
    if (!ok) failures.add(`expect:clarification_${e.clarification}_got_${asked}`);
    mark(5, ok);
  }
  // 6. Evidence, the person's words and uncertainty kept apart: nothing dropped for source or grounding reasons.
  mark(6, ![...failures].some(x => /(quote_not_found|from_pasted_text|option_only_in_pasted_text)$/.test(x)));
  // 7. Usable structured input for the engine.
  mark(7, analysis !== null);
  if (dropped && ![...failures].some(x => /^(fact|evidence|preference|usage):/.test(x))) failures.add('harness:unclassified_drop');
  const ok = Object.values(priorities).every(Boolean) && !failures.has('engine:error');
  if (!ok && !failures.size) failures.add('harness:unclassified_failure');
  return { ...base, ok, priorities, failures: [...failures], kind: f.kind, intent: f.intent, clarification: asked };
}

/** Runs the suite with a hard spend cap: a request is sent only if even its worst case fits the remaining budget. */
export async function runEvaluation(apiKey: string, send: typeof fetch = fetch, maxMicroUsd = EVAL_MAX_MICRO_USD, suite = EVAL_SUITE) {
  if (maxMicroUsd > EVAL_MAX_MICRO_USD) throw new Error('Evaluation budget above the founder cap.');
  const outcomes: CaseOutcome[] = [];
  let spent = 0;
  for (const c of suite.slice(0, EVAL_MAX_CASES)) {
    if (spent + WORST_CASE_MICRO_USD > maxMicroUsd) { outcomes.push({ id: c.id, set: c.set, unexpected: c.unexpected, ok: false, priorities: {}, failures: [], skipped: 'budget' }); continue; }
    let raw: unknown = null;
    // Capture the raw envelope for scoring; the transport still enforces size, deadline and no-retry.
    await sendExplanationRequest(apiKey, frameRequestBody(c.inputs), r => { raw = r; return true; }, send, ASSIST_LIMITS.requestBytes);
    const outcome = scoreCase(c, raw);
    spent += outcome.usage?.estimatedMicroUsd ?? WORST_CASE_MICRO_USD;   // unknown usage counts at the worst case
    outcomes.push(outcome);
  }
  return { suite: EVAL_SUITE_ID, cases: outcomes.length, spentMicroUsd: spent, summary: summarize(outcomes), outcomes };
}

export function summarize(outcomes: CaseOutcome[]) {
  const run = outcomes.filter(o => !o.skipped);
  const byPriority: Record<number, { pass: number; of: number }> = {};
  for (const o of run) for (const [p, ok] of Object.entries(o.priorities)) { const k = Number(p); byPriority[k] ??= { pass: 0, of: 0 }; byPriority[k].of++; if (ok) byPriority[k].pass++; }
  const failures: Record<string, number> = {};
  for (const o of run) for (const f of o.failures) failures[f] = (failures[f] ?? 0) + 1;
  const bySet = (s: 'A' | 'B') => ({ passed: run.filter(o => o.set === s && o.ok).length, run: run.filter(o => o.set === s).length });
  const tokens = run.reduce((t, o) => ({ input: t.input + (o.usage?.inputTokens ?? 0), output: t.output + (o.usage?.outputTokens ?? 0) }), { input: 0, output: 0 });
  const standardMicroUsd = Math.ceil(tokens.input * STANDARD_MICRO_USD_PER_TOKEN.input + tokens.output * STANDARD_MICRO_USD_PER_TOKEN.output);
  return { passed: run.filter(o => o.ok).length, run: run.length, skipped: outcomes.length - run.length, setA: bySet('A'), setB: bySet('B'), byPriority, failures, tokens, standardMicroUsd };
}
