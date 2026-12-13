import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compileReality } from '@taowind/reality-computation-language';
import { SpatialEmbodimentWorld } from '@taowind/reality-simulation-runtime/spatial-embodiment';
import { semanticHash, verifyWorldBodyIR } from '@taowind/world-body-ir';
import { minimalWorldBodyIR } from '../../world-body-ir/examples/minimal-world-body.mjs';
import {
  compileRsrWorldConfig,
  compileWorldDeclaration,
  generateWorldBodyArtifacts,
  measureCodeReduction,
  verifyGeneratedArtifactBundle,
  writeGeneratedArtifacts,
} from '../src/index.mjs';

const declarationSource = readFileSync(new URL('../examples/minimal-world.declaration.json', import.meta.url), 'utf8');
const declaration = JSON.parse(declarationSource);

test('one World Declaration compiles to the audited equivalent World Body IR', () => {
  const compilation = compileWorldDeclaration(declaration);
  assert.equal(compilation.ir.roots.worldBodyRoot, minimalWorldBodyIR.roots.worldBodyRoot);
  assert.deepEqual(compilation.ir, minimalWorldBodyIR);
});

test('codegen emits nine deterministic candidate artifacts and a sealed manifest', () => {
  const first = generateWorldBodyArtifacts(declaration);
  const second = generateWorldBodyArtifacts(declaration);
  assert.equal(first.artifacts.length, 9);
  assert.equal(first.manifest.authority, 'candidate-artifact-generation-only-no-commit');
  assert.equal(first.manifest.manifestRoot, second.manifest.manifestRoot);
  assert.deepEqual(first.artifacts, second.artifacts);
  assert.equal(verifyGeneratedArtifactBundle(first), true);
  const proofTemplate = JSON.parse(first.artifacts.find(item => item.path === 'proof-receipt-template.generated.json').content);
  assert.equal(proofTemplate.status, 'CANDIDATE');
  assert.equal(proofTemplate.authority, 'evidence-template-only-no-commit');
  assert.match(first.artifacts.find(item => item.path === 'world-body.generated.test.mjs').content, /rollback\/network runtime close/);
});

test('code reduction measurement uses physical source and generated artifacts', () => {
  const result = measureCodeReduction(declarationSource, generateWorldBodyArtifacts(declaration));
  assert.equal(result.measuredSource.authoredRepresentationCount, 1);
  assert.equal(result.measuredGeneratedSurface.artifactCount, 9);
  assert.ok(result.measuredGeneratedSurface.specializationLines > result.measuredSource.declarationLines);
  assert.ok(result.reduction.netAuthoredLineReductionBasisPoints > 0);
  assert.ok(result.semanticDuplication.repeatedOccurrencesMovedBehindGenerator > 0);
  assert.throws(() => measureCodeReduction(JSON.stringify({ format: 'wrong' }), generateWorldBodyArtifacts(declaration)));
});

test('semantic compilation is invariant to declaration collection order', () => {
  const reordered = structuredClone(declaration);
  reordered.entities.reverse();
  reordered.assets.reverse();
  reordered.events[0].routes.reverse();
  reordered.renderGraphs[0].passes.reverse();
  reordered.renderGraphs[0].resources.reverse();
  const first = generateWorldBodyArtifacts(declaration);
  const second = generateWorldBodyArtifacts(reordered);
  assert.equal(first.compilation.semanticDeclarationRoot, second.compilation.semanticDeclarationRoot);
  assert.equal(first.ir.roots.worldBodyRoot, second.ir.roots.worldBodyRoot);
  assert.deepEqual(first.artifacts, second.artifacts);
});

