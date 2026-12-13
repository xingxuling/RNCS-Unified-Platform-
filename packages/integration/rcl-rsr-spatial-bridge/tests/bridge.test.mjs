import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyEntityCommandBatch } from '@taowind/rncs-core-contract';
import { compileRclAuthorityPlan, RCL_PHYSICAL_COMMAND_PROFILE } from '@taowind/rncs-rcl-control-plane';
import {
  createRclSpatialEngineProposalInput,
  createRclSpatialRealityEngineSession,
  lowerRclSpatialCommandPlan,
  verifyRclRsrSpatialLowering,
} from '../src/index.mjs';
import {
  replaySpatialReplayBundle,
  verifySpatialReplayBundle,
} from '@taowind/reality-engine-session/spatial';

const GENERATION_ROOT = '1'.repeat(64);

function spatialConfig() {
  return {
    format: 'rsr.spatial-embodiment-world.v0.6',
    worldId: 'world:rcl-rsr-spatial-bridge',
    stepHz: 60,
    gravity: { x: 0, y: -9_810, z: 0 },
    floorY: 0,
    bodies: [
      {
        id: 'terrain',
        kind: 'static',
        position: { x: 0, y: 0, z: 0 },
        fixtures: [{
          id: 'terrain:heightfield',
          shape: { type: 'heightfield', columns: 3, rows: 3, sampleSpacing: 1_000, heights: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
        }],
      },
      {
        id: 'avatar',
        kind: 'dynamic',
        position: { x: 500, y: 499, z: 500 },
        fixtures: [{ id: 'avatar:sphere', shape: { type: 'sphere', radius: 500 } }],
        massQ: 1_000_000,
      },
    ],
    reality: { generation: 0, realityRoot: GENERATION_ROOT, evidenceRoot: '2'.repeat(64) },
  };
}

async function authorityPlan(options) {
  return compileRclAuthorityPlan(`reality RclRsrTerrainCandidate {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.raise.type : Text = "patch-heightfield"
    facet rncs.spatial.command.raise.id : Text = "command:rcl-rsr-raise"
    facet rncs.spatial.command.raise.tick : Number = 1
    facet rncs.spatial.command.raise.body_id : Text = "terrain"
    facet rncs.spatial.command.raise.fixture_id : Text = "terrain:heightfield"
    facet rncs.spatial.command.raise.indices : Sequence = sequence_append(empty_sequence(), 4)
    facet rncs.spatial.command.raise.heights : Sequence = sequence_append(empty_sequence(), 600)
  }`, options);
}

test('RCL authority plan lowers into the existing RSR/VSR session and replays', async () => {
  const plan = await authorityPlan();
  const { session, lowering } = createRclSpatialRealityEngineSession({
    authorityPlan: plan,
    spatialConfig: spatialConfig(),
    spatialProjectionOptions: { width: 320, height: 200, qualityTier: 'economy' },
  });
  assert.equal(verifyRclRsrSpatialLowering(lowering), true);
  assert.equal(lowering.source_state_root, plan.stateRoot);
  assert.equal(lowering.kernel_command_batch.format, 'rncs.entity-command-batch.v0.1');
  assert.equal(lowering.kernel_command_batch.world_id, 'world:rcl-rsr-spatial-bridge');
  assert.equal(lowering.kernel_command_batch.source.command_plan_root, lowering.source_command_plan_root);
  assert.equal(lowering.kernel_command_batch.command_root, lowering.target_command_root);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch), true);

  const before = session.spatialSnapshot();
  const proposal = createRclSpatialEngineProposalInput({
    authorityPlan: plan,
    snapshot: before,
    baseGenerationRoot: GENERATION_ROOT,
    projectionOptions: { width: 640, height: 400, qualityTier: 'economy' },
  });
  assert.equal(proposal.extensions.rclSpatialCommandLowering.lowering_root, lowering.lowering_root);
  const sealed = session.propose(JSON.parse(JSON.stringify(proposal)));
  assert.equal(sealed.provisional_delta.operations.filter(operation => operation.op === 'rsr.spatial-step').length, 1);
  assert.equal(sealed.evidence.nodes.filter(node => node.kind === 'rsr-command-plan').length, 1);
  assert.equal(sealed.foundation_governance.explicitVariables.filter(variable => variable.name === 'rsr.command_root').length, 1);
  const previewRoot = sealed.extensions.spatial.frame_root_precommit;
  assert.notEqual(previewRoot, proposal.extensions.spatial.frame_root_precommit);
  assert.deepEqual(sealed.foundation_governance.explicitVariables.filter(variable => variable.name === 'vsr.frame_root'), [{name: 'vsr.frame_root', value: previewRoot}]);
  assert.deepEqual(sealed.foundation_governance.causalParents.filter(parent => parent.kind === 'vsr-frame-plan').map(parent => parent.root), [previewRoot]);
  const simulation = session.simulate();

  assert.equal(session.status, 'simulated');
  assert.equal(session.spatialSnapshot().stateRoot, before.stateRoot);
  assert.notEqual(simulation.spatial.rsrAfterStateRoot, before.stateRoot);
  assert.equal(simulation.spatial.frameVerification.ok, true);
  assert.equal(simulation.spatial.causalDelta.facts.some(fact => fact.predicate === 'spatial.heightfield.patch'), true);
  assert.equal(simulation.spatial.plan.commands[0].type, 'patch-heightfield');

  const replayBundle = session.createReplayBundle({
    commands: lowering.commands,
    ticks: 1,
    checkpointEvery: 1,
    metadata: { source_lowering_root: lowering.lowering_root },
  });
  const replayVerification = verifySpatialReplayBundle(replayBundle);
  assert.equal(replayVerification.valid, true);
  const replay = replaySpatialReplayBundle(replayBundle);
  assert.equal(replay.deterministic, true);
  assert.equal(replay.final_state_root, simulation.spatial.rsrAfterStateRoot);
});

