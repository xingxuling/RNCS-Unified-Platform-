import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ensureDir,emptyDir,writeJson,fileManifest,seal,safeName,copyFileDeterministic,BuildError,sha256File,rootHash} from './canonical.mjs';
import {assetRuntimeMap,copyBakedAssets,writeAssetDatabaseEvidence,assetDatabasePayload} from './assets.mjs';
import {runtimeEvidenceSummary} from './runtime-evidence.mjs';
import {materializeSpatialAssetPayloads,writeSpatialAssetPayloadManifest} from './presentation-assets.mjs';
import {buildBrowserRuntimeSources,renderIndexHtml} from './runtime-template.mjs';
import {createBuildUIInputRuntime} from './ui-input.mjs';
import {compileWindowsNativeHost} from './native-host.mjs';
import {commandInvocation,findCommand,inspectToolchains} from './preflight.mjs';
import {compileAudioTargetPlan} from '@taowind/audio-target-runtime';
import {selectBuildWorldBodyEventPlan} from './world-body-candidate.mjs';
import {buildHeadlessRuntime, HEADLESS_RUNTIME_FILE, REPLAY_BRANCH_FILE, REPLAY_BRANCH_SOURCE} from './headless-runtime.mjs';
import {AUTHORITY_OBSERVER_ENDPOINT,AUTHORITY_OBSERVER_EVENTS_ENDPOINT,AUTHORITY_SESSION_PREFIX,authorityObserverRoutes,buildAuthorityObserverSources,materializeAuthorityObserver} from './authority-observer.mjs';
import {createAuthorityObserverEvents} from './authority-observer-events.mjs';
import {materializeObserverAssets} from './authority-observer-assets.mjs';
import {RCL_SPATIAL_LOWERING_FILE,verifyArchivedRclSpatialReplay} from './rcl-spatial-replay.mjs';
import {authoritySnapshotEtag} from '@taowind/reality-network-runtime/authority-snapshot';

const NETWORK_CHECKPOINT_AUTO_RECOVER_ENV = 'RNCS_NETWORK_CHECKPOINT_AUTO_RECOVER';
const NETWORK_AUTHORITY_HISTORY_TICKS_ENV = 'RNCS_NETWORK_AUTHORITY_HISTORY_TICKS';

function writeText(file,text){ensureDir(path.dirname(file));fs.writeFileSync(file,text);fs.utimesSync(file,new Date(0),new Date(0));return file;}
function buildDataSource(payload){return `window.__REALITY_BUILD__=${JSON.stringify(payload).replaceAll('<','\\u003c')};\n`;}
function manifestForTarget(dir,target,buildIdentity){
  const files=fileManifest(dir,{exclude:['target-receipt.json']});
  const receipt=seal({format:'reality-build.target-receipt.v0.2',version:'0.2.0-alpha.1',target,build_id:buildIdentity.build_id,build_key:buildIdentity.build_key,files},'target_root');
  writeJson(path.join(dir,'target-receipt.json'),receipt);return receipt;
}
function runtimeSequencePlayback(authoredPlayback){
  if(!authoredPlayback)return null;
  const {studio_sequence,studio_bindings,studio_audio_profile,...playback}=authoredPlayback;
  return playback;
}
function rclSpatialPlaybackPayload(runtimeEvidence){
  const binding=runtimeEvidence?.evidence?.rcl_spatial_lowering;
  const replay=runtimeEvidence?.spatial_replay_bundle;
  if(!binding||!replay)return {};
  const commandTicks=new Set(replay.commands.map(command=>command.tick));
  const checkpoints=replay.checkpoints.filter(checkpoint=>commandTicks.has(checkpoint.tick))
    .map(({tick,before_state_root,state_root})=>({tick,before_state_root,state_root}));
  return {rcl_replay:{lowering_root:binding.lowering_root,initial_state_root:replay.initial_snapshot.stateRoot,
    commands:replay.commands,checkpoints}};
}
function runtimePayload(project,assets,request,identity,target,runtimeEvidence,assetDatabase=null,publicAssetManifest=null,presentationAssets=null){
  const presentation=request.presentation_candidate?.presentation;
  const eventPlan=selectBuildWorldBodyEventPlan(project,presentation);
  const cameraPlayback=runtimeSequencePlayback(presentation?.sequence_camera_playback);
  const animationPlayback=runtimeSequencePlayback(presentation?.sequence_animation_playback);
  const audioPlayback=runtimeSequencePlayback(presentation?.sequence_audio_playback);
  const compiledScene=runtimeEvidence?.spatial_scene;
  const spatialScene=compiledScene&&cameraPlayback?.cuts.some(cut=>cut.camera_binding?.motion)
    ? {...compiledScene,cameras:presentation.scene.cameras}
    : compiledScene;
  return{project:artifactProject(project),assets,asset_database:assetDatabasePayload(assetDatabase,publicAssetManifest),ui_input_runtime:createBuildUIInputRuntime(project),build:{format:'reality-build.runtime.v0.2',build_id:identity.build_id,build_key:identity.build_key,target,mode:request.mode,quality_profile:request.quality_profile,app:request.app,build_time:request.build_time},runtime_evidence:runtimeEvidenceSummary(runtimeEvidence),spatial_runtime:{state_root:runtimeEvidence?.spatial_snapshot?.stateRoot??null,causal_delta_root:runtimeEvidence?.spatial_causal_delta?.deltaRoot??null,manifest_root:runtimeEvidence?.spatial_runtime_manifest?.manifest_root??null,navigation_manifest_root:runtimeEvidence?.navigation_manifest?.manifest_root??null,manifest:runtimeEvidence?.spatial_runtime_manifest??null,snapshot:runtimeEvidence?.spatial_snapshot??null,navigation_manifest:runtimeEvidence?.navigation_manifest??null,world:runtimeEvidence?.spatial_world??null},spatial_3d_runtime:{preferred_backend:'webgpu',fallback_backend:'canvas2d-projective',initial_state_root:runtimeEvidence?.spatial_initial_snapshot?.stateRoot??null,world:runtimeEvidence?.spatial_world??null,snapshot:runtimeEvidence?.spatial_initial_snapshot??null,scene:spatialScene??null,frame_plan:runtimeEvidence?.spatial_frame_plan??null,frame_root:runtimeEvidence?.spatial_frame_plan?.frameRoot??null,animation_policy:request.presentation_candidate?.presentation?.animation_policy??project?.spatial3d?.presentation_animation_policy??null,sequence_frame_projection:request.presentation_candidate?.presentation?.sequence_frame_projection??project?.spatial3d?.sequence_frame_projection??null,...(cameraPlayback?{sequence_camera_playback:cameraPlayback}:{}),...(animationPlayback?{sequence_animation_playback:animationPlayback}:{}),...(audioPlayback?{sequence_audio_playback:audioPlayback}:{}),...rclSpatialPlaybackPayload(runtimeEvidence),world_body_event_delivery_plan:eventPlan,initial_animation_root:runtimeEvidence?.evidence?.presentation_animation_root??null,asset_cache:request.asset_cache??{enabled:true,max_bytes:null},asset_payloads:presentationAssets},spatial_replay:{bundle_file:runtimeEvidence?.spatial_replay_bundle?'spatial-replay-bundle.json':null,result_file:runtimeEvidence?.spatial_replay_result?'spatial-replay-result.json':null,bundle_root:runtimeEvidence?.evidence?.spatial_replay_bundle_root??null,result_root:runtimeEvidence?.evidence?.spatial_replay_result_root??null,deterministic:runtimeEvidence?.evidence?.spatial_replay_deterministic??null,checkpoint_count:runtimeEvidence?.evidence?.spatial_replay_checkpoint_count??0},gpu_runtime:{preferred_backend:'webgpu',fallback_backend:'canvas2d',frame_plan_root:runtimeEvidence?.gpu_frame_plan?.framePlanRoot??runtimeEvidence?.gpu_frame_summary?.frame_plan_root??null,frame_summary_root:runtimeEvidence?.gpu_frame_summary?.summary_root??null,viewport_manifest_root:runtimeEvidence?.gpu_viewport_manifest?.manifest_root??null},gpu_frame_plan:runtimeEvidence?.gpu_frame_plan??null,gpu_frame_summary:runtimeEvidence?.gpu_frame_summary??null,gpu_viewport_manifest:runtimeEvidence?.gpu_viewport_manifest??null};}
