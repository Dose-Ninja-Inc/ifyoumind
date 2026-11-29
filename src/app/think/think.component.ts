import { Component, ElementRef, ViewChild, afterNextRender, Injector, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  Analysis, Criterion, Decision, Evidence, Option, addOption, analyze, fmt, fmtInterval, interval, nextSteps, reflection,
  removeCriterion, removeOption, renameCriterion, renameOption, summaryText,
} from './think-engine';
import { THINK_EXAMPLES } from './think-examples';

// Release 0 "Think it through". Browser-only: no storage, no network, no analytics, no AI.
// The person supplies every option, criterion and number; nothing is interpreted from free text.
type Who = 'you' | 'ifym';
/** `idea` is a clearly labelled thinking prompt: a question for the person, never a finding. */
interface Msg { who: Who; text: string; note?: string; idea?: string; }
type Step =
  | { k: 'question' } | { k: 'shape' } | { k: 'option' } | { k: 'whether' } | { k: 'starter'; i: number }
  | { k: 'criterion' } | { k: 'kind'; cid: string } | { k: 'money'; cid: string } | { k: 'unit'; cid: string } | { k: 'more' }
  | { k: 'evidence'; cid: string; oid: string } | { k: 'horizon' } | { k: 'judgment'; cid: string } | { k: 'done' };
type Mode = 'value' | 'range' | 'conflict';

const STARTERS = ['What’s prompting this decision right now?', 'What would make the answer feel clearly right?', 'Is there a date that forces the decision?'];
const MAX_OPTIONS = 4, MAX_CRITERIA = 6;
/** Steps where the list of options and what matters is still being collected. */
const COLLECTING = ['option', 'criterion', 'more'];
/** Steps where changing the structure would pull the rug from under the question being asked. */
const NO_RESTRUCTURE = ['question', 'shape', 'whether', 'starter', 'kind', 'money', 'unit'];

@Component({
  selector: 'app-think', standalone: true, imports: [NgTemplateOutlet],
  templateUrl: './think.component.html', styleUrls: ['./think.component.scss'],
})
export class ThinkComponent {
  @ViewChild('reply') reply?: ElementRef<HTMLElement>;
  private readonly injector = inject(Injector);
  readonly examples = THINK_EXAMPLES;
  readonly maxOptions = MAX_OPTIONS;
  readonly maxCriteria = MAX_CRITERIA;
  d: Decision = blank();
  msgs: Msg[] = [];
  step: Step = { k: 'question' };
  /** The step to return to after an interim look at where things stand. */
  paused: Step | null = null;
  /** Where to return after defining a criterion added from the map. */
  private amendReturn: Step | null = null;
  private once = new Set<string>();
  private horizonAsked = false;
  /** “And for X?” is only natural straight after a question about the same thing. */
  private prevAskedCid: string | null = null;
  starterAnswers: string[] = [];
  live = '';
  // reply drafts
  text = ''; mode: Mode = 'value'; n1 = ''; n2 = ''; s1 = ''; s2 = ''; unit = ''; horizon = ''; horizonUnit: 'months' | 'years' = 'years'; error = '';
  editing: { cid: string; oid: string } | null = null;
  restructure: 'options' | 'criteria' | null = null;
  mapDraft = ''; mapError = '';
  copied = '';
  private seq = 0;

  constructor() {
    try {
      const h = new URLSearchParams(location.hash.slice(1)); const q = h.get('q'), ex = h.get('example');
      if (q !== null || ex !== null) history.replaceState(null, '', location.pathname + location.search);
      if (ex && this.examples.some(e => e.id === ex)) this.openExample(ex);
      else if (q && q.trim()) this.startOwn(q.slice(0, 300));
    } catch { /* no handoff: start at the welcome screen */ }
  }

