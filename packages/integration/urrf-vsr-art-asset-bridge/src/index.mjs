import {isDeepStrictEqual} from 'node:util';
import {
  createUniversalArtAssetComponentRepresentationImportRegistry,
  executeUniversalArtAssetComponentRepresentationImport,
  verifyUniversalArtAssetComponentRepresentationImportRegistry
} from '@taowind/large-world-runtime';
import {verifyVfxReferenceBundle} from '@taowind/reality-asset-genesis-fabric';
import {rootHash, verifyWorldEvent, verifyWorldTime} from '@taowind/rncs-core-contract';
import {decodePng} from '@taowind/visual-state-runtime/backend-canvas';
import {
  createVsrGltfPbrComponentImportHandler,
  createVsrParticleComponentImportHandler,
  createVsrRigAnimationComponentImportHandler
} from '@taowind/visual-state-runtime/gltf-asset';
import {
  createVsrNonMeshRepresentationComponentImportHandlerSet,
  createVsrPbrMaterialComponentImportHandler,
  hasVsrPbrMaterialAssets
} from '@taowind/visual-state-runtime/representation-provider';
import {
  composeSpatialSceneFragments,
  createVsrVfxCurveComponentImportHandler,
  createVsrVfxFlipbookComponentImportHandler,
  createVsrVfxVolumeComponentImportHandler,
  hasVsrVfxCurveAssets,
  lowerVsrCurveCandidateToSpatialScene,
  lowerVsrGaussianSplatCandidateToSpatialScene,
  lowerVsrNeuralFieldCandidateToSpatialScene,
  lowerVsrParticleEmitterToSpatialScene,
  lowerVsrPointCloudCandidateToSpatialScene,
  lowerVsrSdfCandidateToSpatialScene,
  lowerVsrVoxelCandidateToSpatialScene,
  verifyVsrCurveSpatialScene,
  verifyVsrGaussianSplatSpatialScene,
  verifyVsrNeuralFieldSpatialScene,
  verifyVsrSpatialParticleScene,
  verifyVsrPointCloudSpatialScene,
  verifyVsrSdfSpatialScene,
  verifyVsrVoxelSpatialScene
} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {createWorldBodyEventDeliveryPlan} from '@taowind/world-body-ir/event-runtime';

export const URRF_VSR_ART_ASSET_BRIDGE_FORMAT = 'urrf.vsr-art-asset-component-bridge.v0.1';
export const URRF_VSR_ART_ASSET_BRIDGE_VERSION = '0.1.0';
export const URRF_VSR_ART_ASSET_REPRESENTATION_KINDS = Object.freeze([
  'mesh',
  'sdf',
  'voxel',
  'point-cloud',
  'gaussian-splat',
  'neural-field',
  'curve',
  'particle',
  'flipbook',
  'volume',
  'material',
  'rig',
  'animation'
]);

const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const nonEmptyText = value => typeof value === 'string' && value.trim().length > 0;
const VFX_EVENT_FRAME_FORMAT = 'urrf.vsr-vfx-event-frame.v0.1';

function prefixOf(value) {
  const prefix = String(value ?? 'vsr.urrf.art-asset').trim();
  if (!prefix) throw new Error('URRF VSR art asset bridge handler prefix is required.');
  return prefix;
}

function componentIdOf(entry, result) {
  return String(entry?.component_id ?? entry?.componentId ?? result?.receipt?.componentId ?? result?.candidate?.componentId ?? result?.emitter?.componentId ?? '').trim();
}

const SPATIAL_LOWERERS = Object.freeze({
  sdf: {lower: lowerVsrSdfCandidateToSpatialScene, verify: verifyVsrSdfSpatialScene},
  voxel: {lower: lowerVsrVoxelCandidateToSpatialScene, verify: verifyVsrVoxelSpatialScene},
  'point-cloud': {lower: lowerVsrPointCloudCandidateToSpatialScene, verify: verifyVsrPointCloudSpatialScene},
  'gaussian-splat': {lower: lowerVsrGaussianSplatCandidateToSpatialScene, verify: verifyVsrGaussianSplatSpatialScene},
  'neural-field': {lower: lowerVsrNeuralFieldCandidateToSpatialScene, verify: verifyVsrNeuralFieldSpatialScene},
  curve: {lower: lowerVsrCurveCandidateToSpatialScene, verify: verifyVsrCurveSpatialScene}
});

