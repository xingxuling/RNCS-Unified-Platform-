import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import fs from 'node:fs';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {ensureSpatialWorkspace, normalizeSequence, UnifiedManufacturingSession} from '@taowind/reality-studio-native';
import {createSpatialShowcaseScene} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {normalizeBuildRequest,buildProject,verifyBuild,verifyTarget,createBuildGraph,readJson,createBuildIdentity,verifySeal} from '../src/index.mjs';
import {seal, sha256File, writeJson} from '../src/canonical.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),projectFile=path.join(root,'examples','冰境试炼.unified-project.json'),project=readJson(projectFile);
function dir(){return fs.mkdtempSync(path.join(os.tmpdir(),'reality-build-'));}
function req(out,targets=['web-single']){return normalizeBuildRequest({project_file:projectFile,output_dir:out,targets,app:{app_id:'com.taowind.testgame',title:'测试游戏',version_name:'1.0.0',version_code:1},build_time:'2026-07-01T00:00:00.000Z'});}
test('构建图可验证',()=>{const r=req(dir()),id=createBuildIdentity(r,project),g=createBuildGraph(r,project,id);assert.ok(verifySeal(g,'graph_root'))});
test('构建图从验证开始',()=>{const r=req(dir()),g=createBuildGraph(r,project,createBuildIdentity(r,project));assert.equal(g.nodes[0].id,'validate')});
test('构建图包含能力预检',()=>{const r=req(dir()),g=createBuildGraph(r,project,createBuildIdentity(r,project));assert.equal(g.nodes[1].id,'preflight');assert.deepEqual(g.nodes[2].depends_on,['preflight'])});
test('构建图以收据结束',()=>{const r=req(dir()),g=createBuildGraph(r,project,createBuildIdentity(r,project));assert.equal(g.nodes.at(-1).id,'receipt')});
test('单目标构建成功',()=>{const out=dir(),b=buildProject(req(out));assert.equal(b.status,'built');assert.equal(b.targets.length,1)});
test('多目标构建成功',()=>{const out=dir(),b=buildProject(req(out,['web-release','web-single','windows-portable','android-project']));assert.equal(b.targets.length,4)});
test('构建后自校验成功',()=>{const out=dir();buildProject(req(out));assert.equal(verifyBuild(out).valid,true)});
test('第二次构建命中缓存',()=>{const out=dir(),r=req(out);buildProject(r);assert.equal(buildProject(r).cache_hit,true)});
test('构建收据可验证',()=>{const out=dir();buildProject(req(out));assert.ok(verifySeal(readJson(path.join(out,'build-receipt.json')),'receipt_root'))});
test('核心文件被记录',()=>{const out=dir(),b=buildProject(req(out));assert.ok(b.core_files.length>=12);assert.ok(b.core_files.some(file=>file.path==='runtime-evidence.json'));assert.ok(b.core_files.some(file=>file.path==='spatial-runtime.manifest.json'));assert.ok(fs.existsSync(path.join(out,'spatial-snapshot.json')))});
test('能力预检被保留',()=>{const out=dir();buildProject(req(out));const p=readJson(path.join(out,'build-preflight.json'));assert.equal(p.status,'ready');assert.ok(verifySeal(p,'preflight_root'))});
test('资产清单被保留',()=>{const out=dir();buildProject(req(out));assert.ok(fs.existsSync(path.join(out,'asset-manifest.json')))});
test('临时烘焙目录会清理',()=>{const out=dir();buildProject(req(out));assert.equal(fs.existsSync(path.join(out,'_bake')),false)});
test('篡改目标文件会被发现',()=>{const out=dir();buildProject(req(out));const f=fs.readdirSync(path.join(out,'web-single')).find(x=>x.endsWith('.html'));fs.appendFileSync(path.join(out,'web-single',f),'tamper');assert.equal(verifyBuild(out).valid,false)});
test('篡改核心文件会被发现',()=>{const out=dir();buildProject(req(out));fs.appendFileSync(path.join(out,'asset-manifest.json'),'x');assert.ok(verifyBuild(out).errors.some(x=>x.code==='CORE_FILE_HASH_MISMATCH'))});
test('缺失收据会失败',()=>assert.equal(verifyBuild(dir()).valid,false));
test('the CLI compiles and builds a saved Studio sequence on its active RSR clock', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const source = ensureSpatialWorkspace(project);
  source.spatial3d.worlds[source.spatial3d.active_world_id].stepHz = 30;
  source.sequencer = normalizeSequence({sequence_id: 'sequence:cli', duration: .2, tracks: [
    {track_id: 'camera', type: 'camera', clips: [{clip_id: 'shot', start: .1, duration: .1, payload: {camera_id: 'camera:cli'}}]},
    {track_id: 'actor', type: 'animation', clips: [{clip_id: 'move', start: .1, duration: .1}]},
    {track_id: 'audio', type: 'audio', clips: [{clip_id: 'sound', start: .1, duration: 0, payload: {cue_id: 'sequence.cli'}}]},
  ]});
  const studio = new UnifiedManufacturingSession(source);
  const asset = Object.values(studio.project.assets.registry).find(record => record.files?.some(file => file.mime === 'audio/wav'));
  studio.setAudioCueBinding({cueId: 'sequence.cli', assetId: asset.asset_id});
  const scene = createSpatialShowcaseScene();
  scene.cameras.push({...scene.cameras[0], id: 'camera:cli'});
  const actor = scene.nodes.find(node => node.id === 'cube-a');
  scene.animations = [{id: 'vsr:move', duration: 1, channels: [
    {nodeId: actor.id, path: 'translation', times: [0, 1], values: [[0, 0, 0], [0, 1, 0]]},
  ]}];
  fs.cpSync(path.join(path.dirname(projectFile), 'assets'), path.join(directory, 'assets'), {recursive: true});
  const authoredProjectFile = path.join(directory, 'studio.json');
  const sceneFile = path.join(directory, 'scene.json');
  const bindingsFile = path.join(directory, 'animation-bindings.json');
  const candidateFile = path.join(directory, 'candidate.json');
  writeJson(authoredProjectFile, studio.project);
  writeJson(sceneFile, scene);
  writeJson(bindingsFile, [{track_id: 'actor', sequence_clip_id: 'move', clip_id: 'vsr:move'}]);
  const cli = (...args) => execFileSync(process.execPath, [path.join(root, 'src', 'cli.mjs'), ...args], {encoding: 'utf8'});
  const result = cli('compile-sequence', '--project', authoredProjectFile, '--scene', sceneFile,
    '--camera', '--audio', '--animation-bindings', bindingsFile);
  fs.writeFileSync(candidateFile, result);
  const {presentation} = JSON.parse(result);
  assert.equal(presentation.sequence_camera_playback.step_hz, 30);
  assert.equal(presentation.sequence_animation_playback.step_hz, 30);
  assert.equal(presentation.sequence_audio_playback.step_hz, 30);
  assert.equal(presentation.sequence_audio_playback.events[0].tick, 3);
  const output = path.join(directory, 'output');
  const build = JSON.parse(cli('build', '--project', authoredProjectFile, '--presentation-candidate', candidateFile,
    '--out', output, '--targets', 'web-release', '--title', 'Studio Sequence CLI'));
  assert.equal(build.verification.valid, true);
  assert.equal(verifyBuild(output).valid, true);
  assert.equal(readJson(path.join(output, 'spatial-initial-snapshot.json')).stepHz, 30);
  const evidence = readJson(path.join(output, 'runtime-evidence.json'));
  assert.equal(evidence.presentation_sequence_audio_playback_root, presentation.sequence_audio_playback.playback_root);
});

