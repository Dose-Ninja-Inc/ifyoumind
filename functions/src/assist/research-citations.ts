/** Pure citation/price normalization. A normalized quote still requires independent document matching. */
import { ResearchQuantity, researchSourceIdentity } from './research-contract';
const rec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function citationExcerpt(value: unknown, url: string, domains: readonly string[], consulted: ReadonlySet<string>): string | null {
  if (typeof value !== 'string' || value.length > 1500) return null;
  let text = value.trim();
  const suffix = text.match(/\s+\(\[([^\]\r\n]{1,200})\]\((https:\/\/[^\s()]+)\)\)\s*$/);
  if (suffix) {
    const link = researchSourceIdentity(suffix[2], domains);
    if (!link || link !== researchSourceIdentity(url, domains) || !consulted.has(link)) return null;
    text = text.slice(0, suffix.index).trim();
  }
  // Only a consulted-source wrapper may be removed, never arbitrary inline links or text.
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

/** Server-owned limitations, not text supplied by a provider or source page. */
export const RESEARCH_EVIDENCE_LIMITATIONS: Record<string, string> = {
  claim_shape: 'Some proposed claims had an unsupported structure and were excluded.',
  unconsulted_source: 'Some proposed claims did not match a validated consulted source and were excluded.',
  citation_markup: 'Some proposed quotations contained unsupported citation markup and were excluded.',
  abridged_quote_not_verbatim: 'Some proposed quotations were abridged and could not be independently matched.',
  claim_schema: 'Some proposed claims had unsupported types or fields and were excluded.',
  document_bound: 'Some proposed sources exceeded the document limit and were not retrieved.',
  source_unavailable: 'Some consulted documents were inaccessible; their claims remain unverified.',
  quote_not_independently_retrieved: 'Some proposed quotations did not match the retrieved documents and were excluded.',
  ambiguous_promotional_quantity_preserved_as_terms: 'Introductory offer text is preserved as terms, with no assumed recurring price or promotional period.',
  ambiguous_or_unsupported_annual_price: 'Some price claims had ambiguous amounts or periods and were excluded from recurring-cost arithmetic.',
  non_price_quantity: 'Some non-price claims contained unsupported numerical fields and were excluded.',
};
