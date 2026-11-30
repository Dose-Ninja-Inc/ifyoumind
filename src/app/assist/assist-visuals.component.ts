import { Component, Input } from '@angular/core';
import { Balance, CostChart, money } from './visuals';

// Presentation only. Plain HTML so it is readable without colour, by screen readers and at 320 px; no chart library.
@Component({ selector: 'app-assist-balance', standalone: true, template: `
  <section aria-label="For and against at a glance">
    <h3>At a glance</h3>
    <div class="sides">
      <div class="side for"><h4>In favour</h4><ul>@for (t of data.favour; track $index) { <li>{{ t }}</li> }</ul></div>
      <div class="side against"><h4>Against</h4><ul>@for (t of data.against; track $index) { <li>{{ t }}</li> }</ul></div>
    </div>
    <p>Each point is explained and sourced below. The number on each side is not a score.</p>
  </section>`, styles: [`
  h3 { font-size:13px; letter-spacing:.12em; text-transform:uppercase; color:var(--iy-muted); margin:10px 0 6px; }
  .sides { display:grid; gap:10px; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); }
  .side { border:1px solid var(--iy-line); border-top:3px solid var(--iy-good); border-radius:var(--iy-radius); padding:10px 14px; min-width:0; }
  .against { border-top-color:var(--iy-warn); }
  h4 { margin:0 0 4px; font-size:15px; } ul { margin:0; padding-left:18px; font-size:16px; overflow-wrap:anywhere; }
  p { margin:6px 0 0; font-size:13px; color:var(--iy-muted); }`] })
export class AssistBalanceComponent { @Input({ required: true }) data!: Balance; }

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
  figure { margin:0 0 12px; } figcaption { font-weight:600; font-size:16px; margin-bottom:8px; }
  ul { list-style:none; margin:0; padding:0; display:grid; gap:10px; } li { display:grid; gap:3px; min-width:0; overflow-wrap:anywhere; }
  .name { font-size:15px; } .value { font-weight:700; font-variant-numeric:tabular-nums; }
  .note { font-weight:400; font-size:13px; color:var(--iy-muted); }
  .track { display:block; height:10px; } .fill { display:block; height:100%; min-width:2px; background:var(--iy-chart); border-radius:0 4px 4px 0; }
  @media (forced-colors: active) { .fill { background:CanvasText; } }`] })
export class AssistCostChartComponent { @Input({ required: true }) data!: CostChart; readonly amount = money; }
