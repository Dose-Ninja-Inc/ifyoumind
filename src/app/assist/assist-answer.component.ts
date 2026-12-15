import { Component, Input, OnChanges } from '@angular/core';
import type { Cell, CompanionView } from './assist.service';
import { AssistCostChartComponent } from './assist-visuals.component';
import { plainReply, replyParagraphs } from './conversation-copy';
import { AnswerPlan, cardShowsForYou, planAnswer } from './visuals';

const PER_WORDS: Record<string, string> = { once: ' one-off', hour: ' an hour', use: ' each time', week: ' a week', month: ' a month', year: ' a year' };

// One answer: recommendation and picture first, detail and sources on a tap (native disclosure, keyboard and screen
// reader friendly). No scores, weights or counts: only what the reply contains.
@Component({ selector: 'app-assist-answer', standalone: true, imports: [AssistCostChartComponent], templateUrl: './assist-answer.component.html', styleUrls: ['./assist-answer.component.scss'] })
export class AssistAnswerComponent implements OnChanges {
  @Input({ required: true }) view!: CompanionView;
  @Input({ required: true }) index!: number;
  plan!: AnswerPlan;
  readonly showsForYou = cardShowsForYou;
  readonly plainReply = plainReply;
  ngOnChanges() {
    this.plan = planAnswer(this.view);
    this.plan.shown = replyParagraphs(this.plan.shown, this.view.understood, this.view.question);
  }
  cell(c: Cell | undefined): string {
    if (!c || c.status === 'unknown') return 'Not stated';
    if (c.status === 'included') return 'Yes';
    if (c.status === 'not_included') return 'No';
    const v = c.value ?? 0, money = /^(usd|\$)$/i.test(c.unit ?? '');
    return (money ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : `${v}${c.unit ? ' ' + c.unit : ''}`) + (c.per ? PER_WORDS[c.per] ?? '' : '');
  }
}
