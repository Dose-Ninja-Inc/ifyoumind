// Founder-only prototype: corrections, access gating, the local-preview boundary, and that nothing is deployable.
// Provider replies are SIMULATED.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require('../lib/assist/decision-assistant');
const R = require('../lib/assist/assist-request');
const { EVAL_SUITE } = require('../lib/assist/eval-suite');
const GOLD = require('./fixtures/assist-gold.cjs');
const clone = x => JSON.parse(JSON.stringify(x));
const byId = id => EVAL_SUITE.find(c => c.id === id);
const valid = id => A.validateFrame(clone(GOLD[id]), byId(id).inputs);

test('corrections change only how the decision is read, and are refused when they do not fit', () => {
  // b1: cancel read as keep -> the person corrects it.
  let { validated, refused } = A.applyCorrections(valid('b1-cancel'), [{ field: 'intent', value: 'keep' }]);
  assert.deepEqual(refused, []); assert.equal(validated.frame.intent, 'keep');
  assert.equal(A.analyze(validated).conclusion[0], 'Giving up meal delivery subscription would save about $720 a year.');
  // d01: a two-option comparison -> "I already have the coffee machine", then "keep both" (add).
  ({ validated, refused } = A.applyCorrections(valid('d12-laptop-dying'), [{ field: 'current', option: 'refurb' }, { field: 'kind', value: 'add_or_switch' }, { field: 'intent', value: 'replace' }]));
  assert.deepEqual(refused, []); assert.equal(validated.frame.kind, 'add_or_switch'); assert.equal(validated.frame.current, 'refurb'); assert.equal(validated.frame.current_basis, 'owns');
  assert.ok(validated.issues.some(i => i.code === 'your_correction:current'));
  // "I have neither" on an add-or-switch reading turns it back into a comparison.
  ({ validated } = A.applyCorrections(valid('b7-add-pack'), [{ field: 'current', option: null }]));
  assert.equal(validated.frame.kind, 'compare'); assert.equal(validated.frame.current, null);
  // Refusals: an unknown option, a single-option decision without what they have, intents that don't fit, claims.
  assert.deepEqual(A.applyCorrections(valid('b7-add-pack'), [{ field: 'current', option: 'nope' }]).refused, ['current:unknown_option']);
  assert.deepEqual(A.applyCorrections(valid('b1-cancel'), [{ field: 'current', option: null }]).refused, ['current:needed_for_this_decision']);
  assert.deepEqual(A.applyCorrections(valid('b2-keep'), [{ field: 'intent', value: 'add' }]).refused, ['intent:does_not_fit']);
  assert.deepEqual(A.applyCorrections(valid('c1-claim'), [{ field: 'intent', value: 'add' }]).refused, ['intent:not_a_comparison']);
  assert.deepEqual(A.applyCorrections(valid('d12-laptop-dying'), [{ field: 'kind', value: 'add_or_switch' }]).refused, ['kind:needs_current_option']);
  // A correction can never add an option, a price or a fact.
  const before = valid('d12-laptop-dying'), after = A.applyCorrections(before, [{ field: 'current', option: 'new' }]).validated.frame;
  for (const k of ['options', 'evidence', 'personal_facts', 'usage', 'criteria', 'preferences']) assert.deepEqual(after[k], before.frame[k], k);
  // Shape checks used by the request handler.
  for (const bad of [{ field: 'intent', value: 'buy' }, { field: 'current', option: 'Bad Id' }, { field: 'kind', value: 'change' }, { field: 'evidence', value: 1 }, { field: 'intent', value: 'add', extra: 1 }])
    assert.equal(A.validCorrection(bad), false, JSON.stringify(bad));
});

test('the request handler: corrections only on an existing reading, never a model call, always re-checked against the person\'s words', async () => {
  let generated = 0;
  const c = byId('d12-laptop-dying');
  const deps = { enabled: () => true, readKey: () => 'k', reserve: async () => true, generate: async () => { generated++; return { view: R.NEED_MORE, usage: {} }; } };
  const auth = { uid: 'u1', token: { email_verified: true } }, data = { consent: A.ASSIST_CONSENT, ...c.inputs };
  assert.equal((await R.assistDecisionRequest({ auth, data }, deps)).state, 'ok'); assert.equal(generated, 1);
  // The frame follow-up path (kept for the supporting comparison) starts from a validated reading.
  const first = { frame: A.validateFrame(clone(GOLD[c.id]), c.inputs).frame };
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, corrections: [{ field: 'current', option: 'new' }] } }, deps), /existing reading/);
  const next = await R.assistDecisionRequest({ auth, data: { ...data, frame: first.frame, corrections: [{ field: 'current', option: 'new' }] } }, deps);
  assert.equal(generated, 1, 'no model call for a correction');
  assert.equal(next.corrected.current, 'new'); assert.deepEqual(next.refusedCorrections, []);
  assert.deepEqual(next.frame, first.frame, 'the original grounded reading is returned unchanged; corrections are re-applied each time');
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, frame: first.frame, corrections: Array(7).fill({ field: 'current', option: 'new' }) } }, deps), /Invalid correction/);
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, frame: first.frame, corrections: [{ field: 'evidence' }] } }, deps), /Invalid correction/);
  // A frame edited by the browser to add an invented price is refused by re-validation.
  const tampered = clone(first.frame); tampered.evidence.push({ option: 'new', criterion: 'cost', status: 'value', value: 1, unit: 'USD', per: 'once', quote: 'free', source: 'question' });
  const t = await R.assistDecisionRequest({ auth, data: { ...data, frame: tampered } }, deps);
  assert.equal(t.frame.evidence.length, first.frame.evidence.length, 'the ungrounded price was dropped');
});

