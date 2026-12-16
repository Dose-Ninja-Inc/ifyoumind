import { bootstrapApplication } from '@angular/platform-browser';
import { AssistComponent } from '../../src/app/assist/assist.component';
import { PUBLIC_SUBJECTS, approvedSourceUrl } from '../../src/app/assist/research-contract';
import { AssistService, ASSIST_CONSENT } from '../../src/app/assist/assist.service';
import type { AssistResult, Inputs, Turn, ResearchReply } from '../../src/app/assist/assist.service';

const key = 'ifyoumind-founder-preview';
const access = /^#[a-f0-9]{64}$/.test(location.hash) ? location.hash.slice(1) : '';
if (access) {
  sessionStorage.setItem(key, access);
  history.replaceState(null, '', location.pathname);
}
const capability = sessionStorage.getItem(key);
const send = async (inputs: Inputs, earlier?: Turn[]): Promise<AssistResult> => {
  const response = await fetch('/api/answer', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + capability },
    body: JSON.stringify({ ...inputs, ...(earlier ? { history: earlier } : {}),
      consent: ASSIST_CONSENT, actionId: crypto.randomUUID() }),
    redirect: 'error', cache: 'no-store',
  });
  if (!response.ok) return { state: 'unavailable' };
  return response.json();
};
const research = async (inputs: Inputs, earlier: Turn[], actionId: string, decisionId: string,
  permission?: { consent: string; confirmedQueries: string[] }): Promise<ResearchReply> => {
  const response = await fetch('/api/research', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + capability },
    body: JSON.stringify({ ...inputs, history: earlier, consent: ASSIST_CONSENT, actionId, decisionId,
      ...(permission ? { research: permission } : {}) }),
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(65_000),
  });
  if (!response.ok) throw new Error('Research preview unavailable');
  const result: ResearchReply = await response.json();
  result.citations = (result.citations ?? []).filter(citation => {
    const subject = PUBLIC_SUBJECTS.find(item => item.id === citation.subjectId);
    return subject && approvedSourceUrl(citation.url, subject.domains);
  });
  return result;
};
if (location.hostname === '127.0.0.1' && capability) {
  void bootstrapApplication(AssistComponent, { providers: [{ provide: AssistService, useValue: {
    researchEnabled: true, researchFirst: true, research, examples: async () => [], start: send, followUp: send,
  } }] });
} else {
  document.querySelector('app-assist')!.textContent = 'Open the private founder preview launcher on this Mac.';
}
