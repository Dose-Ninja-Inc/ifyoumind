// Release 0 decision engine. Pure and browser-only: no I/O, no AI, no storage, no subject categories.
// The person supplies options, what matters, and evidence; this module only applies general methods
// (interval comparison, totals over a period, break-even, tipping points) and says when it cannot conclude.
// It never combines different criteria into a single score: personal priorities stay the person's to weigh.

export type Kind = 'money' | 'number' | 'judgment';
export type Frequency = 'once' | 'month' | 'year';
export type Better = 'lower' | 'higher';

export interface Option { id: string; name: string; }
export interface Criterion { id: string; name: string; kind: Kind; unit?: string; frequency?: Frequency; better: Better; }
export interface Source { value: number; source: string; }
export type Evidence =
  | { type: 'value'; value: number; source?: string }
  | { type: 'range'; low: number; high: number; source?: string }
  | { type: 'conflict'; a: Source; b: Source; chosen?: 'a' | 'b' | null }
  | { type: 'unknown'; howToFind?: string };

export interface Decision {
  question: string;
  options: Option[];
  criteria: Criterion[];
  /** evidence[criterionId][optionId] */
  evidence: Record<string, Record<string, Evidence | undefined>>;
  /** Period for recurring money, in months. Null until the person says. */
  horizonMonths: number | null;
  /** judgments[criterionId] = optionId | 'similar' | 'unsure' */
  judgments: Record<string, string | undefined>;
}

export type Verdict = 'yes' | 'no' | 'cant';
export interface Interval { low: number; high: number; uncertain: boolean; conflict: boolean; }
export interface CriterionResult {
  criterion: Criterion;
  values: Record<string, Interval | null>;
  missing: string[];            // option ids without evidence
  leader: string | null;        // option id that is best on this criterion, by midpoint
  decisive: boolean;            // leader is better across every plausible value
  tie: boolean;
  dependsOn: string[];          // human labels of the uncertain inputs that could flip it
}
export interface MoneyTotal { optionId: string; low: number; high: number; complete: boolean; }
export interface TippingPoint { label: string; threshold: number; unit: string; above: string; below: string; }
export interface Statement { text: string; verdict: Verdict; finding: string; calc?: string; }
export interface Analysis {
  results: CriterionResult[];
  money: { totals: MoneyTotal[]; leader: string | null; decisive: boolean; needsHorizon: boolean; horizonMonths: number | null } | null;
  breakEven: { months: number; laterLeader: string; earlyLeader: string } | null;
  tipping: TippingPoint[];
  judgments: Array<{ criterion: Criterion; favors: string | undefined }>;
  headline: string;
  limits: string[];
  statements: Statement[];
}

const EPS = 1e-9;

/** The plausible values an item of evidence allows. An unresolved conflict spans both sources. */
export function interval(e: Evidence | undefined): Interval | null {
  if (!e || e.type === 'unknown') return null;
  if (e.type === 'value') return Number.isFinite(e.value) ? { low: e.value, high: e.value, uncertain: false, conflict: false } : null;
  if (e.type === 'range') {
    if (!Number.isFinite(e.low) || !Number.isFinite(e.high)) return null;
    return { low: Math.min(e.low, e.high), high: Math.max(e.low, e.high), uncertain: e.low !== e.high, conflict: false };
  }
  if (e.chosen === 'a' || e.chosen === 'b') { const v = e.chosen === 'a' ? e.a.value : e.b.value; return { low: v, high: v, uncertain: false, conflict: false }; }
  return { low: Math.min(e.a.value, e.b.value), high: Math.max(e.a.value, e.b.value), uncertain: e.a.value !== e.b.value, conflict: e.a.value !== e.b.value };
}
const mid = (i: Interval) => (i.low + i.high) / 2;

