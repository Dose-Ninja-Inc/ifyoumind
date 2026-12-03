// Emulator tests for Pro report entitlements, checkout guards and Stripe webhook fulfilment.
// Run with: npm run test:commerce
import { before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';

const WEBHOOK_SECRET = 'whsec_integration_test';
process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
process.env.STRIPE_SECRET_KEY = 'sk_test_integration';

const require = createRequire(new URL('../functions/package.json', import.meta.url));
const handlers = require('./lib/index.js');
const { STRIPE_PRICES } = require('./lib/intelligence/stripe-commerce-logic.js');
const { allowancePeriod } = require('./lib/intelligence/report-entitlement-logic.js');
const { getFirestore } = require('firebase-admin/firestore');

const db = () => getFirestore();
const orgs = () => db().collection('intelligenceOrganizations');
let orgId;
let projectCounter = 0;
let stripeRequests = [];
let stripeSubscriptions = {};
let stripeSessions = new Map();
let stripeAttemptKeys = new Map();
let dropCheckoutResponse = false;
let failSessionRead = false;
let stripeAccount = 'acct_commerce_fixture';

// Stand-in for the Stripe REST API: records checkout requests and serves subscriptions.
globalThis.fetch = async (url, init = {}) => {
  const path = String(url).replace('https://api.stripe.com/v1/', '');
  const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
  if (path === 'account') return json(200, { id: stripeAccount });
  if (path === 'checkout/sessions' && init.method === 'POST') {
    const body = new URLSearchParams(String(init.body));
    stripeRequests.push(body);
    const key = init.headers['Idempotency-Key'];
    assert.match(key, /^ifyoumind-report-[a-f0-9-]+$/);
    const prior = stripeAttemptKeys.get(key);
    if (prior) {
      assert.equal(body.toString(), prior.body);
      return json(200, prior.created);
    }
    const id = `cs_report_${stripeSessions.size + 1}`;
    const created = {
      id, url: `https://checkout.stripe.com/c/pay/${id}`,
      livemode: init.headers.Authorization.includes('sk_live_'), mode: 'payment',
      status: 'open', payment_status: 'unpaid', payment_intent: null,
      metadata: Object.fromEntries(['offer', 'projectId', 'organizationId', 'reportAttempt'].map(name => [name, body.get(`metadata[${name}]`)])),
    };
    stripeSessions.set(id, { ...created });
    stripeAttemptKeys.set(key, { body: body.toString(), created });
    if (dropCheckoutResponse) {
      dropCheckoutResponse = false;
      throw new Error('Simulated connection lost after Stripe accepted the request');
    }
    return json(200, created);
  }
  const checkoutRead = path.match(/^checkout\/sessions\/([^?]+)\?expand\[\]=payment_intent$/);
  if (checkoutRead) return failSessionRead || !stripeSessions.has(checkoutRead[1])
    ? json(503, { error: { message: 'Fixture lookup unavailable' } })
    : json(200, stripeSessions.get(checkoutRead[1]));
  if (path === 'billing_portal/sessions' && init.method === 'POST') {
    return json(200, { url: 'https://billing.stripe.com/p/session/x' });
  }
  const sub = path.match(/^subscriptions\/(.+)$/);
  if (sub) return stripeSubscriptions[sub[1]] ? json(200, stripeSubscriptions[sub[1]]) : json(404, { error: { message: 'No such subscription' } });
  throw new Error(`Unexpected fetch ${url}`);
};

async function call(name, data, uid = 'owner-uid') {
  try {
    const result = await handlers[name].run({ data, auth: uid ? { uid, token: { email: `${uid}@example.com` } } : undefined });
    return { result };
  } catch (error) {
    return { error: String(error.code) };
  }
}

async function newOrg(fields = {}) {
  const ref = orgs().doc();
  await ref.set({ name: 'Test workspace', ...fields });
  await ref.collection('members').doc('owner-uid').set({ role: 'owner', status: 'active' });
  await ref.collection('members').doc('viewer-uid').set({ role: 'viewer', status: 'active' });
  return ref.id;
}

async function newProject(organizationId, fields = {}) {
  const id = `project${++projectCounter}`;
  await orgs().doc(organizationId).collection('marketProjects').doc(id).set({
    concept: 'Specialty coffee shop',
    decision: 'Where should I open?',
    location: 'Austin, TX',
    mode: 'live',
    brief: { summary: 'free part', decisionReport: { title: 'paid part' } },
    createdAt: new Date(),
    ...fields,
  });
  return id;
}

const project = async (organizationId, id) =>
  (await orgs().doc(organizationId).collection('marketProjects').doc(id).get()).data();
const org = async (organizationId) => (await orgs().doc(organizationId).get()).data();

let eventCounter = 0;
async function deliver(type, object, { id = `evt_${++eventCounter}`, created = Math.floor(Date.now() / 1000), secret = WEBHOOK_SECRET, livemode = false } = {}) {
  const payload = JSON.stringify({ id, type, created, livemode, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex');
  const res = { statusCode: 0, body: '', status(code) { this.statusCode = code; return this; }, send(body) { this.body = body; return this; } };
  const req = { method: 'POST', rawBody: Buffer.from(payload), headers: { 'stripe-signature': `t=${t},v1=${v1}` }, body: JSON.parse(payload) };
  await handlers.stripeCommercialWebhook(req, res);
  return res;
}

before(async () => { orgId = await newOrg(); });
beforeEach(() => {
  stripeRequests = []; stripeSubscriptions = {}; stripeSessions = new Map(); stripeAttemptKeys = new Map();
  dropCheckoutResponse = false; failSessionRead = false; stripeAccount = 'acct_commerce_fixture';
  process.env.STRIPE_SECRET_KEY = 'sk_test_integration';
});

// ---- Report access ----

test('a free workspace sees only the free brief and cannot unlock with Pro', async () => {
  const id = await newProject(orgId);
  const read = await call('getMarketIntelligenceProject', { organizationId: orgId, projectId: id });
  assert.equal(read.result.decisionReportAccess, 'none');
  assert.equal(read.result.brief.decisionReport, undefined);
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: orgId, projectId: id })).error, 'permission-denied');
  assert.equal((await project(orgId, id)).decisionReportIncludedWithPro, undefined);
});

