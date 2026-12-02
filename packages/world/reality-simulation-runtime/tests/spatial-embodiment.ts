import assert from 'node:assert/strict';
import {
  Q,
  SPATIAL_EMBODIMENT_FORMAT,
  SpatialEmbodimentWorld,
  degrees,
  materializeKernelStateBatch,
  materializeRagfEmbodimentProfile,
  replaySpatialEmbodiment,
  spatialHeightfieldRoot,
  spatialEmbodimentSnapshotToCausalDelta,
  verifySpatialBodyResidencyTransition,
  verifySpatialHeightfieldMutationEvent,
  verifySpatialEmbodimentSnapshot,
  verifyRagfEmbodimentMaterialization,
  type KernelStateBatch,
  type SpatialBodySpec,
  type SpatialCommand,
  type SpatialEmbodimentWorldConfig
} from '../packages/spatial-embodiment/src/index.js';
import { projectSpatialEmbodiment, spatialEmbodimentSnapshotToVSRScene } from '../packages/spatial-embodiment-vsr/src/index.js';
import { verifySpatialFrame } from '../packages/spatial-embodiment-vsr/src/vsr-spatial-v04.js';

let passed = 0;
function test(name: string, fn: () => void): void { try { fn(); passed++; console.log(`PASS ${name}`); } catch (error) { console.error(`FAIL ${name}`); throw error; } }
const sphere = (id: string, x: number, y: number, z: number, kind: SpatialBodySpec['kind'] = 'dynamic', radius = 500): SpatialBodySpec => ({ id, kind, position: { x, y, z }, fixtures: [{ id: `${id}:shape`, shape: { type: 'sphere', radius }, bodyZone: `${id}:body` }] });
const box = (id: string, x: number, y: number, z: number, kind: SpatialBodySpec['kind'] = 'dynamic', hx = 500, hy = 500, hz = 500): SpatialBodySpec => ({ id, kind, position: { x, y, z }, fixtures: [{ id: `${id}:shape`, shape: { type: 'box', halfExtents: { x: hx, y: hy, z: hz } }, bodyZone: `${id}:body` }] });
const capsule = (id: string, x: number, y: number, z: number, kind: SpatialBodySpec['kind'] = 'dynamic', radius = 300, halfHeight = 700): SpatialBodySpec => ({ id, kind, position: { x, y, z }, fixtures: [{ id: `${id}:shape`, shape: { type: 'capsule', radius, halfHeight }, bodyZone: `${id}:torso` }] });
const convexHull = (id: string, x: number, y: number, z: number, kind: SpatialBodySpec['kind'] = 'dynamic'): SpatialBodySpec => ({ id, kind, position: { x, y, z }, fixtures: [{ id: `${id}:hull`, shape: { type: 'convex', vertices: [{ x: -600, y: -400, z: -400 }, { x: 600, y: -400, z: -400 }, { x: 0, y: 600, z: -400 }, { x: 0, y: 0, z: 600 }], indices: [0, 1, 2, 0, 3, 1, 1, 3, 2, 2, 3, 0] }, bodyZone: `${id}:hull` }] });
const heightfield = (id = 'terrain', kind: SpatialBodySpec['kind'] = 'static', heights = new Array(9).fill(0)): SpatialBodySpec => ({ id, kind, position: { x: 0, y: 0, z: 0 }, fixedRotation: true, fixtures: [{ id: `${id}:heightfield`, shape: { type: 'heightfield', columns: 3, rows: 3, sampleSpacing: 1000, heights } }] });
function config(bodies: SpatialBodySpec[], extra: Partial<SpatialEmbodimentWorldConfig> = {}): SpatialEmbodimentWorldConfig { return { format: SPATIAL_EMBODIMENT_FORMAT, worldId: 'spatial-test', stepHz: 60, gravity: { x: 0, y: -9_810, z: 0 }, floorY: 0, velocityIterations: 6, positionIterations: 4, maxSubsteps: 16, bodies, reality: { generation: 7, realityRoot: 'rfe:test:root' }, ...extra }; }

test('RAGF embodiment profile materializes into current fixed-point RSR and replays', () => { const profile = { format: 'ragf.rsr-embodiment-profile.v0.4' as const, version: '0.4.0' as const, asset_id: 'asset:ragf-rsr', variant: 'balanced', units: { distance: 'meters' as const, mass: 'kilograms' as const, fixed_point_scale: 1000 }, body: { kind: 'character', runtime_kind: 'dynamic' as const, shape: 'capsule-3d', shape_spec: { type: 'capsule' as const, radius: .3, height: 2.55, halfHeight: .975 }, radius: .3, height: 2.55, mass: 55, position: [0, 1.275, 0] as [number, number, number], material_id: 'material:ragf-rsr' }, movement: { max_speed: 6, acceleration: 24, jump_speed: 7.5, ground_probe: .08, step_height: .45 }, collision: { source_root: 'c'.repeat(64), layer: 'character', mask: ['world'] }, runtime: { body_id: 'body:ragf-rsr', character_id: 'character:ragf-rsr', tags: ['ragf'] }, compatibility: { target_format: 'rsr.spatial-embodiment-world.v0.6' as const, minimum_runtime: '0.9.0-alpha.1' }, profile_root: 'b'.repeat(64) }, materialization = materializeRagfEmbodimentProfile(profile, { worldId: 'world:ragf-rsr', generation: 4 }); assert.equal(materialization.config.format, SPATIAL_EMBODIMENT_FORMAT); assert.equal(materialization.config.bodies[0]!.kind, 'dynamic'); assert.equal(materialization.config.bodies[0]!.fixtures[0]!.shape.type, 'capsule'); assert.equal(materialization.config.bodies[0]!.fixtures[0]!.shape.type === 'capsule' ? materialization.config.bodies[0]!.fixtures[0]!.shape.radius : 0, 300); assert.equal(materialization.config.characters?.[0]?.bodyId, 'body:ragf-rsr'); assert.equal(verifyRagfEmbodimentMaterialization(materialization), true); const snapshot = new SpatialEmbodimentWorld(materialization.config).run(30, [{ id: 'move', tick: 1, type: 'move-character', characterId: 'character:ragf-rsr', direction: { x: Q, y: 0, z: 0 } }]); assert.equal(snapshot.bodies[0]!.grounded, true); assert.ok(snapshot.bodies[0]!.position.x > 0); });

// 1
test('sphere settles on floor and becomes grounded', () => { const s = new SpatialEmbodimentWorld(config([sphere('a', 0, 2500, 0)])).run(120); const a = s.bodies[0]!; assert.equal(a.grounded, true); assert.ok(a.position.y >= 490 && a.position.y <= 520); });
// 2
test('box floor contact preserves half extent', () => { const s = new SpatialEmbodimentWorld(config([box('a', 0, 1500, 0)])).run(100); assert.ok(s.bodies[0]!.position.y >= 490); });
// 3
test('sphere-sphere collision separates bodies', () => { const a = sphere('a', -900, 1000, 0); a.velocity = { x: 2500, y: 0, z: 0 }; const b = sphere('b', 900, 1000, 0); b.velocity = { x: -2500, y: 0, z: 0 }; const s = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 } })).run(20); assert.ok(s.bodies[0]!.position.x < s.bodies[1]!.position.x); });
// 4
test('sphere collides with static box', () => { const a = sphere('a', -1600, 1000, 0); a.velocity = { x: 5000, y: 0, z: 0 }; const w = new SpatialEmbodimentWorld(config([a, box('wall', 0, 1000, 0, 'static', 300, 1000, 1000)], { gravity: { x: 0, y: 0, z: 0 } })); let touched = false; for (let i = 0; i < 30; i++) touched ||= w.step().events.some(e => e.kind === 'contact' && e.phase === 'begin'); assert.equal(touched, true); });
// 5
test('capsule-capsule contact is detected', () => { const a = capsule('a', -250, 1200, 0); const b = capsule('b', 250, 1200, 0); const s = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 } })).step().snapshot; assert.ok(s.contacts.length >= 1); });
// 6
test('box-box overlap resolves on minimum axis', () => { const s = new SpatialEmbodimentWorld(config([box('a', 0, 1000, 0), box('b', 700, 1000, 0)], { gravity: { x: 0, y: 0, z: 0 } })).step().snapshot; assert.ok(s.contacts.length >= 1); });
// 7
test('sensor emits contact without stopping body', () => { const a = sphere('a', -1200, 1000, 0); a.velocity = { x: 5000, y: 0, z: 0 }; const sensor = box('sensor', 0, 1000, 0, 'static', 300, 1000, 1000); sensor.fixtures[0]!.sensor = true; const w = new SpatialEmbodimentWorld(config([a, sensor], { gravity: { x: 0, y: 0, z: 0 } })); let sensed = false; for (let i = 0; i < 30; i++) { const step = w.step(); if (step.events.some(e => e.kind === 'contact' && e.sensor)) sensed = true; } const s = w.snapshot(); assert.ok(sensed); assert.ok(s.bodies.find(x => x.id === 'a')!.position.x > 0); });
// 8
test('collision masks reject pairs', () => { const a = sphere('a', 0, 1000, 0); const b = sphere('b', 100, 1000, 0); a.fixtures[0]!.categoryBits = 1; a.fixtures[0]!.maskBits = 1; b.fixtures[0]!.categoryBits = 2; b.fixtures[0]!.maskBits = 2; assert.equal(new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 } })).step().snapshot.contacts.length, 0); });
// 9
test('impulse changes 3D velocity', () => { const w = new SpatialEmbodimentWorld(config([sphere('a', 0, 1000, 0)], { gravity: { x: 0, y: 0, z: 0 } })); w.step([{ id: 'kick', tick: 1, type: 'apply-impulse', bodyId: 'a', impulse: { x: 1000, y: 2000, z: 3000 } }]); const v = w.snapshot().bodies[0]!.velocity; assert.ok(v.x > 0 && v.y > 0 && v.z > 0); });
// 10
test('off-center impulse creates angular velocity', () => { const w = new SpatialEmbodimentWorld(config([box('a', 0, 1000, 0)], { gravity: { x: 0, y: 0, z: 0 } })); w.step([{ id: 'spin', tick: 1, type: 'apply-impulse', bodyId: 'a', impulse: { x: 0, y: 0, z: 5000 }, worldPoint: { x: 500, y: 1000, z: 0 } }]); assert.notEqual(w.snapshot().bodies[0]!.angularVelocityDeg.y, 0); });
test('off-center impulse applies authored local inertia in world coordinates', () => {
  const inertiaQ = {x:13*Q, y:10*Q, z:5*Q};
  const bodies = ['aligned','turned','fixed','legacy'].map((id, index):SpatialBodySpec => ({
    ...box(id, index*10000, 10000, 0, 'dynamic', 1000, 2000, 3000),
    massQ:3*Q, fixedRotation:id==='fixed', rotationDeg:{x:0,y:id==='turned'?degrees(90):0,z:0},
    ...(id==='legacy'?{}:{inertiaQ}), linearDampingQ:0, angularDampingQ:0, allowSleep:false,
  }));
  const cfg = config(bodies, {gravity:{x:0,y:0,z:0}, floorY:-100000});
  const world = new SpatialEmbodimentWorld(cfg);
  const commands = bodies.map(({id, position}):SpatialCommand => ({
    id:`impulse:${id}`, type:'apply-impulse', bodyId:id, tick:1,
    impulse:{x:0,y:3000,z:0}, worldPoint:{...position,x:position.x+1000},
  }));
  const first = world.step(commands).snapshot;
  const byId = new Map(first.bodies.map(body => [body.id,body]));
  for (const body of first.bodies) assert.deepEqual(body.velocity,{x:0,y:1000,z:0});
  assert.deepEqual(byId.get('aligned')!.angularVelocityDeg, {x:0,y:0,z:degrees(3/5*180/Math.PI)});
  assert.deepEqual(byId.get('turned')!.angularVelocityDeg, {x:0,y:0,z:degrees(3/13*180/Math.PI)});
  assert.deepEqual(byId.get('fixed')!.angularVelocityDeg, {x:0,y:0,z:0});
  assert.deepEqual(byId.get('legacy')!.angularVelocityDeg, {x:0,y:0,z:300});
  const restored = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(first)));
  assert.equal(restored.snapshot().stateRoot, first.stateRoot);
  byId.get('aligned')!.inertiaQ!.x = 1;
  assert.equal(world.snapshot().bodies.find(body=>body.id==='aligned')!.inertiaQ!.x, 13*Q);
  const again = {...commands[0]!,id:'impulse:repeat',tick:3};
  assert.equal(restored.run(2,[again]).stateRoot, world.run(2,[again]).stateRoot);
  const invalid = {...bodies[0]!,inertiaQ:{x:0,y:10*Q,z:5*Q}};
  assert.throws(() => new SpatialEmbodimentWorld(config([invalid])), /inertiaQ must contain positive safe integers/);
});
test('angular impulses use authored world inertia without changing linear velocity', () => {
  const body = {...box('rotor',0,10000,0), inertiaQ:{x:13*Q,y:10*Q,z:5*Q},
    massQ:3*Q,linearDampingQ:0,angularDampingQ:0,allowSleep:false};
  const cfg = config([body], {gravity:{x:0,y:0,z:0},floorY:-100000});
  const angularImpulse = {x:0,y:0,z:3_000_000};
  const drive:SpatialCommand = {id:'04-direct',tick:1,type:'apply-angular-impulse',bodyId:'rotor',angularImpulse};
  const aligned = new SpatialEmbodimentWorld(cfg).step([drive]).snapshot;
  assert.deepEqual(aligned.bodies[0]!.velocity,{x:0,y:0,z:0});
  assert.deepEqual(aligned.bodies[0]!.angularVelocityDeg,{x:0,y:0,z:degrees(3/5*180/Math.PI)});
  const prepared = new SpatialEmbodimentWorld(cfg);
  const ordered:SpatialCommand[] = [
    {...drive,angularImpulse:{x:0,y:0,z:-3_000_000}},
    {id:'02-spin',tick:1,type:'set-angular-velocity',bodyId:'rotor',angularVelocityDeg:{x:0,y:0,z:1000}},
    {id:'01-pose',tick:1,type:'teleport',bodyId:'rotor',position:{x:5000,y:10000,z:0},rotationDeg:{x:0,y:90_000,z:0}},
    {id:'03-offset',tick:1,type:'apply-impulse',bodyId:'rotor',worldPoint:{x:6000,y:10000,z:0},impulse:{x:0,y:3000,z:0}},
  ];
  const changed = prepared.step(ordered).snapshot;
  assert.deepEqual(changed.bodies[0]!.angularVelocityDeg,{x:0,y:0,z:1000});
  assert.deepEqual(changed.bodies[0]!.velocity,{x:0,y:1000,z:0});
  const restored=SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(changed)));
  const next={...drive,tick:2};
  assert.deepEqual(restored.step([next]).snapshot,prepared.step([next]).snapshot);
});

