// Local-only server for the Release 0 build, at the same path Hosting uses (/think/). No backend or proxy.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
const root = resolve('dist/ifyoumind-think/browser');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.txt': 'text/plain', '.png': 'image/png' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    if (url.pathname === '/' || url.pathname === '/think') { res.writeHead(301, { location: '/think/' }); res.end(); return; }
    const base = root;
    let rel = url.pathname.startsWith('/think/') ? url.pathname.slice('/think'.length) : url.pathname.startsWith('/fonts/') ? url.pathname : null;
    if (rel === null) { res.writeHead(404); res.end('Not found'); return; }
    if (rel === '/') rel = '/index.html';
    const target = resolve(base, '.' + decodeURIComponent(rel));
    if (!target.startsWith(base + '/')) { res.writeHead(404); res.end(); return; }
    const data = await readFile(target);
    res.writeHead(200, { 'content-type': types[extname(target)] || 'application/octet-stream', 'cache-control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(Number(process.argv[2] || 4317), '127.0.0.1', () => console.log('Release 0 preview at http://127.0.0.1:' + (process.argv[2] || 4317) + '/think/'));
