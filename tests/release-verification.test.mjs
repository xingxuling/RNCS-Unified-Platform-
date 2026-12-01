import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('release verification audits tracked source instead of local installed dependencies', () => {
  const result = spawnSync(process.execPath, ['scripts/verify-release.mjs'], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.valid, true);
  assert.equal(report.inventory, 'git-index');
  assert.deepEqual(report.banned, []);
  assert.deepEqual(report.duplicates, []);
});

test('release hashes committed bytes independently of worktree edits and staged files', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'rncs-source-release-'));
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const file = name => path.join(directory, name);
  const git = (...args) => execFileSync('git', args, {cwd: directory, encoding: 'utf8', windowsHide: true, stdio: 'pipe'}).trim();
  const manifest = () => {
    execFileSync(process.execPath, [file('scripts/release.mjs')], {cwd: directory});
    return JSON.parse(fs.readFileSync(file('artifacts/RELEASE_MANIFEST.json'), 'utf8'));
  };
  fs.mkdirSync(file('scripts'));
  fs.copyFileSync(path.join(root, 'scripts/release.mjs'), file('scripts/release.mjs'));
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.name', 'RNCS Test');
  git('config', 'user.email', 'test@example.invalid');
  fs.writeFileSync(file('rncs.modules.json'), '{"suiteVersion":"test.1"}\n');
  fs.writeFileSync(file('empty.txt'), '');
  const bytes = Buffer.from('RNCS\n\u0000'.repeat(100_000), 'utf8');
  fs.writeFileSync(file('scene.bin'), bytes);
  git('add', '.');
  git('commit', '-qm', 'Initial source');
  const commit = git('rev-parse', 'HEAD');
  const clean = manifest();
  fs.writeFileSync(file('scene.bin'), 'modified');
  fs.writeFileSync(file('rncs.modules.json'), '{"suiteVersion":"unreleased"}\n');
  fs.writeFileSync(file('staged.txt'), 'pending content');
  git('add', 'rncs.modules.json', 'staged.txt');
  fs.writeFileSync(file('local-only.env'), 'local content');
  assert.deepEqual(manifest(), clean);
  assert.equal(clean.inventory, 'git-tree');
  assert.equal(clean.sourceCommit, commit);
  assert.equal(clean.suiteVersion, 'test.1');
  assert.deepEqual(clean.files.map(entry => entry.path), ['empty.txt', 'rncs.modules.json', 'scene.bin', 'scripts/release.mjs']);
  for (const [name, contents] of [['empty.txt', Buffer.alloc(0)], ['scene.bin', bytes]]) {
    assert.deepEqual(clean.files.find(entry => entry.path === name), {
      path: name, size: contents.length, sha256: createHash('sha256').update(contents).digest('hex'),
    });
  }
});
