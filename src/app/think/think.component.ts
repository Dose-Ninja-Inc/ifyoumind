import { Component, ElementRef, ViewChild, afterNextRender, Injector, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Analysis, Criterion, Decision, Evidence, Option, analyze, fmt, fmtInterval, interval, nextSteps, summaryText } from './think-engine';
import { THINK_EXAMPLES } from './think-examples';

// Release 0 "Think it through". Browser-only: no storage, no network, no analytics, no AI.
// The person supplies every option, criterion and number; nothing is interpreted from free text.
type Who = 'you' | 'ifym';
interface Msg { who: Who; text: string; note?: string; idea?: string; }
type Step =
  | { k: 'question' } | { k: 'shape' } | { k: 'option' } | { k: 'whether' } | { k: 'starter'; i: number }
  | { k: 'criterion' } | { k: 'kind'; cid: string } | { k: 'money'; cid: string } | { k: 'unit'; cid: string } | { k: 'more' }
  | { k: 'evidence'; cid: string; oid: string } | { k: 'horizon' } | { k: 'judgment'; cid: string } | { k: 'whatif' } | { k: 'done' };
type Mode = 'value' | 'range' | 'conflict';

const STARTERS = ['What’s prompting this decision right now?', 'What would make the answer feel clearly right?', 'Is there a date that forces the decision?'];
const MAX_OPTIONS = 4, MAX_CRITERIA = 6;

@Component({
  selector: 'app-think', standalone: true, imports: [NgTemplateOutlet],
  templateUrl: './think.component.html', styleUrls: ['./think.component.scss'],
})
export class ThinkComponent {
  @ViewChild('reply') reply?: ElementRef<HTMLElement>;
  private readonly injector = inject(Injector);
  readonly examples = THINK_EXAMPLES;
  d: Decision = blank();
  msgs: Msg[] = [];
  step: Step = { k: 'question' };
  starterAnswers: string[] = [];
  whatif = false;
  live = '';
  // reply drafts
  text = ''; mode: Mode = 'value'; n1 = ''; n2 = ''; s1 = ''; s2 = ''; unit = ''; horizon = ''; horizonUnit: 'months' | 'years' = 'years'; error = '';
  editing: { cid: string; oid: string } | null = null;
  copied = '';
  private seq = 0;

