import assert from 'node:assert/strict';
import test from 'node:test';
import {rootHash} from '@taowind/rncs-core-contract';
import {
  compareSpatialReplayBranches,
  createSpatialReplayBranch,
  createSpatialReplayBundle,
  replaySpatialReplayBundle,
  verifySpatialReplayBundle,
  verifySpatialReplayBranch,
} from '../src/spatial-replay.mjs';
import {
  createEngineProposalInput,
  createSpatialReplayCursor,
  createSpatialRealityEngineSession,
} from '../src/spatial.mjs';

const GENERATION_ROOT = '1'.repeat(64);

function spatialConfig() {
  return {
    format: 'rsr.spatial-embodiment-world.v0.6',
    worldId: 'world:rncs-spatial-replay-test',
    stepHz: 60,
    gravity: { x: 0, y: -9_810, z: 0 },
    floorY: 0,
    bodies: [
      {
        id: 'floor',
        kind: 'static',
        position: { x: 0, y: 0, z: 0 },
        fixtures: [{ id: 'floor-box', shape: { type: 'box', halfExtents: { x: 8_000, y: 250, z: 8_000 } } }],
      },
      {
        id: 'avatar',
        kind: 'dynamic',
        position: { x: 0, y: 1_200, z: 0 },
        fixtures: [{ id: 'avatar-capsule', shape: { type: 'capsule', radius: 250, halfHeight: 450 } }],
        massQ: 1_000_000,
      },
    ],
    reality: { generation: 0, realityRoot: GENERATION_ROOT, evidenceRoot: '2'.repeat(64) },
  };
}

function projectionOptions() {
  return { width: 320, height: 200, qualityTier: 'economy' };
}

function commands() {
  return [
    { id: 'command:replay-x', tick: 1, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 360, y: 0, z: 0 } },
    { id: 'command:replay-z', tick: 3, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 0, y: 0, z: 360 } },
  ];
}

function bundle(overrides = {}) {
  return createSpatialReplayBundle({
    spatialConfig: spatialConfig(),
    ticks: 4,
    checkpointEvery: 2,
    commands: commands(),
    projectionOptions: projectionOptions(),
    ...overrides,
  });
}

test('spatial replay bundle verifies RSR, VSR and causal roots by replaying the trace', () => {
  const value = bundle();
  const verification = verifySpatialReplayBundle(value);
  assert.equal(verification.valid, true, verification.errors.join(','));
  assert.equal(verification.deterministic, true);
  assert.equal(value.checkpoints.length, 2);

  const replay = replaySpatialReplayBundle(value);
  const {result, ...verified} = verifySpatialReplayBundle(value, {includeResult: true});
  assert.deepEqual(verified, verification);
  assert.deepEqual(result, replay);
  const structureOnly = verifySpatialReplayBundle(value, {replay: false, includeResult: true});
  assert.equal(structureOnly.valid, true);
  assert.equal(structureOnly.deterministic, false);
  assert.equal(structureOnly.result, null);
  assert.equal(replay.deterministic, true);
  assert.equal(replay.final_state_root, value.final_snapshot.stateRoot);
  assert.equal(replay.final_frame_root, value.final_projection.frame_root);
  assert.equal(replay.checkpoints.length, value.checkpoints.length);
});

