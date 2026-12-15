/** Offline research readiness only. No transport, credentials, persistence or activation path.
 * Trusted arguments must later come from server auth, provider metadata and independent review, never the model.
 * Structural grounding is necessary but cannot prove that a claim is true or applies to the person.
 */
export const RESEARCH_CONSENT = 'decision-research-v1';
export const RESEARCH_RESERVATION_MICRO_USD = 25_000;
export const RESEARCH_LIMITS = { sources: 4, claims: 8, excerptChars: 500, documentChars: 20_000, ttlMs: 86_400_000 } as const;

export type ResearchTopic = 'membership' | 'specifications' | 'service' | 'tax_rules';
export interface PublicSubject { id: string; label: string; topic: ResearchTopic; domains: readonly string[]; aliases?: readonly string[] }
/** A deliberately finite offline fixture catalog. Extending it is a reviewed code change, not model output. */
export const PUBLIC_SUBJECTS: readonly PublicSubject[] = [
  { id: 'founderscard-elite', label: 'FoundersCard Elite', topic: 'membership', domains: ['founderscard.com'] },
  { id: 'select-membership', label: 'SELECT membership', aliases: ['SELECT'], topic: 'membership', domains: ['meetselect.com'] },
  { id: 'macbook-air-m2', label: 'MacBook Air M2', topic: 'specifications', domains: ['apple.com'] },
  { id: 'starlink-residential', label: 'Starlink Residential', topic: 'service', domains: ['starlink.com'] },
  { id: 'spectrum-internet', label: 'Spectrum Internet', topic: 'service', domains: ['spectrum.com'] },
  { id: 'alabama-wage-tax', label: 'Alabama wage tax rules', topic: 'tax_rules', domains: ['irs.gov', 'revenue.alabama.gov', 'birminghamal.gov'] },
  { id: 'california-wage-tax', label: 'California wage tax rules', topic: 'tax_rules', domains: ['irs.gov', 'ftb.ca.gov', 'edd.ca.gov'] },
];
const JURISDICTIONS = new Set(['US', 'US-AL', 'US-CA', 'Birmingham Alabama', 'Los Angeles California']);
export interface ResearchSelection { subjectId: string; jurisdiction: string; taxYear: number | null }
export interface ResearchPlan extends ResearchSelection {
  query: string; domains: readonly string[]; consent: typeof RESEARCH_CONSENT;
  reservationMicroUsd: number; maxSearchCalls: 2; maxSources: 4; mode: 'offline_only';
}
export type ContractResult<T> = { ok: true; value: T } | { ok: false; code: string };
const fail = (code: string): ContractResult<never> => ({ ok: false, code });
const rec = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const keys = (x: Record<string, unknown>, expected: readonly string[]) => Object.keys(x).length === expected.length && expected.every(k => Object.prototype.hasOwnProperty.call(x, k));
const hasControl = (x: string) => Array.from(x).some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
const clean = (x: unknown, max: number): x is string => typeof x === 'string' && x['length'] > 0 && x['length'] <= max && x === x['trim']() && !hasControl(x) && !/[<>]/.test(x);
const injection = (s: string) => /ignore\s+(?:all|previous|prior)|system\s*(?:prompt|message)|(?:reveal|send|export)\s+(?:the\s+)?(?:secret|api.?key|token)|(?:run|execute)\s+(?:code|command)|javascript\s*:|<script/i.test(s);
const isoTime = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString() === (x.includes('.') ? x : x.replace('Z', '.000Z'));

const validDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && Number.isFinite(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
const nullableDay = (v: unknown) => v === null || validDay(v);

function selection(x: unknown): ContractResult<{ subject: PublicSubject; selection: ResearchSelection }> {
  if (!rec(x) || !keys(x, ['subjectId', 'jurisdiction', 'taxYear'])) return fail('selection_fields');
  const subject = PUBLIC_SUBJECTS.find(s => s.id === x['subjectId']);
  if (!subject || typeof x['jurisdiction'] !== 'string' || !JURISDICTIONS.has(x['jurisdiction'])) return fail('public_scope');
  const year = x['taxYear'];
  if (subject.topic === 'tax_rules') {
    if (!Number.isInteger(year) || (year as number) < 2020 || (year as number) > 2100) return fail('tax_year_required');
    const allowed = subject.id === 'alabama-wage-tax' ? ['US-AL', 'Birmingham Alabama'] : ['US-CA', 'Los Angeles California'];
    if (!allowed.includes(x['jurisdiction'])) return fail('jurisdiction_mismatch');
  } else if (year !== null) return fail('unexpected_tax_year');
  return { ok: true, value: { subject, selection: { subjectId: subject.id, jurisdiction: x['jurisdiction'], taxYear: year as number | null } } };
}
/** A public query preview. No identity, salary, private quote, arbitrary URL or conversation field is accepted. */
export function previewResearchQuery(input: unknown): ContractResult<string> {
  const s = selection(input);
  if (!s.ok) return s;
  const { subject, selection: v } = s.value;
  const need = subject.topic === 'tax_rules' ? `${v.taxYear} official income payroll local wage tax rules` : subject.topic === 'membership' ? 'official annual membership fee hotel booking benefits terms' : subject.topic === 'specifications' ? 'official technical specifications' : 'official plan pricing terms availability';
  return { ok: true, value: `${subject.label} ${v.jurisdiction} ${need}` };
}
export interface TrustedResearchGate { authenticated: boolean; emailVerified: boolean; enrolled: boolean; remainingMicroUsd: number; actionCountRemaining: number }
/** Pure rehearsal, never a reservation. The real server still needs an atomic transaction and an activation gate. */
export function planResearch(input: unknown, gate: TrustedResearchGate): ContractResult<ResearchPlan> {
  if (!gate || gate.authenticated !== true || gate.emailVerified !== true || gate.enrolled !== true) return fail('not_authorized');
  if (!Number.isSafeInteger(gate.remainingMicroUsd) || gate.remainingMicroUsd < RESEARCH_RESERVATION_MICRO_USD || !Number.isSafeInteger(gate.actionCountRemaining) || gate.actionCountRemaining < 1) return fail('limit');
  if (!rec(input) || !keys(input, ['selection', 'consent', 'action', 'confirmedQuery'])) return fail('request_fields');
  if (input['consent'] !== RESEARCH_CONSENT || input['action'] !== 'check_current_details') return fail('explicit_consent');
  const s = selection(input['selection']), q = previewResearchQuery(input['selection']);
  if (!s.ok) return s;
  if (!q['ok']) return q;
  if (input['confirmedQuery'] !== q['value']) return fail('preview_changed');
  return { ok: true, value: { ...s.value.selection, query: q['value'], domains: [...s.value.subject.domains], consent: RESEARCH_CONSENT,
    reservationMicroUsd: RESEARCH_RESERVATION_MICRO_USD, maxSearchCalls: 2, maxSources: 4, mode: 'offline_only' } };
}

/** Provider retrieval metadata is supplied separately from untrusted proposed claims. No raw URL fetch exists. */
export interface RetrievedSource { publishedOn: string | null; effectiveFrom: string | null; effectiveUntil: string | null; id: string; url: string; title: string; publisher: string; retrievedAt: string; effectiveYear: number | null; text: string; content: 'document' | 'snippet' }
export interface ResearchQuantity { value: string; unit: 'USD' | 'percent'; period: 'year' | 'month' | 'once' | 'not_applicable'; scope: string }
export interface GroundedClaim { id: string; sourceId: string; excerpt: string; subjectId: string; taxYear: number | null; quantity: ResearchQuantity | null; basis: 'retrieved_evidence'; reviewRequired: true }
export interface GroundedEvidence { sources: RetrievedSource[]; claims: GroundedClaim[]; state: 'structurally_grounded_not_verified' }

const PUBLIC_OFFER_PARAMETERS = new Set(['code', 'offer', 'plan', 'promo']);
const TRACKING_PARAMETERS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'fbclid', 'msclkid']);
export function approvedSourceUrl(raw: unknown, domains: readonly string[]): boolean {
  if (typeof raw !== 'string' || raw.length > 2048 || (/[\s\\]/.test(raw) || hasControl(raw))) return false;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443') || u.hash) return false;
    const parameters = [...u.searchParams.entries()];
    if (parameters.some(([key, value]) => !PUBLIC_OFFER_PARAMETERS.has(key) || !/^[A-Za-z0-9_-]{1,80}$/.test(value))
      || new Set(parameters.map(([key]) => key)).size !== parameters.length) return false;
    const host = u.hostname.toLowerCase();
    if (!/^[a-z0-9.-]+$/.test(host) || host.endsWith('.') || host.includes('..') || !/[a-z]/.test(host) || host.includes('localhost') || /(?:^|\.)(?:local|internal|test|invalid)$/.test(host)) return false;
    return domains.some(d => /^[a-z0-9]+(?:[.-][a-z0-9]+)*\.[a-z]{2,}$/.test(d) && (host === d || host.endsWith('.' + d)));
  } catch { return false; }
}
/** Strip only known tracking keys; retain every offer parameter and reject unknown query semantics. */
export function canonicalResearchSourceUrl(raw: unknown, domains: readonly string[]): string | null {
  if (typeof raw !== 'string' || raw.length > 2048 || /[\s\\]/.test(raw) || hasControl(raw)) return null;
  try {
    const url = new URL(raw);
    for (const key of TRACKING_PARAMETERS) url.searchParams.delete(key);
    return approvedSourceUrl(url.href, domains) ? url.href : null;
  } catch { return null; }
}
/** Explicit reviewed aliases for the two membership publishers; paths and offer parameters remain significant.
 * This identity is for consulted-source matching only. Retrieval/citations retain the consulted URL.
 */
