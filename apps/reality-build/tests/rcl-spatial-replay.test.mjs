import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {createSpatialReplayBranch,verifySpatialReplayBundle} from '@taowind/reality-engine-session/spatial-replay';
import {createStudioNetworkWorld} from '../../../examples/studio-authored-network-world-v03/project.mjs';
import {buildProject, verifyBuild, verifyTarget} from '../src/builder.mjs';
import {readJson, rootHash, seal, writeJson} from '../src/canonical.mjs';
import {RCL_SPATIAL_LOWERING_FILE} from '../src/rcl-spatial-replay.mjs';

const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));

test('the Build CLI binds native RCL to the Studio world and carries it into offline replay', t => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'reality-build-rcl-'));
  t.after(() => fs.rmSync(workspace, {recursive:true, force:true}));
  const {session} = createStudioNetworkWorld();
  const project = path.join(workspace, 'project.json');
  const source = path.join(workspace, 'commands.rcl');
  const loweringPath = path.join(workspace, 'lowering.json');
  const out = path.join(workspace, 'build');
  writeJson(project, session.project);
  fs.writeFileSync(source, `reality BuildTeleport {
    facet rncs.world.world_id : Text = "world:studio-embodied"
    facet rncs.spatial.command.place.id : Text = "command:build-place"
    facet rncs.spatial.command.place.type : Text = "teleport"
    facet rncs.spatial.command.place.tick : Number = 3
    facet rncs.spatial.command.place.body_id : Text = "pillar"
    facet rncs.spatial.command.place.position_x : Number = -1500
    facet rncs.spatial.command.place.position_y : Number = 1200
    facet rncs.spatial.command.place.position_z : Number = 850
  }`);
  const options = {cwd:workspace, env:{...process.env, NODE_PATH:''}, encoding:'utf8'};
  const lowering = JSON.parse(execFileSync(process.execPath, [cli, 'compile-rcl-spatial', '--project', project, '--source', source], options));
  assert.equal(lowering.profile.version, '0.1.3');
  writeJson(loweringPath, lowering);
  const build = JSON.parse(execFileSync(process.execPath, [cli, 'build', '--project', project, '--out', out,
    '--targets', 'headless-server,replay-bundle,web-release', '--rcl-spatial-lowering', loweringPath], options));
  assert.equal(build.verification.valid, true);
  const evidence = readJson(path.join(out, 'runtime-evidence.json'));
  const bundle = readJson(path.join(out, 'spatial-replay-bundle.json'));
  assert.equal(evidence.rcl_spatial_lowering.lowering_root, lowering.lowering_root);
  assert.equal(bundle.metadata.rcl_spatial_lowering.kernel_command_batch_root, lowering.kernel_command_batch.batch_root);
  assert.deepEqual(evidence.spatial_frames.map(frame => [frame.tick, frame.command_count]), [[1,0],[2,0],[3,1]]);
  assert.deepEqual(bundle.final_snapshot.bodies.find(body => body.id === 'pillar').position, {x:-1500,y:1200,z:850});
  assert.equal(readJson(path.join(out, 'build-receipt.json')).rcl_spatial_lowering_root, lowering.lowering_root);
  const runtimeSource = fs.readFileSync(path.join(out, 'web-release', 'build-data.js'), 'utf8');
  const payload = JSON.parse(runtimeSource.replace(/^window\.__REALITY_BUILD__=/, '').replace(/;\s*$/, ''));
  const checkpoint = bundle.checkpoints.find(item => item.tick === 3);
  assert.deepEqual(payload.spatial_3d_runtime.rcl_replay, {
    lowering_root:lowering.lowering_root, initial_state_root:bundle.initial_snapshot.stateRoot,
    commands:bundle.commands, checkpoints:[{tick:3,before_state_root:checkpoint.before_state_root,state_root:checkpoint.state_root}],
  });

  for (const target of ['headless-server','replay-bundle']) {
    const destination = path.join(workspace, target);
    fs.cpSync(path.join(out, target), destination, {recursive:true});
    assert.equal(fs.existsSync(path.join(destination, 'node_modules')), false);
    assert.equal(verifyTarget(destination).valid, true);
    const run = (...args) => spawnSync(process.execPath, ['verify-replay.mjs', ...args], {...options, cwd:destination});
    let check = run();
    assert.equal(check.status, 0, check.stderr || check.stdout);
    assert.equal(JSON.parse(check.stdout).rcl_spatial_lowering_ok, true);
    assert.equal(Object.hasOwn(JSON.parse(check.stdout), 'spatial_sample'), false);
    const sampleRun = run('--sample-tick', '2');
    assert.equal(sampleRun.status, 0, sampleRun.stderr || sampleRun.stdout);
    const sample = JSON.parse(sampleRun.stdout).spatial_sample;
    assert.equal(sample.tick, 2);
    assert.equal(sample.state_root, bundle.checkpoints.find(item => item.tick === 2).state_root);
    assert.equal(sample.frame_root, bundle.checkpoints.find(item => item.tick === 2).frame_root);
    const outside = run('--sample-tick', '4');
    assert.equal(outside.status, 1, outside.stderr || outside.stdout);
    const noSample = JSON.parse(outside.stdout);
    assert.equal(noSample.spatial_replay_ok, true);
    assert.equal(noSample.spatial_sample, null);
    assert.equal(noSample.spatial_sample_error, 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE');
    const verifyFailure = () => {
      const invalid = run();
      assert.equal(invalid.status, 1, invalid.stderr || invalid.stdout);
      const report = JSON.parse(invalid.stdout);
      assert.equal(report.ok, false);
      assert.equal(report.spatial_replay_ok, false);
    };
    for (const file of ['spatial-replay-bundle.json','spatial-replay-result.json']) {
      const artifact = path.join(destination, file);
      const bytes = fs.readFileSync(artifact);
      fs.unlinkSync(artifact);
      verifyFailure();
      fs.writeFileSync(artifact, '{');
      verifyFailure();
      fs.writeFileSync(artifact, bytes);
    }
    const resultPath = path.join(destination, 'spatial-replay-result.json');
    const archivedResult = readJson(resultPath);
    const inconsistent = structuredClone(archivedResult);
    inconsistent.final_snapshot.bodies[0].position.x += 1;
    writeJson(resultPath, inconsistent);
    verifyFailure();
    writeJson(resultPath, archivedResult);
    const packaged = path.join(destination, RCL_SPATIAL_LOWERING_FILE);
    fs.appendFileSync(packaged, ' ');
    check = run();
    assert.equal(check.status, 1, check.stderr || check.stdout);
    assert.equal(JSON.parse(check.stdout).rcl_spatial_lowering_ok, false);
    fs.copyFileSync(loweringPath, packaged);
    const receiptPath = path.join(destination, 'target-receipt.json');
    const receipt = readJson(receiptPath);
    writeJson(receiptPath, seal({...receipt,files:receipt.files.filter(item => item.path !== RCL_SPATIAL_LOWERING_FILE)}, 'target_root'));
    assert.ok(verifyTarget(destination).errors.some(error => error.code === 'TARGET_ENTRYPOINT_NOT_LISTED' && error.path === RCL_SPATIAL_LOWERING_FILE));
  }

  const request = {project_file:project,output_dir:out,targets:['replay-bundle'],rcl_spatial_lowering:lowering};
  assert.throws(() => buildProject({...request,spatial_trace:[[]]}), error => error.code === 'BUILD_REQUEST_INVALID'
    && error.details.errors.some(issue => issue.code === 'RCL_SPATIAL_TRACE_CONFLICT'));
  session.spatialPatchBody('pillar', {position:{x:5000,y:1500,z:1000}});
  writeJson(project, session.project);
  assert.throws(() => buildProject(request), error => error.code === 'BUILD_RCL_SPATIAL_TARGET_MISMATCH');
  assert.equal(verifyBuild(out).valid, true);
});