test('access: production needs the uid allowlist in the real project; the local preview needs the emulator, a demo project, the flag and a listed verified email', () => {
  const { localPreview, localPreviewEnabled } = require('../lib/assist/assist-callable');
  const SA = 'ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com';
  const prod = { GCLOUD_PROJECT: 'ifyoumind-473fe', ENABLE_DECISION_ASSISTANT: 'true', DECISION_ASSISTANT_ENROLLMENT: 'founderUid', ASSIST_QUOTA_DATABASE: 'ai-assistant', ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: SA };
  assert.equal(R.assistEnabled(prod, 'founderUid'), true);
  // Fail closed unless the least-privilege configuration is complete: the dedicated quota database and runtime account.
  assert.equal(R.assistEnabled({ ...prod, ASSIST_QUOTA_DATABASE: undefined }, 'founderUid'), false);
  assert.equal(R.assistEnabled({ ...prod, ASSIST_QUOTA_DATABASE: '(default)' }, 'founderUid'), false);
  assert.equal(R.assistEnabled({ ...prod, ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: undefined }, 'founderUid'), false);
  assert.equal(R.assistEnabled({ ...prod, ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: '528549191581-compute@developer.gserviceaccount.com' }, 'founderUid'), false);
  assert.equal(R.assistEnabled({ ...prod, DECISION_ASSISTANT_ENROLLMENT: 'a,b,c,d,e,f,g,h,i,j,k' }, 'a'), false, 'at most 10 people');
  assert.equal(R.assistEnabled(prod, 'someoneElse'), false);
  assert.equal(R.assistEnabled({ ...prod, DECISION_ASSISTANT_ENROLLMENT: '' }, 'founderUid'), false, 'no public mode');
  assert.equal(R.assistEnabled({ ...prod, FUNCTIONS_EMULATOR: 'true' }, 'founderUid'), false, 'the real path is off in the emulator');
  const local = { FUNCTIONS_EMULATOR: 'true', GCLOUD_PROJECT: 'demo-ifyoumind', DECISION_ASSISTANT_LOCAL_PREVIEW: 'true', DECISION_ASSISTANT_LOCAL_EMAILS: 'founder@qa.ifyoumind.test' };
  assert.equal(localPreview(local), true);
  assert.equal(localPreviewEnabled(local, 'Founder@qa.ifyoumind.test', true), true);
  assert.equal(localPreviewEnabled(local, 'founder@qa.ifyoumind.test', false), false, 'verified email required');
  assert.equal(localPreviewEnabled(local, 'other@qa.ifyoumind.test', true), false);
  for (const env of [{ ...local, FUNCTIONS_EMULATOR: undefined }, { ...local, GCLOUD_PROJECT: 'ifyoumind-473fe' }, { ...local, DECISION_ASSISTANT_LOCAL_PREVIEW: 'false' }])
    assert.equal(localPreview(env), false, JSON.stringify(env));
});