test('RCL to RSR lowering rejects tampered command payloads before session execution', async () => {
  const plan = await authorityPlan();
  const lowering = lowerRclSpatialCommandPlan(plan);
  const tampered = structuredClone(lowering);
  tampered.commands[0].samples[0].height = 601;
  assert.equal(verifyRclRsrSpatialLowering(tampered), false);
});

test('RCL Kernel batch targets the declared world, generation and upcoming ticks', async () => {
  const plan = await authorityPlan({ baselineGeneration: 3 });
  const config = spatialConfig();
  config.reality.generation = 3;
  const target = { worldId: config.worldId, generation: 3, generationRoot: GENERATION_ROOT, tick: 0 };
  assert.throws(() => lowerRclSpatialCommandPlan(plan, { target: { ...target, worldId: 'world:other' } }), /RCL_RSR_SPATIAL_TARGET_WORLD_MISMATCH/);
  assert.throws(() => lowerRclSpatialCommandPlan(plan, { target: { ...target, generation: 4 } }), /RCL_RSR_SPATIAL_TARGET_GENERATION_MISMATCH/);
  assert.throws(() => lowerRclSpatialCommandPlan(plan, { target: { ...target, tick: 1 } }), /RCL_RSR_SPATIAL_TARGET_COMMAND_ALREADY_DUE/);

  const { session, lowering } = createRclSpatialRealityEngineSession({ authorityPlan: plan, worldConfig: config });
  assert.equal(lowering.kernel_command_batch.generation, 3);
  const snapshot = session.spatialSnapshot();
  const restored = createRclSpatialRealityEngineSession({ authorityPlan: plan, spatialWorld: { snapshot: () => snapshot } });
  assert.equal(restored.lowering.kernel_command_batch.batch_root, lowering.kernel_command_batch.batch_root);
  restored.session.propose(createRclSpatialEngineProposalInput({ authorityPlan: plan, snapshot }));
  assert.equal(restored.session.simulate().spatial.snapshot.tick, 1);
});

test('Kernel command batch carries the RCL correction profile into RSR execution', async () => {
  const plan = await compileRclAuthorityPlan(`reality RclRsrCorrectionCandidate {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.correct.type : Text = "set-velocity"
    facet rncs.spatial.command.correct.id : Text = "command:rcl-rsr-correct"
    facet rncs.spatial.command.correct.tick : Number = 1
    facet rncs.spatial.command.correct.body_id : Text = "avatar"
    facet rncs.spatial.command.correct.velocity_x : Number = 800
    facet rncs.spatial.command.correct.velocity_y : Number = 0
    facet rncs.spatial.command.correct.velocity_z : Number = -120
  }`);
  const { session, lowering } = createRclSpatialRealityEngineSession({
    authorityPlan: plan,
    spatialConfig: spatialConfig(),
  });
  assert.equal(lowering.kernel_command_batch.commands[0].type, 'set-velocity');
  assert.equal(verifyRclRsrSpatialLowering(lowering), true);
  session.propose(createRclSpatialEngineProposalInput({
    authorityPlan: plan,
    snapshot: session.spatialSnapshot(),
    baseGenerationRoot: GENERATION_ROOT,
  }));
  const simulation = session.simulate();
  assert.equal(simulation.spatial.plan.commands[0].type, 'set-velocity');
  assert.notEqual(simulation.spatial.rsrAfterStateRoot, simulation.spatial.rsrBeforeStateRoot);
});

