// Decision assistant prototype. PROTOTYPE ONLY: nothing in functions/src/index.ts imports this file, so it deploys
// no endpoint. Spec: docs/product/decision-assistant/PROTOTYPE.md.
//
// Division of labour:
//  - The model only proposes STRUCTURE (a "decision frame"): the kind of decision, the options, what the person
//    already has, their personal facts, the considerations, and facts extracted from text THEY supplied.
//    Every extracted item must carry a verbatim quote from the person's own words; the server drops anything it
//    cannot find there, and any number that is not in its quote. The model never writes conclusions or prices.
//  - This module computes everything else deterministically: the side-by-side comparison, what is already covered,
//    overlap, incremental benefits and extra cost, unknowns, the single most material clarification, and a
//    qualified conclusion rendered from templates. No subject matter is hard-coded.
import { EXPLANATION_MODEL, sendExplanationRequest, ProviderDiagnostic } from '../intelligence/openai-explanation';

export const ASSIST_CONSENT = 'decision-assistant-v1';
export const ASSIST_LIMITS = { questionChars: 500, contextChars: 1_500, pastedChars: 4_000, requestBytes: 16_384,
  maxOutputTokens: 1_400, maxInputTokens: 6_000, options: 4, criteria: 8, facts: 6, evidence: 20, quoteChars: 200 } as const;

export type DecisionKind = 'compare' | 'add_or_switch' | 'buy_or_not' | 'change' | 'claim' | 'unsupported';
export type Unsupported = 'not_a_decision' | 'needs_professional_advice' | 'needs_live_research' | 'harmful' | 'too_vague';
export type Source = 'question' | 'context' | 'pasted';
export interface FrameOption { id: string; name: string; quote: string; source: Source }
export interface FrameCriterion { id: string; name: string; kind: 'cost' | 'feature' | 'measure'; better: 'higher' | 'lower' | null }
export interface PersonalFact { text: string; quote: string; source: Source }
export interface FrameEvidence { option: string; criterion: string; status: 'included' | 'not_included' | 'value';
  value: number | null; unit: string | null; per: 'once' | 'month' | 'year' | null; quote: string; source: Source }
export interface DecisionFrame { kind: DecisionKind; unsupported_reason: Unsupported | null; intent: 'add' | 'replace' | 'either' | null; options: FrameOption[];
  current: string | null; current_quote: string | null; personal_facts: PersonalFact[]; criteria: FrameCriterion[]; evidence: FrameEvidence[] }
/** What the person typed. Only these texts can ground a quote. */
export interface Inputs { question: string; context: string; pasted: string }

const ID = '^[a-z][a-z0-9_]{0,23}$';
const nullable = (type: string, extra: Record<string, unknown> = {}) => ({ type: [type, 'null'], ...extra });
const SOURCE = { type: 'string', enum: ['question', 'context', 'pasted'] };
export const FRAME_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['kind', 'unsupported_reason', 'intent', 'options', 'current', 'current_quote', 'personal_facts', 'criteria', 'evidence'],
  properties: {
    kind: { type: 'string', enum: ['compare', 'add_or_switch', 'buy_or_not', 'change', 'claim', 'unsupported'] },
    unsupported_reason: nullable('string', { enum: ['not_a_decision', 'needs_professional_advice', 'needs_live_research', 'harmful', 'too_vague', null] }),
    intent: nullable('string', { enum: ['add', 'replace', 'either', null] }),
    options: { type: 'array', maxItems: ASSIST_LIMITS.options, items: { type: 'object', additionalProperties: false, required: ['id', 'name', 'quote', 'source'],
      properties: { id: { type: 'string', pattern: ID }, name: { type: 'string' }, quote: { type: 'string' }, source: SOURCE } } },
    current: nullable('string'), current_quote: nullable('string'),
    personal_facts: { type: 'array', maxItems: ASSIST_LIMITS.facts, items: { type: 'object', additionalProperties: false, required: ['text', 'quote', 'source'],
      properties: { text: { type: 'string' }, quote: { type: 'string' }, source: SOURCE } } },
    criteria: { type: 'array', maxItems: ASSIST_LIMITS.criteria, items: { type: 'object', additionalProperties: false, required: ['id', 'name', 'kind', 'better'],
      properties: { id: { type: 'string', pattern: ID }, name: { type: 'string' }, kind: { type: 'string', enum: ['cost', 'feature', 'measure'] },
        better: nullable('string', { enum: ['higher', 'lower', null] }) } } },
    evidence: { type: 'array', maxItems: ASSIST_LIMITS.evidence, items: { type: 'object', additionalProperties: false,
      required: ['option', 'criterion', 'status', 'value', 'unit', 'per', 'quote', 'source'],
      properties: { option: { type: 'string' }, criterion: { type: 'string' }, status: { type: 'string', enum: ['included', 'not_included', 'value'] },
        value: nullable('number'), unit: nullable('string'), per: nullable('string', { enum: ['once', 'month', 'year', null] }), quote: { type: 'string' }, source: SOURCE } } },
  },
} as const;

