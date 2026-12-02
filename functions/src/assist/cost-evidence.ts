/** Narrow recurring-USD provenance adapter. No research, arithmetic engine, storage or model calls.
 * IDs derive from exact user-provided spans, never assistant prose or client-supplied calculation results.
 */
import { createHash } from 'node:crypto';
import { Inputs, Source, instructionLike } from './decision-assistant';

export interface CostEvidence { id: string; quote: string; source: Source; origin: string; amount: number; per: 'month' | 'year' }
interface Mention { quote: string; source: Source; origin: string; fact?: CostEvidence }
export interface CostEvidenceSet { facts: CostEvidence[]; mentions: Mention[]; own: string; overflow: boolean }
export interface CostOperand { name: string; amount: number; per: 'month' | 'year'; quote: string; source: Source }
export interface CostReference { name: string; evidence_id: string }
export interface CostArguments { mode: 'compare' | 'add' | 'replace'; baseline: CostOperand; candidate: CostOperand }
export interface CostReferenceArguments { mode: CostArguments['mode']; baseline: CostReference; candidate: CostReference }
const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 20);
const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const includesName = (text: string, name: string) => (' ' + normalize(text) + ' ').includes(' ' + normalize(name) + ' ');
const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const fields = (x: Record<string, unknown>, keys: string[]) => Object.keys(x).sort().join() === keys.sort().join();
const name = (v: unknown): v is string => typeof v === 'string' && v.trim().length >= 2 && v.length <= 80;
const money = /(?:\$|\bUSD\s*)(\d[\d,]*(?:\.\d+)?)(?![\d,]|\.\d)/gi;
const foreign = /[£€]|\b(?:EUR|GBP|CAD|AUD)\b|\b(?:C|A|CA|AU)\$/i;
// A stated saving, discount, ceiling or negated price is not the recurring bill itself.
const uncertainPrice = /\b(?:not|isn['’]t|wasn['’]t|unknown|uncertain|maybe|possibly|saves?|savings?|discount|rebate|cashback|credit|refund|cheaper|up to|starting at)\b/i;