test('deployment discovery: nothing without the release environment; with it, only assistDecision; the emulator also gets the preview examples', async () => {
  const loader = require(path.join(__dirname, '../node_modules/firebase-functions/lib/runtime/loader.js'));
  const fresh = () => { for (const k of Object.keys(require.cache)) if (k.includes(`${path.sep}functions${path.sep}lib${path.sep}`)) delete require.cache[k]; };
  const before = process.env.FUNCTIONS_EMULATOR;
  try {
    delete process.env.FUNCTIONS_EMULATOR; fresh();
    const deploy = Object.keys((await loader.loadStack(path.join(__dirname, '..'))).endpoints);
    assert.deepEqual(deploy.filter(id => /assist|evaluateDecision/i.test(id)), []);
    // Partial release environments never export it (fail closed).
    const release = { ENABLE_DECISION_ASSISTANT: 'true', ASSIST_QUOTA_DATABASE: 'ai-assistant', ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: 'ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com' };
    for (const drop of Object.keys(release)) {
      Object.assign(process.env, release); delete process.env[drop]; fresh();
      const ids = Object.keys((await loader.loadStack(path.join(__dirname, '..'))).endpoints);
      assert.deepEqual(ids.filter(id => /assist/i.test(id)), [], 'without ' + drop);
    }
    Object.assign(process.env, release); fresh();
    const rel = (await loader.loadStack(path.join(__dirname, '..'))).endpoints;
    assert.deepEqual(Object.keys(rel).filter(id => /assist|evaluateDecision/i.test(id)), ['assistDecision']);
    assert.equal(rel.assistDecision.serviceAccountEmail, release.ASSIST_AI_RUNTIME_SERVICE_ACCOUNT);
    assert.deepEqual(rel.assistDecision.secretEnvironmentVariables.map(s => s.key), ['OPENAI_API_KEY']);
    assert.equal(rel.assistDecision.maxInstances, 1);
    for (const k of Object.keys(release)) delete process.env[k];
    process.env.FUNCTIONS_EMULATOR = 'true'; fresh();
    const emu = (await loader.loadStack(path.join(__dirname, '..'))).endpoints;
    assert.ok(emu.assistDecision?.callableTrigger); assert.ok(emu.assistPreviewExamples?.callableTrigger);
    assert.equal(emu.assistDecision.maxInstances, 1); assert.equal(emu.assistDecision.concurrency, 1); assert.equal(emu.assistDecision.timeoutSeconds, 60);
  } finally {
    for (const k of ['ENABLE_DECISION_ASSISTANT', 'ASSIST_QUOTA_DATABASE', 'ASSIST_AI_RUNTIME_SERVICE_ACCOUNT']) delete process.env[k];
    if (before === undefined) delete process.env.FUNCTIONS_EMULATOR; else process.env.FUNCTIONS_EMULATOR = before; fresh();
  }
});

test('when authorized for deployment: only the OpenAI secret, one instance, and the dedicated runtime account when configured', () => {
  const file = require.resolve('../lib/assist/assist-callable');
  const load = env => { delete require.cache[file]; const saved = { ...process.env }; Object.assign(process.env, env); for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k];
    try { return require(file).ASSIST_CALLABLE_OPTIONS; } finally { process.env = saved; delete require.cache[file]; } };
  const o = load({ FUNCTIONS_EMULATOR: undefined, ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: 'ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com' });
  assert.deepEqual(o.secrets.map(s => s.name), ['OPENAI_API_KEY']);
  assert.equal(o.serviceAccount, 'ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com');
  assert.equal(o.maxInstances, 1); assert.equal(o.timeoutSeconds, 60);
  assert.equal('serviceAccount' in load({ FUNCTIONS_EMULATOR: undefined, ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: undefined }), false);
  assert.deepEqual(load({ FUNCTIONS_EMULATOR: 'true' }).secrets, [], 'the emulator never binds the key');
});

test('the simulated provider: hand-written example answers pass the same integrity checks; anything else gets an honest simulated reply', async () => {
  const { simulatedAnswer, previewExamples } = require('../lib/preview/simulated-provider');
  const ex = previewExamples();
  assert.equal(ex.length, 4);
  for (const e of ex) { const r = await simulatedAnswer(e); assert.ok(r && r.view && r.view.answer.length, e.id); assert.equal(r.view.removed, 0, e.id); }
  const other = await simulatedAnswer({ question: 'Should I learn the cello or the violin?', context: '', pasted: '' });
  assert.match(other.view.answer[0], /only answer the example questions/);
});

