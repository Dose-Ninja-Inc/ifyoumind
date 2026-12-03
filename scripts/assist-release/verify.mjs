// Founder-only decision assistant: READ-ONLY production verification, before and after the release.
// Uses the Firebase CLI login (`firebase login`). Makes only read requests (GET, and the read-only getIamPolicy
// POSTs). Never prints tokens, secret values, uids or emails; prints PASS/FAIL lines and exits non-zero on any FAIL.
//   node scripts/assist-release/verify.mjs before
//   node scripts/assist-release/verify.mjs after  --hosting-version <expected live version id> [--timeout 20] [--others-sha <sha256>]
// --timeout: the assistDecision timeout to expect (60 for the companion; 20 for the release before it).
// --founder-allowance: also require the founder testing allowance to name the one enrolled person (value not printed).
// --others-sha: the fingerprint of every OTHER function's name and update time, printed by an earlier run.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const auth = require('firebase-tools/lib/auth.js');
const scopes = require('firebase-tools/lib/scopes.js');

const P = 'ifyoumind-473fe', SA = `ifyoumind-ai-runtime@${P}.iam.gserviceaccount.com`, MEMBER = `serviceAccount:${SA}`;
const DB = 'ai-assistant', CONDITION = `resource.name == "projects/${P}/databases/${DB}"`;
const BASELINE_HOSTING = '313280cfec280f6b', BASELINE_FUNCTIONS = 35;
const mode = process.argv[2];
const option = name => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null;
const expectHosting = option('--hosting-version'), expectTimeout = Number(option('--timeout') ?? 60), expectOthers = option('--others-sha');
if (!['before', 'after'].includes(mode)) { console.error('usage: verify.mjs before|after [--hosting-version <id>]'); process.exit(2); }

const acct = auth.getGlobalDefaultAccount();
if (!acct) { console.error('Run `firebase login` first.'); process.exit(2); }
const tok = await auth.getAccessToken(acct.tokens.refresh_token, [scopes.CLOUD_PLATFORM, scopes.FIREBASE_PLATFORM]);
const H = { Authorization: `Bearer ${tok.access_token || tok}`, 'x-goog-user-project': P, 'content-type': 'application/json' };
const get = async url => { const r = await fetch(url, { headers: H }); return { status: r.status, body: await r.json().catch(() => ({})) }; };
// Project and service-account policies are read with POST; Secret Manager policies with GET. All are read-only.
const policy = async url => {
  const r = url.includes('secretmanager.googleapis.com') ? await fetch(url + '?options.requestedPolicyVersion=3', { headers: H })
    : await fetch(url, { method: 'POST', headers: H, body: JSON.stringify({ options: { requestedPolicyVersion: 3 } }) });
  if (!r.ok) throw new Error(`policy read failed: ${r.status} ${url.replace(/^https:\/\/[^/]+\//, '')}`);
  return r.json();
};
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };

// ---- state common to both phases ----
const functions = (await get(`https://cloudfunctions.googleapis.com/v2/projects/${P}/locations/-/functions?pageSize=200`)).body.functions ?? [];
const names = functions.map(f => f.name.split('/').pop());
const assist = functions.find(f => f.name.endsWith('/assistDecision'));
const others = names.filter(n => n !== 'assistDecision');
check(others.length === BASELINE_FUNCTIONS && !names.includes('evaluateDecisionAssistantRun') && !names.includes('assistPreviewExamples'),
  `existing functions unchanged in count (${others.length}/${BASELINE_FUNCTIONS}); no evaluation or preview function`);
const othersSha = createHash('sha256').update(functions.filter(f => f !== assist).map(f => `${f.name.split('/').pop()} ${f.updateTime}`).sort().join('\n')).digest('hex');
check(!expectOthers || othersSha === expectOthers, `other functions fingerprint ${othersSha}${expectOthers ? ' (expected unchanged)' : ''}`);
const live = (await get(`https://firebasehosting.googleapis.com/v1beta1/sites/${P}/channels/live/releases?pageSize=1`)).body.releases?.[0];
const liveVersion = live?.version?.name?.split('/').pop();
check(liveVersion === (mode === 'before' ? BASELINE_HOSTING : expectHosting ?? liveVersion), `live Hosting version ${liveVersion}`);
const secrets = (await get(`https://secretmanager.googleapis.com/v1/projects/${P}/secrets?pageSize=100`)).body.secrets ?? [];
const onSecrets = [];
for (const s of secrets) { const pol = await policy(`https://secretmanager.googleapis.com/v1/${s.name}:getIamPolicy`); for (const b of pol.bindings ?? []) if (b.members?.includes(MEMBER)) onSecrets.push(`${s.name.split('/').pop()}:${b.role}`); }
const project = await policy(`https://cloudresourcemanager.googleapis.com/v1/projects/${P}:getIamPolicy`);
const onProject = (project.bindings ?? []).filter(b => b.members?.includes(MEMBER)).map(b => ({ role: b.role, condition: b.condition?.expression ?? null }));
const saStatus = (await get(`https://iam.googleapis.com/v1/projects/${P}/serviceAccounts/${SA}`)).status;
const dbStatus = (await get(`https://firestore.googleapis.com/v1/projects/${P}/databases/${DB}`)).status;
const openai = await policy(`https://secretmanager.googleapis.com/v1/projects/${P}/secrets/OPENAI_API_KEY:getIamPolicy`);
const accessors = (openai.bindings ?? []).filter(b => b.role === 'roles/secretmanager.secretAccessor').flatMap(b => b.members).map(m => m.split('@')[0]).sort();