test('unauthenticated callers and viewers cannot unlock reports', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const id = await newProject(pro);
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id }, null)).error, 'unauthenticated');
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id }, 'viewer-uid')).error, 'permission-denied');
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id }, 'stranger-uid')).error, 'permission-denied');
});

test('Pro unlocks five reports a month, then is refused', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const ids = [];
  for (let i = 0; i < 6; i++) ids.push(await newProject(pro));
  for (let i = 0; i < 5; i++) {
    const r = await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: ids[i] });
    assert.deepEqual(r.result, { unlocked: true, remainingIncludedReports: 4 - i });
  }
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: ids[5] })).error, 'resource-exhausted');
  const read = await call('getMarketIntelligenceProject', { organizationId: pro, projectId: ids[0] });
  assert.equal(read.result.decisionReportAccess, 'pro');
  assert.deepEqual(read.result.brief.decisionReport, { title: 'paid part' });
  const locked = await call('getMarketIntelligenceProject', { organizationId: pro, projectId: ids[5] });
  assert.equal(locked.result.brief.decisionReport, undefined);
  const status = await call('getCommercialStatus', { organizationId: pro });
  assert.equal(status.result.includedReportsPerMonth, 5);
  assert.equal(status.result.usedIncludedReports, 5);
  assert.equal(status.result.remainingIncludedReports, 0);
});

test('repeat unlocks of the same report spend the allowance once', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const id = await newProject(pro);
  await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id });
  const again = await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id });
  assert.deepEqual(again.result, { unlocked: true, remainingIncludedReports: 4 });
  assert.equal((await org(pro)).proReportAllowance.used, 1);
});

test('concurrent unlock requests cannot exceed the allowance', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const ids = [];
  for (let i = 0; i < 10; i++) ids.push(await newProject(pro));
  const results = await Promise.all(ids.map(projectId => call('unlockDecisionReportWithPro', { organizationId: pro, projectId })));
  assert.equal(results.filter(r => r.result).length, 5);
  assert.equal(results.filter(r => r.error === 'resource-exhausted').length, 5);
  assert.equal((await org(pro)).proReportAllowance.used, 5);
  let unlocked = 0;
  for (const id of ids) if ((await project(pro, id)).decisionReportIncludedWithPro) unlocked++;
  assert.equal(unlocked, 5);
});

test('concurrent requests for one report spend one unit', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const id = await newProject(pro);
  const results = await Promise.all(Array.from({ length: 6 }, () => call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id })));
  assert.ok(results.every(r => r.result?.unlocked));
  assert.equal((await org(pro)).proReportAllowance.used, 1);
});

test('the allowance resets in a new calendar month', async () => {
  const pro = await newOrg({ plan: 'pro', proReportAllowance: { period: '2000-01', used: 5 } });
  const id = await newProject(pro);
  const r = await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id });
  assert.deepEqual(r.result, { unlocked: true, remainingIncludedReports: 4 });
  assert.deepEqual((await org(pro)).proReportAllowance, { period: allowancePeriod(), used: 1 });
});

test('purchased reports stay accessible and never spend Pro allowance', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const id = await newProject(pro, { decisionReportPurchased: true });
  const r = await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: id });
  assert.deepEqual(r.result, { unlocked: true, remainingIncludedReports: 5 });
  assert.equal((await org(pro)).proReportAllowance, undefined);
  await orgs().doc(pro).set({ plan: 'free' }, { merge: true });
  const read = await call('getMarketIntelligenceProject', { organizationId: pro, projectId: id });
  assert.equal(read.result.decisionReportAccess, 'purchased');
  assert.equal(read.result.decisionReportPurchased, true);
});

// ---- Checkout ----