test('a verified export owns its files even when temporary external copies have matching bytes', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const output = path.join(directory, 'output');
  buildProject(req(output, ['web-release']));
  const checks = [
    ['web-release/index.html', 'FILE_NOT_REGULAR'],
    ['asset-manifest.json', 'CORE_FILE_NOT_REGULAR'],
    ['build-receipt.json', 'BUILD_ARTIFACT_NOT_REGULAR_FILE'],
  ];
  for (const [relativePath, code] of checks) {
    const file = path.join(output, relativePath);
    const detached = path.join(directory, path.basename(file));
    const link = `${file}.test-link`;
    fs.copyFileSync(file, detached);
    try { fs.symlinkSync(detached, link, 'file'); }
    catch (error) {
      if (process.platform === 'win32' && error.code === 'EPERM') return t.skip('Windows symbolic link privileges unavailable');
      throw error;
    }
    fs.rmSync(file);
    fs.renameSync(link, file);
    const verification = verifyBuild(output);
    assert.equal(verification.valid, false);
    assert.ok(verification.errors.some(problem => problem.code === code));
    fs.rmSync(file);
    fs.copyFileSync(detached, file);
  }
  assert.equal(verifyBuild(output).valid, true);
});

test('target receipts use portable relative paths', t => {
  const output = dir();
  t.after(() => fs.rmSync(output, { recursive: true, force: true }));
  buildProject(req(output, ['web-release']));
  const target = path.join(output, 'web-release');
  const receiptFile = path.join(target, 'target-receipt.json');
  const receipt = readJson(receiptFile);
  const entry = receipt.files.find(file => file.path === 'index.html');
  entry.path = 'unused/../index.html';
  writeJson(receiptFile, seal(receipt, 'target_root'));
  assert.ok(verifyTarget(target).errors.some(problem => problem.code === 'FILE_PATH_INVALID'));
});