test('verified sampling includes the initial state and ticks between checkpoints', () => {
  const sparse = bundle({checkpointEvery: 3});
  const dense = bundle({checkpointEvery: 1});
  for (const tick of [0,2,3,4]) {
    const verification = verifySpatialReplayBundle(sparse, {sampleTick: tick});
    const sample = verification.sample;
    assert.equal(verification.valid, true);
    assert.equal(verification.sample_error, null);
    assert.equal(sample.tick, tick);
    assert.equal(sample.bundle_root, sparse.bundle_root);
    assert.equal(sample.snapshot.stateRoot, sample.state_root);
    assert.equal(sample.frame_plan.frameRoot, sample.frame_root);
    assert.equal(sample.sample_root.length, 64);
    if (tick === 0) {
      assert.equal(sample.state_root, sparse.initial_snapshot.stateRoot);
      assert.equal(sample.before_state_root, null);
      assert.equal(sample.causal_delta, null);
    } else {
      const expected = dense.checkpoints[tick - 1];
      assert.deepEqual(sample.snapshot, expected.snapshot);
      assert.equal(sample.before_state_root, expected.before_state_root);
      assert.equal(sample.frame_root, expected.frame_root);
      assert.deepEqual(sample.causal_delta, expected.causal_delta);
    }
  }
  const outside = verifySpatialReplayBundle(sparse, {sampleTick: 5});
  assert.equal(outside.valid, true);
  assert.equal(outside.sample, null);
  assert.equal(outside.sample_error, 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE');
  assert.equal(verifySpatialReplayBundle(sparse, {sampleTick: '2'}).sample_error, 'SPATIAL_REPLAY_SAMPLE_TICK_INVALID');
  assert.equal(verifySpatialReplayBundle(sparse, {replay: false, sampleTick: 2}).sample_error,
    'SPATIAL_REPLAY_SAMPLE_REQUIRES_REPLAY');
});

test('replay generation checks recorded state at every tick between sparse checkpoints', () => {
  const dense = bundle({checkpointEvery:1});
  const expectedStateRoots = [dense.initial_snapshot.stateRoot,...dense.checkpoints.map(item=>item.state_root)];
  const checked = bundle({checkpointEvery:3,expectedStateRoots});
  assert.deepEqual(checked,bundle({checkpointEvery:3}));
  assert.throws(()=>bundle({checkpointEvery:3,expectedStateRoots:expectedStateRoots.slice(1)}),
    {code:'SPATIAL_REPLAY_EXPECTED_STATE_ROOTS_INVALID'});
  expectedStateRoots[1] = 'unexpected';
  assert.throws(()=>bundle({checkpointEvery:3,expectedStateRoots}), error=>
    error.code==='SPATIAL_REPLAY_RECORDED_STATE_MISMATCH' && error.details.tick===1);
  const forgedRecording = bundle({checkpointEvery:3,metadata:{recorded_state_roots:expectedStateRoots}});
  assert.equal(verifySpatialReplayBundle(forgedRecording,{replay:false}).valid,true);
  const result = verifySpatialReplayBundle(forgedRecording);
  assert.equal(result.deterministic,false);
  assert.ok(result.errors.includes('SPATIAL_REPLAY_EXECUTION_FAILED:SPATIAL_REPLAY_RECORDED_STATE_MISMATCH'));
});

test('verified replay cursor owns its archive and seeks in either direction from nonzero ticks', () => {
  const parent = bundle();
  const trace = createSpatialReplayBranch(parent, {
    fromTick: 2,
    ticks: 9,
    checkpointEvery: 4,
    commands: [commands()[1]],
  });
  const expected = new Map([11, 9, 2, 6, 7, 5].map(tick => [
    tick, verifySpatialReplayBundle(trace, {sampleTick: tick}).sample,
  ]));
  const branchOptions = {ticks:2,checkpointEvery:2,metadata:{label:'继续模拟'}};
  const expectedBranches = new Map([2, 5, 6, 11].map(tick => [
    tick, createSpatialReplayBranch(trace, {fromTick:tick,...branchOptions}),
  ]));
  // Extra archive fields that are outside the snapshot root never become replay output.
  trace.checkpoints[0].snapshot.unsealed_note = 'archive annotation';
  const cursor = createSpatialReplayCursor(trace);
  assert.equal(cursor.bundleRoot, trace.bundle_root);
  assert.equal(cursor.firstTick, 2);
  assert.equal(cursor.lastTick, 11);
  trace.commands[0].velocity.z = -99;
  trace.checkpoints[0].snapshot.bodies.length = 0;
  trace.checkpoints[0].checkpoint_root = 'wrong';
  trace.projection_options.width = 1;
  trace.branch_id = 'other-branch';
  for (const [tick, sample] of expected) assert.deepEqual(cursor.sampleAt(tick), sample);
  for (const [tick, branch] of expectedBranches) assert.deepEqual(cursor.forkAt(tick, branchOptions), branch);
  const returned = cursor.sampleAt(9);
  returned.snapshot.bodies.length = 0;
  returned.frame_plan.frameRoot = 'wrong';
  assert.deepEqual(cursor.sampleAt(9), expected.get(9));
  assert.throws(() => cursor.sampleAt('9'), {code:'SPATIAL_REPLAY_SAMPLE_TICK_INVALID'});
  assert.throws(() => cursor.sampleAt(1), {code:'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE'});
  assert.throws(() => cursor.sampleAt(12), {code:'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE'});
  assert.throws(() => cursor.forkAt(12), {code:'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE'});
  assert.throws(() => createSpatialReplayCursor(trace), {code:'SPATIAL_REPLAY_BUNDLE_INVALID'});
});

test('same spatial trace and projection contract produce the same bundle root', () => {
  assert.equal(bundle().bundle_root, bundle().bundle_root);
  assert.equal(bundle().final_projection.frame_root, bundle().final_projection.frame_root);
});

test('rolling checkpoint command roots match canonical arrays in recorded order', () => {
  const first = {...commands()[0],tick:3,id:'beta',annotations:{label:'转向',weights:[0.25,-0.5]}};
  const second = {...commands()[1],tick:3,id:'alpha'};
  const third = {...commands()[0],tick:5,id:'gamma'};
  const value = bundle({ticks:6,checkpointEvery:2,commands:[third,first,second]});
  const canonicalFirst = {...first,annotations:{label:'转向',weights:['0.25','-0.5']}};
  assert.deepEqual(value.checkpoints.map(item=>item.cumulative_command_root),[
    rootHash([]),rootHash([second,canonicalFirst]),rootHash([second,canonicalFirst,third]),
  ]);
  assert.equal(value.checkpoints.at(-1).cumulative_command_root,value.command_root);
  assert.equal(verifySpatialReplayBundle(JSON.parse(JSON.stringify(value))).deterministic,true);
  const malformed = structuredClone(value);
  malformed.checkpoints.reverse();
  const rejected = verifySpatialReplayBundle(malformed,{replay:false});
  assert.equal(rejected.valid,false);
  assert.ok(rejected.errors.some(error=>error.includes('CHECKPOINT_ORDER_INVALID')));
  assert.ok(rejected.errors.every(error=>!error.includes('CHECKPOINT_COMMAND_ROOT_MISMATCH')));
});

test('tampering with a command or frame invalidates the replay bundle', () => {
  const tamperedCommand = bundle();
  tamperedCommand.commands[0].velocity.x += 1;
  const commandVerification = verifySpatialReplayBundle(tamperedCommand, {includeResult: true});
  assert.equal(commandVerification.valid, false);
  assert.equal(commandVerification.result, null);
  assert.ok(commandVerification.errors.some(error => error.includes('COMMAND_ROOT_MISMATCH') || error.includes('ROOT_MISMATCH')));

  const tamperedFrame = bundle();
  tamperedFrame.checkpoints[0].frame_plan.commandRoot = 'e'.repeat(64);
  const frameVerification = verifySpatialReplayBundle(tamperedFrame);
  assert.equal(frameVerification.valid, false);
  assert.ok(frameVerification.errors.some(error => error.includes('FRAME_INVALID') || error.includes('FRAME_ROOT_MISMATCH')));
});

test('archived causal facts must match their recorded integrity roots', () => {
  const value = bundle();
  value.checkpoints[0].causal_delta.facts[0].object.x += 1000;
  value.final_causal_delta.evidence.bodyRoot = 'wrong-root';
  const result = verifySpatialReplayBundle(value, {replay: false, includeResult: true});
  assert.equal(result.valid, false);
  assert.equal(result.result, null);
  assert.ok(result.errors.includes('SPATIAL_REPLAY_CHECKPOINT_CAUSAL_CONTENT_MISMATCH:0'));
  assert.ok(result.errors.includes('SPATIAL_REPLAY_FINAL_CAUSAL_CONTENT_MISMATCH'));
});

test('archive verification requires a complete, canonical checkpoint schedule', () => {
  const value = bundle({ticks:5,checkpointEvery:2});
  assert.deepEqual(value.checkpoints.map(checkpoint => checkpoint.tick), [2,4,5]);
  assert.equal(verifySpatialReplayBundle(value).deterministic, true);
  const cases = [
    [archive => {archive.ticks = '5';}, 'SPATIAL_REPLAY_TICK_RANGE_INVALID'],
    [archive => {archive.checkpoint_every = 0;}, 'SPATIAL_REPLAY_CHECKPOINT_INTERVAL_INVALID'],
    [archive => {archive.checkpoints.shift();}, 'SPATIAL_REPLAY_CHECKPOINT_COUNT_MISMATCH'],
    [archive => {archive.checkpoints[0].tick += 1;}, 'SPATIAL_REPLAY_CHECKPOINT_SCHEDULE_MISMATCH:0'],
    [archive => {archive.checkpoints[0].format = 'unsupported';}, 'SPATIAL_REPLAY_CHECKPOINT_FORMAT_INVALID:0'],
    [archive => {archive.commands.reverse();}, 'SPATIAL_REPLAY_COMMANDS_NON_CANONICAL'],
    [archive => {archive.commands[0].tick = 6;}, 'SPATIAL_REPLAY_COMMAND_TICK_INVALID'],
    [archive => {archive.commands = {};}, 'SPATIAL_REPLAY_COMMANDS_INVALID'],
  ];
  for (const [mutate, expected] of cases) {
    const archive = structuredClone(value);
    mutate(archive);
    const check = verifySpatialReplayBundle(archive, {replay:false,includeResult:true});
    assert.equal(check.valid, false);
    assert.equal(check.result, null);
    assert.ok(check.errors.includes(expected), check.errors.join(','));
  }
});

test('branches fork from a verified checkpoint and compare as counterfactual worlds', () => {
  const parent = bundle({ checkpointEvery: 1 });
  const left = createSpatialReplayBranch(parent, {
    fromCheckpoint: 1,
    branchId: 'branch:counterfactual-left',
    ticks: 2,
    commands: [{ id: 'command:left', tick: 3, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 450, y: 0, z: 0 } }],
  });
  const right = createSpatialReplayBranch(parent, {
    fromCheckpoint: 1,
    branchId: 'branch:counterfactual-right',
    ticks: 2,
    commands: [{ id: 'command:right', tick: 3, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 0, y: 0, z: 450 } }],
  });
  assert.equal(verifySpatialReplayBundle(parent).valid, true);
  assert.equal(verifySpatialReplayBundle(left).valid, true);
  assert.equal(verifySpatialReplayBundle(right).valid, true);
  assert.equal(left.parent_bundle_root, parent.bundle_root);
  assert.equal(left.base_checkpoint_root, parent.checkpoints[1].checkpoint_root);
  const comparison = compareSpatialReplayBranches(left, right);
  assert.equal(comparison.same_state, false);
  assert.equal(comparison.same_frame, false);
  assert.ok(comparison.changed_body_ids.includes('avatar'));
});

