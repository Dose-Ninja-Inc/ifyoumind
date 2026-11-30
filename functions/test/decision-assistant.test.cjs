// Decision assistant prototype: functional and evidence-integrity tests. Model responses are SIMULATED fixtures.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../lib/assist/decision-assistant');
const R = require('../lib/assist/assist-request');
const S = require('./fixtures/assist-scenarios.cjs');

const clone = x => JSON.parse(JSON.stringify(x));
const validated = s => A.validateFrame(clone(s.frame), s.inputs);
const numbers = text => (text.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(n => Number(n.replace(/,/g, '')));

test('membership: incremental value of adding SELECT to Elite, one clarification at a time', () => {
  const v = validated(S.membership);
  assert.ok(v); assert.deepEqual(v.dropped, { facts: 0, evidence: 0, criteria: 0, preferences: 0, usage: 0 });
  let a = A.analyze(v);
  assert.equal(a.current, 'elite');
  assert.deepEqual(a.incremental.alreadyHave, ['Hotel status upgrades', 'Private dinners']);
  assert.deepEqual(a.incremental.overlap, ['Hotel status upgrades', 'Private dinners']);
  assert.deepEqual(a.incremental.onlyCandidate, ['Airport lounge passes']);
  assert.deepEqual(a.incremental.mayBeNew, ['Dedicated concierge']);   // Elite's concierge is not stated, so it is not assumed absent
  assert.equal(a.incremental.extraCostPerYear, null);
  // The one material question: SELECT's price is unknown, and it decides the answer.
  assert.equal(a.clarification.kind, 'price');
  assert.equal(a.clarification.question, 'Do you know what SELECT would cost you?');
  assert.ok(a.conclusion.includes('I can’t say whether adding SELECT is worth it until its cost is known.'));
  assert.ok(a.uncertain.includes('Facts from text you pasted haven’t been checked by ifYouMind.'));
  // The person answers; nothing restarts and no model call is needed.
  a = A.analyze(v, [S.membership.answers[0]]);
  assert.equal(a.incremental.extraCostPerYear, 1500);
  assert.equal(a.incremental.switchDifferencePerYear, 905);   // 1,500 − 595
  assert.equal(a.clarification.kind, 'would_use');
  assert.deepEqual(a.clarification.choices.map(c => c.id), ['lounge', 'concierge']);
  a = A.analyze(v, S.membership.answers);
  assert.equal(a.clarification, null);
  assert.equal(a.conclusion[0], 'You already get hotel status upgrades and private dinners with FoundersCard Elite, so they add nothing if you add SELECT.');
  assert.equal(a.conclusion[1], 'You said you’d use airport lounge passes. Adding SELECT would cost about $1,500 a year on top of FoundersCard Elite, so it’s worth it if that is worth more than $1,500 a year to you.');
  assert.equal(a.conclusion[2], 'Replacing FoundersCard Elite with SELECT instead would cost about $905 a year more.');
  // Each unknown is explained once.
  assert.deepEqual(a.uncertain.filter(u => /concierge/.test(u)), ['Whether FoundersCard Elite already includes dedicated concierge isn’t stated.']);
  // The person's own facts are kept apart from supplied evidence.
  assert.deepEqual(a.personal.map(f => f.quote), ['grandfathered rate of $595 annually', 'I mostly use the hotel benefits']);
  assert.equal(a.table.find(r => r.criterion.id === 'annual_cost').cells.elite.origin, 'yours');
  assert.equal(a.table.find(r => r.criterion.id === 'annual_cost').cells.select.origin, 'answer');
  assert.equal(a.table.find(r => r.criterion.id === 'lounge').cells.select.origin, 'supplied');
});

test('connectivity: keep both, switch, or stay, with a measurable trade-off', () => {
  const v = validated(S.connectivity); assert.ok(v);
  let a = A.analyze(v);
  assert.equal(a.incremental.extraCostPerYear, 1440);           // 120 × 12
  assert.equal(a.incremental.switchDifferencePerYear, 600);     // (120 − 70) × 12
  assert.deepEqual(a.incremental.mayBeNew, ['Keeps working during local outages']);
  assert.equal(a.clarification.kind, 'would_use');
  assert.ok(a.conclusion.includes('If you replace home internet service, download speed would go from 300 Mbps to 150 Mbps, which is worse.'));
  a = A.analyze(v, S.connectivity.answers);
  assert.equal(a.clarification, null);
  assert.equal(a.conclusion[0], 'You said you’d use keeps working during local outages. Adding satellite internet would cost about $1,440 a year on top of home internet service, so it’s worth it if that is worth more than $1,440 a year to you.');
  assert.ok(a.uncertain.includes('Whether home internet service already includes keeps working during local outages isn’t stated.'));
});

test('an unanticipated decision runs through the same general engine', () => {
  const v = validated(S.unexpected); assert.ok(v);
  assert.equal(v.frame.evidence.find(e => e.option === 'bus' && e.criterion === 'cost').value, 0);   // "free", said in words
  let a = A.analyze(v);
  assert.equal(a.clarification.question, 'Do you know what carpool would cost you?');
  assert.ok(a.conclusion.includes('On ride time, carpool comes out ahead.'));
  a = A.analyze(v, S.unexpected.answers);
  assert.ok(a.conclusion.includes('On cost, school bus is about $480 a year cheaper than carpool.'));
  assert.deepEqual(a.personal.map(f => f.text), ['Would drive one week in three']);
});

test('unsupported questions are acknowledged plainly, with nothing computed', () => {
  const v = validated(S.unsupported); assert.ok(v);
  const a = A.analyze(v);
  assert.equal(a.unsupported, A.UNSUPPORTED_COPY.needs_professional_advice);
  assert.deepEqual([a.table, a.conclusion, a.clarification], [[], [], null]);
});

test('evidence integrity: invented prices, wrong numbers and unquoted facts are dropped and disclosed', () => {
  const s = clone(S.membership);
  s.frame.evidence.push({ option: 'select', criterion: 'annual_cost', status: 'value', value: 1500, unit: 'USD', per: 'year', quote: 'SELECT costs $1,500 a year', source: 'pasted' });
  s.frame.evidence[0].value = 495;   // quote says $595
  s.frame.personal_facts.push({ text: 'Earns $250,000 a year', quote: 'I earn a lot', source: 'context' });
  const v = A.validateFrame(s.frame, s.inputs);
  assert.ok(v);
  assert.deepEqual(v.dropped, { facts: 1, evidence: 2, criteria: 0, preferences: 0, usage: 0 });
  assert.deepEqual(v.issues.map(i => i.item + ':' + i.code).sort(), ['evidence:number_not_in_quote', 'evidence:quote_not_found', 'fact:quote_not_found']);
  assert.equal(v.frame.evidence.some(e => e.criterion === 'annual_cost'), false);
  const a = A.analyze(v);
  assert.ok(a.uncertain.includes('I left out 3 items I couldn’t find in your own words.'));
  assert.ok(a.conclusion.includes('I can’t say whether adding SELECT is worth it until its cost is known.'));
});

test('evidence integrity: structure the person never gave is rejected outright', () => {
  const m = S.membership;
  const invented = clone(m.frame); invented.options[1] = { id: 'platinum', name: 'Platinum', quote: 'Platinum tier', source: 'question' };
  assert.equal(A.validateFrame(invented, m.inputs), null);                       // option not in their words
  const assumed = clone(m.frame); assumed.current_quote = 'Is SELECT worth it';
  assert.equal(A.validateFrame(assumed, m.inputs), null);                        // "already has" without their words
  const extra = clone(m.frame); extra.recommendation = 'Buy SELECT';
  assert.equal(A.validateFrame(extra, m.inputs), null);                          // no free-form fields
  const one = clone(m.frame); one.options = one.options.slice(0, 1);
  assert.equal(A.validateFrame(one, m.inputs), null);
  const badId = clone(m.frame); badId.options[0].id = 'Elite!';
  assert.equal(A.validateFrame(badId, m.inputs), null);
  const sneaky = clone(m.frame); sneaky.kind = 'unsupported';
  assert.equal(A.validateFrame(sneaky, m.inputs), null);                         // unsupported needs a listed reason
});

test('evidence integrity: every number in a conclusion comes from the person, their evidence or arithmetic on it', () => {
  for (const s of [S.membership, S.connectivity, S.unexpected]) {
    const v = validated(s);
    for (const answers of [[], s.answers]) {
      const a = A.analyze(v, answers);
      const allowed = new Set([...v.frame.evidence.map(e => e.value), ...answers.filter(x => x.kind === 'price').map(x => x.value)].filter(x => x !== null));
      for (const r of a.table) for (const c of Object.values(r.cells)) if (c.value !== undefined) { allowed.add(c.value); if (c.per === 'month') allowed.add(c.value * 12); }
      if (a.incremental) for (const k of ['extraCostPerYear', 'switchDifferencePerYear']) if (a.incremental[k] !== null) allowed.add(Math.abs(a.incremental[k]));
      const yearly = a.table.filter(r => r.criterion.kind === 'cost').map(r => Object.values(r.cells).map(c => c.per === 'month' ? c.value * 12 : c.value));
      for (const ys of yearly) for (const x of ys) for (const y of ys) if (x !== undefined && y !== undefined) allowed.add(Math.abs(x - y));
      for (const line of [...a.conclusion, ...a.uncertain]) for (const n of numbers(line)) assert.ok(allowed.has(n) || /I left out \d/.test(line), `${s.title}: ${n} in "${line}"`);
    }
  }
});

test('no subject matter is hard-coded in the assistant', () => {
  const dir = path.join(__dirname, '../src/assist');
  // eval-suite.ts is the evaluation's question DATA; every file with logic must be free of subject matter.
  const source = fs.readdirSync(dir).filter(f => f !== 'eval-suite.ts').map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').toLowerCase();
  for (const word of ['founderscard', 'select', 'elite', 'satellite', 'internet', 'cable', 'carpool', 'school', 'bus ', 'membership', 'lounge', 'concierge', 'hotel', 'medication'])
    assert.equal(source.includes(word), false, word);
});

test('the model request is bounded, unstored, schema-strict and carries only what the person typed', async () => {
  const body = JSON.parse(A.frameRequestBody(S.membership.inputs));
  assert.equal(body.store, false); assert.equal(body.max_output_tokens, A.ASSIST_LIMITS.maxOutputTokens);
  assert.deepEqual(body.reasoning, { effort: 'none' });
  assert.equal(body.text.format.strict, true); assert.equal(body.text.format.type, 'json_schema');
  assert.deepEqual(Object.keys(JSON.parse(body.input)), ['QUESTION', 'CONTEXT', 'PASTED']);
  assert.equal(body.tools, undefined);   // no browsing or tools: it cannot research
  const calls = [];
  const send = async (url, options) => { calls.push({ url, options }); return Response.json(S.envelope(S.membership.frame)); };
  const r = await A.requestFrame(S.membership.inputs, 'fixture-only', send);
  assert.equal(calls.length, 1); assert.equal(calls[0].url, 'https://api.openai.com/v1/responses'); assert.equal(calls[0].options.redirect, 'error');
  assert.equal(r.frame.kind, 'add_or_switch'); assert.equal(r.usage.estimatedMicroUsd, 440);
  // Too much text is refused before any request is sent.
  const big = { question: 'x'.repeat(500), context: 'y'.repeat(1500), pasted: 'z'.repeat(16000) };
  const none = []; assert.equal(await A.requestFrame(big, 'k', async () => { none.push(1); }), null); assert.equal(none.length, 0);
});

test('provider responses that are not a clean frame are refused, never shown', async () => {
  const m = S.membership;
  const bad = [
    S.envelope('Sure! SELECT is great value for frequent travellers.'),
    S.envelope(m.frame, { input_tokens: 900, output_tokens: 99_999 }),
    { ...S.envelope(m.frame), status: 'incomplete' },
    { ...S.envelope(m.frame), service_tier: 'priority' },
    { ...S.envelope(m.frame), output: [...S.envelope(m.frame).output, S.envelope(m.frame).output[0]] },
  ];
  for (const response of bad) assert.equal(await A.requestFrame(m.inputs, 'k', async () => Response.json(response)), null);
  assert.equal(await A.requestFrame(m.inputs, 'k', async () => new Response('fail', { status: 500 })), null);
});

test('access: verified sign-in, explicit consent, enrollment, quota; follow-ups never call the model', async () => {
  let generated = 0;
  const deps = { enabled: () => true, readKey: () => 'k', reserve: async () => true,
    generate: async () => { generated++; return { view: R.NEED_MORE, usage: {} }; } };
  const auth = { uid: 'u1', token: { email_verified: true } };
  const data = { consent: A.ASSIST_CONSENT, ...S.membership.inputs };
  await assert.rejects(R.assistDecisionRequest({ data }, deps), /Sign in/);
  await assert.rejects(R.assistDecisionRequest({ auth: { uid: 'u1', token: {} }, data }, deps), /Verify your email/);
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, consent: 'yes' } }, deps), /consent/);
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, extra: 1 } }, deps), /consent/);
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, question: 'x'.repeat(501) } }, deps), /too long/);
  assert.deepEqual(await R.assistDecisionRequest({ auth, data }, { ...deps, enabled: () => false }), { state: 'disabled' });
  assert.deepEqual(await R.assistDecisionRequest({ auth, data }, { ...deps, reserve: async () => false }), { state: 'limit' });
  assert.deepEqual(await R.assistDecisionRequest({ auth, data }, { ...deps, generate: async () => null }), { state: 'unavailable' });
  assert.equal(generated, 0);
  assert.equal((await R.assistDecisionRequest({ auth, data }, deps)).state, 'ok'); assert.equal(generated, 1);
  // The frame follow-up path (supporting comparison) never calls the model.
  const first = { frame: A.validateFrame(clone(S.membership.frame), S.membership.inputs).frame };
  const next = await R.assistDecisionRequest({ auth, data: { ...data, frame: first.frame, answers: S.membership.answers } }, deps);
  assert.equal(next.source, 'previous-frame'); assert.equal(generated, 1);
  assert.equal(next.analysis.incremental.extraCostPerYear, 1500);
  // A tampered frame that no longer matches the person's words is refused.
  const tampered = clone(first.frame); tampered.options[1].name = 'Platinum';
  await assert.rejects(R.assistDecisionRequest({ auth, data: { ...data, frame: tampered } }, deps), /no longer matches/);
});

