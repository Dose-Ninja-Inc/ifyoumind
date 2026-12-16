import { Component, inject, InjectionToken } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AssistComponent } from '../../src/app/assist/assist.component';
import { AssistService, ASSIST_CONSENT, type AssistResult, type Inputs, type Turn } from '../../src/app/assist/assist.service';

const AUTHENTICATE = new InjectionToken<() => Promise<boolean>>('Founder journey authentication');

@Component({
  selector: 'app-consumer-journey',
  imports: [AssistComponent],
  template: `
    <app-assist [authenticateJourney]="authenticate">
      <div journey-tools class="tools">
        <p>Use a private browser tool anytime</p>
        <a href="https://ifyoumind.com/think/" target="_blank" rel="noopener noreferrer">Think through a decision</a>
        <a href="https://ifyoumind.com/discover/" target="_blank" rel="noopener noreferrer">Check a bill</a>
      </div>
    </app-assist>
  `,
  styles: [`
    :host { display: block; }
    .tools { margin-top: 36px; border-top: 1px solid var(--iy-line); padding-top: 16px; font-size: 16px; }
    .tools p { margin: 0; color: var(--iy-muted); }
    .tools a { display: inline-flex; align-items: center; min-height: 44px; margin-inline-end: 20px; }
    .tools a { color: var(--iy-periwinkle); }
  `],
})
class ConsumerJourneyComponent { readonly authenticate = inject(AUTHENTICATE); }

async function openReview() {
  const root = document.querySelector('app-consumer-journey')!;
  const key = 'ifyoumind-consumer-journey-access';
  const fromLauncher = /^#[a-f0-9]{64}$/.test(location.hash) ? location.hash.slice(1) : '';
  if (fromLauncher) history.replaceState(null, '', location.pathname);
  try {
    const capability = fromLauncher || sessionStorage.getItem(key);
    if (location.hostname === '127.0.0.1' && capability) {
      const headers = { Authorization: 'Bearer ' + capability };
      const authenticate = async () => (await fetch('/session', {
        method: 'POST', headers, redirect: 'error', cache: 'no-store',
      })).ok;
      const send = async (inputs: Inputs, earlier?: Turn[]): Promise<AssistResult> => {
        const response = await fetch('/api/answer', {
          method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...inputs, consent: ASSIST_CONSENT, actionId: crypto.randomUUID(),
            ...(earlier ? { history: earlier } : {}) }),
          redirect: 'error', cache: 'no-store',
        });
        if (response.status === 403) return { state: 'disabled' };
        if (!response.ok) throw new Error('local_companion_unavailable');
        return response.json();
      };
      if (await authenticate()) {
        sessionStorage.setItem(key, capability);
        await bootstrapApplication(ConsumerJourneyComponent, { providers: [
          { provide: AUTHENTICATE, useValue: authenticate },
          { provide: AssistService, useValue: { researchEnabled: false, start: send, followUp: send } },
        ] });
        return;
      }
    }
  } catch {
    // A missing, expired or inaccessible local session leaves the review closed.
  }
  root.textContent = 'Open the private founder review launcher on this Mac.';
}

void openReview();
