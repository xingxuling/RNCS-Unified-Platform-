import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootHash } from '@taowind/rncs-core-contract';
import { Q, SPATIAL_EMBODIMENT_FORMAT, SPATIAL_EMBODIMENT_VERSION, SpatialEmbodimentWorld } from '@taowind/reality-simulation-runtime/spatial-embodiment';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));
const joltCommit = '0373ec0dd762e4bc2f6acdb08371ee84fa23c6db';
const fixture = {
  stepHz: 60,
  ticks: 120,
  gravityMmPerSecondSquared: -9_810,
  freeFallStartMm: 3_000,
  restStartMm: 2_000,
  sphereRadiusMm: 500,
  hingeLimitMdeg: 5_000,
  motorVelocityMdegPerSecond: 90_000,
  reverseMotorTick: 25,
  positionSlopMm: 1,
  joltTorqueLimitNm: 100,
  rsrTorqueLimit: 360_000,
  linearImpulse: {
    tick: 2,
    lightMassKg: 1,
    heavyMassKg: 2,
    vectorKgMmPerSecond: [1_200, 600, -600],
  },
  offCenterImpulse: {
    tick: 20, massKg: 3, halfExtentsMm: [1_000, 2_000, 3_000], inertiaKgM2: [13, 10, 5],
    turnedYMdeg: 90_000, offsetXMm: 1_000, impulseYKgMmPerSecond: 3_000,
  },
};
const position = (x, y, z = 0) => ({ x, y, z });
const milli = value => Math.round(value * 1_000);
const max = values => Math.max(...values);
const components = ({ x, y, z }) => [x, y, z];

function runRsr() {
  const sphere = (id, x, y, { kind = 'dynamic', radius = fixture.sphereRadiusMm, maskBits = 0, gravityScaleQ = Q, massQ = Q } = {}) => ({
    id, kind, position: position(x, y), massQ, gravityScaleQ,
    linearDampingQ: 0, angularDampingQ: 0, restitutionQ: 0, allowSleep: false,
    fixtures: [{ id: `${id}:shape`, maskBits, shape: { type: 'sphere', radius } }],
  });
  const world = new SpatialEmbodimentWorld({
    format: SPATIAL_EMBODIMENT_FORMAT,
    worldId: 'world:rsr-jolt-differential',
    stepHz: fixture.stepHz,
    gravity: position(0, fixture.gravityMmPerSecondSquared),
    floorY: -100_000,
    bodies: [
      sphere('fall', 0, fixture.freeFallStartMm),
      sphere('rest', 20_000, fixture.restStartMm, { maskBits: 1 }),
      { id: 'floor', kind: 'static', position: position(20_000, -500), fixtures: [
        { id: 'floor:shape', maskBits: 1, shape: { type: 'box', halfExtents: position(5_000, 500, 5_000) } },
      ] },
      sphere('base', -20_000, 3_000, { kind: 'static', radius: 100 }),
      sphere('arm', -20_000, 3_000, { radius: 100, gravityScaleQ: 0 }),
      sphere('light', 40_000, 2_000, { gravityScaleQ: 0, massQ: fixture.linearImpulse.lightMassKg * Q }),
      sphere('heavy', 43_000, 2_000, { gravityScaleQ: 0, massQ: fixture.linearImpulse.heavyMassKg * Q }),
    ],
    joints: [{
      id: 'joint:hinge', type: 'hinge', bodyA: 'base', bodyB: 'arm', axis: position(0, Q),
      lowerAngleDeg: -fixture.hingeLimitMdeg, upperAngleDeg: fixture.hingeLimitMdeg,
      motorSpeedDeg: fixture.motorVelocityMdegPerSecond, maxMotorTorque: fixture.rsrTorqueLimit,
    }],
  });
  const commands = [{
    id: 'reverse', tick: fixture.reverseMotorTick, type: 'set-joint-motor', jointId: 'joint:hinge',
    motorSpeedDeg: -fixture.motorVelocityMdegPerSecond,
  }];
  for (const bodyId of ['light', 'heavy']) {
    commands.push({
      id: `impulse:${bodyId}`, tick: fixture.linearImpulse.tick, type: 'apply-impulse',
      bodyId, impulse: position(...fixture.linearImpulse.vectorKgMmPerSecond),
    });
  }
  const samples = [];
  let impact = null;
  for (let tick = 1; tick <= fixture.ticks; tick++) {
    const { snapshot } = world.step(commands);
    const body = id => snapshot.bodies.find(candidate => candidate.id === id);
    samples.push({
      tick,
      fallY: body('fall').position.y, fallVy: body('fall').velocity.y,
      restY: body('rest').position.y, restVy: body('rest').velocity.y,
      hingeAngle: snapshot.joints[0].hingeAngleDeg, hingeVelocity: body('arm').angularVelocityDeg.y,
      lightPosition: components(body('light').position), heavyPosition: components(body('heavy').position),
      lightVelocity: components(body('light').velocity), heavyVelocity: components(body('heavy').velocity),
      stateRoot: snapshot.stateRoot,
    });
    if (!impact && snapshot.contacts.some(contact => contact.normalImpulse > 1_000)) impact = snapshot;
  }
  if (!impact) throw new Error('RSR_JOLT_IMPACT_CHECKPOINT_MISSING');
  const replay = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(impact)));
  const remaining = samples.slice(impact.tick);
  const mismatches = remaining.filter(sample => replay.step(commands).snapshot.stateRoot !== sample.stateRoot);
  return { samples, replay: { checkpointTick: impact.tick, checkpointRoot: impact.stateRoot, comparedTicks: remaining.length, mismatchedTicks: mismatches.map(sample => sample.tick) } };
}

