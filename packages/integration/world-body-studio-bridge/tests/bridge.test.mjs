import assert from 'node:assert/strict';
import test from 'node:test';
import { createRealityCellAssetRuntime } from '@taowind/aether-rncs-bridge';
import { compileRsrWorldConfig } from '@taowind/world-body-codegen';
import { validateWorldBodyIR } from '@taowind/world-body-ir';
import { sealUnifiedProject } from '../../../../apps/reality-studio/src/scene-studio.mjs';
import { createStudioNetworkWorld } from '../../../../examples/studio-authored-network-world-v03/project.mjs';
import {
  StudioWorldBodyBridgeError,
  compileStudioWorldBodyAetherProjection,
  compileStudioWorldBodyCandidate,
  createWorldBodyDeclarationFromStudioProject,
  inspectStudioWorldBodyAetherProjection,
  projectStudioWorldBodyCandidateToRealityCell,
  verifyStudioWorldBodyAetherProjection,
  verifyStudioWorldBodyCandidate,
} from '../src/index.mjs';

function fixture({ secondaryFixture = false, authoredJoints = false } = {}) {
  const created = createStudioNetworkWorld();
  if (secondaryFixture) {
    const world = created.session.project.spatial3d.worlds[created.session.project.spatial3d.active_world_id];
    const body = world.bodies.find(item => item.id === 'studio-player-blue');
    created.session.spatialPatchBody(body.id, {
      fixtures: [
        ...body.fixtures,
        {
          id: 'studio-player-blue:proximity-sensor',
          shape: { type: 'sphere', radius: 1_100 },
          localPosition: { x: 0, y: 900, z: 0 },
          sensor: true,
          collisionFilter: { categoryBits: 2, maskBits: 1 },
          bodyZone: 'proximity',
          tags: ['sensor'],
        },
      ],
    });
  }
  if (authoredJoints) {
    const bodyA = 'studio-player-blue';
    const bodyB = 'studio-player-red';
    for (const type of ['distance', 'ball', 'hinge']) {
      created.session.spatialAddJoint({id: `joint:studio:${type}`, type, bodyA, bodyB, restLength: 25, axis: {x: 1000000, y: 0, z: 0}});
      if (type !== 'distance') created.session.spatialPatchJoint(`joint:studio:${type}`, {enabled: false});
    }
    created.session.spatialPatchBody(bodyA, {massQ: 1234567, frictionQ: 410000, gravityScaleQ: 800000, allowSleep: false,
      inertiaQ: {x: 1040000, y: 1360000, z: 400000}, angularContactResponse:true});
  }
  return { project: created.session.project, networkCompilation: secondaryFixture || authoredJoints ? created.session.networkCompile() : created.compilation };
}

function assetRuntime(project, assetId) {
  const source = project.assets.registry[assetId];
  const file = source.files.find(item => item.mime === 'model/gltf-binary');
  const bytes = Buffer.from(file.embedded_base64, 'base64');
  const catalog = [{
    id: assetId,
    uri: `memory://${assetId}.glb`,
    format: 'glb',
    sha256: file.sha256,
    byteLength: bytes.length,
    kind: 'mesh',
    cellIds: ['cell:studio-world'],
    priority: 100,
  }];
  return {
    bytes,
    runtime: createRealityCellAssetRuntime(catalog, async () => new Uint8Array(bytes), { maxConcurrent: 2 }),
  };
}

test('Studio network fixture enters the existing World Body codegen spine', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  assert.equal(verifyStudioWorldBodyCandidate(bundle), true);
  assert.equal(bundle.worldBody.ir.physicalBodyState.bodies.length, 6);
  assert.equal(bundle.worldBody.ir.visualBodyState.bodies.length, 6);
  assert.equal(bundle.worldBody.manifest.metrics.generatedArtifactCount, 9);
  assert.equal(bundle.sidecar.coverage.scene_bound_body_count, 2);
  assert.equal(bundle.sidecar.coverage.synthetic_body_visual_count, 4);
  assert.equal(bundle.sidecar.network.supplied, true);
  assert.equal(bundle.sidecar.source_roots.compilation_root, networkCompilation.compilation_root);
  assert.equal(bundle.authority, 'candidate-artifact-generation-only-no-commit');
  assert.equal(bundle.declaration.world.authorityClass, 'candidate');
  assert.equal(bundle.declaration.world.commitRoot, undefined);
});

