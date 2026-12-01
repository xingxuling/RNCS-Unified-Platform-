import { cryptographicHash, sha256Bytes } from '../../spec/src/index.js';
import type { Vec3, VSRSpatialMaterial, VSRSpatialMesh, VSRSpatialNode, VSRSpatialScene3D, VSRSpatialTexture } from './index.js';

const FLIPBOOK_FORMAT = 'vsr.vfx-flipbook.rgba8.v0.1';
const MAX_FRAME_DIMENSION = 128;
const MAX_FRAME_COUNT = 16;
const MAX_SHEET_BYTES = 2 * 1024 * 1024;

interface FlipbookAsset {
  id: string;
  format?: string;
  sha256?: string;
  metadata?: Record<string, unknown>;
  role?: string;
}

interface FlipbookImportContext {
  entry: Record<string, unknown>;
  assets: FlipbookAsset[];
  payloads: Map<string, Uint8Array>;
}

export interface VSRFlipbookSpatialOptions {
  baseScene?: VSRSpatialScene3D;
  sceneId?: string;
  timeSeconds?: number;
  origin?: Vec3;
  widthMeters?: number;
}

interface FlipbookImage {
  width: number;
  height: number;
  data: Uint8Array;
}

type DecodeFlipbookPng = (bytes: Uint8Array, expectedRgba: {width: number; height: number}) => FlipbookImage;

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const integerInRange = (value: unknown, max: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max;

function resource({assets, payloads}: FlipbookImportContext, componentId: string, role: string, format: string, limit: number) {
  const matches = assets.filter(asset => (asset.metadata?.role ?? asset.role) === role);
  const asset = matches[0];
  if (matches.length !== 1 || !asset || asset.format !== format) throw new Error(`VSR flipbook requires exactly one ${role} resource in ${format}.`);
  if (asset.metadata?.component_id !== undefined && asset.metadata.component_id !== componentId) throw new Error(`VSR flipbook ${role} belongs to a different component.`);
  const bytes = payloads.get(asset.id);
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0 || bytes.byteLength > limit) throw new Error(`VSR flipbook ${role} payload length is invalid.`);
  const contentRoot = sha256Bytes(bytes);
  if (asset.sha256 !== undefined && asset.sha256 !== contentRoot) throw new Error(`VSR flipbook ${role} content root does not match the resource.`);
  return {asset, bytes, contentRoot};
}

function parseMetadata(bytes: Uint8Array, expectedAssetId: unknown) {
  const metadata = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  const {asset_id: assetId, frame_width: frameWidth, frame_height: frameHeight, frame_count: frameCount, duration_seconds: durationSeconds} = metadata ?? {};
  if (metadata?.format !== FLIPBOOK_FORMAT || metadata.version !== '0.1.0' || !isText(assetId)
    || (expectedAssetId !== undefined && assetId !== expectedAssetId)
    || !integerInRange(frameWidth, MAX_FRAME_DIMENSION) || !integerInRange(frameHeight, MAX_FRAME_DIMENSION) || !integerInRange(frameCount, MAX_FRAME_COUNT)
    || !Number.isFinite(durationSeconds) || durationSeconds <= 0 || durationSeconds > 60
    || metadata.playback !== 'once' || metadata.color_space !== 'srgb-alpha' || metadata.premultiplied_alpha !== false) {
    throw new Error('VSR flipbook metadata contract is invalid.');
  }
  return {assetId, frameWidth, frameHeight, frameCount, durationSeconds: durationSeconds as number};
}

function framePixels(image: FlipbookImage, frame: ReturnType<typeof parseMetadata>, frameIndex: number): number[] {
  const pixels = new Uint8Array(frame.frameWidth * frame.frameHeight * 4);
  const rowBytes = frame.frameWidth * 4;
  for (let y = 0; y < frame.frameHeight; y++) {
    const offset = y * image.width * 4 + frameIndex * rowBytes;
    pixels.set(image.data.subarray(offset, offset + rowBytes), y * rowBytes);
  }
  return Array.from(pixels);
}

function defaultScene(sceneId: string): VSRSpatialScene3D {
  return {
    format: 'vsr.spatial-scene.v0.4', sceneId, title: `VSR flipbook ${sceneId}`, background: '#020611',
    activeCameraId: 'camera:vfx:flipbook', meshes: [], materials: [], nodes: [], lights: [],
    cameras: [{id: 'camera:vfx:flipbook', projection: 'perspective', fovYDeg: 50, near: 0.01, far: 1000, transform: {translation: [0, 0, 3]}}],
    reality: {worldId: `world:${sceneId}`, generation: 0, realityRoot: cryptographicHash({sceneId, purpose: 'spatial-flipbook-candidate'})}
  };
}