test('founder smoke test: comparing what you own with an alternative asks the alternative\'s price first and never re-asks a price you gave', () => {
  const inputs = { question: 'What is the difference in my founderscard elite and select memberships', context: 'I have lifetime elite pricing for $595.', pasted: '' };
  const frame = { kind: 'compare', unsupported_reason: null, intent: null, current: 'elite', current_quote: 'my founderscard elite', current_basis: 'owns', claim_quote: null,
    options: [{ id: 'elite', name: 'founderscard elite', quote: 'my founderscard elite', source: 'question' }, { id: 'select', name: 'select memberships', quote: 'select memberships', source: 'question' }],
    personal_facts: [{ text: 'Has lifetime elite pricing for $595', quote: 'lifetime elite pricing for $595', source: 'context' }], preferences: [], criteria: [], usage: [], evidence: [] };
  const v = A.validateFrame(clone(frame), inputs);
  assert.ok(v.frame.criteria.some(c => c.kind === 'cost'), 'cost is central when you own one of the options');
  // 1. The alternative's price first, inviting its benefits too (it was a "what is the difference" question).
  let a = A.analyze(v);
  assert.equal(a.clarification.kind, 'price'); assert.equal(a.clarification.option, 'select');
  assert.equal(a.clarification.question, 'Do you know what select memberships would cost you?');
  assert.match(a.clarification.why, /You already have founderscard elite.*paste it/);
  // 2. Then the stated $595 is not asked for again: only how often it is charged.
  a = A.analyze(v, [{ kind: 'price', option: 'select', criterion: 'cost', value: 1500, per: 'year' }]);
  assert.equal(a.clarification.option, 'elite'); assert.equal(a.clarification.known, 595);
  assert.equal(a.clarification.question, 'You mentioned $595 for founderscard elite. Is that a year, a month, or one-off?');
  // 3. With both, the comparison is made.
  a = A.analyze(v, [{ kind: 'price', option: 'select', criterion: 'cost', value: 1500, per: 'year' }, { kind: 'price', option: 'elite', criterion: 'cost', value: 595, per: 'year' }]);
  assert.equal(a.conclusion[0], 'On cost, founderscard elite is about $905 a year cheaper than select memberships.');
  assert.equal(a.clarification, null);
  // A price stated WITH a period is used directly, sourced to the person's words.
  const v2 = A.validateFrame({ ...clone(frame), personal_facts: [{ text: 'Pays $595 a year for elite', quote: 'elite costs me $595 a year', source: 'context' }] },
    { ...inputs, context: 'My elite costs me $595 a year.' });
  const e = v2.frame.evidence.find(x => x.option === 'elite');
  assert.deepEqual([e.value, e.per, e.quote, e.source], [595, 'year', 'elite costs me $595 a year', 'context']);
  a = A.analyze(v2, [{ kind: 'price', option: 'select', criterion: 'cost', value: 1500, per: 'year' }]);
  assert.equal(a.conclusion[0], 'On cost, founderscard elite is about $905 a year cheaper than select memberships.');
  // The re-validated frame keeps the same reading on a follow-up (deterministic, grounded).
  assert.deepEqual(A.validateFrame(clone(v2.frame), { ...inputs, context: 'My elite costs me $595 a year.' }).frame.evidence, v2.frame.evidence);
});

test('a stated price is never attached to the wrong option or guessed', () => {
  const inputs = { question: 'What is the difference in my founderscard elite and select memberships', context: '', pasted: '' };
  const base = { kind: 'compare', unsupported_reason: null, intent: null, current: 'elite', current_quote: 'my founderscard elite', current_basis: 'owns', claim_quote: null,
    options: [{ id: 'elite', name: 'founderscard elite', quote: 'my founderscard elite', source: 'question' }, { id: 'select', name: 'select memberships', quote: 'select memberships', source: 'question' }],
    preferences: [], criteria: [], usage: [], evidence: [] };
  const run = (context, quote) => A.validateFrame({ ...clone(base), personal_facts: [{ text: 'fact', quote, source: 'context' }] }, { ...inputs, context });
  // Names the other option: not attached to what they own.
  let v = run('Select memberships are $1,500 a year.', 'Select memberships are $1,500 a year');
  assert.equal(v.frame.evidence.length, 0); assert.equal(v.hints, undefined);
  // Two amounts: ambiguous, not used.
  v = run('Elite was $495, now $595 a year.', 'Elite was $495, now $595 a year');
  assert.equal(v.frame.evidence.length, 0); assert.equal(v.hints, undefined);
  // Names both options: ambiguous, not used.
  v = run('Elite and select are $595 a year.', 'Elite and select are $595 a year');
  assert.equal(v.frame.evidence.length, 0); assert.equal(v.hints, undefined);
  // Names only the owned option (even by one distinctive word): used.
  v = run('My founderscard costs $595 a year.', 'founderscard costs $595 a year');
  assert.equal(v.frame.evidence.length, 1);
  // Not owned (only "does now"), or not a comparison with an owned option: unchanged behaviour.
  v = A.validateFrame({ ...clone(base), current: null, current_quote: null, current_basis: null, options: base.options.map(o => ({ ...o, quote: o.id === 'elite' ? 'founderscard elite' : o.quote })),
    personal_facts: [{ text: 'fact', quote: 'elite costs me $595 a year', source: 'context' }] }, { question: 'What is the difference in founderscard elite and select memberships', context: 'My elite costs me $595 a year.', pasted: '' });
  assert.equal(v.frame.criteria.length, 0, 'no owned option: no implied cost'); assert.equal(v.frame.evidence.length, 0);
});