  get a(): Analysis { return analyze(this.d); }
  get started(): boolean { return this.step.k !== 'question'; }
  get crit(): Criterion | undefined { const s = this.step as { cid?: string }; return this.d.criteria.find(c => c.id === s.cid); }
  get opt(): Option | undefined { const s = this.step as { oid?: string }; return this.d.options.find(o => o.id === s.oid); }
  get numeric(): Criterion[] { return this.d.criteria.filter(c => c.kind !== 'judgment'); }
  get judgmentCriteria(): Criterion[] { return this.d.criteria.filter(c => c.kind === 'judgment'); }
  get steps(): string[] { return nextSteps(this.d, this.a); }
  get thought(): string | null { return reflection(this.d, this.a); }
  get canEdit(): boolean { return this.paused !== null || !NO_RESTRUCTURE.includes(this.step.k); }
  get canRestructure(): boolean { return this.canEdit && this.d.options.length > 0; }
  /** Enough to show something real: at least one criterion with two comparable figures. */
  get canPeek(): boolean { return ['evidence', 'horizon', 'judgment'].includes(this.step.k) && this.a.results.some(r => r.leader || r.tie); }
  get comeBack(): string {
    const first = this.steps[0];
    if (this.d.options.length < 2) return 'when you can name the options you’re choosing between.';
    return first ? `when you’ve done this: ${first.charAt(0).toLowerCase() + first.slice(1)} It could change the answer.` : 'with your next decision. It works the same way, whatever the subject.';
  }
  /** Figures as the person gave them. Nothing here is verified, and the labels say so. */
  get known(): Array<{ label: string; value: string; tag: string; kind: 'fig' | 'est' | 'pick'; cid: string; oid: string; source?: string }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) {
      const e = this.d.evidence[c.id]?.[o.id]; if (!e || e.type === 'unknown' || (e.type === 'conflict' && !e.chosen)) continue;
      const i = interval(e)!; const label = `${c.name} for ${o.name}`, value = fmtInterval(i, c) + per(c);
      if (e.type === 'conflict') { const [use, other] = e.chosen === 'a' ? [e.a, e.b] : [e.b, e.a]; out.push({ label, value, tag: 'Your pick', kind: 'pick' as const, cid: c.id, oid: o.id, source: `you chose ${use.source} over ${other.source}` }); }
      else out.push({ label, value, tag: e.type === 'range' && i.uncertain ? 'Your range' : 'Your figure', kind: (i.uncertain ? 'est' : 'fig') as 'fig' | 'est', cid: c.id, oid: o.id, source: e.source ? `you noted: ${e.source}` : undefined });
    }
    return out;
  }
  get conflicts(): Array<{ c: Criterion; o: Option; e: Extract<Evidence, { type: 'conflict' }> }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) { const e = this.d.evidence[c.id]?.[o.id]; if (e?.type === 'conflict' && !e.chosen) out.push({ c, o, e }); }
    return out;
  }
  get gaps(): Array<{ c: Criterion; o: Option; unknown: boolean; how?: string }> {
    const out = [];
    for (const c of this.numeric) for (const o of this.d.options) { const e = this.d.evidence[c.id]?.[o.id]; if (!e || e.type === 'unknown') out.push({ c, o, unknown: e?.type === 'unknown', how: e?.type === 'unknown' ? e.howToFind : undefined }); }
    return out;
  }
  fmtV(v: number, c: Criterion): string { return fmt(v, c); }
  readonly isYes = (s: { verdict: string }) => s.verdict === 'yes';
  readonly isCant = (s: { verdict: string }) => s.verdict === 'cant';
  critById(id: string): Criterion | undefined { return this.d.criteria.find(c => c.id === id); }
  hasJudgment(id: string): boolean { return Object.prototype.hasOwnProperty.call(this.d.judgments, id); }
  favors(cid: string): string { const f = this.d.judgments[cid]; return !f || f === 'unsure' ? 'Not sure yet' : f === 'similar' ? 'About the same' : `${this.d.options.find(o => o.id === f)?.name} fits better`; }
  verdictLabel(v: string): string { return v === 'yes' ? 'Supported by your figures' : v === 'no' ? 'Not supported by your figures' : 'Can’t tell from your figures'; }
  months(m: number): string { return m >= 24 ? `about ${(m / 12).toFixed(1).replace(/\.0$/, '')} years` : `about ${Math.round(m)} months`; }
  optName(id: string): string { return this.d.options.find(o => o.id === id)?.name ?? ''; }
  money(v: number): string { return fmt(v, { kind: 'money' }); }
  describeKind(c: Criterion): string {
    if (c.kind === 'judgment') return 'Your judgment';
    if (c.kind === 'money') return `Money you ${c.better === 'lower' ? 'pay' : 'get'}, ${c.frequency === 'month' ? 'monthly' : c.frequency === 'year' ? 'yearly' : 'one time'}`;
    return `${c.unit ? c.unit + ', ' : ''}${c.better} is better`;
  }

  // ---------- conversation ----------
  private say(text: string, extra: Partial<Msg> = {}): void { this.msgs.push({ who: 'ifym', text, ...extra }); this.live = [text, extra.idea].filter(Boolean).join(' '); }
  /** Records the question that was asked, then the person's answer, so the thread reads as a conversation. */
  private answer(text: string): void { const q = this.prompt(); if (q) this.msgs.push({ who: 'ifym', text: q }); this.msgs.push({ who: 'you', text }); }
  private you(text: string): void { this.msgs.push({ who: 'you', text }); }
  private first(key: string): boolean { if (this.once.has(key)) return false; this.once.add(key); return true; }
  private go(step: Step): void {
    this.prevAskedCid = this.step.k === 'evidence' ? this.step.cid : null;
    this.step = step; this.text = ''; this.error = ''; this.mode = 'value'; this.n1 = this.n2 = this.s1 = this.s2 = ''; this.unit = '';
    afterNextRender(() => {
      const root = this.reply?.nativeElement; const el = root?.querySelector<HTMLElement>('input') ?? root?.querySelector<HTMLElement>('button, h2'); el?.focus({ preventScroll: true });
      this.reply?.nativeElement.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, { injector: this.injector });
  }
  prompt(): string {
    const s = this.step, c = this.crit, o = this.opt;
    switch (s.k) {
      case 'shape': return 'Are you choosing between options, or deciding whether to do something?';
      case 'option': return !this.d.options.length ? 'What are the options? One at a time.' : this.d.options.length === 1 ? 'And the other option?' : 'Another option, or is that all?';
      case 'whether': return 'What’s the thing you might do? A few words is fine.';
      case 'starter': return STARTERS[s.i];
      case 'criterion': return 'What matters to you in this decision? One thing at a time: a cost, a time, a distance, a feeling.';
      case 'kind': return `Can you put a number on “${c?.name}”?`;
      case 'money': return `Is “${c?.name}” money you pay or money you get, and how often?`;
      case 'unit': return `What is “${c?.name}” measured in, and is lower or higher better?`;
      case 'more': {
        const n = this.d.criteria.map(x => `“${x.name}”`);
        return n.length <= 3 ? `Anything else that matters, besides ${n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`}?` : 'Anything else that matters?';
      }
      case 'evidence': {
        const firstForCriterion = this.prevAskedCid !== c?.id;
        const hint = c?.kind === 'money' && c.frequency !== 'once' ? ` (per ${c?.frequency})` : c?.unit ? ` (in ${c.unit})` : '';
        return firstForCriterion ? `“${c?.name}” for ${o?.name}: what’s your figure${hint}?` : `And for ${o?.name}?`;
      }
      case 'horizon': return 'Over how many years or months are you comparing? Monthly and yearly costs add up differently over 1 year than over 5.';
      case 'judgment': return `“${c?.name}” is yours to judge. Which option fits it better?`;
      default: return '';
    }
  }
  /** Guidance shown only the first time it is useful, so it never repeats. */
  why(): string {
    const s = this.step;
    switch (s.k) {
      case 'shape': return 'I don’t interpret what you type, so I’ll ask short questions instead.';
      case 'kind': return this.d.criteria.length === 1 ? 'Figures can be compared for you. Judgment calls stay yours, and I keep them apart from the figures.' : '';
      case 'evidence': return Object.keys(this.d.evidence).length === 0 ? 'Rough is fine. If you only know a range, or two sources disagree, choose that instead. Skip anything you don’t know.' : '';
      default: return '';
    }
  }

  startOwn(q?: string): void {
    const question = (q ?? this.text).trim();
    if (!question) { this.error = 'Type your question first. It can be anything.'; return; }
    if (question.length > 300) { this.error = 'Please keep it under 300 characters.'; return; }
    this.reset(false); this.d.question = question; this.you(question);
    this.go({ k: 'shape' });
  }
  shape(kind: 'options' | 'whether' | 'unsure'): void {
    this.answer(kind === 'options' ? 'Choosing between options' : kind === 'whether' ? 'Whether to do something' : 'I’m not sure yet');
    if (kind === 'options') this.go({ k: 'option' });
    else if (kind === 'whether') this.go({ k: 'whether' });
    else { this.say('That’s a fine place to start. Three quick questions; skip any of them.'); this.go({ k: 'starter', i: 0 }); }
  }
  addOption(): void {
    const v = this.text.trim(); if (!v) { this.error = 'Give the option a short name.'; return; }
    if (this.d.options.some(o => o.name.toLowerCase() === v.toLowerCase())) { this.error = 'You already added that one.'; return; }
    this.answer(v); this.d.options.push({ id: this.id('o'), name: v.slice(0, 60) });
    if (this.d.options.length >= MAX_OPTIONS) { this.say('Four options is plenty to start with.'); this.go({ k: 'criterion' }); return; }
    this.go({ k: 'option' });
  }
  optionsDone(): void { this.answer('That’s all'); this.go({ k: 'criterion' }); }
  whether(): void {
    const v = this.text.trim(); if (!v) { this.error = 'A few words is enough.'; return; }
    this.answer(v); this.d.options.push({ id: this.id('o'), name: v.slice(0, 60) }, { id: this.id('o'), name: 'Keep things as they are' });
    this.say(`So the options are “${v.slice(0, 60)}” or keeping things as they are.`, { idea: 'Keeping things as they are has its own costs and benefits too. Count them as carefully as the change.' });
    this.go({ k: 'criterion' });
  }
  starter(skip = false): void {
    const s = this.step as { k: 'starter'; i: number }; const v = skip ? '' : this.text.trim();
    this.starterAnswers[s.i] = v; this.answer(v || 'Skip');
    if (s.i < STARTERS.length - 1) this.go({ k: 'starter', i: s.i + 1 });
    else { this.say('That’s a real start. When you can name two options, I can help compare them; your answers above are a good guide to what matters.'); this.go({ k: 'done' }); }
  }
  addCriterion(): void {
    const v = this.text.trim(); if (!v) { this.error = 'Name one thing that matters, in a few words.'; return; }
    if (this.d.criteria.some(c => c.name.toLowerCase() === v.toLowerCase())) { this.error = 'That’s already on your list.'; return; }
    this.answer(v); const c: Criterion = { id: this.id('c'), name: v.slice(0, 50), kind: 'judgment', better: 'lower' };
    this.d.criteria.push(c); this.go({ k: 'kind', cid: c.id });
  }
  setKind(kind: 'money' | 'number' | 'judgment'): void {
    const c = this.crit!;
    this.answer(kind === 'money' ? 'Yes, it’s an amount of money' : kind === 'number' ? 'Yes, another number (like minutes or miles)' : 'No, it’s a judgment call');
    c.kind = kind;
    if (kind === 'money') this.go({ k: 'money', cid: c.id });
    else if (kind === 'number') this.go({ k: 'unit', cid: c.id });
    else { c.better = 'higher'; if (this.first('judgment')) this.say(`“${c.name}” goes on your “only you can weigh” list, apart from the figures.`); this.afterCriterion(); }
  }
  setMoney(direction: 'pay' | 'get', frequency: 'once' | 'month' | 'year'): void {
    const c = this.crit!; this.answer(`${direction === 'pay' ? 'Money I pay' : 'Money I get'}, ${frequency === 'once' ? 'one time' : 'every ' + frequency}`);
    c.better = direction === 'pay' ? 'lower' : 'higher'; c.frequency = frequency; this.afterCriterion();
  }
  setUnit(better: 'lower' | 'higher'): void {
    const c = this.crit!; const unit = this.unit.trim().slice(0, 20) || undefined;
    this.answer(`${unit ? unit + ', ' : ''}${better} is better`); c.unit = unit; c.better = better; this.afterCriterion();
  }
  private afterCriterion(): void {
    if (this.amendReturn) {
      const r = this.amendReturn; this.amendReturn = null;
      if (r.k === 'criterion' || r.k === 'more') { this.go({ k: 'more' }); return; }
      if (r.k === 'option') { this.go(r); return; }
      this.continueFlow(); return;
    }
    if (this.d.criteria.length >= MAX_CRITERIA) { this.say('That’s plenty to work with.'); this.toEvidence(); return; }
    this.go({ k: 'more' });
  }
  criteriaDone(): void { this.answer('That’s everything'); this.toEvidence(); }
  /** One thinking prompt before the figures, built only from the structure the person gave. */
  private toEvidence(): void {
    const j = this.judgmentCriteria, n = this.numeric;
    if (n.length && j.length) this.say('', { idea: `Before the figures: if they came out even, would ${j.slice(0, 2).map(c => `“${c.name}”`).join(' or ')} settle it for you?` });
    else if (n.length) this.say('', { idea: 'Before the figures: is there a limit you won’t cross on any of these, like a maximum budget? An option past it is out, whatever else it offers.' });
    this.continueFlow();
  }
  private nextGap(): { cid: string; oid: string } | null {
    for (const c of this.numeric) for (const o of this.d.options) if (!(c.id in this.d.evidence) || !(o.id in this.d.evidence[c.id])) return { cid: c.id, oid: o.id };
    return null;
  }
  /** The next thing worth asking, derived from what's still open, so corrections never need a restart. */
  private nextNeeded(): Step {
    const g = this.nextGap(); if (g) return { k: 'evidence', ...g };
    if (this.a.money?.needsHorizon && !this.horizonAsked) return { k: 'horizon' };
    const j = this.judgmentCriteria.find(c => !this.hasJudgment(c.id)); if (j) return { k: 'judgment', cid: j.id };
    return { k: 'done' };
  }
  private continueFlow(): void { this.go(this.nextNeeded()); }
  submitEvidence(unknown = false): void {
    const c = this.crit!, o = this.opt!;
    const e = unknown ? { type: 'unknown' as const } : this.readEvidence(); if (!e) return;
    this.answer(unknown ? 'I don’t know' : describe(e, c));
    (this.d.evidence[c.id] ??= {})[o.id] = e;
    if (e.type === 'conflict' && this.first('conflict')) this.say('', { idea: 'Which source is more recent, or closer to your own situation? You can pick one later under “Your decision so far”.' });
    if (e.type === 'unknown' && this.first('unknown')) this.say('', { idea: 'Could you decide without it? If not, finding it out is your next step. It’s on your list.' });
    // Immediate feedback once every option has an answer for this criterion.
    if (this.d.options.every(x => x.id in (this.d.evidence[c.id] ?? {}))) this.reactTo(c);
    this.continueFlow();
  }
  private readEvidence(): Evidence | null {
    const n = (v: string) => Number(v.replace(/[$,\s]/g, ''));
    const a = n(this.n1), b = n(this.n2);
    if (this.n1.trim() === '' || !Number.isFinite(a) || a < 0) { this.error = 'Enter a number, like 1200. Rough is fine.'; return null; }
    if (this.mode === 'value') return { type: 'value', value: a };
    if (this.n2.trim() === '' || !Number.isFinite(b) || b < 0) { this.error = this.mode === 'range' ? 'Enter both ends of the range.' : 'Enter both numbers.'; return null; }
    if (this.mode === 'range') return { type: 'range', low: Math.min(a, b), high: Math.max(a, b) };
    return { type: 'conflict', a: { value: a, source: this.s1.trim().slice(0, 40) || 'First source' }, b: { value: b, source: this.s2.trim().slice(0, 40) || 'Second source' }, chosen: null };
  }
  private reactTo(c: Criterion): void {
    const r = this.a.results.find(x => x.criterion.id === c.id); if (!r) return;
    if (r.missing.length >= this.d.options.length - 1) { this.say(`I can’t compare “${c.name}” yet; it’s missing for ${r.missing.map(id => this.optName(id)).join(' and ')}.`); return; }
    if (r.tie) { this.say(`On “${c.name}”, they’re the same.`); return; }
    const leader = this.optName(r.leader!);
    const vals = this.d.options.filter(o => r.values[o.id]).map(o => `${o.name} ${fmtInterval(r.values[o.id]!, c)}`).join(', ');
    if (r.decisive) this.say(`On “${c.name}”, ${leader} comes out ahead (${vals}).`);
    else this.say(`On “${c.name}”, ${leader} looks ahead (${vals}), but the figures overlap, so I can’t tell yet.`);
  }
  setHorizon(skip = false): void {
    if (skip) { this.answer('Not sure'); this.horizonAsked = true; this.say('Then I’ll compare recurring amounts per period only, and won’t add them up.'); this.continueFlow(); return; }
    const v = Number(this.horizon.replace(/,/g, ''));
    if (!Number.isFinite(v) || v <= 0 || v > 100) { this.error = 'Enter a number of months or years, like 3.'; return; }
    this.answer(`${v} ${this.horizonUnit}`); this.horizonAsked = true;
    this.d.horizonMonths = Math.round(this.horizonUnit === 'years' ? v * 12 : v);
    const m = this.a.money;
    if (m && m.totals.every(t => t.complete)) {
      const best = m.leader ? this.optName(m.leader) : '';
      this.say(m.decisive ? `Adding it all up over ${v} ${this.horizonUnit}, ${best} leaves you better off with money.` : m.leader ? `Adding it all up, ${best} looks ahead on money, but the totals overlap. It depends on the uncertain amounts.` : 'Adding it all up, the money comes out the same.');
    }
    const be = this.a.breakEven; if (be) this.say(`${this.optName(be.laterLeader)} costs more at first and less over time; it catches up after ${this.months(be.months)}.`);
    this.continueFlow();
  }
  setJudgment(v: string): void {
    const c = this.crit!; this.answer(v === 'similar' ? 'About the same' : v === 'unsure' ? 'Not sure' : `${this.optName(v)}`);
    this.d.judgments[c.id] = v; this.continueFlow();
  }

  // ---------- interim look: see where things stand, then carry on ----------
  peek(): void { this.paused = this.step; this.editing = null; this.go({ k: 'done' }); }
  keepGoing(): void {
    const s = this.paused; this.paused = null;
    this.go(s && this.stillOpen(s) ? s : this.nextNeeded());
  }
  /** Is a paused or current step still a sensible question after corrections? */
  private stillOpen(s: Step): boolean {
    const x = s as { cid?: string; oid?: string };
    if (x.cid && !this.critById(x.cid)) return false;
    if (x.oid && !this.d.options.some(o => o.id === x.oid)) return false;
    if (s.k === 'evidence') return !(s.oid in (this.d.evidence[s.cid] ?? {}));
    if (s.k === 'judgment') return !this.hasJudgment(s.cid);
    if (s.k === 'horizon') return !this.horizonAsked;
    return true;
  }

  // ---------- map: figures ----------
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
    this.afterRestructure();
  }
  cancelEdit(): void { this.editing = null; this.error = ''; }
  choose(cid: string, oid: string, which: 'a' | 'b' | null): void { const e = this.d.evidence[cid]?.[oid]; if (e?.type === 'conflict') { e.chosen = which; this.d = { ...this.d }; } }
  setHorizonMonths(v: string): void { const n = Number(v); if (Number.isFinite(n) && n > 0 && n <= 1200) { this.d.horizonMonths = Math.round(n); this.d = { ...this.d }; } }

  // ---------- map: corrections to options and what matters ----------
  toggleRestructure(which: 'options' | 'criteria'): void { this.restructure = this.restructure === which ? null : which; this.mapDraft = ''; this.mapError = ''; }
  rename(kind: 'option' | 'criterion', id: string, el: HTMLInputElement): void {
    const v = el.value.trim().slice(0, kind === 'option' ? 60 : 50); const list = kind === 'option' ? this.d.options : this.d.criteria;
    const current = list.find(x => x.id === id)!;
    if (!v || list.some(x => x.id !== id && x.name.toLowerCase() === v.toLowerCase())) { el.value = current.name; this.mapError = v ? 'That name is already used.' : 'A name can’t be empty.'; return; }
    this.mapError = ''; this.d = kind === 'option' ? renameOption(this.d, id, v) : renameCriterion(this.d, id, v);
  }
  remove(kind: 'option' | 'criterion', id: string): void {
    const n = kind === 'option' ? this.optName(id) : this.critById(id)?.name; this.you(`Remove “${n}”`);
    this.d = kind === 'option' ? removeOption(this.d, id) : removeCriterion(this.d, id);
    if (this.editing && (this.editing.oid === id || this.editing.cid === id)) this.editing = null;
    this.afterRestructure();
  }
  addFromMap(kind: 'option' | 'criterion'): void {
    const v = this.mapDraft.trim(); const list = kind === 'option' ? this.d.options : this.d.criteria;
    if (!v) { this.mapError = 'Type a short name first.'; return; }
    if (list.some(x => x.name.toLowerCase() === v.toLowerCase())) { this.mapError = 'That’s already on your list.'; return; }
    this.mapDraft = ''; this.mapError = '';
    if (kind === 'option') {
      const hadJudgments = Object.keys(this.d.judgments).length > 0;
      this.you(`Add the option “${v.slice(0, 60)}”`); this.d = addOption(this.d, { id: this.id('o'), name: v.slice(0, 60) });
      if (hadJudgments) this.say('With a new option, your judgment calls need another look.');
      this.afterRestructure(); return;
    }
    this.you(`Add “${v.slice(0, 50)}” to what matters`);
    const c: Criterion = { id: this.id('c'), name: v.slice(0, 50), kind: 'judgment', better: 'lower' };
    this.d = { ...this.d, criteria: [...this.d.criteria, c] };
    this.amendReturn = this.paused ?? this.step; this.paused = null; this.restructure = null;
    this.go({ k: 'kind', cid: c.id });
  }
  /** After a correction: keep collecting if we still are, otherwise ask whatever the change left open. */
  private afterRestructure(): void {
    if (this.paused || COLLECTING.includes(this.step.k)) return;
    if (this.step.k !== 'done' && this.stillOpen(this.step)) return;
    const n = this.nextNeeded();
    if (n.k !== 'done' || this.step.k !== 'done') { this.restructure = null; this.go(n); }
  }

  // ---------- examples, reset, copy ----------
  openExample(id: string): void {
    const ex = this.examples.find(e => e.id === id)!; this.reset(false); this.d = structuredClone(ex.decision);
    // Examples leave judgment calls open on purpose; mark them as considered so a correction doesn't re-ask them.
    for (const c of this.judgmentCriteria) this.d.judgments[c.id] ??= 'unsure';
    this.seq = 100; this.horizonAsked = true; this.you(this.d.question);
    this.say(`An example with made-up figures. Options: ${this.d.options.map(o => o.name).join(' or ')}. What matters: ${this.d.criteria.map(c => `“${c.name}”`).join(', ')}.`, { note: 'Change any figure, rename or remove things, or pick between disagreeing sources under “Your decision so far”. The answer updates as you go.' });
    this.go({ k: 'done' });
  }
  reset(clearAll = true): void {
    this.d = blank(); this.msgs = []; this.starterAnswers = []; this.editing = null; this.copied = ''; this.paused = null; this.amendReturn = null;
    this.once = new Set(); this.horizonAsked = false; this.restructure = null; this.mapDraft = ''; this.mapError = '';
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
function describe(e: Evidence, c: Criterion): string {
  if (e.type === 'value') return fmt(e.value, c);
  if (e.type === 'range') return `Between ${fmt(e.low, c)} and ${fmt(e.high, c)}`;
  if (e.type === 'conflict') return `${fmt(e.a.value, c)} (${e.a.source}) or ${fmt(e.b.value, c)} (${e.b.source})`;
  return 'I don’t know';
}