function writeUIInputManifest(dir,payload){if(payload?.ui_input_runtime)writeJson(path.join(dir,'ui-input.manifest.json'),payload.ui_input_runtime.manifest);}
function embeddedHtml({project,request,identity,assetManifest,publicAssetManifest,target,runtimeEvidence,assetDatabase,browserRuntime=buildBrowserRuntimeSources()}){const assets=assetRuntimeMap(assetManifest,{embedded:true}),audioTargetPlan=project.audio_target?compileAudioTargetPlan(project.audio_target,{records:assetManifest.records,embedded:true}):null,runtimeProject=audioTargetPlan?{...project,audio_target_plan:audioTargetPlan}:project,presentationAssets=materializeSpatialAssetPayloads(request.presentation_candidate,{embedded:true}),payload=runtimePayload(runtimeProject,assets,request,identity,target,runtimeEvidence,assetDatabase,publicAssetManifest,presentationAssets);return renderIndexHtml({title:request.app.title,inline:true,...browserRuntime,payload});}
function writeTargetAssetEvidence(dir,assetDatabase,publicAssetManifest){writeAssetDatabaseEvidence(dir,{assetDatabase,assetManifest:publicAssetManifest});}
function artifactProject(project){const out=structuredClone(project);if(out.assets){out.assets.import_roots=[];for(const record of Object.values(out.assets.registry??{})){if(record.source){delete record.source.absolute_path;delete record.source.source_root;}for(const file of record.files??[])delete file.absolute_path;}}return out;}
function writeRuntimeEvidenceFiles(dir,runtimeEvidence){if(!runtimeEvidence)return;writeJson(path.join(dir,'runtime-evidence.json'),runtimeEvidence.evidence);writeJson(path.join(dir,'runtime-timeline.json'),runtimeEvidence.timeline);writeJson(path.join(dir,'runtime-replay.json'),runtimeEvidence.replay);writeJson(path.join(dir,'runtime-checkpoint.json'),runtimeEvidence.checkpoint);writeJson(path.join(dir,'spatial-initial-snapshot.json'),runtimeEvidence.spatial_initial_snapshot);writeJson(path.join(dir,'spatial-world.json'),runtimeEvidence.spatial_world);writeJson(path.join(dir,'spatial-scene.json'),runtimeEvidence.spatial_scene);writeJson(path.join(dir,'spatial-frame-plan.json'),runtimeEvidence.spatial_frame_plan);writeJson(path.join(dir,'spatial-snapshot.json'),runtimeEvidence.spatial_snapshot);writeJson(path.join(dir,'spatial-causal-delta.json'),runtimeEvidence.spatial_causal_delta);writeJson(path.join(dir,'spatial-runtime.manifest.json'),runtimeEvidence.spatial_runtime_manifest);if(runtimeEvidence.spatial_replay_bundle)writeJson(path.join(dir,'spatial-replay-bundle.json'),runtimeEvidence.spatial_replay_bundle);if(runtimeEvidence.spatial_replay_result)writeJson(path.join(dir,'spatial-replay-result.json'),runtimeEvidence.spatial_replay_result);if(runtimeEvidence.rcl_spatial_lowering)writeJson(path.join(dir,RCL_SPATIAL_LOWERING_FILE),runtimeEvidence.rcl_spatial_lowering);if(runtimeEvidence.navigation_manifest)writeJson(path.join(dir,'tilemap-navigation.manifest.json'),runtimeEvidence.navigation_manifest);writeJson(path.join(dir,'gpu-frame-plan.json'),runtimeEvidence.gpu_frame_plan);writeJson(path.join(dir,'gpu-frame-summary.json'),runtimeEvidence.gpu_frame_summary);writeJson(path.join(dir,'gpu-viewport.manifest.json'),runtimeEvidence.gpu_viewport_manifest);}
function replayVerifierSource(){
  return `import fs from'node:fs';
import path from'node:path';
import{createHash}from'node:crypto';
import{fileURLToPath}from'node:url';
import{isDeepStrictEqual,parseArgs}from'node:util';
import{UnifiedManufacturingSession,verifyRclReplayAttachment,verifySpatialReplayBranch,verifySpatialReplayBundle}from'./${HEADLESS_RUNTIME_FILE}';
const root=path.dirname(fileURLToPath(import.meta.url));
function readSpatialEvidence(file){
  try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return null;}
}
function report(result){
  console.log(JSON.stringify(result,null,2));
  if(!result.ok)process.exitCode=1;
}
function verifyExternalArchive(args){
  const format='reality-build.spatial-archive-verification.v0.1';
  try{
    const {values,tokens}=parseArgs({args,tokens:true,options:{
      archive:{type:'string'},parent:{type:'string'},'sample-tick':{type:'string'},
    }});
    if(tokens.length!==new Set(tokens.map(token=>token.name)).size)throw new Error('SPATIAL_REPLAY_ARCHIVE_OPTION_DUPLICATE');
    if(!values.archive)throw new Error('SPATIAL_REPLAY_ARCHIVE_REQUIRED');
    const archive=readSpatialEvidence(values.archive);
    if(!archive)throw new Error('SPATIAL_REPLAY_ARCHIVE_UNREADABLE');
    const sampleValue=values['sample-tick'];
    const sampleTick=sampleValue===undefined?undefined:/^(0|[1-9][0-9]*)$/.test(sampleValue)?Number(sampleValue):null;
    const verification=verifySpatialReplayBundle(archive,{sampleTick});
    const rclLowering=verification.deterministic?verifyRclReplayAttachment(archive):null;
    let lineage;
    if(values.parent!==undefined){
      const parent=readSpatialEvidence(values.parent);
      if(!parent)throw new Error('SPATIAL_REPLAY_PARENT_UNREADABLE');
      lineage=verifySpatialReplayBranch(parent,archive);
    }
    report({format,archive:verification,...(lineage?{lineage}:{}),...(rclLowering?{rcl_spatial_lowering:rclLowering}:{}),
      ok:verification.deterministic&&(sampleTick===undefined||verification.sample!==null)&&(!lineage||lineage.valid)&&(!rclLowering||rclLowering.valid)});
  }catch(error){report({format,archive:null,error:error.message,ok:false});}
}
function verifyPackagedReplay(args){
const project=JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8'));
const evidence=JSON.parse(fs.readFileSync(path.join(root,'runtime-evidence.json'),'utf8'));
const session=new UnifiedManufacturingSession(project,{sessionId:'build-runtime:'+evidence.build_id});
session.createRuntimeCheckpoint('build-initial');
for(const input of evidence.trace??[])session.step(input);
const replay=session.replayRuntime({verify:true});
const spatialSession=new UnifiedManufacturingSession(project,{sessionId:'build-spatial-replay:'+evidence.build_id});
for(const commands of evidence.spatial_trace??[])spatialSession.spatial.step({commands});
const spatialStateRoot=spatialSession.spatial.lastSnapshot.stateRoot;
const spatialBundleFile=path.join(root,'spatial-replay-bundle.json');
const spatialResultFile=path.join(root,'spatial-replay-result.json');
const sampleOption=args.indexOf('--sample-tick');
const sampleRequested=sampleOption>=0;
const sampleValue=args[sampleOption+1];
const sampleTick=!sampleRequested?undefined:sampleOption===args.lastIndexOf('--sample-tick')
  &&/^(0|[1-9][0-9]*)$/.test(sampleValue??'')?Number(sampleValue):null;
const expectedBundleRoot=evidence.spatial_replay_bundle_root;
const expectedResultRoot=evidence.spatial_replay_result_root;
const spatialBundle=readSpatialEvidence(spatialBundleFile);
const spatialArtifact=readSpatialEvidence(spatialResultFile);
const spatialVerification=spatialBundle?verifySpatialReplayBundle(spatialBundle,{includeResult:true,sampleTick}):null;
const spatialReplay=spatialVerification?.result;
const spatialReplayOk=expectedBundleRoot==null&&expectedResultRoot==null
  ? !fs.existsSync(spatialBundleFile)&&!fs.existsSync(spatialResultFile)
  : Boolean(expectedBundleRoot&&expectedResultRoot&&spatialReplay
    &&spatialBundle.bundle_root===expectedBundleRoot&&spatialReplay.replay_root===expectedResultRoot
    &&isDeepStrictEqual(JSON.parse(JSON.stringify(spatialReplay)),spatialArtifact));
${verifyArchivedRclSpatialReplay.toString()}
const rclFile=path.join(root,'${RCL_SPATIAL_LOWERING_FILE}');
const rclFileExists=fs.existsSync(rclFile);
let rclReplayOk=null;
if(rclFileExists||evidence.rcl_spatial_lowering||spatialBundle?.metadata?.rcl_spatial_lowering){
  try{
    const bytes=fs.readFileSync(rclFile);
    rclReplayOk=verifyArchivedRclSpatialReplay(evidence.rcl_spatial_lowering,JSON.parse(bytes),createHash('sha256').update(bytes).digest('hex'),spatialBundle);
  }catch{rclReplayOk=false;}
}
const spatialDeterministic=evidence.spatial_deterministic===true&&spatialStateRoot===evidence.spatial_final_state_root;
const packageOk=replay.deterministic&&replay.replay_root===evidence.replay_root
  &&spatialDeterministic&&spatialReplayOk&&rclReplayOk!==false;
const sample=packageOk?spatialVerification?.sample??null:null;
const result={
  format:'reality-build.replay-verification.v0.3',build_id:evidence.build_id,evidence_root:evidence.evidence_root,
  expected_replay_root:evidence.replay_root,actual_replay_root:replay.replay_root,deterministic:replay.deterministic,
  expected_spatial_state_root:evidence.spatial_final_state_root,actual_spatial_state_root:spatialStateRoot,
  spatial_deterministic:spatialDeterministic,spatial_replay_bundle_root:expectedBundleRoot??null,
  spatial_replay_result_root:expectedResultRoot??null,spatial_replay_deterministic:spatialVerification?.deterministic??null,
  spatial_replay_ok:spatialReplayOk,...(rclReplayOk===null?{}:{rcl_spatial_lowering_ok:rclReplayOk}),
  ...(sampleRequested?{spatial_sample:sample,spatial_sample_error:sample?null:
    spatialVerification?.sample_error??'SPATIAL_REPLAY_SAMPLE_UNAVAILABLE'}:{}),
  ok:packageOk&&(!sampleRequested||sample!==null),
};
report(result);
}
const args=process.argv.slice(2);
if(args.some(arg=>arg==='--archive'||arg.startsWith('--archive=')||arg==='--parent'||arg.startsWith('--parent='))){
  verifyExternalArchive(args);
}else{
  verifyPackagedReplay(args);
}
`;}
export function createHeadlessAuthorityLifecycle(initialize, restore) {
  let initialized = null;
  let recovery = null;
  async function ensure() {
    do {
      if (recovery) await recovery.catch(() => {});
      initialized ??= Promise.resolve().then(initialize).catch(error => {
        initialized = null;
        throw error;
      });
      await initialized;
    } while (recovery);
  }
  function recover() {
    if (recovery) return recovery;
    const previous = initialized;
    recovery = (async () => {
      await previous?.catch(() => {});
      const recovered = await restore();
      if (recovered.status === 'RECOVERED') initialized = Promise.resolve();
      return recovered;
    })().finally(() => { recovery = null; });
    return recovery;
  }
  return {ensure, recover};
}

