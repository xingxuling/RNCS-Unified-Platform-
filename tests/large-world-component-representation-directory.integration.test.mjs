import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';
import {
  UNIVERSAL_ART_ASSET_COMPONENT_REPRESENTATION_DIRECTORY_FORMAT,
  executeUniversalArtAssetComponentRepresentationImport,
  createUniversalArtAssetComponentAssembly,
  createUniversalArtAssetComponentGraph,
  createUniversalArtAssetGenome,
  createLargeWorldRuntime,
  createLargeWorldSpatialGlbBundle,
  executeUniversalArtAssetComponentGraph,
  lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory,
  verifyUniversalArtAssetComponentRepresentationDirectory,
  verifyUniversalArtAssetComponentRepresentationImport
} from '@taowind/large-world-runtime';
import {AssetProviderAdapter, createAssetProviderManifest, createVfxReferenceProvider, generateAnimationClips, generateMesh3d, generatePbrTexturePack, generateSkeletonRig} from '@taowind/reality-asset-genesis-fabric';
import {
  VSRSpatialAssetStreamer,
  compileSpatialFrame,
  composeSpatialSceneFragments,
  lowerVsrParticleEmitterToSpatialScene,
  renderSpatialReference,
  resolveSpatialAssetStreaming,
  verifyVsrCurveSpatialScene,
  verifySpatialAssetStreamingReceipt,
  verifySpatialSceneCompositionReceipt
} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {decodeGltfImageToSpatialTexture, importGlbToSpatialScene, verifyGltfImportReceipt} from '@taowind/visual-state-runtime/gltf-asset';
import {decodePng} from '@taowind/visual-state-runtime/backend-canvas';
import {compileStudioWorldBodyCandidate} from '@taowind/world-body-studio-bridge';
import {createWorldBodyEventRuntime} from '@taowind/world-body-ir/event-runtime';
import {createStudioNetworkWorld} from '../examples/studio-authored-network-world-v03/project.mjs';
import {createUrrfVsrArtAssetImportBinding, createUrrfVsrArtAssetSpatialImportBinding, createWorldBodyVfxDeliveryProvider, projectUrrfVsrVfxEventFrame} from '../packages/integration/urrf-vsr-art-asset-bridge/src/index.mjs';

const root = letter => letter.repeat(64);

