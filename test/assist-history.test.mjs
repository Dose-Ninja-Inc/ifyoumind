// What a long conversation sends back:  node --test test/assist-history.test.mjs  (Node 22.18+)
import test from 'node:test';
import assert from 'node:assert/strict';
import { historyToSend } from '../src/app/assist/history.ts';

const turn = (question, extra = {}) => ({ question, understood: 'u', ...extra });

test('short conversations go back whole', () => {
  const t = [turn('a'), turn('b')];
  assert.deepEqual(historyToSend(t), t);
});

test('long ones keep the first turn, the answers they gave and the latest', () => {
  const t = [turn('Is SELECT worth adding?'), turn('About $300 a year', { answered: 'What price?' }), turn('c'), turn('d'), turn('e'), turn('f', { replying: true })];
  assert.deepEqual(historyToSend(t).map(x => x.question), ['Is SELECT worth adding?', 'About $300 a year', 'e', 'f']);
  assert.deepEqual(historyToSend([turn('a'), turn('b'), turn('c'), turn('d'), turn('e'), turn('f')]).map(x => x.question), ['a', 'd', 'e', 'f']);
});