function acquireHeadlessCheckpointLease(filePath, host) {
  if (!path.isAbsolute(filePath)) throw new Error('NETWORK_CHECKPOINT_STORE_ABSOLUTE_PATH_REQUIRED');
  const requested = path.resolve(filePath);
  fs.mkdirSync(path.dirname(requested), { recursive: true });
  const directory = fs.realpathSync(path.dirname(requested));
  const checkpoint = path.join(directory, path.basename(requested));
  const lock = `${checkpoint}.owner`;
  const candidate = fs.mkdtempSync(path.join(directory, '.rncs-checkpoint-owner-'));
  const ownerName = `${path.basename(candidate)}.json`;
  const format = 'rncs.headless-checkpoint-owner.v0.1';

  function removeOwner(name) {
    if (name) {
      try { fs.unlinkSync(path.join(lock, name)); }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    try { fs.rmdirSync(lock); }
    catch (error) { if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error; }
  }

  function discardDeadOwner() {
    let entries;
    try { entries = fs.readdirSync(lock); }
    catch (error) {
      if (error.code === 'ENOENT') return;
      throw error;
    }
    if (entries.length === 0) return removeOwner();
    if (entries.length !== 1 || !/^\.rncs-checkpoint-owner-[a-zA-Z0-9]+\.json$/.test(entries[0])) throw new Error('NETWORK_CHECKPOINT_OWNER_INVALID');
    const [name] = entries;
    let owner;
    try { owner = JSON.parse(fs.readFileSync(path.join(lock, name), 'utf8')); }
    catch (error) {
      if (error.code === 'ENOENT') return;
      throw error;
    }
    if (owner?.format !== format || !Number.isSafeInteger(owner.pid) || owner.pid <= 0 || owner.pid > 0x7fff_ffff) throw new Error('NETWORK_CHECKPOINT_OWNER_INVALID');
    if (owner.host !== host) throw new Error('NETWORK_CHECKPOINT_PATH_IN_USE');
    try { process.kill(owner.pid, 0); }
    catch (error) {
      if (error.code === 'ESRCH') return removeOwner(name);
      if (error.code !== 'EPERM') throw error;
    }
    throw new Error('NETWORK_CHECKPOINT_PATH_IN_USE');
  }

  try {
    fs.writeFileSync(path.join(candidate, ownerName), JSON.stringify({ format, host, pid: process.pid }));
    // Install the owner record and its directory together. A stale owner removal cannot unlink a new owner's distinct record.
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        fs.renameSync(candidate, lock);
        return { filePath: checkpoint, release: () => removeOwner(ownerName) };
      } catch (error) {
        if (!['EEXIST', 'ENOTEMPTY', 'EPERM', 'EACCES'].includes(error.code)) throw error;
        discardDeadOwner();
      }
    }
    throw new Error('NETWORK_CHECKPOINT_PATH_IN_USE');
  } finally {
    fs.rmSync(candidate, { recursive: true, force: true });
  }
}

