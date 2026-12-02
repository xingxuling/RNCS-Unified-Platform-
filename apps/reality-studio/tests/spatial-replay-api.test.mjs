import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {compileRclReplayLowering} from '@taowind/rcl-rsr-spatial-bridge';
import {startStudioServer} from '../src/server.mjs';

test('Studio HTTP samples and branches a replay while the live world stays at its original tick', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-spatial-replay-http-'));
  t.after(() => fs.rmSync(dataDir, {recursive:true,force:true}));
  const {server,url} = await startStudioServer({port:0,dataDir});
  t.after(() => new Promise(resolve => server.close(resolve)));

  const request = async (operation, fields, expectedStatus = 200) => {
    const response = await fetch(`${url}/api/unified/session/${operation}`, {
      method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(fields),
      signal:AbortSignal.timeout(15_000),
    });
    const result = await response.json();
    assert.equal(response.status, expectedStatus, JSON.stringify(result.error));
    return result;
  };
  const current = await request('new', {});
  const sessionId = current.session_id;
  const command = (name, fields, status) => request('command', {session_id:sessionId, command:name, ...fields}, status);
  const authorNote = '沿台阶行走 🌌';
  const parent = await command('spatial-replay-create', {options:{ticks:4,checkpointEvery:3,metadata:{author_note:authorNote}}});
  assert.deepEqual(parent.checkpoints.map(item=>item.tick), [3,4]);
  const sampled = await command('spatial-replay-sample', {bundle:parent,tick:2});
  assert.equal(sampled.valid, true);
  assert.equal(sampled.sample.tick, 2);
  const branchOptions = {ticks:2,commands:[{
    id:'probe:branch-turn', tick:3, type:'move-character', characterId:'subject:player',
    direction:{x:1_000_000,y:0,z:0}, speedQ:1_000_000,
  }]};
  const branch = await command('spatial-replay-branch', {bundle:parent,options:{fromTick:2,...branchOptions}});
  assert.equal(branch.metadata.parent_sample_root, sampled.sample.sample_root);
  assert.equal(branch.initial_snapshot.stateRoot, sampled.sample.state_root);
  const lineage = await command('spatial-replay-verify-branch', {parent,branch});
  assert.equal(lineage.valid, true, lineage.errors.join(','));
  assert.equal(lineage.parent_sample_root, sampled.sample.sample_root);
  const common = await command('spatial-replay-compare', {left:parent,right:branch,options:{atTick:2}});
  const different = await command('spatial-replay-compare', {left:parent,right:branch,options:{atTick:4}});
  assert.equal(common.same_state, true);
  assert.equal(different.same_state, false);
  const outside = await command('spatial-replay-sample', {bundle:parent,tick:5});
  assert.equal(outside.sample_error, 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE');
  const unspecified = await command('spatial-replay-sample', {bundle:parent});
  assert.equal(unspecified.sample_error, 'SPATIAL_REPLAY_SAMPLE_TICK_INVALID');
  const archiveRequest = Buffer.from(JSON.stringify({
    session_id:sessionId, command:'spatial-replay-open', bundle:parent,
  }));
  const splitAt = archiveRequest.indexOf(authorNote) + 1;
  assert.ok(splitAt > 1);
  const opened = await new Promise((resolve, reject) => {
    const upload = http.request(url + '/api/unified/session/command', {
      method:'POST', headers:{'content-type':'application/json','content-length':archiveRequest.length},
    }, response => {
      response.setEncoding('utf8');
      let body = '';
      response.on('data', chunk => {body += chunk;});
      response.on('end', () => {
        try {
          assert.equal(response.statusCode, 200, body);
          resolve(JSON.parse(body));
        } catch (error) {
          reject(error);
        }
      });
    });
    upload.setNoDelay(true);
    upload.on('error', reject);
    upload.write(archiveRequest.subarray(0, splitAt), () => {
      setTimeout(() => upload.end(archiveRequest.subarray(splitAt)), 25);
    });
  });
  assert.deepEqual(opened, {bundle_root:parent.bundle_root, first_tick:0, last_tick:4});
  const seek = (tick, status) => command('spatial-replay-seek', {bundle_root:parent.bundle_root,tick}, status);
  assert.deepEqual(await seek(2), sampled.sample);
  const preview = await command('spatial-replay-seek', {bundle_root:parent.bundle_root,tick:2,preview:true});
  const {snapshot,frame_plan,causal_delta,...projection} = sampled.sample;
  assert.deepEqual(preview, projection);
  const mountedBranch = await command('spatial-replay-fork',{bundle_root:parent.bundle_root,tick:2,options:branchOptions});
  assert.deepEqual(mountedBranch,branch);
  const rejectedFork = await command('spatial-replay-fork',{bundle_root:mountedBranch.bundle_root,tick:2,options:branchOptions},500);
  assert.equal(rejectedFork.error.code,'SPATIAL_REPLAY_BUNDLE_NOT_OPEN');
  const rcl=await compileRclReplayLowering(`reality MountedReplayFork {
    facet rncs.world.world_id : Text = "${sampled.sample.snapshot.worldId}"
    facet rncs.spatial.command.place.id : Text = "command:rcl-fork-place"
    facet rncs.spatial.command.place.type : Text = "teleport"
    facet rncs.spatial.command.place.tick : Number = 3
    facet rncs.spatial.command.place.body_id : Text = "pillar"
    facet rncs.spatial.command.place.position_x : Number = 50000
    facet rncs.spatial.command.place.position_y : Number = 2000
    facet rncs.spatial.command.place.position_z : Number = 3000
  }`,sampled.sample.snapshot);
  const forkRcl=(tick,options={},status)=>command('spatial-replay-fork',{bundle_root:parent.bundle_root,tick,
    options:{ticks:2,rcl_spatial_lowering:rcl,...options}},status);
  const rclBranch=await forkRcl(2);
  assert.deepEqual(rclBranch.metadata.rcl_spatial_lowering,rcl);
  assert.deepEqual(rclBranch.commands,rcl.commands);
  assert.deepEqual(rclBranch.final_snapshot.bodies.find(body=>body.id==='pillar').position,{x:50000,y:2000,z:3000});
  assert.equal((await command('spatial-replay-verify-branch',{parent,branch:rclBranch})).valid,true);
  assert.equal((await forkRcl(1,{},500)).error.code,'SPATIAL_REPLAY_RCL_TARGET_MISMATCH');
  assert.equal((await forkRcl(2,{commands:[]},500)).error.code,'SPATIAL_REPLAY_RCL_COMMANDS_CONFLICT');
  assert.equal((await forkRcl(2,{rcl_spatial_lowering:{...rcl,lowering_root:'0'.repeat(64)}},500)).error.code,
    'SPATIAL_REPLAY_RCL_LOWERING_INVALID');
  assert.equal((await seek(0)).causal_delta, null);
  assert.equal((await seek(5, 500)).error.code, 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE');
  const badOpen = await command('spatial-replay-open', {bundle:{...parent, bundle_root:'invalid'}}, 500);
  assert.equal(badOpen.error.code, 'SPATIAL_REPLAY_BUNDLE_INVALID');
  assert.deepEqual(await seek(2), sampled.sample);
  assert.equal((await command('spatial-replay-open', {bundle:branch})).first_tick, 2);
  assert.equal((await seek(2, 500)).error.code, 'SPATIAL_REPLAY_BUNDLE_NOT_OPEN');
  assert.deepEqual(await command('spatial-replay-close', {bundle_root:branch.bundle_root}),
    {bundle_root:branch.bundle_root, closed:true});
  const closed = await command('spatial-replay-seek', {bundle_root:branch.bundle_root,tick:3}, 500);
  assert.equal(closed.error.code, 'SPATIAL_REPLAY_BUNDLE_NOT_OPEN');
  const live = await request('inspect',{session_id:sessionId});
  assert.equal(live.spatial.snapshot.stateRoot, current.spatial.snapshot.stateRoot);
  assert.equal(live.spatial.snapshot.tick, current.spatial.snapshot.tick);
  assert.equal(live.spatial.frame.frame_root, current.spatial.frame.frame_root);
  const recording = await command('spatial-replay-record-start', {options:{label:'沿台阶行走'}});
  const stepped = await command('spatial-step', {});
  assert.equal(stepped.spatial.replay_recording.last_tick,1);
  const captured = await command('spatial-replay-record-finish', {recording_id:recording.recording_id});
  assert.equal(captured.final_snapshot.stateRoot,stepped.spatial.snapshot.stateRoot);
  assert.equal(captured.metadata.label,'沿台阶行走');
  const verified = await command('spatial-replay-sample',{bundle:captured,tick:1});
  assert.equal(verified.sample.state_root,captured.final_snapshot.stateRoot);
});