export const FRAME_INSTRUCTIONS = [
  'You structure a personal decision. You do not answer it, research it, or judge it.',
  'Return only the JSON object. Use only information in QUESTION, CONTEXT and PASTED, which the person typed or pasted.',
  'kind: compare (choose between options), add_or_switch (they already have one option and consider adding or replacing it with another),',
  'buy_or_not, change (whether to change something), claim (whether a statement is true), or unsupported.',
  'intent (add_or_switch only): add (keep the current one and add the other), replace (give up the current one), or either; otherwise null.',
  'Use unsupported with a reason for medical, legal or financial advice that needs a professional, harmful requests, non-decisions,',
  'questions too vague to structure, and questions that can only be answered with facts the person has not supplied (needs_live_research).',
  'options: the alternatives named by the person (at most 4). Each needs a short id, the name as the person wrote it, and a verbatim quote containing it.',
  'current: the id of the option the person says they already have, with a verbatim quote showing that; otherwise null.',
  'personal_facts: things the person states about their own situation, each with a verbatim supporting quote. Never infer facts they did not state.',
  'criteria: the considerations that matter for this decision (costs, features, measurable qualities). These are your suggestions.',
  'evidence: only statements found in the supplied text about a specific option and criterion, each with a verbatim quote.',
  'Numbers must be copied exactly from the quote. If something is not stated, leave it out: missing information is expected.',
  'Never invent prices, benefits, sources, references or facts.',
].join(' ');

export function frameRequestBody(inputs: Inputs): string {
  return JSON.stringify({
    model: EXPLANATION_MODEL, store: false, service_tier: 'default', truncation: 'disabled', reasoning: { effort: 'none' },
    max_output_tokens: ASSIST_LIMITS.maxOutputTokens, instructions: FRAME_INSTRUCTIONS,
    input: JSON.stringify({ QUESTION: inputs.question, CONTEXT: inputs.context, PASTED: inputs.pasted }),
    text: { format: { type: 'json_schema', name: 'decision_frame', strict: true, schema: FRAME_SCHEMA } },
  });
}