test('native RCL drives a bounded RSR hinge through the candidate command batch and replay', async () => {
  const plan = await compileRclAuthorityPlan(`reality RclRsrHingeCandidate {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.turn.type : Text = "set-joint-motor"
    facet rncs.spatial.command.turn.id : Text = "command:rcl-turn"
    facet rncs.spatial.command.turn.tick : Number = 1
    facet rncs.spatial.command.turn.joint_id : Text = "joint:arm"
    facet rncs.spatial.command.turn.motor_speed_mdeg_per_second : Number = 90000
    facet rncs.spatial.command.turn.max_motor_torque : Number = 360000
  }`);
  assert.equal(plan.physicalCommandProfile.version, '0.1.1');
  const cfg = spatialConfig();
  cfg.gravity = {x: 0, y: 0, z: 0};
  cfg.floorY = -100_000;
  cfg.bodies = ['base', 'arm'].map(id => ({
    id, kind: id === 'base' ? 'static' : 'dynamic', position: {x: 0, y: 2000, z: 0},
    angularDampingQ: 0, fixtures: [{id: id + ':shape', maskBits: 0, shape: {type: 'sphere', radius: 100}}],
  }));
  cfg.joints = [{id: 'joint:arm', type: 'hinge', bodyA: 'base', bodyB: 'arm', lowerAngleDeg: -5000, upperAngleDeg: 5000}];
  const {session, lowering} = createRclSpatialRealityEngineSession({authorityPlan: plan, spatialConfig: cfg, spatialTicks: 8});
  assert.deepEqual(lowering.kernel_command_batch.commands[0], {
    id: 'command:rcl-turn', tick: 1, type: 'set-joint-motor', jointId: 'joint:arm', motorSpeedDeg: 90000, maxMotorTorque: 360000,
  });
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  const unbound = structuredClone(plan);
  delete unbound.plan.source.rcl_physical_command_profile_root;
  assert.throws(() => lowerRclSpatialCommandPlan(unbound), /RCL_RSR_SPATIAL_PROFILE_ROOT_MISMATCH/);
  const before = session.spatialSnapshot();
  const proposal = createRclSpatialEngineProposalInput({authorityPlan: plan, snapshot: before, ticks: 8, baseGenerationRoot: GENERATION_ROOT});
  const replacement = structuredClone(proposal);
  replacement.extensions.spatial.commands[0].motorSpeedDeg = -90000;
  assert.throws(() => session.propose(replacement), /RCL_RSR_SPATIAL_PROPOSAL_COMMAND_ROOT_MISMATCH/);
  const unrelatedReceipt = structuredClone(proposal);
  unrelatedReceipt.extensions.rclSpatialCommandLowering.kernel_command_batch_root = '9'.repeat(64);
  assert.throws(() => session.propose(unrelatedReceipt), /RCL_RSR_SPATIAL_PROPOSAL_LOWERING_MISMATCH/);
  assert.equal(session.status, 'draft');

  delete proposal.extensions.rclSpatialCommandLowering;
  const sealed = session.propose(proposal);
  assert.equal(sealed.extensions.rclSpatialCommandLowering.kernel_command_batch_root, lowering.kernel_command_batch.batch_root);
  const simulation = session.simulate();
  assert.equal(simulation.spatial.snapshot.joints[0].hingeAngleDeg, 5000);
  assert.equal(simulation.spatial.snapshot.bodies.find(body => body.id === 'arm').rotationDeg.y, 5000);
  assert.equal(simulation.spatial.frameVerification.ok, true);
  assert.equal(session.spatialSnapshot().stateRoot, before.stateRoot);
  const replay = session.createReplayBundle({commands: lowering.commands, ticks: 8, checkpointEvery: 2});
  assert.equal(verifySpatialReplayBundle(replay).valid, true);
  assert.equal(replaySpatialReplayBundle(replay).final_state_root, simulation.spatial.rsrAfterStateRoot);

  const legacy = structuredClone(plan);
  legacy.physicalCommandProfile = RCL_PHYSICAL_COMMAND_PROFILE;
  legacy.plan.source.rcl_physical_command_profile_root = RCL_PHYSICAL_COMMAND_PROFILE.root;
  assert.throws(() => lowerRclSpatialCommandPlan(legacy), /RCL_SPATIAL_COMMAND_PLAN_PROFILE_COMMAND_UNSUPPORTED:set-joint-motor/);
});

test('native RCL applies the same linear impulse to different RSR masses and replays the result', async () => {
  const declarations = ['light', 'heavy'].map(body => `
    facet rncs.spatial.command.${body}.type : Text = "apply-impulse"
    facet rncs.spatial.command.${body}.id : Text = "command:impulse-${body}"
    facet rncs.spatial.command.${body}.tick : Number = 2
    facet rncs.spatial.command.${body}.body_id : Text = "${body}"
    facet rncs.spatial.command.${body}.impulse_x : Number = 1200
    facet rncs.spatial.command.${body}.impulse_y : Number = 600
    facet rncs.spatial.command.${body}.impulse_z : Number = -600`
  ).join('\n');
  const plan = await compileRclAuthorityPlan(`reality RclImpulseCandidate {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    ${declarations}
  }`);
  assert.equal(plan.physicalCommandProfile.version, '0.1.2');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const config = spatialConfig();
  config.gravity = {x: 0, y: 0, z: 0};
  config.floorY = -100_000;
  config.bodies = [['light', 1_000_000, 0], ['heavy', 2_000_000, 3000]].map(([id, massQ, x]) => ({
    id, kind: 'dynamic', massQ, linearDampingQ: 0, position: {x, y: 2000, z: 0},
    fixtures: [{id: id + ':shape', maskBits: 0, shape: {type: 'sphere', radius: 100}}],
  }));
  const {session, lowering} = createRclSpatialRealityEngineSession({authorityPlan: plan, spatialConfig: config, spatialTicks: 4});
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch), true);
  assert.deepEqual(lowering.commands.map(command => command.impulse), [{x: 1200, y: 600, z: -600}, {x: 1200, y: 600, z: -600}]);
  const before = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan: plan, snapshot: before, ticks: 4}));
  const simulated = session.simulate();
  const byId = new Map(simulated.spatial.snapshot.bodies.map(body => [body.id, body]));
  assert.deepEqual(byId.get('light').velocity, {x: 1200, y: 600, z: -600});
  assert.deepEqual(byId.get('heavy').velocity, {x: 600, y: 300, z: -300});
  assert.deepEqual(byId.get('light').position, {x: 60, y: 2030, z: -30});
  assert.deepEqual(byId.get('heavy').position, {x: 3030, y: 2015, z: -15});
  assert.equal(simulated.spatial.frameVerification.ok, true);
  assert.equal(session.spatialSnapshot().stateRoot, before.stateRoot);
  const replay = session.createReplayBundle({commands: lowering.commands, ticks: 4, checkpointEvery: 1});
  assert.equal(verifySpatialReplayBundle(replay).valid, true);
  assert.equal(replaySpatialReplayBundle(replay).final_state_root, simulated.spatial.rsrAfterStateRoot);
  const staticTarget = structuredClone(config);
  staticTarget.bodies[0].kind = 'static';
  assert.throws(() => createRclSpatialRealityEngineSession({authorityPlan: plan, spatialConfig: staticTarget}), /RCL_RSR_SPATIAL_IMPULSE_BODY_NOT_DYNAMIC:light/);
});