function createFixture({validMesh = false, includeBlade = false, includeAnimation = false, includeMaterialComponent = false, includeRibbon = false, includeFlipbook = false, includeVolume = false, pbrMesh = false} = {}) {
  const rootGenome = createUniversalArtAssetGenome({
    asset_profile: 'character',
    asset_kind: 'character-3d',
    quality_tier: 'AAA',
    description: '可挂载粒子特效的空间角色。',
    seed: 'component-representation-directory-root',
    target_platforms: ['desktop', 'web']
  });
  const specs = [
    {
      component_id: 'body',
      role: 'body',
      asset_profile: 'character',
      asset_kind: 'character-3d',
      description: '空间角色身体。',
      seed: 'component-representation-directory-body',
      representation_kind: 'mesh',
      representation_profile: 'skinned-pbr'
    },
    ...(includeBlade ? [{
      component_id: 'blade',
      role: 'equipment-blade',
      asset_profile: 'prop',
      asset_kind: 'prop-3d',
      description: '空间角色装备网格。',
      seed: 'component-representation-directory-blade',
      representation_kind: 'mesh',
      representation_profile: 'rigid-pbr',
      depends_on: ['body'],
      transform_mm: [1400, 0, 0]
    }] : []),
    ...(includeAnimation ? [{
      component_id: 'motion',
      role: 'character-animation',
      asset_profile: 'character',
      asset_kind: 'character-3d',
      description: '空间角色动作表示。',
      seed: 'component-representation-directory-motion',
      representation_kind: 'animation',
      representation_profile: 'humanoid-clips',
      depends_on: ['body'],
      transform_mm: [0, 0, 0]
    }] : []),
    ...(includeMaterialComponent ? [{
      component_id: 'surface-material',
      role: 'surface-material',
      asset_profile: 'prop',
      asset_kind: 'prop-3d',
      description: '独立四通道表面材质。',
      seed: 'component-representation-directory-material',
      representation_kind: 'material',
      representation_profile: 'pbr-texture-pack'
    }] : []),
    ...(includeRibbon ? [{
      component_id: 'ribbon',
      role: 'impact-trail',
      asset_profile: 'vfx',
      asset_kind: 'vfx-3d',
      description: '空间命中特效轨迹。',
      seed: 'component-representation-directory-ribbon',
      representation_kind: 'curve',
      representation_profile: 'urrf.vfx.curve.ribbon.v0.1',
      depends_on: ['body'],
      transform_mm: [0, 1200, 0]
    }] : []),
    ...(includeFlipbook ? [{
      component_id: 'impact-flipbook',
      role: 'impact-flash',
      asset_profile: 'vfx',
      asset_kind: 'vfx-3d',
      description: '空间命中特效逐帧图集。',
      seed: 'component-representation-directory-flipbook',
      representation_kind: 'flipbook',
      representation_profile: 'urrf.vfx.flipbook.rgba8.v0.1',
      depends_on: ['body']
    }] : []),
    ...(includeVolume ? [{
      component_id: 'vfx-cloud',
      role: 'impact-volume',
      asset_profile: 'vfx',
      asset_kind: 'vfx-3d',
      description: '空间命中特效密度场。',
      seed: 'component-representation-directory-volume',
      representation_kind: 'volume',
      representation_profile: 'urrf.vfx.volume.sparse-grid.v0.1',
      depends_on: ['body']
    }] : []),
    {
      component_id: 'sparks',
      role: 'impact-particles',
      asset_profile: 'vfx',
      asset_kind: 'vfx-3d',
      description: '空间命中粒子。',
      seed: 'component-representation-directory-sparks',
      representation_kind: 'particle',
      representation_profile: 'impact-burst',
      depends_on: ['body'],
      transform_mm: [0, 1200, 0]
    }
  ];
  const genomes = Object.fromEntries(specs.map(spec => [spec.component_id, createUniversalArtAssetGenome({
    asset_profile: spec.asset_profile,
    asset_kind: spec.asset_kind,
    quality_tier: 'AAA',
    description: spec.description,
    seed: spec.seed
  })]));
  const graph = createUniversalArtAssetComponentGraph({
    genome: rootGenome,
    composition_id: 'component-graph:representation-directory-integration',
    scene_id: 'scene:representation-directory-integration',
    components: specs.map(spec => ({...spec, genome: genomes[spec.component_id]}))
  });
  const outputRoles = ['mesh-glb', 'pbr-texture-pack', 'rig-candidate', 'animation-clips'];
  const manifest = createAssetProviderManifest({
    id: 'provider:test:component-representation-directory',
    name: 'Component Representation Directory Fixture',
    version: '0.1.0',
    providerType: 'multi-family-test',
    capabilities: [
      'asset.generate.3d.production',
      'asset.generate.mesh',
      'asset.generate.pbr',
      'asset.rig.predict',
      'asset.pose.initial',
      'asset.generate.skeleton-rig',
      'asset.generate.animation-clips'
    ],
    capability_descriptors: [
      {capability_id: 'asset.generate.3d.production', outputs: outputRoles, quality_tier: 'PRODUCTION'},
      {capability_id: 'asset.generate.mesh', outputs: ['mesh-glb'], quality_tier: 'PRODUCTION'},
      {capability_id: 'asset.generate.pbr', outputs: ['pbr-texture-pack'], quality_tier: 'PRODUCTION'},
      {capability_id: 'asset.rig.predict', outputs: ['rig-candidate'], quality_tier: 'PRODUCTION'},
      {capability_id: 'asset.pose.initial', outputs: ['animation-clips'], quality_tier: 'PRODUCTION'}
    ],
    inputFormats: ['ragf.asset-genome.v0.3'],
    outputFormats: ['model/gltf-binary', 'image/png', 'application/json'],
    executionMode: 'local',
    hardwareRequirements: {cpu: 'any', ram: 'any', gpu: 'none', vram: 'none', accelerator: 'none'},
    license: {status: 'VERIFIED', identifier: 'Apache-2.0'},
    runtimeStatus: 'READY',
    upstream: {url: 'https://taowind.company', revision: 'component-representation-directory-integration'},
    metadata: {quality_tier: 'PRODUCTION', component_graph_fixture: true}
  });
  const validMeshPayloadByComponent = validMesh ? (() => {
    if (pbrMesh) {
      return Object.fromEntries(specs.map(spec => {
        const ragfGenome = genomes[spec.component_id].ragf_genome;
        const pbr = generatePbrTexturePack({genome: ragfGenome, variant: 'standard'});
        return [spec.component_id, generateMesh3d({genome: ragfGenome, variant: 'standard', lod: 0, pbr}).glb];
      }));
    }
    const runtime = createLargeWorldRuntime({worldId: 'world:component-representation-directory-glb', seed: 'seed:component-representation-directory-glb', width: 5, depth: 5, chunkSize: 64, sampleResolution: 8, loadRadius: 1, maxActiveChunks: 9});
    runtime.observe({x: 0, z: 0});
    const active = runtime.listActiveChunks();
    const selection = runtime.selectActiveRepresentationPortfolios({quality_by_chunk: Object.fromEntries(active.map(chunk => [chunk.chunk_id, 'STANDARD']))});
    const scene = runtime.createSpatialScene({selection, scene_id: 'component-representation-directory-glb-scene'});
    const bundle = createLargeWorldSpatialGlbBundle(scene);
    const payload = bundle.assets.find(asset => asset.record.metadata.lod === 0).payload;
    return Object.fromEntries(specs.map(spec => [spec.component_id, payload]));
  })() : {};
  const provider = new AssetProviderAdapter(manifest, {
    runner: ({operation, input}) => {
      const componentId = input.component_context?.component_id;
      const ragfGenome = (genomes[componentId] ?? rootGenome).ragf_genome;
      const componentOutputs = componentId === 'blade' ? ['mesh-glb', 'pbr-texture-pack'] : outputRoles;
      const files = componentOutputs.flatMap(role => {
        if (role === 'pbr-texture-pack' && pbrMesh) {
          const pbr = generatePbrTexturePack({genome: ragfGenome, variant: 'standard'});
          const channelFiles = pbr.files.map(file => ({
            name: `${operation}/pbr/${file.name}`,
            path: `${operation}/pbr/${file.name}`,
            role: file.role,
            format: file.mime,
            mime: file.mime,
            base64: Buffer.from(file.buffer).toString('base64')
          }));
          if (componentId !== 'surface-material') return channelFiles;
          const metadata = Buffer.from(JSON.stringify(pbr.metadata), 'utf8');
          return [...channelFiles, {
            name: `${operation}/pbr/material.json`,
            path: `${operation}/pbr/material.json`,
            role: 'pbr-material-metadata',
            format: 'application/json',
            mime: 'application/json',
            base64: metadata.toString('base64')
          }];
        }
        if (pbrMesh && role === 'rig-candidate') {
          const payload = Buffer.from(JSON.stringify(generateSkeletonRig({genome: ragfGenome, variant: 'standard'})), 'utf8');
          return [{name: `${operation}/rig/skeleton-rig.json`, path: `${operation}/rig/skeleton-rig.json`, role, format: 'application/json', mime: 'application/json', base64: payload.toString('base64')}];
        }
        if (pbrMesh && role === 'animation-clips') {
          const payload = Buffer.from(JSON.stringify(generateAnimationClips({genome: ragfGenome, variant: 'standard'})), 'utf8');
          return [{name: `${operation}/rig/animation-clips.json`, path: `${operation}/rig/animation-clips.json`, role, format: 'application/json', mime: 'application/json', base64: payload.toString('base64')}];
        }
        const meshPayload = role === 'mesh-glb' ? validMeshPayloadByComponent[componentId] : null;
        const mesh = role === 'mesh-glb' && meshPayload !== null && meshPayload !== undefined;
        const payload = mesh ? meshPayload : Buffer.from(`${input.asset_id}:${componentId}:${role}`);
        return [{
          name: `${operation}/${role}.${mesh ? 'glb' : 'json'}`,
          path: `${operation}/${role}.${mesh ? 'glb' : 'json'}`,
          role,
          format: mesh ? 'model/gltf-binary' : 'application/json',
          mime: mesh ? 'model/gltf-binary' : 'application/json',
          base64: Buffer.from(payload).toString('base64')
        }];
      });
      return {
        asset_id: input.asset_id,
        format: 'component-representation-directory-provider-output',
        outputs: componentOutputs,
        files,
        generator_version: 'component-representation-directory-provider-fixture',
        seed: input.seed,
        evidence: {provider_success: true}
      };
    }
  });
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'urrf-component-representation-directory-'));
  const vfxProvider = createVfxReferenceProvider();
  const run = executeUniversalArtAssetComponentGraph({
    graph,
    componentGenomes: genomes,
    providersByComponent: Object.fromEntries(graph.components.map(component => [
      component.component_id, ['particle', 'curve', 'flipbook', 'volume'].includes(component.representation.kind) ? vfxProvider : provider
    ])),
    outDir
  });
  const assembly = createUniversalArtAssetComponentAssembly({
    graph,
    execution: run.execution,
    componentExecutions: run.componentExecutions,
    scene_id: 'scene:representation-directory-integration',
    world_id: 'world:representation-directory-integration'
  });
  return {graph, run, assembly};
}

