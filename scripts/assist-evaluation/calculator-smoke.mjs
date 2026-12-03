// Preparation by default. Paid execution requires separate founder authorization and an explicit flag.
// Reuse the immutable real1 harness in memory; never edit that runner, product source or old receipts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

export const SOURCE = '4520e89c8722c06bb6788ade940d8d178a85e822';
export const HARNESS_SHA256 = '52dc127e32d920dd342804f0815b3bbc2bb618aa3d538a9834091278ee252a61';
export const RECEIPT_SHA256 = '1f2c8fd8642d51f4f88e54486d188ce63c65234775c8b0c2d5c14ae3cc693eff';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const replace = (text, from, to, count = 1) => {
  if (text.split(from).length - 1 !== count) throw new Error('frozen_harness_anchor_mismatch');
  return text.split(from).join(to);
};

/** Deterministic smoke gates only. Qualitative judgment/research-limit wording need founder review. */
export function smokeValidation(turn, attempts, index) {
  const view = turn.result?.answer;
  const fail = reason => ({ passed: false, reason });
  if (!view || view.route !== 'answer' || !view.answer?.length || view.removed !== 0) return fail('unusable_or_filtered_answer');
  if (!attempts.length || attempts.length > 2 || attempts.some(a => a.status !== 'response_received' || a.inputTokens == null || a.outputTokens == null
    || typeof a.returnedModel !== 'string' || !/^gpt-6-luna(?:-|$)/.test(a.returnedModel))) return fail('provider_usage_or_model');
  const calls = attempts.flatMap(a => a.tools || []);
  if (index === 2) {
    if (calls.length || turn.result.usage?.toolInvocations !== 0 || turn.calculatorAvailable || turn.providedEvidence?.length) return fail('qualitative_calculator_invocation');
    return { passed: true, reviewRequired: ['grounded useful opinion', 'honest research limitation'], kind: 'qualitative_no_tool' };
  }
  const expectedFiber = index === 0 ? 90 : 80, expectedGap = index === 0 ? 240 : 120;
  const feedback = turn.toolFeedback;
  if (calls.length !== 1 || calls[0].name !== 'compare_stated_costs' || turn.result.usage?.toolInvocations !== 1 || !feedback || feedback.error) return fail('calculator_not_accepted');
  let selected;
  try { selected = JSON.parse(calls[0].arguments); } catch { return fail('invalid_reference_arguments'); }
  const ids = [selected.baseline?.evidence_id, selected.candidate?.evidence_id];
  if (new Set(ids).size !== 2 || ids.some(id => typeof id !== 'string' || !/^cost_[a-f0-9]{20}$/.test(id)
    || !turn.providedEvidence?.some(f => f.id === id))) return fail('evidence_reference_not_recorded');
  const cells = view.comparison?.table?.[0]?.cells;
  if (!cells || cells.baseline?.value !== 70 || cells.candidate?.value !== expectedFiber
    || ['baseline', 'candidate'].some(k => cells[k].status !== 'value' || cells[k].per !== 'month' || cells[k].unit !== 'USD')) return fail('wrong_comparison_inputs');
  const expected = new RegExp('\\$' + expectedGap + '\\b.*a year');
  if (!view.answer.some(p => expected.test(p)) || !feedback.inserts?.some(i => expected.test(i.text))) return fail('wrong_annual_difference');
  return { passed: true, kind: 'calculator_reference', acceptedEvidenceIds: ids, expectedAnnualDifference: expectedGap };
}