function runRsrOffCenterImpulse() {
  const setup = fixture.offCenterImpulse;
  const bodies = [['aligned', 60_000, 0], ['turned', 72_000, setup.turnedYMdeg]].map(([id, x, yaw]) => ({
    id, kind: 'dynamic', massQ: setup.massKg * Q, inertiaQ: position(...setup.inertiaKgM2.map(moment => moment * Q)),
    position: position(x, 10_000), rotationDeg: position(0, yaw), linearDampingQ: 0, angularDampingQ: 0,
    allowSleep: false, fixtures: [{id: `${id}:box`, maskBits: 0, shape: {type: 'box', halfExtents: position(...setup.halfExtentsMm)}}],
  }));
  const world = new SpatialEmbodimentWorld({
    format: SPATIAL_EMBODIMENT_FORMAT, worldId: 'world:rsr-jolt-off-center', stepHz: fixture.stepHz,
    gravity: position(0, 0), floorY: -100_000, bodies,
  });
  const commands = bodies.map(({id, position: center}) => ({
    id: `offset-impulse:${id}`, type: 'apply-impulse', tick: setup.tick, bodyId: id,
    worldPoint: position(center.x + setup.offsetXMm, center.y), impulse: position(0, setup.impulseYKgMmPerSecond),
  }));
  const samples = [];
  let checkpoint;
  for (let tick = 1; tick <= fixture.ticks; tick++) {
    const {snapshot} = world.step(commands);
    const [aligned, turned] = snapshot.bodies;
    samples.push({
      tick, alignedAngularVelocity: components(aligned.angularVelocityDeg), turnedAngularVelocity: components(turned.angularVelocityDeg),
      alignedLinearVelocity: components(aligned.velocity), turnedLinearVelocity: components(turned.velocity), stateRoot: snapshot.stateRoot,
    });
    if (tick === setup.tick) checkpoint = snapshot;
  }
  const resumed = SpatialEmbodimentWorld.fromSnapshot(JSON.parse(JSON.stringify(checkpoint)));
  const remaining = samples.slice(checkpoint.tick);
  const mismatchedTicks = remaining.filter(sample => resumed.step(commands).snapshot.stateRoot !== sample.stateRoot).map(sample => sample.tick);
  return {samples, replay: {checkpointTick:checkpoint.tick, checkpointRoot:checkpoint.stateRoot, comparedTicks:remaining.length, mismatchedTicks}};
}

