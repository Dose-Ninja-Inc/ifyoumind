import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

export async function serveConsumerJourney(output, expires, authorize, answer) {
  const root = resolve('dist/consumer-journey/browser');
  await stat(join(root, 'index.html'));
  if (expires <= Date.now()) throw new Error('local_review_identity_expired');

  const host = '127.0.0.1', port = 4337, authority = host + ':' + port, origin = 'http://' + authority;
  const capability = randomBytes(32).toString('hex');
  const expected = Buffer.from('Bearer ' + capability);
  const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
    '.css':'text/css; charset=utf-8', '.woff2':'font/woff2' };
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'");
    try {
      if (req.headers.host !== authority || Date.now() >= expires) return res.writeHead(403).end();
      if (req.method === 'POST' && ['/session', '/api/answer'].includes(req.url)) {
        const authorization = Buffer.from(req.headers.authorization ?? '');
        const valid = req.headers.origin === origin && authorization.length === expected.length &&
          timingSafeEqual(authorization, expected);
        if (!valid) return res.writeHead(403).end();
        if (req.url === '/session') {
          const noBody = !req.headers['transfer-encoding'] && (!req.headers['content-length'] || req.headers['content-length'] === '0');
          return res.writeHead(noBody && await authorize() ? 204 : 403).end();
        }
        if (req.headers['content-type'] !== 'application/json') return res.writeHead(400).end();
        if (!await authorize()) return res.writeHead(403).end();
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 24_576) return res.writeHead(413).end();
          chunks.push(chunk);
        }
        try {
          const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const allowed = ['question','context','pasted','consent','actionId','history'];
          if (!data || Array.isArray(data) || typeof data !== 'object' ||
              Object.keys(data).some(key=>!allowed.includes(key))) return res.writeHead(400).end();
          const result = await answer(data);
          return res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify(result));
        } catch (error) {
          return res.writeHead(error instanceof SyntaxError || error?.code === 'invalid-argument' ? 400 : 503).end();
        }
      }
      if (req.method !== 'GET') return res.writeHead(404).end();
      const pathname = decodeURIComponent(new URL(req.url, origin).pathname);
      const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      const type = types[extname(file)];
      if (!type || !file.startsWith(root + sep)) return res.writeHead(404).end();
      const content = await readFile(file);
      res.writeHead(200, { 'Content-Type': type }).end(content);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, host, done);
  });
  try {
    const launcher = join(output, 'OPEN_CONSUMER_JOURNEY.html');
    await writeFile(launcher, '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>ifYouMind founder review</title><a href="' +
      origin + '/#' + capability + '">Open the ifYouMind consumer journey</a></html>', { mode: 0o600 });
    console.log(JSON.stringify({ status:'consumer_journey_ready', origin, launcher, expiresAt:new Date(expires).toISOString() }));
    await new Promise(done => {
      const timer = setTimeout(() => server.close(), Math.max(0, expires - Date.now()));
      server.once('close', () => { clearTimeout(timer); done(); });
    });
  } finally {
    server.close();
  }
}
