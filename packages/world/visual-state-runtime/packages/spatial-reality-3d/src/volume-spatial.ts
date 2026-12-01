import { cryptographicHash } from '../../spec/src/index.js';
import type { Vec3, VSRSpatialScene3D } from './index.js';
import { isText, readVfxComponentResource, validateVfxComponentBindings } from './vfx-resource.js';
import type { VfxComponentContext } from './vfx-resource.js';

const VOLUME_FORMAT = 'vsr.vfx-volume-density-grid.v0.1';
const VOLUME_MIME = 'application/vnd.urrf.vfx.volume+json';
const MAX_DIMENSION = 32;
const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024;
const AXES = { x: [1, 2, 0], y: [2, 0, 1], z: [0, 1, 2] } as const;
const CHANNELS = ['density', 'temperature', 'emission'];

type Sample = [index: number, density: number, temperature: number, emission: number];
type Bounds = { min: Vec3; max: Vec3 };

export interface VSRVolumeSpatialOptions {
  baseScene?: VSRSpatialScene3D;
  sceneId?: string;
  origin?: Vec3;
  axis?: keyof typeof AXES;
  maxSlices?: number;
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const vector = (value: unknown): value is Vec3 => Array.isArray(value) && value.length === 3 && value.every(finite);

function parseVolume(bytes: Uint8Array, expectedAssetId: unknown) {
  const source = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  const {grid, sampling, runtime, asset_id: assetId} = source ?? {};
  if (source?.format !== VOLUME_FORMAT || source.version !== '0.1.0' || !isText(assetId) || (expectedAssetId !== undefined && assetId !== expectedAssetId)
    || sampling?.filter !== 'trilinear' || sampling.address !== 'clamp' || sampling.temporal !== 'fixed-step'
    || runtime?.projection !== 'vsr-volume' || runtime.residency !== 'paged' || runtime.canonical_world_write !== false
    || !Array.isArray(source.channels) || source.channels.length !== CHANNELS.length || CHANNELS.some((channel, index) => source.channels[index] !== channel) || grid?.encoding !== 'sparse-density-u8') {
    throw new Error('VSR VFX volume resource contract is invalid.');
  }
  const {dimensions, voxel_size_meters: voxelSize, occupied_voxel_count: occupiedCount, density_range: densityRange, bounds_meters: bounds} = grid;
  if (!vector(dimensions) || dimensions.some(size => !Number.isInteger(size) || size < 1 || size > MAX_DIMENSION)
    || !finite(voxelSize) || voxelSize < 1e-6 || voxelSize > 1000 || !vector(bounds?.min) || !vector(bounds?.max)
    || [...bounds.min, ...bounds.max].some(coordinate => Math.abs(coordinate) > 1000000)
    || dimensions.some((size, axis) => Math.abs(bounds.max[axis]! - bounds.min[axis]! - size * voxelSize) > 1e-9 * Math.max(1, size * voxelSize))
    || !Array.isArray(densityRange) || densityRange.length !== 2 || densityRange[0] !== 0 || densityRange[1] !== 255) {
    throw new Error('VSR VFX volume grid dimensions or bounds are invalid.');
  }
  const voxelCount = dimensions[0] * dimensions[1] * dimensions[2];
  if (!Number.isInteger(occupiedCount) || occupiedCount < 0 || occupiedCount > voxelCount) throw new Error('VSR VFX volume occupied count is invalid.');
  const samples: Sample[] | undefined = source.samples;
  if (samples !== undefined) {
    if (grid.sample_indexing !== 'x-fastest' || !Array.isArray(samples) || samples.length !== occupiedCount) throw new Error('VSR VFX volume sample count or indexing is invalid.');
    let previous = -1;
    for (const sample of samples) {
      if (!Array.isArray(sample) || sample.length !== 4 || !sample.every(Number.isInteger)) throw new Error('VSR VFX volume sample layout is invalid.');
      const [index, density, temperature, emission] = sample;
      if (index <= previous || index >= voxelCount || density < 1 || density > 255 || temperature < 0 || temperature > 255 || emission < 0 || emission > 255) throw new Error('VSR VFX volume sample index or channel is invalid.');
      previous = index;
    }
  }
  return {assetId, dimensions, voxelSize, occupiedCount: occupiedCount as number, bounds: bounds as Bounds, samples};
}

function defaultScene(sceneId: string): VSRSpatialScene3D {
  return {
    format: 'vsr.spatial-scene.v0.4', sceneId, title: `VSR volume ${sceneId}`, background: '#020611',
    activeCameraId: 'camera:vfx:volume', meshes: [], materials: [], nodes: [], lights: [],
    cameras: [{id: 'camera:vfx:volume', projection: 'perspective', fovYDeg: 50, near: 0.01, far: 1000, transform: {translation: [0, 0, 4]}}],
    reality: {worldId: `world:${sceneId}`, generation: 0, realityRoot: cryptographicHash({sceneId, purpose: 'spatial-volume-candidate'})}
  };
}

function projectVolume(componentId: string, sourceCandidateRoot: string, volume: Omit<ReturnType<typeof parseVolume>, 'samples'>, samples: Sample[], options: VSRVolumeSpatialOptions) {
  const axis = options.axis ?? 'z';
  const origin = options.origin ?? [0, 0, 0];
  const maxSlices = options.maxSlices ?? MAX_DIMENSION;
  if (!Object.hasOwn(AXES, axis) || !vector(origin) || !Number.isInteger(maxSlices) || maxSlices < 1 || maxSlices > MAX_DIMENSION) throw new Error('VSR VFX volume spatial options are invalid.');
  const [u, v, w] = AXES[axis];
  const {dimensions, voxelSize, bounds} = volume;
  const [width, height, depth] = [dimensions[u], dimensions[v], dimensions[w]];
  const strides = [1, dimensions[0], dimensions[0] * dimensions[1]];
  const byIndex = new Map(samples.map(sample => [sample[0], sample]));
  const sceneId = options.sceneId?.trim() || options.baseScene?.sceneId || `volume:${componentId}`;
  const base = options.baseScene ?? defaultScene(sceneId);
  const scene = {...base, sceneId, meshes: [...base.meshes], materials: [...base.materials], textures: [...(base.textures ?? [])], nodes: [...base.nodes]};
  const sliceCount = Math.min(depth, maxSlices);
  const nodeIds: string[] = [];
  const toXYZ = (horizontal: number, vertical: number, slice: number) => {
    const point: Vec3 = [0, 0, 0];
    point[u] = horizontal;
    point[v] = vertical;
    point[w] = slice;
    return point;
  };
  for (let slice = 0; slice < sliceCount; slice++) {
    const from = Math.floor(slice * depth / sliceCount), to = Math.floor((slice + 1) * depth / sliceCount);
    const pixels: number[] = [];
    let visible = false;
    for (let y = height - 1; y >= 0; y--) {
      for (let x = 0; x < width; x++) {
        const index = strides[u]! * x + strides[v]! * y;
        let density = 0, temperature = 0, emission = 0;
        for (let z = from; z < to; z++) {
          const sample = byIndex.get(index + z * strides[w]!);
          if (!sample) continue;
          density += sample[1];
          temperature += sample[1] * sample[2];
          emission += sample[1] * sample[3];
        }
        const alpha = Math.round(255 * (1 - Math.exp(-2.2 * density / 255 * voxelSize)));
        const heat = density > 0 ? temperature / (density * 255) : 0;
        const glow = density > 0 ? emission / (density * 255) : 0;
        pixels.push(Math.round(45 + 165 * heat + 45 * glow), Math.round(95 + 85 * heat + 45 * glow), Math.round(175 + 55 * glow - 55 * heat), alpha);
        visible ||= alpha > 0;
      }
    }
    if (!visible) continue;
    const prefix = `volume:${componentId}:${sceneId}:${axis}:${slice}`;
    const meshId = `${prefix}:mesh`, materialId = `${prefix}:material`, textureId = `${prefix}:texture`, nodeId = `${prefix}:node`;
    if (base.meshes.some(mesh => mesh.id === meshId) || base.materials.some(material => material.id === materialId) || base.nodes.some(node => node.id === nodeId) || base.textures?.some(texture => texture.id === textureId)) throw new Error('VSR VFX volume namespace collides with the base scene.');
    const plane = bounds.min[w] + (from + to) * voxelSize / 2;
    const position = (x: number, y: number) => toXYZ(x, y, plane);
    const corners = [position(bounds.min[u], bounds.min[v]), position(bounds.max[u], bounds.min[v]), position(bounds.max[u], bounds.max[v]), position(bounds.min[u], bounds.max[v])];
    scene.meshes.push({id: meshId, positions: corners.flat(), normals: corners.flatMap(() => toXYZ(0, 0, 1)), uvs: [0, 0, 1, 0, 1, 1, 0, 1], indices: [0, 1, 2, 0, 2, 3]});
    scene.textures.push({id: textureId, width, height, pixels, colorSpace: 'srgb', wrapU: 'clamp', wrapV: 'clamp', filter: 'linear'});
    scene.materials.push({id: materialId, baseColor: '#ffffff', baseColorTextureId: textureId, emissive: '#ffffff', emissiveTextureId: textureId, emissiveStrength: 1, alphaMode: 'BLEND', doubleSided: true, temporalReactive: 1});
    scene.nodes.push({id: nodeId, meshId, materialId, transform: {translation: [...origin]}, castShadow: false, receiveShadow: false, tags: ['volume-slice', `volume-component:${componentId}`]});
    nodeIds.push(nodeId);
  }
  if (base.streaming && nodeIds.length > 0) scene.streaming = {...base.streaming, persistentNodeIds: [...new Set([...(base.streaming.persistentNodeIds ?? []), ...nodeIds])]};
  const result = {format: 'vsr.spatial-volume-scene.v0.1', version: '0.1.0', status: 'EXECUTED', renderStatus: 'CANDIDATE_CPU_VOLUME_SLICES', componentId, sceneId, sourceCandidateRoot, axis, maxSlices, renderableCount: nodeIds.length, scene, sceneRoot: cryptographicHash(scene), candidateOnly: true, authoritative: false};
  return {...result, root: cryptographicHash(result)};
}

/** Bind a density grid descriptor and optionally project bounded translucent slices. */
export function createVsrVfxVolumeComponentImportHandler(handlerId: string, spatialOptions?: VSRVolumeSpatialOptions) {
  const compile = (context: VfxComponentContext) => {
    const componentId = validateVfxComponentBindings(context, 'volume');
    const {asset, bytes, contentRoot} = readVfxComponentResource(context, componentId, 'vfx-volume', ['application/json', VOLUME_MIME], MAX_PAYLOAD_BYTES);
    const {samples, ...volume} = parseVolume(bytes, context.entry.asset_id ?? context.entry.assetId);
    if (spatialOptions && samples === undefined) return {status: 'BLOCKED', reason: 'VOLUME_DENSITY_SAMPLES_MISSING'};
    const candidate = {format: 'vsr.vfx-volume-candidate.v0.1', version: '0.1.0', componentId, resourceId: asset.id, contentRoot, ...volume, sampleCount: samples?.length ?? null, candidateOnly: true, authoritative: false};
    const candidateRoot = cryptographicHash(candidate);
    const spatial = spatialOptions && samples ? projectVolume(componentId, candidateRoot, volume, samples, spatialOptions) : undefined;
    const output_root = spatial?.root ?? candidateRoot;
    const receipt = {format: 'vsr.vfx-volume-import-receipt.v0.1', version: '0.1.0', componentId, resourceId: asset.id, contentRoot, candidateRoot, outputRoot: output_root, candidateOnly: true, authoritative: false};
    return {status: 'EXECUTED', candidate, receipt: {...receipt, receiptRoot: cryptographicHash(receipt)}, output_root, consumed_asset_ids: [asset.id], deferred_asset_ids: context.assets.filter(item => item.id !== asset.id).map(item => item.id), metrics: {occupied_voxel_count: volume.occupiedCount, density_sample_count: samples?.length ?? 0, candidate_only: 1, rendered: spatial && spatial.renderableCount > 0 ? 1 : 0, ...(spatial ? {spatial_scene: 1, spatial_renderable_count: spatial.renderableCount} : {})}, ...(spatial ? {spatial} : {})};
  };
  return {
    handler_id: handlerId,
    compile,
    verify: ({result, ...context}: VfxComponentContext & {result: ReturnType<typeof compile>}) => {
      try {
        return result?.status === 'EXECUTED' && cryptographicHash(result) === cryptographicHash(compile(context));
      } catch {
        return false;
      }
    }
  };
}
