'use strict';
// Offline configuration-boundary probe, not transaction/transport qualification.
// Public GAX APIs only; no client, endpoint, credentials or dependency mutation.
const assert = require('node:assert/strict');
const test = require('node:test');
const {constructSettings, CallSettings} = require('google-gax');
const {status} = require('@grpc/grpc-js');
const config = require('@google-cloud/firestore/build/src/v1/firestore_client_config.json');
const service = 'google.firestore.v1.Firestore';

for (const method of ['BatchGetDocuments', 'RunQuery', 'RunAggregationQuery']) {
  test(`${method}: static method config cannot forward noResponseRetries`, () => {
    const overrides = {interfaces: {[service]: {
      retry_codes: {disabled: []},
      methods: {[method]: {
        retry_codes_name: 'disabled',
        retryRequestOptions: {noResponseRetries: 0},
      }},
    }}};
    const settings = constructSettings(service, config, overrides, status, {});
    const jsName = method[0].toLowerCase() + method.slice(1);
    assert.deepEqual(settings[jsName].retry.retryCodes, []);
    assert.equal(settings[jsName].retryRequestOptions, undefined);
  });
}

test('GAX accepts the override at call time, a boundary Transaction.get does not expose', () => {
  const settings = new CallSettings({retryRequestOptions: {noResponseRetries: 0}});
  assert.equal(settings.retryRequestOptions.noResponseRetries, 0);
});
