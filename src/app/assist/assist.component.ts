import { Component, ElementRef, ViewChild, ViewChildren, QueryList, afterNextRender, Injector, inject, OnInit, OnDestroy, input } from '@angular/core';
import { AssistAnswerComponent } from './assist-answer.component';
import { AssistResult, AssistService, CompanionView, Inputs, PreviewExample, Turn, ResearchReply } from './assist.service';
import { copyKey, plainReply, replyParagraphs } from './conversation-copy';
import { historyToSend } from './history';

// Founder-only decision companion: Ask -> Understand -> Reason -> Explain -> Explore.
// The person asks in their own words; the answer leads, every point says where it comes from, and follow-ups continue
// the conversation. Earlier turns live only in this page and are sent back for context; nothing is saved.
/** `answered`: the assistant's question that `question` replied to, when it was an answer rather than a new question. */
interface Entry { question: string; view: CompanionView; answered?: string; offeredQuestion?: string; research?: ResearchReply }
const MESSAGES: Record<string, string> = {
  disabled: 'The decision assistant isn’t open to this account yet. It’s a private preview for invited people only.',
  limit: 'You’ve reached today’s limit for questions. Please come back tomorrow.',
  unavailable: 'The assistant couldn’t respond just now. Nothing was saved. Please try again in a moment.',
};

const RESEARCH_TIMEOUT = 'That check took too long. Your question is still here. No automatic retry was made.';

@Component({ selector: 'app-assist', standalone: true, imports: [AssistAnswerComponent], templateUrl: './assist.component.html', styleUrls: ['./assist.component.scss'] })
export class AssistComponent implements OnInit, OnDestroy {
  readonly authenticateJourney = input<(() => Promise<boolean>) | null>(null);
  journeyReady = false;
  @ViewChild('journeyQuestion') private journeyQuestion?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('journeyHeading') private journeyHeading?: ElementRef<HTMLElement>;
  @ViewChildren('researchPermission') researchPermission?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('researchStart') researchStart?: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('turnHeading') turnHeadings?: QueryList<ElementRef<HTMLElement>>;
  private readonly api = inject(AssistService);
  private readonly injector = inject(Injector);
  inputs: Inputs = { question: '', context: '', pasted: '' };
  consent = false;
  showMore = false;
  working = false;
  researchWorking = false;
  private generation = 0;
  error = '';
  status = '';
  message = '';
  followUp = '';
  examples: PreviewExample[] = [];
  simulated = false;
  researchAvailable = false;
  researchActive = false;
  decisionId: string = crypto.randomUUID();
  pendingResearch?: { inputs: Inputs; history: Turn[]; actionId: string; preview: NonNullable<ResearchReply['consentPreview']>; answered?: string };
  get questionAction() {
    if (!this.authenticateJourney()) return this.working ? 'Thinking…' : 'Ask';
    if (this.journeyReady) return this.working ? 'Sending…' : 'Send question';
    return this.working ? 'Checking access…' : 'Continue';
  }
  get researchReservation() { return ((this.pendingResearch?.preview.reservationMicroUsd ?? 0) / 1_000_000).toFixed(3); }
  /** This conversation, in this browser only. */
  entries: Entry[] = [];

  async ngOnInit() { if (this.authenticateJourney()) return; this.examples = await this.api.examples(); this.simulated = this.examples.length > 0; this.researchAvailable = this.api.researchEnabled; }

  ngOnDestroy() { this.generation++; }

  useExample(e: PreviewExample) { this.inputs = { question: e.question, context: e.context, pasted: e.pasted }; this.showMore = !!(e.context || e.pasted); this.error = ''; }
  set(field: keyof Inputs, value: string) { this.inputs = { ...this.inputs, [field]: value }; }

