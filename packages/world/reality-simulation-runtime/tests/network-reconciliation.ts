import assert from 'node:assert/strict';
import {
  SpatialEmbodimentWorld,
  computeSpatialEmbodimentStateRoot,
  spatialEmbodimentSnapshotBase,
  verifySpatialEmbodimentSnapshot,
  type SpatialEmbodimentWorldConfig,
  type SpatialEmbodimentSnapshot,
} from '../packages/spatial-embodiment/src/index.js';
import {
  AuthoritativeStateHistory,
  applyAuthoritativeStateDelta,
  createAuthoritativeStateDelta,
  createAuthoritativeStateFrame,
  reconcilePredictedState,
  verifyAuthoritativeStateDelta,
  verifyAuthoritativeStateFrame,
} from '../packages/network-reconciliation/src/index.js';
import { semanticHash } from '../packages/spec/src/index.js';

const config = (): SpatialEmbodimentWorldConfig => ({
  format: 'rsr.spatial-embodiment-world.v0.5',
  worldId: 'world:authority-test',
  stepHz: 60,
  gravity: { x: 0, y: -9810, z: 0 },
  floorY: 0,
  bodies: [
    { id: 'ground', kind: 'static', position: { x: 0, y: -500, z: 0 }, fixtures: [{ id: 'ground-fixture', shape: { type: 'box', halfExtents: { x: 5000, y: 500, z: 5000 } } }] },
    { id: 'player', kind: 'dynamic', position: { x: 0, y: 1000, z: 0 }, fixtures: [{ id: 'player-fixture', shape: { type: 'box', halfExtents: { x: 300, y: 500, z: 300 } } }], fixedRotation: true },
  ],
  characters: [{ id: 'character:player', bodyId: 'player', walkSpeed: 6000, acceleration: 32000, jumpSpeed: 6500 }],
  materials: [{ id: 'default', frictionQ: 500000, restitutionQ: 0 }],
  listeners: [],
});

const tests: Array<{ name: string; fn: () => void }> = [];
const test = (name: string, fn: () => void): void => { tests.push({ name, fn }); };

test('authoritative frame binds presentation objects to one verified RSR state root', () => {
  const snapshot = new SpatialEmbodimentWorld(config()).snapshot();
  const frame = createAuthoritativeStateFrame(snapshot, { reason: 'join' });
  assert.equal(frame.sourceStateRoot, snapshot.stateRoot);
  assert.equal(frame.objects.length, snapshot.bodies.length);
  assert.equal(verifyAuthoritativeStateFrame(frame), true);
});

test('authoritative frame verification checks nested body roots, not only the outer frame root', () => {
  const snapshot = new SpatialEmbodimentWorld(config()).snapshot();
  const frame = createAuthoritativeStateFrame(snapshot);
  const tampered = structuredClone(frame);
  tampered.objects[0]!.position.x += 1;
  const { frameRoot: _frameRoot, ...frameBody } = tampered;
  tampered.frameRoot = semanticHash(frameBody);
  assert.equal(verifyAuthoritativeStateFrame(tampered), false);
});

test('authoritative delta reconstructs the exact target snapshot', () => {
  const world = new SpatialEmbodimentWorld(config());
  const before = world.snapshot();
  const after = world.step([{ id: 'move:1', tick: 1, type: 'move-character', characterId: 'character:player', direction: { x: 1000000, y: 0, z: 0 } }]).snapshot;
  const delta = createAuthoritativeStateDelta(before, after);
  const rebuilt = applyAuthoritativeStateDelta(before, delta);
  assert.equal(delta.baseStateRoot, before.stateRoot);
  assert.equal(rebuilt.stateRoot, after.stateRoot);
  assert.deepEqual(rebuilt, after);
  const untouched = before.bodies.find(body => body.id === 'ground')!;
  const changed = delta.changedBodies.find(body => body.id === 'player')!;
  const untouchedPosition = structuredClone(untouched.position);
  const changedPosition = structuredClone(changed.position);
  const material = structuredClone(delta.materials[0]);
  rebuilt.bodies.find(body => body.id === 'ground')!.position.y += 1;
  rebuilt.bodies.find(body => body.id === 'player')!.position.x += 1;
  rebuilt.materials[0]!.frictionQ = 1;
  assert.deepEqual(untouched.position, untouchedPosition);
  assert.deepEqual(changed.position, changedPosition);
  assert.deepEqual(delta.materials[0], material);
});

test('tampered authoritative delta is rejected before state mutation', () => {
  const world = new SpatialEmbodimentWorld(config());
  const before = world.snapshot();
  const after = world.step().snapshot;
  const delta = createAuthoritativeStateDelta(before, after);
  delta.changedBodies[0]!.position.x += 999;
  assert.equal(verifyAuthoritativeStateDelta(delta), false);
  assert.throws(() => applyAuthoritativeStateDelta(before, delta), /RSR_DELTA_INTEGRITY_MISMATCH/);
});

