// Proves browsers (any client SDK user) cannot start or read the evaluation, using the DEPLOYED Firestore rules.
import { before, after, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, getDocs, collection, collectionGroup } from 'firebase/firestore';
const RULES = process.env.RULES_FILE || 'firestore.rules';
let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-ifyoumind', firestore: {
    host: '127.0.0.1', port: Number(process.env.FIRESTORE_EMULATOR_HOST?.split(':').at(-1) || 8080), rules: await readFile(RULES, 'utf8') } });
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'internalDecisionAssistantEval/existing'), { state: 'complete' }); await setDoc(doc(c.firestore(), 'internalDecisionAssistantEval/existing/outcomes/00'), { id: 'x' }); });
});
after(async () => { await env?.cleanup(); });
const request = { suite: 'decision-assistant-v1', requestedBy: 'founder-authorized', maxMicroUsd: 100000 };
const clients = () => [
  ['unauthenticated', env.unauthenticatedContext()],
  ['signed in', env.authenticatedContext('someone')],
  ['verified email', env.authenticatedContext('verified', { email_verified: true })],
  ['admin claim', env.authenticatedContext('admin', { admin: true, email_verified: true })],
  ['moderator claim', env.authenticatedContext('mod', { moderator: true, email_verified: true })],
];
test('no client can create, read, update or delete evaluation runs, the budget ledger, or the assistant\'s quota counters', async () => {
  for (const [who, ctx] of clients()) {
    const db = ctx.firestore();
    for (const path of ['internalDecisionAssistantEval/new-run', 'internalDecisionAssistantEvalLedger/global', 'internalDecisionAssistantEval/existing/outcomes/00', 'internalDecisionAssistant/global', 'internalDecisionAssistant/user-abc']) {
      await assertFails(setDoc(doc(db, path), request)).catch(e => { throw new Error(who + ' could write ' + path + ': ' + e.message); });
      await assertFails(getDoc(doc(db, path)));
    }
    await assertFails(setDoc(doc(db, 'internalDecisionAssistantEval/existing'), { state: 'x' }));
    await assertFails(deleteDoc(doc(db, 'internalDecisionAssistantEval/existing')));
    await assertFails(getDoc(doc(db, 'internalDecisionAssistantEval/existing')));
    // Per-case checkpoints: no client can read one, list them, or query them across runs.
    await assertFails(getDoc(doc(db, 'internalDecisionAssistantEval/existing/outcomes/00')));
    await assertFails(getDocs(collection(db, 'internalDecisionAssistantEval/existing/outcomes')));
    await assertFails(getDocs(collectionGroup(db, 'outcomes')));
    await assertFails(getDocs(collection(db, 'internalDecisionAssistantEval')));
  }
});

test('the ai-assistant database rules deny every client everything', async () => {
  const deny = await initializeTestEnvironment({ projectId: 'demo-assist-quota-rules', firestore: { rules: await readFile(new URL('../firestore.ai-assistant.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: Number(process.env.FIRESTORE_EMULATOR_HOST?.split(':').at(-1) || 8080) } });
  try {
    for (const ctx of [deny.unauthenticatedContext(), deny.authenticatedContext('founder', { email_verified: true, admin: true })]) {
      const db = ctx.firestore();
      for (const p of ['internalDecisionAssistant/global', 'internalDecisionAssistant/user-abc', 'anything/else']) {
        await assertFails(getDoc(doc(db, p))); await assertFails(setDoc(doc(db, p), { x: 1 }));
      }
      await assertFails(getDocs(collection(db, 'internalDecisionAssistant')));
    }
  } finally { await deny.cleanup(); }
});
