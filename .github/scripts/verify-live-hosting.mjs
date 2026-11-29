// After a Hosting deploy: every built file must be served byte-for-byte by the live site. Catches stale or partial
// uploads (for example a Firebase CLI hash cache reusing old files). Usage: node verify-live-hosting.mjs <dir> <origin> <tag>
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const [dir, origin, tag] = process.argv.slice(2);
if (!dir || !origin || !tag) { console.error('usage: verify-live-hosting.mjs <dir> <origin> <tag>'); process.exit(2); }
async function walk(d) { const out = []; for (const e of await readdir(d, { withFileTypes: true })) { if (e.name.startsWith('.')) continue; const p = join(d, e.name); out.push(...(e.isDirectory() ? await walk(p) : [p])); } return out; }
/** Public URL for a built file under Hosting's cleanUrls. */
export function urlPath(file) {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return '/' + file.slice(0, -'index.html'.length);
  if (file.endsWith('.html')) return '/' + file.slice(0, -'.html'.length);
  return '/' + file;
}
const sha = b => createHash('sha256').update(b).digest('hex');
const files = (await walk(dir)).map(p => relative(dir, p)).sort();
let pending = files;
for (let attempt = 1; attempt <= 6 && pending.length; attempt++) {
  if (attempt > 1) await new Promise(r => setTimeout(r, 15000));
  const still = [];
  for (const file of pending) {
    const res = await fetch(`${origin}${urlPath(file)}?v=${encodeURIComponent(tag)}`, { redirect: 'follow' });
    const served = res.ok ? sha(Buffer.from(await res.arrayBuffer())) : `HTTP ${res.status}`;
    if (served !== sha(await readFile(join(dir, file)))) still.push(file);
  }
  console.log(`attempt ${attempt}: ${files.length - still.length}/${files.length} served files match the build`);
  pending = still;
}
if (pending.length) { console.error('::error::Live site does not serve the built files: ' + pending.join(', ')); process.exit(1); }
console.log(`OK: all ${files.length} built files are served exactly by ${origin}`);