export function buildSmokeHarness(original, receiptBytes) {
  if (sha(original) !== HARNESS_SHA256 || sha(receiptBytes) !== RECEIPT_SHA256) throw new Error('frozen_harness_or_receipt_mismatch');
  const receipt = JSON.parse(receiptBytes);
  const cost = receipt.journeys[2], membership = receipt.journeys[0];
  const journeys = [
    { name: 'Original recurring comparison and correction', context: cost.context, questions: cost.turns.map(t => t.user) },
    { name: 'Independent qualitative membership question', context: membership.context, questions: [membership.turns[0].user] },
  ];
  let code = replace(original, "SOURCE = '5249038c71b6424f6c6002af428f534afc90e6f6'", `SOURCE = '${SOURCE}'`);
  const start = code.indexOf('const journeys = ['), end = code.indexOf('\nconst ledger =', start);
  if (start < 0 || end < 0) throw new Error('frozen_cases_anchor_mismatch');
  code = code.slice(0, start) + 'const journeys = ' + JSON.stringify(journeys) + ';\n' + smokeValidation.toString() + '\n' + code.slice(end);
  code = replace(code, "evaluation:'Real Intelligence Evaluation 1'", "evaluation:'Calculator reference smoke — three turns'");
  code = replace(code, "'Founder: Authorized. Proceed with Real Intelligence Evaluation 1 exactly as documented.'", "'Separate founder authorization required for this three-turn smoke execution.'");
  code = replace(code, 'modeledMicroUsd:50000, providerRequests:20', 'modeledMicroUsd:7500, providerRequests:6');
  code = replace(code, 'length>=20', 'length>=6', 2);
  code = replace(code, '>50000', '>7500', 2);
  code = replace(code, 'for(let i=0;i<10;i++)', 'for(let i=0;i<3;i++)');
  code = replace(code, 'headroomForAllTenTurns:feasibleTurns===10', 'headroomForAllPlannedTurns:feasibleTurns===3');
  code = replace(code, "ledger.status='running';save();", "stage='smoke_evaluation';ledger.status='running';save();");
  code = replace(code, 'const priorCount=ledger.providerAttempts.length,start=performance.now();', `const priorCount=ledger.providerAttempts.length,start=performance.now();
   const supplied=JSON.parse(body.input[0].content);
   activeTurn.providedEvidence=supplied.EVIDENCE||[];
   activeTurn.calculatorAvailable=body.tools.some(t=>t.name==='compare_stated_costs');`);
  code = replace(code, 'activeTurn.toolFeedback=feedback;', `activeTurn.toolFeedback=feedback;
     if(!feedback.error){
       const prior=ledger.providerAttempts.at(-1)?.tools?.find(t=>t.callId===item.call_id);
       let selected;try{selected=JSON.parse(prior?.arguments||'null');}catch{selected=null;}
       activeTurn.acceptedEvidenceIds=[selected?.baseline?.evidence_id,selected?.candidate?.evidence_id].filter(id=>typeof id==='string');
     }`);
  code = replace(code, 'entries.push({question:inputs.question,view:result.answer});', `turn.smokeValidation=smokeValidation(turn,attemptList,ji===0?ti:2);save();
     if(!turn.smokeValidation.passed)safeError('smoke_acceptance_'+turn.smokeValidation.reason);
     entries.push({question:inputs.question,view:result.answer});`);
  code = replace(code, "'fixed five journeys complete; no further requests'", "'three smoke turns complete; no further requests; qualitative founder review pending'");
  return { code, manifest: { source: SOURCE, harnessSha256: HARNESS_SHA256, receiptSha256: RECEIPT_SHA256,
    turns: 3, maxProviderAttempts: 6, maximumReservedMicroUsd: 7500, perTurnReservedMicroUsd: 2500, journeys } };
}

export function prepareSmoke(root) {
  const original = execFileSync('git', ['show', `${SOURCE}:scripts/assist-evaluation/real1.mjs`], { cwd: root, encoding: 'utf8' });
  if (fs.readFileSync(path.join(root, 'scripts/assist-evaluation/real1.mjs'), 'utf8') !== original) throw new Error('original_runner_modified');
  const bytes = execFileSync('git', ['show', `${SOURCE}:docs/product/decision-assistant/REAL_INTELLIGENCE_EVAL_1_RESUMED.json`], { cwd: root });
  const diff = execFileSync('git', ['diff', SOURCE, '--', 'functions/src', 'functions/package.json', 'functions/package-lock.json', 'functions/tsconfig.json', 'src/app/assist'], { cwd: root, encoding: 'utf8' });
  if (diff.trim()) throw new Error('frozen_product_mismatch');
  return buildSmokeHarness(original, bytes);
}

export function main(args, root = process.cwd()) {
  if (args.length === 1 && args[0] === '--check') {
    const prepared = prepareSmoke(root);
    const syntax = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: prepared.code, encoding: 'utf8', cwd: root });
    if (syntax.status !== 0) throw new Error('generated_harness_syntax');
    console.log(JSON.stringify({ ...prepared.manifest, status: 'ready_pending_founder_authorization', networkAccess: false,
      credentialAccess: false, providerRequests: 0, quotaReservations: 0, modeledApiSpend: 0 }, null, 2));
    return;
  }
  if (args.length !== 2 || !path.isAbsolute(args[0]) || args[1] !== '--founder-authorized') throw new Error('usage: calculator-smoke.mjs --check OR <new-absolute-output-dir> --founder-authorized (separate founder approval required)');
  if (fs.existsSync(args[0])) throw new Error('single_use_output_directory_exists');
  const prepared = prepareSmoke(root);
  // Repaired real1 credential/quota/transport path executes unchanged; no provider retry or product modification.
  const child = spawnSync(process.execPath, ['--input-type=module', '-', args[0], '--founder-authorized'], { input: prepared.code, cwd: root, stdio: ['pipe', 'inherit', 'inherit'] });
  if (child.error || child.status !== 0) throw new Error('smoke_harness_process_failed');
  const ledger = JSON.parse(fs.readFileSync(path.join(args[0], 'ledger.json'), 'utf8'));
  if (ledger.status !== 'completed') process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