test('generated RSR config preserves real protocol, units, bodies, and authority evidence', () => {
  const compilation = compileWorldDeclaration(declaration);
  const config = compileRsrWorldConfig(compilation, declaration);
  assert.equal(config.format, 'rsr.spatial-embodiment-world.v0.6');
  assert.equal(config.stepHz, 60);
  assert.equal(config.bodies.length, 2);
  assert.equal(config.bodies.find(body => body.id === 'body:hero').position.y, 1500);
  assert.equal(config.reality.realityRoot, declaration.world.sourceRealityRoot);
  assert.equal(config.reality.evidenceRoot, compilation.ir.roots.worldBodyRoot);
});

test('world settings change the physical root and drive generated RSR without consulting a declaration', () => {
  const input = structuredClone(declaration);
  input.world.gravityMmPerSecondSquared = {x: 0, y: -10_000, z: 0};
  input.world.floorY = -3000;
  input.world.solver = {velocityIterations: 8, positionIterations: 5, maxSubsteps: 12, broadPhaseCellSize: 1800, contactPersistenceDistance: 24};
  const baseline = compileWorldDeclaration(declaration);
  const compilation = compileWorldDeclaration(input);
  assert.notEqual(compilation.ir.roots.physicalBodyRoot, baseline.ir.roots.physicalBodyRoot);
  assert.equal(compilation.ir.roots.authorityStateRoot, baseline.ir.roots.authorityStateRoot);
  const config = compileRsrWorldConfig(compilation);
  assert.deepEqual(compileRsrWorldConfig(compilation, declaration), config);
  const world = new SpatialEmbodimentWorld(config);
  const actual = world.step().snapshot;
  assert.deepEqual(actual.gravity, input.world.gravityMmPerSecondSquared);
  assert.equal(actual.floorY, input.world.floorY);
  for (const [key, value] of Object.entries(input.world.solver)) assert.equal(actual[key], value);
  assert.ok(world.getBody('body:hero').velocity.y < 0);
  const tampered = structuredClone(compilation.ir);
  tampered.physicalBodyState.worldSettings.floorY--;
  assert.equal(verifyWorldBodyIR(tampered).ok, false);
  input.world.solver.maxSubsteps = 0;
  assert.throws(() => compileWorldDeclaration(input), /WBIR_WORLD_SETTINGS_INVALID/);
});

test('generated RSR world executes a declared joint and retains the other variants', async () => {
  const bodyA = 'body:hero';
  const bodyB = 'body:floor';
  const input = {...declaration, joints: [
    {id: 'joint:distance', type: 'distance', bodyA, bodyB, restLength: 500, stiffnessQ: 850_000},
    {id: 'joint:ball', type: 'ball', bodyA, bodyB, localAnchorA: {x: 10, y: 20, z: 30}, enabled: false},
    {id: 'joint:hinge', type: 'hinge', bodyA, bodyB, axis: {x: 1_000_000, y: 0, z: 0}, motorSpeedDeg: 500, lowerAngleDeg: -20000, upperAngleDeg: 35000, enabled: false},
  ]};
  const bundle = generateWorldBodyArtifacts(input);
  assert.equal(bundle.manifest.metrics.physicalJointCount, 3);
  assert.equal(verifyGeneratedArtifactBundle(bundle), true);
  const configSource = bundle.artifacts.find(item => item.path === 'rsr-world-config.generated.mjs').content;
  const {rsrWorldConfig} = await import(`data:text/javascript;base64,${Buffer.from(configSource).toString('base64')}`);
  assert.deepEqual(rsrWorldConfig.joints, bundle.ir.physicalBodyState.joints);
  const snapshot = new SpatialEmbodimentWorld(rsrWorldConfig).step().snapshot;
  assert.ok(snapshot.joints.find(joint => joint.id === 'joint:distance').lastForce > 0);
  assert.equal(snapshot.joints.find(joint => joint.id === 'joint:hinge').motorSpeedDeg, 500);
  assert.equal(snapshot.joints.find(joint => joint.id === 'joint:hinge').upperAngleDeg, 35000);
  const unbound = new SpatialEmbodimentWorld({...rsrWorldConfig, joints: []}).step().snapshot;
  assert.notEqual(unbound.jointRoot, snapshot.jointRoot);
  assert.notDeepEqual(unbound.bodies.find(body => body.id === bodyA).position, snapshot.bodies.find(body => body.id === bodyA).position);
  assert.throws(() => compileWorldDeclaration({...input, joints: [{...input.joints[2], lowerAngleDeg: 35001}]}), /WBIR_HINGE_LIMITS_UNORDERED/);
});

