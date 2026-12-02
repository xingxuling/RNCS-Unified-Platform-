import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import {readJson,writeJson,ensureDir,seal,verifySeal,sha256,sha256File,rootHash,BuildError,clone} from './canonical.mjs';
import {normalizeBuildRequest,assertRequest,assertProject,validateBuildRequest,validateUnifiedProject,createBuildIdentity,TARGET_PROFILES} from './contracts.mjs';
import {bakeAssets,syncAssetDatabase,writeAssetDatabaseEvidence,publicAssetManifest as createPublicAssetManifest} from './assets.mjs';
import {TARGET_BUILDERS} from './targets.mjs';
import {buildBrowserRuntimeSources} from './runtime-template.mjs';
import {runBuildPreflight} from './preflight.mjs';
import {buildRuntimeEvidence} from './runtime-evidence.mjs';
import {compileNetworkBuild,verifyNetworkBuild} from './network-build.mjs';
import {assertSequenceAudioTargetManifest} from './sequence-audio-playback.mjs';
import {buildHeadlessRuntime,HEADLESS_RUNTIME_FILE,REPLAY_BRANCH_FILE} from './headless-runtime.mjs';
import {AUTHORITY_OBSERVER_ASSETS,AUTHORITY_OBSERVER_ENDPOINT,buildAuthorityObserverSources} from './authority-observer.mjs';
import {OBSERVER_ASSET_MANIFEST,verifyObserverAssetPlan} from './authority-observer-assets.mjs';
import {OBSERVER_ASSET_PLAN_FILE} from './authority-observer/asset-contract.mjs';
import {matchesBuildRclSpatialTarget,RCL_SPATIAL_LOWERING_FILE,verifyArchivedRclSpatialReplay} from './rcl-spatial-replay.mjs';
import {verifyRclRsrSpatialLowering} from '@taowind/rcl-rsr-spatial-bridge';
import {verifySpatialReplayBundle} from '@taowind/reality-engine-session/spatial-replay';

const BROWSER_TARGETS = new Set(['web-release', 'web-single', 'windows-portable', 'windows-native', 'android-project', 'android-apk']);
const generatorDirectory = new URL('.', import.meta.url);
const workspaceDirectory = fileURLToPath(new URL('../../../', import.meta.url));
const INTEGRITY_FIELDS = [
  'build_id', 'build_key', 'implementation_root', 'graph_root', 'asset_database_root',
  'network_compilation_root', 'asset_manifest_root', 'runtime_evidence_root',
  'spatial_initial_snapshot_root', 'spatial_frame_plan_root', 'spatial_final_frame_root',
  'spatial_runtime_manifest_root', 'spatial_replay_bundle_root', 'spatial_replay_result_root',
  'rcl_spatial_lowering_root',
  'gpu_frame_plan_root', 'gpu_frame_summary_root', 'gpu_viewport_manifest_root', 'navigation_manifest_root',
];

function createIntegrityManifest(receipt) {
  const references = Object.fromEntries(INTEGRITY_FIELDS.map(name => [name, receipt[name]]));
  const targets = receipt.targets.map(({target, target_root, files}) => ({target, target_root, files}));
  return seal({format: 'reality-build.integrity-manifest.v0.2', version: '0.2.0-alpha.1', ...references, targets}, 'integrity_root');
}

let buildTimeModuleRoot;
function getBuildTimeModuleRoot() {
  // Node keeps the imported compiler modules for the lifetime of this process.
  if (buildTimeModuleRoot) return buildTimeModuleRoot;
  let metafile;
  try {
    ({metafile} = buildSync({
      absWorkingDir:workspaceDirectory, entryPoints:[fileURLToPath(import.meta.url)],
      bundle:true, platform:'node', format:'esm', target:'node20', conditions:['node'], external:['esbuild'],
      write:false, metafile:true, logLevel:'silent',
    }));
  } catch (error) {
    throw new BuildError('BUILD_IMPLEMENTATION_GRAPH_FAILED', error.message);
  }
  const modules = Object.entries(metafile.inputs).map(([file, {imports}]) =>
    [file, {sha256:sha256File(path.resolve(workspaceDirectory,file)), imports}]);
  buildTimeModuleRoot = rootHash(Object.fromEntries(modules));
  return buildTimeModuleRoot;
}

function prepareBuildImplementation(targets, {networkEnabled}) {
  const browserRuntime = targets.some(target => BROWSER_TARGETS.has(target)) ? buildBrowserRuntimeSources() : null;
  const headlessRuntime = targets.includes('headless-server') ? buildHeadlessRuntime({networkEnabled}) : null;
  const authorityObserverSources = headlessRuntime && networkEnabled ? buildAuthorityObserverSources() : null;
  const replayRuntime = targets.includes('replay-bundle') ? ((!networkEnabled && headlessRuntime) || buildHeadlessRuntime()) : null;
  const generatorFiles = fs.readdirSync(generatorDirectory, {withFileTypes: true})
    .filter(entry => entry.isFile() && entry.name.endsWith('.mjs'))
    .map(({name}) => [name, sha256File(new URL(name, generatorDirectory))]);
  const runtimeFiles = Object.entries(browserRuntime ?? {}).map(([name, source]) => [name, sha256(source)]);
  for (const [entry, source] of Object.entries(authorityObserverSources ?? {})) runtimeFiles.push([entry, sha256(source)]);
  if (headlessRuntime) runtimeFiles.push([HEADLESS_RUNTIME_FILE, headlessRuntime.sha256]);
  if (replayRuntime) runtimeFiles.push([`replay-bundle/${HEADLESS_RUNTIME_FILE}`, replayRuntime.sha256]);
  const root = rootHash({buildTimeModuleRoot:getBuildTimeModuleRoot(),
    generatorFiles:Object.fromEntries(generatorFiles), runtimeFiles:Object.fromEntries(runtimeFiles)});
  return {root, browserRuntime, headlessRuntime, replayRuntime, authorityObserverSources};
}

