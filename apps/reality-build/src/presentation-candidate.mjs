import {isDeepStrictEqual} from 'node:util';
import {rootHash,seal,sha256} from './canonical.mjs';
import {verifySequenceFrame} from '@taowind/reality-studio-native';
import {verifySpatialSequenceCameraPlayback} from './sequence-camera-playback.mjs';
import {verifySpatialSequenceAudioPlayback} from './sequence-audio-playback.mjs';
import {normalizeSequencePlaybackSource,sampleSequencePlaybackBoundaries,sequencePlaybackSourcesMatch} from './sequence-playback-clock.mjs';

export const REALITY_BUILD_SPATIAL_PRESENTATION_FORMAT = 'reality-build.spatial-presentation-candidate.v0.1';
export const REALITY_BUILD_SPATIAL_PRESENTATION_VERSION = '0.1.0-alpha.1';
export const REALITY_BUILD_SPATIAL_ASSET_BUNDLE_FORMAT = 'reality-build.spatial-asset-bundle.v0.1';
export const REALITY_BUILD_SPATIAL_ASSET_BUNDLE_VERSION = '0.1.0-alpha.1';
export const REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_FORMAT = 'reality-build.sequence-frame-projection.v0.1';
export const REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_VERSION = '0.1.0-alpha.1';
export const SEQUENCE_ANIMATION_PLAYBACK_FORMAT = 'reality-build.sequence-animation-playback.v0.1';
const CANDIDATE_AUTHORITY = 'candidate-build-presentation-only';