test('the Build CLI binds native RCL to an independently verified tick in a sparse archive',t=>{
  const workspace=fs.mkdtempSync(path.join(os.tmpdir(),'reality-build-rcl-archive-'));
  t.after(()=>fs.rmSync(workspace,{recursive:true,force:true}));
  const {session}=createStudioNetworkWorld();
  const archive=session.spatial.createReplayBundle({ticks:4,checkpointEvery:3});
  const sample=verifySpatialReplayBundle(archive,{sampleTick:2}).sample;
  assert.deepEqual(archive.checkpoints.map(item=>item.tick),[3,4]);
  const archiveFile=path.join(workspace,'parent.json');
  const sourceFile=path.join(workspace,'next.rcl');
  writeJson(archiveFile,archive);
  fs.writeFileSync(sourceFile,`reality ArchiveTeleport {
    facet rncs.world.world_id : Text = "${sample.snapshot.worldId}"
    facet rncs.spatial.command.place.id : Text = "command:archive-place"
    facet rncs.spatial.command.place.type : Text = "teleport"
    facet rncs.spatial.command.place.tick : Number = 3
    facet rncs.spatial.command.place.body_id : Text = "pillar"
    facet rncs.spatial.command.place.position_x : Number = -1500
    facet rncs.spatial.command.place.position_y : Number = 1200
    facet rncs.spatial.command.place.position_z : Number = 850
  }`);
  const run=(...flags)=>spawnSync(process.execPath,[cli,'compile-rcl-spatial','--archive',archiveFile,
    '--source',sourceFile,...flags],{cwd:workspace,encoding:'utf8'});
  const compiled=run('--sample-tick','2');
  assert.equal(compiled.status,0,compiled.stderr);
  const lowering=JSON.parse(compiled.stdout);
  assert.equal(lowering.kernel_command_batch.tick,2);
  assert.equal(lowering.kernel_command_batch.generation_root,rootHash(sample.snapshot));
  assert.equal(lowering.commands[0].tick,3);
  const build=path.join(workspace,'build');
  const project=path.join(workspace,'project.json');
  writeJson(project,session.project);
  assert.equal(buildProject({project_file:project,output_dir:build,targets:['replay-bundle']}).verification.valid,true);
  const tools=path.join(workspace,'portable');
  fs.mkdirSync(tools);
  for(const name of ['verify-replay.mjs','rncs-runtime.mjs']){
    fs.copyFileSync(path.join(build,'replay-bundle',name),path.join(tools,name));
  }
  const branchFile=path.join(workspace,'branch.json');
  const verify=(fromTick,commands)=>{
    const branch=createSpatialReplayBranch(archive,{fromTick,ticks:4-fromTick,commands,metadata:{rcl_spatial_lowering:lowering}});
    writeJson(branchFile,branch);
    const checked=spawnSync(process.execPath,['verify-replay.mjs','--archive',branchFile,'--parent',archiveFile],
      {cwd:tools,encoding:'utf8',env:{...process.env,NODE_PATH:''}});
    const report=JSON.parse(checked.stdout);
    assert.equal(report.archive.deterministic,true);
    assert.equal(report.lineage.valid,true);
    assert.equal(checked.status,report.ok?0:1);
    return report;
  };
  assert.deepEqual(verify(2,lowering.commands).rcl_spatial_lowering,{
    valid:true,lowering_root:lowering.lowering_root,profile_version:lowering.profile.version,
    source_state_root:lowering.source_state_root,target_generation_root:lowering.kernel_command_batch.generation_root,
  });
  const wrongCommand={...lowering.commands[0],position:{...lowering.commands[0].position,x:0}};
  assert.equal(verify(2,[wrongCommand]).rcl_spatial_lowering.error,'RCL_RSR_SPATIAL_REPLAY_COMMANDS_MISMATCH');
  assert.equal(verify(1,lowering.commands).rcl_spatial_lowering.error,'RCL_RSR_SPATIAL_REPLAY_TARGET_MISMATCH');
  const error=(flags,code)=>{
    const attempt=run(...flags);
    assert.equal(attempt.status,1,attempt.stdout);
    const diagnostic=JSON.parse(attempt.stderr);
    assert.equal(diagnostic.code,code);
    return diagnostic;
  };
  error([], 'BUILD_RCL_SPATIAL_SAMPLE_TICK_INVALID');
  error(['--sample-tick','5'],'BUILD_RCL_SPATIAL_SAMPLE_UNAVAILABLE');
  error(['--sample-tick','2','--project','unused.json'],'BUILD_RCL_SPATIAL_SOURCE_CONFLICT');
  assert.match(error(['--sample-tick','3'],'ERROR').message,/RCL_RSR_SPATIAL_TARGET_COMMAND_ALREADY_DUE/);
  archive.initial_snapshot.bodies[0].position.x+=1;
  writeJson(archiveFile,archive);
  error(['--sample-tick','2'],'BUILD_RCL_SPATIAL_ARCHIVE_INVALID');
});
