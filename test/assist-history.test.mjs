// What a long conversation sends back. Compiled here because CI runs Node 20, which can't import TypeScript.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../src/app/assist/history.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { historyToSend } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));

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