test('Aether projection reports and blocks semantic losses by default', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const inspection = inspectStudioWorldBodyAetherProjection(bundle);
  const codes = inspection.losses.map(loss => loss.code);
  assert.equal(codes.includes('RCL_GAP_WB_AETHER_MASS'), false);
  assert.equal(codes.includes('RCL_GAP_WB_AETHER_CHARACTER_FACETS'), false);
  assert.ok(codes.includes('RCL_GAP_WB_AETHER_VISUAL_ASSET_BINDING'));
  assert.ok(codes.includes('RCL_GAP_WB_AETHER_NETWORK_BINDING'));
  assert.throws(
    () => compileStudioWorldBodyAetherProjection(bundle),
    error => error instanceof StudioWorldBodyBridgeError && error.code === 'STUDIO_WB_AETHER_LOSSY_PROJECTION_BLOCKED',
  );
});

test('explicit lossy Aether projection executes the existing RSR, Cell, and VSR runtime', async () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const projection = compileStudioWorldBodyAetherProjection(bundle, { allowLossyProjection: true });
  const bodyIds = projection.batch.entity_ids;
  const dynamicBody = bundle.worldBody.ir.physicalBodyState.bodies.find(body => body.kind === 'dynamic');
  assert.ok(dynamicBody);
  const dynamicRow = projection.batch.rows.find(row => row.entity_id === dynamicBody.entityId);
  assert.equal(dynamicRow.fragments['spatial.body'].mass_q, dynamicBody.massGrams * 1000);
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true,
    cellCatalog: [{ id: 'cell:studio-world', center: [0, 0, 0], radius: 1_000_000, bodyIds, priority: 10 }],
    observerPosition: [0, 0, 0],
    cameraPosition: [7, 5, 9],
    focusBodyIds: bodyIds,
    causalBodyIds: bodyIds,
    maxObjects: bodyIds.length,
    width: 320,
    height: 180,
    qualityTier: 'balanced',
  });
  assert.equal(result.projectionRoot, projection.projectionRoot);
  assert.equal(result.receipt.cellStateVerified, true);
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);
  assert.equal(result.runtime.snapshot.bodies.length, bodyIds.length);
  assert.equal(result.runtime.snapshot.bodies.reduce((sum, body) => sum + body.fixtures.length, 0), bodyIds.length);
  assert.equal(result.runtime.snapshot.bodies.find(body => body.id === dynamicBody.entityId).massQ, dynamicBody.massGrams * 1000);
  assert.deepEqual(result.runtime.snapshot.characters.map(character => character.id), ['studio-character:blue', 'studio-character:red', 'subject:player']);
  assert.equal(result.runtime.snapshot.characters.find(character => character.id === 'subject:player').bodyId, 'entity:studio:avatar');
  assert.equal(result.runtime.cellState.activeCellIds.includes('cell:studio-world'), true);
  assert.equal(typeof result.runtime.projection.framePlan.frameRoot, 'string');
  assert.equal(typeof result.runtime.projection.pixelRoot, 'string');
});