test('checkout uses sandbox prices with a test key and live prices with a live key', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  await call('createCommercialCheckout', { organizationId: free, offer: 'report', projectId: id });
  process.env.STRIPE_SECRET_KEY = 'sk_live_integration';
  const otherId = await newProject(free);
  assert.equal((await call('createCommercialCheckout', { organizationId: free, offer: 'report', projectId: id })).error, 'failed-precondition');
  await call('createCommercialCheckout', { organizationId: free, offer: 'report', projectId: otherId });
  assert.equal(stripeRequests[0].get('line_items[0][price]'), STRIPE_PRICES.test.report);
  assert.equal(stripeRequests[1].get('line_items[0][price]'), STRIPE_PRICES.live.report);
  assert.equal(stripeRequests[1].get('mode'), 'payment');
  assert.equal(stripeRequests[1].get('metadata[projectId]'), otherId);
  assert.equal(stripeRequests[1].get('allow_promotion_codes'), 'true');
});

const reportCheckoutData = (organizationId, projectId) => ({ organizationId, projectId, offer: 'report' });
const checkoutReport = (data, buyer) => call('createCommercialCheckout', data, buyer);

test('repeat, refresh and cancel return reuse the same still-open checkout', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const first = await checkoutReport(data);
  assert.ok(first.result?.sessionId);
  assert.deepEqual(await checkoutReport(data), first);
  assert.deepEqual(await checkoutReport(data), first);
  assert.equal(stripeRequests.length, 1);
  assert.equal((await project(orgId, data.projectId)).decisionReportPurchased, undefined);
});

test('one-time checkout accepts the observed Stripe hosted path only for the same session', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const { sessionId } = (await checkoutReport(data)).result;
  const session = stripeSessions.get(sessionId);
  const hosted = `https://checkout.stripe.com/g/pay/${sessionId}#stripe-fragment`;
  session.url = hosted;
  assert.deepEqual(await checkoutReport(data), { result: { url: hosted, sessionId } });

  for (const invalid of [
    `https://checkout.stripe.com/g/pay/cs_other`,
    `https://checkout.stripe.com/g/pay/${sessionId}/extra`,
    `https://checkout.stripe.com.example/g/pay/${sessionId}`,
  ]) {
    session.url = invalid;
    assert.equal((await checkoutReport(data)).error, 'unavailable');
  }
  assert.equal(stripeRequests.length, 1);
});

test('concurrent requests share one Stripe idempotency key and one effective session', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const requests = await Promise.all(Array.from({ length: 5 }, () => checkoutReport(data)));
  assert.ok(requests.every(r => r.result?.sessionId === requests[0].result?.sessionId));
  assert.equal(stripeSessions.size, 1);
  assert.equal(stripeAttemptKeys.size, 1);
});

test('only Stripe-confirmed expired or terminal canceled unpaid sessions can be replaced', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const first = (await checkoutReport(data)).result.sessionId;
  Object.assign(stripeSessions.get(first), { status: 'expired', url: null });
  const second = (await checkoutReport(data)).result.sessionId;
  assert.notEqual(second, first);
  Object.assign(stripeSessions.get(second), { status: 'complete', payment_intent: { status: 'canceled' } });
  const third = (await checkoutReport(data)).result.sessionId;
  assert.notEqual(third, second);
  assert.equal((await project(orgId, data.projectId)).decisionReportPurchased, undefined);
});

test('provider-paid session blocks retries even while webhook delivery is pending', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const id = (await checkoutReport(data)).result.sessionId;
  const session = stripeSessions.get(id);
  Object.assign(session, { status: 'complete', payment_status: 'paid', payment_intent: { status: 'succeeded' } });
  assert.equal((await checkoutReport(data)).error, 'failed-precondition');
  assert.equal((await project(orgId, data.projectId)).decisionReportPurchased, undefined);
  const event = await deliver('checkout.session.completed', session);
  assert.equal(event.statusCode, 200);
  assert.equal((await project(orgId, data.projectId)).decisionReportPurchased, true);
  assert.equal((await checkoutReport(data)).error, 'failed-precondition');
  assert.equal(stripeRequests.length, 1);
});

test('lost response, failed session retrieval and unresolved payments never create a different attempt', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  dropCheckoutResponse = true;
  assert.equal((await checkoutReport(data)).error, 'unavailable');
  assert.equal((await project(orgId, data.projectId)).reportCheckout.id, undefined);
  stripeAccount = 'acct_different_fixture';
  assert.equal((await checkoutReport(data)).error, 'failed-precondition');
  stripeAccount = 'acct_commerce_fixture';
  const id = (await checkoutReport(data)).result.sessionId;
  assert.equal(stripeAttemptKeys.size, 1);
  failSessionRead = true;
  assert.equal((await checkoutReport(data)).error, 'unavailable');
  failSessionRead = false;
  const session = stripeSessions.get(id);
  for (const [status, paymentStatus, intent] of [
    ['complete', 'unpaid', 'processing'], ['complete', 'unpaid', 'requires_payment_method'],
    ['expired', 'unpaid', 'processing'], ['open', 'unpaid', 'requires_capture'],
    ['complete', 'no_payment_required', 'succeeded'],
  ]) {
    Object.assign(session, { status, payment_status: paymentStatus, payment_intent: { status: intent } });
    assert.equal((await checkoutReport(data)).error, 'failed-precondition');
  }
  Object.assign(session, { status: 'open', payment_status: 'unpaid', payment_intent: { status: 'requires_payment_method' } });
  assert.equal((await checkoutReport(data)).result.sessionId, id);
  assert.equal(stripeRequests.length, 2);
  assert.equal(stripeSessions.size, 1);
});

