import { Component, ElementRef, ViewChild, afterNextRender, Injector, inject, OnInit } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Analysis, Answer, AssistResult, AssistService, Cell, Correction, FrameOption, Inputs, Per, PreviewExample } from './assist.service';

// Founder-only decision assistant (signed-in, allowlisted on the server). One primary action per step:
// ask -> see what was understood (and correct it) -> answer one question -> see the comparison -> continue or revise.
type View = 'ask' | 'working' | 'result' | 'message';
const PERS: { value: Per; label: string }[] = [{ value: 'month', label: 'a month' }, { value: 'year', label: 'a year' }, { value: 'week', label: 'a week' },
  { value: 'once', label: 'one-off' }, { value: 'use', label: 'each time' }, { value: 'hour', label: 'an hour' }];
const PER_WORDS: Record<Per, string> = { once: ' one-off', hour: ' an hour', use: ' each time', week: ' a week', month: ' a month', year: ' a year' };
const MESSAGES: Record<string, string> = {
  disabled: 'The decision assistant isn’t open to this account yet. It’s a private preview for invited people only.',
  limit: 'You’ve reached today’s limit for new questions. Answers and corrections to your current question still work.',
  unavailable: 'The assistant couldn’t respond just now. Nothing was saved. Please try again in a moment.',
};

@Component({
  selector: 'app-assist', standalone: true, imports: [NgTemplateOutlet],
  templateUrl: './assist.component.html', styleUrls: ['./assist.component.scss'],
})
export class AssistComponent implements OnInit {
  @ViewChild('heading') heading?: ElementRef<HTMLElement>;
  private readonly api = inject(AssistService);
  private readonly injector = inject(Injector);
  readonly pers = PERS;
  view: View = 'ask';
  inputs: Inputs = { question: '', context: '', pasted: '' };
  consent = false;
  showMore = false;
  error = '';
  status = '';
  message = '';
  examples: PreviewExample[] = [];
  simulated = false;
  /** The reading as the server validated it; corrections are re-applied to it on the server every time. */
  private frame: unknown = null;
  answers: Answer[] = [];
  corrections: Correction[] = [];
  analysis: Analysis | null = null;
  understood: AssistResult['corrected'] | null = null;
  refused: string[] = [];
  // Answer controls for the one question.
  amount: number | null = null;
  per: Per = 'month';
  period: 'week' | 'month' | 'year' = 'month';
  picked = new Set<string>();

  async ngOnInit() { this.examples = await this.api.examples(); this.simulated = this.examples.length > 0; }

  useExample(e: PreviewExample) { this.inputs = { question: e.question, context: e.context, pasted: e.pasted }; this.showMore = !!(e.context || e.pasted); this.error = ''; }
  set(field: keyof Inputs, value: string) { this.inputs = { ...this.inputs, [field]: value }; }

  async think() {
    this.error = '';
    if (this.inputs.question.trim().length < 5) { this.error = 'Write your question in a few words first.'; return; }
    if (!this.consent) { this.error = 'Tick the box to agree before your question is sent.'; return; }
    this.view = 'working'; this.status = 'Working out what you’re deciding…';
    try { this.show(await this.api.start(this.inputs), true); } catch (e) { this.fail(e); }
  }

  private async revise(status: string) {
    this.status = status;
    try { this.show(await this.api.revise(this.inputs, this.frame, this.answers, this.corrections), false); } catch (e) { this.fail(e); }
  }

  private show(r: AssistResult, first: boolean) {
    if (r.preview === 'simulated') this.simulated = true;
    if (r.state !== 'ok' || !r.analysis) { this.view = 'message'; this.message = MESSAGES[r.state] ?? MESSAGES['unavailable']; this.focusHeading(); return; }
    if (first) { this.frame = r.frame ?? null; this.answers = []; this.corrections = []; }
    this.analysis = r.analysis; this.understood = r.corrected ?? null; this.refused = r.refusedCorrections ?? [];
    this.resetAnswerControls();
    this.view = 'result'; this.status = first ? 'Here’s what I understood.' : 'Updated.';
    if (first) this.focusHeading();
  }

