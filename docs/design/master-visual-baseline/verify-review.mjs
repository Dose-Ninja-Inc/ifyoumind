// Review-package integrity only. Never changes snapshots or runs/waives product assertions.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '../../..');
const m = JSON.parse(readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const tree = ref => execFileSync('git', ['rev-parse', ref + '^{tree}'], { cwd: root, encoding: 'utf8' }).trim();
assert.equal(m.reviewOnly, true); assert.equal(m.approval, 'pending');
assert.equal(tree(m.sourceSha), m.sourceTree); assert.equal(tree(m.artifactSourceSha), m.sourceTree);
assert.equal(m.entries.length, 32); assert.equal(new Set(m.entries.map(e => e.id)).size, 32);
assert.equal(new Set(m.entries.map(e => e.journey + '-' + e.project)).size, 14);
let historical = 0, held = 0;
for (const e of m.entries) {
  assert.equal(e.approval, 'pending'); assert.ok(!e.candidate.includes('..') && e.candidate.startsWith('candidates/'));
  const candidate = path.join(dir, e.candidate); assert.equal(hash(candidate), e.sha256, e.id);
  const bytes = readFileSync(candidate); assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16), e.width); assert.equal(bytes.readUInt32BE(20), e.height);
  assert.equal(e.width, m.viewports[e.project].width);
  assert.ok(existsSync(path.join(root, e.component)), e.component); assert.ok(existsSync(path.join(root, e.designReference)), e.designReference);
  if (e.historicalExpected) {
    historical++; assert.equal(hash(path.join(root, e.historicalExpected)), e.historicalExpectedSha256);
    assert.equal(e.classification, 'source_backed_design_candidate');
  } else {
    held++; assert.equal(e.capture, 'homepage-revealed'); assert.equal(e.classification, 'hold_capture_defect');
    assert.equal(existsSync(path.join(root, 'e2e/specs/visual-identity.spec.mjs-snapshots', e.id + '-linux.png')), false);
  }
}
assert.equal(historical, 30); assert.equal(held, 2);
const gallery = readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const [, link] of gallery.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (link.startsWith('#')) { assert.ok(gallery.includes('id="' + link.slice(1) + '"')); continue; }
  assert.ok(!/^https?:/.test(link), 'gallery must be offline');
  assert.ok(existsSync(path.resolve(dir, link)), link);
}
assert.equal((gallery.match(/<img /g) || []).length, 62);
const changed = execFileSync('git', ['diff', '--name-only', m.sourceSha, '--', '.'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const authorized = ['src/styles.scss', 'e2e/diagnostics/homepage-consent.mjs', '.github/workflows/visual-focused.yml'];
assert.ok(changed.every(p => p.startsWith('docs/design/master-visual-baseline/') || authorized.includes(p)), 'unrelated source/test/config change');
const priorStyles = execFileSync('git', ['show', m.sourceSha + ':src/styles.scss'], { cwd: root, encoding: 'utf8' });
assert.equal(readFileSync(path.join(root, 'src/styles.scss'), 'utf8'), priorStyles.replace('scroll-padding-bottom: var(--consent-banner-height, 0px);', 'scroll-padding-bottom: calc(var(--consent-banner-height, 0px) + 8px);'));

console.log('PASS: 32 original candidate hashes/dimensions; 30 unchanged historical baselines; 14 cases; two missing/held images; local gallery links; source/tree/scope integrity.');
