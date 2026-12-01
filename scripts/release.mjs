import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const excluded = new Set(['node_modules', '.git', '__pycache__', '.pytest_cache', 'artifacts']);
const registry = 'rncs.modules.json';
const gitOptions = {cwd: root, windowsHide: true, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024};

function git(args) {
  return execFileSync('git', args, gitOptions);
}

function sourceEntries(commit) {
  return git(['ls-tree', '-r', '-z', '--full-tree', commit]).split('\0').filter(Boolean).flatMap(record => {
    const tab = record.indexOf('\t');
    const [, type, object] = record.slice(0, tab).split(' ');
    const file = record.slice(tab + 1);
    if (file.split('/').some(segment => excluded.has(segment))) return [];
    if (type !== 'blob') throw new Error(`RELEASE_GIT_OBJECT_UNSUPPORTED:${file}`);
    return [{file, object}];
  });
}

function readBatchOutput(stdout) {
  const chunks = stdout[Symbol.asyncIterator]();
  let buffer = Buffer.alloc(0);
  async function refill() {
    if (buffer.length !== 0) return;
    const next = await chunks.next();
    if (next.done) throw new Error('RELEASE_GIT_BATCH_TRUNCATED');
    buffer = next.value;
  }
  return {
    async header() {
      const parts = [];
      for (;;) {
        await refill();
        const end = buffer.indexOf(10);
        if (end !== -1) {
          parts.push(buffer.subarray(0, end));
          buffer = buffer.subarray(end + 1);
          return Buffer.concat(parts).toString('utf8');
        }
        parts.push(buffer);
        buffer = Buffer.alloc(0);
      }
    },
    async hash(size) {
      const hash = createHash('sha256');
      let remaining = size;
      while (remaining > 0) {
        await refill();
        const count = Math.min(remaining, buffer.length);
        hash.update(buffer.subarray(0, count));
        buffer = buffer.subarray(count);
        remaining -= count;
      }
      await refill();
      if (buffer[0] !== 10) throw new Error('RELEASE_GIT_BATCH_DELIMITER_INVALID');
      buffer = buffer.subarray(1);
      return hash.digest('hex');
    },
  };
}

async function hashCommittedFiles(entries) {
  const child = spawn('git', ['cat-file', '--batch'], {cwd: root, windowsHide: true, stdio: ['pipe', 'pipe', 'inherit']});
  const finished = new Promise(resolve => {
    child.once('error', resolve);
    child.once('close', code => resolve(code === 0 ? null : new Error(`RELEASE_GIT_BATCH_EXIT:${code}`)));
  });
  child.stdin.on('error', () => {});
  const input = entries.map(({object}) => `${object}\n`).join('');
  child.stdin.end(input);
  const reader = readBatchOutput(child.stdout);
  const files = [];
  try {
    for (const {file, object} of entries) {
      const [actual, type, length] = (await reader.header()).split(' ');
      const size = Number(length);
      if (actual !== object || type !== 'blob' || !Number.isSafeInteger(size) || size < 0) {
        throw new Error(`RELEASE_GIT_BATCH_HEADER_INVALID:${file}`);
      }
      files.push({path: file, size, sha256: await reader.hash(size)});
    }
    const failure = await finished;
    if (failure) throw failure;
    return files;
  } finally {
    if (child.exitCode === null) child.kill();
  }
}

function filesystemFiles(directory = root) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    if (excluded.has(entry.name)) return [];
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesystemFiles(target);
    const file = path.relative(root, target).split(path.sep).join('/');
    if (!entry.isFile() && !entry.isSymbolicLink()) throw new Error(`RELEASE_FILE_UNSUPPORTED:${file}`);
    const bytes = entry.isSymbolicLink() ? fs.readlinkSync(target, {encoding: 'buffer'}) : fs.readFileSync(target);
    return [{path: file, size: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex')}];
  });
}

const sourceCommit = fs.existsSync(path.join(root, '.git')) ? git(['rev-parse', '--verify', 'HEAD^{commit}']).trim() : null;
const registrySource = sourceCommit ? git(['show', `${sourceCommit}:${registry}`]) : fs.readFileSync(path.join(root, registry), 'utf8');
const files = sourceCommit ? await hashCommittedFiles(sourceEntries(sourceCommit)) : filesystemFiles();
files.sort((left, right) => Buffer.compare(Buffer.from(left.path), Buffer.from(right.path)));
const manifest = {
  format: 'rncs.unified-release-manifest.v0.1',
  suiteVersion: JSON.parse(registrySource).suiteVersion,
  inventory: sourceCommit ? 'git-tree' : 'filesystem',
  ...(sourceCommit ? {sourceCommit} : {}),
  fileCount: files.length,
  files,
};
const output = path.join(root, 'artifacts', 'RELEASE_MANIFEST.json');
const temporaryOutput = `${output}.${randomUUID()}.tmp`;
fs.mkdirSync(path.dirname(output), {recursive: true});
try {
  fs.writeFileSync(temporaryOutput, `${JSON.stringify(manifest, null, 2)}\n`, {flag: 'wx'});
  fs.renameSync(temporaryOutput, output);
} finally {
  fs.rmSync(temporaryOutput, {force: true});
}
console.log(JSON.stringify({fileCount: files.length, inventory: manifest.inventory, sourceCommit, manifest: 'artifacts/RELEASE_MANIFEST.json'}, null, 2));
