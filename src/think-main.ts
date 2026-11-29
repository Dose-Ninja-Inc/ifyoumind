import { bootstrapApplication } from '@angular/platform-browser';
import { ThinkComponent } from './app/think/think.component';
// Release 0 preview: an isolated, browser-only app. No Firebase, auth, analytics, storage or network providers.
bootstrapApplication(ThinkComponent).catch(error => {
  console.error('Think bootstrap failed', error instanceof Error ? error.name : 'UnknownError');
  document.body.innerHTML = '<main><h1>This page could not open.</h1><p>Nothing was saved or sent. Reload to try again.</p><p><a href="/">Back to ifYouMind</a></p></main>';
});