test('unresolved attempts outside the retry window stay locked for reconciliation', async () => {
  const data = reportCheckoutData(orgId, await newProject(orgId));
  dropCheckoutResponse = true;
  assert.equal((await checkoutReport(data)).error, 'unavailable');
  await orgs().doc(orgId).collection('marketProjects').doc(data.projectId).update({ 'reportCheckout.expiresAt': 1 });
  assert.equal((await checkoutReport(data)).error, 'failed-precondition');
  assert.equal(stripeRequests.length, 1);
});

test('separate decisions and workspaces get separate sessions without sharing a buyer link', async () => {
  const other = await newOrg();
  const data = reportCheckoutData(orgId, await newProject(orgId));
  const workspaceDecision = await newProject(other);
  await orgs().doc(other).collection('marketProjects').doc(data.projectId).set({ concept: 'Same ID, different workspace' });
  const first = (await checkoutReport(data)).result.sessionId;
  assert.equal((await checkoutReport(data, 'viewer-uid')).error, 'failed-precondition');
  const second = (await checkoutReport(reportCheckoutData(orgId, await newProject(orgId)), 'viewer-uid')).result.sessionId;
  const third = (await checkoutReport(reportCheckoutData(other, data.projectId))).result.sessionId;
  const fourth = (await checkoutReport(reportCheckoutData(other, workspaceDecision))).result.sessionId;
  assert.equal(new Set([first, second, third, fourth]).size, 4);
  assert.equal(stripeRequests.length, 4);
});

test('checkout refuses already unlocked reports and new Pro sessions', async () => {
  const pro = await newOrg({ plan: 'pro' });
  const bought = await newProject(pro, { decisionReportPurchased: true });
  const included = await newProject(pro, { decisionReportIncludedWithPro: true });
  assert.equal((await call('createCommercialCheckout', { organizationId: pro, offer: 'report', projectId: bought })).error, 'failed-precondition');
  assert.equal((await call('createCommercialCheckout', { organizationId: pro, offer: 'report', projectId: included })).error, 'failed-precondition');
  assert.equal((await call('createCommercialCheckout', { organizationId: pro, offer: 'pro' })).error, 'failed-precondition');
  const free = await newOrg();
  assert.equal((await call('createCommercialCheckout', { organizationId: free, offer: 'pro' })).error, 'failed-precondition');
  assert.equal((await call('requestCommercialAccess', { organizationId: free, offer: 'pro' })).error, 'failed-precondition');
  const pastDue = await newOrg({ plan: 'free', stripeSubscriptionStatus: 'past_due' });
  assert.equal((await call('createCommercialCheckout', { organizationId: pastDue, offer: 'pro' })).error, 'failed-precondition');
  assert.equal(stripeRequests.length, 0);
});

test('checkout and billing portal reject outsiders', async () => {
  assert.equal((await call('createCommercialCheckout', { organizationId: orgId, offer: 'pro' }, 'stranger-uid')).error, 'permission-denied');
  assert.equal((await call('createCommercialCheckout', { organizationId: orgId, offer: 'pro' }, null)).error, 'unauthenticated');
  assert.equal((await call('createBillingPortalSession', { organizationId: orgId }, 'stranger-uid')).error, 'permission-denied');
});

test('billing portal opens for a workspace with a Stripe customer', async () => {
  const paid = await newOrg({ stripeCustomerId: 'cus_123' });
  assert.equal((await call('createBillingPortalSession', { organizationId: paid })).result.url, 'https://billing.stripe.com/p/session/x');
  assert.equal((await call('createBillingPortalSession', { organizationId: orgId })).error, 'failed-precondition');
});

// ---- Webhook ----

const reportSession = (organizationId, projectId, fields = {}) => ({
  id: `cs_${++eventCounter}`,
  payment_status: 'paid',
  amount_total: 7900,
  currency: 'usd',
  metadata: { organizationId, offer: 'report', projectId },
  ...fields,
});

test('webhook rejects requests without a valid Stripe signature', async () => {
  const id = await newProject(orgId);
  const res = await deliver('checkout.session.completed', reportSession(orgId, id), { secret: 'whsec_wrong' });
  assert.equal(res.statusCode, 400);
  assert.equal((await project(orgId, id)).decisionReportPurchased, undefined);
});

test('a paid report checkout unlocks the report once, even if delivered twice', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  const session = reportSession(free, id);
  const first = await deliver('checkout.session.completed', session, { id: 'evt_dup_report' });
  const second = await deliver('checkout.session.completed', session, { id: 'evt_dup_report' });
  assert.equal(first.statusCode, 200);
  assert.equal(second.statusCode, 200);
  assert.equal(second.body, 'Already processed or processing');
  const data = await project(free, id);
  assert.equal(data.decisionReportPurchased, true);
  assert.equal(data.stripeCheckoutSessionId, session.id);
  const read = await call('getMarketIntelligenceProject', { organizationId: free, projectId: id });
  assert.deepEqual(read.result.brief.decisionReport, { title: 'paid part' });
});