const SPATIAL_OPTION_ALIASES = Object.freeze({
  'point-cloud': 'pointCloud',
  'gaussian-splat': 'gaussianSplat',
  'neural-field': 'neuralField'
});

function spatialOptionsFor(config, representationKind) {
  return record(config[representationKind] ?? config[SPATIAL_OPTION_ALIASES[representationKind]]);
}

function sourceOutputRoot(result) {
  return result?.receipt?.candidateRoot ?? result?.receipt?.emitterRoot ?? null;
}

function spatialRenderableCount(spatial) {
  return Number(spatial?.renderableCount ?? spatial?.occupiedCount ?? spatial?.pointCount ?? spatial?.voxelCount ?? spatial?.splatCount ?? spatial?.triangleCount ?? 0);
}

/**
 * Keep the legacy opaque material descriptor available, but route an explicit
 * four-channel PBR pack through the stronger material candidate contract.
 */
function createMaterialHandler({pbr, descriptor}) {
  if (!pbr || !descriptor) throw new Error('URRF VSR material bridge requires both PBR and descriptor handlers.');
  return Object.freeze({
    representation_kind: 'material',
    handler_id: pbr.handler_id,
    compile: async context => hasVsrPbrMaterialAssets(context?.assets ?? [])
      ? pbr.compile(context)
      : descriptor.compile(context),
    verify: async input => input?.result?.candidate?.format === 'vsr.pbr-material-candidate.v0.1'
      ? pbr.verify(input)
      : descriptor.verify(input)
  });
}

/**
 * Add the URRF representation-kind binding and keep the VSR implementation
 * behind an explicit adapter. The callback runs only after the VSR verifier
 * accepts the result, so callers cannot mistake an unverified candidate for a
 * usable scene.
 */
function bindHandler(representationKind, handler, onVerifiedResult) {
  if (!handler || !nonEmptyText(handler.handler_id) || typeof handler.compile !== 'function' || typeof handler.verify !== 'function') {
    throw new Error(`URRF VSR art asset bridge handler ${representationKind} is invalid.`);
  }
  return Object.freeze({
    representation_kind: representationKind,
    handler_id: handler.handler_id,
    compile: async context => handler.compile(context),
    verify: async input => {
      const verified = await handler.verify(input);
      if (verified === true && typeof onVerifiedResult === 'function') {
        await onVerifiedResult({
          bridge_format: URRF_VSR_ART_ASSET_BRIDGE_FORMAT,
          bridge_version: URRF_VSR_ART_ASSET_BRIDGE_VERSION,
          representation_kind: representationKind,
          component_id: componentIdOf(input?.entry, input?.result),
          result: input.result
        });
      }
      return verified === true;
    }
  });
}

/**
 * Upgrade a validated non-mesh/particle handler to an explicit spatial
 * candidate handler. The generic VSR receipt is retained as the source proof;
 * the spatial receipt becomes the execution output root and is independently
 * verified before the callback is released.
 */
