// Decides how an answer is laid out so it can be understood with less reading: what leads, what is drawn, what waits
// behind a tap. Pure and deterministic: no model call, no network, no new facts, scores, weights or counts. Everything
// in the reply stays reachable; only an exact restatement is left out.
import type { Cell, CompanionView, Per, Point } from './assist.service';

export interface Bar { name: string; current: boolean; value: number; share: number; given: string; converted: boolean; pasted: boolean }
export interface CostChart { title: string; bars: Bar[] }
export interface FigureLine { name: string; facts: string }
export interface Card { kind: Point['kind']; label: string; title: string; forYou: string | null; detail: string; source: string; basis: Point['basis']; quote: string | null }
export interface AnswerPlan {
  /** The recommendation, when there is one. */
  verdict: string | null;
  /** Answer paragraphs read straight away, and those behind "Read the full explanation". */
  shown: string[]; more: string[];
  /** What could change the recommendation (a path, not a score), and further things to check. */
  changers: string[]; checks: string[];
  cards: Card[];
  /** Two columns only when upside and downside have one clear meaning (should I, or why). */
  paired: boolean;
  charts: CostChart[]; table: boolean; lines: FigureLine[];
}

const PER_WORDS: Record<Per, string> = { once: ' one-off', hour: ' an hour', use: ' each time', week: ' a week', month: ' a month', year: ' a year' };
/** Only costs that can honestly share one scale: recurring ones become yearly; one-off stays apart; hourly and per-use never chart. */
const YEARLY: Partial<Record<Per, number>> = { week: 52, month: 12, year: 1 };
export const money = (v: number) => '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** A figure the person (or their pasted text) actually gave: never an implied zero for "going without". */
const stated = (c: Cell | undefined): c is Cell => !!c && c.status !== 'unknown' && c.origin !== 'implied';
const isCost = (c: Cell, kind: string) => c.status === 'value' && typeof c.value === 'number' && Number.isFinite(c.value) && c.value >= 0
  && (kind === 'cost' || /^(usd|\$)$/i.test(c.unit ?? ''));
const phrase = (c: Cell, kind: string) => c.status === 'included' ? 'yes' : c.status === 'not_included' ? 'no'
  : (isCost(c, kind) ? money(c.value as number) : `${c.value}${c.unit ? ' ' + c.unit : ''}`) + (c.per ? PER_WORDS[c.per] : '');

function costCharts(c: NonNullable<CompanionView['comparison']>): { charts: CostChart[]; complete: boolean } {
  const charts: CostChart[] = [], drawn = new Set<Cell>();
  for (const row of c.table) {
    for (const group of ['yearly', 'once'] as const) {
      const bars: Bar[] = [], cells: Cell[] = [];
      for (const o of c.options) {
        const cell = row.cells[o.id];
        if (o.implicit || !stated(cell) || !isCost(cell, row.criterion.kind) || !cell.per) continue;
        const factor = group === 'once' ? (cell.per === 'once' ? 1 : undefined) : YEARLY[cell.per];
        if (factor === undefined) continue;
        cells.push(cell);
        bars.push({ name: o.name, current: o.id === c.current, value: (cell.value as number) * factor, share: 0,
          given: phrase(cell, row.criterion.kind), converted: factor !== 1, pasted: cell.origin === 'supplied' });
      }
      const top = Math.max(0, ...bars.map(b => b.value));
      if (bars.length < 2 || top === 0) continue;   // one figure is a fact, not a comparison
      cells.forEach(x => drawn.add(x));
      charts.push({ title: `${row.criterion.name}, ${group === 'once' ? 'one-off' : 'per year'}`, bars: bars.map(b => ({ ...b, share: b.value / top })) });
    }
  }
  // The charts replace the table only when they show every real option's every row; a gap or a non-cost row needs it.
  const complete = charts.length > 0 && c.table.every(r => c.options.every(o => o.implicit || (!!r.cells[o.id] && drawn.has(r.cells[o.id]))));
  return { charts, complete };
}

const LABELS: Record<Point['kind'], string> = { benefit: 'Upside', drawback: 'Downside', cost: 'Cost', consideration: 'Consider' };
const ORDER: Point['kind'][] = ['benefit', 'drawback', 'cost', 'consideration'];
/** Short enough to name where a point comes from on the closed card; the full wording and quote are inside. */
const sourceLabel = (p: Point) => p.basis === 'your_words' ? 'You told me' : p.basis === 'pasted_text' ? 'Pasted, not checked' : p.verify ? 'General knowledge · check' : 'General knowledge';
const SHORT_FOR_YOU = 90;

const SMALL = new Set('a an the of to for on in is are your you whether if how what and or do does will be it its with'.split(' '));
const keyWords = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !SMALL.has(w)));
/** The same item said twice: the same meaningful words, give or take one. Anything more different is kept. */
function restates(a: string, b: string): boolean {
  const x = keyWords(a), y = keyWords(b);
  const common = [...x].filter(w => y.has(w)).length;
  return common >= 2 && Math.max(x.size, y.size) - common <= 1;
}

export function planAnswer(view: CompanionView): AnswerPlan {
  const verdict = view.recommendation.verdict;
  const cards: Card[] = [...view.points].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)).map(p => ({
    kind: p.kind, label: LABELS[p.kind], title: p.title, forYou: p.for_you, detail: p.detail, source: sourceLabel(p), basis: p.basis, quote: p.quote }));
  // The explanation waits behind a tap only when a recommendation and cards carry the message without it. "Why" keeps
  // its first paragraph: the explanation is what was asked for.
  // Anything other than an ordinary answer (a referral, a limit) is shown whole and never drawn.
  const ordinary = view.route === 'answer';
  const carried = ordinary && !!verdict && cards.length >= 2;
  const keep = !carried ? view.answer.length : view.intent === 'explain' ? 1 : 0;
  const changers = verdict ? view.recommendation.depends_on : [];
  const checks = view.to_check.filter(c => !changers.some(d => restates(c, d)));
  const plan: AnswerPlan = {
    verdict, shown: view.answer.slice(0, keep), more: view.answer.slice(keep), changers, checks, cards,
    paired: (view.intent === 'recommend' || view.intent === 'explain') && cards.some(c => c.kind === 'benefit') && cards.some(c => c.kind === 'drawback'),
    charts: [], table: false, lines: [],
  };
  const c = view.comparison;
  if (!c || !ordinary) return plan;
  const { charts, complete } = costCharts(c);
  plan.charts = charts;
  const known = c.options.map(o => ({ o, facts: o.implicit ? [] : c.table.filter(r => stated(r.cells[o.id]))
    .map(r => `${r.criterion.name.toLowerCase()} ${phrase(r.cells[o.id], r.criterion.kind)}${r.cells[o.id].origin === 'supplied' ? ' (from pasted text, not checked)' : ''}`) }))
    .filter(x => x.facts.length);
  // A table needs two things to compare; with figures for only one, a sentence says it better.
  if (known.length >= 2) plan.table = !complete;
  else plan.lines = known.map(x => ({ name: x.o.name, facts: x.facts.join(', ') }));
  return plan;
}

export const cardShowsForYou = (c: Card) => !!c.forYou && c.forYou.length <= SHORT_FOR_YOU;
