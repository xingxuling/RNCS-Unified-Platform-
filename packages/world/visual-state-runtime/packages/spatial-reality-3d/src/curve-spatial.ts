import { cryptographicHash, sha256Bytes } from '../../spec/src/index.js';
import type { Vec3, VSRSpatialMaterial, VSRSpatialMesh, VSRSpatialNode, VSRSpatialScene3D, VSRSpatialTexture } from './index.js';

export const VSR_CURVE_PAYLOAD_FORMAT = 'application/vnd.vsr.curve.polyline.f32rgba.v0.1' as const;
export const VSR_CURVE_SCENE_FORMAT = 'vsr.spatial-curve-scene.v0.1' as const;
export const VSR_CURVE_SCENE_VERSION = '0.1.0' as const;
export const VSR_CURVE_RECORD_BYTE_LENGTH = 32;
export const VSR_CURVE_POINT_LIMIT = 1000000;
export const VSR_CURVE_RENDER_POINT_LIMIT = 8192;
const VFX_CURVE_MIME = 'application/vnd.urrf.vfx.curve+json';
const VFX_CURVE_FORMAT = 'vsr.vfx-curve-ribbon.v0.1';
const VFX_CURVE_CONTROL_POINT_LIMIT = 64;
const VFX_CURVE_MAX_BYTES = 64 * 1024;

type JsonRecord = Record<string, unknown>;

export interface VSRCurveRepresentationCandidate {
  format: 'vsr.non-mesh-representation-candidate.v0.1';
  version: '0.1.0';
  componentId: string;
  representationKind: 'curve';
  profileId: string;
  payloadAssetIds: string[];
  sourcePayloadAssetIds?: string[];
  payloadFormat: string;
  payloadByteLength: number;
  elementCount: number;
  bounds: {min: Vec3; max: Vec3};
  manifestRoot: string;
  contentRoot: string;
  renderStatus: 'NOT_IMPLEMENTED';
  candidateOnly: true;
  authoritative: false;
  candidateRoot: string;
}

export interface VSRCurvePayloadAsset {
  id: string;
  kind?: string;
  format?: string;
  role?: string;
  sha256?: string;
  metadata?: JsonRecord;
}

export interface VSRCurvePoint {
  position: Vec3;
  color: [number, number, number, number];
  radius: number;
}

interface CurveSource {
  componentId: string;
  sourceCandidateRoot: string;
  contentRoot: string;
  sourceElementCount: number;
}

interface RibbonStyle {
  closed: boolean;
  palette: VSRCurvePoint['color'][];
}

export interface VSRCurveSpatialLoweringOptions {
  baseScene?: VSRSpatialScene3D;
  sceneId?: string;
  title?: string;
  origin?: Vec3;
  maxPoints?: number;
  sizeScale?: number;
  idPrefix?: string;
}

export interface VSRCurveSpatialSceneResult {
  format: typeof VSR_CURVE_SCENE_FORMAT;
  version: typeof VSR_CURVE_SCENE_VERSION;
  status: 'EXECUTED';
  renderStatus: 'CANDIDATE_CPU_RIBBON';
  componentId: string;
  sceneId: string;
  sourceCandidateRoot: string;
  contentRoot: string;
  sourceElementCount: number;
  pointCount: number;
  segmentCount: number;
  renderableCount: number;
  origin: Vec3;
  maxPoints: number;
  points: VSRCurvePoint[];
  scene: VSRSpatialScene3D;
  sceneRoot: string;
  curveRoot: string;
  candidateOnly: true;
  authoritative: false;
  root: string;
}

const EPS = 1e-9;
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isRoot = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value);
const nonEmpty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

function safePart(value: string): string {
  return value.replace(/[^a-zA-Z0-9_.:-]+/g, '-').slice(0, 96) || 'curve';
}

function validBounds(bounds: unknown): bounds is {min: Vec3; max: Vec3} {
  if (!bounds || typeof bounds !== 'object' || Array.isArray(bounds)) return false;
  const value = bounds as JsonRecord;
  const min = value.min;
  const max = value.max;
  return Array.isArray(min) && min.length === 3 && min.every(finite)
    && Array.isArray(max) && max.length === 3 && max.every(finite)
    && (min as number[]).every((component, index) => component < (max as number[])[index]!);
}