function headlessServerSource({networkEnabled=false,observerProjection=null}={}){
  const networkImport=networkEnabled?`import{RealityNetworkRuntime,NetworkSessionCheckpointStore}from'./${HEADLESS_RUNTIME_FILE}';\nimport{hostname}from'node:os';\n`:'';
  const networkBootstrap=networkEnabled?`const networkCompilation=JSON.parse(fs.readFileSync(path.join(root,'network-world-compilation.json'),'utf8'));
const networkRuntime=new RealityNetworkRuntime();
const networkSessionId='build-network:'+evidence.build_id;
let networkReady=null;
const ensureNetworkSession=async()=>{networkReady??=networkRuntime.createSessionFromCompilation({sessionId:networkSessionId,compilation:networkCompilation});await networkReady;return networkSessionId;};
const networkAuthoritySessionId=${JSON.stringify(AUTHORITY_SESSION_PREFIX)}+evidence.build_id;
const networkCheckpointPath=String(process.env.RNCS_NETWORK_CHECKPOINT_PATH??'').trim();
const networkCheckpointStartup=process.env[${JSON.stringify(NETWORK_CHECKPOINT_AUTO_RECOVER_ENV)}]??'0';
if(!['0','1'].includes(networkCheckpointStartup))throw new Error('NETWORK_CHECKPOINT_AUTO_RECOVER_INVALID');
const historyTicksValue=process.env[${JSON.stringify(NETWORK_AUTHORITY_HISTORY_TICKS_ENV)}];
const historyTicks=historyTicksValue===undefined?undefined:Number(historyTicksValue);
if(historyTicksValue!==undefined&&(!/^(0|[1-9][0-9]*)$/.test(historyTicksValue)
  ||!Number.isSafeInteger(historyTicks)||historyTicks<2))throw new Error('NETWORK_AUTHORITY_HISTORY_TICKS_INVALID');
${acquireHeadlessCheckpointLease.toString()}
const networkCheckpointLease=networkCheckpointPath?acquireHeadlessCheckpointLease(networkCheckpointPath,hostname()):null;
if(networkCheckpointLease)process.once('exit',()=>{try{networkCheckpointLease.release();}catch{}});
const networkCheckpointStore=networkCheckpointLease?new NetworkSessionCheckpointStore({filePath:networkCheckpointLease.filePath,sessionId:networkAuthoritySessionId,compilation:networkCompilation}):null;
const requireNetworkCheckpointStore=()=>{if(!networkCheckpointStore)throw Object.assign(new Error('NETWORK_CHECKPOINT_PATH_REQUIRED'),{code:'NETWORK_CHECKPOINT_PATH_REQUIRED'});return networkCheckpointStore;};
${createHeadlessAuthorityLifecycle.toString()}
const networkAuthority=createHeadlessAuthorityLifecycle(
  ()=>networkRuntime.createSessionFromCompilation({sessionId:networkAuthoritySessionId,compilation:networkCompilation,historyTicks}),
  async()=>{
    const recovered=await requireNetworkCheckpointStore().recover();
    if(recovered.status!=='RECOVERED')return recovered;
    if(recovered.checkpoint.sessionId!==networkAuthoritySessionId)return {status:'CORRUPT',source:null,diagnostics:{session:'NETWORK_CHECKPOINT_SESSION_MISMATCH'}};
    await networkRuntime.createSessionFromCheckpoint({checkpoint:recovered.checkpoint,compilation:networkCompilation,historyTicks});
    return recovered;
  },
);
const ensureNetworkAuthoritySession=()=>networkAuthority.ensure();
if(networkCheckpointStartup==='1'){
  const recovered=await networkAuthority.recover();
  if(recovered.status==='EMPTY')await ensureNetworkAuthoritySession();
  else if(recovered.status!=='RECOVERED')throw new Error('NETWORK_CHECKPOINT_STARTUP_'+recovered.status+':'+JSON.stringify(recovered.diagnostics));
}
${authoritySnapshotEtag.toString()}
${createAuthorityObserverEvents.toString()}
const observerEvents=createAuthorityObserverEvents();
function authorityRevision(){
  const revision=networkRuntime.getSnapshotRevision({sessionId:networkAuthoritySessionId});
  return {...revision,etag:authoritySnapshotEtag(revision)};
}
let latestAuthorityResponse=null;
function sendAuthorityNotModified(res,headers){
  res.writeHead(304,{...headers,'access-control-allow-origin':'*'});res.end();
}
function serveAuthoritySnapshot(req,res){
  const {etag}=authorityRevision();
  const headers={'cache-control':'no-store',...(etag?{etag}:{})};
  const requested=req.headers['if-none-match'];
  if(requested&&(requested.trim()==='*'||etag&&requested.split(',').some(candidate=>{
    const tag=candidate.trim();return tag===etag||tag===etag.slice(2);
  }))){
    return sendAuthorityNotModified(res,headers);
  }
  if(etag&&latestAuthorityResponse?.etag===etag)return sendJson(res,200,latestAuthorityResponse.bytes,headers);
  const snapshot=networkRuntime.pullSnapshot({sessionId:networkAuthoritySessionId,reason:'http-authority-client'});
  const bytes=Buffer.from(JSON.stringify(snapshot));
  latestAuthorityResponse=etag?{etag,bytes}:null;
  return sendJson(res,200,bytes,headers);
}
${authorityObserverRoutes(observerProjection)}
`:'';
  const networkRoutes=networkEnabled?`if(serveAuthorityObserver(req,res,u))return;
if(req.method==='GET'&&u.pathname===${JSON.stringify(AUTHORITY_OBSERVER_EVENTS_ENDPOINT)}){await ensureNetworkAuthoritySession();return observerEvents.subscribe(res,authorityRevision());}
if(req.method==='GET'&&u.pathname==='/network/health'){await ensureNetworkSession();return send(res,200,networkRuntime.getSessionHealth({sessionId:networkSessionId}));}
if(req.method==='POST'&&u.pathname==='/network/join'){const input=await body(req);await ensureNetworkSession();return send(res,200,await networkRuntime.joinCompiledSlot({sessionId:networkSessionId,slotId:input.slot_id??input.slotId,subjectId:input.subject_id??input.subjectId}));}
if(req.method==='POST'&&u.pathname==='/network/input'){const input=await body(req);await ensureNetworkSession();return send(res,200,networkRuntime.submitInput({sessionId:networkSessionId,playerId:input.player_id??input.playerId,command:input.command??{},targetServerTick:input.target_server_tick??input.targetServerTick}));}
if(req.method==='POST'&&u.pathname==='/network/tick'){const input=await body(req);await ensureNetworkSession();return send(res,200,networkRuntime.advanceServerTick({sessionId:networkSessionId,ticks:Math.max(1,Math.min(120,Number(input.ticks??1)))}));}
if(req.method==='POST'&&u.pathname==='/network/disconnect'){const input=await body(req);await ensureNetworkSession();return send(res,200,networkRuntime.disconnect({sessionId:networkSessionId,playerId:input.player_id??input.playerId}));}
if(req.method==='POST'&&u.pathname==='/network/reconnect'){const input=await body(req);await ensureNetworkSession();return send(res,200,networkRuntime.reconnect({sessionId:networkSessionId,playerId:input.player_id??input.playerId}));}
if(req.method==='GET'&&u.pathname==='/network/authority/health'){await ensureNetworkAuthoritySession();return send(res,200,networkRuntime.getSessionHealth({sessionId:networkAuthoritySessionId}));}
if(req.method==='POST'&&u.pathname==='/network/authority/join'){const input=await body(req);await ensureNetworkAuthoritySession();return send(res,200,await networkRuntime.joinCompiledSlotAuthority({sessionId:networkAuthoritySessionId,slotId:input.slot_id??input.slotId,subjectId:input.subject_id??input.subjectId}));}
if(req.method==='POST'&&u.pathname==='/network/authority/input'){const input=await body(req);await ensureNetworkAuthoritySession();return send(res,200,networkRuntime.submitInputPacket({sessionId:networkAuthoritySessionId,input:input.input??input}));}
if(req.method==='POST'&&u.pathname==='/network/authority/tick'){const input=await body(req);await ensureNetworkAuthoritySession();const result=networkRuntime.advanceServerTick({sessionId:networkAuthoritySessionId,ticks:Math.max(1,Math.min(120,Number(input.ticks??1))),includeIntermediateAcknowledgements:true});observerEvents.publish(authorityRevision());return send(res,200,result);}
if(req.method==='GET'&&u.pathname==='/network/authority/snapshot'){await ensureNetworkAuthoritySession();return serveAuthoritySnapshot(req,res);}
if(req.method==='GET'&&u.pathname==='/network/authority/delta'){
  const ticks=u.searchParams.getAll('base_tick'),roots=u.searchParams.getAll('base_state_root');
  const representations=u.searchParams.getAll('representation');
  if(representations.length>1||(representations.length===1&&representations[0]!=='rsr'))return send(res,400,{error:'NETWORK_DELTA_REPRESENTATION_INVALID'});
  const compact=representations.length===1;
  if(ticks.length===0&&roots.length===0&&!compact){
    await ensureNetworkAuthoritySession();
    return send(res,200,networkRuntime.pullDelta({sessionId:networkAuthoritySessionId}));
  }
  const baseTick=Number(ticks[0]),baseStateRoot=roots[0];
  if(ticks.length!==1||roots.length!==1||!/^(0|[1-9][0-9]*)$/.test(ticks[0])||!Number.isSafeInteger(baseTick)
    ||!/^fnv1a64:[a-f0-9]{16}$/.test(baseStateRoot))return send(res,400,{error:'NETWORK_DELTA_BASE_INVALID'});
  await ensureNetworkAuthoritySession();
  const head=authorityRevision();
  if(head.etag&&head.tick===baseTick&&head.stateRoot===baseStateRoot&&req.headers['if-none-match']===head.etag){
    return sendAuthorityNotModified(res,{'cache-control':'no-store',etag:head.etag});
  }
  const delta=networkRuntime.pullDeltaFrom({sessionId:networkAuthoritySessionId,baseTick,baseStateRoot,compact});
  return delta?send(res,200,delta):send(res,409,{error:'NETWORK_DELTA_BASE_UNAVAILABLE'});
}
if(req.method==='POST'&&u.pathname==='/network/authority/checkpoint'){await ensureNetworkAuthoritySession();const store=requireNetworkCheckpointStore(),checkpoint=networkRuntime.createCheckpoint({sessionId:networkAuthoritySessionId}),receipt=await store.save(checkpoint);return send(res,200,{status:'COMMITTED_CANDIDATE',checkpointRoot:checkpoint.checkpointRoot,tick:checkpoint.tick,receipt});}
if(req.method==='POST'&&u.pathname==='/network/authority/recover'){const recovered=await networkAuthority.recover();if(recovered.status!=='RECOVERED')return send(res,409,{error:'NETWORK_CHECKPOINT_UNAVAILABLE',status:recovered.status,source:recovered.source,diagnostics:recovered.diagnostics});observerEvents.publish(authorityRevision());return send(res,200,{status:'RECOVERED_CANDIDATE',source:recovered.source,checkpointRoot:recovered.checkpoint.checkpointRoot,tick:recovered.checkpoint.tick,receipt:recovered.receipt,diagnostics:recovered.diagnostics});}
`:'';
  return `import fs from'node:fs';
import path from'node:path';
import{fileURLToPath}from'node:url';
import{createServer}from'node:http';
import{UnifiedManufacturingSession}from'./${HEADLESS_RUNTIME_FILE}';
${networkImport}const root=path.dirname(fileURLToPath(import.meta.url));
const project=JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8'));
const evidence=JSON.parse(fs.readFileSync(path.join(root,'runtime-evidence.json'),'utf8'));
const session=new UnifiedManufacturingSession(project,{sessionId:'build-runtime:'+evidence.build_id});
session.createRuntimeCheckpoint('build-initial');
for(const input of evidence.trace??[])session.step(input);
${networkBootstrap}const sendJson=(res,status,body,headers={})=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*',...headers});res.end(body);};
const send=(res,status,payload)=>sendJson(res,status,JSON.stringify(payload));
const body=req=>new Promise((resolve,reject)=>{let data='';req.setEncoding('utf8');req.on('data',chunk=>data+=chunk);req.on('end',()=>{try{resolve(data?JSON.parse(data):{})}catch(error){reject(error)}});req.on('error',reject)});
const server=createServer(async(req,res)=>{try{const u=new URL(req.url??'/', 'http://127.0.0.1');
if(req.method==='GET'&&u.pathname==='/health')return send(res,200,{status:'healthy',format:'reality-build.headless-server.v0.2',build_id:evidence.build_id,project_root:project.project_root,replay_root:evidence.replay_root,deterministic:evidence.deterministic,spatial_state_root:session.spatial.lastSnapshot.stateRoot,spatial_deterministic:evidence.spatial_deterministic===true,tick:session.behavior.runtime.state.tick});
if(req.method==='GET'&&u.pathname==='/inspect')return send(res,200,session.inspect());
if(req.method==='GET'&&u.pathname==='/spatial-inspect')return send(res,200,session.spatial.inspect());
if(req.method==='GET'&&u.pathname==='/replay')return send(res,200,session.replayRuntime({verify:true}));
if(req.method==='POST'&&u.pathname==='/step')return send(res,200,session.step((await body(req)).input??{}));
if(req.method==='POST'&&u.pathname==='/spatial-step'){const input=await body(req);return send(res,200,session.spatial.step({commands:input.commands??[]}));}
${networkRoutes}return send(res,404,{error:'NOT_FOUND'});}catch(error){return send(res,400,{error:error.code??'HEADLESS_SERVER_ERROR',message:error.message})}});
server.listen(Number(process.env.PORT??4174),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
`;}

