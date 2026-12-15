import { bootstrapApplication } from '@angular/platform-browser';
import { AssistComponent } from '../../src/app/assist/assist.component';
import { AssistService } from '../../src/app/assist/assist.service';
import { ScriptedReviewService } from './scripted-review';

// This independent entry is never imported by the production app; it has no Firebase providers.
if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
  void bootstrapApplication(AssistComponent, { providers: [{ provide: AssistService, useClass: ScriptedReviewService }] });
} else {
  document.body.textContent = 'This scripted review is available on localhost only.';
}