test('invalid or overflowing angular impulses reject a whole prepared tick', () => {
  const common = {...box('rotor',0,10000,0),linearDampingQ:0,angularDampingQ:0};
  const inertiaQ={x:Q,y:Q,z:Q};
  const drive:SpatialCommand={id:'spin',tick:1,type:'apply-angular-impulse',bodyId:'rotor',angularImpulse:{x:0,y:0,z:1_000_000}};
  const cases:Array<{body:SpatialBodySpec;command:SpatialCommand;error:RegExp}> = [
    {body:common,command:drive,error:/requires inertiaQ/},
    {body:{...common,inertiaQ,fixedRotation:true},command:drive,error:/cannot receive an angular impulse/},
    {body:{...common,inertiaQ,kind:'static'},command:drive,error:/cannot receive an angular impulse/},
    {body:{...common,inertiaQ,kind:'kinematic'},command:drive,error:/cannot receive an angular impulse/},
    {body:{...common,inertiaQ},command:{...drive,angularImpulse:{x:0,y:0,z:0.5}},error:/must use safe integers/},
    {body:{...common,inertiaQ:{x:1,y:1,z:1}},command:{...drive,angularImpulse:{x:0,y:0,z:Number.MAX_SAFE_INTEGER}},error:/exceeds the safe integer range/},
  ];
  for(const {body,command,error} of cases){
    const world=new SpatialEmbodimentWorld(config([body]));
    const initial=world.snapshot();
    const teleport:SpatialCommand={id:'a-first',tick:1,type:'teleport',bodyId:'rotor',position:{x:1000,y:10000,z:0}};
    assert.throws(()=>world.step([teleport,command]),error);
    assert.deepEqual(world.snapshot(),initial);
  }
  const world=new SpatialEmbodimentWorld(config([{...common,inertiaQ}]));
  const initial=world.snapshot();
  const nearLimit:SpatialCommand={id:'a-limit',tick:1,type:'set-angular-velocity',bodyId:'rotor',
    angularVelocityDeg:{x:0,y:0,z:Number.MAX_SAFE_INTEGER}};
  assert.throws(()=>world.step([nearLimit,drive]),/exceeds the safe integer range/);
  assert.deepEqual(world.snapshot(),initial);
});
test('authored inertia couples an eccentric contact to translational and angular motion', () => {
  const inertiaQ = {x:1_100_000,y:800_000,z:1_000_000};
  const moving = (offsetY: number, useAngular = true, fixedRotation = false): SpatialBodySpec => ({
    ...sphere('actor', 150, 2000, 0), inertiaQ, massQ: 2 * Q,
    ...(useAngular ? {angularContactResponse:true} : {}), fixedRotation,
    velocity:{x:6000,y:0,z:0}, linearDampingQ:0, angularDampingQ:0, frictionQ:0, allowSleep:false,
    fixtures:[{id:'actor:offset-sphere',localPosition:{x:0,y:offsetY,z:0},shape:{type:'sphere',radius:300}}],
  });
  const wall = {...box('wall', 1000, 2000, 0, 'static', 500, 2000, 1000),frictionQ:0};
  const run = (actor: SpatialBodySpec) => {
    const world = new SpatialEmbodimentWorld(config([actor,wall],{gravity:{x:0,y:0,z:0},floorY:-100_000}));
    return {world,snapshot:world.step().snapshot};
  };
  const offset = run(moving(500));
  const actor = offset.snapshot.bodies[0]!;
  assert.equal(offset.snapshot.contacts.length,1);
  assert.equal(offset.snapshot.contacts[0]!.normalImpulse,8000);
  assert.deepEqual(actor.velocity,{x:2000,y:0,z:0});
  assert.deepEqual(actor.angularVelocityDeg,{x:0,y:0,z:degrees(4*180/Math.PI)});

  for (const legacy of [run(moving(500,false)),run(moving(0)),run(moving(500,true,true))]) {
    assert.equal(legacy.snapshot.contacts[0]!.normalImpulse,12000);
    assert.deepEqual(legacy.snapshot.bodies[0]!.velocity,{x:0,y:0,z:0});
    assert.deepEqual(legacy.snapshot.bodies[0]!.angularVelocityDeg,{x:0,y:0,z:0});
  }
  const frictionWorld = new SpatialEmbodimentWorld(config([
    {...moving(500),velocity:{x:6000,y:1000,z:0},frictionQ:Q / 2}, {...wall,frictionQ:Q / 2},
  ],{gravity:{x:0,y:0,z:0},floorY:-100_000}));
  const friction = frictionWorld.step().snapshot;
  const contact = friction.contacts[0]!;
  const sliding = friction.bodies[0]!;
  const energy = Object.values(sliding.velocity).reduce((sum, value) => sum + (value / 1000) ** 2, 0)
    + (sliding.angularVelocityDeg.z * Math.PI / 180_000) ** 2 / 2;
  assert.ok(contact.tangentImpulse > 0 && contact.tangentImpulse <= Math.round(contact.normalImpulse / 2));
  assert.ok(energy < 37);
  const recovered=SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(offset.snapshot)));
  assert.equal(recovered.snapshot().stateRoot,offset.snapshot.stateRoot);
  assert.equal(recovered.run(5).stateRoot,offset.world.run(5).stateRoot);
  assert.throws(()=>run({...moving(500),inertiaQ:undefined}),/angularContactResponse.*inertiaQ/);
});

