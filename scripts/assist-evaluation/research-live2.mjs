// Reuse Evaluation 1 verbatim in memory; change only the frozen source and receipt label.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
const root=process.cwd(),out=process.argv[2];
if(!out||!path.isAbsolute(out)||process.argv[3]!=='--founder-authorized'||fs.existsSync(out))throw Error('new absolute receipt directory and founder authorization required');
const file='scripts/assist-evaluation/research-live1.mjs';
let code=execFileSync('git',['show','c8d05e6844853cc5303c7d7aa09912901e1fc317:'+file],{cwd:root,encoding:'utf8'});
if(fs.readFileSync(path.join(root,file),'utf8')!==code)throw Error('original evaluation harness changed');
function replace(from,to){if(code.split(from).length!==2)throw Error('frozen harness anchor mismatch');code=code.replace(from,to);}
replace("SOURCE='c3bdc08b03e5b616e1347df9e975a03342c78f48'","SOURCE='b8946b150648eeb9a410a23e51f2887a50b5f109'");
replace("evaluation:'Controlled Live Research Evaluation 1'","evaluation:'Controlled Live Research Evaluation 2'");
replace('ifyoumind-research-live1-source-','ifyoumind-research-live2-source-');
const result=spawnSync(process.execPath,['--input-type=module','-',out,'--founder-authorized'],{cwd:root,input:code,stdio:['pipe','inherit','inherit']});
if(result.error)throw Error('evaluation child failed');process.exitCode=result.status??1;