test('branches can fork and compare at exact ticks between archived checkpoints', () => {
  const parent = bundle({ticks:5,checkpointEvery:3});
  const baseline = structuredClone(parent);
  const atTwo = verifySpatialReplayBundle(parent, {sampleTick: 2}).sample;
  const branch = createSpatialReplayBranch(parent, {
    fromTick: 2,
    ticks: 3,
    commands: [{id:'command:branch-turn',tick:3,type:'set-velocity',bodyId:'avatar',velocity:{x:0,y:0,z:-450}}],
  });
  assert.equal(verifySpatialReplayBundle(branch).valid, true);
  assert.equal(branch.initial_snapshot.stateRoot, atTwo.state_root);
  assert.equal(branch.parent_bundle_root, parent.bundle_root);
  assert.equal(branch.base_checkpoint_root, null);
  assert.equal(branch.metadata.parent_sample_tick, 2);
  assert.equal(branch.metadata.parent_sample_root, atTwo.sample_root);
  const lineage = verifySpatialReplayBranch(parent, branch);
  assert.equal(lineage.valid, true, lineage.errors.join(','));
  assert.equal(lineage.parent_sample_root, atTwo.sample_root);
  assert.equal(lineage.fork_tick, 2);
  const differentParent = bundle({ticks:5,checkpointEvery:3,branchId:'branch:other'});
  const wrongLineage = verifySpatialReplayBranch(differentParent, branch);
  assert.equal(wrongLineage.valid, false);
  assert.ok(wrongLineage.errors.includes('SPATIAL_REPLAY_BRANCH_PARENT_MISMATCH'));
  assert.deepEqual(parent, baseline);

  const common = compareSpatialReplayBranches(parent, branch, {atTick: 2});
  assert.equal(common.same_state, true);
  assert.equal(common.same_frame, true);
  assert.equal(common.left_sample_root, atTwo.sample_root);
  const divergent = compareSpatialReplayBranches(parent, branch, {atTick: 4});
  assert.equal(divergent.tick, 4);
  assert.equal(divergent.same_state, false);
  assert.ok(divergent.changed_body_ids.includes('avatar'));
  assert.throws(() => compareSpatialReplayBranches(parent, branch, {atTick: 1}),
    {code:'SPATIAL_REPLAY_COMPARISON_TICK_UNAVAILABLE'});
  assert.throws(() => createSpatialReplayBranch(parent, {fromTick: 6}),
    {code:'SPATIAL_REPLAY_BRANCH_TICK_UNAVAILABLE'});
  assert.throws(() => createSpatialReplayBranch(parent, {fromTick: 2,fromCheckpoint: 0}),
    {code:'SPATIAL_REPLAY_BRANCH_SOURCE_CONFLICT'});

  const exact = createSpatialReplayBranch(parent, {fromTick: 3});
  const checkpoint = createSpatialReplayBranch(parent, {fromCheckpoint: 0});
  assert.deepEqual(exact, checkpoint);
  const checkpointLink = verifySpatialReplayBranch(parent, checkpoint);
  assert.equal(checkpointLink.valid, true);
  assert.equal(checkpointLink.parent_checkpoint_root, parent.checkpoints[0].checkpoint_root);
});