  private fail(e: unknown) {
    const m = e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : '';
    this.view = 'message'; this.message = /no longer matches/.test(m) ? 'Your question changed since I read it. Start again with the new wording.' : MESSAGES['unavailable'];
    this.focusHeading();
  }

  private focusHeading() { afterNextRender(() => this.heading?.nativeElement.focus(), { injector: this.injector }); }

  // ---------- step 2: what was understood ----------
  get options(): FrameOption[] { return (this.analysis?.options ?? []).filter(o => !o.implicit); }
  get kind() { return this.understood?.kind ?? this.analysis?.kind; }
  get intent() { return this.understood?.intent ?? this.analysis?.intent ?? null; }
  get current() { return this.understood ? this.understood.current : this.analysis?.current ?? null; }
  name(id: string | null) { return this.analysis?.options.find(o => o.id === id)?.name ?? ''; }
  summary(): string {
    const a = this.analysis!, opts = this.options.map(o => o.name);
    if (a.route !== 'analyze') return '';
    const cur = this.current ? this.name(this.current) : null;
    if (this.kind === 'change') return `You’re deciding whether to ${this.intent === 'cancel' ? 'cancel' : this.intent === 'keep' ? 'keep' : 'keep or change'} ${cur ?? opts[0]}.`;
    if (this.kind === 'buy_or_not') return `You’re deciding whether to get ${opts[0]}.`;
    if (this.kind === 'add_or_switch' && cur) {
      const other = opts.find(o => o !== cur);
      return this.intent === 'add' ? `You have ${cur} and are thinking of adding ${other}.` : this.intent === 'replace' ? `You have ${cur} and are thinking of switching to ${other}.`
        : `You have ${cur} and are weighing ${other}, either alongside it or instead of it.`;
    }
    return `You’re choosing between ${list(opts)}${cur ? `. You already ${a.currentBasis === 'does_now' ? 'do' : 'have'} ${cur}` : ''}.`;
  }
  /** One-tap corrections that fit this reading. Each only changes how the decision is read. */
  fixes(): { label: string; cs: Correction[]; on: boolean }[] {
    const a = this.analysis; if (!a || a.route !== 'analyze') return [];
    const out: { label: string; cs: Correction[]; on: boolean }[] = [];
    if (this.kind === 'change') {
      out.push({ label: 'I’m thinking of keeping it', cs: [{ field: 'intent', value: 'keep' }], on: this.intent === 'keep' });
      out.push({ label: 'I’m thinking of cancelling it', cs: [{ field: 'intent', value: 'cancel' }], on: this.intent === 'cancel' });
    }
    if ((this.kind === 'compare' || this.kind === 'add_or_switch') && this.options.length === 2) {
      for (const o of this.options) out.push({ label: `I already have ${o.name}`, cs: [{ field: 'current', option: o.id }], on: this.current === o.id });
      out.push({ label: 'I have neither yet', cs: [{ field: 'current', option: null }], on: !this.current });
      if (this.current) {
        const toAdd: Correction[] = this.kind === 'add_or_switch' ? [] : [{ field: 'kind', value: 'add_or_switch' }];
        out.push({ label: 'Keep both', cs: [...toAdd, { field: 'intent', value: 'add' }], on: this.kind === 'add_or_switch' && this.intent === 'add' });
        out.push({ label: `Switch from ${this.name(this.current)}`, cs: [...toAdd, { field: 'intent', value: 'replace' }], on: this.kind === 'add_or_switch' && this.intent === 'replace' });
      }
    }
    return out;
  }
  async correct(cs: Correction[]) {
    // Only the latest correction of each kind counts, applied in a fixed order: what they have, the kind, then the intent.
    const latest = new Map<Correction['field'], Correction>();
    for (const c of [...this.corrections, ...cs]) latest.set(c.field, c);
    // Having neither option makes "keep both" or "switch" meaningless, so those are dropped with it.
    if (cs.some(c => c.field === 'current' && c.option === null)) { latest.delete('kind'); latest.delete('intent'); }
    this.corrections = (['current', 'kind', 'intent'] as const).map(f => latest.get(f)).filter((c): c is Correction => !!c);
    await this.revise('Updating with your correction…');
  }

