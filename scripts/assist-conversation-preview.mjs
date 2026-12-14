// Local-only UI test harness: mounts the existing Angular Companion with an injected scripted service.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import http from 'node:http';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {examples,replies} from '../e2e/support/conversation-first-fixtures.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),require=createRequire(import.meta.url),esbuild=require('esbuild'),sass=require('sass'),out=fs.mkdtempSync(path.join(os.tmpdir(),'ifm-conversation-preview-'));
const source=`import '@angular/compiler';import 'zone.js';import {bootstrapApplication} from '@angular/platform-browser';import {AssistComponent} from './src/app/assist/assist.component';import {AssistService} from './src/app/assist/assist.service';
const examples=${JSON.stringify(examples)},replies=${JSON.stringify(replies)};
window.previewCalls=[];
const respond = async (inputs, history = []) => {
  window.previewCalls.push({ inputs, history });
  const example = examples.find(item => item.question === (history[0]?.question ?? inputs.question));
  if (!example) return { state: 'ok', preview: 'simulated', answer: {
    route: 'answer', intent: 'other', understood: 'This is a scripted demo.',
    answer: ['Try one of the example questions to see how this demo works.'],
    question: null, points: [], recommendation: { verdict: null, depends_on: [] },
    to_check: [], follow_ups: [], removed: 0,
  } };
  const key = !history.length ? example.id
    : example.id === 'electricity' && inputs.question === 'I don’t know.' ? 'electricityUnsure'
    : example.id + 'Reply';
  return { state: 'ok', preview: 'simulated', answer: structuredClone(replies[key]) };
};
bootstrapApplication(AssistComponent,{providers:[{provide:AssistService,useValue:{researchEnabled:false,examples:async()=>examples,start:respond,followUp:respond}}]}).then(app=>setInterval(()=>app.tick(),100)).catch(console.error);`;
await esbuild.build({stdin:{contents:source,resolveDir:root,sourcefile:'local-conversation-preview.ts',loader:'ts'},outfile:path.join(out,'app.js'),bundle:true,format:'esm',platform:'browser',tsconfigRaw:{compilerOptions:{experimentalDecorators:true,useDefineForClassFields:false,target:'ES2022'}},plugins:[{name:'existing-angular-templates',setup(build){build.onLoad({filter:/src\/app\/assist\/.*\.ts$/},async args=>{let text=fs.readFileSync(args.path,'utf8');text=text.replace(/templateUrl:\s*'([^']+)'/g,(_,p)=>'template: '+JSON.stringify(fs.readFileSync(path.resolve(path.dirname(args.path),p),'utf8'))).replace(/styleUrls:\s*\['([^']+)'\]/g,(_,p)=>'styles: ['+JSON.stringify(sass.compile(path.resolve(path.dirname(args.path),p),{silenceDeprecations:['import']}).css)+']');return {contents:text,loader:'ts',resolveDir:path.dirname(args.path)};});}}]});
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ifYouMind local conversation demo</title><style>:root{--iy-editorial-font:"Instrument Serif",Georgia,serif}body{margin:0}</style></head><body><app-assist></app-assist><script type="module" src="/app.js"></script></body></html>';
http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;if(pathname==='/app.js'){res.setHeader('Content-Type','text/javascript');res.end(fs.readFileSync(path.join(out,'app.js')));return;}if(pathname.startsWith('/assets/')||pathname.startsWith('/fonts/')){const f=path.join(root,pathname.startsWith('/fonts/')?'public':'src',pathname);if(fs.existsSync(f)&&fs.statSync(f).isFile()){if(pathname.endsWith('.woff2'))res.setHeader('Content-Type','font/woff2');res.end(fs.readFileSync(f));return;}res.writeHead(404);res.end();return;}res.setHeader('Content-Type','text/html');res.end(html);}).listen(Number(process.env.CONVERSATION_PORT||4327),'127.0.0.1',()=>console.log('Scripted Companion preview: http://127.0.0.1:'+ (process.env.CONVERSATION_PORT||4327)));
