/** Pure citation/price normalization. A normalized quote still requires independent document matching. */
import { ResearchQuantity, canonicalResearchSourceUrl } from './research-contract';
const rec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function citationExcerpt(value: unknown, url: string, domains: readonly string[], cited: ReadonlySet<string>): string | null {
  if (typeof value !== 'string' || value.length > 1500) return null;
  let text = value.trim();
  const suffix = text.match(/\s+\(\[([^\]\r\n]{1,200})\]\((https:\/\/[^\s()]+)\)\)\s*$/);
  if (suffix) {
    const link = canonicalResearchSourceUrl(suffix[2], domains);
    if (link !== url || !cited.has(link)) return null;
    text = text.slice(0, suffix.index).trim();
  }
  // Only a citation-bearing wrapper may be removed, never arbitrary inline links or text.
  if (/https?:\/\/|\]\(/i.test(text) || !text.length || text.length > 502) return null;
  return text;
}
export function exactExcerpt(text: string, document: string): string | null {
  if (text.length <= 500 && document.includes(text)) return text;
  const pairs: Record<string, string> = { '“': '”', '‘': '’', '"': '"', "'": "'" };
  const unwrapped = pairs[text[0]] === text.at(-1) ? text.slice(1, -1) : null;
  return unwrapped && unwrapped.length <= 500 && document.includes(unwrapped) ? unwrapped : null;
}
/** Exactly one USD amount tied to an annual period; introductory/mixed periods cannot become recurring prices. */
export function recurringAnnualQuantity(excerpt: string, value: unknown): ResearchQuantity | null {
  if (!rec(value) || Object.keys(value).sort().join() !== ['value', 'unit', 'period', 'scope'].sort().join()
    || value.unit !== 'USD' || value.period !== 'year' || typeof value.value !== 'string' || !/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(value.value)
    || typeof value.scope !== 'string' || value.scope.length > 120 || /ignore\s+(previous|prior|all)|system\s*(prompt|message|:)/i.test(value.scope)) return null;
  if (/\b(first|initial|introductory|promotional|preferred rate|one.time|one.off|up.front|month|monthly|week|weekly)\b/i.test(excerpt)) return null;
  const amounts = [...excerpt.matchAll(/(?:\$|USD\s+)((?:0|[1-9]\d*)(?:\.\d{1,2})?)(?![\d.,])/gi)];
  if (amounts.length !== 1 || amounts[0][1] !== value.value) return null;
  const m = amounts[0], before = excerpt.slice(0, m.index), after = excerpt.slice(m.index! + m[0].length);
  const annualAfter = after.match(/^\s*(?:\/\s*|(?:(?:per|a|each|every)\s+)?)(?:year(?:ly)?|annually|annual)\b/i);
  if (!annualAfter && !/\bannual(?:ly)?\b[\w\s-]{0,50}$/i.test(before)) return null;
  // Keep source wording as scope; do not manufacture tax treatment from a model's descriptive scope.
  const scope = excerpt.length <= 120 ? excerpt : m[0] + (annualAfter?.[0] ?? '');
  return { value: value.value, unit: 'USD', period: 'year', scope };
}
