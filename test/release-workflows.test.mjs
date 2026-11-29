// Release automation boundaries: routine pushes may deploy Hosting only; the backend needs a manual, authorized run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const hosting = read('.github/workflows/firebase-hosting.yml');
const backend = read('.github/workflows/firebase-production.yml');
const triggers = yml => yml.slice(yml.indexOf('\non:'), yml.indexOf('\nconcurrency:'));
const deployCommands = yml => [...yml.matchAll(/firebase-tools@[\d.]+ deploy[\s\S]*?(?:\n\s*\n|\n\s{6}- name:|$)/g)].map(m => m[0]);

test('the automatic workflow deploys Hosting only, from master, after verifying exactly what it deploys', () => {
  const cmds = deployCommands(hosting);
  assert.equal(cmds.length, 1);
  assert.match(cmds[0], /--only hosting --project ifyoumind-473fe/);
  assert.doesNotMatch(hosting, /functions:|firestore:|storage[,"]|--only "?hosting,/);
  assert.match(hosting, /if: github\.ref == 'refs\/heads\/master' && \(github\.event_name == 'push' \|\| github\.event_name == 'workflow_dispatch'\)/);
  assert.match(triggers(hosting), /push:\n\s+branches: \[master\]/);
  assert.match(hosting, /bash \.github\/scripts\/release-guard\.sh/);
  assert.match(hosting, /rm -rf dist \.firebase/);
  assert.match(hosting, /sha256sum -c --quiet/);
  assert.match(hosting, /verify-live-hosting\.mjs/);
  assert.match(hosting, /cancel-in-progress: false/);
  // Workflow, docs, test and backend-only changes never redeploy the site.
  for (const p of ['.github/**', 'docs/**', 'test/**', 'functions/**', 'firestore.rules', 'storage.rules', 'release-artifacts/**', '.firebase/**'])
    assert.ok(hosting.includes(`- '${p}'`), p);
});

test('the backend workflow never runs automatically and never deploys Hosting', () => {
  const on = triggers(backend);
  assert.doesNotMatch(on, /\bpush:|pull_request|schedule|workflow_run/);
  assert.match(on, /workflow_dispatch:\n\s+inputs:\n\s+confirm_sha:/);
  assert.match(backend, /\[ "\$CONFIRM_SHA" = "\$GITHUB_SHA" \]/);
  assert.match(backend, /if: github\.ref == 'refs\/heads\/master'/);
  const cmds = deployCommands(backend);
  assert.equal(cmds.length, 1);
  assert.doesNotMatch(cmds[0], /hosting/);
  assert.match(cmds[0], /--only "firestore:rules,firestore:indexes,storage,functions:/);
  assert.match(backend, /SUBSCRIPTION_ENROLLMENT: ''/, 'dormant enrollment stays forced empty');
  assert.match(backend, /bash \.github\/scripts\/release-guard\.sh/);
});

test('no other workflow deploys to Firebase', () => {
  for (const name of ['authenticated-qa.yml', 'launch-build-check.yml']) {
    const p = '.github/workflows/' + name;
    if (existsSync(new URL('../' + p, import.meta.url))) assert.doesNotMatch(read(p), /firebase-tools[^\n]*deploy|firebase deploy/, name);
  }
});

test('Firebase CLI hash caches are ignored and never tracked', () => {
  assert.match(read('.gitignore'), /^\.firebase\/$/m);
  const tracked = execFileSync('git', ['ls-files', '.firebase'], { cwd: new URL('..', import.meta.url) }).toString().trim();
  assert.equal(tracked, '');
});

test('LIVE_SOURCE names a full commit', () => {
  assert.match(read('release-artifacts/LIVE_SOURCE').trim(), /^[0-9a-f]{40}$/);
});
