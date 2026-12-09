const { test } = require('node:test');
const assert = require('node:assert/strict');
const { nativeResponsesTransport } = require('../lib/assist/native-transport');
const N = require('../lib/assist/native-companion');
const body = { model: N.NATIVE_MODEL, store: false, input: [], tools: [N.COST_TOOL] };

test('native HTTP adapter uses fixed Responses endpoint, no redirect/retry and caller cumulative abort signal', async () => {
  let calls = 0;
  const controller = new AbortController();
  const send = async (url, options) => {
    calls++; assert.equal(url, 'https://api.openai.com/v1/responses'); assert.equal(options.redirect, 'error');
    assert.equal(options.signal, controller.signal); assert.deepEqual(JSON.parse(options.body), body);
    assert.equal(options.headers.authorization, 'Bearer fixture-not-a-key');
    return new Response(JSON.stringify({ status: 'completed' }));
  };
  assert.deepEqual(await nativeResponsesTransport('fixture-not-a-key', send)(body, controller.signal), { status: 'completed' });
  assert.equal(calls, 1);
});

test('blank key, oversized body and already aborted signal prevent network access', async () => {
  let count = 0;
  const send = async () => { count++; throw new Error('not called'); };
  const controller = new AbortController();
  assert.equal(await nativeResponsesTransport('', send)(body, controller.signal), null);
  assert.equal(await nativeResponsesTransport('fixture', send)({ input: 'x'.repeat(40000) }, controller.signal), null);
  controller.abort(); assert.equal(await nativeResponsesTransport('fixture', send)(body, controller.signal), null);
  assert.equal(count, 0);
});

for (const [name, response] of [
  ['HTTP error', () => new Response('sensitive-provider-error', { status: 429 })],
  ['invalid JSON', () => new Response('sensitive-unstructured-provider-text')],
  ['invalid UTF8', () => new Response(new Uint8Array([255]))],
  ['oversized streamed response', () => new Response(new ReadableStream({ start(c) { c.enqueue(new Uint8Array(65537)); c.close(); } }))],
]) test(`native HTTP adapter rejects ${name} without returning raw provider text`, async () => {
  assert.equal(await nativeResponsesTransport('fixture', async () => response())(body, new AbortController().signal), null);
});