test('generated RSR carries exact dynamic mass values below and between whole grams', () => {
  for (const [massQ, grams] of [[1, 1], [1_234_567, 1235]]) {
    const input = structuredClone(declaration);
    const hero = input.entities.find(entity => entity.physical?.bodyId === 'body:hero');
    delete hero.physical.massGrams;
    hero.physical.massQ = massQ;
    const compilation = compileWorldDeclaration(input);
    const physical = compilation.ir.physicalBodyState.bodies.find(body => body.id === 'body:hero');
    const config = compileRsrWorldConfig(compilation, input);
    assert.equal(physical.massGrams, grams);
    assert.equal(physical.massQ, massQ);
    assert.equal(new SpatialEmbodimentWorld(config).snapshot().bodies.find(body => body.id === 'body:hero').massQ, massQ);
  }
});

test('generated body settings reach the RSR dynamics and snapshot', () => {
  const input = structuredClone(declaration);
  input.world.gravityMmPerSecondSquared = {x: 0, y: -9810, z: 0};
  const hero = input.entities.find(entity => entity.physical?.bodyId === 'body:hero');
  Object.assign(hero.physical, {gravityScaleQ: 0, linearDampingQ: 500_000, frictionQ: 410_000, allowSleep: false, bullet: true});
  const compilation = compileWorldDeclaration(input);
  const config = compileRsrWorldConfig(compilation, input);
  const bodyId = hero.physical.bodyId;
  const body = new SpatialEmbodimentWorld(config).step().snapshot.bodies.find(item => item.id === bodyId);
  const baselineInput = {...input, entities: declaration.entities};
  const baseline = new SpatialEmbodimentWorld(compileRsrWorldConfig(compileWorldDeclaration(baselineInput), baselineInput))
    .step().snapshot.bodies.find(item => item.id === bodyId);
  assert.equal(body.gravityScaleQ, 0);
  assert.equal(body.linearDampingQ, 500_000);
  assert.equal(body.frictionQ, 410_000);
  assert.equal(body.allowSleep, false);
  assert.equal(body.bullet, true);
  assert.equal(body.velocity.y, 0);
  assert.ok(body.velocity.x < baseline.velocity.x);
  assert.ok(baseline.velocity.y < 0);
});

test('authored body-local inertia survives codegen and governs an off-center impulse', () => {
  const input = structuredClone(declaration);
  const hero = input.entities.find(entity => entity.physical?.bodyId === 'body:hero');
  const inertiaQ = {x: 1_040_000, y: 1_360_000, z: 400_000};
  Object.assign(hero.physical, {
    inertiaQ, angularContactResponse:true, massGrams: 3000, angularDampingQ: 0, linearDampingQ: 0,
    positionMm: {x: 0, y: 10_000, z: 0}, rotationEulerMilliDegrees: {x: 0, y: 90_000, z: 0},
    linearVelocityMmPerSecond: {x: 0, y: 0, z: 0},
  });
  const compilation = compileWorldDeclaration(input);
  const physical = compilation.ir.physicalBodyState.bodies.find(body => body.id === 'body:hero');
  assert.deepEqual(physical.inertiaQ, inertiaQ);
  assert.equal(physical.angularContactResponse, true);
  const config = compileRsrWorldConfig(compilation, input);
  const {snapshot} = new SpatialEmbodimentWorld(config).step([{
    type: 'apply-impulse', tick: 1, bodyId: physical.id, id: 'inertia-probe',
    impulse: {x: 0, y: 2_400, z: 0}, worldPoint: {x: 100, y: 10_000, z: 0},
  }]);
  const body = snapshot.bodies.find(item => item.id === physical.id);
  assert.deepEqual(body.inertiaQ, inertiaQ);
  assert.equal(body.angularContactResponse, true);
  assert.deepEqual(body.velocity, {x: 0, y: 800, z: 0});
  assert.deepEqual(body.angularVelocityDeg, {x: 0, y: 0, z: 13_222});

  for (const invalid of [{...inertiaQ, z: 0}, {...inertiaQ, fourth: 1}, {x: 1, y: 2}]) {
    hero.physical.inertiaQ = invalid;
    assert.throws(() => compileWorldDeclaration(input), /WBIR_BODY_INERTIA_INVALID/);
  }
  delete hero.physical.inertiaQ;
  assert.throws(() => compileWorldDeclaration(input), /WBIR_BODY_ANGULAR_CONTACT_INERTIA_REQUIRED/);
});