  async ask() {
    this.error = ''; this.message = '';
    if (this.inputs.question.trim().length < 5) { this.error = 'Write your question in a few words first.'; return; }
    const authenticate = this.authenticateJourney();
    if (authenticate && !this.journeyReady) {
      if (this.working) return;
      const generation = ++this.generation;
      this.working = true;
      this.status = 'Checking founder access…';
      try {
        const allowed = await authenticate();
        if (generation !== this.generation) return;
        if (!allowed) { this.error = 'Founder access could not be verified. Your question is still here.'; return; }
        this.journeyReady = true;
        afterNextRender(() => this.journeyHeading?.nativeElement.focus(), { injector: this.injector });
      } catch {
        if (generation === this.generation) this.error = 'Founder access could not be verified. Your question is still here.';
      } finally {
        if (generation === this.generation) { this.working = false; this.status = ''; }
      }
      return;
    }
    if (!this.consent) { this.error = 'Tick the box to agree before your question is sent.'; return; }
    if (this.pendingResearch) return;
    if (this.api.researchFirst && this.researchAvailable) { await this.sendResearch(this.inputs, []); return; }
    await this.send(this.inputs, []);
  }

  navigateHome(event: Event) {
    if (!this.authenticateJourney()) return;
    event.preventDefault();
    this.leaveJourney();
  }

  leaveJourney() {
    this.generation++;
    this.journeyReady = this.consent = this.working = false;
    this.error = this.message = this.status = '';
    afterNextRender(() => this.journeyQuestion?.nativeElement.focus(), { injector: this.injector });
  }

  /** The person's own question or correction, including a tapped suggestion. */
  async askFollowUp(text = this.followUp) {
    this.error = '';
    if (text.trim().length < 2) { this.error = 'Write your follow-up first.'; return; }
    await this.send({ ...this.inputs, question: text.trim() }, this.history(false));
  }

  readonly plainReply = plainReply;
  readonly replyParagraphs = replyParagraphs;

  get clarification(): string | null { return this.entries.at(-1)?.offeredQuestion ?? null; }

  private nextQuestion(question: string | null, userText: string): string | undefined {
    if (!question) return undefined;
    const key = copyKey(question);
    const alreadyCovered = this.entries.some(entry =>
      [entry.question, entry.offeredQuestion].some(prior => prior && copyKey(prior) === key));
    return copyKey(userText) === key || alreadyCovered ? undefined : question;
  }