test('Aether projection preserves every World Body fixture through the shared collection fragment', async () => {
  const { project, networkCompilation } = fixture({ secondaryFixture: true });
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const projection = compileStudioWorldBodyAetherProjection(bundle, { allowLossyProjection: true });
  const blue = bundle.worldBody.ir.physicalBodyState.bodies.find(body => body.id === 'studio-player-blue');
  const blueRow = projection.batch.rows.find(row => row.entity_id === blue.entityId);
  assert.equal(blue.fixtures.length, 2);
  assert.deepEqual(blueRow.fragments['spatial.fixtures'].items.map(item => item.fixture_id), [
    'studio-player-blue:proximity-sensor',
    'studio-player-blue:shape',
  ]);
  assert.equal(projection.losses.some(loss => loss.code === 'RCL_GAP_WB_AETHER_SECONDARY_FIXTURES'), false);
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true,
    cellCatalog: [{ id: 'cell:studio-world', center: [0, 0, 0], radius: 1_000_000, bodyIds: projection.batch.entity_ids }],
    observerPosition: [0, 0, 0],
    cameraPosition: [7, 5, 9],
    maxObjects: projection.batch.entity_ids.length,
    width: 320,
    height: 180,
    qualityTier: 'balanced',
  });
  const runtimeBlue = result.runtime.snapshot.bodies.find(body => body.id === blue.entityId);
  assert.deepEqual(runtimeBlue.fixtures.map(fixture => fixture.id), [
    'studio-player-blue:proximity-sensor',
    'studio-player-blue:shape',
  ]);
  assert.equal(runtimeBlue.fixtures[0].sensor, true);
  assert.equal(result.runtime.snapshot.bodies.reduce((sum, body) => sum + body.fixtures.length, 0), projection.batch.rows.reduce((sum, row) => sum + row.fragments['spatial.fixtures'].items.length, 0));
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);
});