function spatialReplayOutputNames(request){
  const outputs=request?.spatial_trace?.length||request?.rcl_spatial_lowering?['spatial-replay-bundle.json','spatial-replay-result.json']:[];
  if(request?.rcl_spatial_lowering)outputs.push(RCL_SPATIAL_LOWERING_FILE);
  return outputs;
}

export function createBuildGraph(request,project,identity){
  const databaseEnabled=request.asset_database?.enabled===true;
  const networkEnabled=Boolean(project?.network);
  const networkDependency=networkEnabled?['network-compilation']:[];
  const nodes=[
    {id:'validate',kind:'validation',depends_on:[],outputs:['validation.json']},
    ...(databaseEnabled?[{id:'asset-database',kind:'incremental-asset-database',depends_on:['validate'],outputs:['asset-database.json','asset-change-plan.json','asset-database-sync.json','asset-cache-index.json']}]:[]),
    {id:'preflight',kind:'capability-preflight',depends_on:[databaseEnabled?'asset-database':'validate'],outputs:['build-preflight.json']},
    ...(networkEnabled?[{id:'network-compilation',kind:'reality-studio-network-compilation',depends_on:['preflight'],outputs:['network-world-compilation.json']}]:[]),
    {id:'runtime-evidence',kind:'deterministic-runtime-evidence',depends_on:['preflight'],outputs:['runtime-evidence.json','runtime-timeline.json','runtime-replay.json','runtime-checkpoint.json','spatial-initial-snapshot.json','spatial-world.json','spatial-scene.json','spatial-frame-plan.json','spatial-snapshot.json','spatial-causal-delta.json','spatial-runtime.manifest.json',...spatialReplayOutputNames(request),'gpu-frame-plan.json','gpu-frame-summary.json','gpu-viewport.manifest.json']},
    {id:'asset-bake',kind:'asset-bake',depends_on:['preflight',...(databaseEnabled?['asset-database']:[])],outputs:['asset-manifest.json']},
    ...request.targets.map(t=>({id:`target:${t}`,kind:'target-build',target:t,depends_on:['asset-bake','runtime-evidence',...networkDependency],outputs:[t]})),
    {id:'receipt',kind:'evidence',depends_on:request.targets.map(t=>`target:${t}`),outputs:['build-receipt.json','integrity-manifest.json']}
  ];
  return seal({format:'reality-build.graph.v0.2',version:'0.2.0-alpha.1',build_id:identity.build_id,project_root:identity.project_root,request_root:request.request_root,implementation_root:identity.implementation_root,nodes},'graph_root');
}

function readVerificationArtifact(file) {
  if (!fs.lstatSync(file).isFile()) {
    throw new BuildError('BUILD_ARTIFACT_NOT_REGULAR_FILE', '', {path: file});
  }
  let artifact;
  try {
    artifact = readJson(file);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new BuildError('BUILD_ARTIFACT_JSON_INVALID', '', {path: file});
  }
  if (!artifact || typeof artifact !== 'object' || Array.isArray(artifact)) {
    throw new BuildError('BUILD_ARTIFACT_JSON_INVALID', '', {path: file});
  }
  return artifact;
}

function verifyArtifactSet(inspect) {
  try {
    return inspect();
  } catch (error) {
    if (!['BUILD_ARTIFACT_JSON_INVALID', 'BUILD_ARTIFACT_NOT_REGULAR_FILE'].includes(error.code)) throw error;
    return {valid: false, errors: [{code: error.code, ...error.details}]};
  }
}

function verificationDirectory(directory) {
  return fs.existsSync(directory) ? fs.realpathSync(directory) : path.resolve(directory);
}

function verifyListedFiles(directory, files, errors, prefix, requireSize = false) {
  for (const entry of files) {
    const relative = entry?.path;
    if (typeof relative !== 'string' || /[\\<>:"|?*\x00-\x1f]/.test(relative)
      || relative.split('/').some(segment => segment === '' || segment === '.' || segment === '..')) {
      errors.push({code: `${prefix}_PATH_INVALID`, path: relative ?? null});
      continue;
    }
    const file = path.join(directory, relative);
    if (!fs.existsSync(file)) {
      errors.push({code: `${prefix}_MISSING`, path: relative});
      continue;
    }
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || path.relative(file, fs.realpathSync(file)) !== '') {
      errors.push({code: `${prefix}_NOT_REGULAR`, path: relative});
      continue;
    }
    const actual = sha256File(file);
    if (actual !== entry.sha256) errors.push({code: `${prefix}_HASH_MISMATCH`, path: relative, expected: entry.sha256, actual});
    if ((requireSize || entry.size !== undefined) && stat.size !== entry.size) errors.push({code: `${prefix}_SIZE_MISMATCH`, path: relative});
  }
}

const targetEntryFiles = {
  'web-release': ['index.html', 'manifest.webmanifest', 'service-worker.js', 'build-data.js', 'runtime.js', 'rsr-runtime.js', 'spatial3d-runtime.js', 'vsr-runtime.js', 'ui-input-runtime.js', 'game.js'],
  'web-single': [],
  'windows-portable': ['app-manifest.json', '启动游戏.bat'],
  'windows-native': ['app-manifest.json'],
  'android-project': ['android-build-manifest.json', 'settings.gradle', 'build.gradle', 'app/build.gradle', 'app/src/main/AndroidManifest.xml', 'app/src/main/assets/index.html'],
  'android-apk': ['android-build-manifest.json'],
  'headless-server': ['server-manifest.json', 'package.json', 'server.mjs', 'verify-replay.mjs', 'project.json', 'runtime-evidence.json'],
  'replay-bundle': ['replay-manifest.json', 'verify-replay.mjs', 'project.json', 'runtime-evidence.json'],
};
const targetManifestEntries = {
  'windows-portable': {file: 'app-manifest.json', property: 'entry', suffix: '.html'},
  'windows-native': {file: 'app-manifest.json', property: 'entry', suffix: '.exe'},
  'android-apk': {file: 'android-build-manifest.json', property: 'artifact', suffix: '.apk'},
};