test('native RCL teleports an RSR body on its declared ticks and binds both poses into replay', async () => {
  const source = `reality RclTeleportCandidate {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.first.type : Text = "teleport"
    facet rncs.spatial.command.first.id : Text = "command:teleport-first"
    facet rncs.spatial.command.first.tick : Number = 2
    facet rncs.spatial.command.first.body_id : Text = "marker"
    facet rncs.spatial.command.first.position_x : Number = 2500
    facet rncs.spatial.command.first.position_y : Number = 1200
    facet rncs.spatial.command.first.position_z : Number = -800
    facet rncs.spatial.command.finish.type : Text = "teleport"
    facet rncs.spatial.command.finish.id : Text = "command:teleport-finish"
    facet rncs.spatial.command.finish.tick : Number = 4
    facet rncs.spatial.command.finish.body_id : Text = "marker"
    facet rncs.spatial.command.finish.position_x : Number = -1500
    facet rncs.spatial.command.finish.position_y : Number = 1800
    facet rncs.spatial.command.finish.position_z : Number = 700
    facet rncs.spatial.command.finish.rotation_x_mdeg : Number = -12000
    facet rncs.spatial.command.finish.rotation_y_mdeg : Number = 64000
    facet rncs.spatial.command.finish.rotation_z_mdeg : Number = 25000
  }`;
  const plan = await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version, '0.1.3');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const rotationFields = plan.physicalCommandProfile.command_types.find(command => command.type === 'teleport').optional_fields;
  assert.throws(() => rotationFields.pop(), TypeError);
  const config = spatialConfig();
  config.gravity = {x: 0, y: 0, z: 0};
  const initialPosition = {x: 0, y: 500, z: 0};
  const initialRotation = {x: 6000, y: -15000, z: 0};
  config.bodies = [{id:'marker',kind:'kinematic',position:initialPosition,rotationDeg:initialRotation,
    fixtures:[{id:'marker:box',shape:{type:'box',halfExtents:{x:300,y:200,z:100}}}]}];
  const {session, lowering} = createRclSpatialRealityEngineSession({authorityPlan:plan, spatialConfig:config, spatialTicks:4});
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch), true);
  const firstPose = {position:{x:2500,y:1200,z:-800}, rotationDeg:initialRotation};
  const finalPose = {position:{x:-1500,y:1800,z:700}, rotationDeg:{x:-12000,y:64000,z:25000}};
  assert.deepEqual([...lowering.commands].sort((left, right) => left.tick - right.tick), [
    {id:'command:teleport-first',tick:2,type:'teleport',bodyId:'marker',position:firstPose.position},
    {id:'command:teleport-finish',tick:4,type:'teleport',bodyId:'marker',...finalPose},
  ]);
  const original = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan, snapshot:original, ticks:4}));
  const candidate = session.simulate();
  const pose = ({bodies:[{position,rotationDeg}]}) => ({position,rotationDeg});
  assert.deepEqual(pose(candidate.spatial.snapshot), finalPose);
  assert.equal(candidate.spatial.frameVerification.ok, true);
  assert.equal(session.spatialSnapshot().stateRoot, original.stateRoot);
  const replay = session.createReplayBundle({commands:lowering.commands, ticks:4, checkpointEvery:1});
  assert.equal(verifySpatialReplayBundle(replay).valid, true);
  assert.deepEqual(pose(replay.checkpoints.find(checkpoint=>checkpoint.tick===1).snapshot), {position:initialPosition,rotationDeg:initialRotation});
  assert.deepEqual(pose(replay.checkpoints.find(checkpoint=>checkpoint.tick===2).snapshot), firstPose);
  assert.deepEqual(pose(replay.checkpoints.find(checkpoint=>checkpoint.tick===3).snapshot), firstPose);
  assert.equal(replaySpatialReplayBundle(replay).final_state_root, candidate.spatial.rsrAfterStateRoot);

  const partialRotation = source.replace(/    facet rncs\.spatial\.command\.finish\.rotation_z_mdeg[^\n]+\n/, '');
  await assert.rejects(compileRclAuthorityPlan(partialRotation), /RCL_RNCS_SPATIAL_COMMAND_ROTATION_Z_INVALID:finish/);
  await assert.rejects(compileRclAuthorityPlan(source.replace('position_x : Number = 2500','position_x : Number = 2500.5')),
    /RCL_RNCS_SPATIAL_COMMAND_POSITION_X_INVALID:first/);
});