if (mode === 'before') {
  check(!assist, 'assistDecision is NOT deployed');
  check(saStatus === 404, 'runtime service account does not exist yet');
  check(dbStatus === 404, `database ${DB} does not exist yet`);
  check(onProject.length === 0 && onSecrets.length === 0, 'no IAM bindings for the runtime account');
  check(JSON.stringify(accessors) === JSON.stringify(['serviceAccount:528549191581-compute']), 'OPENAI_API_KEY accessors: the compute account only');
} else {
  // Identity: exists, and its ONLY grants are the conditional Firestore role and the one secret.
  check(saStatus === 200, 'runtime service account exists');
  check(onProject.length === 1 && onProject[0].role === 'roles/datastore.user' && onProject[0].condition === CONDITION,
    `project grants for the runtime account: exactly roles/datastore.user with condition ${CONDITION}`);
  check(JSON.stringify(onSecrets) === JSON.stringify(['OPENAI_API_KEY:roles/secretmanager.secretAccessor']), `secret grants for the runtime account: OPENAI_API_KEY accessor only (${secrets.length} secrets checked)`);
  check(JSON.stringify(accessors) === JSON.stringify(['serviceAccount:528549191581-compute', 'serviceAccount:ifyoumind-ai-runtime'].sort()), 'OPENAI_API_KEY accessors: compute (existing) + runtime');
  const saPolicy = await policy(`https://iam.googleapis.com/v1/projects/${P}/serviceAccounts/${SA}:getIamPolicy`);
  check(!(saPolicy.bindings ?? []).some(b => /serviceAccountTokenCreator|serviceAccountKeyAdmin/.test(b.role)), 'nobody can mint tokens or keys for the runtime account (no temporary grants left)');
  const keys = (await get(`https://iam.googleapis.com/v1/projects/${P}/serviceAccounts/${SA}/keys?keyTypes=USER_MANAGED`)).body.keys ?? [];
  check(keys.length === 0, 'no user-managed keys on the runtime account');
  // Database: exists, deny-all rules for clients.
  check(dbStatus === 200, `database ${DB} exists`);
  const rel = (await get(`https://firebaserules.googleapis.com/v1/projects/${P}/releases/cloud.firestore/${DB}`)).body;
  const rs = rel.rulesetName ? (await get(`https://firebaserules.googleapis.com/v1/${rel.rulesetName}`)).body : {};
  const src = rs.source?.files?.[0]?.content ?? '';
  check(/allow read, write: if false;/.test(src) && !/allow[^;]*if true/.test(src), `${DB} rules deny every client`);
  // Function: identity, secret, limits, configuration names (values not printed).
  check(!!assist, 'assistDecision is deployed');
  const sc = assist?.serviceConfig ?? {};
  check(sc.serviceAccountEmail === SA, 'assistDecision runs as the runtime account');
  check(JSON.stringify((sc.secretEnvironmentVariables ?? []).map(s => s.key)) === JSON.stringify(['OPENAI_API_KEY']), 'assistDecision binds only OPENAI_API_KEY');
  check(sc.maxInstanceCount === 1 && sc.timeoutSeconds === expectTimeout, `one instance, ${expectTimeout} s timeout`);
  console.log(`INFO  assistDecision revision ${sc.revision}`);
  const env = sc.environmentVariables ?? {};
  check(env.ENABLE_DECISION_ASSISTANT === 'true' && env.ASSIST_QUOTA_DATABASE === DB && env.ASSIST_AI_RUNTIME_SERVICE_ACCOUNT === SA, 'release environment complete');
  const enrolled = (env.DECISION_ASSISTANT_ENROLLMENT || '').split(',').filter(Boolean);
  check(enrolled.length === 1, `exactly one enrolled person (founder); ${enrolled.length} listed`);
  if (process.argv.includes('--founder-allowance')) check(!!env.DECISION_ASSISTANT_FOUNDER && env.DECISION_ASSISTANT_FOUNDER === enrolled[0], 'founder testing allowance names exactly the enrolled founder');
  else check(!env.DECISION_ASSISTANT_FOUNDER, 'no founder testing allowance configured');
  // An unauthenticated call is refused by the function.
  const r = await fetch(sc.uri, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ data: {} }) });
  const b = await r.json().catch(() => ({}));
  check(r.status === 401 && b.error?.status === 'UNAUTHENTICATED', `unauthenticated call refused (${r.status} ${b.error?.status ?? ''})`);
}
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