function verifyTargetEntrypoints(directory, receipt, errors) {
  const { target } = receipt;
  if (!Object.hasOwn(targetEntryFiles, target)) {
    errors.push({code: 'TARGET_RECEIPT_TARGET_INVALID'});
    return;
  }
  const listed = new Set(receipt.files.map(file => file?.path));
  const missing = entry => errors.push({code: 'TARGET_ENTRYPOINT_NOT_LISTED', path: entry});
  for (const required of targetEntryFiles[target]) if (!listed.has(required)) missing(required);
  if (target === 'web-single' && !receipt.files.some(file => typeof file?.path === 'string' && file.path.endsWith('.html'))) missing('*.html');

  const manifestEntry = targetManifestEntries[target];
  if (manifestEntry && listed.has(manifestEntry.file)) {
    const file = path.join(directory, manifestEntry.file);
    if (fs.existsSync(file)) {
      const manifest = readVerificationArtifact(file);
      const entry = manifest[manifestEntry.property];
      if (typeof entry !== 'string' || !entry.endsWith(manifestEntry.suffix) || !listed.has(entry)) missing(typeof entry === 'string' ? entry : manifestEntry.file);
    }
  }
  const nodeManifest = target === 'headless-server' ? 'server-manifest.json' : target === 'replay-bundle' ? 'replay-manifest.json' : null;
  if (nodeManifest && listed.has(nodeManifest)) {
    const file = path.join(directory, nodeManifest);
    if (fs.existsSync(file)) {
      const manifest = readVerificationArtifact(file);
      if (manifest.branch_entry !== undefined && (manifest.branch_entry !== REPLAY_BRANCH_FILE || !listed.has(REPLAY_BRANCH_FILE))) {
        missing(REPLAY_BRANCH_FILE);
      }
      if (manifest.runtime_evidence?.rcl_spatial_lowering && !listed.has(RCL_SPATIAL_LOWERING_FILE)) missing(RCL_SPATIAL_LOWERING_FILE);
      if (target === 'headless-server' && manifest.network_compilation_root && !listed.has('network-world-compilation.json')) missing('network-world-compilation.json');
      const verifier = path.join(directory, 'verify-replay.mjs');
      const usesBundledRuntime = listed.has('verify-replay.mjs') && fs.existsSync(verifier) && fs.lstatSync(verifier).isFile()
        && fs.readFileSync(verifier,'utf8').includes(`'./${HEADLESS_RUNTIME_FILE}'`);
      if (manifest.runtime_bundle !== undefined || usesBundledRuntime) {
        const bundled = receipt.files.find(entry => entry?.path === HEADLESS_RUNTIME_FILE);
        if (!bundled) missing(HEADLESS_RUNTIME_FILE);
        if (manifest.runtime_bundle?.entry !== HEADLESS_RUNTIME_FILE || manifest.runtime_bundle?.sha256 !== bundled?.sha256
          || !verifySeal(manifest, 'manifest_root')) {
          errors.push({code: 'HEADLESS_RUNTIME_BUNDLE_BINDING_INVALID', path: HEADLESS_RUNTIME_FILE});
        }
      }
      if (target === 'headless-server') {
        const host = path.join(directory, 'server.mjs');
        const source = listed.has('server.mjs') && fs.existsSync(host) && fs.lstatSync(host).isFile() ? fs.readFileSync(host, 'utf8') : '';
        const servesObserver = source.includes('const authorityObserverAssets=');
        if (manifest.authority_observer !== undefined || servesObserver) {
          const observer = manifest.authority_observer;
          const required = Object.keys(AUTHORITY_OBSERVER_ASSETS);
          const bindings = Array.isArray(observer?.files) ? observer.files : [];
          for (const entry of required) if (!listed.has(entry)) missing(entry);
          if (!servesObserver || !manifest.network_compilation_root || observer?.endpoint !== AUTHORITY_OBSERVER_ENDPOINT
            || !Array.isArray(manifest.network_endpoints) || !manifest.network_endpoints.includes(AUTHORITY_OBSERVER_ENDPOINT)
            || bindings.length !== required.length
            || !required.every(entry => bindings.some(binding => binding?.entry === entry
              && typeof binding.sha256 === 'string' && receipt.files.some(file => file?.path === entry && file.sha256 === binding.sha256)))
            || !verifySeal(manifest, 'manifest_root')) {
            errors.push({code: 'AUTHORITY_OBSERVER_BINDING_INVALID', path: nodeManifest});
          }
          const projection = observer?.asset_projection;
          const servesProjection = source.includes(JSON.stringify(AUTHORITY_OBSERVER_ENDPOINT + OBSERVER_ASSET_PLAN_FILE));
          if (projection !== undefined || servesProjection) {
            const plan = path.join(directory, OBSERVER_ASSET_MANIFEST);
            const world = path.join(directory, 'network-world-compilation.json');
            if (!listed.has(OBSERVER_ASSET_MANIFEST)) missing(OBSERVER_ASSET_MANIFEST);
            if (!servesProjection || projection?.entry !== OBSERVER_ASSET_MANIFEST || !receipt.files.some(file =>
              file?.path === OBSERVER_ASSET_MANIFEST && file.sha256 === projection.sha256)
              || !fs.existsSync(plan) || !fs.existsSync(world)) {
              errors.push({code: 'AUTHORITY_OBSERVER_ASSET_PROJECTION_INVALID', path: OBSERVER_ASSET_MANIFEST});
            } else {
              const compilation = readVerificationArtifact(world);
              if (compilation.compilation_root !== manifest.network_compilation_root
                || !verifyObserverAssetPlan(readVerificationArtifact(plan), projection, compilation, receipt.files)) {
                errors.push({code: 'AUTHORITY_OBSERVER_ASSET_PROJECTION_INVALID', path: OBSERVER_ASSET_MANIFEST});
              }
            }
          }
        }
      }
    }
  }
}

