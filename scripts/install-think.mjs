// Install only the reviewed, browser-only Release 0 page at /think/. Never copies fonts (served from /fonts/)
// or anything outside an allowlist, and refuses a bundle that could reach a server, analytics or storage.
import {copyFile,mkdir,readdir,rm,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
export function allowedThinkAsset(name){return /^(?:index\.html|(?:main|polyfills|styles)-[A-Z0-9]+\.(?:js|css))$/.test(name);}
export async function checkThink(dir){
 const names=(await readdir(dir)).filter(name=>name!=='fonts');
 if(!names.includes('index.html')||names.some(name=>!allowedThinkAsset(name)))throw new Error('Unexpected Release 0 asset: '+names.join(', '));
 const html=await readFile(resolve(dir,'index.html'),'utf8');
 for(const required of ['<base href="/think/">',"connect-src 'none'",'noindex,nofollow','no-referrer','<app-think>'])if(!html.includes(required))throw new Error(`Release 0 boundary missing: ${required}`);
 for(const [,src] of html.matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g))if(!src.startsWith('/think/'))throw new Error('Release 0 asset outside /think/: '+src);
 for(const name of names.filter(name=>name.endsWith('.js'))){const body=await readFile(resolve(dir,name),'utf8');
  if(/firebase|googleapis|google-analytics|googletagmanager|gtag\(|cloudfunctions|api\.openai|anthropic|localStorage|sessionStorage|indexedDB|sendBeacon|fetch\(/.test(body))throw new Error(`Release 0 bundle reaches a provider or storage: ${name}`);}
 return names;
}
export async function installThink(destination='dist/ifyoumind-deploy/browser'){
 const source=resolve('dist/ifyoumind-think/browser');
 const names=await checkThink(source);
 const target=resolve(destination,'think');
 await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
 for(const name of names)await copyFile(resolve(source,name),resolve(target,name));
 console.log(`Installed ${names.length} allowlisted Release 0 assets at ${target}`);
}
if(import.meta.url===`file://${process.argv[1]}`)await installThink(process.argv[2]);