test('a target receipt must include the packaged entry point even after a manifest refresh', t => {
  const output = dir();
  t.after(() => fs.rmSync(output, { recursive: true, force: true }));
  buildProject(req(output, ['web-release']));
  const target = path.join(output, 'web-release');
  const receiptFile = path.join(target, 'target-receipt.json');
  const receipt = readJson(receiptFile);
  receipt.files = receipt.files.filter(file => file.path !== 'index.html');
  fs.rmSync(path.join(target, 'index.html'));
  writeJson(receiptFile, seal(receipt, 'target_root'));
  const verification = verifyTarget(target);
  assert.equal(verification.valid, false);
  assert.ok(verification.errors.some(problem => problem.code === 'TARGET_ENTRYPOINT_NOT_LISTED' && problem.path === 'index.html'));
});

test('不同输出目录目标根一致',()=>{const a=buildProject(req(dir())),b=buildProject(req(dir()));assert.equal(a.targets[0].target_root,b.targets[0].target_root)});
test('不同输出目录构建键一致',()=>{const a=buildProject(req(dir())),b=buildProject(req(dir()));assert.equal(a.build_key,b.build_key)});
test('请求根可因路径不同而不同',()=>{const a=req(dir()),b=req(dir());assert.notEqual(a.request_root,b.request_root)});
test('语义请求根不受路径影响',()=>{const a=buildProject(req(dir())),b=buildProject(req(dir()));assert.equal(a.semantic_request_root,b.semantic_request_root)});
test('构建指标不进入确定性根',()=>{const out=dir(),b=buildProject(req(out));const before=b.receipt_root;const m=path.join(out,'build-metrics.json');fs.writeFileSync(m,'{}');assert.equal(verifyBuild(out).receipt.receipt_root,before)});
test('项目不存在时拒绝',()=>{const r=normalizeBuildRequest({project_file:path.join(dir(),'missing.json'),output_dir:dir(),targets:['web-single'],app:{app_id:'com.taowind.x',title:'x'}});assert.throws(()=>buildProject(r),/PROJECT_FILE_NOT_FOUND/)});

test('a failed asset bake preserves the last verified build and a successful retry replaces it', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const output = path.join(directory, 'output');
  const request = req(output, ['web-release', 'replay-bundle']);
  const original = buildProject(request);
  const receipt = fs.readFileSync(path.join(output, 'build-receipt.json'));
  const projectWithoutAssets = path.join(directory, 'project.json');
  fs.copyFileSync(projectFile, projectWithoutAssets);
  const bad = normalizeBuildRequest({...request, project_file: projectWithoutAssets, policy: {...request.policy, missing_asset: 'error'}});
  assert.throws(() => buildProject(bad), /ASSET_BAKE_FAILED/);
  assert.deepEqual(fs.readFileSync(path.join(output, 'build-receipt.json')), receipt);
  assert.equal(verifyBuild(output).valid, true);
  assert.equal(buildProject(request).cache_hit, true);

  const next = buildProject(req(output, ['web-single']));
  assert.equal(next.output_dir, output);
  assert.notEqual(next.receipt_root, original.receipt_root);
  assert.equal(verifyBuild(output).valid, true);
  assert.equal(fs.existsSync(path.join(output, 'web-release')), false);
  assert.deepEqual(fs.readdirSync(directory).sort(), ['output', 'project.json']);
});

test('failed installation restores the previous verified output', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const output = path.join(directory, 'output');
  const original = buildProject(req(output));
  const rename = fs.renameSync;
  t.mock.method(fs, 'renameSync', (source, destination) => {
    if (destination === output && path.basename(source) === 'staged') {
      throw Object.assign(new Error('fixture refused replacement rename'), {code: 'EACCES'});
    }
    return rename(source, destination);
  });
  assert.throws(() => buildProject(req(output, ['web-release'])), {code: 'EACCES'});
  const verified = verifyBuild(output);
  assert.equal(verified.valid, true);
  assert.equal(verified.receipt.receipt_root, original.receipt_root);
  assert.deepEqual(fs.readdirSync(directory), ['output']);
});

test('the project file cannot be inside the replacement output', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const source = path.join(directory, 'project.json');
  fs.copyFileSync(projectFile, source);
  const original = fs.readFileSync(source);
  const request = normalizeBuildRequest({...req(directory), project_file: source});
  assert.throws(() => buildProject(request), {code: 'BUILD_OUTPUT_CONTAINS_SOURCE'});
  assert.deepEqual(fs.readFileSync(source), original);
});