function bindSpatialHandler(representationKind, handler, spatialLowerer, spatialVerifier, options, onVerifiedResult) {
  if (!handler || !nonEmptyText(handler.handler_id) || typeof handler.compile !== 'function' || typeof handler.verify !== 'function' || typeof spatialLowerer !== 'function' || typeof spatialVerifier !== 'function') {
    throw new Error(`URRF VSR spatial bridge handler ${representationKind} is invalid.`);
  }
  const particle = representationKind === 'particle';
  const compile = async context => {
    const source = await handler.compile(context);
    const spatial = particle
      ? spatialLowerer(source.emitter, options)
      : spatialLowerer(source.candidate, {assets: context.assets, payloads: context.payloads}, options);
    return {
      ...source,
      spatial,
      output_root: spatial.root,
      metrics: {
        ...source.metrics,
        rendered: 1,
        spatial_scene: 1,
        spatial_renderable_count: spatialRenderableCount(spatial),
        spatial_scene_root_bound: 1
      }
    };
  };
  return Object.freeze({
    representation_kind: representationKind,
    handler_id: handler.handler_id,
    compile,
    verify: async input => {
      const result = input?.result;
      const sourceRoot = sourceOutputRoot(result);
      const spatial = result?.spatial;
      if (!sourceRoot || !spatial || !spatialVerifier(spatial)
        || spatial.componentId !== componentIdOf(input.entry, result)
        || (particle ? spatial.sourceEmitterRoot !== sourceRoot : spatial.sourceCandidateRoot !== sourceRoot || spatial.contentRoot !== result.candidate?.contentRoot)
        || result.output_root !== spatial.root
        || result.metrics?.rendered !== 1
        || result.metrics?.spatial_scene !== 1
        || result.metrics?.spatial_renderable_count !== spatialRenderableCount(spatial)
        || result.metrics?.spatial_scene_root_bound !== 1) return false;
      const source = {...result, output_root: sourceRoot, metrics: {...record(result.metrics), ...(result.candidate ? {rendered: 0} : {})}};
      if (await handler.verify({...input, result: source}) !== true) return false;
      if (input.entry && input.assets && input.payloads) {
        try {
          const replay = await compile(input);
          if (replay.receipt.receiptRoot !== result.receipt.receiptRoot || replay.output_root !== result.output_root
            || !isDeepStrictEqual(replay.metrics, result.metrics)
            || !isDeepStrictEqual(replay.consumed_asset_ids, result.consumed_asset_ids)
            || !isDeepStrictEqual(replay.deferred_asset_ids, result.deferred_asset_ids)) return false;
        } catch {
          return false;
        }
      }
      if (typeof onVerifiedResult === 'function') {
        await onVerifiedResult({
          bridge_format: URRF_VSR_ART_ASSET_BRIDGE_FORMAT,
          bridge_version: URRF_VSR_ART_ASSET_BRIDGE_VERSION,
          representation_kind: representationKind,
          component_id: componentIdOf(input?.entry, result),
          result
        });
      }
      return true;
    }
  });
}

/**
 * Create the complete candidate-only VSR handler set accepted by the URRF
 * component representation registry. VSR owns interpretation; URRF/LWR owns
 * component selection, byte rehashing, coverage, and execution receipts.
 */