test('bounded authoritative history evicts oldest ticks and creates exact deltas', () => {
  const world = new SpatialEmbodimentWorld(config());
  const history = new AuthoritativeStateHistory(3);
  const snapshots = [world.snapshot()];
  for (let i = 0; i < 4; i++) snapshots.push(world.step().snapshot);
  for (const snapshot of snapshots) history.push(snapshot);
  assert.deepEqual(history.ticks(), [2, 3, 4]);
  assert.equal(history.stateRootAt(0), undefined);
  assert.equal(history.stateRootAt(2), snapshots[2]!.stateRoot);
  const owned = history.get(2)!;
  owned.stateRoot = 'tampered';
  assert.equal(history.stateRootAt(2), snapshots[2]!.stateRoot);
  const delta = history.delta(2, 4);
  assert.equal(applyAuthoritativeStateDelta(history.get(2)!, delta).stateRoot, history.get(4)!.stateRoot);
  const persisted: SpatialEmbodimentSnapshot[] = JSON.parse(JSON.stringify(snapshots));
  const expectedRestore = new AuthoritativeStateHistory(3);
  for (const snapshot of persisted) expectedRestore.push(SpatialEmbodimentWorld.fromSnapshot(snapshot).snapshot());
  const restored = AuthoritativeStateHistory.fromSnapshots(persisted, 3);
  assert.deepEqual(restored.ticks(), history.ticks());
  assert.equal(restored.stateRootAt(4), expectedRestore.stateRootAt(4));
  assert.deepEqual(restored.delta(2, 4), expectedRestore.delta(2, 4));
  persisted.at(-1)!.bodies[0]!.position.y += 1;
  assert.deepEqual(restored.latest(), expectedRestore.latest());
  assert.throws(() => AuthoritativeStateHistory.fromSnapshots(persisted, 3), /SPATIAL_SNAPSHOT_INTEGRITY_MISMATCH/);
});

test('prediction reconciliation restores authority then deterministically replays pending commands', () => {
  const authoritativeWorld = new SpatialEmbodimentWorld(config());
  const authoritative = authoritativeWorld.step().snapshot;
  const predictedWorld = SpatialEmbodimentWorld.fromSnapshot(authoritative);
  const predicted = predictedWorld.step([{ id: 'wrong', tick: 2, type: 'apply-impulse', bodyId: 'player', impulse: { x: 9000, y: 0, z: 0 } }]).snapshot;
  const pending = [{ id: 'pending:move', tick: 2, type: 'move-character' as const, characterId: 'character:player', direction: { x: 1000000, y: 0, z: 0 } }];
  const first = reconcilePredictedState({ predicted, authoritative, pendingCommands: pending });
  const second = reconcilePredictedState({ predicted, authoritative, pendingCommands: pending });
  assert.equal(first.receipt.corrected, true);
  assert.equal(first.snapshot.stateRoot, second.snapshot.stateRoot);
  assert.equal(first.receipt.receiptRoot, second.receipt.receiptRoot);
});

test('snapshot integrity ignores transport-only metadata but rejects authoritative field mutation', () => {
  const snapshot = new SpatialEmbodimentWorld(config()).snapshot() as SpatialEmbodimentSnapshot & { previousRoot?: string };
  snapshot.previousRoot = 'a'.repeat(64);
  assert.equal(computeSpatialEmbodimentStateRoot(snapshot), snapshot.stateRoot);
  assert.equal(verifySpatialEmbodimentSnapshot(snapshot), true);
  const detachedPayload = spatialEmbodimentSnapshotBase(snapshot);
  detachedPayload.bodies[0]!.position.x += 1;
  assert.equal(verifySpatialEmbodimentSnapshot(snapshot), true);
  snapshot.bodies[0]!.position.x += 1;
  assert.equal(verifySpatialEmbodimentSnapshot(snapshot), false);
});

test('snapshot section roots must describe the recorded state', () => {
  const snapshot = new SpatialEmbodimentWorld(config()).step().snapshot;
  for (const sectionRoot of ['bodyRoot', 'contactRoot', 'characterRoot', 'sensoryRoot', 'jointRoot'] as const) {
    const stale = { ...snapshot, [sectionRoot]: 'fnv1a64:0000000000000000' };
    stale.stateRoot = computeSpatialEmbodimentStateRoot(stale);
    assert.equal(verifySpatialEmbodimentSnapshot(stale), false, sectionRoot);
  }
});

let passed = 0;
for (const entry of tests) {
  try { entry.fn(); passed++; console.log(`PASS ${entry.name}`); }
  catch (error) { console.error(`FAIL ${entry.name}`); throw error; }
}
console.log(`RSR v0.7 network reconciliation tests: ${passed}/${tests.length} PASS`);