/** Recognized cost clauses only, not general entity extraction or a universal number parser. */
export function collectCostEvidence(inputs: Inputs, history: { question: string }[] = [], latest?: Inputs): CostEvidenceSet {
  const facts: CostEvidence[] = [], mentions: Mention[] = [];
  // Personal user facts take precedence over pasted unverified material. Later user turns win.
  const sources: { text: string; source: Source }[] = [
    { text: inputs.pasted, source: 'pasted' }, { text: inputs.context, source: 'context' },
    ...history.map(t => ({ text: t.question, source: 'question' as const })), { text: inputs.question, source: 'question' },
    ...(latest ? [{ text: latest.question, source: 'question' as const }] : []),
  ];
  for (const s of sources) {
    const origin = (s.source === 'question' ? 'user' : s.source) + ':' + hash(s.text);
    // Keep decimal punctuation intact; separate alternatives/conjunctions so prices cannot migrate between options.
    const clauses = s.text.split(/\s+(?:and|versus|vs\.?|but)\s+|(?<=[.!?;])\s+|\n/gi);
    let offset = 0;
    for (const quote of clauses) {
      const start = s.text.indexOf(quote, offset); offset = start + quote.length;
      if (!quote.trim()) continue;
      const mention: Mention = { quote, source: s.source, origin };
      const amounts = [...quote.matchAll(money)];
      if (quote.length <= 200 && !instructionLike(s.text) && !foreign.test(quote) && !uncertainPrice.test(quote) && amounts.length === 1 && !/-\s*(?:\$|USD)|(?:\$|USD)\s*-/i.test(quote)) {
        const m = amounts[0], digits = m[1].replace(/,/g, '');
        const period = quote.slice(m.index! + m[0].length).match(/^[\s-]*(?:(?:a|per|each|every)[\s-]*)?(month(?:ly)?|year(?:ly)?|annual(?:ly)?)\b/i);
        const value = Number(digits), per = period && (/^month/i.test(period[1]) ? 'month' : 'year');
        if (/^(?:0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(m[1]) && Number.isFinite(value) && value <= 1e6 && per
          && !( /\bmonth(?:ly)?\b/i.test(quote) && /\byear(?:ly)?\b|\bannual(?:ly)?\b/i.test(quote))) {
          const fact: CostEvidence = { id: 'cost_' + hash(origin + ':' + start + ':' + quote), quote, source: s.source, origin, amount: value, per };
          mention.fact = fact; facts.push(fact);
        }
      }
      // Include ambiguous/unpriced corrections as tombstones; they must not resurrect an older numeric quote.
      if (/\$|\bUSD\b/i.test(quote) || amounts.length || /\bfree\b|\bcosts? nothing\b/i.test(quote) || (/\b(price|cost|quote|fee|amount)\b/i.test(quote) && /\b(unknown|incorrect|wrong|withdrawn|no longer|not sure|don't know)\b/i.test(quote))) mentions.push(mention);
    }
  }
  const overflow = mentions.length > 32;
  return { facts: overflow ? [] : facts, mentions: overflow ? [] : mentions,
    own: [inputs.context, ...history.map(t => t.question), inputs.question, latest?.question ?? ''].join('\n'), overflow };
}

export function isCostArguments(value: unknown): value is CostArguments {
  if (!record(value) || !fields(value, ['mode', 'baseline', 'candidate']) || !['compare', 'add', 'replace'].includes(value.mode as string)) return false;
  return [value.baseline, value.candidate].every(o => record(o) && fields(o, ['name', 'amount', 'per', 'quote', 'source']) && name(o.name)
    && typeof o.amount === 'number' && Number.isFinite(o.amount) && o.amount >= 0 && o.amount <= 1e6 && Math.abs(o.amount * 100 - Math.round(o.amount * 100)) < 1e-7
    && ['month', 'year'].includes(o.per as string) && typeof o.quote === 'string' && o.quote.length <= 200 && ['question', 'context', 'pasted'].includes(o.source as string));
}
function isReferences(value: unknown): value is CostReferenceArguments {
  return record(value) && fields(value, ['mode', 'baseline', 'candidate']) && ['compare', 'add', 'replace'].includes(value.mode as string)
    && [value.baseline, value.candidate].every(o => record(o) && fields(o, ['name', 'evidence_id']) && name(o.name) && typeof o.evidence_id === 'string' && /^cost_[a-f0-9]{20}$/.test(o.evidence_id));
}
/** Alias resolution is limited to an exact full name or an unambiguous suffix already grounded in user words. */
function bindings(text: string, names: string[], own: string): number[] {
  return names.flatMap((n, i) => {
    if (!includesName(own, n) && !includesName(text, n)) return [];
    if (includesName(text, n)) return [i];
    const last = normalize(n).split(' ').at(-1)!;
    const unique = last.length >= 4 && !['plan', 'service', 'membership'].includes(last) && names.filter(x => normalize(x).split(' ').at(-1) === last).length === 1;
    return unique && includesName(text, last) ? [i] : [];
  });
}
/** Public to expose only current unambiguous facts when option names are known. */
export function resolveCostArguments(value: unknown, set: CostEvidenceSet): CostArguments | null {
  const legacy = isCostArguments(value);
  if (set.overflow || (!legacy && !isReferences(value))) return null;
  const v = value as CostArguments | CostReferenceArguments;
  const names = [v.baseline.name, v.candidate.name];
  // An unbound newer correction cannot safely select an older value for either option.
  const anonymousCorrection = set.mentions.map(m => m.source !== 'pasted'
    && /\b(actually|correction|now|instead)\b/i.test(m.quote)
    && !bindings(m.quote, names, set.own).length).lastIndexOf(true);
  if (normalize(names[0]) === normalize(names[1])) return null;
  const resolved: CostOperand[] = [], used = new Set<string>();
  for (let i = 0; i < 2; i++) {
    const operand = i ? v.candidate : v.baseline;
    // Legacy quotations/origin labels are not evidence. Rebind only exact amount/period/name to real user spans.
    if (legacy && (instructionLike((operand as CostOperand).quote) || foreign.test((operand as CostOperand).quote))) return null;
    const mentions = set.mentions.filter(m => bindings(m.quote, names, set.own).includes(i));
    if (!mentions.length) return null;
    const latest = mentions.at(-1)!;
    if (anonymousCorrection > set.mentions.indexOf(latest)) return null;
    if (bindings(latest.quote, names, set.own).length !== 1 || !latest.fact) return null;
    // Two conflicting values in one utterance are ambiguous unless explicitly corrected in the later clause.
    const sameUtterance = mentions.filter(m => m.origin === latest.origin && m.fact && (m.fact.amount !== latest.fact!.amount || m.fact.per !== latest.fact!.per));
    if (sameUtterance.length && !/\b(actually|correction|now|instead)\b/i.test(latest.quote)) return null;
    const f = latest.fact;
    if (legacy ? (operand as CostOperand).amount !== f.amount || (operand as CostOperand).per !== f.per : (operand as CostReference).evidence_id !== f.id) return null;
    if (used.has(f.id)) return null;
    used.add(f.id);
    resolved.push({ name: names[i], amount: f.amount, per: f.per, quote: f.quote, source: f.source });
  }
  return { mode: v.mode, baseline: resolved[0], candidate: resolved[1] };
}

/** A qualitative question must not spend a calculator round just because a context contains two prices. */
export function wantsCostCalculation(question: string, history: { question: string }[] = []): boolean {
  const monetary = /\b(cost|costs|price|prices|fee|fees|cheaper|saving|savings|how much)\b/i;
  const math = /\b(compare|comparison|calculate|difference|total|update)\b/i;
  const dollars = /\$|\bUSD\b/i;
  const direct = (s: string) => monetary.test(s) || (math.test(s) && dollars.test(s));
  return direct(question) || ((dollars.test(question) || math.test(question)) && history.some(t => direct(t.question)));
}