test('an unpaid checkout does not unlock until the delayed payment succeeds', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  const session = reportSession(free, id, { payment_status: 'unpaid' });
  await deliver('checkout.session.completed', session);
  assert.equal((await project(free, id)).decisionReportPurchased, undefined);
  await deliver('checkout.session.async_payment_succeeded', { ...session, payment_status: 'paid' });
  assert.equal((await project(free, id)).decisionReportPurchased, true);
});

test('a second payment for a bought report is flagged, not overwritten', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  const original = reportSession(free, id);
  await deliver('checkout.session.completed', original);
  await deliver('checkout.session.completed', reportSession(free, id));
  assert.equal((await project(free, id)).stripeCheckoutSessionId, original.id);
  const reviews = await db().collection('billingReviews').where('organizationId', '==', free).get();
  assert.equal(reviews.size, 1);
  assert.equal(reviews.docs[0].data().kind, 'duplicate_report_payment');
});

test('Pro checkout grants Pro only when Stripe reports an active subscription', async () => {
  const free = await newOrg();
  stripeSubscriptions.sub_incomplete = { id: 'sub_incomplete', status: 'incomplete', customer: 'cus_1' };
  await deliver('checkout.session.completed', { id: 'cs_pro_1', subscription: 'sub_incomplete', metadata: { organizationId: free, offer: 'pro' } });
  assert.notEqual((await org(free)).plan, 'pro');
  stripeSubscriptions.sub_active = { id: 'sub_active', status: 'active', customer: 'cus_1', cancel_at_period_end: false };
  await deliver('checkout.session.completed', { id: 'cs_pro_2', subscription: 'sub_active', metadata: { organizationId: free, offer: 'pro' } });
  const data = await org(free);
  assert.equal(data.plan, 'pro');
  assert.equal(data.stripeSubscriptionId, 'sub_active');
  assert.equal(data.stripeCustomerId, 'cus_1');
});

test('cancellation keeps Pro until the period ends, then removes it but keeps unlocked reports', async () => {
  const pro = await newOrg({ plan: 'pro', stripeSubscriptionId: 'sub_main', stripeSubscriptionStatus: 'active', stripeSubscriptionEventCreated: 100 });
  const included = await newProject(pro, { decisionReportIncludedWithPro: true });
  const meta = { organizationId: pro, offer: 'pro' };
  await deliver('customer.subscription.updated', { id: 'sub_main', status: 'active', cancel_at_period_end: true, customer: 'cus_m', metadata: meta }, { created: 200 });
  assert.equal((await org(pro)).plan, 'pro');
  assert.equal((await org(pro)).stripeCancelAtPeriodEnd, true);
  await deliver('customer.subscription.deleted', { id: 'sub_main', status: 'canceled', customer: 'cus_m', metadata: meta }, { created: 300 });
  assert.equal((await org(pro)).plan, 'free');
  const read = await call('getMarketIntelligenceProject', { organizationId: pro, projectId: included });
  assert.equal(read.result.decisionReportAccess, 'pro');
  assert.equal((await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: await newProject(pro) })).error, 'permission-denied');
});

test('an older subscription event cannot undo a newer one', async () => {
  const pro = await newOrg({ plan: 'free', stripeSubscriptionId: 'sub_x', stripeSubscriptionStatus: 'canceled', stripeSubscriptionEventCreated: 500 });
  await deliver('customer.subscription.updated', { id: 'sub_x', status: 'active', metadata: { organizationId: pro, offer: 'pro' } }, { created: 400 });
  assert.equal((await org(pro)).plan, 'free');
});

test('cancelling a duplicate subscription does not end the current one', async () => {
  const pro = await newOrg({ plan: 'pro', stripeSubscriptionId: 'sub_current', stripeSubscriptionStatus: 'active', stripeSubscriptionEventCreated: 100 });
  await deliver('customer.subscription.deleted', { id: 'sub_duplicate', status: 'canceled', metadata: { organizationId: pro, offer: 'pro' } }, { created: 200 });
  const data = await org(pro);
  assert.equal(data.plan, 'pro');
  assert.equal(data.stripeSubscriptionId, 'sub_current');
});

test('subscription.created and unrelated events are acknowledged without changes', async () => {
  const free = await newOrg();
  const res = await deliver('customer.subscription.created', { id: 'sub_new', status: 'incomplete', metadata: { organizationId: free, offer: 'pro' } });
  assert.equal(res.statusCode, 200);
  assert.notEqual((await org(free)).plan, 'pro');
  assert.equal((await deliver('charge.refunded', { id: 'ch_1' })).statusCode, 200);
});

// ---- Stripe-confirmed payment records (growth reporting) ----

const payment = async (sessionId) => (await db().collection('stripePayments').doc(sessionId).get()).data();