function webServiceWorkerSource(buildKey, directory, files) {
  const integrity = Object.fromEntries([...new Set(files)].map(file => {
    const target = path.join(directory, file === './' ? 'index.html' : file);
    return [file, `sha256-${Buffer.from(sha256File(target), 'hex').toString('base64')}`];
  }));
  const precacheRoot = rootHash(integrity);
  return `const scope = self.registration.scope;
const cachePrefix = 'rncs-reality-build:' + encodeURIComponent(scope) + ':';
const cacheName = cachePrefix + ${JSON.stringify(`${buildKey}:${precacheRoot}`)};
const files = ${JSON.stringify(Object.keys(integrity))};
const integrity = ${JSON.stringify(integrity)};

self.addEventListener('install', event => {
  const requests = files.map(file => new Request(new URL(file, scope), {cache: 'reload', integrity: integrity[file]}));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const older = (await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(older.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(cacheName).then(cache => cache.match(event.request)).then(response => response ?? fetch(event.request)));
});
`;
}

export function buildWebRelease({project,request,identity,bakeDir,outRoot,assetManifest,publicAssetManifest,runtimeEvidence,assetDatabase,browserRuntime=buildBrowserRuntimeSources()}){
  const dir=emptyDir(path.join(outRoot,'web-release'));copyBakedAssets(assetManifest,bakeDir,dir);
  const presentationAssets=materializeSpatialAssetPayloads(request.presentation_candidate,{targetRoot:dir});writeSpatialAssetPayloadManifest(dir,presentationAssets);
  const assets=assetRuntimeMap(assetManifest,{embedded:false}),audioTargetPlan=project.audio_target?compileAudioTargetPlan(project.audio_target,{records:assetManifest.records,embedded:false}):null,runtimeProject=audioTargetPlan?{...project,audio_target_plan:audioTargetPlan}:project,payload=runtimePayload(runtimeProject,assets,request,identity,'web-release',runtimeEvidence,assetDatabase,publicAssetManifest,presentationAssets);writeRuntimeEvidenceFiles(dir,runtimeEvidence);writeTargetAssetEvidence(dir,assetDatabase,publicAssetManifest);writeUIInputManifest(dir,payload);if(audioTargetPlan)writeJson(path.join(dir,'audio-target-plan.json'),audioTargetPlan);
  const scripts = {
    'runtime.js': browserRuntime.runtimeSource, 'rsr-runtime.js': browserRuntime.rsrRuntimeSource,
    'spatial3d-runtime.js': browserRuntime.spatial3dRuntimeSource, 'vsr-runtime.js': browserRuntime.gpuRuntimeSource,
    'ui-input-runtime.js': browserRuntime.uiInputRuntimeSource, 'game.js': browserRuntime.gameSource,
  };
  for (const [name, source] of Object.entries(scripts)) writeText(path.join(dir, name), source);
  writeText(path.join(dir,'build-data.js'),buildDataSource(payload));
  writeText(path.join(dir,'index.html'),renderIndexHtml({title:request.app.title,inline:false}));
  writeJson(path.join(dir,'manifest.webmanifest'),{name:request.app.title,short_name:request.app.title.slice(0,12),id:request.app.app_id,start_url:'./index.html',display:request.app.fullscreen?'fullscreen':'standalone',orientation:request.app.orientation,background_color:'#071426',theme_color:'#071426',version:request.app.version_name});
  const precacheFiles = ['./','./index.html','./runtime.js','./rsr-runtime.js','./spatial3d-runtime.js','./vsr-runtime.js','./ui-input-runtime.js','./game.js','./build-data.js','./manifest.webmanifest',...(payload.ui_input_runtime?['./ui-input.manifest.json']:[]),'./runtime-evidence.json','./runtime-timeline.json','./runtime-replay.json','./runtime-checkpoint.json','./spatial-initial-snapshot.json','./spatial-world.json','./spatial-scene.json','./spatial-frame-plan.json','./spatial-snapshot.json','./spatial-causal-delta.json','./spatial-runtime.manifest.json',...(runtimeEvidence?.spatial_replay_bundle?['./spatial-replay-bundle.json','./spatial-replay-result.json']:[]),'./gpu-frame-plan.json','./gpu-frame-summary.json','./gpu-viewport.manifest.json',...(runtimeEvidence?.navigation_manifest?['./tilemap-navigation.manifest.json']:[]),...(presentationAssets?['./spatial-asset-payload-manifest.json',...presentationAssets.files.map(file=>'./'+file)]:[]),...Object.values(assetManifest.records).flatMap(r=>r.files.map(f=>'./'+f.store_path))];
  writeText(path.join(dir,'service-worker.js'), webServiceWorkerSource(identity.build_key, dir, precacheFiles));
  writeText(path.join(dir,'serve.mjs'),`import http from'node:http';import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';const root=path.dirname(fileURLToPath(import.meta.url)),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.glb':'model/gltf-binary','.gltf':'model/gltf+json'};http.createServer((q,s)=>{const u=new URL(q.url,'http://x'),p=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!p.startsWith(root)||!fs.existsSync(p)){s.writeHead(404);return s.end('404')}s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));\n`);
  writeText(path.join(dir,'启动本地预览.bat'),'@echo off\r\nchcp 65001 >nul\r\ncd /d "%~dp0"\r\nwhere node >nul 2>nul || (echo 缺少 Node.js，亦可直接部署此目录。 & pause & exit /b 1)\r\nnode serve.mjs\r\n');
  writeText(path.join(dir,'start-local-preview.sh'),'#!/usr/bin/env sh\ncd "$(dirname "$0")"\nnode serve.mjs\n');fs.chmodSync(path.join(dir,'start-local-preview.sh'),0o755);
  return{dir,receipt:manifestForTarget(dir,'web-release',identity)};
}