test('a malformed build document is reported and rebuilt as a cache miss', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const request = req(directory);
  const original = buildProject(request);
  for (const [name, contents] of [
    ['build-receipt.json', '{"build_id":'],
    ['runtime-evidence.json', 'null'],
    [path.join('web-single', 'target-receipt.json'), '[]'],
  ]) {
    const file = path.join(directory, name);
    fs.writeFileSync(file, contents);
    const report = verifyBuild(directory);
    assert.equal(report.valid, false);
    assert.ok(report.errors.some(error => error.code === 'BUILD_ARTIFACT_JSON_INVALID' && error.path === file));
    const rebuilt = buildProject(request);
    assert.equal(rebuilt.cache_hit, false);
    assert.equal(rebuilt.receipt_root, original.receipt_root);
    assert.equal(verifyBuild(directory).valid, true);
  }
});

test('a changed browser runtime invalidates the build cache without changing the project identity', t => {
  const output = dir();
  t.after(() => fs.rmSync(output, {recursive: true, force: true}));
  const request = req(output, ['web-release', 'web-single']);
  const before = buildProject(request);
  const marker = '// build cache test runtime revision';
  const readFile = fs.readFileSync;
  t.mock.method(fs, 'readFileSync', (file, options) => {
    const data = readFile(file, options);
    return typeof file === 'string' && path.basename(file) === 'vsr-spatial-browser.js' && typeof data === 'string'
      ? `${data}\n${marker}\n` : data;
  });
  const after = buildProject(request);
  assert.equal(after.cache_hit, false);
  assert.equal(after.build_id, before.build_id);
  assert.equal(after.semantic_request_root, before.semantic_request_root);
  assert.notEqual(after.implementation_root, before.implementation_root);
  assert.notEqual(after.build_key, before.build_key);
  assert.equal(readJson(path.join(output, 'build-graph.json')).implementation_root, after.implementation_root);
  assert.equal(readJson(path.join(output, 'integrity-manifest.json')).implementation_root, after.implementation_root);
  const single = fs.readdirSync(path.join(output, 'web-single')).find(file => file.endsWith('.html'));
  for (const target of [path.join('web-release', 'spatial3d-runtime.js'), path.join('web-single', single)]) {
    assert.ok(fs.readFileSync(path.join(output, target), 'utf8').includes(marker));
  }
  assert.equal(verifyBuild(output).valid, true);
  assert.equal(buildProject(request).cache_hit, true);
});

test('a changed Studio compiler dependency invalidates a web-only build across processes', t => {
  const output = dir();
  t.after(() => fs.rmSync(output, {recursive:true, force:true}));
  const request = req(output);
  const script = `
import fs from 'node:fs';
import path from 'node:path';
if (process.argv[2] === 'edited') {
  const readFile = fs.readFileSync;
  fs.readFileSync = (file, ...options) => {
    const value = readFile(file, ...options);
    return typeof file === 'string' && path.basename(file) === 'tilemap-navigation.mjs' && Buffer.isBuffer(value)
      ? Buffer.concat([value, Buffer.from('\\n// changed Studio compiler dependency\\n')]) : value;
  };
}
const {buildProject} = await import('./src/builder.mjs');
const result = buildProject(JSON.parse(process.argv[1]));
console.log(JSON.stringify({buildId:result.build_id,buildKey:result.build_key,implementation:result.implementation_root,
  cacheHit:result.cache_hit,verified:result.verification.valid}));
`;
  const build = revision => JSON.parse(execFileSync(process.execPath,
    ['--input-type=module','-e',script,JSON.stringify(request),revision],{cwd:root,encoding:'utf8'}));
  const before = build('original');
  assert.equal(before.verified,true);
  assert.equal(build('original').cacheHit,true);
  const after = build('edited');
  assert.equal(after.verified,true);
  assert.equal(after.cacheHit,false);
  assert.equal(after.buildId,before.buildId);
  assert.notEqual(after.implementation,before.implementation);
  assert.notEqual(after.buildKey,before.buildKey);
  assert.equal(build('edited').cacheHit,true);
});

test('the integrity manifest and receipt must agree on the verified build graph', t => {
  const directory = dir();
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  const receipt = buildProject(req(directory));
  const file = path.join(directory, 'integrity-manifest.json');
  const changed = seal({...readJson(file), graph_root: 'a'.repeat(64)}, 'integrity_root');
  writeJson(file, changed);
  const savedReceipt = readJson(path.join(directory, 'build-receipt.json'));
  const coreFiles = savedReceipt.core_files.map(entry => entry.path === 'integrity-manifest.json'
    ? {...entry, size: fs.statSync(file).size, sha256: sha256File(file)} : entry);
  writeJson(path.join(directory, 'build-receipt.json'), seal({
    ...savedReceipt, core_files: coreFiles, integrity_root: changed.integrity_root,
  }, 'receipt_root'));
  const verification = verifyBuild(directory);
  assert.equal(verification.valid, false);
  assert.ok(verification.errors.some(error => error.code === 'BUILD_INTEGRITY_CONTENT_MISMATCH'));
  assert.notEqual(readJson(file).graph_root, receipt.graph_root);
});