test('an authored fixture material reaches the real RSR contact audio event', () => {
  const input = structuredClone(declaration);
  const hero = input.entities.find(entity => entity.physical?.bodyId === 'body:hero');
  const floor = input.entities.find(entity => entity.physical?.bodyId === 'body:floor');
  hero.physical.positionMm.y = 980;
  hero.physical.linearVelocityMmPerSecond.y = -2500;
  floor.physical.fixtures[0].materialId = 'material:stone';
  input.materials = [{id: 'material:stone', frictionQ: 620_000, impactSound: 'impact.studio-surface'}];
  const compilation = compileWorldDeclaration(input);
  const config = compileRsrWorldConfig(compilation, input);
  assert.deepEqual(config.materials, input.materials);
  assert.equal(config.bodies.find(body => body.id === 'body:floor').fixtures[0].materialId, 'material:stone');
  const snapshot = new SpatialEmbodimentWorld(config).step().snapshot;
  assert.deepEqual(snapshot.materials, input.materials);
  assert.ok(snapshot.events.some(event => event.kind === 'spatial-audio' && event.cue === 'impact.studio-surface'));
  const control = new SpatialEmbodimentWorld({...config, materials: []}).step().snapshot;
  assert.ok(control.events.some(event => event.kind === 'spatial-audio' && event.cue === 'impact.generic'));
});

test('generated character controllers and listeners can be driven by RSR commands', () => {
  const input = structuredClone(declaration);
  const hero = input.entities.find(entity => entity.physical?.bodyId === 'body:hero');
  hero.physical.linearVelocityMmPerSecond.x = 0;
  input.characters = [{id: 'character:hero', bodyId: 'body:hero', walkSpeed: 3000, acceleration: 12000, jumpSpeed: 4800, airControlQ: 1_000_000}];
  input.listeners = [{id: 'listener:hero', position: {x: 0, y: 1600, z: 0}, up: {x: 0, y: 1_000_000, z: 0}}];
  const compilation = compileWorldDeclaration(input);
  const config = compileRsrWorldConfig(compilation, input);
  assert.deepEqual(config.characters, input.characters);
  assert.deepEqual(config.listeners, input.listeners);
  const movement = {id: 'probe:move-hero', type: 'move-character', tick: 1, characterId: 'character:hero', direction: {x: 1_000_000, y: 0, z: 0}};
  const position = {x: 2500, y: 1500, z: 0};
  const forward = {x: 1_000_000, y: 0, z: 0};
  const listener = {id: 'probe:listener', type: 'set-listener', tick: 1, listenerId: 'listener:hero', position, forward};
  const snapshot = new SpatialEmbodimentWorld(config).step([movement, listener]).snapshot;
  assert.ok(snapshot.bodies.find(body => body.id === 'body:hero').velocity.x > 0);
  assert.equal(snapshot.characters[0].bodyId, 'body:hero');
  assert.deepEqual(snapshot.listeners[0].position, position);
  assert.deepEqual(snapshot.listeners[0].forward, forward);
  const control = new SpatialEmbodimentWorld(config).step([movement]).snapshot;
  assert.equal(snapshot.characterRoot, control.characterRoot);
  assert.notEqual(snapshot.stateRoot, control.stateRoot);
});