function runJolt(executable) {
  const args = [
    fixture.stepHz, fixture.ticks, fixture.gravityMmPerSecondSquared / 1_000,
    fixture.freeFallStartMm / 1_000, fixture.restStartMm / 1_000, fixture.sphereRadiusMm / 1_000,
    fixture.hingeLimitMdeg / 1_000, fixture.motorVelocityMdegPerSecond / 1_000,
    fixture.reverseMotorTick, fixture.positionSlopMm / 1_000, fixture.joltTorqueLimitNm,
    fixture.linearImpulse.tick, fixture.linearImpulse.lightMassKg, fixture.linearImpulse.heavyMassKg,
    ...fixture.linearImpulse.vectorKgMmPerSecond.map(value => value / 1_000),
    fixture.offCenterImpulse.tick, fixture.offCenterImpulse.massKg,
    ...fixture.offCenterImpulse.halfExtentsMm.map(value => value / 1_000),
    fixture.offCenterImpulse.turnedYMdeg / 1_000, fixture.offCenterImpulse.offsetXMm / 1_000, fixture.offCenterImpulse.impulseYKgMmPerSecond / 1_000,
  ];
  const result = spawnSync(executable, [], { input: `${args.join(' ')}\n`, encoding: 'utf8', timeout: 10_000 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`RSR_JOLT_PROBE_FAILED (${result.status ?? result.signal}): ${result.stderr.trim()}`);
  const { version, commit, samples } = JSON.parse(result.stdout);
  if (version !== '5.3.0' || commit !== joltCommit) throw new Error('RSR_JOLT_PROBE_VERSION_MISMATCH');
  if (!Array.isArray(samples) || samples.length !== fixture.ticks) throw new Error('RSR_JOLT_PROBE_SAMPLE_COUNT_MISMATCH');
  const observations = samples.map((sample, index) => {
    const values = [sample.fallYMetres, sample.fallVyMetresPerSecond, sample.restYMetres, sample.restVyMetresPerSecond, sample.hingeAngleDegrees, sample.hingeVelocityDegreesPerSecond];
    if (sample.tick !== index + 1 || !values.every(Number.isFinite)) throw new Error(`RSR_JOLT_PROBE_SAMPLE_INVALID:${index + 1}`);
    const [fallY, fallVy, restY, restVy, hingeAngle, hingeVelocity] = values.map(milli);
    const vectors = [sample.lightPositionMetres, sample.heavyPositionMetres, sample.lightVelocityMetresPerSecond, sample.heavyVelocityMetresPerSecond];
    if (!vectors.every(vector => Array.isArray(vector) && vector.length === 3 && vector.every(Number.isFinite))) throw new Error(`RSR_JOLT_IMPULSE_SAMPLE_INVALID:${index + 1}`);
    const [lightPosition, heavyPosition, lightVelocity, heavyVelocity] = vectors.map(vector => vector.map(milli));
    const angular = [sample.alignedAngularVelocityDegreesPerSecond, sample.turnedAngularVelocityDegreesPerSecond,
      sample.alignedLinearVelocityMetresPerSecond, sample.turnedLinearVelocityMetresPerSecond];
    if (!angular.every(vector => Array.isArray(vector) && vector.length === 3 && vector.every(Number.isFinite))) {
      throw new Error(`RSR_JOLT_OFF_CENTER_IMPULSE_SAMPLE_INVALID:${index + 1}`);
    }
    const [alignedAngularVelocity, turnedAngularVelocity, alignedLinearVelocity, turnedLinearVelocity] = angular.map(vector => vector.map(milli));
    return { tick: sample.tick, fallY, fallVy, restY, restVy, hingeAngle, hingeVelocity, lightPosition, heavyPosition, lightVelocity, heavyVelocity,
      alignedAngularVelocity, turnedAngularVelocity, alignedLinearVelocity, turnedLinearVelocity };
  });
  return { version, commit, samples: observations };
}

function compare(rsr, jolt) {
  const firstHalfSecond = rsr.samples.slice(0, fixture.stepHz / 2);
  const maxFreeFallPositionDeltaMm = max(firstHalfSecond.map((sample, index) => Math.abs(sample.fallY - jolt.samples[index].fallY)));
  const maxFreeFallVelocityDeltaMmPerSecond = max(firstHalfSecond.map((sample, index) => Math.abs(sample.fallVy - jolt.samples[index].fallVy)));
  const settled = [...rsr.samples.slice(fixture.stepHz), ...jolt.samples.slice(fixture.stepHz)];
  const maxSupportHeightErrorMm = max(settled.map(sample => Math.abs(sample.restY - fixture.sphereRadiusMm)));
  const maxSupportSpeedMmPerSecond = max(settled.map(sample => Math.abs(sample.restVy)));
  const maxRsrAngleMdeg = max(rsr.samples.map(sample => Math.abs(sample.hingeAngle)));
  const maxJoltAngleMdeg = max(jolt.samples.map(sample => Math.abs(sample.hingeAngle)));
  const lastPositiveTick = fixture.reverseMotorTick - 2;
  const positiveStops = [rsr.samples[lastPositiveTick].hingeAngle, jolt.samples[lastPositiveTick].hingeAngle];
  const negativeStops = [rsr.samples.at(-1).hingeAngle, jolt.samples.at(-1).hingeAngle];
  const impulseDelta = suffix => max(rsr.samples.flatMap((sample, index) => ['light', 'heavy'].flatMap(id =>
    sample[id + suffix].map((value, axis) => Math.abs(value - jolt.samples[index][id + suffix][axis])),
  )));
  const maxImpulsePositionDeltaMm = impulseDelta('Position');
  const maxImpulseVelocityDeltaMmPerSecond = impulseDelta('Velocity');
  return [
    { id: 'free-fall-position', observed: maxFreeFallPositionDeltaMm, limit: 15, units: 'mm', passed: maxFreeFallPositionDeltaMm <= 15 },
    { id: 'free-fall-velocity', observed: maxFreeFallVelocityDeltaMmPerSecond, limit: 50, units: 'mm/s', passed: maxFreeFallVelocityDeltaMmPerSecond <= 50 },
    { id: 'resting-height', observed: maxSupportHeightErrorMm, limit: 2, units: 'mm', passed: maxSupportHeightErrorMm <= 2 },
    { id: 'resting-speed', observed: maxSupportSpeedMmPerSecond, limit: 1, units: 'mm/s', passed: maxSupportSpeedMmPerSecond <= 1 },
    { id: 'rsr-hinge-limit', observed: maxRsrAngleMdeg, limit: fixture.hingeLimitMdeg, units: 'mdeg', passed: maxRsrAngleMdeg <= fixture.hingeLimitMdeg },
    { id: 'jolt-hinge-transient', observed: maxJoltAngleMdeg, limit: 6_000, units: 'mdeg', passed: maxJoltAngleMdeg <= 6_000 },
    { id: 'positive-hinge-stop', observed: positiveStops, tolerance: 100, units: 'mdeg', passed: positiveStops.every(angle => Math.abs(angle - fixture.hingeLimitMdeg) <= 100) },
    { id: 'negative-hinge-stop', observed: negativeStops, tolerance: 100, units: 'mdeg', passed: negativeStops.every(angle => Math.abs(angle + fixture.hingeLimitMdeg) <= 100) },
    { id: 'linear-impulse-position', observed: maxImpulsePositionDeltaMm, limit: 2, units: 'mm', passed: maxImpulsePositionDeltaMm <= 2 },
    { id: 'linear-impulse-velocity', observed: maxImpulseVelocityDeltaMmPerSecond, limit: 1, units: 'mm/s', passed: maxImpulseVelocityDeltaMmPerSecond <= 1 },
    { id: 'rsr-impact-replay', observed: rsr.replay, passed: rsr.replay.comparedTicks > 0 && rsr.replay.mismatchedTicks.length === 0 },
  ];
}

function compareOffCenterImpulse(rsr, jolt) {
  const delta = quantity => max(rsr.samples.flatMap((sample, index) => ['aligned', 'turned'].flatMap(id =>
    sample[id + quantity].map((value, axis) => Math.abs(value - jolt.samples[index][id + quantity][axis])),
  )));
  const angularDelta = delta('AngularVelocity');
  const linearDelta = delta('LinearVelocity');
  const setup = fixture.offCenterImpulse;
  const impulse = rsr.samples[setup.tick - 1];
  const torque = setup.offsetXMm * setup.impulseYKgMmPerSecond / 1_000_000;
  const expected = [setup.inertiaKgM2[2], setup.inertiaKgM2[0]].map(moment => milli(torque / moment * 180 / Math.PI));
  const measured = [impulse.alignedAngularVelocity[2], impulse.turnedAngularVelocity[2]];
  return [
    {id:'off-center-impulse-angular-velocity', observed:angularDelta, limit:1, units:'mdeg/s', passed:angularDelta<=1},
    {id:'off-center-impulse-linear-velocity', observed:linearDelta, limit:1, units:'mm/s', passed:linearDelta<=1},
    {id:'off-center-impulse-local-inertia', observed:measured, expected, units:'mdeg/s', passed:measured.every((value,index)=>value===expected[index])},
    {id:'off-center-impulse-replay', observed:rsr.replay, passed:rsr.replay.comparedTicks>0&&rsr.replay.mismatchedTicks.length===0},
  ];
}

function rncsRevision() {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repositoryRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

const [probe, destination] = process.argv.slice(2);
if (!probe) throw new Error('Usage: npm run verify:rsr-jolt -- <probe executable> [output JSON]');
const executable = resolve(probe);
const output = destination ? resolve(destination) : resolve(repositoryRoot, 'artifacts/rsr-jolt.json');
const jolt = runJolt(executable);
const rsr = runRsr();
const rsrOffCenter = runRsrOffCenterImpulse();
const checks = [...compare(rsr, jolt), ...compareOffCenterImpulse(rsrOffCenter, jolt)];
const payload = {
  format: 'taowind.rsr-external-physics-differential.v0.1',
  evidenceClass: 'PARTIAL_EXTERNAL_PHYSICS_DIFFERENTIAL',
  status: checks.every(check => check.passed) ? 'PASS' : 'FAIL',
  rncsSourceCommit: rncsRevision(),
  rsrVersion: SPATIAL_EMBODIMENT_VERSION,
  reference: { name: 'Jolt Physics', version: jolt.version, sourceCommit: jolt.commit, probeSha256: createHash('sha256').update(await readFile(executable)).digest('hex') },
  units: { distance: 'mm', linearVelocity: 'mm/s', angle: 'mdeg', angularVelocity: 'mdeg/s', linearImpulse: 'kg mm/s', inertia: 'kg m²' },
  fixture,
  checks,
  observations: { rsr: rsr.samples, rsrOffCenter: rsrOffCenter.samples, jolt: jolt.samples },
};
const evidence = { ...payload, evidenceRoot: rootHash(payload) };
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(evidence, null, 2)}\n`);
console.log(JSON.stringify({ status: evidence.status, checks, output, evidenceRoot: evidence.evidenceRoot }, null, 2));
if (evidence.status !== 'PASS') process.exitCode = 1;