test('Aether projection lowers verified Studio assets, joint constraints and network observer relevance', async () => {
  const { project, networkCompilation } = fixture({authoredJoints: true});
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const generatedRsr = compileRsrWorldConfig(bundle.worldBody.compilation, bundle.declaration);
  assert.deepEqual(generatedRsr.joints, bundle.worldBody.ir.physicalBodyState.joints);
  assert.deepEqual(generatedRsr.joints.map(item => item.type), ['ball', 'distance', 'hinge']);
  const generatedBlue = generatedRsr.bodies.find(item => item.id === 'studio-player-blue');
  assert.equal(generatedBlue.massQ, 1_234_567);
  assert.equal(generatedBlue.frictionQ, 410_000);
  assert.equal(generatedBlue.gravityScaleQ, 800_000);
  assert.equal(generatedBlue.allowSleep, false);
  assert.deepEqual(generatedBlue.inertiaQ, {x: 1040000, y: 1360000, z: 400000});
  assert.equal(generatedBlue.angularContactResponse, true);
  assert.deepEqual(generatedRsr.materials, bundle.worldBody.ir.physicalBodyState.materials);
  assert.equal(generatedRsr.materials.find(item => item.id === generatedBlue.fixtures[0].materialId).impactSound, 'impact.object');
  assert.deepEqual(generatedRsr.characters, bundle.worldBody.ir.physicalBodyState.characters);
  assert.deepEqual(generatedRsr.listeners, bundle.worldBody.ir.physicalBodyState.listeners);
  const asset = assetRuntime(project, 'asset:studio-network-player');
  const bodyIds = bundle.worldBody.ir.physicalBodyState.bodies.map(body => body.entityId);
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    cellCatalog: [{ id: 'cell:studio-world', center: [0, 0, 0], radius: 1_000_000, bodyIds, priority: 10 }],
    assetRuntime: asset.runtime,
    assetStreamingRequest: { maxAssets: 1, maxBytes: asset.bytes.length },
    bindNetworkObserver: true,
    observerPosition: [0, 0, 0],
    cameraPosition: [7, 5, 9],
    maxObjects: 1,
    width: 320,
    height: 180,
    qualityTier: 'balanced',
    advance_ticks: 1,
    commands: [{id: 'test:move-listener', type: 'set-listener', tick: 1, listenerId: 'listener:player', position: {x: 50, y: 1600, z: 20}}],
  });
  assert.deepEqual(result.losses, []);
  assert.equal(result.assetBindingPlan.instances.length, 2);
  assert.deepEqual(result.runtime.assetBinding.assetBindings.map(binding => binding.instanceId), [
    'world-body:entity:studio:studio-player-blue:node:studio:studio-player-blue',
    'world-body:entity:studio:studio-player-red:node:studio:studio-player-red',
  ]);
  assert.deepEqual(result.networkBinding.focusBodyIds, [
    'entity:studio:studio-player-blue',
    'entity:studio:studio-player-red',
  ]);
  assert.equal(result.runtime.cellState.relevanceView.profile.observerId, result.networkBinding.observerId);
  assert.equal(result.runtime.cellState.relevanceView.sessionId, result.networkBinding.sessionId);
  assert.ok(result.batch.fragment_ids.includes('spatial.joints'));
  const joints = result.runtime.snapshot.joints;
  assert.deepEqual(joints.map(joint => [joint.type, joint.bodyA, joint.bodyB]), ['ball', 'distance', 'hinge'].map(type => [type, 'entity:studio:studio-player-blue', 'entity:studio:studio-player-red']));
  assert.equal(joints.find(joint => joint.type === 'distance').restLength, 25);
  assert.ok(joints.find(joint => joint.type === 'distance').lastForce > 0);
  assert.equal(joints.find(joint => joint.type === 'ball').enabled, false);
  assert.deepEqual(joints.find(joint => joint.type === 'hinge').axis, {x: 1000000, y: 0, z: 0});
  assert.equal(result.receipt.runtimeRoots.rsr_joint_root, result.runtime.snapshot.jointRoot);
  assert.ok(result.batch.fragment_ids.includes('spatial.materials'));
  assert.ok(result.batch.fragment_ids.includes('spatial.listeners'));
  const body = result.runtime.snapshot.bodies.find(item => item.id === 'entity:studio:studio-player-blue');
  const blueInstance = result.assetBindingPlan.instances.find(item => item.bodyId === body.id);
  const blueAsset = result.runtime.assetBinding.assetBindings.find(item => item.instanceId === blueInstance.instanceId);
  const sceneNodes = result.runtime.projection.scene.nodes;
  const attachment = sceneNodes.find(node => node.id === blueAsset.attachment.nodeId);
  const rsrNode = sceneNodes.find(node => node.id === attachment.parentId);
  assert.equal(attachment.parentId, `body:${body.id}`);
  assert.equal(blueAsset.payloadRoot, blueInstance.payloadRoot);
  const movedPosition = [body.position.x / 1000, body.position.y / 1000, body.position.z / 1000];
  assert.deepEqual(rsrNode.transform.translation, movedPosition);
  const initialPosition = blueInstance.placementQ.positionMm;
  assert.notDeepEqual(movedPosition, [initialPosition.x / 1000, initialPosition.y / 1000, initialPosition.z / 1000]);
  assert.ok(sceneNodes.some(node => node.parentId === attachment.id && blueAsset.nodeIds.includes(node.id)));
  assert.equal(body.massQ, 1234567);
  assert.equal(body.frictionQ, 410000);
  assert.equal(body.gravityScaleQ, 800000);
  assert.equal(body.fixedRotation, true);
  assert.equal(body.allowSleep, false);
  assert.deepEqual(result.batch.rows.find(row => row.entity_id === body.id).fragments['spatial.body'].inertia_q, generatedBlue.inertiaQ);
  assert.deepEqual(body.inertiaQ, generatedBlue.inertiaQ);
  assert.equal(result.batch.rows.find(row => row.entity_id === body.id).fragments['spatial.body'].angular_contact_response, true);
  assert.equal(body.angularContactResponse, true);
  const alteredContact = result.runtime.snapshot.bodies.map(item => item.id === body.id ? {...item, angularContactResponse:false} : item);
  assert.equal(verifyStudioWorldBodyAetherProjection({...result, runtime:{...result.runtime, snapshot:{...result.runtime.snapshot,bodies:alteredContact}}}), false);
  const material = result.runtime.snapshot.materials.find(item => item.id === body.fixtures[0].materialId);
  assert.equal(material.frictionQ, 620000);
  assert.equal(material.impactSound, 'impact.object');
  assert.deepEqual(result.runtime.snapshot.listeners.find(listener => listener.id === 'listener:player').position, {x: 50, y: 1600, z: 20});
  assert.equal(result.receipt.losses.length, 0);
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);
  const editedBodies = result.runtime.snapshot.bodies.map(item => item.id === body.id ? {...item, inertiaQ: {...item.inertiaQ, x: 1}} : item);
  assert.equal(verifyStudioWorldBodyAetherProjection({...result, runtime: {...result.runtime, snapshot: {...result.runtime.snapshot, bodies: editedBodies}}}), false);
  const editedJoints = joints.map(joint => joint.type === 'distance' ? {...joint, restLength: joint.restLength + 1} : joint);
  assert.equal(verifyStudioWorldBodyAetherProjection({...result, runtime: {...result.runtime, snapshot: {...result.runtime.snapshot, joints: editedJoints}}}), false);
  const editedMaterials = result.runtime.snapshot.materials.map(item => item.id === material.id ? {...item, frictionQ: item.frictionQ + 1} : item);
  assert.equal(verifyStudioWorldBodyAetherProjection({...result, runtime: {...result.runtime, snapshot: {...result.runtime.snapshot, materials: editedMaterials}}}), false);
  const misplacedNodes = sceneNodes.map(node => node.id === attachment.id ? {...node, parentId: 'ground'} : node);
  const alteredRuntime = {...result.runtime, projection: {...result.runtime.projection, scene: {...result.runtime.projection.scene, nodes: misplacedNodes}}};
  assert.equal(verifyStudioWorldBodyAetherProjection({...result, runtime: alteredRuntime}), false);
  asset.runtime.release(result.runtime.assetBinding.receipt.leasedAssetIds);
  asset.runtime.evict(result.runtime.assetBinding.receipt.leasedAssetIds);
});