test('a paid report is recorded once as a confirmed payment, flagged live or test', async () => {
  const free = await newOrg();
  const liveSession = reportSession(free, await newProject(free));
  await deliver('checkout.session.completed', liveSession, { id: 'evt_live_pay', livemode: true });
  await deliver('checkout.session.completed', liveSession, { id: 'evt_live_pay', livemode: true });
  const live = await payment(liveSession.id);
  assert.equal(live.offer, 'report');
  assert.equal(live.livemode, true);
  assert.equal(live.amountTotal, 7900);
  assert.equal(live.fulfilment, 'fulfilled');
  const testSession = reportSession(free, await newProject(free));
  await deliver('checkout.session.completed', testSession);
  assert.equal((await payment(testSession.id)).livemode, false);
});

test('unpaid checkouts are not recorded until the delayed payment succeeds', async () => {
  const free = await newOrg();
  const session = reportSession(free, await newProject(free), { payment_status: 'unpaid' });
  await deliver('checkout.session.completed', session);
  assert.equal(await payment(session.id), undefined);
  await deliver('checkout.session.async_payment_succeeded', { ...session, payment_status: 'paid' });
  assert.equal((await payment(session.id)).fulfilment, 'fulfilled');
});

test('a duplicate report payment is recorded as money received and marked duplicate', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  await deliver('checkout.session.completed', reportSession(free, id));
  const second = reportSession(free, id);
  await deliver('checkout.session.completed', second);
  assert.equal((await payment(second.id)).fulfilment, 'duplicate');
});

test('Pro is recorded as a payment only when the subscription grants Pro', async () => {
  const free = await newOrg();
  stripeSubscriptions.sub_pay_incomplete = { id: 'sub_pay_incomplete', status: 'incomplete', customer: 'cus_p' };
  await deliver('checkout.session.completed', { id: 'cs_pay_pro_1', subscription: 'sub_pay_incomplete', amount_total: 3900, currency: 'usd', metadata: { organizationId: free, offer: 'pro' } });
  assert.equal(await payment('cs_pay_pro_1'), undefined);
  stripeSubscriptions.sub_pay_active = { id: 'sub_pay_active', status: 'active', customer: 'cus_p' };
  await deliver('checkout.session.completed', { id: 'cs_pay_pro_2', subscription: 'sub_pay_active', amount_total: 3900, currency: 'usd', metadata: { organizationId: free, offer: 'pro' } }, { livemode: true });
  const pro = await payment('cs_pay_pro_2');
  assert.equal(pro.offer, 'pro');
  assert.equal(pro.livemode, true);
  assert.equal(pro.subscriptionId, 'sub_pay_active');
});

test('the growth dashboard reports confirmed payments, not browser returns', async () => {
  const admin = { uid: 'admin-uid', token: { admin: true } };
  const result = await handlers.getProductFunnelMetrics.run({ data: { days: 30 }, auth: admin });
  assert.ok(result.confirmedPayments.live.payments >= 2);
  assert.ok(result.confirmedPayments.test.payments >= 1);
  assert.ok(result.confirmedPayments.recentLive.every((row) => row.checkoutSessionId));
  await assert.rejects(
    handlers.getProductFunnelMetrics.run({ data: { days: 30 }, auth: { uid: 'owner-uid', token: {} } }),
    (error) => error.code === 'permission-denied',
  );
});

// ---- Decision Reports compare up to three places on every plan ----

const PLACES = {
  'Denver, CO': { fips: '08', pop: 718877, income: 94718, home: 616000, growth: 1.9 },
  'Austin, TX': { fips: '48', pop: 979539, income: 93658, home: 555300, growth: 3 },
  'Raleigh, NC': { fips: '37', pop: 482295, income: 82424, home: 410100, growth: 5.2 },
  'Boise, ID': { fips: '16', pop: 236634, income: 76351, home: 470800, growth: 4.1 },
};
async function seedCensus() {
  for (const [location, p] of Object.entries(PLACES)) {
    const city = location.split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, '_');
    await db().collection('censusPlaceCache').doc(`acs5-2024-2019-${p.fips}-${city}`).set({
      location, population: p.pop, income: p.income, homeValue: p.home,
      populationFiveYearsAgo: p.pop, populationChangePct: p.growth, placeFips: '1', stateFips: p.fips,
    });
  }
}
const createDecision = (organizationId) => call('createMarketIntelligenceProject', {
  organizationId, location: 'Denver, CO', concept: 'Specialty coffee shop', decision: 'Where should I open?',
  comparisonLocations: ['Austin, TX', 'Raleigh, NC', 'Boise, ID'],
});

