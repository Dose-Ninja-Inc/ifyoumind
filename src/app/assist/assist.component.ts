import { Component, ElementRef, ViewChildren, QueryList, afterNextRender, Injector, inject, OnInit } from '@angular/core';
import { AssistAnswerComponent } from './assist-answer.component';
import { AssistResult, AssistService, CompanionView, Inputs, PreviewExample, Turn } from './assist.service';

// Founder-only decision companion: Ask -> Understand -> Reason -> Explain -> Explore.
// The person asks in their own words; the answer leads, every point says where it comes from, and follow-ups continue
// the conversation. Earlier turns live only in this page and are sent back for context; nothing is saved.
interface Entry { question: string; view: CompanionView }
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
  error = '';
  status = '';
  message = '';
  followUp = '';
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

  async askFollowUp(text = this.followUp) {
    this.error = '';
    if (text.trim().length < 2) { this.error = 'Write your follow-up first.'; return; }
    const history: Turn[] = this.entries.map(e => ({ question: e.question, understood: e.view.understood,
      ...(e.view.question ? { asked: e.view.question } : {}), ...(e.view.recommendation.verdict ? { told: e.view.recommendation.verdict } : {}) }));
    await this.send({ ...this.inputs, question: text.trim() }, history);
  }

  private async send(inputs: Inputs, history: Turn[]) {
    this.working = true; this.status = 'Thinking it through…';
    try {
      const r: AssistResult = history.length ? await this.api.followUp(inputs, history) : await this.api.start(inputs);
      if (r.preview === 'simulated') this.simulated = true;
      if (r.state !== 'ok' || !r.answer) { this.message = MESSAGES[r.state] ?? MESSAGES['unavailable']; this.status = this.message; return; }
      this.entries = [...this.entries, { question: inputs.question, view: r.answer }];
      this.followUp = ''; this.message = ''; this.status = 'Answer ready.';
      afterNextRender(() => this.turnHeadings?.last?.nativeElement.focus(), { injector: this.injector });
    } catch {
      this.message = MESSAGES['unavailable']; this.status = this.message;
    } finally { this.working = false; }
  }

  startAgain() { this.inputs = { question: '', context: '', pasted: '' }; this.consent = false; this.showMore = false; this.entries = []; this.followUp = ''; this.message = ''; this.status = ''; }
}