export function buildWebSingle({project,request,identity,outRoot,assetManifest,publicAssetManifest,runtimeEvidence,assetDatabase,browserRuntime}){
  const dir=emptyDir(path.join(outRoot,'web-single'));const file=path.join(dir,`${safeName(request.app.title)}_单文件版.html`);writeText(file,embeddedHtml({project,request,identity,assetManifest,publicAssetManifest,target:'web-single',runtimeEvidence,assetDatabase,browserRuntime}));
  return{dir,file,receipt:manifestForTarget(dir,'web-single',identity)};
}

export function buildWindowsPortable({project,request,identity,outRoot,assetManifest,publicAssetManifest,runtimeEvidence,assetDatabase,browserRuntime}){
  const dir=emptyDir(path.join(outRoot,'windows-portable')),htmlName=`${safeName(request.app.title)}.html`;
  writeText(path.join(dir,htmlName),embeddedHtml({project,request,identity,assetManifest,publicAssetManifest,target:'windows-portable',runtimeEvidence,assetDatabase,browserRuntime}));writeRuntimeEvidenceFiles(dir,runtimeEvidence);writeTargetAssetEvidence(dir,assetDatabase,publicAssetManifest);
  const bat=`@echo off\r\nchcp 65001 >nul\r\nsetlocal\r\ncd /d "%~dp0"\r\nset "APP=%CD%\\${htmlName}"\r\nwhere msedge >nul 2>nul && (start "" msedge --app="file:///%APP:\\=/%" & exit /b 0)\r\nwhere chrome >nul 2>nul && (start "" chrome --app="file:///%APP:\\=/%" & exit /b 0)\r\nstart "" "%APP%"\r\n`;
  writeText(path.join(dir,'启动游戏.bat'),bat);writeText(path.join(dir,'README_Windows便携版.txt'),`${request.app.title}\r\n\r\n双击“启动游戏.bat”即可运行。\r\n该兼容目标仍是浏览器宿主便携包；优先使用 windows-native 生成真正双击 EXE。\r\nBuild ID: ${identity.build_id}\r\n`);
  writeJson(path.join(dir,'app-manifest.json'),{format:'reality-build.windows-portable.v0.2',title:request.app.title,app_id:request.app.app_id,version:request.app.version_name,entry:htmlName,host:'system-browser-app-mode',native_executable:false,build_id:identity.build_id});
  return{dir,receipt:manifestForTarget(dir,'windows-portable',identity)};
}

export function buildWindowsNative({project,request,identity,outRoot,assetManifest,publicAssetManifest,runtimeEvidence,assetDatabase,browserRuntime}){
  const dir=emptyDir(path.join(outRoot,'windows-native')),exeName=`${safeName(request.app.title)}.exe`,outFile=path.join(dir,exeName);
  const html=embeddedHtml({project,request,identity,assetManifest,publicAssetManifest,target:'windows-native',runtimeEvidence,assetDatabase,browserRuntime});writeRuntimeEvidenceFiles(dir,runtimeEvidence);
  const compiled=compileWindowsNativeHost({html,title:request.app.title,appId:request.app.app_id,buildId:identity.build_id,outFile});
  writeJson(path.join(dir,'app-manifest.json'),{format:'reality-build.windows-native.v0.2',title:request.app.title,app_id:request.app.app_id,version:request.app.version_name,entry:exeName,native_executable:true,architecture:'x86_64',render_backend:'system-browser-app-mode',payload:'embedded-html',external_node_required:false,external_script_required:false,build_id:identity.build_id,executable_sha256:compiled.sha256});
  writeText(path.join(dir,'README_Windows原生版.txt'),`${request.app.title}\r\n\r\n直接双击 ${exeName}。\r\n无需 BAT、无需 Node.js；EXE 内嵌完整应用并使用系统 Edge/Chrome 应用窗口呈现。\r\n若系统浏览器不可用，会调用默认浏览器并写入启动错误日志。\r\nBuild ID: ${identity.build_id}\r\n`);
  return{dir,receipt:manifestForTarget(dir,'windows-native',identity)};
}

export function buildHeadlessServer({project,request,identity,outRoot,runtimeEvidence,bakeDir,assetManifest,assetDatabase,publicAssetManifest,networkCompilation,
  headlessRuntime=buildHeadlessRuntime({networkEnabled:Boolean(networkCompilation)}),authorityObserverSources}){
  const dir=emptyDir(path.join(outRoot,'headless-server'));
  const networkEnabled=Boolean(networkCompilation);
  writeJson(path.join(dir,'project.json'),artifactProject(project));
  writeRuntimeEvidenceFiles(dir,runtimeEvidence);
  writeTargetAssetEvidence(dir,assetDatabase,publicAssetManifest);
  if(networkCompilation)writeJson(path.join(dir,'network-world-compilation.json'),networkCompilation);
  const projection=networkEnabled?materializeObserverAssets(networkCompilation,assetManifest,bakeDir):null;
  const observer=networkEnabled?materializeAuthorityObserver(authorityObserverSources??buildAuthorityObserverSources(),{
    buildId:identity.build_id,compilation:networkCompilation,projection,
  }):null;
  for(const [entry,source] of Object.entries(observer?.files??{}))writeText(path.join(dir,entry),source);
  if(projection){
    writeText(path.join(dir,projection.manifest.entry),projection.source);
    for(const {entry,source} of projection.payloads)copyFileDeterministic(source,path.join(dir,entry));
  }
  writeText(path.join(dir,HEADLESS_RUNTIME_FILE),headlessRuntime.source);
  writeText(path.join(dir,'server.mjs'),headlessServerSource({networkEnabled,observerProjection:projection?.manifest}));
  writeText(path.join(dir,'verify-replay.mjs'),replayVerifierSource());
  writeText(path.join(dir,REPLAY_BRANCH_FILE),REPLAY_BRANCH_SOURCE);
  writeJson(path.join(dir,'package.json'),{name:`${safeName(request.app.title,'reality-app').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-headless-server`,version:request.app.version_name,private:true,type:'module',engines:{node:'>=20'},scripts:{start:'node server.mjs',verify:'node verify-replay.mjs'}});
  const networkEndpoints=networkEnabled?['/network/health','/network/join','/network/input','/network/tick','/network/disconnect','/network/reconnect','/network/authority/health','/network/authority/join','/network/authority/input','/network/authority/tick','/network/authority/snapshot','/network/authority/delta','/network/authority/checkpoint','/network/authority/recover',AUTHORITY_OBSERVER_ENDPOINT,AUTHORITY_OBSERVER_EVENTS_ENDPOINT]:[];
  writeJson(path.join(dir,'server-manifest.json'),seal({format:'reality-build.headless-server-manifest.v0.2',version:'0.2.0-alpha.1',build_id:identity.build_id,project_root:project.project_root,entry:'server.mjs',verification_entry:'verify-replay.mjs',branch_entry:REPLAY_BRANCH_FILE,runtime_bundle:{entry:HEADLESS_RUNTIME_FILE,sha256:headlessRuntime.sha256},health_endpoint:'/health',inspect_endpoint:'/inspect',spatial_inspect_endpoint:'/spatial-inspect',step_endpoint:'/step',spatial_step_endpoint:'/spatial-step',replay_endpoint:'/replay',network_runtime_mode:networkEnabled?'loopback-local-candidate':null,network_checkpoint_mode:networkEnabled?'node-local-file-candidate':null,network_checkpoint_path_env:networkEnabled?'RNCS_NETWORK_CHECKPOINT_PATH':null,network_checkpoint_auto_recover_env:networkEnabled?NETWORK_CHECKPOINT_AUTO_RECOVER_ENV:null,network_authority_history_ticks_env:networkEnabled?NETWORK_AUTHORITY_HISTORY_TICKS_ENV:null,network_compilation_root:networkCompilation?.compilation_root??null,network_endpoints:networkEndpoints,...(observer?{authority_observer:observer.manifest}:{}),runtime_evidence:runtimeEvidenceSummary(runtimeEvidence),spatial_runtime_manifest_root:runtimeEvidence.spatial_runtime_manifest?.manifest_root??null,gpu_frame_plan_root:runtimeEvidence.evidence.gpu_frame_plan_root,gpu_frame_summary_root:runtimeEvidence.evidence.gpu_frame_summary_root,gpu_viewport_manifest_root:runtimeEvidence.evidence.gpu_viewport_manifest_root,navigation_manifest_root:runtimeEvidence.navigation_manifest?.manifest_root??null,asset_database_root:assetDatabase?.evidence?.database_root??null},'manifest_root'));
  const networkReadme=networkEnabled?` The /network/* endpoints use the deterministic Reality Network Runtime. The /network/authority/* endpoints expose the compiled authority session over local HTTP and accept verified network.input packets. Open ${AUTHORITY_OBSERVER_ENDPOINT} to view verified snapshots in a browser. RNCS_NETWORK_CHECKPOINT_PATH enables candidate file checkpoints and gives one process at a time ownership of that path on the local host. A replacement process can take ownership after the previous process exits. Set ${NETWORK_CHECKPOINT_AUTO_RECOVER_ENV}=1 to restore the checkpoint before accepting requests. An empty store starts a fresh authority. Invalid checkpoints prevent startup. Set ${NETWORK_AUTHORITY_HISTORY_TICKS_ENV} to retain only that many recent ticks of heavy snapshots and deltas. The checkpoint carries the setting through recovery.`:'';
  writeText(path.join(dir,'README.md'),`# ${request.app.title} Headless Server\n\nRun \`node server.mjs\` with Node.js 20 or later. The bundled RNCS runtime is ready to use offline. The server exposes /health, /inspect, /spatial-inspect, /step, /spatial-step, and /replay. Run \`node verify-replay.mjs\` to verify the replay or \`node branch-replay.mjs --help\` to create an offline branch.${networkReadme}\n`);
  return{dir,receipt:manifestForTarget(dir,'headless-server',identity)};
}

