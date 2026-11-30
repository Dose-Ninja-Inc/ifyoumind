// Decides whether a visual helps, and builds its data, from the reply already on screen. Pure and deterministic: no
// model call, no network, no new facts. When the rules are not met the answer stays as text.
import type { Cell, CompanionView, Per } from './assist.service';

export interface Bar { name: string; current: boolean; value: number; share: number; given: string; converted: boolean; pasted: boolean }
export interface CostChart { title: string; bars: Bar[] }
export interface Balance { favour: string[]; against: string[] }
export interface FigureLine { name: string; facts: string }
export interface VisualPlan { balance: Balance | null; charts: CostChart[]; table: boolean; lines: FigureLine[] }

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

export function planVisuals(view: CompanionView): VisualPlan {
  const plan: VisualPlan = { balance: null, charts: [], table: false, lines: [] };
  if (view.route !== 'answer') return plan;
  // For and against: only where "in favour" has one clear meaning (should I do this, or why). In a comparison of
  // several options the reply doesn't say which option a point favours, so no diagram is drawn.
  if (view.intent === 'recommend' || view.intent === 'explain') {
    const favour = view.points.filter(p => p.kind === 'benefit').map(p => p.title);
    const against = view.points.filter(p => p.kind === 'drawback').map(p => p.title);
    // A summary earns its space only when the list below is long; with a few points it just repeats them.
    if (view.points.length >= 5 && favour.length && against.length && favour.length + against.length >= 3) plan.balance = { favour, against };
  }
  const c = view.comparison;
  if (!c) return plan;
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