export function verifyTarget(dir) {
  return verifyArtifactSet(() => inspectTarget(verificationDirectory(dir)));
}

function inspectTarget(dir){
  const receiptFile=path.join(dir,'target-receipt.json');if(!fs.existsSync(receiptFile))return{valid:false,errors:[{code:'TARGET_RECEIPT_MISSING',path:receiptFile}]};
  const receipt=readVerificationArtifact(receiptFile),errors=[];if(!verifySeal(receipt,'target_root'))errors.push({code:'TARGET_ROOT_MISMATCH'});
  if (!Array.isArray(receipt.files)) errors.push({code: 'TARGET_RECEIPT_FILES_INVALID'});
  else {
    verifyListedFiles(dir, receipt.files, errors, 'FILE', true);
    verifyTargetEntrypoints(dir, receipt, errors);
  }
  return{valid:errors.length===0,errors,target:receipt.target,target_root:receipt.target_root,files:receipt.files?.length??0};
}

function verifySpatialReplayEvidence(outRoot,receipt,runtimeEvidence,errors){
  const bundleFile=path.join(outRoot,'spatial-replay-bundle.json'),resultFile=path.join(outRoot,'spatial-replay-result.json'),expectedBundleRoot=runtimeEvidence?.spatial_replay_bundle_root??receipt.spatial_replay_bundle_root??null;
  const loweringPath=path.join(outRoot,RCL_SPATIAL_LOWERING_FILE);
  const rclBinding=runtimeEvidence?.rcl_spatial_lowering;
  if((rclBinding?.lowering_root??null)!==(receipt.rcl_spatial_lowering_root??null))errors.push({code:'RCL_SPATIAL_REPLAY_RECEIPT_MISMATCH'});
  if(!expectedBundleRoot){
    if(fs.existsSync(bundleFile)||fs.existsSync(resultFile))errors.push({code:'SPATIAL_REPLAY_UNEXPECTED_ARTIFACT'});
    if(rclBinding||fs.existsSync(loweringPath))errors.push({code:'RCL_SPATIAL_REPLAY_BINDING_INVALID'});
    return;
  }
  if(!fs.existsSync(bundleFile)){errors.push({code:'SPATIAL_REPLAY_BUNDLE_MISSING'});return;}
  const bundle=readVerificationArtifact(bundleFile),verification=verifySpatialReplayBundle(bundle,{includeResult:true});
  if(rclBinding||fs.existsSync(loweringPath)||bundle.metadata?.rcl_spatial_lowering){
    const lowering=fs.existsSync(loweringPath)?readVerificationArtifact(loweringPath):null;
    if(!receipt.core_files.some(entry=>entry?.path===RCL_SPATIAL_LOWERING_FILE)||!lowering||!verifyRclRsrSpatialLowering(lowering)
      ||!matchesBuildRclSpatialTarget(lowering.kernel_command_batch,bundle.initial_snapshot)
      ||!verifyArchivedRclSpatialReplay(rclBinding,lowering,sha256File(loweringPath),bundle))errors.push({code:'RCL_SPATIAL_REPLAY_BINDING_INVALID'});
  }
  if(!verification.valid)errors.push({code:'SPATIAL_REPLAY_BUNDLE_INVALID',details:verification.errors});
  if(bundle.bundle_root!==expectedBundleRoot)errors.push({code:'SPATIAL_REPLAY_BUNDLE_ROOT_MISMATCH'});
  if(receipt.spatial_replay_bundle_root&&bundle.bundle_root!==receipt.spatial_replay_bundle_root)errors.push({code:'SPATIAL_REPLAY_BUNDLE_RECEIPT_MISMATCH'});
  const expectedResultRoot=runtimeEvidence?.spatial_replay_result_root??receipt.spatial_replay_result_root??null;
  if(!fs.existsSync(resultFile)){errors.push({code:'SPATIAL_REPLAY_RESULT_MISSING'});return;}
  const result=readVerificationArtifact(resultFile);
  if(expectedResultRoot&&result.replay_root!==expectedResultRoot)errors.push({code:'SPATIAL_REPLAY_RESULT_ROOT_MISMATCH'});
  const replay=verification.result;
  if(replay){
    if(!isDeepStrictEqual(JSON.parse(JSON.stringify(replay)),result))errors.push({code:'SPATIAL_REPLAY_RESULT_CONTENT_MISMATCH'});
    if(expectedResultRoot&&replay.replay_root!==expectedResultRoot)errors.push({code:'SPATIAL_REPLAY_RESULT_EXPECTED_ROOT_MISMATCH'});
  }
}

export function verifyBuild(outRoot) {
  return verifyArtifactSet(() => inspectBuildArtifacts(verificationDirectory(outRoot)));
}