test('rotating kinematic surfaces transfer contact motion to opted-in rigid bodies', () => {
  const testWorld = (spin: number, angularContactResponse: boolean, fixedRotation = false) => new SpatialEmbodimentWorld(config([
    {...sphere('actor',0,2000,0),velocity:{x:6000,y:0,z:0},
      inertiaQ:{x:600_000,y:600_000,z:600_000},angularContactResponse,frictionQ:Q/2,
      linearDampingQ:0,angularDampingQ:0,allowSleep:false},
    {...sphere('rotor',1050,2000,0,'kinematic'),angularVelocityDeg:{x:0,y:0,z:spin},
      fixedRotation,frictionQ:Q/2,allowSleep:false},
  ],{gravity:{x:0,y:0,z:0},floorY:-100_000}));
  const spinning = testWorld(degrees(90), true);
  const driven = spinning.step().snapshot;
  assert.equal(driven.contacts.length, 1);
  const actor = driven.bodies.find(body=>body.id==='actor')!;
  const rotor = driven.bodies.find(body=>body.id==='rotor')!;
  assert.equal(actor.velocity.y, -542);
  assert.equal(actor.angularVelocityDeg.z, -24_585);
  assert.equal(driven.contacts[0]!.tangentImpulse, 542);
  assert.equal(rotor.angularVelocityDeg.z, degrees(90));
  assert.deepEqual(rotor.velocity,{x:0,y:0,z:0});

  const actuation: SpatialCommand = {id:'spin',tick:1,type:'set-angular-velocity',bodyId:'rotor',angularVelocityDeg:{x:0,y:0,z:degrees(90)}};
  const controlled = testWorld(0,true);
  const actuated = controlled.step([actuation]).snapshot;
  assert.deepEqual(actuated.bodies.find(body=>body.id==='actor'),actor);
  assert.deepEqual(actuated.contacts,driven.contacts);
  assert.equal(actuated.bodies.find(body=>body.id==='rotor')!.rotationDeg.z,1500);
  assert.equal(actuated.stateRoot,driven.stateRoot);
  const stopped = controlled.step([{...actuation,id:'stop',tick:2,angularVelocityDeg:{x:0,y:0,z:0}}]).snapshot;
  const stoppedRotor = stopped.bodies.find(body=>body.id==='rotor')!;
  assert.equal(stoppedRotor.rotationDeg.z,1500);
  assert.deepEqual(stoppedRotor.angularVelocityDeg,{x:0,y:0,z:0});
  const locked = testWorld(0,true,true);
  assert.throws(()=>locked.step([actuation]),/body rotor cannot be rotated/);
  assert.equal(locked.tick, 0);

  for(const comparison of [testWorld(0,true),testWorld(degrees(90),false),testWorld(degrees(90),true,true)]){
    const body = comparison.step().snapshot.bodies[0]!;
    assert.equal(body.velocity.y,0);
    assert.equal(body.angularVelocityDeg.z,0);
  }
  const resumed = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(driven)));
  assert.equal(resumed.run(5).stateRoot, spinning.run(5).stateRoot);
});

test('authored kinematic velocities advance immediately and survive snapshot restoration', () => {
  const motion = {velocity:{x:600,y:0,z:-1200},angularVelocityDeg:{x:0,y:0,z:90_000}};
  const world = new SpatialEmbodimentWorld(config([
    {...sphere('moving',0,3000,0,'kinematic'),...motion},
    {...sphere('locked',5000,3000,0,'kinematic'),angularVelocityDeg:motion.angularVelocityDeg,fixedRotation:true},
    sphere('resting',10_000,3000,0,'kinematic'),
  ],{gravity:{x:0,y:0,z:0},floorY:-100_000}));
  assert.equal(world.getBody('moving')?.awake,true);
  assert.equal(world.getBody('locked')?.awake,false);
  assert.equal(world.getBody('resting')?.awake,false);
  const frame = world.step().snapshot;
  const moving = frame.bodies.find(body=>body.id==='moving')!;
  assert.deepEqual(moving.position,{x:10,y:3000,z:-20});
  assert.deepEqual(moving.rotationDeg,{x:0,y:0,z:1500});
  assert.deepEqual(world.getBody('locked')?.rotationDeg,{x:0,y:0,z:0});
  const restored = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(frame)));
  assert.equal(restored.run(5).stateRoot,world.run(5).stateRoot);
});

// 11
test('gravity integrates on Y axis', () => { const s = new SpatialEmbodimentWorld(config([sphere('a', 0, 10_000, 0)])).run(10); assert.ok(s.bodies[0]!.velocity.y < 0); });
// 12
test('linear damping reduces free velocity', () => { const a = sphere('a', 0, 10_000, 0); a.velocity = { x: 10_000, y: 0, z: 0 }; a.linearDampingQ = 600_000; const s = new SpatialEmbodimentWorld(config([a], { gravity: { x: 0, y: 0, z: 0 } })).run(60); assert.ok(s.bodies[0]!.velocity.x < 10_000); });
// 13
test('character controller accelerates planar body', () => { const body = capsule('avatar', 0, 1000, 0); const cfg = config([body], { gravity: { x: 0, y: 0, z: 0 }, characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 5000 }] }); const commands: SpatialCommand[] = [{ id: 'move', tick: 1, type: 'move-character', characterId: 'player', direction: { x: Q, y: 0, z: 0 } }]; const s = new SpatialEmbodimentWorld(cfg).run(30, commands); assert.ok(s.bodies[0]!.velocity.x > 1000); });
// 14
test('grounded character can jump', () => { const body = capsule('avatar', 0, 1000, 0); const cfg = config([body], { characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 6000 }] }); const w = new SpatialEmbodimentWorld(cfg); w.run(10); const tick = w.tick + 1; const s = w.step([{ id: 'jump', tick, type: 'jump-character', characterId: 'player' }]).snapshot; assert.ok(s.bodies[0]!.velocity.y > 0); });
// 15
test('air control is lower than grounded control', () => { const groundBody = capsule('ground', 0, 1000, 0); const airBody = capsule('air', 0, 5000, 0); const cfg = config([groundBody, airBody], { characters: [{ id: 'g', bodyId: 'ground', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 5000, airControlQ: 100_000 }, { id: 'a', bodyId: 'air', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 5000, airControlQ: 100_000 }] }); const w = new SpatialEmbodimentWorld(cfg); w.run(5); const t = w.tick + 1; const s = w.step([{ id: 'mg', tick: t, type: 'move-character', characterId: 'g', direction: { x: Q, y: 0, z: 0 } }, { id: 'ma', tick: t, type: 'move-character', characterId: 'a', direction: { x: Q, y: 0, z: 0 } }]).snapshot; assert.ok(s.bodies.find(x => x.id === 'ground')!.velocity.x > s.bodies.find(x => x.id === 'air')!.velocity.x); });
// 16
test('walking emits alternating footstep events', () => { const body = capsule('avatar', 0, 1000, 0); const cfg = config([body], { characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 6000, acceleration: 30_000, jumpSpeed: 5000, footstepDistance: 80 }] }); const commands: SpatialCommand[] = [{ id: 'move', tick: 2, type: 'move-character', characterId: 'player', direction: { x: Q, y: 0, z: 0 } }]; const w = new SpatialEmbodimentWorld(cfg); w.run(2, commands); const feet = new Set<string>(); for (let i = 0; i < 30; i++) for (const e of w.step(commands).events) if (e.kind === 'footstep') feet.add(e.foot); assert.ok(feet.has('left') && feet.has('right')); });
// 17
test('impact generates spatial audio event', () => { const s = new SpatialEmbodimentWorld(config([{ ...sphere('a', 0, 520, 0), velocity: { x: 0, y: -5000, z: 0 } }])).step().snapshot; assert.ok(s.events.some(e => e.kind === 'spatial-audio')); });
// 18
test('impact generates body-zone haptic event', () => { const body = sphere('a', 0, 520, 0); body.fixtures[0]!.bodyZone = 'hand.right'; body.velocity = { x: 0, y: -5000, z: 0 }; const s = new SpatialEmbodimentWorld(config([body])).step().snapshot; const event = s.events.find(e => e.kind === 'haptic'); assert.equal(event?.kind === 'haptic' ? event.zone : '', 'hand.right'); });
// 19
test('contact lifecycle begins then persists', () => { const w = new SpatialEmbodimentWorld(config([sphere('a', 0, 500, 0)], { gravity: { x: 0, y: 0, z: 0 } })); const phases = new Set<string>(); for (let i = 0; i < 3; i++) for (const e of w.step().events) if (e.kind === 'contact') phases.add(e.phase); assert.ok(phases.has('begin') && phases.has('persist')); });
// 20
test('distance joint approximately preserves length', () => { const cfg = config([sphere('a', 0, 2000, 0, 'static'), sphere('b', 2000, 2000, 0)], { gravity: { x: 0, y: 0, z: 0 }, joints: [{ id: 'rope', type: 'distance', bodyA: 'a', bodyB: 'b', restLength: 2000, stiffnessQ: 900_000 }] }); const w = new SpatialEmbodimentWorld(cfg); w.run(30, [{ id: 'kick', tick: 1, type: 'apply-impulse', bodyId: 'b', impulse: { x: 0, y: 0, z: 5000 } }]); const s = w.snapshot(); const a = s.bodies.find(x => x.id === 'a')!, b = s.bodies.find(x => x.id === 'b')!; assert.ok(Math.abs(Math.hypot(a.position.x - b.position.x, a.position.y - b.position.y, a.position.z - b.position.z) - 2000) < 400); });
// 21
test('ball joint pulls anchors together', () => { const cfg = config([sphere('a', 0, 2000, 0, 'static'), sphere('b', 2500, 2000, 0)], { gravity: { x: 0, y: 0, z: 0 }, joints: [{ id: 'shoulder', type: 'ball', bodyA: 'a', bodyB: 'b', localAnchorA: { x: 500, y: 0, z: 0 }, localAnchorB: { x: -500, y: 0, z: 0 }, stiffnessQ: 900_000 }] }); const s = new SpatialEmbodimentWorld(cfg).step().snapshot; assert.ok(s.joints[0]!.lastForce > 0); assert.ok(s.bodies.find(x => x.id === 'b')!.position.x < 2500); });
// 22
test('hinge motor changes angular velocity', () => { const cfg = config([box('base', 0, 2000, 0, 'static'), box('arm', 1000, 2000, 0)], { gravity: { x: 0, y: 0, z: 0 }, joints: [{ id: 'elbow', type: 'hinge', bodyA: 'base', bodyB: 'arm', axis: { x: 0, y: Q, z: 0 }, motorSpeedDeg: degrees(90), maxMotorTorque: degrees(5) }] }); const s = new SpatialEmbodimentWorld(cfg).run(5); assert.notEqual(s.bodies.find(x => x.id === 'arm')!.angularVelocityDeg.y, 0); });
test('non-finite command values leave the live world and the rest of the tick untouched', () => {
  const world = new SpatialEmbodimentWorld(config([capsule('actor', 0, 1200, 0), sphere('anchor', 0, 1200, 0, 'static')], {
    characters: [{id:'character',bodyId:'actor',walkSpeed:3000,acceleration:12_000,jumpSpeed:5000}],
    joints: [{id:'hinge',type:'hinge',bodyA:'anchor',bodyB:'actor'}],
    listeners: [{id:'listener',position:{x:0,y:1500,z:0}}],
  }));
  const initial = world.snapshot();
  const valid: SpatialCommand = {id:'a:valid',tick:1,type:'set-velocity',bodyId:'actor',velocity:{x:375.5,y:0,z:0}};
  const base = {id:'z:invalid',tick:1};
  const cases: Array<[SpatialCommand, RegExp]> = [
    [{...base,type:'set-velocity',bodyId:'actor',velocity:{x:NaN,y:0,z:0}}, /set-velocity\.velocity\.x/],
    [{...base,type:'set-angular-velocity',bodyId:'actor',angularVelocityDeg:{x:0,y:Infinity,z:0}}, /set-angular-velocity\.angularVelocityDeg/],
    [{...base,type:'set-angular-velocity',bodyId:'actor',angularVelocityDeg:{x:0,y:0,z:0.5}}, /set-angular-velocity\.angularVelocityDeg/],
    [{...base,type:'set-angular-velocity',bodyId:'anchor',angularVelocityDeg:{x:0,y:0,z:1000}}, /body anchor cannot be rotated/],
    [{...base,type:'teleport',bodyId:'actor',position:{x:0,y:Infinity,z:0}}, /teleport\.position\.y/],
    [{...base,type:'teleport',bodyId:'actor',position:{x:0,y:1000,z:0},rotationDeg:{x:0,y:0,z:NaN}}, /teleport\.rotationDeg\.z/],
    [{...base,type:'apply-impulse',bodyId:'actor',impulse:{x:0,y:NaN,z:0}}, /apply-impulse\.impulse\.y/],
    [{...base,type:'set-listener',listenerId:'listener',position:{x:Infinity,y:0,z:0}}, /set-listener\.position\.x/],
    [{...base,type:'set-listener',listenerId:'listener',position:{x:0,y:1500,z:0},forward:{x:NaN,y:0,z:0}}, /set-listener\.forward\.x/],
    [{...base,type:'move-character',characterId:'character',direction:{x:Q,y:0,z:Infinity}}, /move-character\.direction\.z/],
    [{...base,type:'move-character',characterId:'character',direction:{x:Q,y:0,z:0},speedQ:NaN}, /move-character\.speedQ/],
    [{...base,type:'set-joint-motor',jointId:'hinge',motorSpeedDeg:Infinity}, /set-joint-motor\.motorSpeedDeg/],
    [{...base,type:'set-joint-motor',jointId:'hinge',motorSpeedDeg:0,maxMotorTorque:NaN}, /set-joint-motor\.maxMotorTorque/],
  ];
  for (const [invalid, message] of cases) {
    assert.throws(() => world.step([valid, invalid]), message);
    assert.deepEqual(world.snapshot(), initial);
  }
  assert.equal(world.step([valid]).snapshot.tick, 1);
});