test('component representation directory is consumed by real VSR streaming and keeps RSR deferred', async () => {
  const {assembly} = createFixture();
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  assert.equal(directory.format, UNIVERSAL_ART_ASSET_COMPONENT_REPRESENTATION_DIRECTORY_FORMAT);
  assert.equal(directory.status, 'CANDIDATE_REPRESENTATION_DIRECTORY_READY');
  assert.equal(verifyUniversalArtAssetComponentRepresentationDirectory(directory, {assembly}).valid, true);

  const catalog = directory.vsr_catalog.assets;
  assert.deepEqual([...new Set(catalog.map(asset => asset.kind))].sort(), ['animation', 'material', 'mesh', 'other', 'texture']);
  const totalBytes = catalog.reduce((sum, asset) => sum + asset.byteLength, 0);
  const resolved = resolveSpatialAssetStreaming(catalog, {
    activeCellIds: directory.representations.map(entry => entry.component_id),
    requestedAssetIds: catalog.map(asset => asset.id),
    maxAssets: catalog.length,
    maxBytes: totalBytes,
    lease: false
  });
  assert.equal(resolved.catalogRoot, directory.vsr_catalog.catalog_root);
  assert.deepEqual(resolved.missingAssetIds, []);
  assert.deepEqual(resolved.deferredAssetIds, []);

  const streamer = new VSRSpatialAssetStreamer(catalog, asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path)));
  const receipt = await streamer.acquire({
    activeCellIds: directory.representations.map(entry => entry.component_id),
    requestedAssetIds: catalog.map(asset => asset.id),
    maxAssets: catalog.length,
    maxBytes: totalBytes,
    lease: false
  });
  assert.equal(verifySpatialAssetStreamingReceipt(receipt), true);
  assert.deepEqual(receipt.failedAssetIds, []);
  assert.deepEqual(receipt.blockedAssetIds, []);
  assert.deepEqual([...receipt.readyAssetIds].sort(), catalog.map(asset => asset.id).sort());
  assert.equal(directory.representations.every(entry => entry.consumer_mapping.vsr.direct_import_status === 'NOT_EXECUTED'), true);
  assert.equal(directory.rsr_observation_inputs.every(input => input.execution_status === 'NOT_EXECUTED' && input.candidate_creation === 'DEFERRED_TO_RSR'), true);

  const rsr = await import('@taowind/reality-simulation-runtime/representation-observation');
  const reference = directory.representation_refs.find(candidate => candidate.representation_kind === 'mesh');
  assert.ok(reference);
  const observation = rsr.createRepresentationObservationCandidate({
    reference,
    observation: {kind: 'bounds', data: {directory_root: directory.directory_root}}
  });
  assert.equal(rsr.verifyRepresentationObservationCandidate(observation), true);
  assert.equal(observation.reconstruction_candidate, null);
  assert.equal(observation.canonical_state_proposal, null);
});

test('component representation directory schema is strict about consumer mappings', () => {
  const {assembly} = createFixture();
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const schema = JSON.parse(fs.readFileSync(new URL('../packages/world/large-world-runtime/schemas/universal-art-asset-component-representation-directory.v0.1.schema.json', import.meta.url), 'utf8'));
  const validate = new Ajv2020({strict: false, allErrors: true}).compile(schema);
  assert.equal(validate(directory), true, JSON.stringify(validate.errors));
  const escalated = structuredClone(directory);
  escalated.authoritative = true;
  assert.equal(validate(escalated), false);
  const coerced = structuredClone(directory);
  coerced.representations.find(entry => entry.representation_kind === 'particle').consumer_mapping.vsr.catalog_kind = 'mesh';
  assert.equal(verifyUniversalArtAssetComponentRepresentationDirectory(coerced, {assembly}).valid, false);
});

