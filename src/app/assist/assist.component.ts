import { Component, ElementRef, ViewChildren, QueryList, afterNextRender, Injector, inject, OnInit } from '@angular/core';
import { AssistAnswerComponent } from './assist-answer.component';
import { AssistResult, AssistService, CompanionView, Inputs, PreviewExample, Turn } from './assist.service';
import { historyToSend } from './history';

// Founder-only decision companion: Ask -> Understand -> Reason -> Explain -> Explore.
// The person asks in their own words; the answer leads, every point says where it comes from, and follow-ups continue
// the conversation. Earlier turns live only in this page and are sent back for context; nothing is saved.
/** `answered`: the assistant's question that `question` replied to, when it was an answer rather than a new question. */
interface Entry { question: string; view: CompanionView; answered?: string }
const MESSAGES: Record<string, string> = {
  disabled: 'The decision assistant isn’t open to this account yet. It’s a private preview for invited people only.',
  limit: 'You’ve reached today’s limit for questions. Please come back tomorrow.',
  unavailable: 'The assistant couldn’t respond just now. Nothing was saved. Please try again in a moment.',
};

@Component({ selector: 'app-assist', standalone: true, imports: [AssistAnswerComponent], templateUrl: './assist.component.html', styleUrls: ['./assist.component.scss'] })
export class AssistComponent implements OnInit {
  @ViewChildren('turnHeading') turnHeadings?: QueryList<ElementRef<HTMLElement>>;
  private readonly api = inject(AssistService);
  private readonly injector = inject(Injector);
  inputs: Inputs = { question: '', context: '', pasted: '' };
  consent = false;
  showMore = false;
  working = false;
  private generation = 0;
  error = '';
  status = '';
  message = '';
  followUp = '';
  reply = '';
  replyError = '';
  examples: PreviewExample[] = [];
  simulated = false;
  /** This conversation, in this browser only. */
  entries: Entry[] = [];

  async ngOnInit() { this.examples = await this.api.examples(); this.simulated = this.examples.length > 0; }

  useExample(e: PreviewExample) { this.inputs = { question: e.question, context: e.context, pasted: e.pasted }; this.showMore = !!(e.context || e.pasted); this.error = ''; }
  set(field: keyof Inputs, value: string) { this.inputs = { ...this.inputs, [field]: value }; }

  async ask() {
    this.error = ''; this.message = '';
    if (this.inputs.question.trim().length < 5) { this.error = 'Write your question in a few words first.'; return; }
    if (!this.consent) { this.error = 'Tick the box to agree before your question is sent.'; return; }
    await this.send(this.inputs, []);
  }

  /** The person's own question or correction, including a tapped suggestion. */
  async askFollowUp(text = this.followUp) {
    this.error = ''; this.replyError = '';
    if (text.trim().length < 2) { this.error = 'Write your follow-up first.'; return; }
    await this.send({ ...this.inputs, question: text.trim() }, this.history(false));
  }

  /** The person's answer to the assistant's question. The question itself is never sent as their words. */
  async answerQuestion(text = this.reply) {
    this.error = ''; this.replyError = '';
    const asked = this.entries.at(-1)?.view.question;
    if (!asked) return;
    if (!text.trim()) { this.replyError = 'Write your answer first.'; return; }
    await this.send({ ...this.inputs, question: text.trim() }, this.history(true), asked);
  }

  private history(replying: boolean): Turn[] {
    const turns: Turn[] = this.entries.map(e => ({ question: e.question, understood: e.view.understood,
      ...(e.view.question ? { asked: e.view.question } : {}), ...(e.view.recommendation.verdict ? { told: e.view.recommendation.verdict } : {}),
      ...(e.answered ? { answered: e.answered } : {}), ...(e.view.localContext ? { localContext: e.view.localContext } : {}) }));
    if (replying) turns[turns.length - 1] = { ...turns[turns.length - 1], replying: true };
    return historyToSend(turns);
  }

  private async send(inputs: Inputs, history: Turn[], answered?: string) {
    if (this.working) return;
    const generation = ++this.generation;
    this.working = true; this.status = 'Thinking it through…';
    try {
      const r: AssistResult = history.length ? await this.api.followUp(inputs, history) : await this.api.start(inputs);
      if (generation !== this.generation) return;
      if (r.preview === 'simulated') this.simulated = true;
      if (r.state !== 'ok' || !r.answer) { this.message = MESSAGES[r.state] ?? MESSAGES['unavailable']; this.status = this.message; return; }
      this.entries = [...this.entries, { question: inputs.question, view: r.answer, ...(answered ? { answered } : {}) }];
      this.followUp = ''; this.reply = ''; this.message = ''; this.status = 'Answer ready.';
      afterNextRender(() => { if (generation === this.generation) this.turnHeadings?.last?.nativeElement.focus(); }, { injector: this.injector });
    } catch {
      if (generation !== this.generation) return;
      this.message = MESSAGES['unavailable']; this.status = this.message;
    } finally { if (generation === this.generation) this.working = false; }
  }

  startAgain() { this.generation++; this.working = false; this.error = ''; this.inputs = { question: '', context: '', pasted: '' }; this.consent = false; this.showMore = false; this.entries = []; this.followUp = ''; this.reply = ''; this.replyError = ''; this.message = ''; this.status = ''; }
}