test('hinge stops outward velocity at authored relative angles and permits reversal', () => {
  const base = {...sphere('base', 0, 2000, 0, 'static'), rotationDeg: {x: 0, y: degrees(30), z: 0}};
  const arm = {...sphere('arm', 0, 2000, 0), rotationDeg: {x: 0, y: degrees(34), z: 0},
    angularVelocityDeg: {x: 0, y: degrees(90), z: 0}, angularDampingQ: 0};
  arm.fixtures[0]!.maskBits = 0;
  const world = new SpatialEmbodimentWorld(config([base, arm], {gravity: {x: 0, y: 0, z: 0}, joints: [
    {id: 'hinge', type: 'hinge', bodyA: 'base', bodyB: 'arm', lowerAngleDeg: degrees(-10), upperAngleDeg: degrees(5),
      motorSpeedDeg: degrees(90), maxMotorTorque: degrees(360)},
  ]}));
  world.step();
  assert.equal(world.getBody('arm')?.rotationDeg.y, degrees(35));
  assert.equal(world.getBody('arm')?.angularVelocityDeg.y, 0);
  assert.equal(world.snapshot().joints[0]?.hingeAngleDeg, degrees(5));
  world.run(30, [{id: 'reverse', tick: 2, type: 'set-joint-motor', jointId: 'hinge', motorSpeedDeg: degrees(-90)}]);
  assert.equal(world.getBody('arm')?.rotationDeg.y, degrees(20));
  assert.equal(world.getBody('arm')?.angularVelocityDeg.y, 0);
});

test('a one-sided hinge preserves its continuous angle when restored mid-rotation', () => {
  const base = sphere('base', 0, 2000, 0, 'static');
  const arm = {...sphere('arm', 0, 2000, 0), angularVelocityDeg: {x: 0, y: degrees(-360), z: 0}, angularDampingQ: 0};
  arm.fixtures[0]!.maskBits = 0;
  const world = new SpatialEmbodimentWorld(config([base, arm], {gravity: {x: 0, y: 0, z: 0}, joints: [
    {id: 'hinge', type: 'hinge', bodyA: 'base', bodyB: 'arm', upperAngleDeg: 0},
  ]}));
  const checkpoint = JSON.parse(JSON.stringify(world.run(40)));
  assert.equal(verifySpatialEmbodimentSnapshot(checkpoint), true);
  assert.equal(checkpoint.joints[0]?.hingeAngleDeg, degrees(-240));
  const expected = world.run(40);
  const replay = SpatialEmbodimentWorld.fromSnapshot(checkpoint).run(40);
  assert.equal(replay.stateRoot, expected.stateRoot);
  assert.equal(replay.joints[0]?.hingeAngleDeg, degrees(-480));
  assert.equal(replay.bodies.find(body => body.id === 'arm')?.rotationDeg.y, degrees(-480));
});

test('an oblique hinge corrects the physical orientation about its authored axis', () => {
  const arm = {...sphere('arm', 0, 2000, 0, 'dynamic', 3), rotationDeg: {x: 0, y: 0, z: degrees(90)}};
  Object.assign(arm.fixtures[0]!, {localPosition: {x: 1000, y: 0, z: 0}, maskBits: 0});
  const upper = degrees(25), diagonal = Math.round(Q * Math.SQRT1_2);
  const world = new SpatialEmbodimentWorld(config([sphere('base', 0, 2000, 0, 'static'), arm], {gravity: {x: 0, y: 0, z: 0}, joints: [
    {id: 'hinge', type: 'hinge', bodyA: 'base', bodyB: 'arm', axis: {x: 0, y: diagonal, z: diagonal}, upperAngleDeg: upper},
  ]}));
  const snapshot = world.step().snapshot;
  assert.equal(snapshot.joints[0]?.hingeAngleDeg, upper);
  const initialTwist = 2 * Math.atan(Math.SQRT1_2);
  const correction = Math.PI * 25 / 180 - initialTwist;
  const expectedCenter = {
    x: Math.round(-1000 * Math.SQRT1_2 * Math.sin(correction)),
    y: 2000 + Math.round(500 * (1 + Math.cos(correction))),
    z: Math.round(500 * (1 - Math.cos(correction))),
  };
  assert.ok(world.queryPoint(expectedCenter).some(hit => hit.fixtureId === 'arm:shape'));
});

test('ball and hinge endpoints follow the bodies’ authored local frames', () => {
  const base = {...sphere('base', 0, 2000, 0, 'static'), rotationDeg: {x: 0, y: 0, z: degrees(90)}};
  const arm = sphere('arm', 1000, 3000, 0);
  arm.fixtures[0]!.maskBits = 0;
  for (const type of ['ball', 'hinge'] as const) {
    const cfg = config([base, arm], {gravity: {x: 0, y: 0, z: 0}, joints: [
      {id: 'joint', type, bodyA: 'base', bodyB: 'arm', localAnchorA: {x: 1000, y: 0, z: 0}, localAnchorB: {x: -1000, y: 0, z: 0}},
    ]});
    const snapshot = new SpatialEmbodimentWorld(cfg).run(3);
    assert.deepEqual(snapshot.bodies.find(body => body.id === 'arm')?.position, arm.position);
    assert.equal(snapshot.joints[0]?.lastForce, 0);
  }
});

test('a limited hinge solves anchors using the orientation from the same iteration', () => {
  const arm = {...sphere('arm', 0, 2000, 1000), rotationDeg: {x: 0, y: degrees(90), z: 0}};
  arm.fixtures[0]!.maskBits = 0;
  const world = new SpatialEmbodimentWorld(config([sphere('base', 0, 2000, 0, 'static'), arm], {
    gravity: {x: 0, y: 0, z: 0}, positionIterations: 1, joints: [
      {id: 'joint', type: 'hinge', bodyA: 'base', bodyB: 'arm', localAnchorB: {x: 1000, y: 0, z: 0}, upperAngleDeg: degrees(30)},
    ],
  }));
  world.step();
  const body = world.getBody('arm')!;
  assert.equal(body.rotationDeg.y, degrees(30));
  assert.ok(Math.hypot(body.position.x + 866, body.position.z - 500) <= 150);
});