test('committed RNCS spatial sessions can export a verified replay branch without mutating authority', async () => {
  const session = createSpatialRealityEngineSession({
    sessionId: 'engine-session:spatial-replay-test',
    realityId: 'reality:spatial-replay-test',
    generationRoot: GENERATION_ROOT,
    spatialConfig: spatialConfig(),
    spatialCommands: [{ id: 'command:session-step', tick: 1, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 240, y: 0, z: 0 } }],
    spatialTicks: 1,
    spatialProjectionOptions: projectionOptions(),
  });
  session.propose(createEngineProposalInput({
    realityId: 'reality:spatial-replay-test',
    baseGeneration: 0,
    baseGenerationRoot: GENERATION_ROOT,
    transitionId: 'transition:spatial-replay-test',
    subject: { subject_id: 'subject:replay-test', kind: 'root-authority', roles: ['planner'] },
    intent: { intent_id: 'intent:spatial-replay-test', source: 'replay integration test', goals: [{ type: 'rsr.spatial-step' }], constraints: ['simulate-before-commit'] },
    capabilityPlan: { plan_id: 'plan:spatial-replay-test', capabilities: [{ capability_id: 'rncs.spatial-engine-session.transition' }], host_bindings: [], required_scopes: ['rncs.engine-session.commit'] },
  }));
  session.simulate();
  session.authorize({ resolver: 'subject:replay-test', claims: [{ kind: 'test-root-approval' }] });
  await session.commit({ startNetwork: false });
  const before = session.spatialSnapshot().stateRoot;
  const replay = session.createReplayBundle({
    branchId: 'branch:session-counterfactual',
    ticks: 2,
    commands: [{ id: 'command:session-counterfactual', tick: 2, type: 'set-velocity', bodyId: 'avatar', velocity: { x: 0, y: 0, z: 180 } }],
  });
  const verification = verifySpatialReplayBundle(replay);
  assert.equal(verification.valid, true, verification.errors.join(','));
  assert.equal(session.spatialSnapshot().stateRoot, before);
});