export function createUrrfVsrArtAssetImporters(options = {}) {
  const prefix = prefixOf(options.handlerIdPrefix);
  const meshOptions = record(options.mesh);
  const rigOptions = record(options.rig);
  const animationOptions = record(options.animation);
  const flipbookOptions = record(options.flipbook);
  const volumeOptions = record(options.volume);
  const particleOptions = record(options.particle);
  const materialOptions = record(options.material);
  const nonMeshOptions = record(options.nonMesh);
  const spatialOptions = record(options.spatial);
  const spatialEnabled = options.spatial === true || spatialOptions.enabled === true;
  const onVerifiedResult = options.onVerifiedResult;

  const mesh = createVsrGltfPbrComponentImportHandler({
    ...meshOptions,
    handlerId: meshOptions.handlerId ?? `${prefix}.mesh.v0.1`,
    ...(meshOptions.imageDecoder === undefined && options.imageDecoder !== undefined ? {imageDecoder: options.imageDecoder} : {})
  });
  const rig = createVsrRigAnimationComponentImportHandler({
    ...rigOptions,
    handlerId: rigOptions.handlerId ?? `${prefix}.rig.v0.1`
  });
  const animation = createVsrRigAnimationComponentImportHandler({
    ...animationOptions,
    handlerId: animationOptions.handlerId ?? `${prefix}.animation.v0.1`,
    ...(animationOptions.imageDecoder === undefined && options.imageDecoder !== undefined ? {imageDecoder: options.imageDecoder} : {})
  });
  const particle = createVsrParticleComponentImportHandler({
    ...particleOptions,
    handlerId: particleOptions.handlerId ?? `${prefix}.particle.v0.1`
  });
  const nonMesh = createVsrNonMeshRepresentationComponentImportHandlerSet({
    handlerIdPrefix: nonMeshOptions.handlerIdPrefix ?? `${prefix}.non-mesh`,
    ...(nonMeshOptions.sceneId === undefined ? {} : {sceneId: nonMeshOptions.sceneId})
  });
  const pbrMaterial = createVsrPbrMaterialComponentImportHandler({
    ...materialOptions,
    handlerId: materialOptions.handlerId ?? `${prefix}.material.v0.1`
  });
  const material = createMaterialHandler({pbr: pbrMaterial, descriptor: nonMesh.material});

  const bindNonMesh = (representationKind, handler) => spatialEnabled && SPATIAL_LOWERERS[representationKind]
    ? bindSpatialHandler(representationKind, handler, SPATIAL_LOWERERS[representationKind].lower, SPATIAL_LOWERERS[representationKind].verify, spatialOptionsFor(spatialOptions, representationKind), onVerifiedResult)
    : bindHandler(representationKind, handler, onVerifiedResult);
  const bindParticle = spatialEnabled
    ? bindSpatialHandler('particle', particle, lowerVsrParticleEmitterToSpatialScene, verifyVsrSpatialParticleScene, spatialOptionsFor(spatialOptions, 'particle'), onVerifiedResult)
    : bindHandler('particle', particle, onVerifiedResult);
  const descriptorCurve = bindNonMesh('curve', nonMesh.curve);
  const vfxCurve = bindHandler('curve', createVsrVfxCurveComponentImportHandler(
    descriptorCurve.handler_id,
    spatialEnabled ? spatialOptionsFor(spatialOptions, 'curve') : undefined
  ), onVerifiedResult);
  const curveHandler = context => hasVsrVfxCurveAssets(context?.assets ?? []) ? vfxCurve : descriptorCurve;
  const flipbook = createVsrVfxFlipbookComponentImportHandler(
    flipbookOptions.handlerId ?? `${prefix}.flipbook.v0.1`,
    decodePng,
    spatialEnabled ? spatialOptionsFor(spatialOptions, 'flipbook') : undefined
  );
  const volume = createVsrVfxVolumeComponentImportHandler(
    volumeOptions.handlerId ?? `${prefix}.volume.v0.1`,
    spatialEnabled ? spatialOptionsFor(spatialOptions, 'volume') : undefined
  );

  return Object.freeze({
    mesh: bindHandler('mesh', mesh, onVerifiedResult),
    sdf: bindNonMesh('sdf', nonMesh.sdf),
    voxel: bindNonMesh('voxel', nonMesh.voxel),
    'point-cloud': bindNonMesh('point-cloud', nonMesh['point-cloud']),
    'gaussian-splat': bindNonMesh('gaussian-splat', nonMesh['gaussian-splat']),
    'neural-field': bindNonMesh('neural-field', nonMesh['neural-field']),
    curve: Object.freeze({
      representation_kind: 'curve',
      handler_id: descriptorCurve.handler_id,
      compile: context => curveHandler(context).compile(context),
      verify: input => curveHandler(input).verify(input)
    }),
    particle: bindParticle,
    flipbook: bindHandler('flipbook', flipbook, onVerifiedResult),
    volume: bindHandler('volume', volume, onVerifiedResult),
    material: bindHandler('material', material, onVerifiedResult),
    rig: bindHandler('rig', rig, onVerifiedResult),
    animation: bindHandler('animation', animation, onVerifiedResult)
  });
}

/**
 * Explicit spatial mode for callers that need a VSR scene as the handler
 * output. Default import mode stays descriptor-only, so importing a candidate
 * never silently implies rendering or a target-device result.
 */
export function createUrrfVsrArtAssetSpatialImporters(options = {}) {
  const currentSpatial = record(options.spatial);
  return createUrrfVsrArtAssetImporters({...options, spatial: {...currentSpatial, enabled: true}});
}

/**
 * Create both the portable registry manifest and its process-local resolver.
 * The returned registry is the only object that should be passed to LWR
 * execution; the importer map is exposed for direct tests or custom callers.
 */
export function createUrrfVsrArtAssetImportBinding(options = {}) {
  const importers = createUrrfVsrArtAssetImporters(options);
  const registry = createUniversalArtAssetComponentRepresentationImportRegistry({importers});
  const verification = verifyUniversalArtAssetComponentRepresentationImportRegistry(registry);
  if (!verification.valid) throw new Error(`URRF VSR art asset bridge registry is invalid: ${verification.errors.join(',')}`);
  return Object.freeze({
    format: URRF_VSR_ART_ASSET_BRIDGE_FORMAT,
    version: URRF_VSR_ART_ASSET_BRIDGE_VERSION,
    importers,
    registry,
    representation_kinds: [...URRF_VSR_ART_ASSET_REPRESENTATION_KINDS],
    candidate_only: true,
    authoritative: false,
    canonical_write_authorized: false
  });
}