test('Aether projection receipt tampering is detected', async () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const projection = compileStudioWorldBodyAetherProjection(bundle, { allowLossyProjection: true });
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true,
    cellCatalog: [{ id: 'cell:studio-world', center: [0, 0, 0], radius: 1_000_000, bodyIds: projection.batch.entity_ids }],
    observerPosition: [0, 0, 0],
    cameraPosition: [7, 5, 9],
    maxObjects: projection.batch.entity_ids.length,
    width: 160,
    height: 96,
    qualityTier: 'economy',
  });
  const tampered = structuredClone(result);
  tampered.receipt.runtimeRoots.vsr_frame_root = '0'.repeat(64);
  assert.equal(verifyStudioWorldBodyAetherProjection(tampered), false);
});

test('Aether reports its per-body character limit while the RSR config preserves both controllers', () => {
  const {session} = createStudioNetworkWorld();
  const source = session.project.spatial3d.worlds[session.project.spatial3d.active_world_id].characters
    .find(character => character.bodyId === 'studio-player-blue');
  session.spatialUpsertCharacter({...source, id: 'character:alternate-blue'});
  const bundle = compileStudioWorldBodyCandidate(session.project);
  const config = compileRsrWorldConfig(bundle.worldBody.compilation, bundle.declaration);
  assert.equal(config.characters.filter(character => character.bodyId === source.bodyId).length, 2);
  const loss = inspectStudioWorldBodyAetherProjection(bundle).losses.find(item => item.code === 'RCL_GAP_WB_AETHER_CHARACTER_FACETS');
  assert.deepEqual(loss.characters.map(character => character.characterId).sort(), [source.id, 'character:alternate-blue'].sort());
});

