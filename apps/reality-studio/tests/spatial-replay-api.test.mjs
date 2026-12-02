import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {startStudioServer} from '../src/server.mjs';

test('Studio HTTP samples and branches a replay while the live world stays at its original tick', async t => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-spatial-replay-http-'));
  t.after(() => fs.rmSync(dataDir, {recursive:true,force:true}));
  const {server,url} = await startStudioServer({port:0,dataDir});
  t.after(() => new Promise(resolve => server.close(resolve)));

  const request = async (operation, fields) => {
    const response = await fetch(`${url}/api/unified/session/${operation}`, {
      method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(fields),
      signal:AbortSignal.timeout(15_000),
    });
    const result = await response.json();
    assert.equal(response.status, 200, JSON.stringify(result.error));
    return result;
  };
  const current = await request('new', {});
  const sessionId = current.session_id;
  const command = (name, fields) => request('command', {session_id:sessionId, command:name, ...fields});
  const parent = await command('spatial-replay-create', {options:{ticks:4,checkpointEvery:3}});
  assert.deepEqual(parent.checkpoints.map(item=>item.tick), [3,4]);
  const sampled = await command('spatial-replay-sample', {bundle:parent,tick:2});
  assert.equal(sampled.valid, true);
  assert.equal(sampled.sample.tick, 2);
  const branch = await command('spatial-replay-branch', {bundle:parent,options:{fromTick:2,ticks:2,commands:[{
    id:'probe:branch-turn', tick:3, type:'move-character', characterId:'subject:player',
    direction:{x:1_000_000,y:0,z:0}, speedQ:1_000_000,
  }]}});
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
  const live = await request('inspect',{session_id:sessionId});
  assert.equal(live.spatial.snapshot.stateRoot, current.spatial.snapshot.stateRoot);
  assert.equal(live.spatial.snapshot.tick, current.spatial.snapshot.tick);
});