  get a(): Analysis { return analyze(this.d); }
  get started(): boolean { return this.step.k !== 'question'; }
  get crit(): Criterion | undefined { const s = this.step as { cid?: string }; return this.d.criteria.find(c => c.id === s.cid); }
  get opt(): Option | undefined { const s = this.step as { oid?: string }; return this.d.options.find(o => o.id === s.oid); }
  get numeric(): Criterion[] { return this.d.criteria.filter(c => c.kind !== 'judgment'); }
  get judgmentCriteria(): Criterion[] { return this.d.criteria.filter(c => c.kind === 'judgment'); }
  get steps(): string[] { return nextSteps(this.d, this.a); }
  get comeBack(): string {
    const first = this.steps[0];
    if (this.d.options.length < 2) return 'when you can name the options you’re choosing between.';
    return first ? `when you’ve done this: ${first.charAt(0).toLowerCase() + first.slice(1)} It could change the answer.` : 'with your next decision. It works the same way, whatever the subject.';
  }
  get known(): Array<{ label: string; value: string; kind: 'have' | 'est'; cid: string; oid: string; source?: string }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) {
      const e = this.d.evidence[c.id]?.[o.id]; if (!e || e.type === 'unknown' || (e.type === 'conflict' && !e.chosen)) continue;
      const i = interval(e)!;
      out.push({ label: `${c.name} for ${o.name}`, value: fmtInterval(i, c) + per(c), kind: (i.uncertain ? 'est' : 'have') as 'have' | 'est', cid: c.id, oid: o.id, source: srcOf(e) });
    }
    return out;
  }
  get conflicts(): Array<{ c: Criterion; o: Option; e: Extract<Evidence, { type: 'conflict' }> }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) { const e = this.d.evidence[c.id]?.[o.id]; if (e?.type === 'conflict' && !e.chosen) out.push({ c, o, e }); }
    return out;
  }
  get gaps(): Array<{ c: Criterion; o: Option; how?: string }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) { const e = this.d.evidence[c.id]?.[o.id]; if (!e || e.type === 'unknown') out.push({ c, o, how: e?.type === 'unknown' ? e.howToFind : undefined }); }
    return out;
  }
  fmtV(v: number, c: Criterion): string { return fmt(v, c); }
  readonly isYes = (s: { verdict: string }) => s.verdict === 'yes';
  readonly isCant = (s: { verdict: string }) => s.verdict === 'cant';
  critById(id: string): Criterion | undefined { return this.d.criteria.find(c => c.id === id); }
  hasJudgment(id: string): boolean { return Object.prototype.hasOwnProperty.call(this.d.judgments, id); }
  favors(cid: string): string { const f = this.d.judgments[cid]; return !f || f === 'unsure' ? 'Not sure yet' : f === 'similar' ? 'About the same' : `${this.d.options.find(o => o.id === f)?.name} fits better`; }
  verdictLabel(v: string): string { return v === 'yes' ? 'Supported by these numbers' : v === 'no' ? 'Not supported by these numbers' : 'Can’t tell from these numbers'; }
  months(m: number): string { return m >= 24 ? `about ${(m / 12).toFixed(1).replace(/\.0$/, '')} years` : `about ${Math.round(m)} months`; }
  optName(id: string): string { return this.d.options.find(o => o.id === id)?.name ?? ''; }
  money(v: number): string { return fmt(v, { kind: 'money' }); }

  // ---------- conversation ----------
  private say(text: string, extra: Partial<Msg> = {}): void { this.msgs.push({ who: 'ifym', text, ...extra }); this.live = text; }
  private you(text: string): void { this.msgs.push({ who: 'you', text }); }
  private go(step: Step): void {
    this.step = step; this.text = ''; this.error = ''; this.mode = 'value'; this.n1 = this.n2 = this.s1 = this.s2 = ''; this.unit = '';
    afterNextRender(() => {
      const root = this.reply?.nativeElement; const el = root?.querySelector<HTMLElement>('input') ?? root?.querySelector<HTMLElement>('button, h2'); el?.focus({ preventScroll: true });
      this.reply?.nativeElement.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, { injector: this.injector });
  }
  prompt(): string {
    const s = this.step, c = this.crit, o = this.opt;
    switch (s.k) {
      case 'question': return 'What are you trying to decide? Put it in your own words.';
      case 'shape': return 'Are you choosing between options, or deciding whether to do something?';
      case 'option': return this.d.options.length ? (this.d.options.length >= 2 ? 'Any other option? Or that’s all.' : 'And the other option?') : 'What are the options? Add one at a time.';
      case 'whether': return 'What’s the thing you might do? A few words is fine.';
      case 'starter': return STARTERS[s.i];
      case 'criterion': return this.d.criteria.length ? 'What else matters?' : 'What matters to you in this decision? Add one thing at a time, like a cost, a time, a distance or a feeling.';
      case 'kind': return `Can you put a number on “${c?.name}”?`;
      case 'money': return `Is “${c?.name}” money you pay or money you get, and how often?`;
      case 'unit': return `What unit is “${c?.name}” measured in, and is lower or higher better?`;
      case 'more': return 'Anything else that matters?';
      case 'evidence': return `What’s the ${c?.name.toLowerCase()}${c?.kind === 'money' && c.frequency !== 'once' ? ` (per ${c?.frequency})` : ''} for ${o?.name}?`;
      case 'horizon': return 'Over how long are you comparing? Recurring amounts add up differently over 1 year than over 5.';
      case 'judgment': return `“${c?.name}” is yours to judge. In your view, which option fits it better?`;
      case 'whatif': return 'Want to see what would change the answer?';
      default: return '';
    }
  }
  why(): string {
    const s = this.step;
    switch (s.k) {
      case 'kind': return 'Numbers can be compared for you. Judgment calls stay yours, and I’ll keep them separate.';
      case 'evidence': return 'A rough number is fine. If you only know a range, or two sources disagree, say so, and I’ll keep the uncertainty in view.';
      case 'shape': return 'Either works; it just shapes the next question.';
      default: return '';
    }
  }

  startOwn(q?: string): void {
    const question = (q ?? this.text).trim();
    if (!question) { this.error = 'Type your question first. It can be anything.'; return; }
    if (question.length > 300) { this.error = 'Please keep it under 300 characters.'; return; }
    this.reset(false); this.d.question = question; this.you(question);
    this.say('Thanks. I’ll keep your question at the top while we work through it. I don’t interpret your words, so I’ll ask a few short questions instead.');
    this.go({ k: 'shape' });
  }
  shape(kind: 'options' | 'whether' | 'unsure'): void {
    this.you(kind === 'options' ? 'Choosing between options' : kind === 'whether' ? 'Whether to do something' : 'I’m not sure yet');
    if (kind === 'options') this.go({ k: 'option' });
    else if (kind === 'whether') this.go({ k: 'whether' });
    else { this.say('That’s a fine place to start. Three quick questions, and you can skip any of them.'); this.go({ k: 'starter', i: 0 }); }
  }
  addOption(): void {
    const v = this.text.trim(); if (!v) { this.error = 'Give the option a short name.'; return; }
    if (this.d.options.some(o => o.name.toLowerCase() === v.toLowerCase())) { this.error = 'You already added that one.'; return; }
    this.d.options.push({ id: this.id('o'), name: v.slice(0, 60) }); this.you(v);
    if (this.d.options.length >= MAX_OPTIONS) { this.say('Four options is plenty to start with.'); this.toCriteria(); return; }
    this.go({ k: 'option' });
  }
  optionsDone(): void { this.you('That’s all'); this.toCriteria(); }
  whether(): void {
    const v = this.text.trim(); if (!v) { this.error = 'A few words is enough.'; return; }
    this.you(v); this.d.options.push({ id: this.id('o'), name: v.slice(0, 60) }, { id: this.id('o'), name: 'Keep things as they are' });
    this.say(`So the options are “${v.slice(0, 60)}” or keeping things as they are.`); this.toCriteria();
  }
  starter(skip = false): void {
    const s = this.step as { k: 'starter'; i: number }; const v = skip ? '' : this.text.trim();
    this.starterAnswers[s.i] = v; this.you(v || 'Skip');
    if (s.i < STARTERS.length - 1) this.go({ k: 'starter', i: s.i + 1 });
    else { this.say('That’s a real start. When you can name two options, I can help compare them, and your answers above are a good guide to what matters.'); this.go({ k: 'done' }); }
  }
  private toCriteria(): void { this.go({ k: 'criterion' }); }
  addCriterion(name?: string): void {
    const v = (name ?? this.text).trim(); if (!v) { this.error = 'Name one thing that matters, in a few words.'; return; }
    if (this.d.criteria.some(c => c.name.toLowerCase() === v.toLowerCase())) { this.error = 'That’s already on your list.'; return; }
    const c: Criterion = { id: this.id('c'), name: v.slice(0, 50), kind: 'judgment', better: 'lower' };
    this.d.criteria.push(c); this.you(v); this.go({ k: 'kind', cid: c.id });
  }
  setKind(kind: 'money' | 'number' | 'judgment'): void {
    const c = this.crit!; c.kind = kind;
    this.you(kind === 'money' ? 'Yes, it’s an amount of money' : kind === 'number' ? 'Yes, another kind of number' : 'No, it’s a judgment call');
    if (kind === 'money') this.go({ k: 'money', cid: c.id });
    else if (kind === 'number') this.go({ k: 'unit', cid: c.id });
    else { c.better = 'higher'; this.say(`Got it. “${c.name}” goes in your “only you can weigh” list, kept apart from the numbers.`); this.afterCriterion(); }
  }
  setMoney(direction: 'pay' | 'get', frequency: 'once' | 'month' | 'year'): void {
    const c = this.crit!; c.better = direction === 'pay' ? 'lower' : 'higher'; c.frequency = frequency;
    this.you(`${direction === 'pay' ? 'Money I pay' : 'Money I get'}, ${frequency === 'once' ? 'one time' : 'every ' + frequency}`); this.afterCriterion();
  }
  setUnit(better: 'lower' | 'higher'): void {
    const c = this.crit!; c.unit = this.unit.trim().slice(0, 20) || undefined; c.better = better;
    this.you(`${c.unit ? c.unit + ', ' : ''}${better} is better`); this.afterCriterion();
  }
  private afterCriterion(): void {
    if (this.d.criteria.length >= MAX_CRITERIA) { this.say('That’s plenty to work with.'); this.toEvidence(); return; }
    this.go({ k: 'more' });
  }
  criteriaDone(): void { this.you('That’s everything'); this.toEvidence(); }
  private toEvidence(): void {
    const next = this.nextGap();
    if (next) { if (this.numeric.length) this.say('Now the numbers. Rough is fine, and you can skip anything you don’t know.'); this.go({ k: 'evidence', ...next }); }
    else this.afterEvidence();
  }
  private nextGap(): { cid: string; oid: string } | null {
    for (const c of this.numeric) for (const o of this.d.options) if (!(c.id in this.d.evidence) || !(o.id in this.d.evidence[c.id])) return { cid: c.id, oid: o.id };
    return null;
  }
  submitEvidence(unknown = false): void {
    const s = this.step as { k: 'evidence'; cid: string; oid: string }; const c = this.crit!, o = this.opt!;
    const e = unknown ? { type: 'unknown' as const } : this.readEvidence(); if (!e) return;
    (this.d.evidence[c.id] ??= {})[o.id] = e;
    this.you(unknown ? 'I don’t know' : describe(e, c));
    // Immediate feedback once every option has an answer for this criterion.
    if (this.d.options.every(x => x.id in (this.d.evidence[c.id] ?? {}))) this.reactTo(c);
    const next = this.nextGap(); if (next) this.go({ k: 'evidence', ...next }); else this.afterEvidence();
    void s;
  }
  private readEvidence(): Evidence | null {
    const n = (v: string) => Number(v.replace(/[$,\s]/g, ''));
    const a = n(this.n1), b = n(this.n2);
    if (this.n1.trim() === '' || !Number.isFinite(a) || a < 0) { this.error = 'Enter a number, like 1200. Rough is fine.'; return null; }
    if (this.mode === 'value') return { type: 'value', value: a };
    if (this.n2.trim() === '' || !Number.isFinite(b) || b < 0) { this.error = this.mode === 'range' ? 'Enter both ends of the range.' : 'Enter both numbers.'; return null; }
    if (this.mode === 'range') return { type: 'range', low: Math.min(a, b), high: Math.max(a, b), source: 'Estimate' };
    return { type: 'conflict', a: { value: a, source: this.s1.trim().slice(0, 40) || 'First source' }, b: { value: b, source: this.s2.trim().slice(0, 40) || 'Second source' }, chosen: null };
  }
  private reactTo(c: Criterion): void {
    const r = this.a.results.find(x => x.criterion.id === c.id); if (!r) return;
    if (r.missing.length >= this.d.options.length - 1) { this.say(`I can’t compare “${c.name}” yet; it’s missing for ${r.missing.map(id => this.optName(id)).join(' and ')}. It stays on your list of things to find out.`); return; }
    if (r.tie) { this.say(`On “${c.name}”, they’re the same.`); return; }
    const leader = this.optName(r.leader!);
    const vals = this.d.options.filter(o => r.values[o.id]).map(o => `${o.name} ${fmtInterval(r.values[o.id]!, c)}`).join(', ');
    if (r.decisive) this.say(`On “${c.name}”, ${leader} comes out ahead (${vals}).`);
    else this.say(`On “${c.name}”, ${leader} looks ahead (${vals}), but the numbers overlap, so I can’t tell yet.`, { note: 'That uncertainty stays in your map.' });
  }
  private afterEvidence(): void {
    if (this.a.money?.needsHorizon) { this.go({ k: 'horizon' }); return; }
    this.afterHorizon();
  }
  setHorizon(skip = false): void {
    if (skip) { this.you('Not sure'); this.say('Then I’ll compare recurring amounts per period only, and not add them up.'); this.afterHorizon(true); return; }
    const v = Number(this.horizon.replace(/,/g, ''));
    if (!Number.isFinite(v) || v <= 0 || v > 100) { this.error = 'Enter a number of months or years, like 3.'; return; }
    this.d.horizonMonths = Math.round(this.horizonUnit === 'years' ? v * 12 : v);
    this.you(`${v} ${this.horizonUnit}`);
    const m = this.a.money;
    if (m && m.totals.every(t => t.complete)) {
      const best = m.leader ? this.optName(m.leader) : '';
      this.say(m.decisive ? `Adding it all up over ${v} ${this.horizonUnit}, ${best} leaves you better off with money.` : m.leader ? `Adding it all up, ${best} looks ahead on money, but the totals overlap. It depends on the uncertain amounts.` : 'Adding it all up, the money comes out the same.');
    }
    const be = this.a.breakEven; if (be) this.say(`${this.optName(be.laterLeader)} costs more at first and less over time; it catches up after ${this.months(be.months)}.`);
    this.afterHorizon();
  }
  private afterHorizon(skipped = false): void {
    void skipped;
    const j = this.judgmentCriteria.find(c => !(c.id in this.d.judgments)); if (j) { this.go({ k: 'judgment', cid: j.id }); return; }
    if (this.d.options.length >= 2 && this.numeric.length) this.go({ k: 'whatif' }); else this.finish();
  }
  setJudgment(v: string): void {
    const c = this.crit!; this.d.judgments[c.id] = v;
    this.you(v === 'similar' ? 'About the same' : v === 'unsure' ? 'Not sure' : `${this.optName(v)}`);
    this.afterHorizon();
  }
  setWhatif(on: boolean): void {
    this.whatif = on; this.you(on ? 'Show me' : 'Just the summary, please');
    if (on) { const t = this.a.tipping[0]; this.say(t ? `The answer could change if ${t.label} turns out different. Above about ${t.unit === '$' ? this.money(t.threshold) : t.threshold.toFixed(1)}, ${t.above} comes out ahead.` : 'Try changing any number in your map. Everything updates as you go.', { note: 'Use “Change” next to any number in your map.' }); }
    this.finish();
  }
  private finish(): void { this.say('Here’s where you’ve landed.'); this.go({ k: 'done' }); }

  // ---------- map editing ----------
  edit(cid: string, oid: string): void {
    this.editing = { cid, oid }; const e = this.d.evidence[cid]?.[oid];
    this.mode = e?.type === 'range' ? 'range' : e?.type === 'conflict' ? 'conflict' : 'value';
    this.n1 = e?.type === 'value' ? String(e.value) : e?.type === 'range' ? String(e.low) : e?.type === 'conflict' ? String(e.a.value) : '';
    this.n2 = e?.type === 'range' ? String(e.high) : e?.type === 'conflict' ? String(e.b.value) : '';
    this.s1 = e?.type === 'conflict' ? e.a.source : ''; this.s2 = e?.type === 'conflict' ? e.b.source : ''; this.error = '';
  }
  saveEdit(): void {
    if (!this.editing) return; const e = this.readEvidence(); if (!e) return;
    (this.d.evidence[this.editing.cid] ??= {})[this.editing.oid] = e; this.editing = null; this.d = { ...this.d };
  }
  cancelEdit(): void { this.editing = null; this.error = ''; }
  choose(cid: string, oid: string, which: 'a' | 'b'): void { const e = this.d.evidence[cid]?.[oid]; if (e?.type === 'conflict') { e.chosen = which; this.d = { ...this.d }; } }
  setHorizonMonths(v: string): void { const n = Number(v); if (Number.isFinite(n) && n > 0 && n <= 1200) { this.d.horizonMonths = Math.round(n); this.d = { ...this.d }; } }

  // ---------- examples, reset, copy ----------
  openExample(id: string): void {
    const ex = this.examples.find(e => e.id === id)!; this.reset(false); this.d = structuredClone(ex.decision);
    this.you(this.d.question);
    this.say(`Here’s an illustrative example with made-up numbers. Options: ${this.d.options.map(o => o.name).join(' or ')}. What matters: ${this.d.criteria.map(c => c.name.toLowerCase()).join(', ')}.`, { note: 'Change any number in the map, resolve the disagreements, and watch the answer update.' });
    this.whatif = true; this.go({ k: 'done' });
  }
  reset(clearAll = true): void {
    this.d = blank(); this.msgs = []; this.starterAnswers = []; this.whatif = false; this.editing = null; this.copied = '';
    if (clearAll) this.go({ k: 'question' }); else this.step = { k: 'question' };
  }
  summary(): string {
    if (this.d.options.length < 2) return [`My question: ${this.d.question}`, '', 'Where I’m starting:', ...STARTERS.map((q, i) => `• ${q} ${this.starterAnswers[i] || '(not answered yet)'}`), '', 'Next: name two options, then compare them.', '', 'Made with ifYouMind. Nothing was saved.'].join('\n');
    return summaryText(this.d, this.a);
  }
  async copy(): Promise<void> {
    try { await navigator.clipboard.writeText(this.summary()); this.copied = 'Copied.'; }
    catch { this.copied = 'Couldn’t copy automatically. Select the summary text and copy it.'; }
  }
  private id(prefix: string): string { return `${prefix}${++this.seq}`; }
}

function blank(): Decision { return { question: '', options: [], criteria: [], evidence: {}, horizonMonths: null, judgments: {} }; }
function per(c: Criterion): string { return c.kind === 'money' && c.frequency && c.frequency !== 'once' ? ` a ${c.frequency}` : ''; }
function srcOf(e: Evidence): string | undefined { return e.type === 'conflict' ? (e.chosen === 'a' ? e.a.source : e.b.source) : e.type === 'unknown' ? undefined : e.source; }
function describe(e: Evidence, c: Criterion): string {
  if (e.type === 'value') return fmt(e.value, c);
  if (e.type === 'range') return `Between ${fmt(e.low, c)} and ${fmt(e.high, c)}`;
  if (e.type === 'conflict') return `${fmt(e.a.value, c)} (${e.a.source}) or ${fmt(e.b.value, c)} (${e.b.source})`;
  return 'I don’t know';
}