test('component representation import executes a verified VSR mesh handler and fails on stale bytes', async () => {
  const {assembly} = createFixture({validMesh: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const importers = {
      mesh: {
        handler_id: 'vsr.gltf-import',
        compile: ({entry, assets, payloads}) => {
        const meshAsset = assets.find(asset => asset.kind === 'mesh' && asset.format === 'model/gltf-binary');
        assert.ok(meshAsset);
        const imported = importGlbToSpatialScene(payloads.get(meshAsset.id), {
          sceneId: `component-vsr-import-${entry.component_id}`,
          sourceRoot: entry.representation_root
        });
        return {
          status: 'EXECUTED',
          receipt: imported.receipt,
          output_root: imported.receipt.sceneRoot,
          metrics: {
            mesh_count: imported.receipt.meshCount,
            material_count: imported.receipt.materialCount,
            animation_count: imported.receipt.animationCount
          },
          consumed_asset_ids: [meshAsset.id],
          deferred_asset_ids: assets.filter(asset => asset.id !== meshAsset.id).map(asset => asset.id)
        };
      },
      verify: ({result}) => verifyGltfImportReceipt(result.receipt)
    }
  };
  const executed = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['body'],
    loadAsset,
    importers
  });
  assert.equal(executed.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(executed.summary.executed_count, 1);
  assert.equal(executed.entries[0].status, 'EXECUTED');
  assert.equal(executed.entries[0].verification_status, 'HANDLER_VERIFIED');
  assert.equal(executed.entries[0].resource_coverage_status, 'PARTIAL');
  assert.equal(executed.entries[0].consumed_asset_ids.length, 1);
  assert.equal(executed.entries[0].deferred_asset_ids.length, executed.entries[0].resource_ids.length - 1);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(executed, {directory}).valid, true);
  const schema = JSON.parse(fs.readFileSync(new URL('../packages/world/large-world-runtime/schemas/universal-art-asset-component-representation-import-execution.v0.1.schema.json', import.meta.url), 'utf8'));
  const validate = new Ajv2020({strict: false, allErrors: true}).compile(schema);
  assert.equal(validate(executed), true, JSON.stringify(validate.errors));

  const tamperedAssetId = directory.vsr_catalog.assets.find(asset => asset.metadata.component_id === 'body').id;
  const failed = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['body'],
    loadAsset: asset => {
      const bytes = Buffer.from(loadAsset(asset));
      if (asset.id === tamperedAssetId) bytes[0] ^= 1;
      return bytes;
    },
    importers
  });
  assert.equal(failed.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_FAILED');
  assert.equal(failed.entries[0].status, 'FAILED');
  assert.match(failed.entries[0].reason, /BYTES_MISMATCH/);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(failed, {directory}).valid, true);

  const incompleteImporters = {
    mesh: {
      ...importers.mesh,
      compile: ({entry, assets, payloads}) => importers.mesh.compile({entry, assets, payloads})
    }
  };
  const originalCompile = incompleteImporters.mesh.compile;
  incompleteImporters.mesh.compile = async context => {
    const result = await originalCompile(context);
    delete result.consumed_asset_ids;
    delete result.deferred_asset_ids;
    return result;
  };
  const incomplete = await executeUniversalArtAssetComponentRepresentationImport({directory, assembly, requestedComponentIds: ['body'], loadAsset, importers: incompleteImporters});
  assert.equal(incomplete.entries[0].status, 'FAILED');
  assert.match(incomplete.entries[0].reason, /RESOURCE_COVERAGE_UNDECLARED/);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(incomplete, {directory}).valid, true);
});

test('component representation imports compose multiple VSR scenes under URRF transforms', async () => {
  const {assembly} = createFixture({validMesh: true, includeBlade: true, pbrMesh: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const importedScenes = new Map();
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const binding = createUrrfVsrArtAssetImportBinding({
    mesh: {
      aggregateMeshAssets: false,
      consumeRigAnimation: true
    },
    imageDecoder: async input => {
      if (input.mimeType === 'image/ktx2' || input.image?.mimeType === 'image/ktx2') return decodeGltfImageToSpatialTexture(input);
      const decoded = decodePng(input.bytes);
      return {
        id: input.id,
        width: decoded.width,
        height: decoded.height,
        pixels: Array.from(decoded.data),
        colorSpace: input.image?.extras?.vsrColorSpace ?? 'srgb',
        filter: 'linear'
      };
    },
    onVerifiedResult: ({component_id, result}) => importedScenes.set(component_id, result.scene)
  });
  const imported = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['body', 'blade'],
    loadAsset,
    importerRegistry: binding.registry
  });
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.summary.executed_count, 2);
  assert.equal(imported.importer_registry_root, binding.registry.registry_root);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
  assert.equal(importedScenes.size, 2);
  assert.deepEqual(imported.entries.map(entry => entry.resource_coverage_status), ['PARTIAL', 'COMPLETE']);
  assert.deepEqual(imported.entries.map(entry => [entry.metrics.texture_count, entry.metrics.material_texture_binding_count, entry.metrics.external_pbr_channel_count, entry.metrics.rig_bone_count, entry.metrics.animation_clip_count]), [[8, 5, 4, 8, 4], [8, 5, 4, 0, 0]]);
  assert.deepEqual(imported.entries.map(entry => [entry.metrics.skin_count, entry.metrics.animation_count, entry.consumed_asset_ids.length]), [[1, 4, 7], [0, 0, 5]]);
  const fragments = ['body', 'blade'].map(componentId => {
    const entry = directory.representations.find(candidate => candidate.component_id === componentId);
    assert.ok(entry);
    return {
      id: componentId,
      scene: importedScenes.get(componentId),
      transform: {
        translation: entry.transform.translation_mm.map(value => value / 1000),
        rotationEulerDeg: [...entry.transform.rotation_deg],
        scale: entry.transform.scale_milli.map(value => value / 1000)
      },
      tags: [`urrf-component:${componentId}`]
    };
  });
  const composed = composeSpatialSceneFragments(fragments, {
    sceneId: 'scene:component-representation-composed',
    worldId: directory.world_id,
    realityRoot: directory.directory_root,
    camera: {
      id: 'camera:component-representation-composed',
      projection: 'perspective',
      fovYDeg: 45,
      near: 0.1,
      far: 1000,
      transform: {translation: [0, 1.4, 6]}
    }
  });
  assert.equal(composed.scene.meshes.length, 2);
  assert.equal(composed.scene.materials.length, 2);
  assert.equal(composed.scene.nodes.filter(node => node.tags?.includes('vsr-composition-anchor')).length, 2);
  assert.equal(composed.scene.nodes.filter(node => node.meshId).length, 2);
  assert.equal(composed.scene.nodes.find(node => node.id === 'fragment:blade:anchor').transform.translation[0], 1.4);
  assert.equal(verifySpatialSceneCompositionReceipt(composed.receipt, {scene: composed.scene, fragments}), true);
  const frame = compileSpatialFrame(composed.scene, {width: 160, height: 120, enableShadows: false});
  assert.equal(frame.stats.visibleDraws, 2);
  const tampered = {...composed.receipt, sceneRoot: 'f'.repeat(64)};
  assert.equal(verifySpatialSceneCompositionReceipt(tampered), false);
});