test('native RCL binds an off-center impulse and uses the current RSR inertia', async () => {
  const source = `reality RclOffsetImpulse {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.spin.type : Text = "apply-impulse"
    facet rncs.spatial.command.spin.id : Text = "command:offset-impulse"
    facet rncs.spatial.command.spin.tick : Number = 2
    facet rncs.spatial.command.spin.body_id : Text = "box"
    facet rncs.spatial.command.spin.impulse_x : Number = 0
    facet rncs.spatial.command.spin.impulse_y : Number = 3000
    facet rncs.spatial.command.spin.impulse_z : Number = 0
    facet rncs.spatial.command.spin.world_point_x : Number = 1000
    facet rncs.spatial.command.spin.world_point_y : Number = 10000
    facet rncs.spatial.command.spin.world_point_z : Number = 0
  }`;
  const plan = await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version, '0.1.4');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const config = spatialConfig();
  config.gravity = {x:0,y:0,z:0};
  config.floorY = -100000;
  config.bodies = [{id:'box',kind:'dynamic',position:{x:0,y:10000,z:0},rotationDeg:{x:0,y:90000,z:0},
    massQ:3000000,inertiaQ:{x:13000000,y:10000000,z:5000000},linearDampingQ:0,angularDampingQ:0,
    fixtures:[{id:'box:shape',maskBits:0,shape:{type:'box',halfExtents:{x:1000,y:2000,z:3000}}}]}];
  const {session, lowering} = createRclSpatialRealityEngineSession({authorityPlan:plan, spatialConfig:config, spatialTicks:4});
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  assert.deepEqual(lowering.kernel_command_batch.commands[0].worldPoint, {x:1000,y:10000,z:0});
  const before = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan,snapshot:before,ticks:4}));
  const simulated = session.simulate();
  const body = simulated.spatial.snapshot.bodies[0];
  assert.deepEqual(body.velocity, {x:0,y:1000,z:0});
  assert.deepEqual(body.angularVelocityDeg, {x:0,y:0,z:13222});
  assert.equal(simulated.spatial.frameVerification.ok, true);
  assert.equal(session.spatialSnapshot().stateRoot, before.stateRoot);
  const replay = session.createReplayBundle({commands:lowering.commands,ticks:4,checkpointEvery:1});
  assert.equal(replaySpatialReplayBundle(replay).final_state_root, simulated.spatial.rsrAfterStateRoot);

  const partialPoint = source.replace(/    facet rncs\.spatial\.command\.spin\.world_point_z[^\n]+\n/, '');
  await assert.rejects(compileRclAuthorityPlan(partialPoint), /RCL_RNCS_SPATIAL_COMMAND_WORLD_POINT_Z_INVALID:spin/);
  const centerSource = source.replace(/    facet rncs\.spatial\.command\.spin\.world_point_[xyz][^\n]+\n/g, '');
  const center = await compileRclAuthorityPlan(centerSource);
  assert.equal(center.physicalCommandProfile.version, '0.1.2');
  const downgraded = structuredClone(plan);
  downgraded.physicalCommandProfile = center.physicalCommandProfile;
  downgraded.plan.source.rcl_physical_command_profile_root = center.physicalCommandProfile.root;
  assert.throws(() => lowerRclSpatialCommandPlan(downgraded), /RCL_SPATIAL_COMMAND_PLAN_PROFILE_FIELD_UNSUPPORTED:apply-impulse:worldPoint/);
});