  get followUps(): string[] {
    if (this.clarification) return [];
    const seen = new Set(this.entries.flatMap(entry => [entry.question, entry.offeredQuestion ?? '']).map(copyKey));
    return (this.entries.at(-1)?.view.follow_ups ?? []).filter(question => {
      const key = copyKey(question);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 2);
  }

  /** One composer, retaining the existing distinction between follow-ups and replies to a question. */
  async continueConversation(text = this.followUp) {
    if (this.pendingResearch) return;
    if (this.clarification) await this.answerQuestion(text);
    else await this.askFollowUp(text);
  }

  /** The person's answer to the assistant's question. The question itself is never sent as their words. */
  async answerQuestion(text: string) {
    this.error = '';
    const asked = this.clarification;
    if (!asked) return;
    if (!text.trim()) { this.error = 'Write your answer first.'; return; }
    await this.send({ ...this.inputs, question: text.trim() }, this.history(true), asked);
  }

  private history(replying: boolean): Turn[] {
    const turns: Turn[] = this.entries.map(e => ({ question: e.question, understood: e.view.understood,
      ...(e.offeredQuestion ? { asked: e.offeredQuestion } : {}), ...(e.view.recommendation.verdict ? { told: e.view.recommendation.verdict } : {}),
      ...(e.answered ? { answered: e.answered } : {}), ...(e.view.localContext ? { localContext: e.view.localContext } : {}) }));
    if (replying) turns[turns.length - 1] = { ...turns[turns.length - 1], replying: true };
    return historyToSend(turns);
  }

  private async send(inputs: Inputs, history: Turn[], answered?: string) {
    if (this.researchActive && this.researchAvailable) { await this.sendResearch(inputs, history, undefined, undefined, answered); return; }
    if (this.working) return;
    const generation = ++this.generation;
    this.working = true; this.status = 'Thinking it through…';
    try {
      const r: AssistResult = history.length ? await this.api.followUp(inputs, history) : await this.api.start(inputs);
      if (generation !== this.generation) return;
      if (r.preview === 'simulated') this.simulated = true;
      if (r.state !== 'ok' || !r.answer) {
        this.message = this.authenticateJourney() && r.state === 'unavailable'
          ? 'The local Companion accepted your question. Live answers are off, and nothing was sent to OpenAI.'
          : MESSAGES[r.state] ?? MESSAGES['unavailable'];
        this.status = this.message;
        return;
      }
      this.entries = [...this.entries, { question: inputs.question, view: r.answer, offeredQuestion: this.nextQuestion(r.answer.question, inputs.question), ...(answered ? { answered } : {}) }];
      this.followUp = ''; this.message = ''; this.status = 'Answer ready.';
      afterNextRender(() => { if (generation === this.generation) this.turnHeadings?.last?.nativeElement.focus(); }, { injector: this.injector });
    } catch {
      if (generation !== this.generation) return;
      this.message = MESSAGES['unavailable']; this.status = this.message;
    } finally { if (generation === this.generation) this.working = false; }
  }

  async prepareResearch() {
    if (!this.researchAvailable || !this.entries.length) return;
    await this.sendResearch({ ...this.inputs, question: this.entries.at(-1)!.question }, this.history(false));
  }
  declineResearch() { this.pendingResearch = undefined; this.researchActive = false; this.status = 'Public research declined. Your conversation is unchanged.'; if (this.api.researchFirst && !this.entries.length) this.message = 'No search was started. You can edit your question or check the public details later.'; afterNextRender(() => this.researchStart?.first?.nativeElement.focus(), { injector: this.injector }); }
  async allowResearch() {
    const pending = this.pendingResearch;
    if (!pending) return;
    this.pendingResearch = undefined;
    await this.sendResearch(pending.inputs, pending.history, pending.actionId, { consent: pending.preview.consent, confirmedQueries: pending.preview.queries.map(q => q.query) }, pending.answered);
  }
  private async sendResearch(inputs: Inputs, history: Turn[], actionId: string = crypto.randomUUID(), permission?: { consent: string; confirmedQueries: string[] }, answered?: string) {
    if (this.working) return;
    const generation = ++this.generation;
    this.working = this.researchWorking = true;
    this.message = '';
    this.status = permission ? 'Looking up public details…' : this.researchActive ? 'Checking what changes…' : 'Checking what public details could help…';
    const progress = setTimeout(() => {
      if (generation === this.generation) this.status = 'This is taking a little longer. I’m still working on your question.';
    }, 6_000);
    try {
      const r = await this.api.research(inputs, history, actionId, this.decisionId, permission);
      if (generation !== this.generation) return;
      if (r.state === 'consent_required' && r.consentPreview) {
        this.pendingResearch = { inputs, history, actionId, preview: r.consentPreview, answered }; this.status = 'Your permission is needed before public research.'; afterNextRender(() => { if (generation === this.generation) this.researchPermission?.first?.nativeElement.focus(); }, { injector: this.injector }); return;
      }
      if (r.state !== 'ok' || !r.answer) {
        this.message = r.failure === 'deadline' ? RESEARCH_TIMEOUT
          : r.state === 'not_found' ? 'I couldn’t find usable source evidence. Your conversation is still here.'
          : r.state === 'disabled' || r.state === 'limit' ? MESSAGES[r.state]
          : 'I couldn’t complete that check. Your conversation is still here.';
        this.status = this.message;
        return;
      }
      this.entries = [...this.entries, { question: inputs.question, view: r.answer, offeredQuestion: this.nextQuestion(r.answer.question, inputs.question), research: r, ...(answered ? { answered } : {}) }];
      this.researchActive = true; this.followUp = ''; this.status = r.reusedEvidence ? 'Updated using existing evidence; no new search.' : 'Research answer ready.';
      afterNextRender(() => { if (generation === this.generation) this.turnHeadings?.last?.nativeElement.focus(); }, { injector: this.injector });
    } catch (error) {
      if (generation !== this.generation) return;
      this.message = error instanceof DOMException && error.name === 'TimeoutError'
        ? RESEARCH_TIMEOUT : 'That check didn’t finish. Your conversation is still here. No automatic retry was made.';
      this.status = this.message;
    } finally {
      clearTimeout(progress);
      if (generation === this.generation) this.working = this.researchWorking = false;
    }
  }

  startAgain() { this.pendingResearch = undefined; this.researchActive = false; this.decisionId = crypto.randomUUID(); this.generation++; this.working = this.researchWorking = false; this.error = ''; this.inputs = { question: '', context: '', pasted: '' }; this.consent = false; this.showMore = false; this.entries = []; this.followUp = ''; this.message = ''; this.status = ''; }
}