test('component representation import fuses standalone rig and animation with geometry', async () => {
  const {assembly} = createFixture({validMesh: true, includeAnimation: true, pbrMesh: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const importedScenes = new Map();
  const binding = createUrrfVsrArtAssetImportBinding({
    animation: {
      requireRigForAnimation: true,
      fuseGeometry: true,
      fuseExternalPbr: true,
      requireExternalPbr: true
    },
    imageDecoder: async input => {
      if (input.mimeType === 'image/ktx2' || input.image?.mimeType === 'image/ktx2') return decodeGltfImageToSpatialTexture(input);
      const decoded = decodePng(input.bytes);
      return {
        id: input.id,
        width: decoded.width,
        height: decoded.height,
        pixels: Array.from(decoded.data),
        colorSpace: input.image?.extras?.vsrColorSpace ?? 'srgb',
        filter: 'linear'
      };
    },
    onVerifiedResult: ({component_id, result}) => importedScenes.set(component_id, result.scene)
  });
  const imported = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['motion'],
    loadAsset,
    importerRegistry: binding.registry
  });
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.summary.executed_count, 1);
  assert.equal(imported.importer_registry_root, binding.registry.registry_root);
  assert.equal(imported.entries[0].representation_kind, 'animation');
  assert.equal(imported.entries[0].verification_status, 'HANDLER_VERIFIED');
  assert.equal(imported.entries[0].resource_coverage_status, 'PARTIAL');
  assert.equal(imported.entries[0].metrics.rig_bound, 1);
  assert.equal(imported.entries[0].metrics.rig_bone_count, 8);
  assert.equal(imported.entries[0].metrics.animation_clip_count, 4);
  assert.equal(imported.entries[0].metrics.animation_channel_count, 10);
  assert.equal(imported.entries[0].metrics.external_pbr_channel_count, 4);
  assert.equal(imported.entries[0].metrics.external_pbr_material_count, 1);
  assert.equal(imported.entries[0].consumed_asset_ids.length, 7);
  assert.equal(importedScenes.size, 1);
  const fusedScene = importedScenes.get('motion');
  const frame = compileSpatialFrame(fusedScene, {width: 64, height: 64, enableShadows: false, animation: {clipId: fusedScene.animations[1].id, timeSeconds: 0.2}});
  assert.equal(frame.stats.meshCount, 1);
  assert.equal(frame.stats.animationClipCount, 4);
  assert.equal(frame.stats.visibleDraws, 1);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
});

test('component representation import executes a reference VFX particle with explicit non-particle deferral', async () => {
  const {assembly} = createFixture({validMesh: true, pbrMesh: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const spatialOptions = {
    sceneId: 'directory:sparks', timeSeconds: 0.05, origin: [0, 0, 0],
    sizeScale: 0.02, seed: 'directory-particle-regression'
  };
  const binding = createUrrfVsrArtAssetSpatialImportBinding({spatial: {particle: spatialOptions}});
  const handler = binding.importers.particle;
  const imported = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['sparks'],
    loadAsset,
    importerRegistry: binding.registry
  });
  const particleAsset = directory.vsr_catalog.assets.find(asset => asset.metadata?.component_id === 'sparks' && asset.metadata?.role === 'vfx-particle');
  assert.ok(particleAsset);
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.importer_registry_root, binding.registry.registry_root);
  assert.equal(imported.entries[0].representation_kind, 'particle');
  assert.equal(imported.entries[0].resource_coverage_status, 'PARTIAL');
  assert.equal(imported.entries[0].metrics.emitter_count, 1);
  const particleSource = JSON.parse(loadAsset(particleAsset));
  assert.equal(imported.entries[0].metrics.particle_max, particleSource.budget.max_particles);
  assert.deepEqual(imported.entries[0].consumed_asset_ids, [particleAsset.id]);
  assert.ok(imported.entries[0].deferred_asset_ids.length > 0);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
  const particleEntry = directory.representations.find(entry => entry.component_id === 'sparks');
  assert.ok(particleEntry);
  const particleAssets = directory.vsr_catalog.assets.filter(asset => asset.metadata?.component_id === 'sparks');
  const particlePayloads = new Map(particleAssets.map(asset => [asset.id, loadAsset(asset)]));
  const particleResult = await handler.compile({entry: particleEntry, assets: particleAssets, payloads: particlePayloads});
  assert.deepEqual(particleResult.emitter.emitter.gravity_vector, particleSource.emitter.gravity_meters_per_second_squared);
  const spatialParticles = particleResult.spatial;
  const {emitterRoot, ...emitter} = particleResult.emitter;
  const neutral = lowerVsrParticleEmitterToSpatialScene({
    ...emitter, emitter: {...emitter.emitter, gravity_vector: [0, 0, 0]}
  }, spatialOptions);
  assert.ok(spatialParticles.particles[0].position[1] > neutral.particles[0].position[1]);
  assert.equal(particleResult.output_root, spatialParticles.root);
  assert.equal(await handler.verify({result: particleResult}), true);
  const frame = renderSpatialReference(spatialParticles.scene, {width: 96, height: 96, enableShadows: false, transparencyMode: 'weighted-blended-oit'});
  assert.equal(spatialParticles.emittedCount, particleResult.metrics.burst_count);
  assert.ok(spatialParticles.renderableCount > 0);
  assert.ok(frame.framePlan.stats.transparentDraws > 0);
  assert.notEqual(frame.pixelRoot, '0'.repeat(64));
});