// 23
test('joint breaks above force limit', () => { const cfg = config([sphere('a', 0, 1000, 0, 'static'), sphere('b', 4000, 1000, 0)], { gravity: { x: 0, y: 0, z: 0 }, joints: [{ id: 'weak', type: 'distance', bodyA: 'a', bodyB: 'b', restLength: 1000, stiffnessQ: Q, breakForce: 10 }] }); const s = new SpatialEmbodimentWorld(cfg).step().snapshot; assert.equal(s.joints[0]!.broken, true); assert.ok(s.events.some(e => e.kind === 'joint')); });
// 24
test('point query finds fixture in 3D', () => { const w = new SpatialEmbodimentWorld(config([box('a', 1000, 1000, 1000, 'static')])); assert.equal(w.queryPoint({ x: 1000, y: 1000, z: 1000 })[0]!.bodyId, 'a'); });
// 25
test('AABB query excludes distant bodies', () => { const w = new SpatialEmbodimentWorld(config([sphere('a', 0, 1000, 0, 'static'), sphere('b', 10_000, 1000, 0, 'static')])); assert.deepEqual(w.queryAabb({ min: { x: -1000, y: 0, z: -1000 }, max: { x: 1000, y: 2000, z: 1000 } }).map(x => x.bodyId), ['a']); });
// 26
test('ray cast sorts nearest 3D hit first', () => { const w = new SpatialEmbodimentWorld(config([box('a', 2000, 1000, 0, 'static'), box('b', 5000, 1000, 0, 'static')])); const hits = w.rayCast({ x: 0, y: 1000, z: 0 }, { x: Q, y: 0, z: 0 }); assert.equal(hits[0]!.bodyId, 'a'); });
test('heightfield ray cast intersects the authored triangle surface instead of its AABB top', () => { const terrain = heightfield('query-terrain', 'static', [0, 1000, 0, 0, 1000, 0, 0, 1000, 0]); const world = new SpatialEmbodimentWorld(config([terrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); const hit = world.rayCast({ x: 500, y: 2500, z: 500 }, { x: 0, y: -Q, z: 0 })[0]; assert.ok(hit); assert.equal(hit?.distance, 2000); assert.equal(hit?.point.y, 500); assert.ok((hit?.normal?.y ?? 0) > 600_000); assert.ok((hit?.normal?.x ?? 0) < -600_000); const diagonal = world.rayCast({ x: -1000, y: 2000, z: 500 }, { x: Q, y: -Q, z: 0 })[0]; assert.ok(diagonal); assert.equal(diagonal?.distance, 2121); assert.deepEqual(diagonal?.point, { x: 500, y: 500, z: 500 }); assert.equal(world.rayCast({ x: -100, y: 2500, z: 500 }, { x: 0, y: -Q, z: 0 }).length, 0); const flatWorld = new SpatialEmbodimentWorld(config([heightfield('cast-terrain', 'static', new Array(9).fill(0))], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); const sphereHit = flatWorld.shapeCast({ type: 'sphere', radius: 500 }, { x: 500, y: 2500, z: 500 }, { x: 0, y: -Q, z: 0 })[0]; assert.ok(sphereHit); assert.equal(sphereHit?.distance, 2000); assert.equal(sphereHit?.method, 'bounded-heightfield-sphere-sweep'); const capsuleHit = flatWorld.shapeCast({ type: 'capsule', radius: 300, halfHeight: 700 }, { x: 500, y: 3000, z: 500 }, { x: 0, y: -Q, z: 0 })[0]; assert.ok(capsuleHit); assert.equal(capsuleHit?.distance, 2000); assert.equal(capsuleHit?.method, 'bounded-heightfield-capsule-sweep'); assert.throws(() => flatWorld.shapeCast({ type: 'box', halfExtents: { x: 500, y: 500, z: 500 } }, { x: 500, y: 2500, z: 500 }, { x: 0, y: -Q, z: 0 }), /SPATIAL_SHAPE_CAST_UNSUPPORTED/); });
test('heightfield sphere sweep resolves the authored triangle boundary instead of footprint overreach', () => { const world = new SpatialEmbodimentWorld(config([heightfield('edge-sweep', 'static', new Array(9).fill(0))], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); const hit = world.shapeCast({ type: 'sphere', radius: 500 }, { x: -250, y: 2500, z: 500 }, { x: 0, y: -Q, z: 0 })[0]; assert.ok(hit); assert.equal(hit?.distance, 2067); assert.equal(hit?.point.x, 0); assert.ok((hit?.normal.y ?? 0) > 800_000); assert.ok((hit?.normal.x ?? 0) < -400_000); });
test('heightfield capsule sweep resolves an interior edge feature and rejects over-budget windows', () => { const world = new SpatialEmbodimentWorld(config([heightfield('capsule-edge', 'static', new Array(9).fill(0))], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); const hit = world.shapeCast({ type: 'capsule', radius: 300, halfHeight: 700 }, { x: -1500, y: 500, z: 500 }, { x: Q, y: 0, z: 0 })[0]; assert.ok(hit); assert.equal(hit?.distance, 1200); assert.deepEqual(hit?.point, { x: 0, y: 0, z: 500 }); assert.equal(hit?.normal.x, -Q); assert.equal(hit?.method, 'bounded-heightfield-capsule-sweep'); const wideTerrain: SpatialBodySpec = { id: 'wide-capsule-terrain', kind: 'static', position: { x: 0, y: 0, z: 0 }, fixedRotation: true, fixtures: [{ id: 'wide-capsule-terrain:heightfield', shape: { type: 'heightfield', columns: 70, rows: 70, sampleSpacing: 1000, heights: new Array(70 * 70).fill(0) } }] }; const budgetWorld = new SpatialEmbodimentWorld(config([wideTerrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); assert.throws(() => budgetWorld.shapeCast({ type: 'capsule', radius: 300, halfHeight: 700 }, { x: 1000, y: 1000, z: 1000 }, { x: Q, y: 0, z: Q }, 200_000), /SPATIAL_HEIGHTFIELD_CAPSULE_SWEEP_BUDGET_EXCEEDED/); });
// 27
test('deterministic replay preserves state root', () => { const cfg = config([{ ...sphere('a', 0, 5000, 0), velocity: { x: 1000, y: 0, z: 500 } }]); const commands: SpatialCommand[] = [{ id: 'kick', tick: 7, type: 'apply-impulse', bodyId: 'a', impulse: { x: 100, y: 200, z: 300 } }]; assert.equal(replaySpatialEmbodiment(cfg, 80, commands).stateRoot, replaySpatialEmbodiment(cfg, 80, commands).stateRoot); });
// 28
test('snapshot recovery converges', () => { const cfg = config([{ ...box('a', 0, 4000, 0), velocity: { x: 500, y: 0, z: 700 }, angularVelocityDeg: { x: degrees(10), y: degrees(20), z: degrees(5) } }]); const w = new SpatialEmbodimentWorld(cfg); w.run(30); const checkpoint = w.snapshot(); w.run(30); const final = w.snapshot(); const restored = SpatialEmbodimentWorld.fromSnapshot(checkpoint); restored.run(30); assert.equal(restored.snapshot().stateRoot, final.stateRoot); });
// 29
test('bullet body requests microsteps', () => { const bullet = sphere('bullet', 0, 1000, 0, 'dynamic', 100); bullet.velocity = { x: 300_000, y: 0, z: 0 }; bullet.bullet = true; const s = new SpatialEmbodimentWorld(config([bullet, box('wall', 3000, 1000, 0, 'static', 50, 1000, 1000)], { gravity: { x: 0, y: 0, z: 0 }, maxSubsteps: 32 })).step().snapshot; assert.ok(s.diagnostics.microsteps > 1); assert.equal(s.diagnostics.ccdBodies, 1); });
// 30
test('stable grounded body can sleep', () => { const a = sphere('a', 0, 500, 0); a.sleepTicks = 3; a.sleepSpeedThreshold = 20; const s = new SpatialEmbodimentWorld(config([a], { gravity: { x: 0, y: 0, z: 0 } })).run(5); assert.equal(s.bodies[0]!.awake, false); });
// 31
test('RFE causal delta contains position and grounded facts', () => { const s = new SpatialEmbodimentWorld(config([sphere('a', 0, 500, 0)])).step().snapshot; const delta = spatialEmbodimentSnapshotToCausalDelta(s, 'rfe:base'); assert.equal(delta.format, 'rfe.spatial-embodiment-causal-delta.v0.6'); assert.ok(delta.facts.some(f => f.predicate === 'spatial.position')); assert.ok(delta.deltaRoot.length > 8); });
// 32
test('snapshot keeps RFE generation binding distinct from simulation tick', () => { const s = new SpatialEmbodimentWorld(config([sphere('a', 0, 500, 0)])).run(3); assert.equal(s.reality.generation, 7); assert.equal(s.tick, 3); });
// 33
test('VSR scene contains body hierarchy and 3D reality binding', () => { const s = new SpatialEmbodimentWorld(config([capsule('avatar', 0, 1000, 0)])).step().snapshot; const scene = spatialEmbodimentSnapshotToVSRScene(s); assert.ok(scene.nodes.some(n => n.id === 'body:avatar')); assert.equal(scene.reality?.worldId, s.worldId); assert.equal(scene.reality?.generation, 7); });
// 34
test('VSR projection compiles verified frame and deterministic pixels', () => { const s = new SpatialEmbodimentWorld(config([capsule('avatar', 0, 1000, 0), box('crate', 1800, 500, 0)])).run(2); const a = projectSpatialEmbodiment(s, { width: 240, height: 135, qualityTier: 'economy' }); const b = projectSpatialEmbodiment(s, { width: 240, height: 135, qualityTier: 'economy' }); assert.equal(a.frameVerified, true); assert.equal(a.pixelRoot, b.pixelRoot); assert.ok(a.png.byteLength > 100); });
// 34a
test('RSR projection uses the central VSR instance frame contract', () => { const s = new SpatialEmbodimentWorld(config([capsule('avatar', 0, 1000, 0), box('crate', 1800, 500, 0)])).run(2); const projected = projectSpatialEmbodiment(s, { width: 160, height: 90, qualityTier: 'economy' }); assert.ok((projected.framePlan.stats.visibleInstances ?? 0) >= projected.framePlan.drawPackets.length); assert.ok((projected.framePlan.stats.instancedDraws ?? 0) > 0); assert.ok(projected.framePlan.resources.some(resource => resource.kind === 'instance-buffer')); assert.ok(projected.framePlan.drawPackets.every(packet => Array.isArray(packet.instances))); });
// 35
test('tampered VSR draw packet is rejected', () => { const s = new SpatialEmbodimentWorld(config([sphere('a', 0, 500, 0)])).step().snapshot; const projected = projectSpatialEmbodiment(s, { width: 160, height: 90, qualityTier: 'economy' }); projected.framePlan.drawPackets[0]!.distanceToCamera += 1; assert.equal(verifySpatialFrame(projected.framePlan).ok, false); });
// 36
test('sensory root changes when impact events appear', () => { const quiet = new SpatialEmbodimentWorld(config([sphere('a', 0, 5000, 0)], { gravity: { x: 0, y: 0, z: 0 } })).step().snapshot; const hitBody = sphere('a', 0, 520, 0); hitBody.velocity = { x: 0, y: -5000, z: 0 }; const hit = new SpatialEmbodimentWorld(config([hitBody])).step().snapshot; assert.notEqual(quiet.sensoryRoot, hit.sensoryRoot); });

// 37
test('rotated fixture local position follows body orientation', () => { const carrier = box('carrier', 0, 1000, 0, 'static', 100, 100, 100); carrier.rotationDeg = { x: 0, y: degrees(90), z: 0 }; carrier.fixtures[0]!.localPosition = { x: 1000, y: 0, z: 0 }; const w = new SpatialEmbodimentWorld(config([carrier], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })); assert.equal(w.queryAabb({ min: { x: -200, y: 800, z: -1200 }, max: { x: 200, y: 1200, z: -800 } }).length, 1); assert.equal(w.queryAabb({ min: { x: 800, y: 800, z: -200 }, max: { x: 1200, y: 1200, z: 200 } }).length, 0); });
// 38
test('sphere contacts rotated box through deterministic convex narrow phase', () => { const wall = box('wall', 0, 1000, 0, 'static', 1000, 100, 100); wall.rotationDeg = { x: 0, y: degrees(45), z: 0 }; const ball = sphere('ball', -800, 1000, 500, 'dynamic', 150); const s = new SpatialEmbodimentWorld(config([ball, wall], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; const contact = s.contacts.find(entry => entry.bodyA === 'ball' || entry.bodyB === 'ball'); assert.ok(contact); assert.ok(Math.abs(contact!.normal.x) > 600_000); assert.ok(Math.abs(contact!.normal.z) > 600_000); assert.equal(s.diagnostics.convexContacts, 1); assert.equal(s.diagnostics.convexFallbacks, 0); });
// 39
test('OBB SAT rejects separated thin boxes whose world AABBs overlap', () => { const a = box('a', 0, 1000, 0, 'static', 1000, 100, 100); a.rotationDeg = { x: 0, y: degrees(45), z: 0 }; const b = box('b', 200, 1000, 200, 'dynamic', 1000, 100, 100); b.rotationDeg = { x: 0, y: degrees(45), z: 0 }; const s = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.equal(s.contacts.length, 0); });
// 40
test('rotated OBB contact replay is deterministic', () => { const a = box('a', 0, 1000, 0, 'static', 1000, 200, 200); a.rotationDeg = { x: degrees(8), y: degrees(32), z: degrees(4) }; const b = box('b', 900, 1000, 100, 'dynamic', 600, 250, 300); b.rotationDeg = { x: degrees(-6), y: degrees(-18), z: degrees(2) }; const cfg = config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 }); assert.equal(replaySpatialEmbodiment(cfg, 4).stateRoot, replaySpatialEmbodiment(cfg, 4).stateRoot); });

// 41
test('rotated OBB narrow phase emits deterministic GJK and EPA evidence', () => { const a = box('a', 0, 1000, 0, 'static', 1000, 200, 200); a.rotationDeg = { x: degrees(8), y: degrees(32), z: degrees(4) }; const b = box('b', 900, 1000, 100, 'dynamic', 600, 250, 300); b.rotationDeg = { x: degrees(-6), y: degrees(-18), z: degrees(2) }; const cfg = config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 }); const snapshot = new SpatialEmbodimentWorld(cfg).step().snapshot; assert.ok(snapshot.contacts.length >= 1); assert.ok(snapshot.diagnostics.gjkCalls >= 1); assert.ok(snapshot.diagnostics.epaCalls >= 1); assert.ok(snapshot.diagnostics.convexContacts >= 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); assert.equal(replaySpatialEmbodiment(cfg, 1).stateRoot, snapshot.stateRoot); });

// 42
test('sphere-sphere contact uses the stable convex fast path without legacy fallback', () => { const a = sphere('a', -250, 1000, 0, 'static', 300); const b = sphere('b', 250, 1000, 0, 'dynamic', 300); const snapshot = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.equal(snapshot.contacts.length, 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.equal(snapshot.diagnostics.epaCalls, 0); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); });

// 43
test('rotated capsule-box contact uses generalized convex support', () => { const wall = box('wall', 0, 1000, 0, 'static', 700, 400, 140); wall.rotationDeg = { x: degrees(8), y: degrees(42), z: degrees(-5) }; const avatar = capsule('avatar', -520, 1000, 220, 'dynamic', 180, 420); avatar.rotationDeg = { x: degrees(18), y: degrees(-12), z: degrees(26) }; const snapshot = new SpatialEmbodimentWorld(config([avatar, wall], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.ok(snapshot.contacts.length >= 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.ok(snapshot.diagnostics.epaCalls >= 1); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); assert.equal(snapshot.diagnostics.capsuleObbContacts, 1); });

// 44
test('rotated capsule-capsule contact is deterministic and generalized', () => { const a = capsule('a', -200, 1000, 0, 'static', 240, 500); a.rotationDeg = { x: degrees(10), y: degrees(18), z: degrees(28) }; const b = capsule('b', 200, 1000, 120, 'dynamic', 240, 500); b.rotationDeg = { x: degrees(-14), y: degrees(-24), z: degrees(-16) }; const cfg = config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 }); const snapshot = new SpatialEmbodimentWorld(cfg).step().snapshot; assert.ok(snapshot.contacts.length >= 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.ok(snapshot.diagnostics.epaCalls >= 1); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); assert.equal(replaySpatialEmbodiment(cfg, 1).stateRoot, snapshot.stateRoot); });

// 45
test('rotated sphere-capsule contact uses generalized convex support', () => { const avatar = capsule('avatar', 0, 1000, 0, 'static', 220, 500); avatar.rotationDeg = { x: degrees(24), y: degrees(-18), z: degrees(31) }; const ball = sphere('ball', 420, 1020, 80, 'dynamic', 260); const snapshot = new SpatialEmbodimentWorld(config([avatar, ball], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.ok(snapshot.contacts.length >= 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.ok(snapshot.diagnostics.epaCalls >= 1); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); });

// 46
test('rotated capsule broad phase covers the oriented segment', () => { const spear = capsule('spear', -550, 1000, 0, 'static', 150, 600); spear.rotationDeg = { x: 0, y: 0, z: degrees(90) }; const avatar = capsule('avatar', 0, 1000, 0, 'dynamic', 150, 400); const snapshot = new SpatialEmbodimentWorld(config([spear, avatar], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.equal(snapshot.contacts.length, 1); assert.equal(snapshot.diagnostics.broadPhasePairs, 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); });

// 47
test('snapshot restores the capped contact cache after a hard impact', () => {
  const body = { ...sphere('falling', 0, 520, 0), velocity: { x: 0, y: -5000, z: 0 }, linearDampingQ: 0, allowSleep: false };
  const live = new SpatialEmbodimentWorld(config([body]));
  const checkpoint = live.step().snapshot;
  assert.ok(checkpoint.contacts[0]!.normalImpulse > 5000);
  const restored = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(checkpoint)));
  assert.equal(restored.snapshot().stateRoot, checkpoint.stateRoot);
  for (let step = 0; step < 30; step++) {
    assert.equal(restored.step().snapshot.stateRoot, live.step().snapshot.stateRoot, `diverged on restored tick ${step + 2}`);
  }
});

test('warm-started support leaves a resting sphere stationary on a box', () => {
  const body = { ...sphere('resting', 0, 2000, 0), linearDampingQ: 0, allowSleep: false };
  const ground = box('ground', 0, -500, 0, 'static', 5000, 500, 5000);
  const world = new SpatialEmbodimentWorld(config([body, ground], { floorY: -100_000 }));
  world.run(60);
  for (let tick = 61; tick <= 120; tick++) {
    const { snapshot } = world.step();
    const resting = snapshot.bodies.find(candidate => candidate.id === body.id)!;
    assert.equal(resting.grounded, true);
    assert.equal(resting.velocity.y, 0, `unexpected support velocity at tick ${tick}`);
    assert.ok(Math.abs(resting.position.y - 500) <= 1);
  }
});

test('persistent contact cache warm-starts resting contacts', () => { const w = new SpatialEmbodimentWorld(config([sphere('warm', 0, 500, 0)])); w.step(); const second = w.step().snapshot; assert.ok(second.contacts.some(contact => contact.warmStarted)); assert.ok(second.diagnostics.warmStartedContacts > 0); assert.ok(second.diagnostics.persistentManifolds > 0); });
// 48
test('deterministic spatial partition avoids all-pairs broad phase', () => { const bodies: SpatialBodySpec[] = []; for (let i = 0; i < 24; i++) bodies.push(sphere(`far:${i}`, i * 20_000, 1000, 0, i === 0 ? 'dynamic' : 'static')); const snapshot = new SpatialEmbodimentWorld(config(bodies, { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000, broadPhaseCellSize: 2000 })).step().snapshot; assert.ok(snapshot.diagnostics.broadPhaseCells >= 24); assert.ok(snapshot.diagnostics.broadPhasePairs < 10); });
// 49
test('character controller steps over a low obstacle', () => { const avatar = capsule('avatar', 0, 1000, 0); const stepBody = box('step', 950, 150, 0, 'static', 300, 150, 1000); const cfg = config([avatar, stepBody], { characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 4000, acceleration: 40_000, jumpSpeed: 6000, stepHeight: 400, groundSnapDistance: 120 }] }); const w = new SpatialEmbodimentWorld(cfg); const commands: SpatialCommand[] = [{ id: 'walk', tick: 2, type: 'move-character', characterId: 'player', direction: { x: Q, y: 0, z: 0 } }]; w.run(2, commands); let stepped = false; let steppedHeight = 0; for (let i = 0; i < 30; i++) { const snapshot = w.step(commands).snapshot; if (snapshot.diagnostics.steppedCharacters > 0) { stepped = true; steppedHeight = Math.max(steppedHeight, snapshot.bodies.find(body => body.id === 'avatar')!.position.y); } } const avatarState = w.snapshot().bodies.find(body => body.id === 'avatar')!; assert.equal(stepped, true); assert.ok(steppedHeight >= 1300); assert.ok(avatarState.position.x > 1250); });
// 50
test('ground snap keeps a character attached across a small drop', () => { const avatar = capsule('avatar', 0, 1520, 0); const platform = box('platform', 0, 250, 0, 'static', 1500, 250, 1500); const cfg = config([avatar, platform], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000, characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 6000, groundSnapDistance: 100 }] }); const snapshot = new SpatialEmbodimentWorld(cfg).step().snapshot; const state = snapshot.bodies.find(body => body.id === 'avatar')!; assert.equal(state.grounded, true); assert.equal(state.position.y, 1500); assert.equal(snapshot.diagnostics.snappedCharacters, 1); });
// 51
test('character inherits deterministic displacement from a moving platform', () => { const avatar = capsule('avatar', 0, 1500, 0); const platform = box('platform', 0, 250, 0, 'kinematic', 1500, 250, 1500); const cfg = config([avatar, platform], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000, characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 6000, groundSnapDistance: 50 }] }); const w = new SpatialEmbodimentWorld(cfg); w.step([{ id: 'platform-move', tick: 1, type: 'set-velocity', bodyId: 'platform', velocity: { x: 6000, y: 0, z: 0 } }]); const second = w.step().snapshot; assert.ok(second.bodies.find(body => body.id === 'avatar')!.position.x >= 90); assert.ok(second.diagnostics.movingPlatformTransfers > 0); });
// 52
test('one-way platform allows upward passage and catches falling bodies', () => { const platform = box('one-way', 0, 1000, 0, 'static', 1200, 100, 1200); platform.fixtures[0]!.oneWay = { normal: { x: 0, y: Q, z: 0 }, minApproachSpeed: 40, skin: 30 }; const rising = sphere('rising', 0, 600, 0, 'dynamic', 100); rising.velocity = { x: 0, y: 30_000, z: 0 }; const risingState = new SpatialEmbodimentWorld(config([rising, platform], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).run(3); assert.ok(risingState.bodies.find(body => body.id === 'rising')!.position.y > 1500); const falling = sphere('falling', 0, 1450, 0, 'dynamic', 100); falling.velocity = { x: 0, y: -12_000, z: 0 }; const fallingState = new SpatialEmbodimentWorld(config([falling, platform], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).run(6); const finalBody = fallingState.bodies.find(body => body.id === 'falling')!; assert.equal(finalBody.grounded, true); assert.ok(finalBody.position.y >= 1190); });
// 53
test('legacy spatial world format migrates to v0.6 snapshots', () => { const legacy = config([sphere('legacy', 0, 500, 0)]) as SpatialEmbodimentWorldConfig; legacy.format = 'rsr.spatial-embodiment-world.v0.5'; const snapshot = new SpatialEmbodimentWorld(legacy).step().snapshot; assert.equal(snapshot.format, 'rsr.spatial-embodiment-snapshot.v0.6'); assert.equal(snapshot.runtimeVersion, '0.9.0-alpha.1'); });

// 54
test('capsule contacts rotated OBB with oriented normal instead of AABB fallback', () => { const wall = box('wall', 0, 1200, 0, 'static', 1200, 500, 120); wall.rotationDeg = { x: 0, y: degrees(45), z: 0 }; const avatar = capsule('avatar', -850, 1200, 520, 'dynamic', 180, 450); const snapshot = new SpatialEmbodimentWorld(config([avatar, wall], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; const contact = snapshot.contacts.find(entry => entry.bodyA === 'avatar' || entry.bodyB === 'avatar'); assert.ok(contact); assert.ok(Math.abs(contact!.normal.x) > 500_000); assert.ok(Math.abs(contact!.normal.z) > 500_000); assert.equal(snapshot.diagnostics.capsuleObbContacts, 1); });
// 55
test('persistent friction impulse warm-starts sliding floor contacts', () => { const slider = box('slider', 0, 500, 0); slider.velocity = { x: 3000, y: 0, z: 0 }; slider.frictionQ = 900_000; const world = new SpatialEmbodimentWorld(config([slider])); const first = world.step().snapshot; assert.ok(first.contacts.some(contact => contact.tangentImpulse > 0)); const second = world.step().snapshot; assert.ok(second.contacts.some(contact => contact.warmStarted && contact.tangentImpulse > 0)); assert.ok(second.diagnostics.warmStartedFrictionContacts > 0); });
// 56
test('deterministic constraint islands separate unrelated dynamic groups', () => { const bodies = [sphere('a', 0, 500, 0), sphere('b', 800, 500, 0), sphere('isolated', 10_000, 500, 0)]; const snapshot = new SpatialEmbodimentWorld(config(bodies, { gravity: { x: 0, y: 0, z: 0 } })).step().snapshot; assert.equal(snapshot.diagnostics.solverIslands, 2); assert.equal(snapshot.diagnostics.largestSolverIsland, 2); });
// 57
test('connected resting bodies sleep as one deterministic island', () => { const a = sphere('a', 0, 500, 0), b = sphere('b', 900, 500, 0); for (const body of [a, b]) { body.sleepTicks = 2; body.sleepSpeedThreshold = 20; } const snapshot = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 }, joints: [{ id: 'sleep-link', type: 'distance', bodyA: 'a', bodyB: 'b', restLength: 900, stiffnessQ: 900_000 }] })).run(3); assert.equal(snapshot.bodies.every(body => !body.awake), true); assert.equal(snapshot.diagnostics.solverIslands, 1); assert.equal(snapshot.diagnostics.sleepingIslands, 1); });
// 58
test('character coyote time accepts a jump shortly after leaving support', () => { const avatar = capsule('avatar', 0, 1000, 0); const cfg = config([avatar], { characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 6000, coyoteTicks: 3, jumpBufferTicks: 3 }] }); const world = new SpatialEmbodimentWorld(cfg); world.step(); world.step([{ id: 'leave', tick: 2, type: 'teleport', bodyId: 'avatar', position: { x: 0, y: 1800, z: 0 } }]); const snapshot = world.step([{ id: 'late-jump', tick: 3, type: 'jump-character', characterId: 'player' }]).snapshot; assert.ok(snapshot.bodies[0]!.velocity.y > 0); assert.equal(snapshot.diagnostics.coyoteJumps, 1); });
// 59
test('jump buffer fires on the tick after an airborne character lands', () => { const avatar = capsule('avatar', 0, 1600, 0); avatar.velocity = { x: 0, y: -30_000, z: 0 }; const cfg = config([avatar], { characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 12_000, jumpSpeed: 7000, coyoteTicks: 0, jumpBufferTicks: 4 }] }); const world = new SpatialEmbodimentWorld(cfg); const landing = world.step([{ id: 'early-jump', tick: 1, type: 'jump-character', characterId: 'player' }]).snapshot; assert.equal(landing.bodies[0]!.grounded, true); const takeoff = world.step().snapshot; assert.ok(takeoff.bodies[0]!.velocity.y > 0); assert.equal(takeoff.diagnostics.bufferedJumps, 1); });