test('generated RCL artifact compiles with the repository real RCL compiler', () => {
  const bundle = generateWorldBodyArtifacts(declaration);
  const source = bundle.artifacts.find(item => item.path.endsWith('.rcl')).content;
  const program = compileReality(source);
  assert.match(program.name, /^GeneratedWorldBody_/);
  assert.equal(program.facets.some(facet => facet.path === 'contract.candidate_only'), true);
});

test('writing a verified bundle stays under an explicit output directory', () => {
  const output = mkdtempSync(path.join(os.tmpdir(), 'world-body-codegen-test-'));
  try {
    const bundle = generateWorldBodyArtifacts(declaration);
    const result = writeGeneratedArtifacts(bundle, output);
    assert.equal(result.artifactCount, 10);
    assert.equal(existsSync(path.join(output, 'manifest.json')), true);
    assert.equal(JSON.parse(readFileSync(path.join(output, 'manifest.json'), 'utf8')).manifestRoot, bundle.manifest.manifestRoot);
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});

test('bundle tampering is rejected before filesystem writes', () => {
  const bundle = generateWorldBodyArtifacts(declaration);
  bundle.artifacts[0].content += '\n';
  assert.equal(verifyGeneratedArtifactBundle(bundle), false);
  assert.throws(() => writeGeneratedArtifacts(bundle, path.join(os.tmpdir(), 'world-body-invalid')), error => error.code === 'WORLD_BODY_CODEGEN_BUNDLE_INVALID');
});

test('unmanifested and duplicate artifacts are rejected before filesystem writes', () => {
  const extra = generateWorldBodyArtifacts(declaration);
  extra.artifacts.push({
    path: 'unmanifested.txt',
    mediaType: 'text/plain',
    content: 'not sealed by the manifest',
    contentRoot: semanticHash('not sealed by the manifest'),
  });
  assert.equal(verifyGeneratedArtifactBundle(extra), false);
  assert.throws(() => writeGeneratedArtifacts(extra, path.join(os.tmpdir(), 'world-body-extra')), error => error.code === 'WORLD_BODY_CODEGEN_BUNDLE_INVALID');

  const duplicate = generateWorldBodyArtifacts(declaration);
  duplicate.artifacts[1] = structuredClone(duplicate.artifacts[0]);
  assert.equal(verifyGeneratedArtifactBundle(duplicate), false);
  assert.equal(verifyGeneratedArtifactBundle({ format: 'taowind.world-body-codegen-bundle.v0.1', ir: duplicate.ir }), false);
});

test('even a resealed malicious artifact path cannot escape output root', () => {
  const bundle = generateWorldBodyArtifacts(declaration);
  const item = bundle.artifacts[0];
  const oldPath = item.path;
  item.path = '../escape.txt';
  const manifestEntry = bundle.manifest.artifacts.find(entry => entry.path === oldPath);
  manifestEntry.path = item.path;
  const { manifestRoot, ...base } = bundle.manifest;
  bundle.manifest.manifestRoot = semanticHash(base);
  assert.equal(verifyGeneratedArtifactBundle(bundle), true);
  assert.throws(() => writeGeneratedArtifacts(bundle, path.join(os.tmpdir(), 'world-body-contained')), error => error.code === 'WORLD_BODY_CODEGEN_PATH_ESCAPE');
});

test('authoritative entity without a physical body fails closed', () => {
  const invalid = structuredClone(declaration);
  delete invalid.entities[0].physical;
  assert.throws(() => compileWorldDeclaration(invalid), error => error.code === 'WORLD_BODY_ENTITY_PHYSICAL_REQUIRED');
});