  // ---------- step 3: one question ----------
  private resetAnswerControls() {
    const q = this.analysis?.clarification;
    // A price the person already gave is pre-filled; only how often it is charged is asked.
    this.amount = q?.known ?? null; this.picked = new Set(); this.period = 'month';
    this.per = (q?.per && PERS.some(p => p.value === q.per) ? q.per : 'month') as Per;
  }
  toggle(id: string) { const s = new Set(this.picked); if (s.has(id)) s.delete(id); else s.add(id); this.picked = s; }
  async answer() {
    const q = this.analysis?.clarification; if (!q) return;
    this.error = '';
    let a: Answer | null = null;
    if (q.kind === 'price' && q.option && q.criterion) a = this.amount !== null && this.amount >= 0 ? { kind: 'price', option: q.option, criterion: q.criterion, value: this.amount, per: this.per } : null;
    else if (q.kind === 'usage' && q.option) a = this.amount && this.amount > 0 ? { kind: 'usage', option: q.option, amount: this.amount, period: this.period } : null;
    else if (q.kind === 'would_use' || q.kind === 'priority') a = { kind: q.kind, criteria: [...this.picked] };
    if (!a) { this.error = 'Enter a number first.'; return; }
    this.answers = [...this.answers.filter(x => !(x.kind === a!.kind && (!('option' in x) || !('option' in a!) || x.option === a!.option))), a];
    await this.revise('Updating with your answer…');
  }
  /** The person's own answers, in words, so every input to the result can be seen. */
  told(): string[] {
    const crit = (id: string) => this.analysis?.table.find(r => r.criterion.id === id)?.criterion.name.toLowerCase() ?? id;
    return this.answers.map(a => a.kind === 'price' ? `${this.name(a.option)} costs $${a.value.toLocaleString('en-US')}${PER_WORDS[a.per]}`
      : a.kind === 'usage' ? `about ${a.amount} times ${a.period === 'week' ? 'a week' : a.period === 'month' ? 'a month' : 'a year'} for ${this.name(a.option)}`
        : a.criteria.length ? `${a.kind === 'priority' ? 'what matters most' : 'you’d use'}: ${a.criteria.map(crit).join(', ')}` : 'none of these');
  }
  num(v: string) { const n = Number(v.replace(/[$,\s]/g, '')); this.amount = v.trim() === '' || !Number.isFinite(n) ? null : n; }

  // ---------- step 4: the comparison ----------
  get columns(): FrameOption[] { return this.analysis?.options ?? []; }
  cell(c: Cell | undefined, kind: string): string {
    if (!c || c.status === 'unknown') return 'Not stated';
    if (c.status === 'included') return 'Yes';
    if (c.status === 'not_included') return 'No';
    const v = c.value ?? 0, money = kind === 'cost' || /^(usd|\$)$/i.test(c.unit ?? '');
    const shown = money ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : `${v}${c.unit ? ' ' + c.unit : ''}`;
    return shown + (c.per ? PER_WORDS[c.per] : '');
  }
  origin(c: Cell | undefined): string {
    if (!c || c.status === 'unknown') return '';
    return c.origin === 'answer' ? 'Your answer' : c.origin === 'supplied' ? 'Text you pasted, not checked' : c.origin === 'implied' ? 'Worked out from the above' : 'Your words';
  }

  // ---------- continue or revise ----------
  editQuestion() { this.view = 'ask'; this.consent = false; this.status = ''; }
  startAgain() { this.inputs = { question: '', context: '', pasted: '' }; this.consent = false; this.showMore = false; this.analysis = null; this.frame = null; this.answers = []; this.corrections = []; this.view = 'ask'; this.status = ''; }
}

function list(xs: string[]) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