test('native RCL changes a spatial listener at rooted candidate ticks', async () => {
  const source = `reality RclSpatialListener {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.move.type : Text = "set-listener"
    facet rncs.spatial.command.move.id : Text = "command:listener-move"
    facet rncs.spatial.command.move.tick : Number = 2
    facet rncs.spatial.command.move.listener_id : Text = "listener:player"
    facet rncs.spatial.command.move.position_x : Number = 1300
    facet rncs.spatial.command.move.position_y : Number = 1600
    facet rncs.spatial.command.move.position_z : Number = -400
    facet rncs.spatial.command.turn.type : Text = "set-listener"
    facet rncs.spatial.command.turn.id : Text = "command:listener-turn"
    facet rncs.spatial.command.turn.tick : Number = 4
    facet rncs.spatial.command.turn.listener_id : Text = "listener:player"
    facet rncs.spatial.command.turn.position_x : Number = -700
    facet rncs.spatial.command.turn.position_y : Number = 1200
    facet rncs.spatial.command.turn.position_z : Number = 800
    facet rncs.spatial.command.turn.forward_x_q : Number = 1000000
    facet rncs.spatial.command.turn.forward_y_q : Number = 0
    facet rncs.spatial.command.turn.forward_z_q : Number = 0
  }`;
  const plan = await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version, '0.1.5');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const initial = {id:'listener:player',position:{x:0,y:1600,z:0},forward:{x:0,y:0,z:-1000000},up:{x:0,y:1000000,z:0}};
  const moved = {...initial, position:{x:1300,y:1600,z:-400}};
  const turned = {...moved,position:{x:-700,y:1200,z:800},forward:{x:1000000,y:0,z:0}};
  const config = {...spatialConfig(),listeners:[initial]};
  const {session,lowering} = createRclSpatialRealityEngineSession({authorityPlan:plan,spatialConfig:config,spatialTicks:4});
  assert.deepEqual(lowering.commands,[
    {id:'command:listener-move',tick:2,type:'set-listener',listenerId:initial.id,position:moved.position},
    {id:'command:listener-turn',tick:4,type:'set-listener',listenerId:initial.id,position:turned.position,forward:turned.forward},
  ]);
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))),true);
  const before = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan,snapshot:before,ticks:4}));
  const candidate = session.simulate();
  assert.deepEqual(candidate.spatial.snapshot.listeners,[turned]);
  assert.equal(candidate.spatial.frameVerification.ok,true);
  assert.equal(session.spatialSnapshot().stateRoot,before.stateRoot);
  const replay = session.createReplayBundle({commands:lowering.commands,ticks:4,checkpointEvery:1});
  assert.equal(verifySpatialReplayBundle(replay).valid,true);
  for (const [tick,listener] of [[1,initial],[2,moved],[3,moved],[4,turned]]) {
    assert.deepEqual(replay.checkpoints.find(checkpoint=>checkpoint.tick===tick).snapshot.listeners,[listener]);
  }
  assert.equal(replaySpatialReplayBundle(replay).final_state_root,candidate.spatial.rsrAfterStateRoot);

  const partialDirection = source.replace(/    facet rncs\.spatial\.command\.turn\.forward_z_q[^\n]+\n/, '');
  await assert.rejects(compileRclAuthorityPlan(partialDirection),/RCL_RNCS_SPATIAL_COMMAND_FORWARD_Z_INVALID:turn/);
  const downgraded = structuredClone(plan);
  downgraded.physicalCommandProfile = RCL_PHYSICAL_COMMAND_PROFILE;
  downgraded.plan.source.rcl_physical_command_profile_root = RCL_PHYSICAL_COMMAND_PROFILE.root;
  assert.throws(() => lowerRclSpatialCommandPlan(downgraded),/RCL_SPATIAL_COMMAND_PLAN_PROFILE_COMMAND_UNSUPPORTED:set-listener/);
});

test('native RCL moves and jumps an authored character on the replay clock', async () => {
  const source = `reality RclCharacterMovement {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.accelerate.type : Text = "move-character"
    facet rncs.spatial.command.accelerate.id : Text = "command:walk"
    facet rncs.spatial.command.accelerate.tick : Number = 2
    facet rncs.spatial.command.accelerate.character_id : Text = "character:player"
    facet rncs.spatial.command.accelerate.direction_x_q : Number = 1000000
    facet rncs.spatial.command.accelerate.direction_y_q : Number = 0
    facet rncs.spatial.command.accelerate.direction_z_q : Number = 0
    facet rncs.spatial.command.accelerate.speed_q : Number = 500000
    facet rncs.spatial.command.turn.type : Text = "move-character"
    facet rncs.spatial.command.turn.id : Text = "command:turn"
    facet rncs.spatial.command.turn.tick : Number = 6
    facet rncs.spatial.command.turn.character_id : Text = "character:player"
    facet rncs.spatial.command.turn.direction_x_q : Number = 0
    facet rncs.spatial.command.turn.direction_y_q : Number = 0
    facet rncs.spatial.command.turn.direction_z_q : Number = -1000000
    facet rncs.spatial.command.jump.type : Text = "jump-character"
    facet rncs.spatial.command.jump.id : Text = "command:jump"
    facet rncs.spatial.command.jump.tick : Number = 10
    facet rncs.spatial.command.jump.character_id : Text = "character:player"
  }`;
  const plan = await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version, '0.1.6');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const characterId = 'character:player';
  const config = {...spatialConfig(), bodies: [{
    id: 'avatar', kind: 'dynamic', position: {x:0,y:1000,z:0}, massQ:1_000_000, fixedRotation:true,
    fixtures: [{id:'avatar:capsule',shape:{type:'capsule',radius:400,halfHeight:600}}],
  }], characters: [{id:characterId,bodyId:'avatar',walkSpeed:3000,acceleration:30_000,jumpSpeed:6000}]};
  const {session,lowering} = createRclSpatialRealityEngineSession({authorityPlan:plan,spatialConfig:config});
  assert.deepEqual(lowering.commands, [
    {id:'command:walk',tick:2,type:'move-character',characterId,direction:{x:1_000_000,y:0,z:0},speedQ:500_000},
    {id:'command:jump',tick:10,type:'jump-character',characterId},
    {id:'command:turn',tick:6,type:'move-character',characterId,direction:{x:0,y:0,z:-1_000_000}},
  ]);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch), true);
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  const initial = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan,snapshot:initial}));
  const candidate = session.simulate();
  assert.equal(session.spatialSnapshot().stateRoot, initial.stateRoot);
  assert.equal(candidate.spatial.frameVerification.ok, true);
  const replay = session.createReplayBundle({commands:lowering.commands,ticks:10,checkpointEvery:1});
  assert.equal(verifySpatialReplayBundle(replay).valid, true);
  const at = tick => replay.checkpoints.find(checkpoint => checkpoint.tick === tick).snapshot;
  assert.equal(at(1).characters[0].grounded, true);
  assert.equal(at(2).characters[0].desiredSpeedQ, 500_000);
  assert.ok(at(5).bodies[0].position.x > 0);
  assert.equal(at(6).characters[0].desiredSpeedQ, 1_000_000);
  assert.ok(at(9).bodies[0].position.z < 0);
  assert.equal(at(9).characters[0].grounded, true);
  assert.ok(at(10).bodies[0].velocity.y > 0);
  assert.equal(at(10).characters[0].grounded, false);
  assert.equal(replaySpatialReplayBundle(replay).final_state_root, candidate.spatial.rsrAfterStateRoot);

  const incomplete = source.replace(/    facet rncs\.spatial\.command\.accelerate\.direction_z_q[^\n]+\n/, '');
  await assert.rejects(compileRclAuthorityPlan(incomplete), /RCL_RNCS_SPATIAL_COMMAND_DIRECTION_Z_INVALID:accelerate/);
  await assert.rejects(compileRclAuthorityPlan(source.replace('speed_q : Number = 500000','speed_q : Number = -1')),
    /RCL_RNCS_SPATIAL_COMMAND_SPEED_INVALID:accelerate/);
  const downgraded = structuredClone(plan);
  downgraded.physicalCommandProfile = RCL_PHYSICAL_COMMAND_PROFILE;
  downgraded.plan.source.rcl_physical_command_profile_root = RCL_PHYSICAL_COMMAND_PROFILE.root;
  assert.throws(() => lowerRclSpatialCommandPlan(downgraded), /RCL_SPATIAL_COMMAND_PLAN_PROFILE_COMMAND_UNSUPPORTED:move-character/);
});

