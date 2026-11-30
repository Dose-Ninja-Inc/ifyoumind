import { Component, Input } from '@angular/core';
import { CostChart, money } from './visuals';

// Presentation only. Plain HTML so it is readable without colour, by screen readers and at 320 px; no chart library.
@Component({ selector: 'app-assist-cost-chart', standalone: true, template: `
  <figure>
    <figcaption>{{ data.title }}</figcaption>
    <ul>@for (b of data.bars; track $index) {
      <li>
        <span class="name">{{ b.name }}@if (b.current) { <span class="note"> (what you have)</span> }</span>
        <span class="track" aria-hidden="true"><span class="fill" [style.width.%]="b.share * 100"></span></span>
        <span class="value">{{ amount(b.value) }}@if (b.converted) { <span class="note"> from {{ b.given }}</span> }@if (b.pasted) { <span class="note"> · pasted text, not checked</span> }</span>
      </li>
    }</ul>
  </figure>`, styles: [`
  figure { margin:0; } figcaption { font-weight:600; font-size:16px; margin-bottom:8px; }
  ul { list-style:none; margin:0; padding:0; display:grid; gap:10px; } li { display:grid; gap:3px; min-width:0; overflow-wrap:anywhere; }
  .name { font-size:15px; } .value { font-weight:700; font-variant-numeric:tabular-nums; }
  .note { font-weight:400; font-size:13px; color:var(--iy-muted); }
  .track { display:block; height:10px; } .fill { display:block; height:100%; min-width:2px; background:var(--iy-chart); border-radius:0 4px 4px 0; }
  @media (forced-colors: active) { .fill { background:CanvasText; } }`] })
export class AssistCostChartComponent { @Input({ required: true }) data!: CostChart; readonly amount = money; }