test('Aether can load a Studio project’s embedded GLB through the sealed World Body asset binding', async () => {
  const { project } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project);
  const bodyIds = bundle.worldBody.ir.physicalBodyState.bodies.map(body => body.entityId);
  const sourceAssetId = 'asset:studio-network-player';
  const sourceAsset = project.assets.registry[sourceAssetId];
  const sourceFile = sourceAsset.files.find(file => file.mime === 'model/gltf-binary');
  const options = {cellCatalog: [{id: 'cell:studio-world', center: [0, 0, 0], radius: 100, bodyIds}], width: 192, height: 108};
  const projection = await projectStudioWorldBodyCandidateToRealityCell(bundle, {...options, studioProject: project});
  assert.deepEqual(projection.losses, []);
  assert.deepEqual(projection.runtime.cellState.assetStreaming.requestedAssetIds, [sourceAssetId]);
  assert.deepEqual(projection.runtime.assetBinding.receipt.readyAssetIds, [sourceAssetId]);
  assert.equal(projection.assetBindingPlan.instances.length, 2);
  assert.ok(projection.runtime.assetBinding.assetBindings.every(item => item.payloadRoot === sourceFile.sha256));
  const assetNodeIds = new Set(projection.runtime.assetBinding.assetBindings.flatMap(binding => binding.nodeIds));
  assert.ok(projection.runtime.projection.framePlan.drawPackets.some(packet => assetNodeIds.has(packet.nodeId)));
  assert.equal(verifyStudioWorldBodyAetherProjection(projection), true);

  const unrelated = {...project, project_root: '0'.repeat(64)};
  await assert.rejects(projectStudioWorldBodyCandidateToRealityCell(bundle, {...options, studioProject: unrelated}), {
    code: 'STUDIO_WB_AETHER_EMBEDDED_PROJECT_MISMATCH',
  });
  const tampered = structuredClone(project);
  const invalidFile = tampered.assets.registry[sourceAssetId].files.find(file => file.mime === 'model/gltf-binary');
  const bytes = Buffer.from(invalidFile.embedded_base64, 'base64');
  bytes[bytes.length - 1] ^= 1;
  invalidFile.embedded_base64 = bytes.toString('base64');
  await assert.rejects(projectStudioWorldBodyCandidateToRealityCell(bundle, {...options, studioProject: tampered}), {
    code: 'STUDIO_WB_AETHER_EMBEDDED_ASSET_INVALID',
  });
});

test('Studio clock and solver settings reach both generated RSR and Aether', async () => {
  const {project} = fixture();
  const world = project.spatial3d.worlds[project.spatial3d.active_world_id];
  const settings = {
    stepHz: 75, floorY: -310, gravity: {x: 100, y: -6400, z: 250}, velocityIterations: 9,
    positionIterations: 7, maxSubsteps: 13, broadPhaseCellSize: 1800, contactPersistenceDistance: 28,
  };
  Object.assign(world, settings);
  const bundle = compileStudioWorldBodyCandidate(sealUnifiedProject(project));
  const {stepHz, gravity, ...rootedSettings} = settings;
  assert.deepEqual(bundle.worldBody.ir.physicalBodyState.worldSettings, {...rootedSettings, gravityMmPerSecondSquared: gravity});
  assert.equal(bundle.worldBody.ir.temporalPresentationState.clock.tickHz, stepHz);
  const generated = compileRsrWorldConfig({ir: bundle.worldBody.ir});
  const damaged = structuredClone(bundle);
  damaged.declaration.world.solver.velocityIterations++;
  assert.equal(verifyStudioWorldBodyCandidate(damaged), false);
  const projection = compileStudioWorldBodyAetherProjection(bundle, {allowLossyProjection: true});
  const runtime = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true,
    cellCatalog: [{id: 'cell:studio-world', center: [0, 0, 0], radius: 1_000_000, bodyIds: projection.batch.entity_ids}],
    width: 160, height: 96,
  });
  for (const [key, value] of Object.entries(settings)) {
    assert.deepEqual(generated[key], value);
    assert.deepEqual(runtime.runtime.snapshot[key], value);
  }
  assert.equal(runtime.worldSettings.step_hz, 75);
  assert.equal(verifyStudioWorldBodyAetherProjection(runtime), true);
  const explicit = compileStudioWorldBodyAetherProjection(bundle, {allowLossyProjection: true, step_hz: 59.94});
  assert.equal(explicit.worldSettings.step_hz, '59.94');
  assert.notEqual(explicit.projectionRoot, projection.projectionRoot);
});