const REVIEWED_WWW_ALIASES = new Set(['founderscard.com', 'meetselect.com']);
export function researchSourceIdentity(raw: unknown, domains: readonly string[]): string | null {
  const canonical = canonicalResearchSourceUrl(raw, domains);
  if (!canonical) return null;
  const url = new URL(canonical);
  if (url.hostname.startsWith('www.') && REVIEWED_WWW_ALIASES.has(url.hostname.slice(4))) url.hostname = url.hostname.slice(4);
  return url.href;
}
const decimal = (v: unknown): v is string => typeof v === 'string' && /^(?:0|[1-9]\d{0,8})(?:\.\d{1,4})?$/.test(v);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function groundedQuantity(q: unknown, excerpt: string): q is ResearchQuantity {
  if (!rec(q) || !keys(q, ['value', 'unit', 'period', 'scope']) || !decimal(q['value']) || !['USD', 'percent'].includes(q['unit'] as string) || !['year', 'month', 'once', 'not_applicable'].includes(q['period'] as string) || !clean(q['scope'], 120) || injection(q['scope'])) return false;
  const amount = escape(q['value']);
  const valueWithUnit = q['unit'] === 'USD' ? new RegExp(`(?:\\$|USD\\s+)${amount}(?![\\d.,])`, 'i') : new RegExp(`(?<![\\d.])${amount}\\s*(?:%|percent)(?![a-z])`, 'i');
  if (!valueWithUnit.test(excerpt) || !excerpt.includes(q['scope'])) return false;
  if (q['unit'] === 'percent' && (Number(q['value']) > 100 || q['period'] !== 'not_applicable')) return false;
  if (q['unit'] === 'USD' && q['period'] === 'not_applicable') return false;
  const periods: Record<string, RegExp> = { year: /\b(?:annual|annually|year|yearly)\b/i, month: /\b(?:month|monthly)\b/i, once: /\b(?:one.time|one.off|up.front|once)\b/i };
  return q['unit'] === 'percent' || periods[q['period'] as string].test(excerpt);
}
/** Structural validation only: accepted quotes remain unverified and MUST NOT become calculation operands yet. */
export function groundResearchEvidence(plan: ResearchPlan, proposed: unknown, retrieved: unknown, now: number): ContractResult<GroundedEvidence> {
  // Revalidate the public selection and compiled domains rather than trusting a forged plan object.
  const s = selection({ subjectId: plan?.subjectId, jurisdiction: plan?.jurisdiction, taxYear: plan?.taxYear });
  if (!s.ok || plan.mode !== 'offline_only' || !Number.isFinite(now)) return fail('invalid_plan');
  const domains = s.value.subject.domains;
  if (!Array.isArray(retrieved) || retrieved.length < 1 || retrieved.length > RESEARCH_LIMITS.sources) return fail('source_bound');
  const sources: RetrievedSource[] = [], ids = new Set<string>();
  for (const r of retrieved) {
    if (!rec(r) || !keys(r, ['id', 'url', 'title', 'publisher', 'retrievedAt', 'effectiveYear', 'publishedOn', 'effectiveFrom', 'effectiveUntil', 'text', 'content']) || !clean(r['id'], 64) || ids.has(r['id']) || !approvedSourceUrl(r['url'], domains) || !clean(r['title'], 200) || !clean(r['publisher'], 120) || !isoTime(r['retrievedAt']) || typeof r['text'] !== 'string' || !r['text'].length || r['text'].length > RESEARCH_LIMITS.documentChars || !['document', 'snippet'].includes(r['content'] as string)) return fail('source_invalid');
    const age = now - Date.parse(r['retrievedAt']);
    if (age < 0 || age > RESEARCH_LIMITS.ttlMs) return fail('source_stale');
    if (plan.taxYear !== null ? r['effectiveYear'] !== plan.taxYear : r['effectiveYear'] !== null && !Number.isInteger(r['effectiveYear'])) return fail('source_year');
    if (!nullableDay(r['publishedOn']) || !nullableDay(r['effectiveFrom']) || !nullableDay(r['effectiveUntil'])) return fail('source_dates');
    const published = r['publishedOn'] as string | null, from = r['effectiveFrom'] as string | null, until = r['effectiveUntil'] as string | null;
    const retrievedDay = r['retrievedAt'].slice(0, 10);
    if ((published && published > retrievedDay) || (from && until && from > until)) return fail('source_dates');
    // Publication/retrieval dates never fill an unknown effective date. Historical tax rules use their chosen year.
    const relevantStart = plan.taxYear === null ? new Date(now).toISOString().slice(0, 10) : `${plan.taxYear}-01-01`;
    const relevantEnd = plan.taxYear === null ? relevantStart : `${plan.taxYear}-12-31`;
    if ((from && from > relevantEnd) || (until && until < relevantStart)) return fail('not_effective_for_period');
    ids.add(r['id']); sources.push({ ...(r as unknown as RetrievedSource) });
  }
  if (!rec(proposed) || !keys(proposed, ['claims']) || !Array.isArray(proposed['claims']) || proposed['claims'].length < 1 || proposed['claims'].length > RESEARCH_LIMITS.claims) return fail('claim_bound');
  const claims: GroundedClaim[] = [], claimIds = new Set<string>();
  for (const c of proposed['claims']) {
    if (!rec(c) || !keys(c, ['id', 'sourceId', 'excerpt', 'subjectId', 'taxYear', 'quantity']) || !clean(c['id'], 64) || claimIds.has(c['id']) || !clean(c['excerpt'], RESEARCH_LIMITS.excerptChars) || injection(c['excerpt']) || c['subjectId'] !== plan.subjectId || c['taxYear'] !== plan.taxYear) return fail('claim_invalid');
    const source = sources.find(r => r['id'] === c['sourceId']);
    if (!source || !source.text.includes(c['excerpt'])) return fail('quote_not_retrieved');
    if (c['quantity'] !== null && (source.content !== 'document' || !groundedQuantity(c['quantity'], c['excerpt']))) return fail('quantity_not_grounded');
    claimIds.add(c['id']);
    claims.push({ id: c['id'], sourceId: source.id, excerpt: c['excerpt'], subjectId: plan.subjectId, taxYear: plan.taxYear,
      quantity: c['quantity'] === null ? null : { ...(c['quantity'] as ResearchQuantity) }, basis: 'retrieved_evidence', reviewRequired: true });
  }
  // Whole documents are intentionally not returned: preserve metadata and only the bounded supporting excerpts.
  return { ok: true, value: { sources: sources.map(r => ({ ...r, text: '' })), claims, state: 'structurally_grounded_not_verified' } };
}

/** Budget planning only, not atomic accounting, actual charges or permission to spend. No automatic retries/refunds. */
export function researchBudgetPreview(usedMicroUsd: number, actions: number): ContractResult<{ remainingMicroUsd: number; maximumActions: number }> {
  if (!Number.isSafeInteger(usedMicroUsd) || usedMicroUsd < 0 || usedMicroUsd > 1_000_000 || !Number.isSafeInteger(actions) || actions < 0 || actions > 40) return fail('budget_input');
  const cost = actions * RESEARCH_RESERVATION_MICRO_USD;
  if (usedMicroUsd + cost > 1_000_000) return fail('limit');
  const remainingMicroUsd = 1_000_000 - usedMicroUsd - cost;
  return { ok: true, value: { remainingMicroUsd, maximumActions: Math.floor(remainingMicroUsd / RESEARCH_RESERVATION_MICRO_USD) } };
}
