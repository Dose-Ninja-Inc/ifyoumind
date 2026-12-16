import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AssistComponent } from '../../src/app/assist/assist.component';
import { AssistService } from '../../src/app/assist/assist.service';

@Component({
  selector: 'app-consumer-journey',
  imports: [AssistComponent],
  template: `
    <app-assist [journeyReview]="true">
      <div journey-tools class="tools">
        <p>Use a private browser tool anytime</p>
        <a href="https://ifyoumind.com/think/" target="_blank" rel="noopener noreferrer">Think through a decision</a>
        <a href="https://ifyoumind.com/discover/" target="_blank" rel="noopener noreferrer">Check a bill</a>
      </div>
      <details journey-example>
        <summary>See a recorded conversation</summary>
        <p>From the December 15 founder evaluation. These are actual responses to a sample question. No web sources were checked.</p>
        <p class="example-question">What is the best coworking company?</p>
        <p>There isn’t one best coworking company for everyone. If you need lots of locations for travel, prioritize a large network; if you want a dependable everyday workspace, compare the specific nearby locations for commute, noise, meeting rooms, and contract flexibility. The local space often matters more than the brand, so I’d tour your top options before committing.</p>
        <p>What city are you looking in, and what matters most to you—price, quiet, community, or access to multiple locations?</p>
        <p class="example-question">while traveling?</p>
        <p>For frequent travel, I’d start by comparing <strong>Regus/IWG</strong> and <strong>WeWork</strong>: a broad location network can be more useful on the road than a nicer home location. But access rules, availability, and what a membership includes can vary, so check the specific cities and locations you’ll use before signing up. If your trips are occasional, booking day passes as needed may be more flexible than paying for a membership.</p>
        <p>Which cities or countries do you travel to most?</p>
        <details>
          <summary>Evidence and limits</summary>
          <p>This is general guidance from the model. The example contains no independently checked quotes, prices, locations or member terms. In a research answer, checked excerpts and links would appear here.</p>
        </details>
      </details>
    </app-assist>
  `,
  styles: [`
    :host { display: block; }
    .tools { margin-top: 36px; border-top: 1px solid var(--iy-line); padding-top: 16px; font-size: 16px; }
    .tools p { margin: 0; color: var(--iy-muted); }
    .tools a { display: inline-flex; align-items: center; min-height: 44px; margin-inline-end: 20px; }
    a, summary { color: var(--iy-periwinkle); }
    details { border-top: 1px solid var(--iy-line); padding-top: 12px; }
    summary { cursor: pointer; min-height: 44px; }
    .example-question { background: var(--iy-panel); border-radius: 12px; padding: 8px 12px; width: fit-content; margin-inline-start: auto; }
  `],
})
class ConsumerJourneyComponent {}

async function openReview() {
  const root = document.querySelector('app-consumer-journey')!;
  const key = 'ifyoumind-consumer-journey-access';
  const fromLauncher = /^#[a-f0-9]{64}$/.test(location.hash) ? location.hash.slice(1) : '';
  if (fromLauncher) history.replaceState(null, '', location.pathname);
  try {
    const capability = fromLauncher || sessionStorage.getItem(key);
    if (location.hostname === '127.0.0.1' && capability) {
      const response = await fetch('/session', {
        method: 'POST', headers: { Authorization: 'Bearer ' + capability }, redirect: 'error',
      });
      if (response.ok) {
        sessionStorage.setItem(key, capability);
        await bootstrapApplication(ConsumerJourneyComponent, {
          providers: [{ provide: AssistService, useValue: { researchEnabled: false } }],
        });
        return;
      }
    }
  } catch {
    // A missing, expired or inaccessible local session leaves the review closed.
  }
  root.textContent = 'Open the private founder review launcher on this Mac.';
}

void openReview();