test('Studio convex, heightfield and zero-length capsule fixtures remain executable through World Body', async () => {
  const {project} = fixture();
  const world = project.spatial3d.worlds[project.spatial3d.active_world_id];
  const convex = {
    type: 'convex', vertices: [{x: -350, y: -250, z: -350}, {x: 350, y: -250, z: -350}, {x: 0, y: -250, z: 350}, {x: 0, y: 450, z: 0}],
    indices: [0, 2, 1, 0, 1, 3, 1, 2, 3, 2, 0, 3],
  };
  const heightfield = {type: 'heightfield', columns: 2, rows: 3, sampleSpacing: 500, heights: [0, 0, 100, 100, 200, 200]};
  const capsule = {type: 'capsule', radius: 300, halfHeight: 0};
  const shapes = {'crate-a': convex, pillar: heightfield, avatar: capsule};
  for (const [id, shape] of Object.entries(shapes)) world.bodies.find(body => body.id === id).fixtures[0].shape = shape;
  const pillar = world.bodies.find(body => body.id === 'pillar');
  pillar.kind = 'kinematic';
  pillar.fixedRotation = true;
  const bundle = compileStudioWorldBodyCandidate(sealUnifiedProject(project));
  assert.equal(verifyStudioWorldBodyCandidate(bundle), true);
  const generated = compileRsrWorldConfig({ir: bundle.worldBody.ir}, bundle.declaration);
  const projection = compileStudioWorldBodyAetherProjection(bundle, {allowLossyProjection: true});
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true, advance_ticks: 1,
    cellCatalog: [{id: 'cell:studio-world', center: [0, 0, 0], radius: 1000000, bodyIds: projection.batch.entity_ids}],
    maxObjects: projection.batch.entity_ids.length, width: 160, height: 96,
  });
  for (const [id, shape] of Object.entries(shapes)) {
    assert.deepEqual(generated.bodies.find(body => body.id === id).fixtures[0].shape, shape);
    assert.deepEqual(result.runtime.snapshot.bodies.find(body => body.id === `entity:studio:${id}`).fixtures[0].shape, shape);
  }
  assert.equal(generated.bodies.find(body => body.id === 'pillar').fixedRotation, true);
  assert.equal(result.runtime.snapshot.tick, 1);
  assert.equal(result.runtime.projection.frameVerified, true);
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);

  const damaged = structuredClone(bundle.worldBody.ir);
  damaged.physicalBodyState.bodies.find(body => body.id === 'pillar').fixtures[0].shape.heightsMm.pop();
  damaged.physicalBodyState.bodies.find(body => body.id === 'crate-a').fixtures[0].shape.indices[0] = 99;
  const errors = validateWorldBodyIR(damaged).errors.map(error => error.code);
  assert.ok(errors.includes('WBIR_HEIGHTFIELD_SAMPLES_INVALID'));
  assert.ok(errors.includes('WBIR_CONVEX_INDICES_INVALID'));
});

test('Studio one-way collision rules let rising bodies pass and catch downward bodies after projection', async () => {
  const {project} = fixture();
  const world = project.spatial3d.worlds[project.spatial3d.active_world_id];
  world.gravity = {x: 0, y: 0, z: 0};
  world.floorY = -100000;
  const rule = {normal: {x: 0, y: 1000000, z: 0}, minApproachSpeed: 40, skin: 30};
  const platform = world.bodies.find(body => body.id === 'pillar');
  platform.position = {x: 0, y: 1000, z: 0};
  platform.fixtures[0].shape = {type: 'box', halfExtents: {x: 1200, y: 100, z: 1200}};
  platform.fixtures[0].oneWay = rule;
  for (const [id, x, y, vy] of [['crate-a', -500, 600, 30000], ['orb', 500, 1400, -30000]]) {
    const body = world.bodies.find(candidate => candidate.id === id);
    body.position = {x, y, z: 0};
    body.velocity = {x: 0, y: vy, z: 0};
    body.fixtures[0].shape = {type: 'sphere', radius: 100};
  }
  const bundle = compileStudioWorldBodyCandidate(sealUnifiedProject(project));
  const generated = compileRsrWorldConfig({ir: bundle.worldBody.ir}, bundle.declaration);
  assert.deepEqual(generated.bodies.find(body => body.id === 'pillar').fixtures[0].oneWay, rule);
  const projection = compileStudioWorldBodyAetherProjection(bundle, {allowLossyProjection: true});
  const result = await projectStudioWorldBodyCandidateToRealityCell(bundle, {
    allowLossyProjection: true, advance_ticks: 3,
    cellCatalog: [{id: 'cell:studio-world', center: [0, 0, 0], radius: 1000000, bodyIds: projection.batch.entity_ids}],
    maxObjects: projection.batch.entity_ids.length, width: 160, height: 96,
  });
  const snapshot = result.runtime.snapshot;
  const body = id => snapshot.bodies.find(item => item.id === `entity:studio:${id}`);
  assert.deepEqual(body('pillar').fixtures[0].oneWay, rule);
  assert.ok(body('crate-a').position.y > 1600);
  assert.ok(body('orb').position.y > 1050);
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);
});