test('the prototype is off unless explicitly enabled for named people, and never in the emulator', () => {
  const on = { GCLOUD_PROJECT: 'ifyoumind-473fe', ENABLE_DECISION_ASSISTANT: 'true', DECISION_ASSISTANT_ENROLLMENT: 'u1',
    ASSIST_QUOTA_DATABASE: 'ai-assistant', ASSIST_AI_RUNTIME_SERVICE_ACCOUNT: 'ifyoumind-ai-runtime@ifyoumind-473fe.iam.gserviceaccount.com' };
  assert.equal(R.assistEnabled(on, 'u1'), true);
  assert.equal(R.assistEnabled({}, 'u1'), false);
  assert.equal(R.assistEnabled({ ...on, FUNCTIONS_EMULATOR: 'true' }, 'u1'), false);
  assert.equal(R.assistEnabled({ ...on, DECISION_ASSISTANT_ENROLLMENT: 'public' }, 'u1'), false);
  assert.equal(R.assistEnabled(on, 'u2'), false);
});

test('spend quota: per-person, daily, monthly and dollar ceilings', () => {
  const now = new Date('2026-12-01T10:00:00Z');
  assert.deepEqual(R.nextAssistQuota({}, now).user, { day: '2026-12-01', count: 1 });
  assert.equal(R.nextAssistQuota({ userDay: '2026-12-01', userCount: R.ASSIST_QUOTA.userDay }, now), null);
  assert.equal(R.nextAssistQuota({ day: '2026-12-01', month: '2026-12', dayCount: R.ASSIST_QUOTA.globalDay, monthCount: 1 }, now), null);
  assert.equal(R.nextAssistQuota({ day: '2026-11-30', month: '2026-12', dayCount: 0, monthCount: 625 }, now), null);   // $1 a month
  assert.equal(R.nextAssistQuota({ day: '2026-12-02' }, now), null);                                                  // clock went backwards
  assert.equal(R.nextAssistQuota({ day: '2026-12-01', month: '2026-12', dayCount: -1 }, now), null);
  assert.ok(R.ASSIST_QUOTA.monthlyMicroUsd <= 1_000_000);
});

