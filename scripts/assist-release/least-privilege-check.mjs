// Founder-only decision assistant: prove what the runtime account can and cannot do, as that account.
// Run ONLY during the authorized release, after the IAM changes, while the founder temporarily holds
// roles/iam.serviceAccountTokenCreator on the runtime account (RELEASE.md step 4); remove that grant right after.
// It never reads a secret value: secret access is checked with testIamPermissions, not by accessing versions.
//   node scripts/assist-release/least-privilege-check.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const auth = require('firebase-tools/lib/auth.js');
const scopes = require('firebase-tools/lib/scopes.js');

const P = 'ifyoumind-473fe', SA = `ifyoumind-ai-runtime@${P}.iam.gserviceaccount.com`;
const acct = auth.getGlobalDefaultAccount();
const me = await auth.getAccessToken(acct.tokens.refresh_token, [scopes.CLOUD_PLATFORM]);
const gen = await fetch(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${SA}:generateAccessToken`, {
  method: 'POST', headers: { Authorization: `Bearer ${me.access_token || me}`, 'content-type': 'application/json' },
  body: JSON.stringify({ scope: ['https://www.googleapis.com/auth/cloud-platform'], lifetime: '300s' }) });
if (!gen.ok) { console.error(`Could not act as the runtime account (${gen.status}). Is the temporary token-creator grant in place?`); process.exit(2); }
const H = { Authorization: `Bearer ${(await gen.json()).accessToken}`, 'content-type': 'application/json' };
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };
const test = async (url, permissions) => { const r = await fetch(url, { method: 'POST', headers: H, body: JSON.stringify({ permissions }) }); return r.ok ? (await r.json()).permissions ?? [] : `HTTP ${r.status}`; };

// Firestore: the quota database is usable; the (default) database, with all product and customer data, is not.
const fs = db => `https://firestore.googleapis.com/v1/projects/${P}/databases/${db}/documents`;
const quota = await fetch(`${fs('ai-assistant')}/internalDecisionAssistant?pageSize=1`, { headers: H });
check(quota.status === 200, `reads the ai-assistant database (${quota.status})`);
for (const c of ['intelligenceOrganizations', 'users', 'ideas', 'internalDecisionAssistantEval']) {
  const r = await fetch(`${fs('(default)')}/${c}?pageSize=1`, { headers: H });
  check(r.status === 403, `refused on the (default) database: ${c} (${r.status})`);
}
const write = await fetch(`${fs('(default)')}/internalLeastPrivilegeProbe?documentId=probe`, { method: 'POST', headers: H, body: JSON.stringify({ fields: {} }) });
check(write.status === 403, `cannot write to the (default) database (${write.status})`);

// Secrets: access to OPENAI_API_KEY only, checked without reading any value.
const list = await fetch(`https://secretmanager.googleapis.com/v1/projects/${P}/secrets?pageSize=100`, { headers: H });
check(list.status === 403, `cannot list secrets (${list.status})`);
// Every secret in the project (listed with the founder's own read access), each tested as the runtime account.
const all = await (await fetch(`https://secretmanager.googleapis.com/v1/projects/${P}/secrets?pageSize=100`, { headers: { Authorization: `Bearer ${me.access_token || me}` } })).json();
const secretNames = (all.secrets ?? []).map(x => x.name.split('/').pop());
check(secretNames.includes('OPENAI_API_KEY') && secretNames.length >= 2, `${secretNames.length} secrets to check`);
for (const name of secretNames) {
  const got = await test(`https://secretmanager.googleapis.com/v1/projects/${P}/secrets/${name}:testIamPermissions`, ['secretmanager.versions.access', 'secretmanager.secrets.get', 'secretmanager.versions.add']);
  const want = name === 'OPENAI_API_KEY' ? ['secretmanager.versions.access'] : [];
  check(JSON.stringify(got) === JSON.stringify(want), `secret ${name}: ${JSON.stringify(got)}`);
}

// Project: nothing beyond reading project metadata.
const sensitive = ['resourcemanager.projects.setIamPolicy', 'iam.serviceAccounts.actAs', 'iam.serviceAccounts.getAccessToken', 'iam.serviceAccountKeys.create',
  'cloudfunctions.functions.update', 'run.services.update', 'storage.objects.get', 'storage.objects.list', 'storage.buckets.list', 'firebaseauth.users.get',
  'firebasehosting.sites.update', 'secretmanager.secrets.list', 'pubsub.topics.publish', 'datastore.databases.update', 'datastore.indexes.update', 'logging.logs.delete'];
const granted = await test(`https://cloudresourcemanager.googleapis.com/v1/projects/${P}:testIamPermissions`, sensitive);
check(Array.isArray(granted) && granted.length === 0, `no sensitive project permissions (${JSON.stringify(granted)})`);
const buckets = (await (await fetch(`https://storage.googleapis.com/storage/v1/b?project=${P}`, { headers: { Authorization: `Bearer ${me.access_token || me}` } })).json()).items?.map(b => b.name) ?? [];
check(buckets.length >= 1, `${buckets.length} storage buckets to check`);
for (const bucket of buckets) {
  const r = await fetch(`https://storage.googleapis.com/storage/v1/b/${bucket}/iam/testPermissions?permissions=storage.objects.get&permissions=storage.objects.create&permissions=storage.objects.list`, { headers: H });
  const perms = r.ok ? (await r.json()).permissions ?? [] : [];
  check(perms.length === 0, `bucket ${bucket}: ${JSON.stringify(perms)} (${r.status})`);
}
console.log(failed ? `\n${failed} check(s) FAILED: roll back (RELEASE.md)` : '\nLeast privilege confirmed');
process.exit(failed ? 1 : 0);