test('closed asset-kind lowering and 2D transform preservation are explicit', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const assetMapping = bundle.sidecar.asset_mappings.find(item => item.source_asset_id === 'asset:studio-network-player');
  assert.equal(assetMapping.source_kind, 'model-3d');
  assert.equal(assetMapping.world_body_kind, 'mesh');
  assert.match(assetMapping.mapping_reason, /lowered/);
  const blue = bundle.sidecar.body_bindings.find(item => item.source_body_id === 'studio-player-blue');
  assert.deepEqual(blue.source_scene_transform, { x: -250, y: -120, rotation_mdeg: 0, scale_x_milli: 1000, scale_y_milli: 1000 });
  const blueEntity = bundle.declaration.entities.find(item => item.physical.bodyId === 'studio-player-blue');
  assert.deepEqual(blueEntity.visual.offset.positionMm, { x: 0, y: 0, z: 0 });
  assert.equal(bundle.sidecar.mapping_policy.source_scene_2d_transform, 'preserved-only-not-converted-to-3d');
});

test('default temporal policy is visible as a reviewable gap', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  assert.equal(bundle.declaration.entities[0].temporal.mode, 'hold');
  assert.ok(bundle.manifest.gaps.some(gap => gap.includes('temporal presentation policy')));
});

test('tampering with generated content invalidates the candidate bundle', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const tampered = structuredClone(bundle);
  tampered.worldBody.artifacts[0].content += 'tampered';
  assert.equal(verifyStudioWorldBodyCandidate(tampered), false);
});

test('tampering with the declaration cannot be detached from its generated compilation', () => {
  const { project, networkCompilation } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project, { networkCompilation });
  const tampered = structuredClone(bundle);
  tampered.declaration.world.revision = 99;
  assert.equal(verifyStudioWorldBodyCandidate(tampered), false);
});

test('network compilation is optional but its absence remains an explicit gap', () => {
  const { project } = fixture();
  const bundle = compileStudioWorldBodyCandidate(project);
  assert.equal(verifyStudioWorldBodyCandidate(bundle), true);
  assert.equal(bundle.sidecar.network.supplied, false);
  assert.ok(bundle.manifest.gaps.some(gap => gap.includes('network compilation was not supplied')));
});


test('network compilation roots are verified before ingress', () => {
  const { project, networkCompilation } = fixture();
  const tampered = structuredClone(networkCompilation);
  tampered.compilation_root = '0'.repeat(64);
  assert.throws(
    () => createWorldBodyDeclarationFromStudioProject(project, { networkCompilation: tampered }),
    error => error instanceof StudioWorldBodyBridgeError && error.code === 'STUDIO_WB_NETWORK_COMPILATION_INVALID',
  );
});

test('unsupported Studio asset kinds do not silently enter World Body IR', () => {
  const { project, networkCompilation } = fixture();
  const tampered = structuredClone(project);
  tampered.assets.registry['asset:studio-network-player'].kind = 'mystery-3d-container';
  assert.throws(
    () => createWorldBodyDeclarationFromStudioProject(tampered, { networkCompilation }),
    error => error instanceof StudioWorldBodyBridgeError && error.code === 'STUDIO_WB_ASSET_KIND_UNSUPPORTED',
  );
});

test('missing active world is a hard ingress error', () => {
  const { project } = fixture();
  const tampered = structuredClone(project);
  tampered.spatial3d.active_world_id = 'world:missing';
  assert.throws(
    () => createWorldBodyDeclarationFromStudioProject(tampered),
    error => error instanceof StudioWorldBodyBridgeError && error.code === 'STUDIO_WB_ACTIVE_WORLD_MISSING',
  );
});