// 60
test('rotated convex hull fixtures collide through deterministic GJK and EPA', () => { const hullA = convexHull('hull-a', 0, 1200, 0, 'static'); hullA.rotationDeg = { x: degrees(11), y: degrees(24), z: degrees(-7) }; const hullB = convexHull('hull-b', 400, 1200, 120); hullB.rotationDeg = { x: degrees(-8), y: degrees(-19), z: degrees(13) }; const cfg = config([hullA, hullB], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 }); const snapshot = new SpatialEmbodimentWorld(cfg).step().snapshot; assert.equal(snapshot.contacts.length, 1); assert.equal(snapshot.diagnostics.gjkCalls, 1); assert.ok(snapshot.diagnostics.epaCalls >= 1); assert.equal(snapshot.diagnostics.convexContacts, 1); assert.equal(snapshot.diagnostics.convexFallbacks, 0); assert.equal(replaySpatialEmbodiment(cfg, 1).stateRoot, snapshot.stateRoot); });

// 61
test('separated convex hull fixtures remain separated', () => { const a = convexHull('near', 0, 1200, 0, 'static'); const b = convexHull('far', 3000, 1200, 0, 'static'); const snapshot = new SpatialEmbodimentWorld(config([a, b], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; assert.equal(snapshot.contacts.length, 0); });

// 62
test('convex hull geometry stays authored through the VSR projection', () => { const body = convexHull('artifact', 0, 1200, 0); body.rotationDeg = { x: degrees(9), y: degrees(27), z: degrees(-4) }; const snapshot = new SpatialEmbodimentWorld(config([body], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; const scene = spatialEmbodimentSnapshotToVSRScene(snapshot); const mesh = scene.meshes.find(entry => entry.id === 'mesh:convex:artifact:artifact:hull'); const node = scene.nodes.find(entry => entry.id === 'node:artifact:artifact:hull'); assert.ok(mesh); assert.ok(node); assert.deepEqual(mesh!.indices, [0, 1, 2, 0, 3, 1, 1, 3, 2, 2, 3, 0]); assert.equal(mesh!.positions.length, 12); assert.equal(node!.meshId, mesh!.id); const projected = projectSpatialEmbodiment(snapshot, { width: 160, height: 90, qualityTier: 'economy' }); assert.equal(projected.frameVerified, true); assert.ok(projected.png.byteLength > 100); });

// 63
test('heightfield supports deterministic flat-ground collision and recovery', () => { const avatar = sphere('avatar', 1000, 2500, 1000); const cfg = config([avatar, heightfield()], { floorY: -100_000 }); const snapshot = new SpatialEmbodimentWorld(cfg).run(120); const body = snapshot.bodies.find(entry => entry.id === 'avatar')!; const contact = snapshot.contacts.find(entry => entry.bodyA === 'avatar' || entry.bodyB === 'avatar'); assert.equal(body.grounded, true); assert.ok(body.position.y >= 490 && body.position.y <= 520); assert.equal(contact?.point.y, 0); assert.equal(contact?.normal.y, -Q); assert.equal(replaySpatialEmbodiment(cfg, 120).stateRoot, snapshot.stateRoot); });
test('heightfield emits a bounded deterministic support manifold candidate', () => { const avatar = sphere('manifold-avatar', 500, 400, 500); const terrain = heightfield('manifold-terrain'); const cfg = config([avatar, terrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 }); const snapshot = new SpatialEmbodimentWorld(cfg).step().snapshot; const contacts = snapshot.contacts.filter(contact => contact.bodyA === 'manifold-avatar' || contact.bodyB === 'manifold-avatar'); assert.equal(contacts.length, 4); assert.equal(new Set(contacts.map(contact => contact.id)).size, 4); assert.equal(new Set(contacts.map(contact => contact.manifoldId)).size, 1); assert.ok(contacts.every(contact => contact.point.y === 0 && contact.normal.y === -Q)); assert.equal(replaySpatialEmbodiment(cfg, 1).stateRoot, snapshot.stateRoot); });
test('heightfield patch mutates authored samples with roots, cache invalidation and replay', () => {
  const avatar = sphere('patch-avatar', 500, 400, 500);
  const terrain = heightfield('patch-terrain');
  const terrainShape = terrain.fixtures[0]!.shape;
  assert.equal(terrainShape.type, 'heightfield');
  if (terrainShape.type !== 'heightfield') throw new Error('test fixture shape mismatch');
  const cfg = config([avatar, terrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 });
  const expectedHeightfieldRoot = spatialHeightfieldRoot('patch-terrain', 'patch-terrain:heightfield', terrainShape);
  const command: SpatialCommand = { id: 'raise-center', tick: 2, type: 'patch-heightfield', bodyId: 'patch-terrain', fixtureId: 'patch-terrain:heightfield', samples: [{ index: 4, height: 600 }], expectedHeightfieldRoot };
  const world = new SpatialEmbodimentWorld(cfg);
  world.step();
  const result = world.step([command]);
  const mutation = result.events.find(event => event.kind === 'terrain-mutation');
  assert.ok(mutation);
  if (mutation?.kind !== 'terrain-mutation') throw new Error('terrain mutation event missing');
  assert.equal(verifySpatialHeightfieldMutationEvent(mutation), true);
  assert.equal(mutation.previousHeightfieldRoot, expectedHeightfieldRoot);
  const afterTerrain = result.snapshot.bodies.find(body => body.id === 'patch-terrain')!.fixtures[0]!.shape;
  assert.equal(afterTerrain.type, 'heightfield');
  if (afterTerrain.type !== 'heightfield') throw new Error('patched fixture shape mismatch');
  assert.equal(afterTerrain.heights[4], 600);
  assert.equal(mutation.nextHeightfieldRoot, spatialHeightfieldRoot('patch-terrain', 'patch-terrain:heightfield', afterTerrain));
  assert.ok(result.events.some(event => event.kind === 'contact' && event.phase === 'begin'));
  assert.equal(spatialEmbodimentSnapshotToCausalDelta(result.snapshot, 'rfe:patch-base').facts.some(fact => fact.predicate === 'spatial.heightfield.patch' && fact.object === mutation.mutationRoot), true);
  assert.equal(verifySpatialEmbodimentSnapshot(result.snapshot), true);
  assert.equal(replaySpatialEmbodiment(cfg, 2, [command]).stateRoot, result.snapshot.stateRoot);
});
test('heightfield patch rejects stale roots without changing authored samples', () => {
  const terrain = heightfield('stale-patch-terrain');
  const cfg = config([terrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 });
  const world = new SpatialEmbodimentWorld(cfg);
  const before = world.snapshot();
  assert.throws(() => world.step([{ id: 'stale', tick: 1, type: 'patch-heightfield', bodyId: 'stale-patch-terrain', fixtureId: 'stale-patch-terrain:heightfield', samples: [{ index: 4, height: 600 }], expectedHeightfieldRoot: 'stale-root' }]), /SPATIAL_HEIGHTFIELD_PATCH_EXPECTED_ROOT_MISMATCH/);
  const after = world.snapshot();
  assert.equal(after.tick, before.tick);
  assert.equal(after.stateRoot, before.stateRoot);
  assert.equal(after.bodyRoot, before.bodyRoot);
  assert.equal(after.bodies[0]!.fixtures[0]!.shape.type, 'heightfield');
  assert.deepEqual(after.bodies[0]!.fixtures[0]!.shape.type === 'heightfield' ? after.bodies[0]!.fixtures[0]!.shape.heights : [], new Array(9).fill(0));
});

test('a rejected spatial command batch preserves the tick and can be retried with chained terrain roots', () => {
  const terrain = heightfield('batch-terrain');
  const shape = terrain.fixtures[0]!.shape;
  if (shape.type !== 'heightfield') throw new Error('test fixture shape mismatch');
  const avatar = sphere('batch-avatar', 500, 400, 500);
  const cfg = config([avatar, terrain], {gravity: {x: 0, y: 0, z: 0}, floorY: -100_000});
  const world = new SpatialEmbodimentWorld(cfg);
  world.step();
  const before = world.snapshot();
  const tick = before.tick + 1;
  const fixtureId = terrain.fixtures[0]!.id;
  const oldRoot = spatialHeightfieldRoot(terrain.id, fixtureId, shape);
  const updatedHeights = [...shape.heights];
  updatedHeights[4] = 600;
  const firstRoot = spatialHeightfieldRoot(terrain.id, fixtureId, {...shape, heights: updatedHeights});
  const move: SpatialCommand = {id: 'a-move', tick, type: 'set-velocity', bodyId: avatar.id, velocity: {x: 1200, y: 0, z: 0}};
  const raise: SpatialCommand = {id: 'b-raise', tick, type: 'patch-heightfield', bodyId: terrain.id, fixtureId,
    samples: [{index: 4, height: 600}], expectedHeightfieldRoot: oldRoot};
  const second: SpatialCommand = {id: 'c-raise', tick, type: 'patch-heightfield', bodyId: terrain.id, fixtureId,
    samples: [{index: 5, height: 300}], expectedHeightfieldRoot: oldRoot};
  assert.throws(() => world.step([second, move, raise]), /SPATIAL_HEIGHTFIELD_PATCH_EXPECTED_ROOT_MISMATCH/);
  assert.deepEqual(world.snapshot(), before);

  const commands: SpatialCommand[] = [{...second, expectedHeightfieldRoot: firstRoot}, move, raise];
  const clean = new SpatialEmbodimentWorld(cfg);
  clean.step();
  const retried = world.step(commands);
  assert.deepEqual(retried, clean.step(commands));
  assert.equal(retried.snapshot.tick, tick);
  const mutations = retried.events.filter(event => event.kind === 'terrain-mutation');
  assert.equal(mutations.length, 2);
  assert.equal(mutations[0]!.nextHeightfieldRoot, mutations[1]!.previousHeightfieldRoot);
  assert.equal(mutations[1]!.previousHeightfieldRoot, firstRoot);
});

// 64
test('heightfield slope emits an upward support normal and exact VSR mesh', () => { const terrain = heightfield('slope', 'static', [0, 500, 1000, 0, 500, 1000, 0, 500, 1000]); const avatar = sphere('avatar', 500, 750, 1000); const snapshot = new SpatialEmbodimentWorld(config([avatar, terrain], { gravity: { x: 0, y: 0, z: 0 }, floorY: -100_000 })).step().snapshot; const body = snapshot.bodies.find(entry => entry.id === 'avatar')!; assert.equal(body.grounded, true); assert.ok(body.groundNormal.x < -300_000); assert.ok(body.groundNormal.y > 800_000); const scene = spatialEmbodimentSnapshotToVSRScene(snapshot); const mesh = scene.meshes.find(entry => entry.id === 'mesh:heightfield:slope:slope:heightfield'); const node = scene.nodes.find(entry => entry.id === 'node:slope:slope:heightfield'); assert.ok(mesh); assert.ok(node); assert.equal(mesh!.positions.length, 27); assert.equal(mesh!.indices.length, 24); assert.equal(node!.meshId, mesh!.id); const projected = projectSpatialEmbodiment(snapshot, { width: 160, height: 90, qualityTier: 'economy' }); assert.equal(projected.frameVerified, true); });

// 65
test('heightfield admission rejects dynamic and rotated providers', () => { const dynamic = heightfield('dynamic-terrain', 'dynamic'); assert.throws(() => new SpatialEmbodimentWorld(config([dynamic], { floorY: -100_000 })), /heightfield must be static or kinematic/); const rotated = heightfield('rotated-terrain'); rotated.rotationDeg = { x: degrees(1), y: 0, z: 0 }; assert.throws(() => new SpatialEmbodimentWorld(config([rotated], { floorY: -100_000 })), /heightfield rotation is unsupported/); const malformed = heightfield('malformed-terrain'); malformed.fixtures[0]!.shape = { type: 'heightfield', columns: 3, rows: 3, sampleSpacing: 1000, heights: [0] }; assert.throws(() => new SpatialEmbodimentWorld(config([malformed], { floorY: -100_000 })), /heights length/); });

// 66
test('Kernel RSR lowering admits an explicit heightfield sample payload', () => { const root = 'a'.repeat(64); const batch: KernelStateBatch = { format: 'rncs.entity-state-batch.v0.1', version: '0.1.0', world_id: 'world:kernel-heightfield', generation: 3, generation_root: root, tick: 0, state_root: root, batch_root: root, rows: [{ entity_id: 'terrain', entity_root: root, fragments: { 'spatial.body': { kind: 'static', position: { x: 0, y: 0, z: 0 } }, 'spatial.fixture': { fixture_id: 'terrain-fixture', shape: { type: 'heightfield', columns: 2, rows: 2, sample_spacing: 1000, heights: [0, 100, 0, 100] } } } }] }; const binding = materializeKernelStateBatch(batch); const shape = binding.config.bodies[0]!.fixtures[0]!.shape; assert.equal(shape.type, 'heightfield'); assert.equal(shape.type === 'heightfield' ? shape.heights[1] : -1, 100); assert.doesNotThrow(() => new SpatialEmbodimentWorld(binding.config)); });

// 67
test('heightfield footstep projection uses the support contact height', () => { const terrain = heightfield(); const avatar = capsule('avatar', 500, 1000, 1000); const cfg = config([avatar, terrain], { floorY: -100_000, gravity: { x: 0, y: 0, z: 0 }, characters: [{ id: 'player', bodyId: 'avatar', walkSpeed: 3000, acceleration: 30_000, jumpSpeed: 5000, footstepDistance: 1 }] }); const world = new SpatialEmbodimentWorld(cfg); world.step([{ id: 'move', tick: 1, type: 'move-character', characterId: 'player', direction: { x: Q, y: 0, z: 0 } }]); const events = world.step([{ id: 'move-2', tick: 2, type: 'move-character', characterId: 'player', direction: { x: Q, y: 0, z: 0 } }]).events; const footstep = events.find(event => event.kind === 'footstep'); assert.ok(footstep); assert.equal(footstep?.kind === 'footstep' ? footstep.position.y : -1, 0); });

test('managed static body residency transition preserves dynamic state and replay roots', () => {
  const initialTerrain = heightfield('terrain:old');
  initialTerrain.tags = ['large-world-terrain'];
  const avatar = sphere('avatar', 0, 2500, 0);
  avatar.tags = ['player'];
  const cfg = config([avatar, initialTerrain], { floorY: -100_000 });
  const replacement = heightfield('terrain:new');
  replacement.position = { x: 10_000, y: 0, z: 0 };
  replacement.tags = ['large-world-terrain'];
  const world = new SpatialEmbodimentWorld(cfg);
  world.run(30);
  const before = world.snapshot();
  const avatarBefore = before.bodies.find(body => body.id === 'avatar')!;
  const transition = world.replaceManagedStaticBodies([replacement], { managedTag: 'large-world-terrain', reality: { generation: 8, realityRoot: 'rfe:terrain-next', evidenceRoot: 'stream:terrain-next' } });
  const after = world.snapshot();
  assert.equal(transition.enteredBodyIds.join(','), 'terrain:new');
  assert.equal(transition.exitedBodyIds.join(','), 'terrain:old');
  assert.equal(transition.retainedBodyIds.length, 0);
  assert.equal(verifySpatialBodyResidencyTransition(transition), true);
  assert.equal(verifySpatialEmbodimentSnapshot(after), true);
  assert.equal(after.tick, before.tick);
  assert.deepEqual(after.bodies.find(body => body.id === 'avatar')!.position, avatarBefore.position);
  assert.equal(after.bodies.some(body => body.id === 'terrain:old'), false);
  assert.equal(after.bodies.some(body => body.id === 'terrain:new'), true);
  assert.equal(after.contacts.length, 0);
  assert.equal(after.bodies.find(body => body.id === 'avatar')!.grounded, false);
  assert.equal(after.reality.generation, 8);
  const replay = new SpatialEmbodimentWorld(cfg);
  replay.run(30);
  const replayTransition = replay.replaceManagedStaticBodies([replacement], { managedTag: 'large-world-terrain', reality: { generation: 8, realityRoot: 'rfe:terrain-next', evidenceRoot: 'stream:terrain-next' } });
  assert.deepEqual(replayTransition, transition);
  assert.equal(replay.snapshot().stateRoot, after.stateRoot);
  assert.throws(() => world.replaceManagedStaticBodies([sphere('invalid', 0, 0, 0)], { managedTag: 'large-world-terrain' }), /SPATIAL_RESIDENCY_BODY_KIND_INVALID/);
});

console.log(`Spatial Embodiment tests: ${passed}/${passed} PASS`);