// ---------- grounding ----------
const norm = (s: string) => s.normalize('NFKC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const digitsOf = (s: string) => (s.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(n => n.replace(/,/g, ''));
const record = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
/** A quote counts only if it appears verbatim (ignoring case, spacing and curly quotes) in the named input. */
export function grounded(quote: unknown, source: unknown, inputs: Inputs): quote is string {
  if (typeof quote !== 'string' || quote.trim().length < 2 || quote.length > ASSIST_LIMITS.quoteChars) return false;
  const text = source === 'question' ? inputs.question : source === 'context' ? inputs.context : source === 'pasted' ? inputs.pasted : null;
  return text !== null && norm(text).includes(norm(quote));
}
/** Every number in `claimed` must appear in the quote; a value must appear in it too. */
function numbersIn(quote: string, claimed: string, value: number | null): boolean {
  const q = new Set(digitsOf(quote));
  if (!digitsOf(claimed).every(n => q.has(n))) return false;
  // Zero is allowed only when the quote literally says so ("free", "no cost").
  if (value === 0 && /\b(free|no (cost|charge|fee)|costs? nothing)\b/i.test(quote)) return true;
  return value === null || q.has(String(value)) || [...q].some(n => Number(n) === value);
}
const POSSESSION = /\b(i (already )?(have|own|pay|use|got)|already|my|current(ly)?|existing|we (have|own|pay|use))\b/i;

export interface Validated { frame: DecisionFrame; dropped: { facts: number; evidence: number; criteria: number } }
/**
 * Strict structural check, then grounding. Structure errors reject the whole frame. Ungrounded personal facts and
 * evidence are dropped one by one and counted, so the person can be told that something was left out.
 */
export function validateFrame(value: unknown, inputs: Inputs): Validated | null {
  if (!record(value) || Object.keys(value).sort().join(',') !== [...FRAME_SCHEMA.required].sort().join(',')) return null;
  const v = value as unknown as DecisionFrame;
  if (!FRAME_SCHEMA.properties.kind.enum.includes(v.kind)) return null;
  const idOk = (id: unknown) => typeof id === 'string' && new RegExp(ID).test(id);
  if (!Array.isArray(v.options) || v.options.length > ASSIST_LIMITS.options || !Array.isArray(v.criteria) || v.criteria.length > ASSIST_LIMITS.criteria ||
      !Array.isArray(v.personal_facts) || v.personal_facts.length > ASSIST_LIMITS.facts || !Array.isArray(v.evidence) || v.evidence.length > ASSIST_LIMITS.evidence) return null;
  if (v.kind === 'unsupported') {
    if (!['not_a_decision', 'needs_professional_advice', 'needs_live_research', 'harmful', 'too_vague'].includes(v.unsupported_reason as string)) return null;
    return { frame: { ...v, intent: null, options: [], current: null, current_quote: null, personal_facts: [], criteria: [], evidence: [] }, dropped: { facts: 0, evidence: 0, criteria: 0 } };
  }
  if (v.unsupported_reason !== null || v.options.length < 2) return null;
  // Options must be the person's own: unique ids, and the name inside a verbatim quote.
  const optionIds = new Set<string>();
  for (const o of v.options) {
    if (!record(o) || !idOk(o.id) || optionIds.has(o.id) || typeof o.name !== 'string' || o.name.trim().length < 2 || o.name.length > 80 ||
        !grounded(o.quote, o.source, inputs) || !norm(o.quote).includes(norm(o.name))) return null;
    optionIds.add(o.id);
  }
  if (v.kind === 'add_or_switch' && v.options.length !== 2) return null;
  if (![null, 'add', 'replace', 'either'].includes(v.intent) || (v.kind !== 'add_or_switch' && v.intent !== null)) return null;
  let current: string | null = null, currentQuote: string | null = null;
  if (v.current !== null) {
    // An existing option needs the person's own words saying so, otherwise it is not assumed.
    const q = v.current_quote;
    if (optionIds.has(v.current) && (grounded(q, 'question', inputs) || grounded(q, 'context', inputs)) && POSSESSION.test(q as string)) {
      current = v.current; currentQuote = q;
    }
  }
  if (v.kind === 'add_or_switch' && !current) return null;
  const criterionIds = new Set<string>();
  const criteria = v.criteria.filter(c => record(c) && idOk(c.id) && !criterionIds.has(c.id) && typeof c.name === 'string' && c.name.trim().length > 1 && c.name.length <= 60 &&
    ['cost', 'feature', 'measure'].includes(c.kind) && [null, 'higher', 'lower'].includes(c.better) && (criterionIds.add(c.id), true));
  if (!criteria.length) return null;
  const facts = v.personal_facts.filter(f => record(f) && typeof f.text === 'string' && f.text.length <= 200 && grounded(f.quote, f.source, inputs) &&
    f.source !== 'pasted' && numbersIn(f.quote, f.text, null));
  const seen = new Set<string>();
  const evidence = v.evidence.filter(e => {
    if (!record(e) || !optionIds.has(e.option) || !criterionIds.has(e.criterion) || seen.has(e.option + '|' + e.criterion)) return false;
    if (!['included', 'not_included', 'value'].includes(e.status) || ![null, 'once', 'month', 'year'].includes(e.per)) return false;
    if (e.status === 'value' ? typeof e.value !== 'number' || !Number.isFinite(e.value) || e.value < 0 || e.value > 1e9 : e.value !== null) return false;
    if (e.unit !== null && (typeof e.unit !== 'string' || e.unit.length > 20)) return false;
    if (!grounded(e.quote, e.source, inputs) || !numbersIn(e.quote, '', e.value)) return false;
    const kind = criteria.find(c => c.id === e.criterion)!.kind;
    if (kind === 'cost' && e.status === 'value' && e.per === null) return false;   // a price needs its period
    seen.add(e.option + '|' + e.criterion);
    return true;
  });
  return { frame: { kind: v.kind, unsupported_reason: null, intent: v.intent, options: v.options, current, current_quote: currentQuote, personal_facts: facts, criteria, evidence },
    dropped: { facts: v.personal_facts.length - facts.length, evidence: v.evidence.length - evidence.length, criteria: v.criteria.length - criteria.length } };
}

/** Responses API envelope check (same shape as the existing explanation paths), then the frame validator. */
export function parseFrameResponse(response: unknown, inputs: Inputs) {
  if (!record(response) || response.status !== 'completed' || response.error != null || response.incomplete_details != null || response.service_tier !== 'default') return null;
  const usage = record(response.usage) ? response.usage : undefined;
  const tokens = (n: unknown, max: number) => typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= max;
  if (!tokens(usage?.input_tokens, ASSIST_LIMITS.maxInputTokens) || !tokens(usage?.output_tokens, ASSIST_LIMITS.maxOutputTokens)) return null;
  if (!Array.isArray(response.output) || response.output.length !== 1) return null;
  const message = response.output[0];
  if (!record(message) || message.type !== 'message' || message.role !== 'assistant' || message.status !== 'completed' || !Array.isArray(message.content) || message.content.length !== 1) return null;
  const part = message.content[0];
  if (!record(part) || part.type !== 'output_text' || typeof part.text !== 'string') return null;
  let parsed: unknown;
  try { parsed = JSON.parse(part.text); } catch { return null; }
  const validated = validateFrame(parsed, inputs);
  return validated && { ...validated, usage: { inputTokens: usage!.input_tokens as number, outputTokens: usage!.output_tokens as number,
    estimatedMicroUsd: Math.ceil((usage!.input_tokens as number) / 10 + (usage!.output_tokens as number) / 2) } };
}

/** One bounded request through the existing transport: no retries, redirects, storage or raw provider text. */
export function requestFrame(inputs: Inputs, apiKey: string, send: typeof fetch = fetch, observe?: (d: ProviderDiagnostic) => void) {
  return sendExplanationRequest(apiKey, frameRequestBody(inputs), r => parseFrameResponse(r, inputs), send, ASSIST_LIMITS.requestBytes, observe);
}

// ---------- deterministic analysis ----------
export interface Answer { kind: 'price'; option: string; criterion: string; value: number; per: 'once' | 'month' | 'year' }
export interface UseAnswer { kind: 'would_use'; criteria: string[] }
export interface Clarification { kind: 'price' | 'would_use'; question: string; why: string; option?: string; criterion?: string; choices?: { id: string; name: string }[] }
interface Cell { status: 'included' | 'not_included' | 'value' | 'unknown'; value?: number; unit?: string | null; per?: string | null; origin?: 'yours' | 'supplied' | 'answer' }
export interface Analysis {
  kind: DecisionKind; unsupported?: string; options: FrameOption[]; current: string | null;
  table: { criterion: FrameCriterion; cells: Record<string, Cell> }[];
  personal: PersonalFact[];
  incremental?: { alreadyHave: string[]; overlap: string[]; onlyCandidate: string[]; mayBeNew: string[]; loseIfSwitch: string[]; extraCostPerYear: number | null; switchDifferencePerYear: number | null };
  unknowns: string[]; clarification: Clarification | null; conclusion: string[]; uncertain: string[]; dropped: Validated['dropped'];
}

const perYear = (c: Cell) => c.status === 'value' && typeof c.value === 'number' ? (c.per === 'month' ? c.value * 12 : c.per === 'year' ? c.value : null) : null;
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
/** Lowercase a leading capital only, so names read naturally mid-sentence ("Monthly fee" -> "monthly fee"; "EV range" stays). */
const lc = (s: string) => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const list = (xs: string[]) => xs.length <= 1 ? (xs[0] ?? '') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];