export class RealityBuildSpatialPresentationCandidateError extends Error {
  constructor(code, message, details = undefined) {
    super(`${code}: ${message}`);
    this.name = 'RealityBuildSpatialPresentationCandidateError';
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = undefined) {
  throw new RealityBuildSpatialPresentationCandidateError(code, message, details);
}

function clone(value) {
  return structuredClone(value);
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function payloadBytes(value) {
  if (value instanceof Uint8Array) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  return null;
}

function decodePayload(value) {
  if (typeof value !== 'string' || Buffer.from(value, 'base64').toString('base64') !== value) return null;
  return new Uint8Array(Buffer.from(value, 'base64'));
}

function normalizeAssetBundle(assetBundle) {
  if (assetBundle?.format === REALITY_BUILD_SPATIAL_ASSET_BUNDLE_FORMAT) {
    if (!verifySpatialAssetBundle(assetBundle)) fail('REALITY_BUILD_SPATIAL_ASSET_BUNDLE_INVALID', 'Presentation asset bundle seal is invalid');
    return clone(assetBundle);
  }
  if (!isRecord(assetBundle) || !isRecord(assetBundle.manifest) || !Array.isArray(assetBundle.assets)) {
    fail('REALITY_BUILD_SPATIAL_ASSET_BUNDLE_INVALID', 'Presentation asset bundle requires a provider manifest and asset entries');
  }
  const assets = assetBundle.assets.map((entry, index) => {
    const record = isRecord(entry?.record) ? clone(entry.record) : null;
    const bytes = payloadBytes(entry?.payload) ?? decodePayload(entry?.payload_base64);
    if (!record || !String(record.id ?? '').trim() || !bytes) fail('REALITY_BUILD_SPATIAL_ASSET_ENTRY_INVALID', `Presentation asset ${index} is missing a record or byte payload`);
    if (record.byteLength !== bytes.byteLength || String(record.sha256 ?? '').toLowerCase() !== sha256(bytes)) {
      fail('REALITY_BUILD_SPATIAL_ASSET_PAYLOAD_MISMATCH', `Presentation asset ${record.id} does not match its declared length or SHA-256`);
    }
    return {record, payload_base64: Buffer.from(bytes).toString('base64')};
  }).sort((a, b) => String(a.record.id).localeCompare(String(b.record.id)));
  const base = {
    format: REALITY_BUILD_SPATIAL_ASSET_BUNDLE_FORMAT,
    version: REALITY_BUILD_SPATIAL_ASSET_BUNDLE_VERSION,
    provider_format: String(assetBundle.format ?? ''),
    provider_version: String(assetBundle.version ?? ''),
    provider_bundle_root: String(assetBundle.bundle_root ?? ''),
    manifest: clone(assetBundle.manifest),
    assets
  };
  if (!base.provider_format || !base.provider_version || !base.provider_bundle_root) fail('REALITY_BUILD_SPATIAL_ASSET_PROVIDER_ROOT_REQUIRED', 'Presentation asset bundle must retain the provider format, version, and bundle root');
  return {...base, asset_bundle_root: rootHash(base)};
}

export function verifySpatialAssetBundle(value) {
  try {
    if (!isRecord(value) || value.format !== REALITY_BUILD_SPATIAL_ASSET_BUNDLE_FORMAT || value.version !== REALITY_BUILD_SPATIAL_ASSET_BUNDLE_VERSION || !isRecord(value.manifest) || !Array.isArray(value.assets)) return false;
    const {asset_bundle_root: assetBundleRoot, ...base} = value;
    if (typeof assetBundleRoot !== 'string' || rootHash(base) !== assetBundleRoot) return false;
    const ids = new Set();
    for (const entry of value.assets) {
      const record = entry?.record;
      const bytes = decodePayload(entry?.payload_base64);
      if (!isRecord(record) || !String(record.id ?? '').trim() || ids.has(record.id) || !bytes) return false;
      if (record.byteLength !== bytes.byteLength || String(record.sha256 ?? '').toLowerCase() !== sha256(bytes)) return false;
      ids.add(record.id);
    }
    return Boolean(value.provider_format && value.provider_version && value.provider_bundle_root);
  } catch {
    return false;
  }
}

export function spatialAssetBundlePayloads(candidate) {
  const bundle = candidate?.presentation?.asset_bundle;
  if (!bundle) return null;
  if (!verifySpatialAssetBundle(bundle)) fail('REALITY_BUILD_SPATIAL_ASSET_BUNDLE_SEAL_INVALID', 'Presentation asset bundle seal or payload hash is invalid');
  return bundle.assets.map(entry => ({record: clone(entry.record), bytes: new Uint8Array(Buffer.from(entry.payload_base64, 'base64'))}));
}

function normalizeScene(scene) {
  if (!isRecord(scene) || scene.format !== 'vsr.spatial-scene.v0.4' || !Array.isArray(scene.nodes)) {
    fail('REALITY_BUILD_SPATIAL_PRESENTATION_SCENE_INVALID', 'Build presentation candidate requires a VSR spatial scene with nodes');
  }
  const nodeIds = new Set();
  for (const [index, node] of scene.nodes.entries()) {
    const nodeId = String(node?.id ?? '').trim();
    if (!nodeId) fail('REALITY_BUILD_SPATIAL_PRESENTATION_NODE_ID_INVALID', `VSR node ${index} has no id`);
    if (nodeIds.has(nodeId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_NODE_DUPLICATE', `VSR node id ${nodeId} is duplicated`);
    nodeIds.add(nodeId);
  }
  return {scene: clone(scene), nodeIds};
}

function normalizeAnimationNodeIds(value, scene, code) {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.some(nodeId => typeof nodeId !== 'string' || !nodeId.trim())) {
    fail(code, 'Animation node_ids must be an array of non-empty strings');
  }
  const nodeIds = [...new Set(value.map(nodeId => nodeId.trim()))].sort();
  const sceneNodeIds = new Set((scene.nodes ?? []).map(node => String(node?.id ?? '')));
  for (const nodeId of nodeIds) if (!sceneNodeIds.has(nodeId)) fail(code, `Animation node ${nodeId} is missing from the scene`);
  return nodeIds;
}

function normalizeAnimationPolicy(animationPolicy, scene) {
  if (animationPolicy === undefined || animationPolicy === null) return null;
  if (!isRecord(animationPolicy)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_POLICY_INVALID', 'Presentation animation policy must be an object');
  const mode = String(animationPolicy.mode ?? 'fixed-tick');
  const tickHz = Number(animationPolicy.tick_hz ?? animationPolicy.tickHz ?? 60);
  const speed = Number(animationPolicy.speed ?? 1);
  const phaseSeconds = Number(animationPolicy.phase_seconds ?? animationPolicy.phaseSeconds ?? 0);
  const loop = animationPolicy.loop !== false;
  if (mode !== 'fixed-tick') fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_MODE_UNSUPPORTED', 'Presentation animation policy must use fixed-tick time');
  if (!Number.isInteger(tickHz) || tickHz <= 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_TICK_HZ_INVALID', 'Presentation animation tick_hz must be a positive integer');
  if (!Number.isFinite(speed) || speed < 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_SPEED_INVALID', 'Presentation animation speed must be finite and non-negative');
  if (!Number.isFinite(phaseSeconds) || phaseSeconds < 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_PHASE_INVALID', 'Presentation animation phase_seconds must be finite and non-negative');

  const explicitSelection = animationPolicy.selection ?? animationPolicy.animation_selection;
  const inferredSelection = Array.isArray(animationPolicy.layers) ? 'layers' : isRecord(animationPolicy.graph) ? 'graph' : 'clip';
  const selection = String(explicitSelection ?? inferredSelection);
  if (!['clip', 'layers', 'graph'].includes(selection)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_SELECTION_INVALID', 'Presentation animation selection must be clip, layers, or graph');

  const animationIds = new Set((scene.animations ?? []).map(animation => String(animation?.id ?? '')));
  const requireClip = (clipId, code) => {
    const normalized = String(clipId ?? '').trim();
    if (!normalized) fail(code, 'Presentation animation clip_id is required');
    if (!animationIds.has(normalized)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_CLIP_MISSING', `Presentation animation clip ${normalized} is missing from the scene`);
    return normalized;
  };

  if (selection === 'clip') {
    if (animationPolicy.layers !== undefined || animationPolicy.graph !== undefined) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_SELECTION_INVALID', 'Clip animation policy cannot also contain layers or graph');
    const clipId = requireClip(animationPolicy.clip_id ?? animationPolicy.clipId, 'REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_CLIP_REQUIRED');
    return {mode, clip_id: clipId, tick_hz: tickHz, speed, phase_seconds: phaseSeconds, loop};
  }

  if (selection === 'layers') {
    if (!Array.isArray(animationPolicy.layers) || animationPolicy.layers.length === 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYERS_INVALID', 'Layer animation policy needs at least one layer');
    const layers = animationPolicy.layers.map((layer, index) => {
      if (!isRecord(layer)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_INVALID', `Animation layer ${index} must be an object`);
      const clipId = requireClip(layer.clip_id ?? layer.clipId, 'REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_CLIP_REQUIRED');
      const weight = Number(layer.weight ?? 1);
      if (!Number.isFinite(weight) || weight < 0 || weight > 1) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_WEIGHT_INVALID', `Animation layer ${index} weight must be between 0 and 1`);
      const layerLoop = layer.loop === undefined ? loop : layer.loop;
      if (typeof layerLoop !== 'boolean') fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_LOOP_INVALID', `Animation layer ${index} loop must be boolean`);
      const blendMode = String(layer.mode ?? 'override');
      if (!['override', 'additive'].includes(blendMode)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_MODE_INVALID', `Animation layer ${index} mode is unsupported`);
      const nodeIds = normalizeAnimationNodeIds(layer.node_ids ?? layer.nodeIds, scene, 'REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_NODES_INVALID');
      return {clip_id: clipId, weight, loop: layerLoop, mode: blendMode, ...(nodeIds ? {node_ids: nodeIds} : {})};
    });
    return {mode, selection, tick_hz: tickHz, speed, phase_seconds: phaseSeconds, loop, layers};
  }

  if (!isRecord(animationPolicy.graph) || !Array.isArray(animationPolicy.graph.states) || animationPolicy.graph.states.length === 0) {
    fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_INVALID', 'Graph animation policy needs a non-empty graph state list');
  }
  const graphStates = animationPolicy.graph.states.map((state, index) => {
    if (!isRecord(state)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_INVALID', `Animation graph state ${index} must be an object`);
    const id = String(state.id ?? '').trim();
    if (!id) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_INVALID', `Animation graph state ${index} needs an id`);
    const clipId = requireClip(state.clip_id ?? state.clipId, 'REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_CLIP_REQUIRED');
    const stateSpeed = Number(state.speed ?? 1);
    if (!Number.isFinite(stateSpeed) || stateSpeed <= 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_SPEED_INVALID', `Animation graph state ${id} speed must be positive`);
    const stateLoop = state.loop === undefined ? loop : state.loop;
    if (typeof stateLoop !== 'boolean') fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_LOOP_INVALID', `Animation graph state ${id} loop must be boolean`);
    const nodeIds = normalizeAnimationNodeIds(state.node_ids ?? state.nodeIds, scene, 'REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_NODES_INVALID');
    return {id, clip_id: clipId, speed: stateSpeed, loop: stateLoop, ...(nodeIds ? {node_ids: nodeIds} : {})};
  });
  const stateIds = new Set(graphStates.map(state => state.id));
  if (new Set(graphStates.map(state => state.id)).size !== graphStates.length) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_DUPLICATE', 'Animation graph state ids must be unique');
  const initialState = String(animationPolicy.graph.initial_state ?? animationPolicy.graph.initialState ?? '').trim();
  if (!initialState || !stateIds.has(initialState)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_INITIAL_STATE_INVALID', 'Animation graph initial_state must reference a declared state');
  const stateId = String(animationPolicy.state_id ?? animationPolicy.stateId ?? initialState).trim();
  if (!stateIds.has(stateId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_STATE_MISSING', `Animation graph state ${stateId} is not declared`);
  let transition;
  if (animationPolicy.transition !== undefined && animationPolicy.transition !== null) {
    if (!isRecord(animationPolicy.transition)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_TRANSITION_INVALID', 'Animation graph transition must be an object');
    const fromStateId = String(animationPolicy.transition.from_state_id ?? animationPolicy.transition.fromStateId ?? '').trim();
    const toStateId = String(animationPolicy.transition.to_state_id ?? animationPolicy.transition.toStateId ?? '').trim();
    const progress = Number(animationPolicy.transition.progress);
    if (!stateIds.has(fromStateId) || !stateIds.has(toStateId) || !Number.isFinite(progress) || progress < 0 || progress > 1) {
      fail('REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_TRANSITION_INVALID', 'Animation graph transition must reference declared states and use progress from 0 to 1');
    }
    transition = {from_state_id: fromStateId, to_state_id: toStateId, progress};
  }
  return {mode, selection, tick_hz: tickHz, speed, phase_seconds: phaseSeconds, loop, graph: {initial_state: initialState, states: graphStates}, state_id: stateId, ...(transition ? {transition} : {})};
}

function normalizeSequenceAnimationLayers(layers, scene, {allowEmpty = false} = {}) {
  if (!Array.isArray(layers) || (!allowEmpty && layers.length === 0)) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_LAYERS_INVALID', 'Sequence frame projection needs at least one animation layer');
  const animationIds = new Set((scene.animations ?? []).map(animation => String(animation?.id ?? '')));
  return layers.map((layer, index) => {
    if (!isRecord(layer)) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_LAYER_INVALID', `Sequence frame animation layer ${index} must be an object`);
    const clipId = String(layer.clip_id ?? layer.clipId ?? '').trim();
    const trackId = String(layer.track_id ?? layer.trackId ?? '').trim();
    const sequenceClipId = String(layer.sequence_clip_id ?? clipId).trim();
    const timeSeconds = Number(layer.time_seconds ?? layer.timeSeconds ?? 0);
    const weight = Number(layer.weight ?? 1);
    const loop = layer.loop !== false;
    const mode = String(layer.mode ?? 'override');
    if (!clipId || !animationIds.has(clipId)) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_CLIP_MISSING', `Sequence frame animation clip ${clipId || index} is missing from the scene`);
    if (!trackId || !sequenceClipId) fail('REALITY_BUILD_SEQUENCE_ANIMATION_TRACK_REQUIRED', `Sequence frame animation layer ${index} needs track_id and a Sequence clip id`);
    if (!Number.isFinite(timeSeconds) || timeSeconds < 0) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_TIME_INVALID', `Sequence frame animation layer ${index} time_seconds must be finite and non-negative`);
    if (!Number.isFinite(weight) || weight < 0 || weight > 1) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_WEIGHT_INVALID', `Sequence frame animation layer ${index} weight must be between 0 and 1`);
    if (typeof layer.loop !== 'undefined' && typeof layer.loop !== 'boolean') fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_LOOP_INVALID', `Sequence frame animation layer ${index} loop must be boolean`);
    if (!['override', 'additive'].includes(mode)) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_MODE_INVALID', `Sequence frame animation layer ${index} mode is unsupported`);
    const nodeIds = normalizeAnimationNodeIds(layer.node_ids ?? layer.nodeIds, scene, 'REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_NODES_INVALID');
    return {track_id: trackId, clip_id: clipId, ...(sequenceClipId !== clipId ? {sequence_clip_id: sequenceClipId} : {}), time_seconds: timeSeconds, weight, loop, mode, ...(nodeIds ? {node_ids: nodeIds} : {})};
  });
}

function normalizeSequenceCameraBinding(binding, scene) {
  if (binding === null || binding === undefined) return null;
  if (!isRecord(binding)) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_INVALID', 'Sequence camera binding must be an object');
  const trackId = String(binding.track_id ?? binding.trackId ?? '').trim();
  const clipId = String(binding.clip_id ?? binding.clipId ?? '').trim();
  const cameraId = String(binding.camera_id ?? binding.cameraId ?? '').trim();
  if (!trackId || !clipId || !cameraId) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_REQUIRED', 'Sequence camera binding needs track_id, clip_id and camera_id');
  if (!(scene.cameras ?? []).some(camera => String(camera?.id ?? '') === cameraId)) fail('REALITY_BUILD_SEQUENCE_CAMERA_MISSING', `Sequence camera ${cameraId} is missing from the scene`);
  return {track_id: trackId, clip_id: clipId, camera_id: cameraId};
}

function normalizeSequenceFrameProjection(value, scene) {
  if (!isRecord(value) || value.format !== REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_FORMAT || value.version !== REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_VERSION || value.authority !== CANDIDATE_AUTHORITY) {
    fail('REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_INVALID', 'Sequence frame projection format, version or authority is invalid');
  }
  const {projection_root: projectionRoot, ...base} = value;
  if (!projectionRoot || rootHash(base) !== projectionRoot) fail('REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_ROOT_INVALID', 'Sequence frame projection root is invalid');
  const frame = base.frame;
  if (!isRecord(frame) || frame.format !== 'reality-studio.sequence-frame.v1.6' || !String(frame.sequence_id ?? '').trim()) fail('REALITY_BUILD_SEQUENCE_FRAME_INVALID', 'Sequence frame projection requires a Studio sequence frame');
  if (!String(base.sequence_id ?? '').trim() || base.sequence_id !== frame.sequence_id) fail('REALITY_BUILD_SEQUENCE_ID_MISMATCH', 'Sequence frame projection sequence_id must match the Studio frame');
  if (!String(base.sequence_root ?? '').trim() || !String(frame.frame_root ?? '').trim() || !String(frame.authority_root ?? '').trim() || !String(frame.presentation_root ?? '').trim()) fail('REALITY_BUILD_SEQUENCE_FRAME_ROOTS_REQUIRED', 'Sequence frame projection must retain sequence and frame roots');
  if (!Number.isFinite(Number(frame.time)) || Number(frame.time) < 0) fail('REALITY_BUILD_SEQUENCE_FRAME_TIME_INVALID', 'Sequence frame time must be finite and non-negative');
  if (!Array.isArray(frame.active) || !Array.isArray(frame.presentation_state) || !Array.isArray(frame.authority_events)) fail('REALITY_BUILD_SEQUENCE_FRAME_SHAPE_INVALID', 'Sequence frame active, presentation_state and authority_events must be arrays');
  if (!verifySequenceFrame(frame, {sequenceRoot: base.sequence_root})) fail('REALITY_BUILD_SEQUENCE_FRAME_EVIDENCE_INVALID', 'Sequence frame roots must match the recorded Studio frame');
  const activeAnimation = frame.presentation_state.filter(entry => entry?.track_type === 'animation');
  const activeCamera = frame.presentation_state.filter(entry => entry?.track_type === 'camera');
  if (activeCamera.length > 1) fail('REALITY_BUILD_SEQUENCE_FRAME_CAMERA_AMBIGUOUS', 'Sequence frame projection supports at most one active camera presentation clip');
  const cameraBinding = normalizeSequenceCameraBinding(base.camera_binding, scene);
  if (activeCamera.length === 0 && cameraBinding) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_UNUSED', 'Sequence camera binding has no active Studio camera clip');
  if (activeCamera.length === 1) {
    if (!cameraBinding) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_REQUIRED', 'Active Studio camera clip needs an explicit camera binding');
    if (cameraBinding.track_id !== String(activeCamera[0].track_id ?? '') || cameraBinding.clip_id !== String(activeCamera[0].clip_id ?? '')) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_MISMATCH', 'Sequence camera binding does not match the active Studio camera presentation state');
    const payloadCameraId = String(activeCamera[0].payload?.camera_id ?? activeCamera[0].payload?.cameraId ?? '').trim();
    if (payloadCameraId && payloadCameraId !== cameraBinding.camera_id) fail('REALITY_BUILD_SEQUENCE_CAMERA_ID_MISMATCH', 'Sequence camera binding does not match the authored camera_id payload');
  }
  if (!activeAnimation.length && !activeCamera.length) fail('REALITY_BUILD_SEQUENCE_FRAME_SUPPORTED_PRESENTATION_REQUIRED', 'Sequence frame projection needs an active animation or camera presentation clip');
  const animationLayers = normalizeSequenceAnimationLayers(base.animation_layers, scene, {allowEmpty: activeAnimation.length === 0});
  if (activeAnimation.length !== animationLayers.length) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_COUNT_MISMATCH', 'Sequence frame animation layers must cover every active Studio animation clip exactly once');
  for (const [index, entry] of activeAnimation.entries()) {
    const layer = animationLayers[index];
    if (layer.track_id !== String(entry.track_id ?? '') || (layer.sequence_clip_id ?? layer.clip_id) !== String(entry.clip_id ?? '')) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_ORDER_MISMATCH', `Sequence frame animation layer ${index} does not match the active Studio presentation state`);
    if (layer.time_seconds !== Number(entry.local_time ?? 0)) fail('REALITY_BUILD_SEQUENCE_FRAME_ANIMATION_TIME_MISMATCH', `Sequence frame animation layer ${index} does not use the Studio clip time`);
  }
  return {...base, animation_layers: animationLayers, ...(cameraBinding ? {camera_binding: cameraBinding} : {}), projection_root: projectionRoot};
}

const sequenceClipKey = (trackId, clipId) => JSON.stringify([trackId, clipId]);

function indexSequenceAnimationBindings(animationBindings, scene) {
  if (!Array.isArray(animationBindings)) fail('REALITY_BUILD_SEQUENCE_ANIMATION_BINDINGS_INVALID', 'Sequence animation bindings must be an array');
  const bindings = new Map();
  for (const [index, binding] of animationBindings.entries()) {
    if (!isRecord(binding)) fail('REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_INVALID', `Sequence animation binding ${index} must be an object`);
    const clipId = String(binding.clip_id ?? binding.clipId ?? '').trim();
    const trackId = String(binding.track_id ?? binding.trackId ?? '').trim();
    const sequenceClipId = String(binding.sequence_clip_id ?? clipId).trim();
    if (!clipId || !trackId || !sequenceClipId) fail('REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_REQUIRED', `Sequence animation binding ${index} needs track_id and clip_id`);
    const nodeIds = normalizeAnimationNodeIds(binding.node_ids ?? binding.nodeIds, scene, 'REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_NODES_INVALID');
    const key = sequenceClipKey(trackId, sequenceClipId);
    if (bindings.has(key)) fail('REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_DUPLICATE', `Sequence animation binding ${key} is duplicated`);
    bindings.set(key, {track_id: trackId, clip_id: clipId, ...(sequenceClipId !== clipId ? {sequence_clip_id: sequenceClipId} : {}), weight: Number(binding.weight ?? 1), loop: binding.loop !== false, mode: String(binding.mode ?? 'override'), ...(nodeIds ? {node_ids: nodeIds} : {})});
  }
  return bindings;
}

function sequenceAnimationLayers(frame, bindings, clockForClip) {
  return frame.presentation_state.filter(entry => entry?.track_type === 'animation').map(entry => {
    const key = sequenceClipKey(String(entry.track_id ?? ''), String(entry.clip_id ?? ''));
    const binding = bindings.get(key);
    if (!binding) fail('REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_MISSING', `Sequence animation binding ${key} is missing`);
    return {...binding, ...clockForClip(entry, key)};
  });
}

export function createSpatialSequenceAnimationPlayback({scene, sequence, stepHz = 60, animationBindings = []} = {}) {
  const {authored, endTick} = normalizeSequencePlaybackSource(sequence, stepHz, 'animation');
  const sceneDefinition = normalizeScene(scene).scene;
  const bindings = indexSequenceAnimationBindings(animationBindings, sceneDefinition);
  const studioBindings = normalizeSequenceAnimationLayers([...bindings.values()], sceneDefinition, {allowEmpty: true})
    .map(({time_seconds, ...binding}) => binding);
  const starts = new Map();
  for (const track of authored.tracks) {
    if (track.type !== 'animation' || track.muted) continue;
    for (const clip of track.clips) {
      if (!clip.enabled) continue;
      const key = sequenceClipKey(String(track.track_id), String(clip.clip_id));
      if (starts.has(key)) fail('SEQUENCE_ANIMATION_PLAYBACK_CLIP_DUPLICATE', `Studio animation clip ${key} is duplicated`);
      starts.set(key, clip.start);
    }
  }

  const cuts = [];
  let previousLayers = null;
  for (const {tick, frame} of sampleSequencePlaybackBoundaries(authored, stepHz, endTick, 'animation')) {
    const layers = sequenceAnimationLayers(frame, bindings, (_entry, key) => ({start_seconds: starts.get(key)}));
    if (isDeepStrictEqual(layers, previousLayers)) continue;
    previousLayers = layers;
    cuts.push({tick, animation_layers: layers, studio_frame_root: frame.frame_root});
  }
  return {...seal({
    format: SEQUENCE_ANIMATION_PLAYBACK_FORMAT,
    version: '0.1.0',
    authority: CANDIDATE_AUTHORITY,
    source: 'reality-studio.evaluateSequence',
    sequence_id: authored.sequence_id,
    sequence_root: authored.sequence_root,
    step_hz: stepHz,
    duration_seconds: authored.duration,
    end_tick: endTick,
    cuts,
  }, 'playback_root'), studio_sequence: authored, studio_bindings: studioBindings};
}

export function verifySpatialSequenceAnimationPlayback(value, scene) {
  try {
    const expected = createSpatialSequenceAnimationPlayback({
      scene, sequence: value?.studio_sequence, stepHz: value?.step_hz, animationBindings: value?.studio_bindings,
    });
    return isDeepStrictEqual(value, expected);
  } catch {
    return false;
  }
}

/**
 * Convert a Studio-owned evaluated Sequence frame into an explicit Build
 * candidate projection. Studio owns timeline evaluation and Build binds VSR resources.
 */
export function createSpatialSequenceFrameProjection({scene, sequence, frame, animationBindings = [], cameraBindings = []} = {}) {
  const normalizedScene = normalizeScene(scene).scene;
  if (!isRecord(sequence) || sequence.format !== 'reality-studio.sequence.v1.7' || sequence.version !== '1.7.0-alpha.1') fail('REALITY_BUILD_SEQUENCE_INVALID', 'Sequence frame projection requires a Reality Studio sequence v1.7');
  if (!String(sequence.sequence_id ?? '').trim() || !String(sequence.sequence_root ?? '').trim()) fail('REALITY_BUILD_SEQUENCE_ROOTS_REQUIRED', 'Sequence frame projection requires sequence_id and sequence_root');
  if (!isRecord(frame) || frame.format !== 'reality-studio.sequence-frame.v1.6' || frame.sequence_id !== sequence.sequence_id) fail('REALITY_BUILD_SEQUENCE_FRAME_INVALID', 'Sequence frame must come from the supplied Studio sequence');
  if (!verifySequenceFrame(frame, {sequence})) fail('REALITY_BUILD_SEQUENCE_FRAME_SOURCE_MISMATCH', 'Sequence frame roots and clip selection must match the supplied Studio sequence');
  if (!Array.isArray(cameraBindings)) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDINGS_INVALID', 'Sequence camera bindings must be an array');
  const bindings = indexSequenceAnimationBindings(animationBindings, normalizedScene);
  const animationLayers = sequenceAnimationLayers(frame, bindings, entry => ({time_seconds: Number(entry.local_time ?? 0)}));
  const activeCamera = frame.presentation_state.filter(entry => entry?.track_type === 'camera');
  if (activeCamera.length > 1) fail('REALITY_BUILD_SEQUENCE_FRAME_CAMERA_AMBIGUOUS', 'Sequence frame projection supports at most one active camera presentation clip');
  const normalizedCameraBindings = cameraBindings.map(binding => normalizeSequenceCameraBinding(binding, normalizedScene));
  let cameraBinding = null;
  if (activeCamera.length === 1) {
    const entry = activeCamera[0];
    const key = sequenceClipKey(String(entry.track_id ?? ''), String(entry.clip_id ?? ''));
    const matches = normalizedCameraBindings.filter(binding => sequenceClipKey(binding.track_id, binding.clip_id) === key);
    if (matches.length !== 1) fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_MISSING', `Sequence camera binding ${key} is missing or duplicated`);
    cameraBinding = matches[0];
  } else if (normalizedCameraBindings.length) {
    fail('REALITY_BUILD_SEQUENCE_CAMERA_BINDING_UNUSED', 'Sequence camera binding has no active Studio camera clip');
  }
  if (!animationLayers.length && !cameraBinding) fail('REALITY_BUILD_SEQUENCE_FRAME_SUPPORTED_PRESENTATION_REQUIRED', 'Sequence frame projection needs an active animation or camera presentation clip');
  const base = {
    format: REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_FORMAT,
    version: REALITY_BUILD_SEQUENCE_FRAME_PROJECTION_VERSION,
    authority: CANDIDATE_AUTHORITY,
    sequence_id: String(sequence.sequence_id),
    sequence_root: String(sequence.sequence_root),
    frame: clone(frame),
    animation_layers: animationLayers,
    source: 'reality-studio.evaluateSequence',
    ...(cameraBinding ? {camera_binding: cameraBinding} : {})
  };
  const projection = {...base, projection_root: rootHash(base)};
  return normalizeSequenceFrameProjection(projection, normalizedScene);
}

export function verifySpatialSequenceFrameProjection(value, scene) {
  try {
    const normalized = normalizeSequenceFrameProjection(value, scene);
    return rootHash(normalized) === rootHash(value);
  } catch {
    return false;
  }
}

/**
 * Derive an explicit candidate-only provider-record to world-mesh plan. The
 * provider metadata is used only to name the source mesh; records that do not
 * identify a mesh present in the scene (for example a showcase asset) remain
 * packaged but are deliberately not bound implicitly.
 */
export function createSpatialAssetBindingPlan({scene, assetBundle} = {}) {
  const normalizedScene = normalizeScene(scene).scene;
  const normalizedBundle = normalizeAssetBundle(assetBundle);
  const meshIds = new Set((normalizedScene.meshes ?? []).map(mesh => String(mesh?.id ?? '')).filter(Boolean));
  const nodeIdsByMesh = new Map();
  for (const node of normalizedScene.nodes) {
    const meshId = String(node?.meshId ?? '').trim();
    if (!meshId || !meshIds.has(meshId)) continue;
    const list = nodeIdsByMesh.get(meshId) ?? [];
    list.push(String(node.id));
    nodeIdsByMesh.set(meshId, list);
  }
  const groups = new Map();
  for (const entry of normalizedBundle.assets) {
    const record = entry.record;
    const sourceMeshId = String(record.metadata?.source_mesh_id ?? '').trim();
    const lod = Number(record.metadata?.lod);
    if (!sourceMeshId || !meshIds.has(sourceMeshId) || !Number.isInteger(lod) || lod < 0 || !(nodeIdsByMesh.get(sourceMeshId)?.length)) continue;
    const group = groups.get(sourceMeshId) ?? {mode: 'replace-mesh', source_mesh_id: sourceMeshId, node_ids: [...new Set(nodeIdsByMesh.get(sourceMeshId))].sort(), assets: []};
    group.assets.push({asset_id: String(record.id), lod, cell_ids: [...new Set(record.cellIds ?? [])].map(String).sort()});
    groups.set(sourceMeshId, group);
  }
  return [...groups.values()].sort((a, b) => a.source_mesh_id.localeCompare(b.source_mesh_id)).map(group => ({
    ...group,
    assets: group.assets.sort((a, b) => a.lod - b.lod || a.asset_id.localeCompare(b.asset_id)),
  }));
}

function normalizeAssetBindings(bindings, scene, assetBundle) {
  if (bindings === undefined || (Array.isArray(bindings) && bindings.length === 0)) return [];
  if (!Array.isArray(bindings)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDINGS_INVALID', 'Presentation asset bindings must be an array');
  if (!assetBundle) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BUNDLE_REQUIRED', 'Presentation asset bindings require an asset bundle');
  const sceneMeshIds = new Set((scene.meshes ?? []).map(mesh => String(mesh?.id ?? '')).filter(Boolean));
  const sceneNodes = new Map(scene.nodes.map(node => [String(node.id), node]));
  const records = new Map(assetBundle.assets.map(entry => [String(entry.record.id), entry.record]));
  const sourceMeshIds = new Set();
  const assetIds = new Set();
  return bindings.map((binding, index) => {
    if (!isRecord(binding)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_INVALID', `Presentation asset binding ${index} is not an object`);
    const mode = String(binding.mode ?? 'replace-mesh');
    const sourceMeshId = String(binding.source_mesh_id ?? binding.sourceMeshId ?? '').trim();
    const nodeIds = [...new Set((binding.node_ids ?? binding.nodeIds ?? []).map(String))].sort();
    if (mode !== 'replace-mesh') fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_MODE_UNSUPPORTED', `Presentation asset binding ${index} must use replace-mesh`);
    if (!sourceMeshId || !sceneMeshIds.has(sourceMeshId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_SOURCE_MISSING', `Presentation asset binding ${index} names an unknown source mesh`);
    if (sourceMeshIds.has(sourceMeshId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_DUPLICATE_SOURCE', `Presentation source mesh ${sourceMeshId} is bound more than once`);
    if (!nodeIds.length) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_NODES_REQUIRED', `Presentation asset binding ${index} needs target nodes`);
    for (const nodeId of nodeIds) if (!sceneNodes.has(nodeId) || sceneNodes.get(nodeId)?.meshId !== sourceMeshId) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_NODE_MISMATCH', `Presentation asset binding ${index} targets a node outside ${sourceMeshId}`);
    if (!Array.isArray(binding.assets) || !binding.assets.length) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_ASSETS_REQUIRED', `Presentation asset binding ${index} needs provider assets`);
    const assets = binding.assets.map((asset, assetIndex) => {
      const assetId = String(asset?.asset_id ?? asset?.assetId ?? '').trim();
      const lod = Number(asset?.lod);
      const record = records.get(assetId);
      if (!assetId || !record || assetIds.has(assetId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_ASSET_INVALID', `Presentation asset binding ${index} asset ${assetIndex} is invalid or duplicated`);
      if (!Number.isInteger(lod) || lod < 0 || String(record.metadata?.source_mesh_id ?? '') !== sourceMeshId || Number(record.metadata?.lod) !== lod) fail('REALITY_BUILD_SPATIAL_PRESENTATION_ASSET_BINDING_RECORD_MISMATCH', `Presentation asset binding ${index} asset ${assetId} does not match its provider metadata`);
      assetIds.add(assetId);
      return {asset_id: assetId, lod, cell_ids: [...new Set((asset.cell_ids ?? asset.cellIds ?? record.cellIds ?? []).map(String))].sort()};
    }).sort((a, b) => a.lod - b.lod || a.asset_id.localeCompare(b.asset_id));
    sourceMeshIds.add(sourceMeshId);
    return {...clone(binding), mode, source_mesh_id: sourceMeshId, node_ids: nodeIds, assets};
  }).sort((a, b) => a.source_mesh_id.localeCompare(b.source_mesh_id));
}

function normalizeBindings(bindings, nodeIds) {
  if (!Array.isArray(bindings)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDINGS_INVALID', 'Presentation bindings must be an array');
  const bodyIds = new Set();
  const normalized = [];
  for (const [index, binding] of bindings.entries()) {
    if (!isRecord(binding)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDING_INVALID', `Presentation binding ${index} is not an object`);
    const bodyId = String(binding.body_id ?? binding.bodyId ?? '').trim();
    const nodeId = String(binding.node_id ?? binding.nodeId ?? '').trim();
    const positionScale = Number(binding.position_scale ?? binding.positionScale ?? 1000);
    if (!bodyId || !nodeId) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDING_ID_INVALID', `Presentation binding ${index} needs body_id and node_id`);
    if (bodyIds.has(bodyId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDING_DUPLICATE_BODY', `Presentation body ${bodyId} is bound more than once`);
    if (!nodeIds.has(nodeId)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDING_NODE_MISSING', `Presentation node ${nodeId} does not exist`);
    if (!Number.isFinite(positionScale) || positionScale <= 0) fail('REALITY_BUILD_SPATIAL_PRESENTATION_BINDING_SCALE_INVALID', `Presentation binding ${index} has an invalid position scale`);
    bodyIds.add(bodyId);
    normalized.push({
      ...clone(binding),
      body_id: bodyId,
      node_id: nodeId,
      position_scale: positionScale,
    });
  }
  return normalized;
}

export function createSpatialPresentationCandidate({projectRoot, scene, source, bindings = [], assetBundle = null, assetBindings = [], animationPolicy = null, sequenceFrameProjection = null, sequenceCameraPlayback = null, sequenceAnimationPlayback = null, sequenceAudioPlayback = null} = {}) {
  const normalizedProjectRoot = String(projectRoot ?? '').trim();
  if (!normalizedProjectRoot) fail('REALITY_BUILD_SPATIAL_PRESENTATION_PROJECT_ROOT_INVALID', 'Build presentation candidate requires a project root');
  if (!isRecord(source)) fail('REALITY_BUILD_SPATIAL_PRESENTATION_SOURCE_INVALID', 'Build presentation candidate requires a structured source reference');
  const normalizedScene = normalizeScene(scene);
  const normalizedBindings = normalizeBindings(bindings, normalizedScene.nodeIds);
  const normalizedAssetBundle = assetBundle === null || assetBundle === undefined ? null : normalizeAssetBundle(assetBundle);
  const normalizedAssetBindings = normalizeAssetBindings(assetBindings, normalizedScene.scene, normalizedAssetBundle);
  const normalizedAnimationPolicy = normalizeAnimationPolicy(animationPolicy, normalizedScene.scene);
  const normalizedSequenceFrameProjection = sequenceFrameProjection === null || sequenceFrameProjection === undefined ? null : normalizeSequenceFrameProjection(sequenceFrameProjection, normalizedScene.scene);
  if (normalizedAnimationPolicy && normalizedSequenceFrameProjection) fail('REALITY_BUILD_PRESENTATION_ANIMATION_OWNER_CONFLICT', 'A presentation candidate cannot mix fixed animation_policy with a Studio sequence frame projection');
  const hasCameraPlayback = sequenceCameraPlayback !== null && sequenceCameraPlayback !== undefined;
  if (hasCameraPlayback && !verifySpatialSequenceCameraPlayback(sequenceCameraPlayback, normalizedScene.scene)) fail('SEQUENCE_CAMERA_PLAYBACK_INVALID', 'Camera playback must retain its Studio sequence and VSR camera bindings');
  if (hasCameraPlayback && normalizedSequenceFrameProjection?.camera_binding) fail('REALITY_BUILD_PRESENTATION_CAMERA_OWNER_CONFLICT', 'A frame camera and camera playback cannot control the same presentation');
  const hasAnimationPlayback = sequenceAnimationPlayback !== null && sequenceAnimationPlayback !== undefined;
  if (hasAnimationPlayback && !verifySpatialSequenceAnimationPlayback(sequenceAnimationPlayback, normalizedScene.scene)) fail('SEQUENCE_ANIMATION_PLAYBACK_INVALID', 'Animation playback must retain its Studio sequence and VSR animation bindings');
  if (hasAnimationPlayback && (normalizedAnimationPolicy || normalizedSequenceFrameProjection?.animation_layers.length)) fail('REALITY_BUILD_PRESENTATION_ANIMATION_OWNER_CONFLICT', 'Animation playback requires ownership of the presentation animation slots');
  const hasAudioPlayback = sequenceAudioPlayback !== null && sequenceAudioPlayback !== undefined;
  if (hasAudioPlayback && !verifySpatialSequenceAudioPlayback(sequenceAudioPlayback)) fail('SEQUENCE_AUDIO_PLAYBACK_INVALID', 'Audio playback must retain its Studio sequence and cue bindings');
  if (!sequencePlaybackSourcesMatch(sequenceCameraPlayback, sequenceAnimationPlayback, sequenceAudioPlayback)) fail('SEQUENCE_PLAYBACK_SOURCE_MISMATCH', 'Playback tracks must share the same Studio sequence and fixed clock');
  const sourceBase = {
    format: REALITY_BUILD_SPATIAL_PRESENTATION_FORMAT,
    version: REALITY_BUILD_SPATIAL_PRESENTATION_VERSION,
    authority: CANDIDATE_AUTHORITY,
    project_root: normalizedProjectRoot,
    source: clone(source),
    scene_root: rootHash(normalizedScene.scene),
    bindings: normalizedBindings,
    ...(normalizedAssetBundle ? {asset_bundle: normalizedAssetBundle} : {}),
    ...(normalizedAssetBindings.length ? {asset_bindings: normalizedAssetBindings} : {}),
    ...(normalizedAnimationPolicy ? {animation_policy: normalizedAnimationPolicy} : {}),
    ...(normalizedSequenceFrameProjection ? {sequence_frame_projection: normalizedSequenceFrameProjection} : {}),
    ...(hasCameraPlayback ? {sequence_camera_playback: clone(sequenceCameraPlayback)} : {}),
    ...(hasAnimationPlayback ? {sequence_animation_playback: clone(sequenceAnimationPlayback)} : {}),
    ...(hasAudioPlayback ? {sequence_audio_playback: clone(sequenceAudioPlayback)} : {}),
  };
  const presentationSourceRoot = rootHash(sourceBase);
  const presentation = {
    ...sourceBase,
    scene: normalizedScene.scene,
    presentation_source_root: presentationSourceRoot,
    presentation_root: rootHash({...sourceBase, presentation_source_root: presentationSourceRoot}),
  };
  return {
    format: REALITY_BUILD_SPATIAL_PRESENTATION_FORMAT,
    version: REALITY_BUILD_SPATIAL_PRESENTATION_VERSION,
    authority: CANDIDATE_AUTHORITY,
    presentation,
  };
}

export function verifySpatialPresentationCandidate(value, {projectRoot = null} = {}) {
  try {
    if (!value || value.format !== REALITY_BUILD_SPATIAL_PRESENTATION_FORMAT || value.version !== REALITY_BUILD_SPATIAL_PRESENTATION_VERSION || value.authority !== CANDIDATE_AUTHORITY) return false;
    const presentation = value.presentation;
    if (!isRecord(presentation) || presentation.format !== REALITY_BUILD_SPATIAL_PRESENTATION_FORMAT || presentation.version !== REALITY_BUILD_SPATIAL_PRESENTATION_VERSION || presentation.authority !== CANDIDATE_AUTHORITY) return false;
    if (typeof presentation.project_root !== 'string' || !presentation.project_root.trim()) return false;
    if (projectRoot !== null && presentation.project_root !== projectRoot) return false;
    const {presentation_root: presentationRoot, scene, ...presentationBase} = presentation;
    if (!presentationRoot || !scene || rootHash(presentationBase) !== presentationRoot) return false;
    if (!isRecord(presentationBase.source) || !Array.isArray(presentationBase.bindings)) return false;
    if (presentationBase.asset_bundle !== undefined && !verifySpatialAssetBundle(presentationBase.asset_bundle)) return false;
    const normalizedScene = normalizeScene(scene);
    if (rootHash(scene) !== presentationBase.scene_root) return false;
    if (presentation.presentation_source_root !== rootHash({...presentationBase, presentation_source_root: undefined})) return false;
    if (presentationBase.asset_bindings !== undefined) {
      const normalizedAssetBindings = normalizeAssetBindings(presentationBase.asset_bindings, normalizedScene.scene, presentationBase.asset_bundle);
      if (normalizedAssetBindings.some((binding, index) => rootHash(binding) !== rootHash(presentationBase.asset_bindings[index]))) return false;
    }
    if (presentationBase.animation_policy !== undefined) {
      const normalizedAnimationPolicy = normalizeAnimationPolicy(presentationBase.animation_policy, normalizedScene.scene);
      if (rootHash(normalizedAnimationPolicy) !== rootHash(presentationBase.animation_policy)) return false;
    }
    if (presentationBase.sequence_frame_projection !== undefined) {
      if (presentationBase.animation_policy !== undefined) return false;
      if (!verifySpatialSequenceFrameProjection(presentationBase.sequence_frame_projection, normalizedScene.scene)) return false;
    }
    if (presentationBase.sequence_camera_playback !== undefined) {
      if (presentationBase.sequence_frame_projection?.camera_binding) return false;
      if (!verifySpatialSequenceCameraPlayback(presentationBase.sequence_camera_playback, normalizedScene.scene)) return false;
    }
    if (presentationBase.sequence_animation_playback !== undefined) {
      if (presentationBase.animation_policy !== undefined || presentationBase.sequence_frame_projection?.animation_layers.length) return false;
      if (!verifySpatialSequenceAnimationPlayback(presentationBase.sequence_animation_playback, normalizedScene.scene)) return false;
    }
    if (presentationBase.sequence_audio_playback !== undefined && !verifySpatialSequenceAudioPlayback(presentationBase.sequence_audio_playback)) return false;
    if (!sequencePlaybackSourcesMatch(presentationBase.sequence_camera_playback, presentationBase.sequence_animation_playback, presentationBase.sequence_audio_playback)) return false;
    return normalizeBindings(presentationBase.bindings, normalizedScene.nodeIds).every((binding, index) => rootHash(binding) === rootHash(presentationBase.bindings[index]));
  } catch {
    return false;
  }
}