export function createUrrfVsrArtAssetSpatialImportBinding(options = {}) {
  return createUrrfVsrArtAssetImportBinding({...options, spatial: {...record(options.spatial), enabled: true}});
}

/**
 * Convenience execution wrapper. Callers still provide the verified URRF
 * directory and byte loader; no provider output or RNCS truth is mutated.
 */
export async function executeUrrfVsrArtAssetComponentRepresentationImport({importerRegistry, ...input} = {}) {
  const binding = importerRegistry ?? createUrrfVsrArtAssetImportBinding(input.bridge_options ?? {});
  const registry = binding.registry ?? binding;
  return executeUniversalArtAssetComponentRepresentationImport({
    ...input,
    importerRegistry: registry
  });
}

/** Project an already committed RNCS event through its verified reference VFX graph. */
export async function projectUrrfVsrVfxEventFrame({providerResult, ...inputs} = {}) {
  const {event, worldTime, sceneOptions = {}, transform} = structuredClone(inputs);
  const bundle = verifyVfxReferenceBundle(providerResult);
  if (!bundle.valid) throw new Error(`URRF VFX reference bundle is invalid: ${bundle.errors.join(',')}`);
  if (!verifyWorldEvent(event).valid || !verifyWorldTime(worldTime).valid || !event.objects.includes(providerResult.asset_id)) throw new Error('URRF VFX requires a verified event that references the asset and a verified world clock.');
  const start = event.world_time;
  if (worldTime.world_id !== event.world_id || worldTime.epoch !== start.epoch || worldTime.simulation_rate !== start.simulation_rate
    || worldTime.logical_clock < start.logical_clock || worldTime.simulation_tick < start.simulation_tick || worldTime.causal_sequence < start.causal_sequence) {
    throw new Error('URRF VFX world time is incompatible with the event clock.');
  }
  const rate = /^(\d{1,9})(?:\.(\d{1,9}))?hz$/i.exec(start.simulation_rate);
  if (!rate) throw new Error('URRF VFX requires a positive simulation rate in hertz.');
  const fraction = rate[2] ?? '';
  const rateNumerator = BigInt(`${rate[1]}${fraction}`);
  if (rateNumerator === 0n) throw new Error('URRF VFX requires a positive simulation rate in hertz.');
  const stepHz = Math.round(1 / bundle.effect_graph.simulation.step_seconds);
  const ticks = BigInt(worldTime.simulation_tick - start.simulation_tick);
  const stepIndex = Number(ticks * BigInt(stepHz) * 10n ** BigInt(fraction.length) / rateNumerator);
  if (!Number.isSafeInteger(stepIndex)) throw new Error('URRF VFX elapsed step is outside the receipt integer range.');
  const timeSeconds = stepIndex / stepHz;
  const {asset_id: assetId, files, result_root: providerRoot} = providerResult;
  const budget = structuredClone(providerResult.format_output.vfx_contract.simulation_budget);
  if (!Number.isSafeInteger(budget.max_curve_points) || budget.max_curve_points < 2 || budget.max_curve_points > 64
    || !Number.isSafeInteger(budget.max_flipbook_frames) || budget.max_flipbook_frames < 1 || budget.max_flipbook_frames > 4
    || !Array.isArray(budget.max_volume_dimensions) || budget.max_volume_dimensions.length !== 3
    || budget.max_volume_dimensions.some(size => !Number.isSafeInteger(size) || size < 1 || size > 16)) throw new Error('URRF VFX bundle projection budgets are invalid.');

  const sceneId = sceneOptions.sceneId ?? `vfx:${event.event_root.slice(0, 24)}`;
  const binding = createUrrfVsrArtAssetSpatialImportBinding({spatial: {
    particle: {timeSeconds, maxParticles: budget.max_particles, seed: event.event_root},
    curve: {maxPoints: budget.max_curve_points},
    flipbook: {timeSeconds}
  }});
  const assets = files.map(file => ({id: file.path, role: file.role, format: file.format, sha256: file.sha256}));
  const payloads = new Map(files.map(file => [file.path, Buffer.from(file.content, 'base64')]));
  const kinds = providerResult.format_output.representation_kinds;
  const projections = await Promise.all(kinds.map(async kind => {
    const context = {entry: {component_id: kind, representation_kind: kind, asset_id: assetId}, assets, payloads};
    const handler = binding.importers[kind];
    const result = await handler.compile(context);
    if (result.status !== 'EXECUTED' || !await handler.verify({...context, result})) throw new Error(`URRF VFX ${kind} projection failed: ${result.reason ?? 'verification failed'}`);
    if ((kind === 'particle' && result.emitter.budget.max_particles > budget.max_particles)
      || (kind === 'flipbook' && result.candidate.frameCount > budget.max_flipbook_frames)
      || (kind === 'volume' && result.candidate.dimensions.some((size, axis) => size > budget.max_volume_dimensions[axis]))) {
      throw new Error(`URRF VFX ${kind} exceeds the bundle projection budget.`);
    }
    return {
      fragment: {id: kind, scene: result.spatial.scene, transform},
      receipt: {kind, source_root: result.receipt.receiptRoot, output_root: result.output_root, renderables: result.spatial.renderableCount}
    };
  }));
  const composition = composeSpatialSceneFragments(projections.map(item => item.fragment), {
    ...sceneOptions, sceneId, worldId: event.world_id, realityRoot: event.next_state_root
  });
  const receipt = {
    format: VFX_EVENT_FRAME_FORMAT, version: '0.1.0', status: 'EXECUTED', asset_id: assetId,
    event_root: event.event_root, world_time_root: worldTime.time_root, effect_graph_root: bundle.effect_graph_root,
    provider_result_root: providerRoot, step_index: stepIndex, step_hz: stepHz,
    projections: projections.map(item => item.receipt), composition_root: composition.receipt.receiptRoot,
    scene_root: composition.receipt.sceneRoot, candidate_only: true, authoritative: false
  };
  return {scene: composition.scene, receipt: {...receipt, receipt_root: rootHash(receipt)}};
}