export function buildReplayBundle({project,identity,outRoot,runtimeEvidence,assetDatabase,publicAssetManifest,replayRuntime=buildHeadlessRuntime()}){
  const dir=emptyDir(path.join(outRoot,'replay-bundle'));writeJson(path.join(dir,'project.json'),artifactProject(project));writeRuntimeEvidenceFiles(dir,runtimeEvidence);writeTargetAssetEvidence(dir,assetDatabase,publicAssetManifest);writeText(path.join(dir,HEADLESS_RUNTIME_FILE),replayRuntime.source);writeText(path.join(dir,'verify-replay.mjs'),replayVerifierSource());writeText(path.join(dir,REPLAY_BRANCH_FILE),REPLAY_BRANCH_SOURCE);const spatialReplayFiles=runtimeEvidence.spatial_replay_bundle?['spatial-replay-bundle.json','spatial-replay-result.json']:[];writeJson(path.join(dir,'replay-manifest.json'),seal({format:'reality-build.replay-bundle-manifest.v0.3',version:'0.3.0-alpha.1',build_id:identity.build_id,project_root:project.project_root,entry:'verify-replay.mjs',branch_entry:REPLAY_BRANCH_FILE,runtime_bundle:{entry:HEADLESS_RUNTIME_FILE,sha256:replayRuntime.sha256},runtime_evidence:runtimeEvidenceSummary(runtimeEvidence),spatial_runtime_manifest_root:runtimeEvidence.spatial_runtime_manifest?.manifest_root??null,spatial_replay_bundle_root:runtimeEvidence.evidence.spatial_replay_bundle_root??null,spatial_replay_result_root:runtimeEvidence.evidence.spatial_replay_result_root??null,gpu_frame_plan_root:runtimeEvidence.evidence.gpu_frame_plan_root,gpu_frame_summary_root:runtimeEvidence.evidence.gpu_frame_summary_root,gpu_viewport_manifest_root:runtimeEvidence.evidence.gpu_viewport_manifest_root,navigation_manifest_root:runtimeEvidence.navigation_manifest?.manifest_root??null,asset_database_root:assetDatabase?.evidence?.database_root??null,files:['project.json','runtime-evidence.json','runtime-timeline.json','runtime-replay.json','runtime-checkpoint.json','spatial-snapshot.json','spatial-causal-delta.json','spatial-runtime.manifest.json',...spatialReplayFiles,...(runtimeEvidence.rcl_spatial_lowering?[RCL_SPATIAL_LOWERING_FILE]:[]),'gpu-frame-plan.json','gpu-frame-summary.json','gpu-viewport.manifest.json',...(runtimeEvidence.navigation_manifest?['tilemap-navigation.manifest.json']:[]),'verify-replay.mjs',REPLAY_BRANCH_FILE,HEADLESS_RUNTIME_FILE]},'manifest_root'));return{dir,receipt:manifestForTarget(dir,'replay-bundle',identity)};
}

