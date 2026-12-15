// Founder-approved two-turn evaluation only. Reuses the existing real1 credential,
// source archive, provider transport and receipt path; never deploys or activates research.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const ROOT = process.cwd();
const SOURCE = 'a24101a510a4baac24a8251ce6251c7d371426e0';
const HARNESS_SHA256 = '52dc127e32d920dd342804f0815b3bbc2bb618aa3d538a9834091278ee252a61';
const sha = value => createHash('sha256').update(value).digest('hex');
const replace = (code, from, to, count = 1) => {
  if (code.split(from).length - 1 !== count) throw Error('frozen_harness_anchor_mismatch');
  return code.split(from).join(to);
};
const original = fs.readFileSync(path.join(ROOT, 'scripts/assist-evaluation/real1.mjs'), 'utf8');
if (sha(original) !== HARNESS_SHA256) throw Error('frozen_harness_mismatch');
const diff = execFileSync('git', ['diff', SOURCE, '--', 'functions/src', 'functions/package.json', 'functions/package-lock.json', 'functions/tsconfig.json', 'src/app/assist'], { cwd: ROOT, encoding: 'utf8' });
if (diff.trim()) throw Error('frozen_product_mismatch');
const journeys = [{ name: 'Coworking — natural travel follow-up', context: '', questions: ['What is the best coworking company?', 'while traveling?'] }];
let code = replace(original, "SOURCE = '5249038c71b6424f6c6002af428f534afc90e6f6'", `SOURCE = '${SOURCE}'`);
const a = code.indexOf('const journeys = ['), b = code.indexOf('\nconst ledger =', a);
if (a < 0 || b < 0) throw Error('frozen_cases_anchor_mismatch');
code = code.slice(0, a) + 'const journeys = ' + JSON.stringify(journeys) + ';\n' + code.slice(b);
code = replace(code, "evaluation:'Real Intelligence Evaluation 1'", "evaluation:'Consumer reset — two-turn coworking evaluation'");
code = replace(code, "'Founder authorized credential repair and one unpaid preflight only; paid resumption requires separate authorization.'", "'Unpaid credential and weighted-quota preflight.'");
code = replace(code, "'Founder: Authorized. Proceed with Real Intelligence Evaluation 1 exactly as documented.'", "'Founder approved the bounded two-turn evaluation on 2026-12-15; no research or deployment.'");
code = replace(code, 'modeledMicroUsd:50000, providerRequests:20', 'modeledMicroUsd:5000, providerRequests:4');
code = replace(code, 'length>=20', 'length>=4', 2);
code = replace(code, '>50000', '>5000', 2);
code = replace(code, "R=frozenRequire('./lib/assist/assist-request.js');", "R=frozenRequire('./lib/assist/assist-request.js'), W=frozenRequire('./lib/assist/research-quota.js');");
code = replace(code, 'monthCount:gd.monthCount,userDay:ud.day,userCount:ud.count', 'monthCount:gd.monthCount,reservedMicroUsd:gd.reservedMicroUsd,quotaVersion:gd.quotaVersion,userDay:ud.day,userCount:ud.count');
code = replace(code, 'for(let i=0;i<10;i++)', 'for(let i=0;i<2;i++)');
code = replace(code, 'R.nextAssistQuota(projected,now,allowance)', "W.nextWeightedQuota(projected,now,allowance===R.ASSIST_QUOTA.founderDay,'ordinary')");
code = replace(code, 'headroomForAllTenTurns:feasibleTurns===10', 'headroomForBothTurns:feasibleTurns===2');
code = replace(code, "if(!feasibleTurns)safeError('existing_quota_no_headroom');", "if(feasibleTurns!==2)safeError('existing_quota_insufficient_for_both_turns');");
code = replace(code, "body.tools.some(t=>t.name!=='compare_stated_costs')", 'body.tools.length!==0');
code = replace(code, 'const history=historyToSend(turns),start=performance.now();', `if(ti===1&&turns.at(-1)?.asked)turns[turns.length-1].replying=true;
     const history=historyToSend(turns),start=performance.now();
     const actionId='consumer-reset-coworking-337dd5d-t'+(ti+1);
     turn.replying=!!history.at(-1)?.replying;save();`);
code = replace(code, "data:{consent:'decision-assistant-v1',...inputs", "data:{consent:'decision-assistant-v1',actionId,...inputs");
code = replace(code, 'reserve:async id=>{', 'reserve:async (id,reservationId)=>{');
code = replace(code, 'const ok=await R.reserveAssist(id);', "if(reservationId!==actionId)safeError('reservation_id_mismatch');const ok=await R.reserveAssist(id,new Date(),reservationId);");
code = replace(code, "if(result.state!=='ok'||!result.answer)", "if(result.state!=='ok'||!result.answer||result.answer.route!=='answer'||!result.answer.answer?.length||result.answer.removed!==0)");
code = replace(code, "safeError(`evaluation_stopped_${result.state}`);", "safeError(result.state==='ok'?'unusable_or_filtered_answer':`evaluation_stopped_${result.state}`);");
code = replace(code, "if(attemptList.some(a=>a.status!=='response_received'||a.inputTokens===null))", "if(!attemptList.length||attemptList.length>2||attemptList.some(a=>a.status!=='response_received'||a.inputTokens===null||a.outputTokens===null||a.tools?.length||typeof a.returnedModel!=='string'||!/^gpt-6-luna(?:-|$)/.test(a.returnedModel)))");
code = replace(code, "'fixed five journeys complete; no further requests'", "'two coworking turns complete; founder usefulness review pending'");
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--check') {
  const result = spawnSync(process.execPath, ['--check','--input-type=module'], { input: code, encoding:'utf8' });
  if (result.status !== 0) throw Error('generated_harness_syntax');
  console.log(JSON.stringify({status:'offline_preparation_passed',source:SOURCE,journeys,maxProviderAttempts:4,maximumReservedMicroUsd:5000,research:false,providerRequests:0},null,2));
} else {
  if (args.length !== 2 || !path.isAbsolute(args[0]) || !['--preflight-only','--founder-authorized'].includes(args[1])) throw Error('Use --check or <new-absolute-output-dir> --preflight-only|--founder-authorized');
  if (fs.existsSync(args[0])) throw Error('single_use_output_directory_exists');
  // Stop before source compilation/secret reads if this execution environment lacks its existing CLI identity.
  const require = createRequire(path.join(ROOT,'package.json'));
  if (!require('firebase-tools/lib/auth.js').getGlobalDefaultAccount()?.tokens?.refresh_token) throw Error('existing_firebase_login_unavailable');
  const child = spawnSync(process.execPath,['--input-type=module','-',...args],{input:code,cwd:ROOT,stdio:['pipe','inherit','inherit']});
  if (child.error||child.status!==0) throw Error('evaluation_process_failed');
  const ledger = JSON.parse(fs.readFileSync(path.join(args[0],'ledger.json'),'utf8'));
  if (ledger.status !== (args[1]==='--preflight-only'?'preflight_passed':'completed')) process.exitCode=1;
}