test('native RCL actuates and stops a kinematic contact surface on declared ticks', async () => {
  const source = `reality RclRotatingSurface {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.start.type : Text = "set-angular-velocity"
    facet rncs.spatial.command.start.id : Text = "command:start"
    facet rncs.spatial.command.start.tick : Number = 1
    facet rncs.spatial.command.start.body_id : Text = "rotor"
    facet rncs.spatial.command.start.angular_velocity_x_mdeg_per_second : Number = 0
    facet rncs.spatial.command.start.angular_velocity_y_mdeg_per_second : Number = 0
    facet rncs.spatial.command.start.angular_velocity_z_mdeg_per_second : Number = 90000
    facet rncs.spatial.command.stop.type : Text = "set-angular-velocity"
    facet rncs.spatial.command.stop.id : Text = "command:stop"
    facet rncs.spatial.command.stop.tick : Number = 3
    facet rncs.spatial.command.stop.body_id : Text = "rotor"
    facet rncs.spatial.command.stop.angular_velocity_x_mdeg_per_second : Number = 0
    facet rncs.spatial.command.stop.angular_velocity_y_mdeg_per_second : Number = 0
    facet rncs.spatial.command.stop.angular_velocity_z_mdeg_per_second : Number = 0
  }`;
  const plan = await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version, '0.1.7');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root, plan.physicalCommandProfile.root);
  const config = {...spatialConfig(), gravity:{x:0,y:0,z:0}, floorY:-100_000, bodies:[
    {id:'actor',kind:'dynamic',position:{x:0,y:2000,z:0},velocity:{x:6000,y:0,z:0},
      fixtures:[{id:'actor:sphere',shape:{type:'sphere',radius:500}}],massQ:1_000_000,
      inertiaQ:{x:600_000,y:600_000,z:600_000},angularContactResponse:true,
      frictionQ:500_000,linearDampingQ:0,angularDampingQ:0,allowSleep:false},
    {id:'rotor',kind:'kinematic',position:{x:1050,y:2000,z:0},
      fixtures:[{id:'rotor:sphere',shape:{type:'sphere',radius:500}}],frictionQ:500_000,allowSleep:false},
  ]};
  const {session,lowering} = createRclSpatialRealityEngineSession({authorityPlan:plan,spatialConfig:config});
  assert.deepEqual(lowering.commands, [
    {id:'command:start',tick:1,type:'set-angular-velocity',bodyId:'rotor',angularVelocityDeg:{x:0,y:0,z:90000}},
    {id:'command:stop',tick:3,type:'set-angular-velocity',bodyId:'rotor',angularVelocityDeg:{x:0,y:0,z:0}},
  ]);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch), true);
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))), true);
  const initial = session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan,snapshot:initial}));
  const candidate = session.simulate();
  assert.equal(session.spatialSnapshot().stateRoot, initial.stateRoot);
  const replay = session.createReplayBundle({commands:lowering.commands,ticks:3,checkpointEvery:1});
  assert.equal(verifySpatialReplayBundle(replay).deterministic, true);
  assert.equal(replay.final_snapshot.stateRoot, candidate.spatial.rsrAfterStateRoot);
  const [start,turn,stop] = replay.checkpoints.map(record=>record.snapshot);
  assert.equal(start.bodies[0].velocity.y, -542);
  assert.equal(start.bodies[0].angularVelocityDeg.z, -24_585);
  assert.equal(start.bodies[1].rotationDeg.z, 1500);
  assert.equal(turn.bodies[1].rotationDeg.z, 3000);
  assert.equal(stop.bodies[1].rotationDeg.z, 3000);
  assert.equal(stop.bodies[1].angularVelocityDeg.z, 0);

  const incomplete = source.replace(/^.*start\.angular_velocity_z_mdeg_per_second.*$/m, '');
  await assert.rejects(compileRclAuthorityPlan(incomplete), /RCL_RNCS_SPATIAL_COMMAND_ANGULAR_VELOCITY_Z_INVALID:start/);
  const downgraded = structuredClone(plan);
  downgraded.physicalCommandProfile = RCL_PHYSICAL_COMMAND_PROFILE;
  downgraded.plan.source.rcl_physical_command_profile_root = RCL_PHYSICAL_COMMAND_PROFILE.root;
  assert.throws(() => lowerRclSpatialCommandPlan(downgraded), /RCL_SPATIAL_COMMAND_PLAN_PROFILE_COMMAND_UNSUPPORTED:set-angular-velocity/);
});