test('a free decision shows one comparison but a paid report compares all three places', async () => {
  await seedCensus();
  const free = await newOrg();
  const created = await createDecision(free);
  assert.equal(created.error, undefined);
  assert.deepEqual(created.result.comparisonLocations, ['Austin, TX']);
  assert.deepEqual(created.result.reportOnlyLocations, ['Raleigh, NC', 'Boise, ID']);
  assert.equal(created.result.brief.comparisons.length, 1);
  assert.equal(created.result.brief.decisionReport, undefined);

  const stored = await project(free, created.result.id);
  assert.equal(stored.comparisonLocations.length, 3);
  assert.equal(stored.brief.comparisons.length, 3);
  assert.equal(stored.freeBrief.comparisons.length, 1);
  assert.equal(stored.freeBrief.decisionReport, undefined);

  const locked = await call('getMarketIntelligenceProject', { organizationId: free, projectId: created.result.id });
  assert.equal(locked.result.brief.comparisons.length, 1);
  assert.equal(locked.result.brief.decisionReport, undefined);
  assert.equal(JSON.stringify(locked.result.brief).includes('Raleigh'), false);

  await deliver('checkout.session.completed', reportSession(free, created.result.id));
  const paid = await call('getMarketIntelligenceProject', { organizationId: free, projectId: created.result.id });
  assert.equal(paid.result.decisionReportPurchased, true);
  assert.deepEqual(paid.result.comparisonLocations, ['Austin, TX', 'Raleigh, NC', 'Boise, ID']);
  assert.deepEqual(paid.result.reportOnlyLocations, []);
  assert.equal(paid.result.brief.comparisons.length, 3);
  assert.equal(paid.result.brief.decisionReport.comparisonFindings.length, 3);
  const income = paid.result.brief.decisionReport.marketAnalysis.rankings.find((r) => r.metric === 'Median household income');
  assert.equal(income.ordered.length, 4);
});

test('Pro decisions still show all three comparisons in the brief, and Pro unlock reveals the full report', async () => {
  await seedCensus();
  const pro = await newOrg({ plan: 'pro' });
  const created = await createDecision(pro);
  assert.equal(created.result.brief.comparisons.length, 3);
  assert.deepEqual(created.result.reportOnlyLocations, []);
  assert.equal((await project(pro, created.result.id)).freeBrief, null);
  await call('unlockDecisionReportWithPro', { organizationId: pro, projectId: created.result.id });
  const unlocked = await call('getMarketIntelligenceProject', { organizationId: pro, projectId: created.result.id });
  assert.equal(unlocked.result.brief.decisionReport.comparisonFindings.length, 3);
});

test('a free decision with one comparison is unchanged', async () => {
  await seedCensus();
  const free = await newOrg();
  const created = await call('createMarketIntelligenceProject', {
    organizationId: free, location: 'Denver, CO', concept: 'Gym', decision: 'Open here?', comparisonLocations: ['Austin, TX'],
  });
  assert.equal(created.result.brief.comparisons.length, 1);
  assert.deepEqual(created.result.reportOnlyLocations, []);
  assert.equal((await project(free, created.result.id)).freeBrief, null);
});

// ---- Revenue ledger: renewals, refunds, disputes (records only; access never changes) ----

const ledger = async (id) => (await db().collection('stripeLedger').doc(id).get()).data();

test('a paid report payment records its payment intent so refunds can be matched', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  const session = reportSession(free, id, { payment_intent: 'pi_match_1' });
  await deliver('checkout.session.completed', session, { livemode: true });
  const payment = (await db().collection('stripePayments').doc(session.id).get()).data();
  assert.equal(payment.paymentIntentId, 'pi_match_1');
});

test('a Pro renewal is recorded once in the ledger, even if Stripe delivers it twice', async () => {
  const invoice = { id: 'in_renew_1', billing_reason: 'subscription_cycle', amount_paid: 3900, currency: 'usd', customer: 'cus_r',
    subscription: 'sub_r', payment_intent: 'pi_renew_1', subscription_details: { metadata: { organizationId: 'org_renew', offer: 'pro' } } };
  const first = await deliver('invoice.paid', invoice, { id: 'evt_renew_dup', livemode: true });
  const second = await deliver('invoice.paid', invoice, { id: 'evt_renew_dup', livemode: true });
  assert.equal(first.statusCode, 200);
  assert.equal(second.body, 'Already processed or processing');
  const entry = await ledger('invoice_in_renew_1');
  assert.deepEqual([entry.renewal, entry.status, entry.organizationId, entry.amountPaid, entry.livemode], [true, 'paid', 'org_renew', 3900, true]);
  assert.equal((await db().collection('stripeLedger').where('invoiceId', '==', 'in_renew_1').get()).size, 1);
});

test('an older ledger event delivered late never overwrites a newer one', async () => {
  const charge = (amountRefunded) => ({ id: 'ch_order_1', amount: 7900, amount_refunded: amountRefunded, refunded: amountRefunded === 7900, payment_intent: 'pi_order_1', currency: 'usd' });
  await deliver('charge.refunded', charge(7900), { created: 2000 });
  await deliver('charge.refunded', charge(2000), { created: 1500 });
  const entry = await ledger('charge_ch_order_1');
  assert.deepEqual([entry.amountRefunded, entry.fullyRefunded, entry.eventCreated], [7900, true, 2000]);
});

test('a refund is recorded but never re-locks a purchased report or changes the plan', async () => {
  const free = await newOrg();
  const id = await newProject(free);
  await deliver('checkout.session.completed', reportSession(free, id, { payment_intent: 'pi_refund_1' }));
  assert.equal((await project(free, id)).decisionReportPurchased, true);
  const res = await deliver('charge.refunded', { id: 'ch_refund_1', amount: 7900, amount_refunded: 7900, refunded: true, payment_intent: 'pi_refund_1' });
  assert.equal(res.statusCode, 200);
  assert.equal((await project(free, id)).decisionReportPurchased, true, 'access policy unchanged: refunds do not re-lock');
  assert.equal((await org(free)).plan, undefined);
  assert.equal((await ledger('charge_ch_refund_1')).fullyRefunded, true);
});