test('component representation directory binds and renders the RAGF VFX ribbon resource', async () => {
  const {assembly} = createFixture({includeRibbon: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const assets = directory.vsr_catalog.assets.filter(asset => asset.metadata?.component_id === 'ribbon');
  const asset = assets.find(asset => asset.metadata?.role === 'vfx-curve');
  assert.ok(asset);
  const entry = directory.representations.find(entry => entry.component_id === 'ribbon');
  assert.ok(entry);
  const payloads = new Map(assets.map(asset => [asset.id, loadAsset(asset)]));
  const source = JSON.parse(payloads.get(asset.id));
  const candidateHandler = createUrrfVsrArtAssetImportBinding().importers.curve;
  const descriptor = await candidateHandler.compile({entry, assets, payloads});
  assert.equal(descriptor.metrics.rendered, 0);
  assert.equal(await candidateHandler.verify({entry, assets, payloads, result: descriptor}), true);

  const verified = [];
  const binding = createUrrfVsrArtAssetSpatialImportBinding({spatial: {curve: {maxPoints: 13}}, onVerifiedResult: event => verified.push(event)});
  const imported = await executeUniversalArtAssetComponentRepresentationImport({directory, assembly, requestedComponentIds: ['ribbon'], loadAsset, importerRegistry: binding.registry});
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.entries[0].resource_coverage_status, 'PARTIAL');
  assert.deepEqual(imported.entries[0].consumed_asset_ids, [asset.id]);
  assert.equal(imported.entries[0].deferred_asset_ids.length, assets.length - 1);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
  assert.equal(verified.length, 1);
  const {spatial, receipt} = verified[0].result;
  assert.equal(receipt.contentRoot, asset.sha256);
  assert.equal(receipt.candidateRoot, descriptor.output_root);
  assert.equal(imported.entries[0].output_root, spatial.root);
  assert.equal(verifyVsrCurveSpatialScene(spatial), true);
  assert.equal(spatial.pointCount, 13);
  assert.deepEqual(spatial.points[0].position, source.curve.points[0]);
  assert.deepEqual(spatial.points.at(-1).position, source.curve.points.at(-1));
  assert.equal(spatial.points.at(-1).radius, 0);
  assert.notDeepEqual(spatial.points[2].position, source.curve.points[0].map((value, axis) => (value + source.curve.points[1][axis]) / 2));
  assert.equal(spatial.scene.meshes[0].uvs.at(-2), 1);
  assert.equal(spatial.scene.textures[0].width, source.curve.colors.length);
  const renderOptions = {width: 128, height: 128, enableShadows: false};
  const frame = renderSpatialReference(spatial.scene, renderOptions);
  const hidden = {...spatial.scene, nodes: spatial.scene.nodes.map(node => ({...node, visible: false}))};
  assert.equal(frame.framePlan.stats.visibleDraws, 1);
  assert.notEqual(frame.pixelRoot, renderSpatialReference(hidden, renderOptions).pixelRoot);

  const handler = binding.importers.curve;
  const context = {entry, assets, payloads};
  assert.equal(await handler.verify({...context, result: {...verified[0].result, output_root: '0'.repeat(64)}}), false);
  await assert.rejects(handler.compile({...context, payloads: new Map(payloads).set(asset.id, Buffer.from('{}'))}), /content root/);
  const closed = {...source, curve: {...source.curve, closed: true}};
  const withSource = value => {
    const bytes = Buffer.from(JSON.stringify(value));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    return {...context, assets: assets.map(item => item.id === asset.id ? {...item, sha256} : item), payloads: new Map(payloads).set(asset.id, bytes)};
  };
  const closedResult = await handler.compile(withSource(closed));
  assert.deepEqual(closedResult.spatial.points[0], closedResult.spatial.points.at(-1));
  const {positions} = closedResult.spatial.scene.meshes[0];
  assert.deepEqual(positions.slice(0, 6), positions.slice(-6));
  await assert.rejects(handler.compile(withSource({...source, runtime: {...source.runtime, canonical_world_write: true}})), /resource contract/);
});

test('component representation directory plays a rooted RAGF flipbook at explicit elapsed times', async () => {
  const {graph, assembly} = createFixture({includeFlipbook: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const entry = directory.representations.find(item => item.component_id === 'impact-flipbook');
  assert.equal(entry.consumer_mapping.vsr.catalog_kind, 'texture');
  const assets = directory.vsr_catalog.assets.filter(asset => asset.metadata?.component_id === entry.component_id);
  const sheet = assets.find(asset => asset.metadata.role === 'vfx-flipbook');
  const metadata = assets.find(asset => asset.metadata.role === 'vfx-flipbook-metadata');
  assert.ok(sheet && metadata);
  const payloads = new Map(assets.map(asset => [asset.id, loadAsset(asset)]));
  const context = {entry, assets, payloads};
  const source = JSON.parse(payloads.get(metadata.id));
  const frameDuration = source.duration_seconds / source.frame_count;
  const results = [];
  const binding = createUrrfVsrArtAssetSpatialImportBinding({spatial: {flipbook: {timeSeconds: frameDuration}}, onVerifiedResult: event => results.push(event.result)});
  const imported = await executeUniversalArtAssetComponentRepresentationImport({directory, assembly, requestedComponentIds: [entry.component_id], loadAsset, importerRegistry: binding.registry});
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.entries[0].resource_coverage_status, 'PARTIAL');
  assert.deepEqual(new Set(imported.entries[0].consumed_asset_ids), new Set([sheet.id, metadata.id]));
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
  assert.equal(results.length, 1);
  const [second] = results;
  assert.equal(second.spatial.frameIndex, 1);
  assert.equal(second.receipt.resources.sheet.root, sheet.sha256);
  assert.equal(second.receipt.resources.metadata.root, metadata.sha256);
  assert.equal(imported.entries[0].output_root, second.spatial.root);

  for (const [name, instance] of [
    ['graph', graph], ['assembly', assembly], ['representation-directory', directory],
    ['representation-import-registry', binding.registry], ['representation-import-execution', imported]
  ]) {
    const schema = JSON.parse(fs.readFileSync(new URL(`../packages/world/large-world-runtime/schemas/universal-art-asset-component-${name}.v0.1.schema.json`, import.meta.url), 'utf8'));
    const validate = new Ajv2020({strict: false, allErrors: true}).compile(schema);
    assert.equal(validate(instance), true, JSON.stringify(validate.errors));
  }

  const at = timeSeconds => createUrrfVsrArtAssetSpatialImportBinding({spatial: {flipbook: {timeSeconds}}}).importers.flipbook.compile(context);
  const [before, first, last, expired] = await Promise.all([at(-0.01), at(0), at(source.duration_seconds - 0.001), at(source.duration_seconds)]);
  assert.equal(before.spatial.frameIndex, null);
  assert.equal(first.spatial.frameIndex, 0);
  assert.equal(last.spatial.frameIndex, source.frame_count - 1);
  assert.equal(expired.spatial.renderableCount, 0);
  const texture = second.spatial.scene.textures[0];
  const {data, width} = decodePng(payloads.get(sheet.id));
  const frameRow = data.subarray(source.frame_width * 4, source.frame_width * 8);
  assert.equal(width, source.frame_width * source.frame_count);
  assert.deepEqual(texture.pixels.slice(0, frameRow.length), [...frameRow]);
  const render = result => renderSpatialReference(result.spatial.scene, {width: 96, height: 96, enableShadows: false});
  assert.equal(render(second).framePlan.stats.transparentDraws, 1);
  assert.equal(render(expired).framePlan.stats.visibleDraws, 0);
  assert.notEqual(render(first).pixelRoot, render(second).pixelRoot);
  assert.notEqual(render(second).pixelRoot, render(expired).pixelRoot);

  const descriptor = await createUrrfVsrArtAssetImportBinding().importers.flipbook.compile(context);
  assert.equal(descriptor.metrics.rendered, 0);
  assert.equal(descriptor.output_root, second.receipt.candidateRoot);
  const handler = binding.importers.flipbook;
  assert.equal(await handler.verify({...context, result: first}), false);
  await assert.rejects(handler.compile({...context, payloads: new Map(payloads).set(sheet.id, Buffer.from('not a PNG'))}), /content root/);
  const wrongDimensions = Buffer.from(JSON.stringify({...source, frame_width: source.frame_width + 1}));
  const sha256 = createHash('sha256').update(wrongDimensions).digest('hex');
  await assert.rejects(handler.compile({entry, assets: assets.map(asset => asset.id === metadata.id ? {...asset, sha256} : asset), payloads: new Map(payloads).set(metadata.id, wrongDimensions)}), /RGBA8/);
});

test('component representation directory projects actual VFX volume densities within a slice budget', async () => {
  const {assembly} = createFixture({includeVolume: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  const entry = directory.representations.find(item => item.component_id === 'vfx-cloud');
  assert.equal(entry.representation_kind, 'volume');
  const assets = directory.vsr_catalog.assets.filter(asset => asset.metadata?.component_id === entry.component_id);
  const volumeAsset = assets.find(asset => asset.metadata.role === 'vfx-volume');
  assert.ok(volumeAsset);
  const payloads = new Map(assets.map(asset => [asset.id, loadAsset(asset)]));
  const source = JSON.parse(payloads.get(volumeAsset.id));
  const context = {entry, assets, payloads};
  const verified = [];
  const binding = createUrrfVsrArtAssetSpatialImportBinding({spatial: {volume: {maxSlices: 4}}, onVerifiedResult: event => verified.push(event.result)});
  const imported = await executeUniversalArtAssetComponentRepresentationImport({directory, assembly, requestedComponentIds: [entry.component_id], loadAsset, importerRegistry: binding.registry});
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED', imported.entries[0].reason);
  assert.equal(imported.entries[0].metrics.density_sample_count, source.samples.length);
  assert.deepEqual(imported.entries[0].consumed_asset_ids, [volumeAsset.id]);
  assert.equal(imported.entries[0].deferred_asset_ids.length, assets.length - 1);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
  assert.equal(verified.length, 1);
  const [result] = verified;
  assert.equal(result.receipt.contentRoot, volumeAsset.sha256);
  assert.equal(imported.entries[0].output_root, result.spatial.root);
  assert.ok(result.spatial.renderableCount > 1 && result.spatial.renderableCount <= 4);
  assert.ok(result.spatial.scene.textures.some(texture => texture.pixels.some((value, index) => index % 4 === 3 && value > 0 && value < 255)));

  const {scene} = result.spatial;
  const renderOptions = {width: 96, height: 96, enableShadows: false, transparencyMode: 'weighted-blended-oit'};
  const emptyControl = {...scene, nodes: []};
  const rendered = renderSpatialReference(scene, renderOptions);
  assert.equal(rendered.framePlan.stats.transparentDraws, result.spatial.renderableCount);
  assert.notEqual(rendered.pixelRoot, renderSpatialReference(emptyControl, renderOptions).pixelRoot);

  const withSource = value => {
    const bytes = Buffer.from(JSON.stringify(value));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    return {...context, assets: assets.map(asset => asset.id === volumeAsset.id ? {...asset, sha256} : asset), payloads: new Map(payloads).set(volumeAsset.id, bytes)};
  };
  const handler = binding.importers.volume;
  const {samples, ...legacyMetadata} = source;
  const legacyContext = withSource(legacyMetadata);
  const legacyCandidate = await createUrrfVsrArtAssetImportBinding().importers.volume.compile(legacyContext);
  assert.equal(legacyCandidate.candidate.sampleCount, null);
  assert.deepEqual(await handler.compile(legacyContext), {status: 'BLOCKED', reason: 'VOLUME_DENSITY_SAMPLES_MISSING'});
  await assert.rejects(handler.compile(withSource({...source, samples: [samples[0], samples[0], ...samples.slice(2)]})), /sample index/);
  assert.equal(await handler.verify({...context, result: {...result, output_root: '0'.repeat(64)}}), false);
});

test('a committed large-world event reaches an authored Studio visual route without changing authority', async () => {
  const genome = createUniversalArtAssetGenome({asset_profile: 'vfx', asset_kind: 'vfx-3d', description: '由世界事件触发的命中特效。', seed: 'large-world-vfx-event'}).ragf_genome;
  const assetId = genome.identity.asset_id;
  const execution = createVfxReferenceProvider().generate({genome, asset_id: assetId, seed: genome.seed});
  assert.equal(execution.status, 'COMPLETED');
  const {session} = createStudioNetworkWorld();
  const workspace = session.project.spatial3d;
  const worldId = workspace.worlds[workspace.active_world_id].worldId;
  const runtime = createLargeWorldRuntime({worldId, seed: 'large-world-vfx-event'});
  const spawn = runtime.recordWorldEvent({objects: [assetId], authorityReceipt: {receipt_root: root('a')}});
  const worldTick = runtime.recordWorldEvent({authorityReceipt: {receipt_root: root('b')}});
  const before = runtime.exportReplicationSnapshot();
  const providerResult = execution.result;
  const first = await projectUrrfVsrVfxEventFrame({providerResult, event: spawn.event, worldTime: spawn.world_time});
  const tick = spawn.world_time.simulation_tick;
  const bundle = compileStudioWorldBodyCandidate(session.project, {
    tick, sourceRealityRoot: spawn.event.next_state_root,
    events: [{
      id: spawn.event.event_id, kind: 'vfx-impact', source: 'world', tick,
      sequence: spawn.world_time.causal_sequence, sourceAuthorityRoot: spawn.event.next_state_root,
      exactlyOnceKey: spawn.event.event_root,
      routes: [{id: 'route:impact', consumer: 'visual', target: assetId}]
    }]
  });
  const ir = bundle.worldBody.ir;
  let elapsed;
  const provider = createWorldBodyVfxDeliveryProvider({
    ir, resolve: () => ({providerResult, event: spawn.event, worldTime: worldTick.world_time}),
    present: frame => { elapsed = frame; }
  });
  const events = createWorldBodyEventRuntime({ir, providers: {visual: provider}});
  const [delivery] = (await events.dispatchTickAsync(tick)).receipts;
  assert.equal(delivery.status, 'delivered');
  assert.equal(delivery.outputRoot, elapsed.receipt.receipt_root);
  assert.equal((await events.dispatchTickAsync(tick)).receipts[0].status, 'duplicate-suppressed');
  assert.equal(elapsed.receipt.step_index, 60);
  assert.equal(first.receipt.projections.find(entry => entry.kind === 'flipbook').renderables, 1);
  assert.equal(elapsed.receipt.projections.find(entry => entry.kind === 'flipbook').renderables, 0);
  assert.equal(elapsed.receipt.event_root, spawn.event.event_root);
  assert.equal(elapsed.receipt.world_time_root, worldTick.world_time.time_root);
  assert.deepEqual(runtime.exportReplicationSnapshot(), before);
});

test('component representation directory imports a generated RAGF PBR material pack', async () => {
  const {assembly} = createFixture({includeMaterialComponent: true, pbrMesh: true});
  const directory = lowerUniversalArtAssetComponentAssemblyToRepresentationDirectory({assembly});
  const loadAsset = asset => fs.readFileSync(path.resolve(asset.metadata.output_directory, asset.metadata.relative_path));
  let materialCandidate = null;
  const binding = createUrrfVsrArtAssetImportBinding({
    material: {requirePackMetadata: true},
    onVerifiedResult: ({component_id, result}) => {
      if (component_id === 'surface-material') materialCandidate = result.candidate;
    }
  });
  const imported = await executeUniversalArtAssetComponentRepresentationImport({
    directory,
    assembly,
    requestedComponentIds: ['surface-material'],
    loadAsset,
    importerRegistry: binding.registry
  });
  assert.equal(imported.status, 'CANDIDATE_COMPONENT_REPRESENTATION_IMPORT_EXECUTED');
  assert.equal(imported.importer_registry_root, binding.registry.registry_root);
  assert.equal(imported.entries[0].representation_kind, 'material');
  assert.equal(imported.entries[0].verification_status, 'HANDLER_VERIFIED');
  assert.equal(imported.entries[0].resource_coverage_status, 'PARTIAL');
  assert.equal(imported.entries[0].metrics.pbr_channel_count, 4);
  assert.equal(imported.entries[0].metrics.pbr_metadata_present, 1);
  assert.equal(imported.entries[0].metrics.rendered, 0);
  assert.equal(imported.entries[0].consumed_asset_ids.length, 5);
  assert.ok(imported.entries[0].deferred_asset_ids.length > 0);
  assert.equal(materialCandidate?.format, 'vsr.pbr-material-candidate.v0.1');
  assert.equal(materialCandidate?.materialModel, 'stylized-pbr-v0.4');
  assert.equal(materialCandidate?.channelAssetIds.length, 4);
  assert.equal(verifyUniversalArtAssetComponentRepresentationImport(imported, {directory, importerRegistry: binding.registry}).valid, true);
});
