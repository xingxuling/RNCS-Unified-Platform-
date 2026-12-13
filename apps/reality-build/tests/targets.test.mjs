import test from 'node:test';import assert from 'node:assert/strict';import path from 'node:path';import fs from 'node:fs';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {normalizeBuildRequest,buildProject,readJson,seal,verifyTarget,writeJson} from '../src/index.mjs';
import {verifySpatialReplayBranch} from '@taowind/reality-engine-session/spatial-replay';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),projectFile=path.join(root,'examples','冰境试炼.unified-project.json');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'reality-targets-'));const built=buildProject(normalizeBuildRequest({project_file:projectFile,output_dir:out,targets:['web-release','web-single','windows-portable','android-project','headless-server','replay-bundle'],spatial_trace:[[{id:'target-replay-move',type:'move-character',characterId:'subject:player',direction:{x:1000000,y:0,z:0}}]],app:{app_id:'com.taowind.targets',title:'目标验收',version_name:'1.2.3',version_code:12}}));
test('Web Release 有入口',()=>assert.ok(fs.existsSync(path.join(out,'web-release','index.html'))));
test('Web Release 有运行时',()=>assert.ok(fs.existsSync(path.join(out,'web-release','runtime.js'))));
test('Web Release 有 VSR WebGPU 运行时',()=>{assert.ok(fs.existsSync(path.join(out,'web-release','vsr-runtime.js')));assert.match(fs.readFileSync(path.join(out,'web-release','vsr-runtime.js'),'utf8'),/VSRRealtimeWebGPUExecutor/)});
test('Web Release 有 RSR 空间运行时',()=>{assert.ok(fs.existsSync(path.join(out,'web-release','rsr-runtime.js')));assert.match(fs.readFileSync(path.join(out,'web-release','rsr-runtime.js'),'utf8'),/SpatialEmbodimentWorld/)});
test('Web Release 有 VSR 3D 浏览器运行时',()=>{assert.ok(fs.existsSync(path.join(out,'web-release','spatial3d-runtime.js')));assert.match(fs.readFileSync(path.join(out,'web-release','spatial3d-runtime.js'),'utf8'),/VSRSpatialWebGPUExecutor/)});
test('Web Release 有 Studio UI/Input 浏览器运行时',()=>{assert.ok(fs.existsSync(path.join(out,'web-release','ui-input-runtime.js')));assert.match(fs.readFileSync(path.join(out,'web-release','ui-input-runtime.js'),'utf8'),/__RNCSUIInput__/)});
test('Web Release registers a service worker with unique offline resource URLs', () => {
  const release = path.join(out, 'web-release');
  const worker = fs.readFileSync(path.join(release, 'service-worker.js'), 'utf8');
  const resources = JSON.parse(/^const files = (.+);$/m.exec(worker)[1]);
  const integrity = JSON.parse(/^const integrity = (.+);$/m.exec(worker)[1]);
  assert.ok(resources.includes('./spatial-replay-bundle.json'));
  assert.equal(new Set(resources).size, resources.length);
  assert.deepEqual(Object.keys(integrity), resources);
  for (const resource of resources) {
    const file = path.join(release, resource === './' ? 'index.html' : resource);
    assert.equal(integrity[resource], `sha256-${createHash('sha256').update(fs.readFileSync(file)).digest('base64')}`);
  }
  assert.match(worker, /caches\.open\(cacheName\)\.then\(cache => cache\.match/);
  assert.match(fs.readFileSync(path.join(release, 'game.js'), 'utf8'), /navigator\.serviceWorker\.register/);
});
test('Web Release 有 PWA 清单',()=>assert.ok(fs.existsSync(path.join(out,'web-release','manifest.webmanifest'))));
test('Web Release 有本地启动器',()=>assert.ok(fs.existsSync(path.join(out,'web-release','启动本地预览.bat'))));
test('Web Release 携带空间、3D、回放与 GPU 证据',()=>{for(const file of ['spatial-initial-snapshot.json','spatial-world.json','spatial-scene.json','spatial-frame-plan.json','spatial-snapshot.json','spatial-causal-delta.json','spatial-runtime.manifest.json','spatial-replay-bundle.json','spatial-replay-result.json','gpu-frame-plan.json','gpu-frame-summary.json','gpu-viewport.manifest.json'])assert.ok(fs.existsSync(path.join(out,'web-release',file)))});
test('Web Release 资产采用内容寻址',()=>{const files=fs.readdirSync(path.join(out,'web-release','assets'));assert.ok(files.every(x=>/^[a-f0-9]{64}\./.test(x)))});
test('单文件版只有HTML与收据',()=>{const files=fs.readdirSync(path.join(out,'web-single'));assert.deepEqual(files.sort(),['target-receipt.json','目标验收_单文件版.html'].sort())});
test('单文件版不依赖外部脚本',()=>{const h=fs.readFileSync(path.join(out,'web-single','目标验收_单文件版.html'),'utf8');assert.doesNotMatch(h,/src="runtime\.js"/);assert.doesNotMatch(h,/src="vsr-runtime\.js"/);assert.match(h,/VSRRealtimeWebGPUExecutor/)});
test('Windows 包有启动器',()=>assert.ok(fs.existsSync(path.join(out,'windows-portable','启动游戏.bat'))));
test('Windows 包明确非原生 EXE',()=>{const m=readJson(path.join(out,'windows-portable','app-manifest.json'));assert.equal(m.native_executable,false)});
test('Windows 包可直接打开 HTML',()=>assert.ok(fs.existsSync(path.join(out,'windows-portable','目标验收.html'))));
test('Android 工程有 settings.gradle',()=>assert.ok(fs.existsSync(path.join(out,'android-project','settings.gradle'))));
test('Android 工程有应用 Gradle',()=>assert.ok(fs.existsSync(path.join(out,'android-project','app','build.gradle'))));
test('Android Gradle 的 debug 与 release 构建类型保持独立闭包',()=>{const g=fs.readFileSync(path.join(out,'android-project','app','build.gradle'),'utf8');assert.match(g,/buildTypes \{ debug \{ debuggable true; \}\s+release \{/)});
test('Android 工程有 Manifest',()=>assert.ok(fs.existsSync(path.join(out,'android-project','app','src','main','AndroidManifest.xml'))));
test('Android 工程有 MainActivity',()=>assert.ok(fs.existsSync(path.join(out,'android-project','app','src','main','java','com','taowind','targets','MainActivity.java'))));
test('Android host 为内嵌页面提供稳定 synthetic origin',()=>{const java=fs.readFileSync(path.join(out,'android-project','app','src','main','java','com','taowind','targets','MainActivity.java'),'utf8');assert.match(java,/loadDataWithBaseURL\("https:\/\/rncs\.local\//);assert.match(java,/readIndexHtml\(\)/);assert.doesNotMatch(java,/loadUrl\("file:\/\/\/android_asset\/index\.html"\)/)});
test('Android 工程内嵌游戏 HTML',()=>assert.ok(fs.existsSync(path.join(out,'android-project','app','src','main','assets','index.html'))));
test('嵌入式 runtime 携带共享资产缓存策略',()=>{const html=fs.readFileSync(path.join(out,'android-project','app','src','main','assets','index.html'),'utf8');assert.match(html,/"asset_cache"\s*:\s*\{"enabled":true,"max_bytes":null,"persist_accesses":false\}/)});
test('Android 清单承认未编译 APK',()=>{const m=readJson(path.join(out,'android-project','android-build-manifest.json'));assert.equal(m.apk_built,false)});
test('Android 版本号正确',()=>{const m=readJson(path.join(out,'android-project','android-build-manifest.json'));assert.equal(m.version_code,12)});
test('六个目标均有目标收据',()=>built.targets.forEach(t=>assert.ok(fs.existsSync(path.join(out,t.target,'target-receipt.json')))));
test('所有目标根唯一',()=>assert.equal(new Set(built.targets.map(x=>x.target_root)).size,6));

test('Android 工程有一键构建脚本',()=>assert.ok(fs.existsSync(path.join(out,'android-project','构建调试APK.bat'))));
test('Android 工程声明自动构建脚本',()=>{const m=readJson(path.join(out,'android-project','android-build-manifest.json'));assert.equal(m.automatic_build_script,true)});
test('Headless server exposes behavior, spatial, and GPU runtime evidence',()=>{assert.ok(fs.existsSync(path.join(out,'headless-server','server.mjs')));assert.ok(fs.existsSync(path.join(out,'headless-server','runtime-replay.json')));assert.ok(fs.existsSync(path.join(out,'headless-server','spatial-runtime.manifest.json')));assert.ok(fs.existsSync(path.join(out,'headless-server','gpu-frame-plan.json')));assert.match(fs.readFileSync(path.join(out,'headless-server','server.mjs'),'utf8'),/spatial-step/);assert.ok(fs.existsSync(path.join(out,'headless-server','server-manifest.json')))});
test('Replay bundle verifies its spatial trace with Node outside the workspace', () => {
  const dir=path.join(out,'replay-bundle');
  assert.equal(fs.existsSync(path.join(dir,'node_modules')),false);
  assert.ok(fs.existsSync(path.join(dir,'spatial-replay-bundle.json')));
  assert.ok(fs.existsSync(path.join(dir,'spatial-replay-result.json')));
  const manifest=readJson(path.join(dir,'replay-manifest.json'));
  const runtime=fs.readFileSync(path.join(dir,manifest.runtime_bundle.entry));
  assert.equal(createHash('sha256').update(runtime).digest('hex'),manifest.runtime_bundle.sha256);
  const result=execFileSync(process.execPath,['verify-replay.mjs'],{cwd:dir,env:{...process.env,NODE_PATH:''},encoding:'utf8'});
  assert.equal(JSON.parse(result).ok,true);
});

test('standalone Node targets fork a verified spatial archive without modifying it', () => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(),'rncs-replay-branch-target-'));
  try {
    for (const [target, manifestName] of [['headless-server','server-manifest.json'],['replay-bundle','replay-manifest.json']]) {
      const relocated = path.join(scratch,target);
      fs.cpSync(path.join(out,target),relocated,{recursive:true});
      const manifest = readJson(path.join(relocated,manifestName));
      assert.equal(manifest.branch_entry,'branch-replay.mjs');
      assert.equal(fs.existsSync(path.join(relocated,'node_modules')),false);
      const targetReceiptPath = path.join(relocated,'target-receipt.json');
      const targetReceipt = readJson(targetReceiptPath);
      writeJson(targetReceiptPath,seal({...targetReceipt,files:targetReceipt.files.filter(file=>file.path!==manifest.branch_entry)},'target_root'));
      assert.ok(verifyTarget(relocated).errors.some(error=>error.code==='TARGET_ENTRYPOINT_NOT_LISTED'&&error.path===manifest.branch_entry));
      writeJson(targetReceiptPath,targetReceipt);
      const parentPath = path.join(relocated,'spatial-replay-bundle.json');
      const original = fs.readFileSync(parentPath);
      const parent = JSON.parse(original);
      const tick = parent.initial_snapshot.tick;
      const body = parent.initial_snapshot.bodies.find(item=>item.kind==='dynamic');
      const commandsPath = path.join(scratch,'commands.json');
      fs.writeFileSync(commandsPath,JSON.stringify([
        {id:'alternate-velocity',tick:tick+1,type:'set-velocity',bodyId:body.id,velocity:{x:1000,y:0,z:0}},
      ]));
      const args = [path.join(relocated,manifest.branch_entry),'--from-tick',String(tick),'--ticks','2','--commands','commands.json'];
      const options = {cwd:scratch,env:{...process.env,NODE_PATH:''},encoding:'utf8',maxBuffer:8*1024*1024};
      const branch = JSON.parse(execFileSync(process.execPath,args,options));
      assert.equal(branch.parent_bundle_root,parent.bundle_root);
      assert.equal(branch.initial_snapshot.stateRoot,parent.initial_snapshot.stateRoot);
      assert.equal(branch.final_snapshot.tick,tick+2);
      assert.equal(verifySpatialReplayBranch(parent,branch).valid,true);
      assert.deepEqual(fs.readFileSync(parentPath),original);

      const external = path.join(scratch,'external-archive.json');
      fs.writeFileSync(external,original);
      fs.writeFileSync(parentPath,JSON.stringify({...parent,bundle_root:'0'.repeat(64)}));
      const failed = spawnSync(process.execPath,args,options);
      assert.equal(failed.status,1);
      assert.match(failed.stderr,/SPATIAL_REPLAY_PACKAGED_PARENT_ROOT_MISMATCH/);
      assert.equal(failed.stdout,'');
      const explicit = JSON.parse(execFileSync(process.execPath,[...args,'--archive','external-archive.json'],options));
      assert.deepEqual(explicit,branch);

      const branchPath = path.join(scratch,'branch.json');
      writeJson(branchPath,branch);
      const verifyArgs = [path.join(relocated,'verify-replay.mjs'),'--archive','branch.json',
        '--parent','external-archive.json','--sample-tick',String(tick+2)];
      const inspected = JSON.parse(execFileSync(process.execPath,verifyArgs,options));
      assert.equal(inspected.ok,true);
      assert.equal(inspected.archive.sample.state_root,branch.final_snapshot.stateRoot);
      assert.equal(inspected.lineage.verification_root,verifySpatialReplayBranch(parent,branch).verification_root);
      const unrelated = spawnSync(process.execPath,verifyArgs.map(value=>value==='external-archive.json'?'branch.json':value),options);
      assert.equal(unrelated.status,1);
      const wrongLineage = JSON.parse(unrelated.stdout);
      assert.equal(wrongLineage.archive.deterministic,true);
      assert.equal(wrongLineage.lineage.valid,false);
    }
  } finally {
    fs.rmSync(scratch,{recursive:true,force:true});
  }
});
