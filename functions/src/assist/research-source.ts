/** Restricted independent document retrieval. HTTPS only, approved domains, pinned public DNS, bounded redirects.
 * No cookies/auth/private context, scripts, arbitrary HTTP ports, or provider-controlled network client.
 */
import { lookup } from 'node:dns/promises';
import { request } from 'node:https';
import { isIP } from 'node:net';
import { canonicalResearchSourceUrl } from './research-contract';
export interface PublicDocument { text: string; publishedOn: string | null; effectiveFrom: string | null; effectiveUntil: string | null }
export function publicAddress(ip: string) {
  if (isIP(ip) !== 4) return false; // Deliberately conservative: IPv6-only sources are unavailable, never bypassed.
  const [a, b] = ip.split('.').map(Number);
  return a > 0 && a < 224 && a !== 10 && a !== 127 && a !== 169 && a !== 192 && a !== 198 && a !== 203
    && !(a === 172 && b >= 16 && b <= 31) && !(a === 100 && b >= 64 && b <= 127);
}
export function documentText(html: string): PublicDocument {
  const published = html.match(/<meta\s+[^>]*(?:property|name)=["'](?:article:published_time|datePublished)["'][^>]*content=["'](\d{4}-\d{2}-\d{2})(?:T[^"']*)?["']/i)?.[1] ?? null;
  const dates: Record<string, string[]> = { datePublished: [], validFrom: [], validThrough: [], priceValidUntil: [] };
  const collect = (value: unknown, depth = 0): void => {
    if (!value || typeof value !== 'object' || depth > 8) return;
    for (const [key, item] of Object.entries(value)) {
      if (key in dates && typeof item === 'string' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(item)) dates[key].push(item.slice(0, 10));
      else if (item && typeof item === 'object') collect(item, depth + 1);
    }
  };
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    try { collect(JSON.parse(match[1])); } catch { /* Malformed metadata supplies no date. */ }
  }
  const publication = [...new Set([...(published ? [published] : []), ...dates.datePublished])];
  const until = [...dates.validThrough, ...dates.priceValidUntil].sort();
  const from = dates.validFrom.sort();
  const text = html.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|apos|lt|gt);/g, x => ({ '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' }[x]!))
    .replace(/&#(\d{1,6});/g, (_, n) => Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : '').replace(/\s+/g, ' ').trim();
  return { text, publishedOn: publication.length === 1 ? publication[0] : null, effectiveFrom: from.at(-1) ?? null, effectiveUntil: until[0] ?? null };
}
export const PUBLIC_SOURCE_LIMITS = { responseBytes: 262_144, aggregateBytes: 1_048_576 } as const;
export interface PublicSourceTransport { lookup: (host: string) => Promise<{ address: string }[]>; request: typeof request }
const sourceTransport: PublicSourceTransport = { lookup: host => lookup(host, { all: true, family: 4 }), request };
export async function retrievePublicDocument(url: string, domains: readonly string[], signal: AbortSignal, redirects = 0, transport = sourceTransport, budget = { remainingBytes: PUBLIC_SOURCE_LIMITS.aggregateBytes as number }): Promise<PublicDocument> {
  const canonical = canonicalResearchSourceUrl(url, domains);
  if (!canonical || signal.aborted || redirects > 1 || !Number.isSafeInteger(budget.remainingBytes) || budget.remainingBytes <= 0 || budget.remainingBytes > PUBLIC_SOURCE_LIMITS.aggregateBytes) throw new Error('source blocked');
  const u = new URL(canonical), answers = await transport.lookup(u.hostname);
  if (!answers.length || answers.some(a => !publicAddress(a.address)) || signal.aborted) throw new Error('source DNS');
  const response = await new Promise<{ status: number; location?: string; type: string; body: string }>((resolve, reject) => {
    const req = transport.request(u, { method: 'GET', family: 4, signal, timeout: 4000, headers: { Accept: 'text/html,text/plain', 'User-Agent': 'ifYouMind-source-verifier/1' },
      lookup: (_host, _options, callback) => callback(null, answers[0].address, 4) }, res => {
      const chunks: Buffer[] = []; let size = 0;
      res.on('data', chunk => { size += chunk.length; budget.remainingBytes -= chunk.length; if (size > PUBLIC_SOURCE_LIMITS.responseBytes || budget.remainingBytes < 0) { req.destroy(new Error('source size')); return; } chunks.push(chunk); });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, location: res.headers.location, type: res.headers['content-type'] ?? '', body: Buffer.concat(chunks).toString('utf8') }));
      res.on('error', reject);
    });
    req.on('error', reject); req.on('timeout', () => req.destroy(new Error('source timeout'))); req.end();
  });
  if (response.status >= 300 && response.status < 400 && response.location) return retrievePublicDocument(new URL(response.location, url).href, domains, signal, redirects + 1, transport, budget);
  if (response.status !== 200 || !/^text\/(?:html|plain)(?:;|$)/i.test(response.type)) throw new Error('source inaccessible');
  const doc = documentText(response.body);
  if (!doc.text.length || doc.text.length > 20_000) throw new Error('source text bounds');
  return doc;
}