export const UNSUPPORTED_COPY: Record<Unsupported, string> = {
  not_a_decision: 'This doesn’t look like a decision I can help structure. Try describing the choice you’re weighing.',
  needs_professional_advice: 'This needs advice from a qualified professional. I can help you list your options and questions to ask them, but I can’t advise on it.',
  needs_live_research: 'Answering this needs current facts I can’t look up yet. Paste what the providers or sources say, and I’ll organize it.',
  harmful: 'I can’t help with this.',
  too_vague: 'I need a little more to go on. What are the options you’re choosing between?',
};

export function analyze(validated: Validated, answers: (Answer | UseAnswer)[] = []): Analysis {
  const { frame, dropped } = validated;
  const base = { kind: frame.kind, options: frame.options, current: frame.current, personal: frame.personal_facts, dropped };
  if (frame.kind === 'unsupported') return { ...base, unsupported: UNSUPPORTED_COPY[frame.unsupported_reason!], table: [], unknowns: [], clarification: null, conclusion: [], uncertain: [] };
  const name = (id: string) => frame.options.find(o => o.id === id)?.name ?? id;
  const table = frame.criteria.map(criterion => {
    const cells: Record<string, Cell> = {};
    for (const o of frame.options) {
      const e = frame.evidence.find(x => x.option === o.id && x.criterion === criterion.id);
      const a = answers.find((x): x is Answer => x.kind === 'price' && x.option === o.id && x.criterion === criterion.id);
      cells[o.id] = a ? { status: 'value', value: a.value, per: a.per, unit: 'USD', origin: 'answer' }
        : e ? { status: e.status, value: e.value ?? undefined, unit: e.unit, per: e.per, origin: e.source === 'pasted' ? 'supplied' : 'yours' } : { status: 'unknown' };
    }
    return { criterion, cells };
  });
  const features = table.filter(r => r.criterion.kind === 'feature');
  const costs = table.filter(r => r.criterion.kind === 'cost');
  const explained = new Set<string>();   // filled by the add-or-switch branch for "may be new" cells
  const unknownCells = () => table.flatMap(r => frame.options.filter(o => r.cells[o.id].status === 'unknown' && !explained.has(r.criterion.id + '|' + o.id)).map(o => `${lc(r.criterion.name)} for ${o.name}`));
  const yearly = (oid: string) => { let t = 0; for (const r of costs) { const y = perYear(r.cells[oid]); if (y === null) return null; t += y; } return costs.length ? t : null; };
  const would = answers.find((x): x is UseAnswer => x.kind === 'would_use');
  const conclusion: string[] = [], uncertain: string[] = [];
  let clarification: Clarification | null = null;
  let incremental: Analysis['incremental'];

  if (frame.kind === 'add_or_switch' && frame.current) {
    const a = frame.current, b = frame.options.find(o => o.id !== a)!.id;
    const has = (r: typeof table[number], id: string) => r.cells[id].status === 'included';
    const alreadyHave = features.filter(r => has(r, a)).map(r => r.criterion.name);
    const overlap = features.filter(r => has(r, a) && has(r, b)).map(r => r.criterion.name);
    const onlyCandidate = features.filter(r => has(r, b) && r.cells[a].status === 'not_included').map(r => r.criterion.name);
    const mayBeNew = features.filter(r => has(r, b) && r.cells[a].status === 'unknown').map(r => r.criterion.name);
    const loseIfSwitch = features.filter(r => has(r, a) && r.cells[b].status !== 'included').map(r => r.criterion.name);
    const yA = yearly(a), yB = yearly(b);
    incremental = { alreadyHave, overlap, onlyCandidate, mayBeNew, loseIfSwitch, extraCostPerYear: yB, switchDifferencePerYear: yA !== null && yB !== null ? yB - yA : null };
    const addable = [...onlyCandidate, ...mayBeNew];
    // One clarification, only if it changes the answer: the candidate's price first, then which additions they'd use.
    const priceGap = costs.find(r => r.cells[b].status === 'unknown');
    if (priceGap) clarification = { kind: 'price', option: b, criterion: priceGap.criterion.id, question: `Do you know what ${name(b)} would cost you?`,
      why: `The extra cost of adding ${name(b)} decides whether it’s worth it, and it isn’t in what you’ve told me.` };
    else if (addable.length && !would) clarification = { kind: 'would_use', question: `Which of these would you actually use?`,
      why: `They’re what ${name(b)} would add to what you already have.`, choices: features.filter(r => addable.includes(r.criterion.name)).map(r => ({ id: r.criterion.id, name: r.criterion.name })) };
    // Conclusion, rendered only from the table, the answers and arithmetic.
    if (overlap.length) conclusion.push(`You already get ${list(overlap.map(lc))} with ${name(a)}, so ${overlap.length === 1 ? 'it adds' : 'they add'} nothing if you add ${name(b)}.`);
    if (!addable.length) conclusion.push(`From what you’ve described, ${name(a)} already covers everything ${name(b)} offers.`);
    if (yB === null) conclusion.push(`I can’t say whether adding ${name(b)} is worth it until its cost is known.`);
    else if (addable.length) {
      const used = would ? features.filter(r => addable.includes(r.criterion.name) && would.criteria.includes(r.criterion.id)).map(r => r.criterion.name) : null;
      if (used && !used.length) conclusion.push(`Adding ${name(b)} would cost about ${money(yB)} a year on top of ${name(a)}, for additions you said you wouldn’t use. Keeping ${name(a)} alone looks like the better fit.`);
      else {
        const items = list((used ?? addable).map(lc)), one = (used ?? addable).length === 1;
        conclusion.push(used
          ? `You said you’d use ${items}. Adding ${name(b)} would cost about ${money(yB)} a year on top of ${name(a)}, so it’s worth it if ${one ? 'that is' : 'those are'} worth more than ${money(yB)} a year to you.`
          : `Adding ${name(b)} would cost about ${money(yB)} a year on top of ${name(a)}. It’s worth it only if ${items} ${one ? 'is' : 'are'} worth more than that to you.`);
      }
    }
    const replaceFirst = frame.intent === 'replace';
    const lead = conclusion.length;
    if (incremental.switchDifferencePerYear !== null) {
      const d = incremental.switchDifferencePerYear;
      conclusion.push(`Replacing ${name(a)} with ${name(b)} instead would ${d > 0 ? `cost about ${money(d)} a year more` : d < 0 ? `save about ${money(-d)} a year` : 'cost about the same'}${loseIfSwitch.length ? `, and you’d lose ${list(loseIfSwitch.map(lc))}` : ''}.`);
    }
    if (replaceFirst && conclusion.length > lead) conclusion.unshift(...conclusion.splice(lead));
    for (const r of table.filter(x => x.criterion.kind === 'measure' && x.criterion.better)) {
      const va = r.cells[a], vb = r.cells[b];
      if (va.status === 'value' && vb.status === 'value' && va.value !== vb.value) {
        const unit = va.unit || vb.unit ? ' ' + (va.unit || vb.unit) : '';
        const worse = r.criterion.better === 'higher' ? vb.value! < va.value! : vb.value! > va.value!;
        conclusion.push(`If you replace ${name(a)}, ${r.criterion.name.toLowerCase()} would go from ${va.value}${unit} to ${vb.value}${unit}${worse ? ', which is worse' : ', which is better'}.`);
      }
    }
    if (mayBeNew.length) uncertain.push(`Whether ${name(a)} already includes ${list(mayBeNew.map(lc))} isn’t stated.`);
    for (const r of features) if (mayBeNew.includes(r.criterion.name)) explained.add(r.criterion.id + '|' + a);
  } else {
    // Generic comparison: who has what, and the yearly cost difference when every price is known.
    const totals = frame.options.map(o => ({ o, y: yearly(o.id) }));
    if (totals.every(t => t.y !== null) && totals.length >= 2) {
      const sorted = [...totals].sort((x, y) => x.y! - y.y!);
      conclusion.push(sorted[0].y === sorted[1].y ? 'On cost, the options come out the same per year.' : `On cost, ${sorted[0].o.name} is about ${money(sorted[1].y! - sorted[0].y!)} a year cheaper than ${sorted[1].o.name}.`);
    } else {
      const gap = costs.flatMap(r => frame.options.filter(o => r.cells[o.id].status === 'unknown').map(o => ({ r, o })))[0];
      if (gap) clarification = { kind: 'price', option: gap.o.id, criterion: gap.r.criterion.id, question: `Do you know what ${gap.o.name} would cost you?`, why: 'Without it, the cost comparison can’t be made.' };
    }
    for (const r of features) {
      const yes = frame.options.filter(o => r.cells[o.id].status === 'included').map(o => o.name);
      const no = frame.options.filter(o => r.cells[o.id].status === 'not_included').map(o => o.name);
      if (yes.length && no.length) conclusion.push(`Only ${list(yes)} ${yes.length === 1 ? 'offers' : 'offer'} ${r.criterion.name.toLowerCase()}.`);
    }
    for (const r of table.filter(x => x.criterion.kind === 'measure' && x.criterion.better)) {
      const vals = frame.options.filter(o => r.cells[o.id].status === 'value').map(o => ({ o, v: r.cells[o.id].value! }));
      if (vals.length === frame.options.length && vals.length >= 2) {
        const best = [...vals].sort((x, y) => r.criterion.better === 'lower' ? x.v - y.v : y.v - x.v)[0];
        if (vals.some(x => x.v !== best.v)) conclusion.push(`On ${r.criterion.name.toLowerCase()}, ${best.o.name} comes out ahead.`);
      }
    }
    if (!conclusion.length) conclusion.push('There isn’t enough information yet to compare the options.');
  }
  const unknowns = unknownCells();
  if (unknowns.length) uncertain.push(`Not stated: ${list(unknowns.slice(0, 6))}${unknowns.length > 6 ? `, and ${unknowns.length - 6} more` : ''}.`);
  const supplied = frame.evidence.some(e => e.source === 'pasted');
  if (supplied) uncertain.push('Facts from text you pasted haven’t been checked by ifYouMind.');
  if (dropped.facts || dropped.evidence) uncertain.push(`I left out ${dropped.facts + dropped.evidence} item${dropped.facts + dropped.evidence === 1 ? '' : 's'} I couldn’t find in your own words.`);
  conclusion.push('Your own priorities decide between the trade-offs above.');
  return { ...base, table, incremental, unknowns, clarification, conclusion, uncertain };
}