test('a failed refund update keeps the charge totals and records the failure', async () => {
  await deliver('charge.refunded', { id: 'ch_fail_1', amount: 7900, amount_refunded: 7900, refunded: true, payment_intent: 'pi_fail_1' }, { created: 3000 });
  await deliver('charge.refund.updated', { id: 're_fail_1', charge: 'ch_fail_1', status: 'failed', amount: 7900, payment_intent: 'pi_fail_1' }, { created: 3100 });
  const entry = await ledger('charge_ch_fail_1');
  assert.deepEqual([entry.amountRefunded, entry.lastRefundStatus, entry.lastRefundId], [7900, 'failed', 're_fail_1']);
});

test('a dispute is recorded, flagged for review, and changes no access', async () => {
  const pro = await newOrg({ plan: 'pro', stripeSubscriptionId: 'sub_dp', stripeSubscriptionStatus: 'active', stripeSubscriptionEventCreated: 100 });
  const before = await db().collection('billingReviews').where('kind', '==', 'dispute_opened').get();
  await deliver('charge.dispute.created', { id: 'dp_1', charge: 'ch_dp_1', payment_intent: 'pi_dp_1', amount: 3900, currency: 'usd', status: 'needs_response', reason: 'fraudulent' }, { created: 4000, livemode: true });
  await deliver('charge.dispute.closed', { id: 'dp_1', charge: 'ch_dp_1', payment_intent: 'pi_dp_1', amount: 3900, currency: 'usd', status: 'lost', reason: 'fraudulent' }, { created: 4100, livemode: true });
  const entry = await ledger('dispute_dp_1');
  assert.deepEqual([entry.status, entry.chargeId, entry.livemode], ['lost', 'ch_dp_1', true]);
  const after = await db().collection('billingReviews').where('kind', '==', 'dispute_opened').get();
  assert.equal(after.size, before.size + 1, 'one review for the opened dispute');
  assert.equal((await org(pro)).plan, 'pro', 'a dispute never changes the plan by itself');
});

test('a failed renewal is recorded without changing the plan (subscription events decide access)', async () => {
  const pro = await newOrg({ plan: 'pro', stripeSubscriptionId: 'sub_pf', stripeSubscriptionStatus: 'active', stripeSubscriptionEventCreated: 100 });
  await deliver('invoice.payment_failed', { id: 'in_pf_1', billing_reason: 'subscription_cycle', attempt_count: 1, subscription: 'sub_pf',
    subscription_details: { metadata: { organizationId: pro, offer: 'pro' } } }, { created: 5000 });
  assert.equal((await ledger('invoice_in_pf_1')).status, 'payment_failed');
  assert.equal((await org(pro)).plan, 'pro');
});

test('a refund update that arrives after a newer charge event is still recorded, without changing totals', async () => {
  await deliver('charge.refunded', { id: 'ch_late_1', amount: 7900, amount_refunded: 7900, refunded: true, payment_intent: 'pi_late_1' }, { created: 6100 });
  await deliver('charge.refund.updated', { id: 're_late_1', charge: 'ch_late_1', status: 'failed', amount: 7900 }, { created: 6050 });
  const entry = await ledger('charge_ch_late_1');
  assert.deepEqual([entry.amountRefunded, entry.eventCreated, entry.lastRefundStatus, entry.refundEventCreated], [7900, 6100, 'failed', 6050]);
});

test('a dispute delivered as two different events opens exactly one review', async () => {
  const dispute = { id: 'dp_once', charge: 'ch_once', payment_intent: 'pi_once', amount: 7900, currency: 'usd', status: 'needs_response', reason: 'general' };
  await deliver('charge.dispute.created', dispute, { id: 'evt_dp_once_a', created: 7000 });
  await deliver('charge.dispute.created', dispute, { id: 'evt_dp_once_b', created: 7000 });
  const reviews = await db().collection('billingReviews').where('disputeId', '==', 'dp_once').get();
  assert.equal(reviews.size, 1);
  assert.equal(reviews.docs[0].id, 'dispute_opened_dp_once');
});

test('a Pro payment records its Stripe customer so subscription refunds can be matched', async () => {
  const pro = await newOrg();
  stripeSubscriptions.sub_cust = { id: 'sub_cust', status: 'active', customer: 'cus_match' };
  const session = { id: `cs_${++eventCounter}`, payment_status: 'paid', amount_total: 3900, currency: 'usd', customer: 'cus_match', subscription: 'sub_cust', payment_intent: null, metadata: { organizationId: pro, offer: 'pro' } };
  await deliver('checkout.session.completed', session, { livemode: true });
  const payment = (await db().collection('stripePayments').doc(session.id).get()).data();
  assert.deepEqual([payment.customerId, payment.paymentIntentId, payment.offer], ['cus_match', null, 'pro']);
});