function projectFrame(componentId: string, sourceCandidateRoot: string, frame: ReturnType<typeof parseMetadata>, image: FlipbookImage, options: VSRFlipbookSpatialOptions) {
  const timeSeconds = options.timeSeconds ?? 0;
  const origin = options.origin ?? [0, 0, 0];
  const width = options.widthMeters ?? 1.5;
  if (!Number.isFinite(timeSeconds) || !Array.isArray(origin) || origin.length !== 3 || !origin.every(Number.isFinite) || !Number.isFinite(width) || width <= 0 || width > 1000) throw new Error('VSR flipbook spatial options are invalid.');
  const sceneId = options.sceneId?.trim() || options.baseScene?.sceneId || `flipbook:${componentId}`;
  const base = options.baseScene ?? defaultScene(sceneId);
  const frameIndex = timeSeconds >= 0 && timeSeconds < frame.durationSeconds
    ? Math.min(frame.frameCount - 1, Math.floor(timeSeconds * frame.frameCount / frame.durationSeconds))
    : null;
  let scene = {...base, sceneId};
  if (frameIndex !== null) {
    const prefix = `flipbook:${componentId}:${sceneId}`;
    const meshId = `${prefix}:mesh`, materialId = `${prefix}:material`, textureId = `${prefix}:texture`, nodeId = `${prefix}:node`;
    if (base.meshes.some(mesh => mesh.id === meshId) || base.materials.some(material => material.id === materialId) || base.nodes.some(node => node.id === nodeId) || base.textures?.some(texture => texture.id === textureId)) throw new Error('VSR flipbook namespace collides with the base scene.');
    const x = width / 2, y = x * frame.frameHeight / frame.frameWidth;
    const mesh: VSRSpatialMesh = {id: meshId, positions: [-x, -y, 0, x, -y, 0, x, y, 0, -x, y, 0], normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], uvs: [0, 0, 1, 0, 1, 1, 0, 1], indices: [0, 1, 2, 0, 2, 3]};
    const texture: VSRSpatialTexture = {id: textureId, width: frame.frameWidth, height: frame.frameHeight, pixels: framePixels(image, frame, frameIndex), colorSpace: 'srgb', wrapU: 'clamp', wrapV: 'clamp', filter: 'linear'};
    const material: VSRSpatialMaterial = {id: materialId, baseColor: '#ffffff', baseColorTextureId: textureId, emissive: '#ffffff', emissiveTextureId: textureId, emissiveStrength: 1, alphaMode: 'BLEND', doubleSided: true, temporalReactive: 1};
    const node: VSRSpatialNode = {id: nodeId, meshId, materialId, transform: {translation: [...origin]}, castShadow: false, receiveShadow: false, tags: ['flipbook', `flipbook-component:${componentId}`]};
    scene = {...scene, meshes: [...base.meshes, mesh], materials: [...base.materials, material], textures: [...(base.textures ?? []), texture], nodes: [...base.nodes, node]};
    if (base.streaming) scene.streaming = {...base.streaming, persistentNodeIds: [...new Set([...(base.streaming.persistentNodeIds ?? []), nodeId])]};
  }
  const result = {format: 'vsr.spatial-flipbook-scene.v0.1', version: '0.1.0', status: 'EXECUTED', componentId, sceneId, sourceCandidateRoot, timeSeconds, frameIndex, renderableCount: frameIndex === null ? 0 : 1, scene, sceneRoot: cryptographicHash(scene), candidateOnly: true, authoritative: false};
  return {...result, root: cryptographicHash(result)};
}

/** Bind both resources and select one playback frame without mutating the scene. */
export function createVsrVfxFlipbookComponentImportHandler(handlerId: string, decodePng: DecodeFlipbookPng, spatialOptions?: VSRFlipbookSpatialOptions) {
  const compile = (context: FlipbookImportContext) => {
    const {entry, assets, payloads} = context;
    const componentId = entry.component_id ?? entry.componentId;
    if (!isText(componentId) || (entry.representation_kind ?? entry.representationKind) !== 'flipbook' || !Array.isArray(assets) || assets.some(asset => !isText(asset?.id)) || new Set(assets.map(asset => asset.id)).size !== assets.length || !(payloads instanceof Map)) throw new Error('VSR flipbook component bindings are invalid.');
    const metadata = resource(context, componentId, 'vfx-flipbook-metadata', 'application/json', 16 * 1024);
    const sheet = resource(context, componentId, 'vfx-flipbook', 'image/png', MAX_SHEET_BYTES);
    if (metadata.asset.metadata?.stage_id !== sheet.asset.metadata?.stage_id) throw new Error('VSR flipbook metadata and sheet must come from the same stage.');
    const frame = parseMetadata(metadata.bytes, entry.asset_id ?? entry.assetId);
    const width = frame.frameWidth * frame.frameCount, height = frame.frameHeight;
    const image = decodePng(sheet.bytes, {width, height});
    if (image.width !== width || image.height !== height || !(image.data instanceof Uint8Array) || image.data.byteLength !== width * height * 4) throw new Error('VSR flipbook sheet does not match the RGBA8 frame layout.');
    const resources = {sheet: {id: sheet.asset.id, root: sheet.contentRoot}, metadata: {id: metadata.asset.id, root: metadata.contentRoot}};
    const candidate = {format: 'vsr.vfx-flipbook-candidate.v0.1', version: '0.1.0', componentId, ...frame, resources, candidateOnly: true, authoritative: false};
    const candidateRoot = cryptographicHash(candidate);
    const spatial = spatialOptions ? projectFrame(componentId, candidateRoot, frame, image, spatialOptions) : undefined;
    const output_root = spatial?.root ?? candidateRoot;
    const receipt = {format: 'vsr.vfx-flipbook-import-receipt.v0.1', version: '0.1.0', componentId, resources, candidateRoot, outputRoot: output_root, candidateOnly: true, authoritative: false};
    const consumed = new Set([sheet.asset.id, metadata.asset.id]);
    return {status: 'EXECUTED', candidate, receipt: {...receipt, receiptRoot: cryptographicHash(receipt)}, output_root, consumed_asset_ids: [...consumed], deferred_asset_ids: assets.filter(asset => !consumed.has(asset.id)).map(asset => asset.id), metrics: {frame_count: frame.frameCount, candidate_only: 1, rendered: spatial?.renderableCount ?? 0, ...(spatial ? {spatial_scene: 1, spatial_renderable_count: spatial.renderableCount} : {})}, ...(spatial ? {spatial} : {})};
  };
  return {
    handler_id: handlerId,
    compile,
    verify: ({result, ...context}: FlipbookImportContext & {result: ReturnType<typeof compile>}) => {
      try {
        return cryptographicHash(result) === cryptographicHash(compile(context));
      } catch {
        return false;
      }
    }
  };
}