function inspectBuildArtifacts(outRoot){
  const receiptFile=path.join(outRoot,'build-receipt.json');if(!fs.existsSync(receiptFile))return{valid:false,errors:[{code:'BUILD_RECEIPT_MISSING'}]};
  const receipt=readVerificationArtifact(receiptFile),errors=[];if(!verifySeal(receipt,'receipt_root'))errors.push({code:'BUILD_RECEIPT_ROOT_MISMATCH'});
  if (!Array.isArray(receipt.targets) || !receipt.targets.every(target => Object.hasOwn(TARGET_PROFILES, target?.target))
    || !Array.isArray(receipt.core_files)) {
    return {valid: false, errors: [...errors, {code: 'BUILD_RECEIPT_COLLECTIONS_INVALID'}], receipt};
  }
  const integrityFile = path.join(outRoot, 'integrity-manifest.json');
  if (!fs.existsSync(integrityFile)) errors.push({code: 'BUILD_INTEGRITY_MANIFEST_MISSING'});
  else {
    const integrity = readVerificationArtifact(integrityFile);
    if (!verifySeal(integrity, 'integrity_root')) errors.push({code: 'BUILD_INTEGRITY_ROOT_MISMATCH'});
    if (integrity.integrity_root !== receipt.integrity_root) errors.push({code: 'BUILD_INTEGRITY_RECEIPT_MISMATCH'});
    if (integrity.integrity_root !== createIntegrityManifest(receipt).integrity_root) errors.push({code: 'BUILD_INTEGRITY_CONTENT_MISMATCH'});
  }
  const graphFile = path.join(outRoot, 'build-graph.json');
  if (!fs.existsSync(graphFile)) errors.push({code: 'BUILD_GRAPH_MISSING'});
  else {
    const graph = readVerificationArtifact(graphFile);
    if (!verifySeal(graph, 'graph_root') || graph.graph_root !== receipt.graph_root) errors.push({code: 'BUILD_GRAPH_ROOT_MISMATCH'});
    if (receipt.implementation_root !== undefined && graph.implementation_root !== receipt.implementation_root) {
      errors.push({code: 'BUILD_IMPLEMENTATION_ROOT_MISMATCH'});
    }
  }
  const runtimeEvidenceFile=path.join(outRoot,'runtime-evidence.json');let runtimeEvidence=null;if(!fs.existsSync(runtimeEvidenceFile))errors.push({code:'RUNTIME_EVIDENCE_MISSING'});else{runtimeEvidence=readVerificationArtifact(runtimeEvidenceFile);if(!verifySeal(runtimeEvidence,'evidence_root'))errors.push({code:'RUNTIME_EVIDENCE_ROOT_MISMATCH'});if(runtimeEvidence.deterministic!==true)errors.push({code:'RUNTIME_EVIDENCE_NONDETERMINISTIC'});if(runtimeEvidence.spatial_deterministic!==true)errors.push({code:'SPATIAL_EVIDENCE_NONDETERMINISTIC'});}
  verifySpatialReplayEvidence(outRoot,receipt,runtimeEvidence,errors);
  const spatialManifestFile=path.join(outRoot,'spatial-runtime.manifest.json');if(!fs.existsSync(spatialManifestFile))errors.push({code:'SPATIAL_RUNTIME_MANIFEST_MISSING'});else{const manifest=readVerificationArtifact(spatialManifestFile);if(!verifySeal(manifest,'manifest_root'))errors.push({code:'SPATIAL_RUNTIME_MANIFEST_ROOT_MISMATCH'});if(receipt.spatial_runtime_manifest_root&&manifest.manifest_root!==receipt.spatial_runtime_manifest_root)errors.push({code:'SPATIAL_RUNTIME_MANIFEST_RECEIPT_MISMATCH'});}
  const spatial3dFiles=[['spatial-initial-snapshot.json','SPATIAL_INITIAL_SNAPSHOT_MISSING'],['spatial-world.json','SPATIAL_WORLD_MISSING'],['spatial-scene.json','SPATIAL_SCENE_MISSING'],['spatial-frame-plan.json','SPATIAL_FRAME_PLAN_MISSING']];for(const [file,code] of spatial3dFiles)if(!fs.existsSync(path.join(outRoot,file)))errors.push({code});
  const spatialFrameFile=path.join(outRoot,'spatial-frame-plan.json');if(fs.existsSync(spatialFrameFile)){const frame=readVerificationArtifact(spatialFrameFile);if(receipt.spatial_frame_plan_root&&frame.frameRoot!==receipt.spatial_frame_plan_root)errors.push({code:'SPATIAL_FRAME_PLAN_RECEIPT_MISMATCH'});if(!frame.frameRoot||!frame.drawPackets)errors.push({code:'SPATIAL_FRAME_PLAN_INVALID'});}
  const gpuPlanFile=path.join(outRoot,'gpu-frame-plan.json'),gpuSummaryFile=path.join(outRoot,'gpu-frame-summary.json'),gpuManifestFile=path.join(outRoot,'gpu-viewport.manifest.json');if(!fs.existsSync(gpuPlanFile))errors.push({code:'GPU_FRAME_PLAN_MISSING'});if(!fs.existsSync(gpuSummaryFile))errors.push({code:'GPU_FRAME_SUMMARY_MISSING'});if(!fs.existsSync(gpuManifestFile))errors.push({code:'GPU_VIEWPORT_MANIFEST_MISSING'});if(fs.existsSync(gpuPlanFile)&&fs.existsSync(gpuSummaryFile)){const plan=readVerificationArtifact(gpuPlanFile),summary=readVerificationArtifact(gpuSummaryFile);if(plan.framePlanRoot!==summary.frame_plan_root)errors.push({code:'GPU_FRAME_PLAN_ROOT_MISMATCH'});if(receipt.gpu_frame_plan_root&&plan.framePlanRoot!==receipt.gpu_frame_plan_root)errors.push({code:'GPU_FRAME_PLAN_RECEIPT_MISMATCH'});if(receipt.gpu_frame_summary_root&&summary.summary_root!==receipt.gpu_frame_summary_root)errors.push({code:'GPU_FRAME_SUMMARY_RECEIPT_MISMATCH'});if(!verifySeal(summary,'summary_root'))errors.push({code:'GPU_FRAME_SUMMARY_ROOT_MISMATCH'});}if(fs.existsSync(gpuManifestFile)){const manifest=readVerificationArtifact(gpuManifestFile);if(!verifySeal(manifest,'manifest_root'))errors.push({code:'GPU_VIEWPORT_MANIFEST_ROOT_MISMATCH'});if(receipt.gpu_viewport_manifest_root&&manifest.manifest_root!==receipt.gpu_viewport_manifest_root)errors.push({code:'GPU_VIEWPORT_MANIFEST_RECEIPT_MISMATCH'});}
  if(receipt.navigation_manifest_root){const navigationFile=path.join(outRoot,'tilemap-navigation.manifest.json');if(!fs.existsSync(navigationFile))errors.push({code:'NAVIGATION_MANIFEST_MISSING'});else{const navigation=readVerificationArtifact(navigationFile);if(!verifySeal(navigation,'manifest_root'))errors.push({code:'NAVIGATION_MANIFEST_ROOT_MISMATCH'});if(navigation.manifest_root!==receipt.navigation_manifest_root)errors.push({code:'NAVIGATION_MANIFEST_RECEIPT_MISMATCH'});}}
  if(receipt.asset_database_root){const databaseFile=path.join(outRoot,'asset-database.json');if(!fs.existsSync(databaseFile))errors.push({code:'ASSET_DATABASE_EVIDENCE_MISSING'});else{const database=readVerificationArtifact(databaseFile);if(!verifySeal(database,'database_root'))errors.push({code:'ASSET_DATABASE_ROOT_MISMATCH'});if(database.database_root!==receipt.asset_database_root)errors.push({code:'ASSET_DATABASE_RECEIPT_MISMATCH'});}}
  if(receipt.network_compilation_root){const networkFile=path.join(outRoot,'network-world-compilation.json');if(!fs.existsSync(networkFile))errors.push({code:'NETWORK_COMPILATION_MISSING'});else{const compilation=readVerificationArtifact(networkFile),verification=verifyNetworkBuild(compilation);if(!verification.valid)errors.push({code:'NETWORK_COMPILATION_INVALID',details:verification.errors});if(compilation.compilation_root!==receipt.network_compilation_root)errors.push({code:'NETWORK_COMPILATION_RECEIPT_MISMATCH'});if(compilation.project_root!==receipt.project_root)errors.push({code:'NETWORK_COMPILATION_PROJECT_ROOT_MISMATCH'});}}else if(fs.existsSync(path.join(outRoot,'network-world-compilation.json')))errors.push({code:'NETWORK_COMPILATION_UNEXPECTED_ARTIFACT'});
  verifyListedFiles(outRoot, receipt.core_files, errors, 'CORE_FILE');
  const targetResults = {};
  for (const target of receipt.targets) {
    const directory = path.join(outRoot, target.target);
    const result = fs.existsSync(directory) && !fs.lstatSync(directory).isDirectory()
      ? {valid: false, errors: [{code: 'TARGET_DIRECTORY_NOT_REGULAR', path: target.target}]}
      : verifyTarget(directory);
    targetResults[target.target] = result;
    if (!result.valid) errors.push(...result.errors.map(error => ({...error, target: target.target})));
    if (result.target !== undefined && result.target !== target.target) errors.push({code: 'TARGET_NAME_REFERENCE_MISMATCH', target: target.target});
    if (result.target_root !== target.target_root) errors.push({code: 'TARGET_ROOT_REFERENCE_MISMATCH', target: target.target});
  }
  return{valid:errors.length===0,errors,receipt,target_results:targetResults};
}