function javaPackagePath(appId){return appId.split('.').join('/');}
function xmlEscape(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
const ANDROID_SDK_LEVELS={min_sdk:24,target_sdk:35,compile_sdk:35};

export function generateAndroidProject({dir,project,request,identity,assetManifest,publicAssetManifest,runtimeEvidence,assetDatabase,browserRuntime,target='android-project'}){
  emptyDir(dir);const appDir=path.join(dir,'app'),assetsDir=ensureDir(path.join(appDir,'src/main/assets')),uiInputRuntime=createBuildUIInputRuntime(project);
  writeText(path.join(assetsDir,'index.html'),embeddedHtml({project,request,identity,assetManifest,publicAssetManifest,target,runtimeEvidence,assetDatabase,browserRuntime}));writeUIInputManifest(assetsDir,{ui_input_runtime:uiInputRuntime});writeRuntimeEvidenceFiles(assetsDir,runtimeEvidence);writeTargetAssetEvidence(assetsDir,assetDatabase,publicAssetManifest);
  writeText(path.join(dir,'settings.gradle'),`pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }\ndependencyResolutionManagement { repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS); repositories { google(); mavenCentral() } }\nrootProject.name='${safeName(request.app.title,'RealityApp').replaceAll("'",'')}'\ninclude ':app'\n`);
  writeText(path.join(dir,'build.gradle'),`plugins { id 'com.android.application' version '8.5.2' apply false }\n`);
  writeText(path.join(dir,'gradle.properties'),'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nandroid.nonTransitiveRClass=true\n');
  writeText(path.join(appDir,'build.gradle'),`plugins { id 'com.android.application' }\n\nandroid { namespace '${request.app.app_id}'; compileSdk ${ANDROID_SDK_LEVELS.compile_sdk}\n defaultConfig { applicationId '${request.app.app_id}'; minSdk ${ANDROID_SDK_LEVELS.min_sdk}; targetSdk ${ANDROID_SDK_LEVELS.target_sdk}; versionCode ${request.app.version_code}; versionName '${request.app.version_name}' }\n buildTypes { debug { debuggable true; }\n release { minifyEnabled false; proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'; } }\n}\n`);
  writeText(path.join(appDir,'proguard-rules.pro'),'# Reality Build Fabric Android host\n');
  const manifest=`<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application android:theme="@style/AppTheme" android:label="@string/app_name" android:allowBackup="false" android:usesCleartextTraffic="false" android:hardwareAccelerated="true"><activity android:name=".MainActivity" android:screenOrientation="${request.app.orientation==='portrait'?'portrait':'landscape'}" android:configChanges="keyboardHidden|orientation|screenSize" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity></application></manifest>`;
  writeText(path.join(appDir,'src/main/AndroidManifest.xml'),manifest);
  const javaDir=ensureDir(path.join(appDir,'src/main/java',javaPackagePath(request.app.app_id)));
  writeText(path.join(javaDir,'MainActivity.java'),`package ${request.app.app_id};
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
  private WebView web;
  private String readIndexHtml() throws Exception {
    try (InputStream input = getAssets().open("index.html"); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
      byte[] buffer = new byte[8192];
      int count;
      while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
      return output.toString(StandardCharsets.UTF_8.name());
    }
  }
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    ${request.app.fullscreen?'getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);':''}
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.setWebChromeClient(new WebChromeClient());
    try {
      web.loadDataWithBaseURL("https://rncs.local/", readIndexHtml(), "text/html", "UTF-8", null);
    } catch (Exception error) {
      web.loadData("<h1>RNCS Android target failed to load</h1>", "text/html", "UTF-8");
    }
    setContentView(web);
  }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
`);
  writeText(path.join(appDir,'src/main/res/values/strings.xml'),`<resources><string name="app_name">${xmlEscape(request.app.title)}</string></resources>`);
  writeText(path.join(appDir,'src/main/res/values/styles.xml'),'<resources><style name="AppTheme" parent="android:style/Theme.Material.Light.NoActionBar"><item name="android:fontFamily">sans</item><item name="android:colorAccent">#67E8F9</item><item name="android:windowFullscreen">true</item><item name="android:windowActionModeOverlay">true</item></style></resources>');
  writeText(path.join(dir,'构建调试APK.bat'),'@echo off\r\nchcp 65001 >nul\r\ncd /d "%~dp0"\r\nwhere gradle >nul 2>nul || (echo 未找到 Gradle。请用 Android Studio 打开本目录，或安装 Gradle。 & pause & exit /b 1)\r\ngradle --no-daemon app:assembleDebug\r\nif errorlevel 1 (pause & exit /b 1)\r\necho APK: app\\build\\outputs\\apk\\debug\\app-debug.apk\r\npause\r\n');
  writeText(path.join(dir,'build-debug-apk.sh'),'#!/usr/bin/env sh\nset -eu\ncd "$(dirname "$0")"\ngradle --no-daemon app:assembleDebug\necho "APK: app/build/outputs/apk/debug/app-debug.apk"\n');fs.chmodSync(path.join(dir,'build-debug-apk.sh'),0o755);
  writeText(path.join(dir,'README_Android构建.md'),`# ${request.app.title} Android 工程\n\n- JDK 17+\n- Android SDK 35\n- Gradle / Android Studio\n- 双击“构建调试APK.bat”或在 Android Studio 执行 Build APK(s)\n\n调试 APK 由 Android Gradle Plugin 自动使用调试密钥签名。\nBuild ID: \`${identity.build_id}\`\n`);
  return dir;
}

export function buildAndroidProject(ctx){
  const dir=path.join(ctx.outRoot,'android-project');generateAndroidProject({...ctx,dir,target:'android-project'});
  writeJson(path.join(dir,'android-build-manifest.json'),{format:'reality-build.android-project.v0.2',app_id:ctx.request.app.app_id,version_name:ctx.request.app.version_name,version_code:ctx.request.app.version_code,...ANDROID_SDK_LEVELS,entry:'app/src/main/assets/index.html',artifact_status:'source-project',apk_built:false,automatic_build_script:true,build_id:ctx.identity.build_id});
  return{dir,receipt:manifestForTarget(dir,'android-project',ctx.identity)};
}

function verifyApkStructure(file){const data=fs.readFileSync(file);return data.length>4&&data[0]===0x50&&data[1]===0x4b;}
function runAndroidTool(tool,args,options={}){
  const invocation=commandInvocation(tool,args);
  return spawnSync(invocation.command,invocation.args,{encoding:'utf8',timeout:60_000,windowsHide:true,
    windowsVerbatimArguments:process.platform==='win32'&&path.basename(invocation.command).toLowerCase()==='cmd.exe',...options});
}

function verifyApkSignature(signer,apkFile){
  if(!signer)return {status:'not-run',reason:'apksigner-unavailable'};
  const result=runAndroidTool(signer,['verify','--verbose',apkFile]);
  const output=String(result.stdout||result.stderr||result.error?.message||'').trim().slice(0,2000);
  if(result.status!==0)throw new BuildError('ANDROID_APK_SIGNATURE_INVALID',output);
  return {status:'verified',output};
}

function verifyApkMetadata(aapt,apkFile,app){
  if(!aapt)return {status:'not-run',reason:'aapt-unavailable'};
  const result=runAndroidTool(aapt,['dump','badging',apkFile]);
  if(result.status!==0){
    throw new BuildError('ANDROID_APK_METADATA_INVALID',String(result.stderr||result.stdout||result.error?.message||'').trim().slice(0,2000));
  }
  const lines=result.stdout.split(/\r?\n/);
  const pkg=lines.find(line=>line.startsWith('package:'))??'';
  const metadata={
    app_id:pkg.match(/\bname='([^']*)'/)?.[1]??null,
    version_code:Number(pkg.match(/\bversionCode='(\d+)'/)?.[1])||null,
    version_name:pkg.match(/\bversionName='([^']*)'/)?.[1]??null,
    min_sdk:Number(lines.find(line=>line.startsWith('sdkVersion:'))?.match(/^sdkVersion:'(\d+)'$/)?.[1])||null,
    target_sdk:Number(lines.find(line=>line.startsWith('targetSdkVersion:'))?.match(/^targetSdkVersion:'(\d+)'$/)?.[1])||null,
    compile_sdk:Number(pkg.match(/\bcompileSdkVersion='(\d+)'/)?.[1])||null,
    launch_activity:lines.find(line=>line.startsWith('launchable-activity:'))?.match(/^launchable-activity: name='([^']*)'/)?.[1]??null,
    debuggable:lines.includes('application-debuggable'),
  };
  const expected={app_id:app.app_id,version_code:app.version_code,version_name:app.version_name,
    ...ANDROID_SDK_LEVELS,launch_activity:`${app.app_id}.MainActivity`,debuggable:true};
  const mismatches=Object.entries(expected).filter(([field,value])=>metadata[field]!==value)
    .map(([field,value])=>({field,expected:value,actual:metadata[field]}));
  if(mismatches.length)throw new BuildError('ANDROID_APK_METADATA_MISMATCH',
    mismatches.map(({field,expected,actual})=>`${field}: expected ${expected}, received ${actual}`).join(', '),{mismatches});
  return {status:'verified',...metadata};
}

export function buildAndroidApk(ctx){
  const dir=emptyDir(path.join(ctx.outRoot,'android-apk')),projectDir=path.join(ctx.outRoot,'_android-apk-project');
  const app=ctx.request.app;
  try{
    generateAndroidProject({...ctx,dir:projectDir,target:'android-apk'});
    const gradle=findCommand('gradle');
    if(!gradle)throw new BuildError('ANDROID_GRADLE_UNAVAILABLE','Gradle command not found');
    const {root:sdkRoot,apksigner,aapt}=inspectToolchains({includePaths:true}).android_sdk;
    const env=sdkRoot?{...process.env,ANDROID_HOME:sdkRoot,ANDROID_SDK_ROOT:sdkRoot}:process.env;
    const result=runAndroidTool(gradle,['--no-daemon','app:assembleDebug'],{cwd:projectDir,timeout:10*60*1000,env});
    if(result.status!==0)throw new BuildError('ANDROID_APK_BUILD_FAILED',String(result.stderr||result.stdout||result.error?.message||`exit ${result.status}`));
    const sourceApk=path.join(projectDir,'app','build','outputs','apk','debug','app-debug.apk');
    if(!fs.existsSync(sourceApk))throw new BuildError('ANDROID_APK_NOT_PRODUCED',sourceApk);
    if(!verifyApkStructure(sourceApk))throw new BuildError('ANDROID_APK_INVALID_ZIP',sourceApk);
    const signatureVerification=verifyApkSignature(apksigner,sourceApk);
    const packageVerification=verifyApkMetadata(aapt,sourceApk,app);
    const apkName=`${safeName(app.title)}-${app.version_name}-debug.apk`,apkFile=path.join(dir,apkName);
    copyFileDeterministic(sourceApk,apkFile);
    writeJson(path.join(dir,'android-build-manifest.json'),{format:'reality-build.android-apk.v0.2',app_id:app.app_id,version_name:app.version_name,version_code:app.version_code,...ANDROID_SDK_LEVELS,variant:'debug',artifact:apkName,artifact_status:'compiled',apk_built:true,signed:true,signing_identity:'android-debug-keystore',signature_verification:signatureVerification,package_verification:packageVerification,sha256:sha256File(apkFile),build_id:ctx.identity.build_id});
    writeText(path.join(dir,'README_Android_APK.txt'),`${app.title}\r\n\r\n${apkName} 已由 Gradle 编译，并使用 Android 调试密钥自动签名。\r\n适用于设备验收；商店发布仍需正式发布密钥与 AAB。\r\n`);
    return{dir,receipt:manifestForTarget(dir,'android-apk',ctx.identity)};
  }finally{
    fs.rmSync(projectDir,{recursive:true,force:true});
  }
}

export const TARGET_BUILDERS={'web-release':buildWebRelease,'web-single':buildWebSingle,'windows-portable':buildWindowsPortable,'windows-native':buildWindowsNative,'android-project':buildAndroidProject,'android-apk':buildAndroidApk,'headless-server':buildHeadlessServer,'replay-bundle':buildReplayBundle};