/** Months a recurring money item is multiplied by, or null when the period is still unknown. */
export function periods(c: Criterion, horizonMonths: number | null): number | null {
  if (c.kind !== 'money') return null;
  if (!c.frequency || c.frequency === 'once') return 1;
  if (horizonMonths === null || !(horizonMonths > 0)) return null;
  return c.frequency === 'month' ? horizonMonths : horizonMonths / 12;
}

function name(d: Decision, id: string | null | undefined): string { return d.options.find(o => o.id === id)?.name ?? ''; }
/** Lowercase a leading capital only, so “What I’d own” becomes “what I’d own” and “EV range” stays as typed. */
export function lc(s: string): string { return /^[A-Z][a-z’' ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

export function fmt(v: number, c: Pick<Criterion, 'kind' | 'unit'>): string {
  const n = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
  const s = Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (c.kind === 'money') return (v < 0 ? '−' : '') + '$' + s;
  return (v < 0 ? '−' : '') + s + (c.unit ? ' ' + c.unit : '');
}
export function fmtInterval(i: Interval, c: Criterion): string { return i.low === i.high ? fmt(i.low, c) : `${fmt(i.low, c)}–${fmt(i.high, c)}`; }

function compareCriterion(d: Decision, c: Criterion): CriterionResult {
  const values: Record<string, Interval | null> = {};
  for (const o of d.options) values[o.id] = interval(d.evidence[c.id]?.[o.id]);
  const known = d.options.filter(o => values[o.id]);
  const missing = d.options.filter(o => !values[o.id]).map(o => o.id);
  const res: CriterionResult = { criterion: c, values, missing, leader: null, decisive: false, tie: false, dependsOn: [] };
  if (known.length < 2) return res;
  const better = (x: number, y: number) => (c.better === 'lower' ? x < y - EPS : x > y + EPS);
  const sorted = [...known].sort((a, b) => (c.better === 'lower' ? mid(values[a.id]!) - mid(values[b.id]!) : mid(values[b.id]!) - mid(values[a.id]!)));
  const top = sorted[0], second = sorted[1];
  const tv = values[top.id]!, sv = values[second.id]!;
  if (Math.abs(mid(tv) - mid(sv)) < EPS && !tv.uncertain && !sv.uncertain) { res.tie = true; return res; }
  res.leader = top.id;
  // Decisive when the leader's worst plausible value still beats every other option's best plausible value.
  const worst = c.better === 'lower' ? tv.high : tv.low;
  res.decisive = known.filter(o => o.id !== top.id).every(o => better(worst, c.better === 'lower' ? values[o.id]!.low : values[o.id]!.high));
  if (!res.decisive) for (const o of known) if (values[o.id]!.uncertain) res.dependsOn.push(`“${c.name}” for ${o.name}`);
  return res;
}

function moneyTotals(d: Decision): Analysis['money'] {
  const money = d.criteria.filter(c => c.kind === 'money');
  if (!money.length) return null;
  const needsHorizon = money.some(c => c.frequency && c.frequency !== 'once') && !(d.horizonMonths && d.horizonMonths > 0);
  const totals: MoneyTotal[] = d.options.map(o => {
    let low = 0, high = 0, complete = true;
    for (const c of money) {
      const i = interval(d.evidence[c.id]?.[o.id]); const k = periods(c, d.horizonMonths);
      if (!i || k === null) { complete = false; continue; }
      // Net money: amounts coming in add, amounts going out subtract.
      if (c.better === 'higher') { low += i.low * k; high += i.high * k; } else { low -= i.high * k; high -= i.low * k; }
    }
    return { optionId: o.id, low, high, complete };
  });
  const complete = totals.filter(t => t.complete);
  let leader: string | null = null, decisive = false;
  if (complete.length >= 2 && complete.length === totals.length) {
    const s = [...complete].sort((a, b) => (b.low + b.high) - (a.low + a.high));
    if (Math.abs((s[0].low + s[0].high) - (s[1].low + s[1].high)) > EPS || s[0].low !== s[0].high || s[1].low !== s[1].high) {
      leader = s[0].optionId; decisive = s.slice(1).every(t => s[0].low > t.high + EPS);
    }
  }
  return { totals, leader, decisive, needsHorizon, horizonMonths: d.horizonMonths };
}

/** When one option costs more upfront but less over time, the month at which it catches up. Two options only. */
function breakEven(d: Decision): Analysis['breakEven'] {
  if (d.options.length !== 2) return null;
  const money = d.criteria.filter(c => c.kind === 'money');
  if (!money.length || !money.some(c => c.frequency && c.frequency !== 'once')) return null;
  // Only meaningful for "pay more upfront, less over time". A one-time amount coming in (a sale, a value at the
  // end) has no fixed date, so a break-even month would be misleading; skip it rather than guess.
  if (money.some(c => (!c.frequency || c.frequency === 'once') && c.better === 'higher')) return null;
  const parts = d.options.map(o => {
    let once = 0, perMonth = 0;
    for (const c of money) {
      const i = interval(d.evidence[c.id]?.[o.id]); if (!i) return null;
      const sign = c.better === 'higher' ? 1 : -1; const v = sign * mid(i);
      if (!c.frequency || c.frequency === 'once') once += v; else perMonth += c.frequency === 'month' ? v : v / 12;
    }
    return { once, perMonth };
  });
  if (parts.some(p => !p)) return null;
  const [a, b] = parts as Array<{ once: number; perMonth: number }>;
  if (Math.abs(a.perMonth - b.perMonth) < EPS || Math.abs(a.once - b.once) < EPS) return null;
  const m = (b.once - a.once) / (a.perMonth - b.perMonth);
  if (!(m > 0) || !Number.isFinite(m)) return null;
  const earlyLeader = a.once > b.once ? d.options[0].id : d.options[1].id;
  const laterLeader = earlyLeader === d.options[0].id ? d.options[1].id : d.options[0].id;
  return { months: m, earlyLeader, laterLeader };
}

/** For the money comparison: the value of each uncertain input at which the two leading options are equal. */
function tippingPoints(d: Decision, money: Analysis['money']): TippingPoint[] {
  if (!money || money.decisive || !money.totals.every(t => t.complete)) return [];
  const ranked = [...money.totals].sort((x, y) => (y.low + y.high) - (x.low + x.high));
  if (ranked.length < 2) return [];
  const A = ranked[0].optionId, B = ranked[1].optionId;
  const net = (t: MoneyTotal) => (t.low + t.high) / 2;
  const gap = net(ranked[0]) - net(ranked[1]);
  const out: TippingPoint[] = [];
  for (const c of d.criteria.filter(x => x.kind === 'money')) {
    const k = periods(c, d.horizonMonths); if (k === null) continue;
    for (const oid of [A, B]) {
      const i = interval(d.evidence[c.id]?.[oid]); if (!i || !i.uncertain) continue;
      // net(A) - net(B) changes by sign*k per unit of this input (+ for A's gains/B's costs).
      const sign = (c.better === 'higher' ? 1 : -1) * (oid === A ? 1 : -1);
      const threshold = mid(i) - gap / (sign * k);
      if (!(threshold >= i.low - EPS && threshold <= i.high + EPS)) continue;
      const favorsAAbove = sign > 0;
      out.push({ label: `“${c.name}” for ${name(d, oid)}`, threshold, unit: c.kind === 'money' ? '$' : c.unit ?? '',
        above: name(d, favorsAAbove ? A : B), below: name(d, favorsAAbove ? B : A) });
    }
  }
  return out;
}

function andList(xs: string[]): string { return xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`; }
function horizonLabel(m: number): string { return m % 12 === 0 ? `${m / 12} year${m === 12 ? '' : 's'}` : `${m} month${m === 1 ? '' : 's'}`; }

export function analyze(d: Decision): Analysis {
  const numeric = d.criteria.filter(c => c.kind !== 'judgment');
  const results = numeric.map(c => compareCriterion(d, c));
  const money = moneyTotals(d);
  const be = breakEven(d);
  const tipping = tippingPoints(d, money);
  const judgments = d.criteria.filter(c => c.kind === 'judgment').map(c => ({ criterion: c, favors: d.judgments[c.id] }));
  const limits: string[] = [];
  const statements: Statement[] = [];

  // Per criterion: one statement in favour of the current leader, verdict by how certain that is.
  for (const r of results) {
    const c = r.criterion;
    if (r.missing.length && d.options.length - r.missing.length < 2) {
      limits.push(`${c.name}: missing for ${r.missing.map(id => name(d, id)).join(' and ')}.`);
      continue;
    }
    if (r.tie) { statements.push({ text: `“The options are the same on ${lc(c.name)}.”`, verdict: 'yes', finding: d.options.map(o => `${o.name} ${fmtInterval(r.values[o.id]!, c)}`).join(', ') + '.' }); continue; }
    if (!r.leader) continue;
    const vals = d.options.filter(o => r.values[o.id]).map(o => `${o.name} ${fmtInterval(r.values[o.id]!, c)}${c.kind === 'money' && c.frequency && c.frequency !== 'once' ? ' a ' + c.frequency : ''}`).join(', ');
    statements.push({ text: `“${name(d, r.leader)} is better on ${lc(c.name)}.”`, verdict: r.decisive ? 'yes' : 'cant',
      finding: r.decisive ? `${vals}.` : `${vals}. The values overlap, so it depends on ${r.dependsOn.join(' and ') || 'which value is right'}.` });
    if (r.missing.length) limits.push(`${c.name}: missing for ${r.missing.map(id => name(d, id)).join(' and ')}.`);
  }

  if (money) {
    if (money.needsHorizon) limits.push('Recurring amounts need a time period before they can be added up.');
    else if (money.totals.every(t => t.complete) && money.leader && d.horizonMonths !== null) {
      const h = d.horizonMonths ? ` over ${horizonLabel(d.horizonMonths)}` : '';
      const lines = money.totals.map(t => `${name(d, t.optionId)}: ${t.low === t.high ? fmt(t.low, { kind: 'money' }) : `${fmt(t.low, { kind: 'money' })} to ${fmt(t.high, { kind: 'money' })}`}`).join('\n');
      statements.unshift({ text: `“${name(d, money.leader)} leaves me better off with money${h}.”`, verdict: money.decisive ? 'yes' : 'cant',
        finding: money.decisive ? 'Across every plausible value you gave, it comes out ahead.' : 'The totals overlap, so it depends on the uncertain amounts.',
        calc: `Net money${h} (money in minus money out):\n${lines}` });
    } else if (money.totals.every(t => t.complete) && !money.leader && d.options.length >= 2) {
      statements.unshift({ text: '“The options cost the same overall.”', verdict: 'yes', finding: 'The money totals are equal.' });
    }
  }
  statements.push({ text: '“This is clearly the right choice.”', verdict: 'cant', finding: 'The numbers show the trade-offs; your priorities decide between them.' });

  // Headline: say only what the evidence supports. Money parts that add up to one total count as one dimension.
  const moneyAsOne = !!money && !money.needsHorizon && money.totals.every(t => t.complete) && money.totals.length >= 2;
  const dims = results.filter(r => !(moneyAsOne && r.criterion.kind === 'money'));
  const decisive: Array<{ leader: string; label: string }> = dims.filter(r => r.decisive && r.leader).map(r => ({ leader: r.leader!, label: lc(r.criterion.name) }));
  const open: string[] = dims.filter(r => r.leader && !r.decisive).map(r => r.dependsOn[0] ?? `“${r.criterion.name}”`);
  if (moneyAsOne && money!.leader) { if (money!.decisive) decisive.unshift({ leader: money!.leader, label: 'the money' }); else open.unshift(tipping[0]?.label ?? 'the uncertain amounts'); }
  const leaders = new Set(decisive.map(x => x.leader));
  const comparable = dims.filter(r => d.options.length - r.missing.length >= 2).length + (moneyAsOne ? 1 : 0);
  let headline: string;
  if (!numeric.length) headline = 'This decision is about what matters to you. Here are your priorities, side by side.';
  else if (!comparable) headline = 'Not enough numbers to compare yet. Here’s what would make it possible.';
  else if (leaders.size > 1) headline = `It’s a trade-off: ${decisive.map(x => `${name(d, x.leader)} on ${x.label}`).join(', ')}.`;
  // A lead on what has been entered says nothing about what hasn't: name the criteria that can't be compared yet.
  else if (leaders.size === 1 && !open.length && results.some(r => d.options.length - r.missing.length < 2))
    headline = `${name(d, decisive[0].leader)} comes out ahead on ${andList(decisive.map(x => x.label))}. ${andList(results.filter(r => d.options.length - r.missing.length < 2).map(r => `“${r.criterion.name}”`))} can’t be compared yet.`;
  else if (leaders.size === 1 && !open.length) headline = decisive.length === 1 && decisive[0].label === 'the money' ? `On the money, ${name(d, decisive[0].leader)} comes out ahead.` : `On everything you could put a number on, ${name(d, decisive[0].leader)} comes out ahead.`;
  else if (leaders.size === 1) headline = `${name(d, decisive[0].leader)} comes out ahead on ${decisive.map(x => x.label).join(' and ')}, but it still depends on ${open[0]}.`;
  else if (open.length) headline = `It comes down to ${open[0]}.`;
  else headline = 'The numbers you’ve given don’t separate the options yet.';
  return { results, money, breakEven: be, tipping, judgments, headline, limits, statements };
}

/** Plain-language next steps: resolve conflicts first, then fill gaps, then narrow ranges. */
export function nextSteps(d: Decision, a: Analysis): string[] {
  const out: string[] = [];
  for (const c of d.criteria) for (const o of d.options) {
    const e = d.evidence[c.id]?.[o.id];
    if (e?.type === 'conflict' && !e.chosen) out.push(`Check which “${c.name}” figure for ${o.name} is right: ${fmt(e.a.value, c)} (${e.a.source}) or ${fmt(e.b.value, c)} (${e.b.source}).`);
  }
  for (const c of d.criteria.filter(x => x.kind !== 'judgment')) for (const o of d.options) {
    const e = d.evidence[c.id]?.[o.id];
    if (!e || e.type === 'unknown') out.push(`Find “${c.name}” for ${o.name}${e?.type === 'unknown' && e.howToFind ? ` (${e.howToFind})` : ''}.`);
  }
  if (a.money?.needsHorizon) out.push('Decide over what period you’re comparing (for example, 1 year or 3 years).');
  for (const t of a.tipping) out.push(`Narrow down ${t.label}. The answer changes at about ${t.unit === '$' ? fmt(t.threshold, { kind: 'money' }) : fmt(t.threshold, { kind: 'number', unit: t.unit })}.`);
  return out.slice(0, 4);
}

export function summaryText(d: Decision, a: Analysis): string {
  const lines = [`My question: ${d.question}`, `Options: ${d.options.map(o => o.name).join(' / ')}`, '', a.headline];
  const known = a.statements.filter(s => s.verdict === 'yes').map(s => `• ${s.text.replace(/[“”]/g, '')} ${s.finding}`);
  if (known.length) lines.push('', 'What my figures show:', ...known);
  const uncertain = [...a.statements.filter(s => s.verdict === 'cant' && !s.text.includes('clearly the right')).map(s => `• ${s.finding}`), ...a.limits.map(l => `• ${l}`)];
  if (uncertain.length) lines.push('', 'Still uncertain:', ...uncertain);
  const yours = a.judgments.map(j => `• ${j.criterion.name}: ${j.favors === 'similar' ? 'about the same' : j.favors === 'unsure' || !j.favors ? 'not sure yet' : name(d, j.favors) + ' fits better'}`);
  if (yours.length) lines.push('', 'Yours to weigh:', ...yours);
  const next = nextSteps(d, a);
  if (next.length) lines.push('', 'Next:', ...next.map(n => `• ${n}`));
  lines.push('', 'Made with ifYouMind. Calculated only from figures I entered, which ifYouMind did not check. Nothing was saved.');
  return lines.join('\n');
}

// ---------- corrections: pure edits that keep every unrelated figure ----------
export function renameOption(d: Decision, id: string, n: string): Decision { return { ...d, options: d.options.map(o => (o.id === id ? { ...o, name: n } : o)) }; }
export function renameCriterion(d: Decision, id: string, n: string): Decision { return { ...d, criteria: d.criteria.map(c => (c.id === id ? { ...c, name: n } : c)) }; }
/** Drops the option's figures and any judgment that favored it (so it can be asked again). */
export function removeOption(d: Decision, oid: string): Decision {
  const evidence: Decision['evidence'] = {};
  for (const [cid, row] of Object.entries(d.evidence)) { const r = { ...row }; delete r[oid]; evidence[cid] = r; }
  const judgments = Object.fromEntries(Object.entries(d.judgments).filter(([, v]) => v !== oid));
  return { ...d, options: d.options.filter(o => o.id !== oid), evidence, judgments };
}
export function removeCriterion(d: Decision, cid: string): Decision {
  const evidence = { ...d.evidence }; delete evidence[cid];
  const judgments = { ...d.judgments }; delete judgments[cid];
  return { ...d, criteria: d.criteria.filter(c => c.id !== cid), evidence, judgments };
}
/** A new option makes earlier "which fits better" judgments incomplete, so they are cleared to be asked again. */
export function addOption(d: Decision, o: Option): Decision { return { ...d, options: [...d.options, o], judgments: {} }; }

/**
 * A question for the person to consider, built only from their own judgment calls. It never says which option
 * is right: it shows where their judgments point, or that they all point one way.
 */
export function reflection(d: Decision, a: Analysis): string | null {
  const picks = a.judgments.filter(j => j.favors && d.options.some(o => o.id === j.favors));
  if (!picks.length) return null;
  const byOption = new Map<string, string[]>();
  for (const j of picks) byOption.set(j.favors!, [...(byOption.get(j.favors!) ?? []), j.criterion.name]);
  if (byOption.size >= 2) {
    const [[o1, c1], [o2, c2]] = [...byOption.entries()];
    return `“${c1[0]}” points to ${name(d, o1)}; “${c2[0]}” points to ${name(d, o2)}. If you could protect only one of those, which would it be?`;
  }
  const [only] = byOption.keys();
  // Money parts that add up to one total are counted once, as “the money”.
  const moneyAsOne = !!a.money && !a.money.needsHorizon && a.money.totals.every(t => t.complete);
  const numbersElsewhere = a.results.filter(r => r.decisive && r.leader && r.leader !== only && !(moneyAsOne && r.criterion.kind === 'money')).map(r => `“${r.criterion.name}”`);
  if (a.money?.decisive && a.money.leader && a.money.leader !== only) numbersElsewhere.unshift('the money');
  if (numbersElsewhere.length) return `Your judgment calls point to ${name(d, only)}, while your figures favor another option on ${numbersElsewhere.slice(0, 2).join(' and ')}. Which side would you rather give up?`;
  if (picks.length >= 2) return `Every judgment call you made points to ${name(d, only)}. If that doesn’t feel right, something that matters may be missing from your list.`;
  return null;
}