function containsPath(directory, file) {
  const relative = path.relative(directory, file);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

export function buildProject(input={}){
  const request=assertRequest(input?.format?input:normalizeBuildRequest(input));
  if(!fs.existsSync(request.project_file))throw new BuildError('PROJECT_FILE_NOT_FOUND',request.project_file);
  const output = path.resolve(request.output_dir);
  const source = path.resolve(request.project_file);
  if (output === path.parse(output).root || containsPath(output, source)
    || (fs.existsSync(output) && containsPath(fs.realpathSync(output), fs.realpathSync(source)))) {
    throw new BuildError('BUILD_OUTPUT_CONTAINS_SOURCE', output);
  }
  const sourceProject=assertProject(readJson(request.project_file)),assetDatabase=syncAssetDatabase({project:sourceProject,request}),project=assertProject(assetDatabase.project);
  const networkCompilation=compileNetworkBuild(project);
  const candidateProjectRoot=request.presentation_candidate?.presentation?.project_root;
  if(candidateProjectRoot!==undefined&&candidateProjectRoot!==project.project_root)throw new BuildError('PRESENTATION_CANDIDATE_PROJECT_ROOT_MISMATCH','', {expected:project.project_root,actual:candidateProjectRoot});
  const implementation = prepareBuildImplementation(request.targets,{networkEnabled:Boolean(networkCompilation)});
  const identity = createBuildIdentity(request, project, {
    asset_database_root: assetDatabase.evidence?.database_root ?? null,
    network_compilation_root: networkCompilation?.compilation_root ?? null,
    implementation_root: implementation.root,
  });
  if(fs.existsSync(path.join(output,'build-receipt.json'))){const existing=verifyBuild(output);if(existing.valid&&existing.receipt.build_key===identity.build_key)return{...existing.receipt,cache_hit:true,asset_cache_summary:assetDatabase.observation?.summary??null,output_dir:output,verification:existing};}
  const workspace = fs.mkdtempSync(path.join(ensureDir(path.dirname(output)), '.reality-build-'));
  const stage = path.join(workspace, 'staged');
  const previous = path.join(workspace, 'previous');
  let preserveBackup = false;
  try {
    const result = buildInto(stage, {request, project, identity, assetDatabase, networkCompilation, ...implementation});
    let hasPrevious = false;
    try {
      fs.renameSync(output, previous);
      hasPrevious = true;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    try {
      fs.renameSync(stage, output);
    } catch (error) {
      if (hasPrevious) {
        try {
          fs.renameSync(previous, output);
        } catch (rollbackError) {
          preserveBackup = true;
          throw new BuildError('BUILD_OUTPUT_RESTORE_FAILED', rollbackError.message, {output_dir: output, previous_output_dir: previous, installation_error: error.message});
        }
      }
      throw error;
    }
    return {...result, output_dir: output};
  } finally {
    if (!preserveBackup) fs.rmSync(workspace, {recursive: true, force: true, maxRetries: 3});
  }
}

function buildInto(outRoot, {request, project, identity, assetDatabase, networkCompilation, browserRuntime, headlessRuntime, replayRuntime, authorityObserverSources}) {
  const graph=createBuildGraph(request,project,identity);writeJson(path.join(outRoot,'build-graph.json'),graph);if(networkCompilation)writeJson(path.join(outRoot,'network-world-compilation.json'),networkCompilation);
  const started=performance.now(),metrics=[];
  const mark=(phase,t0,extra={})=>metrics.push({phase,duration_ms:Number((performance.now()-t0).toFixed(3)),...extra});
  let t=performance.now();const requestValidation=validateBuildRequest(request),projectValidation=validateUnifiedProject(project);writeJson(path.join(outRoot,'validation.json'),{request:requestValidation,project:projectValidation});mark('validate',t,{warnings:requestValidation.warnings.length+projectValidation.warnings.length});
  if(request.policy.fail_on_warning&&(requestValidation.warnings.length||projectValidation.warnings.length))throw new BuildError('BUILD_WARNING_FORBIDDEN');
  t=performance.now();const preflight=runBuildPreflight({request,project});writeJson(path.join(outRoot,'build-preflight.json'),preflight);mark('preflight',t,{checks:preflight.checks.length,warnings:preflight.warnings.length,blocked:preflight.blocked.length});
  if(preflight.status!=='ready')throw new BuildError('BUILD_PREFLIGHT_BLOCKED','',preflight);
  t=performance.now();const runtimeEvidence=buildRuntimeEvidence({project,request,identity,presentationCandidate:request.presentation_candidate});writeJson(path.join(outRoot,'runtime-evidence.json'),runtimeEvidence.evidence);writeJson(path.join(outRoot,'runtime-timeline.json'),runtimeEvidence.timeline);writeJson(path.join(outRoot,'runtime-replay.json'),runtimeEvidence.replay);writeJson(path.join(outRoot,'runtime-checkpoint.json'),runtimeEvidence.checkpoint);writeJson(path.join(outRoot,'spatial-initial-snapshot.json'),runtimeEvidence.spatial_initial_snapshot);writeJson(path.join(outRoot,'spatial-world.json'),runtimeEvidence.spatial_world);writeJson(path.join(outRoot,'spatial-scene.json'),runtimeEvidence.spatial_scene);writeJson(path.join(outRoot,'spatial-frame-plan.json'),runtimeEvidence.spatial_frame_plan);writeJson(path.join(outRoot,'spatial-snapshot.json'),runtimeEvidence.spatial_snapshot);writeJson(path.join(outRoot,'spatial-causal-delta.json'),runtimeEvidence.spatial_causal_delta);writeJson(path.join(outRoot,'spatial-runtime.manifest.json'),runtimeEvidence.spatial_runtime_manifest);if(runtimeEvidence.rcl_spatial_lowering)writeJson(path.join(outRoot,RCL_SPATIAL_LOWERING_FILE),runtimeEvidence.rcl_spatial_lowering);if(runtimeEvidence.spatial_replay_bundle){writeJson(path.join(outRoot,'spatial-replay-bundle.json'),runtimeEvidence.spatial_replay_bundle);writeJson(path.join(outRoot,'spatial-replay-result.json'),runtimeEvidence.spatial_replay_result);}writeJson(path.join(outRoot,'gpu-frame-plan.json'),runtimeEvidence.gpu_frame_plan);writeJson(path.join(outRoot,'gpu-frame-summary.json'),runtimeEvidence.gpu_frame_summary);writeJson(path.join(outRoot,'gpu-viewport.manifest.json'),runtimeEvidence.gpu_viewport_manifest);if(runtimeEvidence.navigation_manifest)writeJson(path.join(outRoot,'tilemap-navigation.manifest.json'),runtimeEvidence.navigation_manifest);mark('runtime-evidence',t,{entries:runtimeEvidence.timeline.entries.length,spatial_frames:runtimeEvidence.evidence.spatial_frames.length,deterministic:runtimeEvidence.replay.deterministic,spatial_deterministic:runtimeEvidence.evidence.spatial_deterministic,spatial_replay_deterministic:runtimeEvidence.evidence.spatial_replay_deterministic,spatial_initial_frame_root:runtimeEvidence.evidence.spatial_initial_frame_root,gpu_frame_plan_root:runtimeEvidence.evidence.gpu_frame_plan_root});
  t=performance.now();const bakeDir=ensureDir(path.join(outRoot,'_bake'));const assetManifest=bakeAssets({project,projectFile:request.project_file,outDir:bakeDir,embed:true,missingPolicy:request.policy.missing_asset,assetDatabase});const sealedPublicAssetManifest=createPublicAssetManifest(assetManifest);if(assetDatabase.enabled)writeAssetDatabaseEvidence(outRoot,{assetDatabase,assetManifest:sealedPublicAssetManifest});else writeJson(path.join(outRoot,'asset-manifest.json'),sealedPublicAssetManifest);mark('asset-bake',t,{assets:Object.keys(assetManifest.records).length,files:assetManifest.store.file_count,cache_hits:assetDatabase.observation?.summary.cache_hits??0,cache_builds:assetDatabase.observation?.summary.cache_builds??0,payload_cache_hits:Object.values(assetManifest.records).flatMap(record=>record.files??[]).filter(file=>file.cache_status==='hit').length});
  assertSequenceAudioTargetManifest(request.presentation_candidate?.presentation?.sequence_audio_playback, project.audio_target, assetManifest.records);
  const targets=[];for(const target of request.targets){t=performance.now();const builder=TARGET_BUILDERS[target];const result=builder({project,request,identity,bakeDir,outRoot,assetManifest,runtimeEvidence,assetDatabase,publicAssetManifest:sealedPublicAssetManifest,networkCompilation,browserRuntime,headlessRuntime,replayRuntime,authorityObserverSources});targets.push({target,target_root:result.receipt.target_root,files:result.receipt.files.length,profile:TARGET_PROFILES[target]});mark(`target:${target}`,t,{files:result.receipt.files.length});}
  fs.rmSync(bakeDir,{recursive:true,force:true});
  const receiptBase = {format:'reality-build.receipt.v0.2',version:'0.2.0-alpha.1',build_id:identity.build_id,build_key:identity.build_key,implementation_root:identity.implementation_root,project_id:project.identity.project_id,project_root:identity.project_root,request_root:request.request_root,semantic_request_root:identity.semantic_request_root,graph_root:graph.graph_root,asset_database_root:assetDatabase.evidence?.database_root??null,network_compilation_root:networkCompilation?.compilation_root??null,asset_plan_root:assetDatabase.plan?.plan_root??null,asset_sync_root:assetDatabase.sync_receipt?.sync_root??null,asset_cache_index_root:assetDatabase.cache_index?.index_root??null,asset_manifest_root:sealedPublicAssetManifest.manifest_root,preflight_root:preflight.preflight_root,runtime_evidence_root:runtimeEvidence.evidence.evidence_root,runtime_timeline_root:runtimeEvidence.timeline.timeline_root,runtime_replay_root:runtimeEvidence.replay.replay_root,runtime_deterministic:runtimeEvidence.replay.deterministic,spatial_initial_snapshot_root:runtimeEvidence.spatial_initial_snapshot?.stateRoot??null,spatial_snapshot_root:runtimeEvidence.spatial_snapshot?.stateRoot??null,spatial_world_id:runtimeEvidence.spatial_world?.worldId??null,spatial_frame_plan_root:runtimeEvidence.spatial_frame_plan?.frameRoot??null,spatial_final_frame_root:runtimeEvidence.evidence.spatial_final_frame_root??null,spatial_causal_delta_root:runtimeEvidence.spatial_causal_delta?.deltaRoot??null,spatial_runtime_manifest_root:runtimeEvidence.spatial_runtime_manifest?.manifest_root??null,...(runtimeEvidence.rcl_spatial_lowering?{rcl_spatial_lowering_root:runtimeEvidence.rcl_spatial_lowering.lowering_root}:{}),spatial_replay_bundle_root:runtimeEvidence.evidence.spatial_replay_bundle_root??null,spatial_replay_result_root:runtimeEvidence.evidence.spatial_replay_result_root??null,spatial_replay_deterministic:runtimeEvidence.evidence.spatial_replay_deterministic??null,gpu_frame_plan_root:runtimeEvidence.evidence.gpu_frame_plan_root,gpu_resource_root:runtimeEvidence.evidence.gpu_resource_root,gpu_command_root:runtimeEvidence.evidence.gpu_command_root,gpu_frame_summary_root:runtimeEvidence.evidence.gpu_frame_summary_root,gpu_viewport_manifest_root:runtimeEvidence.evidence.gpu_viewport_manifest_root,navigation_manifest_root:runtimeEvidence.navigation_manifest?.manifest_root??null,navigation_receipt_root:runtimeEvidence.navigation_manifest?.receipt?.receipt_root??null,spatial_deterministic:runtimeEvidence.evidence.spatial_deterministic,mode:request.mode,quality_profile:request.quality_profile,app:clone(request.app),build_time:request.build_time,targets,deterministic_outputs:request.policy.deterministic,environment_evidence:true,status:'built'};
  const integrity = createIntegrityManifest(receiptBase);
  writeJson(path.join(outRoot,'integrity-manifest.json'),integrity);
  const coreNames=['build-graph.json','validation.json','build-preflight.json',...(networkCompilation?['network-world-compilation.json']:[]),'runtime-evidence.json','runtime-timeline.json','runtime-replay.json','runtime-checkpoint.json','spatial-initial-snapshot.json','spatial-world.json','spatial-scene.json','spatial-frame-plan.json','spatial-snapshot.json','spatial-causal-delta.json','spatial-runtime.manifest.json','gpu-frame-plan.json','gpu-frame-summary.json','gpu-viewport.manifest.json','asset-manifest.json'];coreNames.push(...spatialReplayOutputNames(request));if(runtimeEvidence.navigation_manifest)coreNames.push('tilemap-navigation.manifest.json');if(assetDatabase.enabled)coreNames.push('asset-database.json','asset-change-plan.json','asset-database-sync.json','asset-cache-index.json');coreNames.push('integrity-manifest.json');const coreFiles=coreNames.map(rel=>({path:rel,size:fs.statSync(path.join(outRoot,rel)).size,sha256:sha256File(path.join(outRoot,rel))}));
  const receipt = seal({...receiptBase, core_files: coreFiles, integrity_root: integrity.integrity_root}, 'receipt_root');
  writeJson(path.join(outRoot,'build-receipt.json'),receipt);
  const verification=verifyBuild(outRoot);if(!verification.valid)throw new BuildError('BUILD_SELF_VERIFY_FAILED','',verification);
  writeJson(path.join(outRoot,'build-metrics.json'),{format:'reality-build.metrics.v0.2',build_id:identity.build_id,total_ms:Number((performance.now()-started).toFixed(3)),phases:metrics,not_part_of_deterministic_root:true});
  return{...receipt,cache_hit:false,asset_cache_summary:assetDatabase.observation?.summary??null,verification};
}

export function inspectBuild(outRoot){const v=verifyBuild(outRoot);return{...v,output_dir:path.resolve(outRoot)};}