function candidateBase(candidate: VSRCurveRepresentationCandidate): Omit<VSRCurveRepresentationCandidate, 'candidateRoot'> {
  const {candidateRoot: _candidateRoot, ...base} = candidate;
  return base;
}

function sourcePayloadIds(candidate: VSRCurveRepresentationCandidate): string[] {
  const sourceIds = candidate.sourcePayloadAssetIds ?? candidate.payloadAssetIds;
  if (sourceIds.length !== candidate.payloadAssetIds.length || sourceIds.some(assetId => !nonEmpty(assetId)) || new Set(sourceIds).size !== sourceIds.length) throw new Error('VSR curve logical payload binding is invalid.');
  return sourceIds;
}

function payloadBytes(payloads: Map<string, Uint8Array>, asset: VSRCurvePayloadAsset): Uint8Array {
  const bytes = payloads.get(asset.id);
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) throw new Error(`VSR curve payload ${asset.id} is missing or empty.`);
  return bytes;
}

function contentRoot(candidate: VSRCurveRepresentationCandidate, assets: VSRCurvePayloadAsset[], payloads: Map<string, Uint8Array>): string {
  const sourceIds = sourcePayloadIds(candidate);
  return cryptographicHash(candidate.payloadAssetIds.map((assetId, index) => {
    const asset = assets.find(entry => entry.id === assetId);
    if (!asset) throw new Error(`VSR curve payload asset ${assetId} is not declared.`);
    const bytes = payloadBytes(payloads, asset);
    return {assetId: sourceIds[index]!, byteLength: bytes.byteLength, byteRoot: cryptographicHash([...bytes])};
  }));
}

function validateCandidate(candidate: VSRCurveRepresentationCandidate, assets: VSRCurvePayloadAsset[], payloads: Map<string, Uint8Array>): {bytes: Uint8Array; sourceElementCount: number} {
  if (!candidate || candidate.format !== 'vsr.non-mesh-representation-candidate.v0.1' || candidate.version !== '0.1.0' || !nonEmpty(candidate.componentId) || candidate.representationKind !== 'curve' || !nonEmpty(candidate.profileId) || !Array.isArray(candidate.payloadAssetIds) || candidate.payloadAssetIds.length < 1 || new Set(candidate.payloadAssetIds).size !== candidate.payloadAssetIds.length || candidate.payloadAssetIds.some(assetId => !nonEmpty(assetId)) || candidate.payloadFormat !== VSR_CURVE_PAYLOAD_FORMAT || !Number.isSafeInteger(candidate.payloadByteLength) || candidate.payloadByteLength < VSR_CURVE_RECORD_BYTE_LENGTH * 2 || candidate.payloadByteLength % VSR_CURVE_RECORD_BYTE_LENGTH !== 0 || !Number.isSafeInteger(candidate.elementCount) || candidate.elementCount < 2 || candidate.elementCount > VSR_CURVE_POINT_LIMIT || candidate.payloadByteLength !== candidate.elementCount * VSR_CURVE_RECORD_BYTE_LENGTH || !validBounds(candidate.bounds) || !isRoot(candidate.manifestRoot) || !isRoot(candidate.contentRoot) || candidate.renderStatus !== 'NOT_IMPLEMENTED' || candidate.candidateOnly !== true || candidate.authoritative !== false || !isRoot(candidate.candidateRoot) || cryptographicHash(candidateBase(candidate)) !== candidate.candidateRoot) throw new Error('VSR curve candidate contract or root is invalid.');
  sourcePayloadIds(candidate);
  if (contentRoot(candidate, assets, payloads) !== candidate.contentRoot) throw new Error('VSR curve candidate content root mismatch.');
  const ordered = candidate.payloadAssetIds.map(assetId => {
    const asset = assets.find(entry => entry.id === assetId);
    if (!asset || (asset.format ?? asset.metadata?.format) !== candidate.payloadFormat) throw new Error(`VSR curve payload ${assetId} format is not ${candidate.payloadFormat}.`);
    return payloadBytes(payloads, asset);
  });
  const bytes = new Uint8Array(candidate.payloadByteLength);
  let offset = 0;
  for (const page of ordered) {
    bytes.set(page, offset);
    offset += page.byteLength;
  }
  return {bytes, sourceElementCount: candidate.elementCount};
}