test('native RCL angular impulses drive and brake an authored inertial body', async () => {
  const source = `reality RclAngularImpulse {
    facet rncs.world.world_id : Text = "world:rcl-rsr-spatial-bridge"
    facet rncs.spatial.command.drive.type : Text = "apply-angular-impulse"
    facet rncs.spatial.command.drive.id : Text = "command:drive"
    facet rncs.spatial.command.drive.tick : Number = 1
    facet rncs.spatial.command.drive.body_id : Text = "rotor"
    facet rncs.spatial.command.drive.angular_impulse_x_micro_newton_meter_seconds : Number = 0
    facet rncs.spatial.command.drive.angular_impulse_y_micro_newton_meter_seconds : Number = 0
    facet rncs.spatial.command.drive.angular_impulse_z_micro_newton_meter_seconds : Number = 3000000
    facet rncs.spatial.command.brake.type : Text = "apply-angular-impulse"
    facet rncs.spatial.command.brake.id : Text = "command:brake"
    facet rncs.spatial.command.brake.tick : Number = 3
    facet rncs.spatial.command.brake.body_id : Text = "rotor"
    facet rncs.spatial.command.brake.angular_impulse_x_micro_newton_meter_seconds : Number = 0
    facet rncs.spatial.command.brake.angular_impulse_y_micro_newton_meter_seconds : Number = 0
    facet rncs.spatial.command.brake.angular_impulse_z_micro_newton_meter_seconds : Number = -3000000
  }`;
  const plan=await compileRclAuthorityPlan(source);
  assert.equal(plan.physicalCommandProfile.version,'0.1.8');
  assert.equal(plan.plan.source.rcl_physical_command_profile_root,plan.physicalCommandProfile.root);
  const config={...spatialConfig(),gravity:{x:0,y:0,z:0},floorY:-100000,bodies:[
    {id:'rotor',kind:'dynamic',position:{x:0,y:10000,z:0},massQ:3_000_000,inertiaQ:{x:13_000_000,y:10_000_000,z:5_000_000},
      linearDampingQ:0,angularDampingQ:0,allowSleep:false,fixtures:[
        {id:'rotor:shape',shape:{type:'box',halfExtents:{x:1000,y:2000,z:3000}}},
      ]},
  ]};
  const {session,lowering}=createRclSpatialRealityEngineSession({authorityPlan:plan,spatialConfig:config});
  assert.deepEqual(lowering.commands,[
    {id:'command:brake',tick:3,type:'apply-angular-impulse',bodyId:'rotor',angularImpulse:{x:0,y:0,z:-3_000_000}},
    {id:'command:drive',tick:1,type:'apply-angular-impulse',bodyId:'rotor',angularImpulse:{x:0,y:0,z:3_000_000}},
  ]);
  assert.equal(verifyEntityCommandBatch(lowering.kernel_command_batch),true);
  assert.equal(verifyRclRsrSpatialLowering(JSON.parse(JSON.stringify(lowering))),true);
  const initial=session.spatialSnapshot();
  session.propose(createRclSpatialEngineProposalInput({authorityPlan:plan,snapshot:initial}));
  const candidate=session.simulate();
  const replay=session.createReplayBundle({commands:lowering.commands,ticks:3,checkpointEvery:1});
  assert.equal(session.spatialSnapshot().stateRoot,initial.stateRoot);
  assert.equal(verifySpatialReplayBundle(replay).deterministic,true);
  assert.equal(replay.final_snapshot.stateRoot,candidate.spatial.rsrAfterStateRoot);
  const rotor=replay.checkpoints.map(checkpoint=>checkpoint.snapshot.bodies[0]);
  assert.deepEqual(rotor.map(body=>body.angularVelocityDeg.z),[34_377,34_377,0]);
  assert.deepEqual(rotor.map(body=>body.rotationDeg.z),[573,1146,1146]);
  assert.ok(rotor.every(body=>body.velocity.x===0&&body.velocity.y===0&&body.velocity.z===0));
  await assert.rejects(compileRclAuthorityPlan(source.replace('seconds : Number = 3000000','seconds : Number = 0.5')),
    /RCL_RNCS_SPATIAL_COMMAND_ANGULAR_IMPULSE_Z_INVALID:drive/);
  const downgraded=structuredClone(plan);
  downgraded.physicalCommandProfile=RCL_PHYSICAL_COMMAND_PROFILE;
  downgraded.plan.source.rcl_physical_command_profile_root=RCL_PHYSICAL_COMMAND_PROFILE.root;
  assert.throws(()=>lowerRclSpatialCommandPlan(downgraded),/RCL_SPATIAL_COMMAND_PLAN_PROFILE_COMMAND_UNSUPPORTED:apply-angular-impulse/);
});
