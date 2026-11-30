// Local preview of the founder-only decision assistant: creates (or recreates) one verified account in the Auth
// emulator that is on the local allowlist (functions/.env.demo-ifyoumind). Emulator only; prints the sign-in details.
// Usage, with `npm run emulators` running: npm run assist:preview-account
import { createFixture, cleanupFixtureByEmail, FIXTURE_PASSWORD } from '../e2e/support/fixtures.mjs';

const email = 't90-assist-founder.preview@qa.ifyoumind.test';
await cleanupFixtureByEmail(email).catch(() => {});
await createFixture('T90-assist-founder', { runId: 'preview' });
console.log(`Local preview account ready.\n  Email:    ${email}\n  Password: ${FIXTURE_PASSWORD}\nOpen http://localhost:4200/assist and sign in.`);