function readPoint(view: DataView, offset: number, bounds: {min: Vec3; max: Vec3}, index: number): VSRCurvePoint {
  const position: Vec3 = [view.getFloat32(offset, true), view.getFloat32(offset + 4, true), view.getFloat32(offset + 8, true)];
  const color: [number, number, number, number] = [view.getFloat32(offset + 12, true), view.getFloat32(offset + 16, true), view.getFloat32(offset + 20, true), view.getFloat32(offset + 24, true)];
  const radius = view.getFloat32(offset + 28, true);
  if (position.some(component => !finite(component)) || color.some(component => !finite(component) || component < 0 || component > 1) || !finite(radius) || radius <= EPS || radius > 1000) throw new Error(`VSR curve point ${index} contains a non-finite or out-of-range value.`);
  if (position.some((component, axis) => component < bounds.min[axis]! - radius || component > bounds.max[axis]! + radius)) throw new Error(`VSR curve point ${index} lies outside the declared bounds.`);
  return {position, color, radius};
}

function subtract(left: Vec3, right: Vec3): Vec3 {
  return [left[0] - right[0], left[1] - right[1], left[2] - right[2]];
}

function add(left: Vec3, right: Vec3): Vec3 {
  return [left[0] + right[0], left[1] + right[1], left[2] + right[2]];
}

function scale(value: Vec3, amount: number): Vec3 {
  return [value[0] * amount, value[1] * amount, value[2] * amount];
}

function cross(left: Vec3, right: Vec3): Vec3 {
  return [left[1] * right[2] - left[2] * right[1], left[2] * right[0] - left[0] * right[2], left[0] * right[1] - left[1] * right[0]];
}

function normalize(value: Vec3, fallback: Vec3): Vec3 {
  const length = Math.hypot(value[0], value[1], value[2]);
  return length > EPS ? [value[0] / length, value[1] / length, value[2] / length] : fallback;
}

function tangentAt(points: VSRCurvePoint[], index: number, closed: boolean): Vec3 {
  const last = points.length - 1;
  const previous = points[closed && (index === 0 || index === last) ? last - 1 : Math.max(0, index - 1)]!.position;
  const next = points[closed && (index === 0 || index === last) ? 1 : Math.min(last, index + 1)]!.position;
  let tangent = subtract(next, previous);
  if (Math.hypot(tangent[0], tangent[1], tangent[2]) <= EPS && index + 1 < points.length) tangent = subtract(points[index + 1]!.position, points[index]!.position);
  if (Math.hypot(tangent[0], tangent[1], tangent[2]) <= EPS && index > 0) tangent = subtract(points[index]!.position, points[index - 1]!.position);
  return normalize(tangent, [0, 1, 0]);
}