export async function verifyUrrfVsrVfxEventFrame(frame, inputs) {
  try {
    return isDeepStrictEqual(frame, await projectUrrfVsrVfxEventFrame(inputs));
  } catch {
    return false;
  }
}

/** Resolve a sealed World Body visual route to an RNCS event and present its candidate VFX frame. */
export function createWorldBodyVfxDeliveryProvider({ir, resolve, present} = {}) {
  if (typeof resolve !== 'function' || typeof present !== 'function') throw new TypeError('World Body VFX delivery requires resolve and present functions.');
  const {sourceWorldBodyRoot, deliveries} = createWorldBodyEventDeliveryPlan(ir);
  const worldId = ir.worldId;
  const routes = new Map(deliveries.filter(delivery => delivery.consumer === 'visual').map(delivery => [delivery.deliveryKey, delivery]));
  return {
    providerId: 'urrf.vsr-world-body-vfx',
    async deliver(context) {
      const delivery = routes.get(context?.delivery?.deliveryKey);
      if (!delivery || context.sourceWorldBodyRoot !== sourceWorldBodyRoot || !isDeepStrictEqual(delivery, context.delivery)) {
        return {status: 'rejected'};
      }
      const routeContext = () => ({delivery: structuredClone(delivery), sourceWorldBodyRoot});
      const inputs = await resolve(routeContext());
      const event = inputs?.event;
      if (!verifyWorldEvent(event).valid || event.world_id !== worldId || event.event_id !== delivery.eventId
        || delivery.deliveryKey !== `${event.event_root}:${delivery.routeId}`
        || event.next_state_root !== delivery.sourceAuthorityRoot || event.world_time.simulation_tick !== delivery.tick
        || event.world_time.causal_sequence !== delivery.sequence || inputs.providerResult?.asset_id !== delivery.target) {
        return {status: 'rejected'};
      }
      const frame = await projectUrrfVsrVfxEventFrame(inputs);
      const outputRoot = frame.receipt.receipt_root;
      if (await present(frame, routeContext()) === false) return {status: 'rejected'};
      return {status: 'delivered', outputRoot};
    }
  };
}