test('founder testing allowance: only the one named and enrolled founder gets 20; shared limits and spend still apply', () => {
  const env = { DECISION_ASSISTANT_ENROLLMENT: 'founder,other', DECISION_ASSISTANT_FOUNDER: 'founder' };
  assert.equal(R.userDayLimit(env, 'founder'), 20);
  assert.equal(R.userDayLimit(env, 'other'), 6);
  for (const bad of [{}, { DECISION_ASSISTANT_ENROLLMENT: 'founder' }, { ...env, DECISION_ASSISTANT_FOUNDER: '' }, { ...env, DECISION_ASSISTANT_FOUNDER: '*' },
    { ...env, DECISION_ASSISTANT_FOUNDER: 'founder,other' }, { ...env, DECISION_ASSISTANT_ENROLLMENT: 'other' }])
    assert.equal(R.userDayLimit(bad, 'founder'), 6, JSON.stringify(bad));
  const now = new Date('2026-11-30T16:00:00Z'), day = '2026-11-30';
  const state = n => ({ day, month: '2026-11', dayCount: n, monthCount: n, userDay: day, userCount: n });
  // Today's stored count of 6 is kept: the founder continues from it, everyone else stays blocked.
  assert.equal(R.nextAssistQuota(state(6), now), null);
  assert.equal(R.nextAssistQuota(state(6), now, 20).user.count, 7);
  assert.equal(R.nextAssistQuota(state(19), now, 20).user.count, 20);
  assert.equal(R.nextAssistQuota(state(20), now, 20), null);
  // The shared limits are not lifted: 50 a day for everyone together, and $1 a month at $0.0025 a question.
  assert.equal(R.nextAssistQuota({ day, month: '2026-11', dayCount: 50, monthCount: 50 }, now, 20), null);
  assert.ok(R.nextAssistQuota({ month: '2026-11', monthCount: 399 }, now, 20));
  assert.equal(R.nextAssistQuota({ month: '2026-11', monthCount: 400 }, now, 20), null);
  assert.deepEqual([R.ASSIST_QUOTA.globalDay, R.ASSIST_QUOTA.globalMonth, R.ASSIST_QUOTA.reservedMicroUsd, R.ASSIST_QUOTA.monthlyMicroUsd], [50, 600, 2_500, 1_000_000]);
});