function ribbonSide(tangent: Vec3): Vec3 {
  const reference: Vec3 = Math.abs(tangent[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  return normalize(cross(tangent, reference), [1, 0, 0]);
}

function ribbonMesh(id: string, points: VSRCurvePoint[], sizeScale: number, style?: RibbonStyle): VSRSpatialMesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let distance = 0;
  for (let index = 0; index < points.length; index++) {
    if (index > 0) {
      const delta = subtract(points[index]!.position, points[index - 1]!.position);
      distance += Math.hypot(delta[0], delta[1], delta[2]);
    }
    const tangent = tangentAt(points, index, style?.closed ?? false);
    const side = ribbonSide(tangent);
    const normal = normalize(cross(side, tangent), [0, 1, 0]);
    const radius = points[index]!.radius;
    const halfWidth = radius === 0 ? 0 : Math.max(EPS, radius * sizeScale);
    const left = add(points[index]!.position, scale(side, -halfWidth));
    const right = add(points[index]!.position, scale(side, halfWidth));
    positions.push(...left, ...right);
    normals.push(...normal, ...normal);
    uvs.push(distance, 0, distance, 1);
    if (index > 0) {
      const current = index * 2;
      const previous = current - 2;
      indices.push(previous, current, current + 1, previous, current + 1, previous + 1);
    }
  }
  if (style && distance > EPS) {
    for (let index = 0; index < uvs.length; index += 2) uvs[index] = uvs[index]! / distance;
  }
  return {id, positions, normals, uvs, indices, topology: 'triangle-list'};
}

function hexColor(color: [number, number, number, number]): string {
  return `#${color.slice(0, 3).map(channel => Math.round(clamp(channel, 0, 1) * 255).toString(16).padStart(2, '0')).join('')}`;
}

function defaultScene(sceneId: string, title: string): VSRSpatialScene3D {
  return {
    format: 'vsr.spatial-scene.v0.4',
    sceneId,
    title,
    background: '#020611',
    environment: {diffuseColor: '#101d35', specularColor: '#ffffff', intensity: 0.5},
    activeCameraId: 'camera:curve:main',
    meshes: [],
    materials: [],
    nodes: [],
    cameras: [{id: 'camera:curve:main', projection: 'perspective', fovYDeg: 55, near: 0.01, far: 1000, transform: {translation: [0, 1.5, 6]}}],
    lights: [{id: 'light:curve:ambient', kind: 'ambient', color: '#ffffff', intensity: 0.2}],
    reality: {worldId: `world:${sceneId}`, generation: 0, realityRoot: cryptographicHash({sceneId, purpose: 'spatial-curve-candidate'})}
  };
}

function curvePayload(result: Pick<VSRCurveSpatialSceneResult, 'componentId' | 'sceneId' | 'sourceCandidateRoot' | 'contentRoot' | 'sourceElementCount' | 'maxPoints' | 'origin' | 'points'>): JsonRecord {
  return {format: VSR_CURVE_SCENE_FORMAT, version: VSR_CURVE_SCENE_VERSION, componentId: result.componentId, sceneId: result.sceneId, sourceCandidateRoot: result.sourceCandidateRoot, contentRoot: result.contentRoot, sourceElementCount: result.sourceElementCount, maxPoints: result.maxPoints, origin: result.origin, points: result.points};
}

function resolveCurvePointBudget(options: VSRCurveSpatialLoweringOptions): number {
  const maxPoints = Math.max(2, Math.min(VSR_CURVE_RENDER_POINT_LIMIT, Math.floor(options.maxPoints ?? VSR_CURVE_RENDER_POINT_LIMIT)));
  if (!Number.isSafeInteger(maxPoints)) throw new Error('VSR curve maxPoints must be an integer.');
  return maxPoints;
}

function buildCurveRibbonScene(source: CurveSource, points: VSRCurvePoint[], maxPoints: number, options: VSRCurveSpatialLoweringOptions, style?: RibbonStyle): VSRCurveSpatialSceneResult {
  const origin = options.origin ?? [0, 0, 0];
  if (!Array.isArray(origin) || origin.length !== 3 || origin.some(component => !finite(component))) throw new Error('VSR curve origin must be a finite XYZ triple.');
  const sizeScale = options.sizeScale ?? 1;
  if (!finite(sizeScale) || sizeScale <= EPS || sizeScale > 1000) throw new Error('VSR curve sizeScale is outside its finite bounds.');
  const sceneId = options.sceneId?.trim() || options.baseScene?.sceneId || `curve:${source.componentId}`;
  const namespace = safePart(options.idPrefix?.trim() || `curve:${source.componentId}:${sceneId}`);
  const baseScene = options.baseScene ?? defaultScene(sceneId, options.title?.trim() || `VSR curve: ${source.componentId}`);
  const meshId = `${namespace}:ribbon`;
  const materialId = `${namespace}:material`;
  const nodeId = `${namespace}:node`;
  const textureId = `${namespace}:palette`;
  if (baseScene.meshes.some(mesh => mesh.id === meshId) || baseScene.materials.some(material => material.id === materialId) || baseScene.nodes.some(node => node.id === nodeId) || (style && baseScene.textures?.some(texture => texture.id === textureId))) throw new Error(`VSR curve namespace ${namespace} collides with the base scene.`);
  const colorSum: [number, number, number, number] = [0, 0, 0, 0];
  for (const point of points) for (let channel = 0; channel < colorSum.length; channel++) colorSum[channel] = colorSum[channel]! + point.color[channel]!;
  const average = colorSum.map(value => value / Math.max(1, points.length)) as [number, number, number, number];
  const mesh = ribbonMesh(meshId, points, sizeScale, style);
  const material: VSRSpatialMaterial = {id: materialId, baseColor: hexColor(average), emissive: hexColor(average), emissiveStrength: 1.1, roughness: 0.7, doubleSided: true, opacity: Math.max(EPS, average[3]), alphaMode: average[3] < 0.999 ? 'BLEND' : 'OPAQUE', alphaCutoff: 0.01, temporalReactive: 1};
  let texture: VSRSpatialTexture | undefined;
  if (style) {
    texture = {id: textureId, width: style.palette.length, height: 1, pixels: style.palette.flatMap(color => color.map(channel => Math.round(channel * 255))), colorSpace: 'srgb', wrapU: 'clamp', wrapV: 'clamp', filter: 'linear'};
    Object.assign(material, {baseColor: '#ffffff', emissive: '#ffffff', baseColorTextureId: textureId, emissiveTextureId: textureId});
  }
  const position: Vec3 = [...origin];
  const node: VSRSpatialNode = {id: nodeId, meshId, materialId, transform: {translation: position}, visible: average[3] > EPS, castShadow: false, receiveShadow: false, tags: ['curve', `curve-component:${source.componentId}`]};
  const scene: VSRSpatialScene3D = {...baseScene, sceneId, title: options.title?.trim() || baseScene.title, meshes: [...baseScene.meshes, mesh], materials: [...baseScene.materials, material], nodes: [...baseScene.nodes, node], ...(texture ? {textures: [...(baseScene.textures ?? []), texture]} : {}), ...(baseScene.streaming ? {streaming: {...baseScene.streaming, persistentNodeIds: [...new Set([...(baseScene.streaming.persistentNodeIds ?? []), node.id])]}} : {})};
  const curve = {...source, sceneId, maxPoints, origin: position, points};
  const resultBase = {format: VSR_CURVE_SCENE_FORMAT, version: VSR_CURVE_SCENE_VERSION, status: 'EXECUTED' as const, renderStatus: 'CANDIDATE_CPU_RIBBON' as const, ...curve, pointCount: points.length, segmentCount: points.length - 1, renderableCount: node.visible === false ? 0 : 1, scene, sceneRoot: cryptographicHash(scene), curveRoot: cryptographicHash(curvePayload(curve)), candidateOnly: true as const, authoritative: false as const};
  return {...resultBase, root: cryptographicHash(resultBase)};
}

export function lowerVsrCurveCandidateToSpatialScene(candidate: VSRCurveRepresentationCandidate, input: {assets: VSRCurvePayloadAsset[]; payloads: Map<string, Uint8Array>}, options: VSRCurveSpatialLoweringOptions = {}): VSRCurveSpatialSceneResult {
  const validation = validateCandidate(candidate, input.assets, input.payloads);
  const maxPoints = resolveCurvePointBudget(options);
  const view = new DataView(validation.bytes.buffer, validation.bytes.byteOffset, validation.bytes.byteLength);
  const points: VSRCurvePoint[] = [];
  for (let index = 0; index < validation.sourceElementCount && index < maxPoints; index++) points.push(readPoint(view, index * VSR_CURVE_RECORD_BYTE_LENGTH, candidate.bounds, index));
  return buildCurveRibbonScene({componentId: candidate.componentId, sourceCandidateRoot: candidate.candidateRoot, contentRoot: candidate.contentRoot, sourceElementCount: validation.sourceElementCount}, points, maxPoints, options);
}

interface VfxCurveImportContext {
  entry: JsonRecord;
  assets: VSRCurvePayloadAsset[];
  payloads: Map<string, Uint8Array>;
}

function isVfxCurveAsset(asset: VSRCurvePayloadAsset): boolean {
  return asset?.format === VFX_CURVE_MIME || asset?.role === 'vfx-curve' || asset?.metadata?.role === 'vfx-curve';
}

export function hasVsrVfxCurveAssets(assets: readonly VSRCurvePayloadAsset[]): boolean {
  return assets.some(isVfxCurveAsset);
}

function parseVfxCurve(bytes: Uint8Array, expectedAssetId: unknown) {
  const resource = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  const curve = resource?.curve;
  const runtime = resource?.runtime;
  if (resource?.format !== VFX_CURVE_FORMAT || resource.version !== '0.1.0' || !nonEmpty(resource.asset_id)
    || (expectedAssetId !== undefined && resource.asset_id !== expectedAssetId)
    || runtime?.projection !== 'vsr-curve-ribbon' || runtime.tessellation !== 'screen-space' || runtime.canonical_world_write !== false
    || curve?.interpolation !== 'catmull-rom' || curve.uv_policy !== 'arc-length' || typeof curve.closed !== 'boolean') {
    throw new Error('VSR VFX curve resource contract is invalid.');
  }
  const {closed, points, widths_meters: widths, colors} = curve;
  if (!Array.isArray(points) || points.length < (closed ? 3 : 2) || points.length > VFX_CURVE_CONTROL_POINT_LIMIT
    || points.some(point => !Array.isArray(point) || point.length !== 3 || point.some(value => !finite(value) || Math.abs(value) > 1000000))
    || !Array.isArray(widths) || widths.length !== points.length || widths.some(width => !finite(width) || width < 0 || width > 2000) || !widths.some(width => width > EPS)
    || !Array.isArray(colors) || colors.length < 1 || colors.length > VFX_CURVE_CONTROL_POINT_LIMIT
    || colors.some(color => typeof color !== 'string' || !/^#[a-f0-9]{6}$/i.test(color))) {
    throw new Error('VSR VFX curve geometry or palette is invalid.');
  }
  const palette = colors.map(color => [1, 3, 5].map(offset => Number.parseInt(color.slice(offset, offset + 2), 16) / 255).concat(1) as VSRCurvePoint['color']);
  return {assetId: resource.asset_id as string, closed: closed as boolean, controlPoints: points as Vec3[], widths: widths as number[], palette};
}

function tessellateVfxCurve(curve: ReturnType<typeof parseVfxCurve>, maxPoints: number, palette: VSRCurvePoint['color'][]): VSRCurvePoint[] {
  const {closed, controlPoints, widths} = curve;
  const segments = controlPoints.length - (closed ? 0 : 1);
  if (closed && maxPoints < 4) throw new Error('VSR VFX closed curve requires at least four render points.');
  const count = Math.min(maxPoints, segments * 8 + 1);
  const control = (index: number) => closed ? controlPoints[(index + segments) % segments]! : controlPoints[clamp(index, 0, segments)]!;
  const points: VSRCurvePoint[] = [];
  const distances = [0];
  for (let index = 0; index < count; index++) {
    const parameter = index * segments / (count - 1);
    const segment = Math.min(Math.floor(parameter), segments - 1);
    const t = parameter - segment;
    const a = control(segment - 1), b = control(segment), c = control(segment + 1), d = control(segment + 2);
    const position = b.map((start, axis) => {
      const before = a[axis]!, end = c[axis]!, after = d[axis]!;
      return t === 1 ? end : start + 0.5 * t * (end - before + t * (2 * before - 5 * start + 4 * end - after + t * (3 * start - before - 3 * end + after)));
    }) as Vec3;
    const width = (1 - t) * widths[segment]! + t * widths[(segment + 1) % widths.length]!;
    if (index > 0) distances.push(distances[index - 1]! + Math.hypot(...subtract(position, points[index - 1]!.position)));
    points.push({position, radius: width / 2, color: palette[0]!});
  }
  const length = distances[count - 1]!;
  if (length <= EPS || !points.some(point => point.radius > EPS)) throw new Error('VSR VFX curve has no visible geometry within the render point budget.');
  for (const [index, point] of points.entries()) {
    const stop = distances[index]! / length * (palette.length - 1);
    const left = Math.floor(stop);
    const right = Math.min(palette.length - 1, left + 1);
    point.color = palette[left]!.map((channel, index) => channel + (stop - left) * (palette[right]![index]! - channel)) as VSRCurvePoint['color'];
  }
  return points;
}

/** Import a rooted RAGF curve resource, with optional CPU ribbon projection. */
export function createVsrVfxCurveComponentImportHandler(handlerId: string, spatialOptions?: VSRCurveSpatialLoweringOptions) {
  const compile = ({entry, assets, payloads}: VfxCurveImportContext) => {
    if (!Array.isArray(assets) || assets.some(asset => !nonEmpty(asset?.id)) || new Set(assets.map(asset => asset.id)).size !== assets.length || !(payloads instanceof Map)) throw new Error('VSR VFX curve asset bindings are invalid.');
    const bindings = assets.filter(isVfxCurveAsset);
    const asset = bindings[0];
    const componentId = entry.component_id ?? entry.componentId;
    const kind = entry.representation_kind ?? entry.representationKind;
    if (bindings.length !== 1 || !asset || !nonEmpty(componentId) || kind !== 'curve') throw new Error('VSR VFX curve requires one resource bound to a curve component.');
    if (asset.metadata?.component_id !== undefined && asset.metadata.component_id !== componentId) throw new Error('VSR VFX curve resource belongs to a different component.');
    const bytes = payloads.get(asset.id);
    if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0 || bytes.byteLength > VFX_CURVE_MAX_BYTES) throw new Error('VSR VFX curve payload length is invalid.');
    const contentRoot = sha256Bytes(bytes);
    if (asset.sha256 !== undefined && asset.sha256 !== contentRoot) throw new Error('VSR VFX curve content root does not match the resource.');
    const curve = parseVfxCurve(bytes, entry.asset_id ?? entry.assetId);
    const sourceElementCount = curve.controlPoints.length;
    const candidate = {format: 'vsr.vfx-curve-candidate.v0.1', version: '0.1.0', componentId, resourceId: asset.id, contentRoot, ...curve, candidateOnly: true, authoritative: false};
    const sourceCandidateRoot = cryptographicHash(candidate);
    let spatial: VSRCurveSpatialSceneResult | undefined;
    if (spatialOptions) {
      const maxPoints = resolveCurvePointBudget(spatialOptions);
      const palette = curve.closed ? [...curve.palette, curve.palette[0]!] : curve.palette;
      const points = tessellateVfxCurve(curve, maxPoints, palette);
      spatial = buildCurveRibbonScene({componentId, sourceCandidateRoot, contentRoot, sourceElementCount}, points, maxPoints, spatialOptions, {closed: curve.closed, palette});
    }
    const output_root = spatial?.root ?? sourceCandidateRoot;
    const receipt = {format: 'vsr.vfx-curve-import-receipt.v0.1', version: '0.1.0', componentId, assetId: curve.assetId, resourceId: asset.id, contentRoot, candidateRoot: sourceCandidateRoot, outputRoot: output_root, candidateOnly: true, authoritative: false};
    return {
      status: 'EXECUTED', candidate, receipt: {...receipt, receiptRoot: cryptographicHash(receipt)}, output_root,
      consumed_asset_ids: [asset.id], deferred_asset_ids: assets.filter(other => other.id !== asset.id).map(other => other.id),
      metrics: {representation_element_count: sourceElementCount, representation_payload_count: 1, representation_byte_length: bytes.byteLength, candidate_only: 1, rendered: spatial ? 1 : 0, ...(spatial ? {spatial_scene: 1, spatial_renderable_count: spatial.renderableCount, spatial_scene_root_bound: 1} : {})},
      ...(spatial ? {spatial} : {})
    };
  };
  return {
    handler_id: handlerId,
    compile,
    verify: ({result, ...context}: VfxCurveImportContext & {result: ReturnType<typeof compile>}) => {
      try {
        return (!result?.spatial || verifyVsrCurveSpatialScene(result.spatial)) && cryptographicHash(result) === cryptographicHash(compile(context));
      } catch {
        return false;
      }
    }
  };
}

export function verifyVsrCurveSpatialScene(result: VSRCurveSpatialSceneResult): boolean {
  try {
    if (!result || result.format !== VSR_CURVE_SCENE_FORMAT || result.version !== VSR_CURVE_SCENE_VERSION || result.status !== 'EXECUTED' || result.renderStatus !== 'CANDIDATE_CPU_RIBBON' || !nonEmpty(result.componentId) || !nonEmpty(result.sceneId) || !isRoot(result.sourceCandidateRoot) || !isRoot(result.contentRoot) || !Number.isSafeInteger(result.sourceElementCount) || result.sourceElementCount < 2 || !Number.isSafeInteger(result.pointCount) || result.pointCount !== result.points.length || result.pointCount < 2 || result.pointCount > result.maxPoints || !Number.isSafeInteger(result.segmentCount) || result.segmentCount !== result.pointCount - 1 || !Number.isSafeInteger(result.maxPoints) || result.maxPoints < 2 || result.maxPoints > VSR_CURVE_RENDER_POINT_LIMIT || !Array.isArray(result.origin) || result.origin.length !== 3 || result.origin.some(component => !finite(component)) || !Array.isArray(result.points) || result.renderableCount < 0 || result.renderableCount > 1 || !isRoot(result.sceneRoot) || !isRoot(result.curveRoot) || !isRoot(result.root) || result.candidateOnly !== true || result.authoritative !== false) return false;
    if (cryptographicHash(result.scene) !== result.sceneRoot) return false;
    if (cryptographicHash(curvePayload(result)) !== result.curveRoot) return false;
    const {root: _root, ...base} = result;
    return cryptographicHash(base) === result.root;
  } catch {
    return false;
  }
}
