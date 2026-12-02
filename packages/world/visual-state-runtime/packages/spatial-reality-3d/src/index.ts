import { cryptographicHash, cryptographicHashByteArray } from '../../spec/src/index.js';
import type { VSRSpatialAssetStreamingResolution } from './asset-streaming.js';
import { sampleSpatialIrradianceVolume, sanitizeSpatialIrradianceVolume } from './irradiance-volume.js';
import type { VSRSpatialIrradianceVolume } from './irradiance-volume.js';
import { packSpatialIrradianceVolumeFieldBuffer, sampleSpatialIrradianceVolumeField, sanitizeSpatialIrradianceVolumeField, selectSpatialIrradianceVolumeField, verifySpatialIrradianceVolumeField } from './irradiance-volume-field.js';
import type { VSRSpatialIrradianceVolumeField } from './irradiance-volume-field.js';
export * from './asset-streaming.js';
export * from './browser-asset-cache.js';
export * from './curve-spatial.js';
export * from './flipbook-spatial.js';
export * from './volume-spatial.js';
export * from './gaussian-splat-spatial.js';
export * from './hlod-generation.js';
export * from './neural-field-spatial.js';
export * from './particle-spatial.js';
export * from './point-cloud-spatial.js';
export * from './ragf-adapter.js';
export * from './sdf-spatial.js';
export * from './voxel-spatial.js';

type SpatialColor = [number, number, number, number];

function parseColor(color:string):SpatialColor{
  const input=color.trim(),hex=input.match(/^#([0-9a-f]{3,8})$/i);
  if(hex){const value=hex[1]!,c0=value[0]!,c1=value[1]!,c2=value[2]!,c3=value[3];if(value.length===3||value.length===4)return[parseInt(c0+c0,16),parseInt(c1+c1,16),parseInt(c2+c2,16),value.length===4?parseInt(`${c3}${c3}`,16):255];if(value.length===6||value.length===8)return[parseInt(value.slice(0,2),16),parseInt(value.slice(2,4),16),parseInt(value.slice(4,6),16),value.length===8?parseInt(value.slice(6,8),16):255]}
  const rgb=input.match(/^rgba?\(([^)]+)\)$/i);if(rgb){const values=rgb[1]!.split(',').map(Number);return[Math.max(0,Math.min(255,Math.round(values[0]??0))),Math.max(0,Math.min(255,Math.round(values[1]??0))),Math.max(0,Math.min(255,Math.round(values[2]??0))),values.length>3?Math.max(0,Math.min(255,Math.round((values[3]??1)*255))):255]}
  const named:Record<string,SpatialColor>={transparent:[0,0,0,0],black:[0,0,0,255],white:[255,255,255,255],red:[255,0,0,255],green:[0,128,0,255],blue:[0,0,255,255],yellow:[255,255,0,255]};return named[input.toLowerCase()]??[255,0,255,255]
}

class PixelSurface{readonly data:Uint8Array;constructor(readonly width:number,readonly height:number){this.data=new Uint8Array(width*height*4)}}
const CRC32_TABLE=Array.from({length:256},(_,seed)=>{let value=seed;for(let bit=0;bit<8;bit++)value=(value&1)?0xedb88320^(value>>>1):value>>>1;return value>>>0});
function crc32(bytes:Uint8Array):number{let value=0xffffffff;for(const byte of bytes)value=CRC32_TABLE[(value^byte)&0xff]!^(value>>>8);return(value^0xffffffff)>>>0}
function adler32(bytes:Uint8Array):number{let a=1,b=0;for(const byte of bytes){a=(a+byte)%65521;b=(b+a)%65521}return(b<<16)|a}
function concatBytes(parts:Uint8Array[]):Uint8Array{const total=parts.reduce((sum,part)=>sum+part.byteLength,0),out=new Uint8Array(total);let offset=0;for(const part of parts){out.set(part,offset);offset+=part.byteLength}return out}
function pngChunk(type:string,payload:Uint8Array):Uint8Array{const typeBytes=new TextEncoder().encode(type),out=new Uint8Array(payload.byteLength+12),view=new DataView(out.buffer);view.setUint32(0,payload.byteLength,false);out.set(typeBytes,4);out.set(payload,8);view.setUint32(payload.byteLength+8,crc32(out.subarray(4,payload.byteLength+8)),false);return out}
function encodePng(surface:PixelSurface,_options?:{compressionLevel?:number}):Uint8Array{
  const stride=surface.width*4,raw=new Uint8Array((stride+1)*surface.height);for(let y=0;y<surface.height;y++){const row=y*(stride+1);raw[row]=0;raw.set(surface.data.subarray(y*stride,(y+1)*stride),row+1)}
  const compressed:Uint8Array[]=[new Uint8Array([0x78,0x01])];for(let offset=0;offset<raw.length;){const length=Math.min(65535,raw.length-offset),last=offset+length===raw.length,header=new Uint8Array([last?1:0,length&255,(length>>>8)&255,(~length)&255,((~length)>>>8)&255]);compressed.push(header,raw.subarray(offset,offset+length));offset+=length}const checksum=adler32(raw),adler=new Uint8Array([(checksum>>>24)&255,(checksum>>>16)&255,(checksum>>>8)&255,checksum&255]);compressed.push(adler);
  const header=new Uint8Array(13),view=new DataView(header.buffer);view.setUint32(0,surface.width,false);view.setUint32(4,surface.height,false);header[8]=8;header[9]=6;const signature=new Uint8Array([137,80,78,71,13,10,26,10]);return concatBytes([signature,pngChunk('IHDR',header),pngChunk('IDAT',concatBytes(compressed)),pngChunk('IEND',new Uint8Array())])
}

export const VSR_SPATIAL_REALITY_VERSION='0.8.0-alpha.1';
export const VSR_SPATIAL_SCENE_FORMAT='vsr.spatial-scene.v0.4' as const;
export const VSR_SPATIAL_FRAME_FORMAT='vsr.spatial-frame-plan.v0.4' as const;
export type VSRSpatialTransparencyMode='weighted-blended-oit'|'sorted';
export const VSR_SPATIAL_STREAMING_FORMAT='vsr.spatial-streaming-resolution.v0.1' as const;
export const VSR_SPATIAL_HLOD_FORMAT='vsr.spatial-hlod-resolution.v0.1' as const;
export const VSR_SPATIAL_SCENE_COMPOSITION_FORMAT='vsr.spatial-scene-composition-receipt.v0.1' as const;
export const VSR_SPATIAL_VISUAL_INTENT_FORMAT='taowind.rcl-rncs-visual-intent.v0.1' as const;
export const VSR_SPATIAL_VISUAL_INTENT_VERSION='0.1.0';
export const VSR_SPATIAL_IRRADIANCE_BAKE_FORMAT='vsr.spatial-irradiance-probe-bake.v0.1' as const;
export const VSR_SPATIAL_TEXTURE_RESIDENCY_EXECUTION_FORMAT='vsr.spatial-texture-residency-execution.v0.1' as const;
export const VSR_SPATIAL_MAX_DYNAMIC_LIGHTS=32;

export type Vec2=[number,number];
export type Vec3=[number,number,number];
export type Vec4=[number,number,number,number];
export type Mat4=[number,number,number,number,number,number,number,number,number,number,number,number,number,number,number,number];
export type VSRSpatialProjection='perspective'|'orthographic';
export type VSRSpatialLightKind='ambient'|'directional'|'point';
export type VSRSpatialQualityTier='economy'|'balanced'|'quality'|'cinematic';

export interface VSRSpatialTransform {matrix?:Mat4;translation?:Vec3;rotationEulerDeg?:Vec3;rotationQuaternion?:Vec4;scale?:Vec3}
export interface VSRSpatialMorphTarget {id?:string;positions:number[];normals?:number[];defaultWeight?:number}
export interface VSRSpatialSkin {id:string;joints:string[];inverseBindMatrices?:Mat4[]}
export interface VSRSpatialMesh {
  id:string;
  positions:number[];
  normals?:number[];
  uvs?:number[];
  uvs1?:number[];
  indices:number[];
  jointIndices?:number[];
  jointWeights?:number[];
  morphTargets?:VSRSpatialMorphTarget[];
  topology?:'triangle-list';
}
export interface VSRSpatialMaterial {
  id:string;
  baseColor?:string;
  metallic?:number;
  roughness?:number;
  emissive?:string;
  emissiveStrength?:number;
  doubleSided?:boolean;
  opacity?:number;
  occlusionStrength?:number;
  clearcoat?:number;
  clearcoatRoughness?:number;
  ior?:number;
  baseColorTextureId?:string;
  metallicRoughnessTextureId?:string;
  normalTextureId?:string;
  occlusionTextureId?:string;
  emissiveTextureId?:string;
  lightmapTextureId?:string;
  lightmapIntensity?:number;
  lightmapUvSet?:0|1;
  temporalReactive?:number;
  reactiveMaskTextureId?:string;
  normalScale?:number;
  alphaMode?:'OPAQUE'|'MASK'|'BLEND';
  alphaCutoff?:number;
}
export interface VSRSpatialTextureLevel {
  width:number;
  height:number;
  pixels:number[];
  colorSpace?:'srgb'|'linear';
  wrapU?:'repeat'|'clamp';
  wrapV?:'repeat'|'clamp';
  filter?:'nearest'|'linear';
}
export interface VSRSpatialTexture extends VSRSpatialTextureLevel {
  id:string;
  mipmaps?:VSRSpatialTextureLevel[];
}
export interface VSRSpatialTextureResidencyPlan {
  selectedLevel:number;
  residentLevels?:number[];
  planRoot?:string;
}
export interface VSRSpatialTextureResidencyReceipt {
  format:typeof VSR_SPATIAL_TEXTURE_RESIDENCY_EXECUTION_FORMAT;
  textureId:string;
  sourceLevelCount:number;
  selectedLevel:number;
  residentLevels:number[];
  deferredLevels:number[];
  retainedLevelCount:number;
  sourceByteLength:number;
  retainedByteLength:number;
  sourceRoot:string;
  textureRoot:string;
  planRoot?:string;
  root:string;
}
export interface VSRSpatialTextureResidencyResult {
  texture:VSRSpatialTexture;
  receipt:VSRSpatialTextureResidencyReceipt;
}
export type VSRSpatialAnimationPath='translation'|'rotationEulerDeg'|'rotationQuaternion'|'scale';
export type VSRSpatialAnimationValue=Vec3|Vec4;
export interface VSRSpatialAnimationChannel {nodeId:string;path:VSRSpatialAnimationPath;times:number[];values:VSRSpatialAnimationValue[];inTangents?:VSRSpatialAnimationValue[];outTangents?:VSRSpatialAnimationValue[];interpolation?:'LINEAR'|'STEP'|'CUBICSPLINE'}
export interface VSRSpatialAnimationClip {id:string;duration:number;channels:VSRSpatialAnimationChannel[]}
export type VSRSpatialAnimationBlendMode='override'|'additive';
export interface VSRSpatialAnimationLayer {clipId:string;timeSeconds:number;weight?:number;loop?:boolean;mode?:VSRSpatialAnimationBlendMode;nodeIds?:string[]}
export interface VSRSpatialAnimationGraphState {id:string;clipId:string;speed?:number;loop?:boolean;nodeIds?:string[]}
export interface VSRSpatialAnimationGraph {initialState:string;states:VSRSpatialAnimationGraphState[]}
export interface VSRSpatialAnimationGraphInput {graph:VSRSpatialAnimationGraph;stateId?:string;timeSeconds:number;transition?:{fromStateId:string;toStateId:string;progress:number}}
export type VSRSpatialAnimationConstraint=
  | {type:'look-at';nodeId:string;target:Vec3;up?:Vec3|null;weight?:number}
  | {type:'two-bone-ik';rootNodeId:string;midNodeId:string;endNodeId:string;target:Vec3;pole?:Vec3|null;weight?:number};
export interface VSRSpatialVisualIntent {
  format:typeof VSR_SPATIAL_VISUAL_INTENT_FORMAT;
  version:typeof VSR_SPATIAL_VISUAL_INTENT_VERSION;
  sourceAssetId:string;
  sceneId?:string|null;
  nodeIds?:string[];
  animation?:{clipId:string;timeSeconds:number;loop?:boolean}|null;
  animationLayers?:VSRSpatialAnimationLayer[]|null;
  animationGraph?:VSRSpatialAnimationGraphInput|null;
  animationConstraints?:VSRSpatialAnimationConstraint[]|null;
  deformation?:{nodeId:string;skinId?:string|null;morphWeights?:number[]|null}|null;
  root:string;
}
export interface VSRSpatialLOD {maxDistance:number;meshId:string}
export interface VSRSpatialNode {
  id:string;
  parentId?:string;
  meshId?:string;
  materialId?:string;
  transform?:VSRSpatialTransform;
  visible?:boolean;
  castShadow?:boolean;
  receiveShadow?:boolean;
  skinId?:string;
  morphWeights?:number[];
  temporalReactive?:number;
  lods?:VSRSpatialLOD[];
  tags?:string[];
}
export interface VSRSpatialCamera {
  id:string;
  transform:VSRSpatialTransform;
  projection:VSRSpatialProjection;
  fovYDeg?:number;
  orthoHeight?:number;
  near?:number;
  far?:number;
}
export interface VSRSpatialLight {
  id:string;
  kind:VSRSpatialLightKind;
  color?:string;
  intensity?:number;
  direction?:Vec3;
  position?:Vec3;
  range?:number;
  castShadow?:boolean;
}
export interface VSRSpatialEnvironment {
  diffuseColor?:string;
  specularColor?:string;
  intensity?:number;
  textureId?:string;
  probes?:VSRSpatialEnvironmentProbe[];
  irradianceBakeRoot?:string;
  lightmapBakeRoot?:string;
  irradianceVolume?:VSRSpatialIrradianceVolume;
  irradianceVolumeBakeRoot?:string;
  irradianceVolumeField?:VSRSpatialIrradianceVolumeField;
  irradianceVolumeFieldRoot?:string;
}
export interface VSRSpatialEnvironmentProbe {
  id?:string;
  position:Vec3;
  radius:number;
  diffuseColor?:string;
  specularColor?:string;
  intensity?:number;
}
export interface VSRSpatialIrradianceProbeBakeOptions {count?:number;radius?:number;positions?:Vec3[];idPrefix?:string}
export interface VSRSpatialIrradianceProbeBake {
  format:typeof VSR_SPATIAL_IRRADIANCE_BAKE_FORMAT;
  version:'0.1.0';
  sceneId:string;
  sourceRoot:string;
  settings:{count:number;radius:number;positions:Vec3[];idPrefix:string};
  probes:VSRSpatialEnvironmentProbe[];
  root:string;
}
export interface VSRSpatialStreamingCell {
  id:string;
  center:Vec3;
  radius:number;
  nodeIds:string[];
  loadRadius?:number;
  unloadRadius?:number;
  priority?:number;
}
export interface VSRSpatialStreamingConfig {
  worldId:string;
  cells:VSRSpatialStreamingCell[];
  persistentNodeIds?:string[];
}
export interface VSRSpatialStreamingOptions {
  previousActiveCellIds?:string[];
  loadRadius?:number;
  unloadRadius?:number;
  forcedCellIds?:string[];
}
export interface VSRSpatialHLODLevel {maxDistance:number;proxyNodeIds:string[]}
export interface VSRSpatialHLODCluster {id:string;sourceNodeIds:string[];levels:VSRSpatialHLODLevel[]}
export interface VSRSpatialHLODConfig {clusters:VSRSpatialHLODCluster[]}
export interface VSRSpatialHLODClusterResolution {id:string;distanceToCamera:number;selectedLevel:'source'|number;selectedNodeIds:string[];suppressedNodeIds:string[];proxyAvailable:boolean}
export interface VSRSpatialHLODResolution {format:typeof VSR_SPATIAL_HLOD_FORMAT;clusters:VSRSpatialHLODClusterResolution[];root:string}
export interface VSRSpatialStreamingResolution {
  format:typeof VSR_SPATIAL_STREAMING_FORMAT;
  worldId:string;
  observerPosition:Vec3;
  loadRadius:number;
  unloadRadius:number;
  previousActiveCellIds:string[];
  forcedCellIds:string[];
  activeCellIds:string[];
  enteredCellIds:string[];
  exitedCellIds:string[];
  persistentNodeIds:string[];
  nodeIds:string[];
  catalogRoot:string;
  root:string;
}
export interface VSRSpatialResolvedEnvironment {
  diffuseColor:string;
  specularColor:string;
  intensity:number;
  textureId?:string;
  mipLevelCount?:number;
  probes?:VSRSpatialResolvedEnvironmentProbe[];
  irradianceBakeRoot?:string;
  lightmapBakeRoot?:string;
  irradianceVolume?:VSRSpatialIrradianceVolume;
  irradianceVolumeBakeRoot?:string;
  irradianceVolumeField?:VSRSpatialIrradianceVolumeField;
  irradianceVolumeFieldRoot?:string;
}
export interface VSRSpatialResolvedEnvironmentProbe {
  id:string;
  position:Vec3;
  radius:number;
  diffuseColor:string;
  specularColor:string;
  intensity:number;
}
export interface VSRSpatialPostProcess {exposure?:number;contrast?:number;saturation?:number;vignette?:number;bloomThreshold?:number;bloomIntensity?:number;bloomRadius?:number;dofFocus?:number;dofRange?:number;dofIntensity?:number;dofRadius?:number;temporalBlend?:number;temporalReset?:boolean;temporalClamp?:number;temporalReactive?:number;temporalReactiveThreshold?:number;temporalVelocityThreshold?:number;temporalVelocityDilation?:number;ssaoIntensity?:number;ssaoRadius?:number;ssgiIntensity?:number;ssgiRadius?:number;ssgiSteps?:number;ssgiThickness?:number}
export interface VSRSpatialResolvedPostProcess {exposure:number;contrast:number;saturation:number;vignette:number;bloomThreshold:number;bloomIntensity:number;bloomRadius:number;dofFocus:number;dofRange:number;dofIntensity:number;dofRadius:number;temporalBlend:number;temporalReset:boolean;temporalClamp:number;temporalReactive:number;temporalReactiveThreshold:number;temporalVelocityThreshold:number;temporalVelocityDilation:number;ssaoIntensity:number;ssaoRadius:number;ssgiIntensity:number;ssgiRadius:number;ssgiSteps:number;ssgiThickness:number}
export interface VSRSpatialTemporalHistory {width:number;height:number;pixels:Float32Array;depth?:Float32Array;velocity?:Float32Array;viewProjectionMatrix?:Mat4;previousWorldMatrices?:Record<string,Mat4>;root:string}
export interface VSRSpatialRealityBinding {worldId:string;generation?:number;realityRoot?:string;evidenceRoot?:string}
export interface VSRSpatialScene3D {
  format:typeof VSR_SPATIAL_SCENE_FORMAT;
  sceneId:string;
  title?:string;
  background?:string;
  environment?:VSRSpatialEnvironment;
  streaming?:VSRSpatialStreamingConfig;
  hlod?:VSRSpatialHLODConfig;
  activeCameraId:string;
  meshes:VSRSpatialMesh[];
  materials:VSRSpatialMaterial[];
  textures?:VSRSpatialTexture[];
  animations?:VSRSpatialAnimationClip[];
  skins?:VSRSpatialSkin[];
  nodes:VSRSpatialNode[];
  cameras:VSRSpatialCamera[];
  lights:VSRSpatialLight[];
  reality?:VSRSpatialRealityBinding;
}
export interface VSRSpatialSceneCompositionFragment {id:string;scene:VSRSpatialScene3D;transform?:VSRSpatialTransform;tags?:string[]}
export interface VSRSpatialSceneCompositionOptions {sceneId:string;title?:string;worldId?:string;realityRoot?:string;camera?:VSRSpatialCamera;lights?:VSRSpatialLight[];environment?:VSRSpatialEnvironment;preserveStreaming?:boolean}
export interface VSRSpatialSceneCompositionReceipt {format:typeof VSR_SPATIAL_SCENE_COMPOSITION_FORMAT;version:'0.1.0';sceneId:string;worldId:string;fragmentIds:string[];fragmentCount:number;sourceSceneRoots:string[];sceneRoot:string;candidateOnly:true;authoritative:false;receiptRoot:string}
export interface VSRSpatialSceneCompositionResult {scene:VSRSpatialScene3D;receipt:VSRSpatialSceneCompositionReceipt}
export interface VSRSpatialCompileOptions {
  width?:number;
  height?:number;
  qualityTier?:VSRSpatialQualityTier;
  enableShadows?:boolean;
  shadowMapSize?:number;
  maxLights?:number;
  lodBias?:number;
  animation?:{clipId:string;timeSeconds:number;loop?:boolean};
  animationLayers?:VSRSpatialAnimationLayer[];
  animationGraph?:VSRSpatialAnimationGraphInput;
  animationConstraints?:VSRSpatialAnimationConstraint[];
  visualIntentRoot?:string;
  streaming?:VSRSpatialStreamingOptions;
  gpuDrivenCulling?:boolean;
  assetStreaming?:VSRSpatialAssetStreamingResolution;
  gpuTextureBudgetBytes?:number;
  gpuBufferBudgetBytes?:number;
  transparencyMode?:VSRSpatialTransparencyMode;
  postProcess?:VSRSpatialPostProcess;
  temporalHistory?:VSRSpatialTemporalHistory;
  previousWorldMatrices?:Record<string,Mat4>;
}
export interface VSRSpatialResolvedBudget {
  qualityTier:VSRSpatialQualityTier;
  width:number;
  height:number;
  maxLights:number;
  shadowMapSize:number;
  shadows:boolean;
  lodBias:number;
  gpuTextureBudgetBytes:number;
  gpuBufferBudgetBytes:number;
}
export interface VSRSpatialMeshBounds {min:Vec3;max:Vec3;center:Vec3;radius:number}
export interface VSRSpatialInstance {nodeId:string;worldMatrix:Mat4;previousWorldMatrix?:Mat4;worldBounds:VSRSpatialMeshBounds;distanceToCamera:number}
export interface VSRSpatialDrawPacket {
  nodeId:string;
  meshId:string;
  materialId:string;
  worldMatrix:Mat4;
  worldBounds:VSRSpatialMeshBounds;
  distanceToCamera:number;
  lodLevel:number;
  indexCount:number;
  castShadow:boolean;
  receiveShadow:boolean;
  temporalReactive:number;
  textureBindings:{baseColor?:string;metallicRoughness?:string;normal?:string;occlusion?:string;emissive?:string;lightmap?:string;reactive?:string};
  skinId?:string;
  jointMatrices:Mat4[];
  morphWeights:number[];
  deformationRoot:string;
  instances?:VSRSpatialInstance[];
  instanceCount?:number;
  packetRoot:string;
}
export interface VSRSpatialRenderPass {id:string;kind:'shadow-depth'|'scene-depth-color'|'transparent-oit'|'oit-composite'|'tone-map';dependsOn:string[];resourceIds:string[]}
export interface VSRSpatialGPUResource {id:string;kind:'vertex-buffer'|'index-buffer'|'instance-buffer'|'material-buffer'|'light-buffer'|'environment-probe-buffer'|'environment-volume-buffer'|'joint-buffer'|'morph-buffer'|'post-process-buffer'|'temporal-uniform-buffer'|'texture-2d'|'depth-texture'|'color-texture'|'shadow-texture'|'oit-accumulation-texture'|'oit-revealage-texture'|'indirect-buffer'|'culling-bounds-buffer'|'visible-index-buffer'|'culling-counter-buffer';byteLength:number;format?:string;mipLevelCount?:number;resourceRoot:string}
export interface VSRSpatialFrameStats {meshCount:number;nodeCount:number;textureCount:number;materialTextureBindings:number;animationClipCount:number;visibleDraws:number;transparentDraws:number;visibleInstances?:number;instancedDraws?:number;gpuDrivenDraws?:number;hlodProxyDraws?:number;hlodSuppressedNodes?:number;activeCells:number;streamedNodes:number;streamingCulledCells:number;culledDraws:number;triangleCount:number;lightCount:number;shadowCasterCount:number;skinnedDraws:number;morphedDraws:number;lodHistogram:Record<string,number>}
export interface VSRSpatialFramePlan {
  format:typeof VSR_SPATIAL_FRAME_FORMAT;
  version:string;
  sceneId:string;
  viewport:{width:number;height:number};
  budget:VSRSpatialResolvedBudget;
  camera:{id:string;viewMatrix:Mat4;projectionMatrix:Mat4;viewProjectionMatrix:Mat4;position:Vec3};
  environment:VSRSpatialResolvedEnvironment;
  postProcess:VSRSpatialResolvedPostProcess;
  transparencyMode:VSRSpatialTransparencyMode;
  drawPackets:VSRSpatialDrawPacket[];
  lights:VSRSpatialLight[];
  passes:VSRSpatialRenderPass[];
  resources:VSRSpatialGPUResource[];
  shaders:{vertex:string;fragment:string;oitFragment?:string;oitComposite?:string;shadowVertex:string;toneMap?:string;compute?:string;sourceRoot:string};
  stats:VSRSpatialFrameStats;
  sourceRealityRoot:string;
  geometryRoot:string;
  materialRoot:string;
  textureRoot:string;
  animationRoot:string;
  environmentRoot:string;
  streaming?:VSRSpatialStreamingResolution;
  hlod?:VSRSpatialHLODResolution;
  gpuDrivenCulling?:boolean;
  assetStreaming?:VSRSpatialAssetStreamingResolution;
  temporalRoot:string;
  visualIntentRoot?:string;
  commandRoot:string;
  frameRoot:string;
}
export interface VSRSpatialFrameVerification {ok:boolean;diagnostics:string[]}
export interface VSRSpatialReferenceRender {png:Uint8Array;pixelRoot:string;framePlan:VSRSpatialFramePlan;depthRange:{min:number;max:number};temporalHistory:VSRSpatialTemporalHistory}
export interface VSRSpatialReferencePixels {pixels:Uint8Array;width:number;height:number;pixelRoot:string;framePlan:VSRSpatialFramePlan;depthRange:{min:number;max:number}}

const EPS=1e-9;
const clamp=(value:number,min:number,max:number):number=>Math.max(min,Math.min(max,value));
const add3=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub3=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale3=(a:Vec3,s:number):Vec3=>[a[0]*s,a[1]*s,a[2]*s];
const dot3=(a:Vec3,b:Vec3):number=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length3=(a:Vec3):number=>Math.hypot(a[0],a[1],a[2]);
const normalize3=(a:Vec3):Vec3=>{const l=length3(a);return l<EPS?[0,0,0]:[a[0]/l,a[1]/l,a[2]/l]};
const distance3=(a:Vec3,b:Vec3):number=>length3(sub3(a,b));
const radians=(deg:number):number=>deg*Math.PI/180;
const dot4=(a:Vec4,b:Vec4):number=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
const normalizeQuaternion=(value:Vec4):Vec4=>{const length=Math.hypot(value[0],value[1],value[2],value[3]);return length<EPS?[0,0,0,1]:[value[0]/length,value[1]/length,value[2]/length,value[3]/length]};

export function quaternionSlerp(a:Vec4,b:Vec4,t:number):Vec4{let end=normalizeQuaternion(b),start=normalizeQuaternion(a),cosine=dot4(start,end);if(cosine<0){end=[-end[0],-end[1],-end[2],-end[3]];cosine=-cosine}if(cosine>.9995)return normalizeQuaternion([start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t,start[2]+(end[2]-start[2])*t,start[3]+(end[3]-start[3])*t]);const angle=Math.acos(clamp(cosine,-1,1)),sinAngle=Math.sin(angle),aWeight=Math.sin((1-t)*angle)/sinAngle,bWeight=Math.sin(t*angle)/sinAngle;return normalizeQuaternion([start[0]*aWeight+end[0]*bWeight,start[1]*aWeight+end[1]*bWeight,start[2]*aWeight+end[2]*bWeight,start[3]*aWeight+end[3]*bWeight])}
function quaternionToMat4(value:Vec4):Mat4{const [x,y,z,w]=normalizeQuaternion(value),xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;return[1-2*(yy+zz),2*(xy-wz),2*(xz+wy),0,2*(xy+wz),1-2*(xx+zz),2*(yz-wx),0,2*(xz-wy),2*(yz+wx),1-2*(xx+yy),0,0,0,0,1]}

export function identityMat4():Mat4{return[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
export function multiplyMat4(a:Mat4,b:Mat4):Mat4{const out=new Array<number>(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++)for(let k=0;k<4;k++)out[r*4+c]!+=a[r*4+k]!*b[k*4+c]!;return out as Mat4}
export function inverseMat4(matrix:Mat4):Mat4{const augmented=Array.from({length:4},(_,row)=>[...matrix.slice(row*4,row*4+4),...Array.from({length:4},(_,column)=>row===column?1:0)]);for(let column=0;column<4;column++){let pivot=column;for(let row=column+1;row<4;row++)if(Math.abs(augmented[row]![column]!)>Math.abs(augmented[pivot]![column]!))pivot=row;if(Math.abs(augmented[pivot]![column]!)<EPS)return identityMat4();[augmented[column],augmented[pivot]]=[augmented[pivot]!,augmented[column]!];const divisor=augmented[column]![column]!;for(let index=0;index<8;index++)augmented[column]![index]!/=divisor;for(let row=0;row<4;row++){if(row===column)continue;const factor=augmented[row]![column]!;if(Math.abs(factor)<EPS)continue;for(let index=0;index<8;index++)augmented[row]![index]=augmented[row]![index]!-factor*augmented[column]![index]!}}return augmented.flatMap(row=>row.slice(4)) as unknown as Mat4}
export function transformVec4(m:Mat4,v:Vec4):Vec4{return[
  m[0]*v[0]+m[1]*v[1]+m[2]*v[2]+m[3]*v[3],
  m[4]*v[0]+m[5]*v[1]+m[6]*v[2]+m[7]*v[3],
  m[8]*v[0]+m[9]*v[1]+m[10]*v[2]+m[11]*v[3],
  m[12]*v[0]+m[13]*v[1]+m[14]*v[2]+m[15]*v[3]
]}
export function transformPoint3(m:Mat4,p:Vec3):Vec3{const v=transformVec4(m,[p[0],p[1],p[2],1]),w=Math.abs(v[3])<EPS?1:v[3];return[v[0]/w,v[1]/w,v[2]/w]}
export function transformDirection3(m:Mat4,p:Vec3):Vec3{return normalize3([m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]])}

export function transformToMat4(transform:VSRSpatialTransform={}):Mat4{
  if(transform.matrix)return[...transform.matrix] as Mat4;
  const [tx,ty,tz]=transform.translation??[0,0,0], [sx,sy,sz]=transform.scale??[1,1,1];
  const [rx,ry,rz]=(transform.rotationEulerDeg??[0,0,0]).map(radians) as Vec3;
  const cx=Math.cos(rx),sxv=Math.sin(rx),cy=Math.cos(ry),syv=Math.sin(ry),cz=Math.cos(rz),szv=Math.sin(rz);
  const mx:Mat4=[1,0,0,0,0,cx,-sxv,0,0,sxv,cx,0,0,0,0,1];
  const my:Mat4=[cy,0,syv,0,0,1,0,0,-syv,0,cy,0,0,0,0,1];
  const mz:Mat4=[cz,-szv,0,0,szv,cz,0,0,0,0,1,0,0,0,0,1];
  const scale:Mat4=[sx,0,0,0,0,sy,0,0,0,0,sz,0,0,0,0,1];
  const translation:Mat4=[1,0,0,tx,0,1,0,ty,0,0,1,tz,0,0,0,1];
  const rotation=transform.rotationQuaternion?quaternionToMat4(transform.rotationQuaternion):multiplyMat4(mz,multiplyMat4(my,mx));
  return multiplyMat4(translation,multiplyMat4(rotation,scale));
}
export function perspectiveMat4(fovYDeg:number,aspect:number,near:number,far:number):Mat4{const f=1/Math.tan(radians(fovYDeg)/2),nf=1/(near-far);return[f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,2*far*near*nf,0,0,-1,0]}
export function orthographicMat4(height:number,aspect:number,near:number,far:number):Mat4{const width=height*aspect;return[2/width,0,0,0,0,2/height,0,0,0,0,-2/(far-near),-(far+near)/(far-near),0,0,0,1]}
export function lookAtMat4(eye:Vec3,target:Vec3,up:Vec3=[0,1,0]):Mat4{const z=normalize3(sub3(eye,target)),x=normalize3(cross3(up,z)),y=cross3(z,x);return[x[0],x[1],x[2],-dot3(x,eye),y[0],y[1],y[2],-dot3(y,eye),z[0],z[1],z[2],-dot3(z,eye),0,0,0,1]}

export function cameraWorldMatrix(camera:VSRSpatialCamera):Mat4{return transformToMat4(camera.transform)}
export function cameraPosition(camera:VSRSpatialCamera):Vec3{const matrix=transformToMat4(camera.transform);return camera.transform.translation??[matrix[3],matrix[7],matrix[11]]}
export function cameraForward(camera:VSRSpatialCamera):Vec3{return transformDirection3(cameraWorldMatrix(camera),[0,0,-1])}
export function cameraViewMatrix(camera:VSRSpatialCamera):Mat4{const eye=cameraPosition(camera),target=add3(eye,cameraForward(camera));return lookAtMat4(eye,target,[0,1,0])}

function validateMesh(mesh:VSRSpatialMesh):void{if(mesh.positions.length<9||mesh.positions.length%3!==0)throw new Error(`Mesh ${mesh.id} positions must contain XYZ triples.`);if(mesh.indices.length<3||mesh.indices.length%3!==0)throw new Error(`Mesh ${mesh.id} indices must contain triangle triples.`);const vertices=mesh.positions.length/3;for(const index of mesh.indices)if(!Number.isInteger(index)||index<0||index>=vertices)throw new Error(`Mesh ${mesh.id} has invalid index ${index}.`);if(mesh.normals&&mesh.normals.length!==mesh.positions.length)throw new Error(`Mesh ${mesh.id} normals length mismatch.`);if(mesh.uvs&&mesh.uvs.length!==vertices*2)throw new Error(`Mesh ${mesh.id} UV length mismatch.`);if(mesh.uvs1&&mesh.uvs1.length!==vertices*2)throw new Error(`Mesh ${mesh.id} lightmap UV length mismatch.`);if(mesh.jointIndices&&mesh.jointIndices.length!==vertices*4)throw new Error(`Mesh ${mesh.id} joint index length mismatch.`);if(mesh.jointWeights&&mesh.jointWeights.length!==vertices*4)throw new Error(`Mesh ${mesh.id} joint weight length mismatch.`);for(const index of mesh.jointIndices??[])if(!Number.isInteger(index)||index<0)throw new Error(`Mesh ${mesh.id} has invalid joint index ${index}.`);for(const weight of mesh.jointWeights??[])if(!Number.isFinite(weight)||weight<0)throw new Error(`Mesh ${mesh.id} has invalid joint weight ${weight}.`);if((mesh.morphTargets?.length??0)>4)throw new Error(`Mesh ${mesh.id} supports at most four morph targets.`);for(const target of mesh.morphTargets??[]){if(target.positions.length!==mesh.positions.length)throw new Error(`Mesh ${mesh.id} morph target ${target.id??'unnamed'} position length mismatch.`);if(target.normals&&target.normals.length!==mesh.positions.length)throw new Error(`Mesh ${mesh.id} morph target ${target.id??'unnamed'} normal length mismatch.`)}}
export function calculateMeshNormals(mesh:VSRSpatialMesh):number[]{validateMesh({...mesh,normals:undefined});const normals=new Array<number>(mesh.positions.length).fill(0);for(let i=0;i<mesh.indices.length;i+=3){const ia=mesh.indices[i]!*3,ib=mesh.indices[i+1]!*3,ic=mesh.indices[i+2]!*3;const a:[number,number,number]=[mesh.positions[ia]!,mesh.positions[ia+1]!,mesh.positions[ia+2]!],b:[number,number,number]=[mesh.positions[ib]!,mesh.positions[ib+1]!,mesh.positions[ib+2]!],c:[number,number,number]=[mesh.positions[ic]!,mesh.positions[ic+1]!,mesh.positions[ic+2]!],n=cross3(sub3(b,a),sub3(c,a));for(const base of [ia,ib,ic]){normals[base]!+=n[0];normals[base+1]!+=n[1];normals[base+2]!+=n[2]}}for(let i=0;i<normals.length;i+=3){const n=normalize3([normals[i]!,normals[i+1]!,normals[i+2]!]);normals[i]=n[0];normals[i+1]=n[1];normals[i+2]=n[2]}return normals}
export function meshBounds(mesh:VSRSpatialMesh):VSRSpatialMeshBounds{validateMesh(mesh);let min:Vec3=[Infinity,Infinity,Infinity],max:Vec3=[-Infinity,-Infinity,-Infinity];for(let i=0;i<mesh.positions.length;i+=3){const x=mesh.positions[i]!,y=mesh.positions[i+1]!,z=mesh.positions[i+2]!;min=[Math.min(min[0],x),Math.min(min[1],y),Math.min(min[2],z)];max=[Math.max(max[0],x),Math.max(max[1],y),Math.max(max[2],z)]}const center:Vec3=[(min[0]+max[0])/2,(min[1]+max[1])/2,(min[2]+max[2])/2];let radius=0;for(let i=0;i<mesh.positions.length;i+=3)radius=Math.max(radius,distance3(center,[mesh.positions[i]!,mesh.positions[i+1]!,mesh.positions[i+2]!]));return{min,max,center,radius}}
function transformBounds(bounds:VSRSpatialMeshBounds,world:Mat4):VSRSpatialMeshBounds{const corners:Vec3[]=[];for(const x of [bounds.min[0],bounds.max[0]])for(const y of [bounds.min[1],bounds.max[1]])for(const z of [bounds.min[2],bounds.max[2]])corners.push(transformPoint3(world,[x,y,z]));let min:Vec3=[Infinity,Infinity,Infinity],max:Vec3=[-Infinity,-Infinity,-Infinity];for(const point of corners){min=[Math.min(min[0],point[0]),Math.min(min[1],point[1]),Math.min(min[2],point[2])];max=[Math.max(max[0],point[0]),Math.max(max[1],point[1]),Math.max(max[2],point[2])]}const center:Vec3=[(min[0]+max[0])/2,(min[1]+max[1])/2,(min[2]+max[2])/2],radius=Math.max(...corners.map(point=>distance3(point,center)));return{min,max,center,radius}}

export function createCubeMesh(id='mesh:cube',size=1):VSRSpatialMesh{const h=size/2,faces:Array<{normal:Vec3;vertices:Vec3[]}>= [
  {normal:[0,0,1],vertices:[[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]]},
  {normal:[0,0,-1],vertices:[[h,-h,-h],[-h,-h,-h],[-h,h,-h],[h,h,-h]]},
  {normal:[0,1,0],vertices:[[-h,h,h],[h,h,h],[h,h,-h],[-h,h,-h]]},
  {normal:[0,-1,0],vertices:[[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,h]]},
  {normal:[1,0,0],vertices:[[h,-h,h],[h,-h,-h],[h,h,-h],[h,h,h]]},
  {normal:[-1,0,0],vertices:[[-h,-h,-h],[-h,-h,h],[-h,h,h],[-h,h,-h]]},
];const positions:number[]=[],normals:number[]=[],uvs:number[]=[],indices:number[]=[];for(const face of faces){const offset=positions.length/3;for(const vertex of face.vertices){positions.push(...vertex);normals.push(...face.normal)}uvs.push(0,0,1,0,1,1,0,1);indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)}return{id,positions,normals,uvs,indices}}
export function createPlaneMesh(id='mesh:plane',width=10,depth=10):VSRSpatialMesh{return{id,positions:[-width/2,0,-depth/2,width/2,0,-depth/2,width/2,0,depth/2,-width/2,0,depth/2],normals:[0,1,0,0,1,0,0,1,0,0,1,0],uvs:[0,0,1,0,1,1,0,1],indices:[0,2,1,0,3,2]}}
export function createUVSphereMesh(id='mesh:sphere',radius=1,segments=20,rings=12):VSRSpatialMesh{segments=Math.max(3,Math.floor(segments));rings=Math.max(2,Math.floor(rings));const positions:number[]=[],normals:number[]=[],uvs:number[]=[],indices:number[]=[];for(let y=0;y<=rings;y++){const v=y/rings,phi=v*Math.PI;for(let x=0;x<=segments;x++){const u=x/segments,theta=u*Math.PI*2,n:Vec3=[Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];positions.push(n[0]*radius,n[1]*radius,n[2]*radius);normals.push(...n);uvs.push(u,1-v)}}for(let y=0;y<rings;y++)for(let x=0;x<segments;x++){const a=y*(segments+1)+x,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1)}return{id,positions,normals,uvs,indices}}

function sanitizeMaterial(material:VSRSpatialMaterial){return{
  id:material.id,
  baseColor:material.baseColor??'#b8c7e6',
  metallic:clamp(material.metallic??0,0,1),
  roughness:clamp(material.roughness??.6,.04,1),
  emissive:material.emissive??'#000000',
  emissiveStrength:Math.max(0,material.emissiveStrength??0),
  doubleSided:material.doubleSided??false,
  opacity:clamp(material.opacity??1,0,1),
  occlusionStrength:clamp(material.occlusionStrength??1,0,1),
  clearcoat:clamp(material.clearcoat??0,0,1),
  clearcoatRoughness:clamp(material.clearcoatRoughness??.12,.04,1),
  ior:clamp(material.ior??1.5,1,2.5),
  baseColorTextureId:material.baseColorTextureId,
  metallicRoughnessTextureId:material.metallicRoughnessTextureId,
  normalTextureId:material.normalTextureId,
  occlusionTextureId:material.occlusionTextureId,
  emissiveTextureId:material.emissiveTextureId,
  lightmapTextureId:material.lightmapTextureId,
  lightmapIntensity:clamp(material.lightmapIntensity??0,0,8),
  lightmapUvSet:material.lightmapUvSet===1?1:0,
  temporalReactive:clamp(material.temporalReactive??0,0,1),
  reactiveMaskTextureId:material.reactiveMaskTextureId,
  normalScale:Math.max(0,material.normalScale??1),
  alphaMode:material.alphaMode??'OPAQUE',
  alphaCutoff:clamp(material.alphaCutoff??.5,0,1)
}}
export function sanitizeSpatialEnvironment(environment:VSRSpatialEnvironment|undefined,activeCellIds?:string[]):VSRSpatialResolvedEnvironment{
  const intensity=environment?.intensity,probes=(environment?.probes??[]).slice(0,8).map((probe,index)=>({id:probe.id??`probe:${index}`,position:[...probe.position] as Vec3,radius:clamp(probe.radius,.01,100000),diffuseColor:probe.diffuseColor??environment?.diffuseColor??'#000000',specularColor:probe.specularColor??environment?.specularColor??'#000000',intensity:Number.isFinite(probe.intensity)?clamp(probe.intensity!,0,32):1}));
  const irradianceVolume=sanitizeSpatialIrradianceVolume(environment?.irradianceVolume);
  const irradianceVolumeField=selectSpatialIrradianceVolumeField(sanitizeSpatialIrradianceVolumeField(environment?.irradianceVolumeField),activeCellIds);
  return{diffuseColor:environment?.diffuseColor??'#000000',specularColor:environment?.specularColor??'#000000',intensity:Number.isFinite(intensity)?clamp(intensity!,0,32):1,...(environment?.textureId?{textureId:environment.textureId}:{}),...(probes.length?{probes}: {}),...(environment?.irradianceBakeRoot?{irradianceBakeRoot:environment.irradianceBakeRoot}: {}),...(environment?.lightmapBakeRoot?{lightmapBakeRoot:environment.lightmapBakeRoot}: {}),...(irradianceVolume?{irradianceVolume,irradianceVolumeBakeRoot:environment?.irradianceVolumeBakeRoot??irradianceVolume.root}: {}),...(irradianceVolumeField?{irradianceVolumeField,irradianceVolumeFieldRoot:irradianceVolumeField.root}: {})}
}
export function sanitizeSpatialPostProcess(postProcess:VSRSpatialPostProcess|undefined):VSRSpatialResolvedPostProcess{return{exposure:clamp(postProcess?.exposure??0,-8,8),contrast:clamp(postProcess?.contrast??1,0,2),saturation:clamp(postProcess?.saturation??1,0,2),vignette:clamp(postProcess?.vignette??0,0,1),bloomThreshold:clamp(postProcess?.bloomThreshold??1,0,16),bloomIntensity:clamp(postProcess?.bloomIntensity??0,0,4),bloomRadius:clamp(postProcess?.bloomRadius??1,0,4),dofFocus:clamp(postProcess?.dofFocus??.5,0,1),dofRange:clamp(postProcess?.dofRange??.25,.001,1),dofIntensity:clamp(postProcess?.dofIntensity??0,0,1),dofRadius:clamp(postProcess?.dofRadius??2,0,8),temporalBlend:clamp(postProcess?.temporalBlend??0,0,1),temporalReset:Boolean(postProcess?.temporalReset),temporalClamp:clamp(postProcess?.temporalClamp??.25,0,1),temporalReactive:clamp(postProcess?.temporalReactive??0,0,1),temporalReactiveThreshold:clamp(postProcess?.temporalReactiveThreshold??1,0,16),temporalVelocityThreshold:clamp(postProcess?.temporalVelocityThreshold??.001,0,.5),temporalVelocityDilation:clamp(postProcess?.temporalVelocityDilation??1,0,4),ssaoIntensity:clamp(postProcess?.ssaoIntensity??0,0,1),ssaoRadius:clamp(postProcess?.ssaoRadius??2,0,8),ssgiIntensity:clamp(postProcess?.ssgiIntensity??0,0,2),ssgiRadius:clamp(postProcess?.ssgiRadius??3,0,16),ssgiSteps:clamp(Math.round(postProcess?.ssgiSteps??6),1,8),ssgiThickness:clamp(postProcess?.ssgiThickness??.12,.001,.5)}}
export function resolveSpatialTransparencyMode(mode:VSRSpatialTransparencyMode|undefined):VSRSpatialTransparencyMode{return mode==='sorted'?'sorted':'weighted-blended-oit'}
function textureLevelCount(texture:VSRSpatialTexture):number{return 1+(texture.mipmaps?.length??0)}
function textureByteLength(texture:VSRSpatialTexture):number{return texture.pixels.length+(texture.mipmaps??[]).reduce((sum,level)=>sum+level.pixels.length,0)}
function validateTextureLevel(textureId:string,level:VSRSpatialTextureLevel):void{if(level.width<1||level.height<1||level.pixels.length!==level.width*level.height*4)throw new Error(`Texture ${textureId} RGBA length mismatch.`)}
/**
 * Lower a provider/URRF mip decision into the VSR presentation resource.
 * The returned texture contains only the explicitly resident chain, so a
 * WebGPU executor cannot accidentally upload deferred levels. The source
 * texture and canonical world state remain untouched.
 */
export function applySpatialTextureResidency(texture:VSRSpatialTexture,plan:VSRSpatialTextureResidencyPlan):VSRSpatialTextureResidencyResult{
  validateTextureLevel(texture.id,texture);for(const level of texture.mipmaps??[])validateTextureLevel(texture.id,level);
  const levels:VSRSpatialTextureLevel[]=[texture,...(texture.mipmaps??[])],selectedLevel=plan.selectedLevel;
  if(!Number.isInteger(selectedLevel)||selectedLevel<0||selectedLevel>=levels.length)throw new Error(`Texture ${texture.id} selected mip level is out of range.`);
  if(plan.planRoot!==undefined&&typeof plan.planRoot!=='string')throw new Error(`Texture ${texture.id} residency plan root is invalid.`);
  const residentLevels=(plan.residentLevels??[selectedLevel]).slice();
  if(!residentLevels.length||residentLevels[0]!==selectedLevel||residentLevels.some((level,index)=>!Number.isInteger(level)||level<0||level>=levels.length||level!==selectedLevel+index))throw new Error(`Texture ${texture.id} resident mip levels must be a contiguous chain starting at the selected level.`);
  const residentTextures=residentLevels.map(level=>levels[level]!);
  const selected=residentTextures[0]!,mipmaps=residentTextures.slice(1),lowered:VSRSpatialTexture=mipmaps.length?{...texture,...selected,mipmaps}:{...texture,...selected,mipmaps:undefined};
  const sourceRoot=cryptographicHash(texture),textureRoot=cryptographicHash(lowered),base={format:VSR_SPATIAL_TEXTURE_RESIDENCY_EXECUTION_FORMAT,textureId:texture.id,sourceLevelCount:levels.length,selectedLevel,residentLevels,deferredLevels:levels.map((_,index)=>index).filter(index=>!residentLevels.includes(index)),retainedLevelCount:residentTextures.length,sourceByteLength:textureByteLength(texture),retainedByteLength:textureByteLength(lowered),sourceRoot,textureRoot,...(plan.planRoot!==undefined?{planRoot:plan.planRoot}:{})};
  return{texture:lowered,receipt:{...base,root:cryptographicHash(base)}};
}
export function verifySpatialTextureResidencyReceipt(receipt:VSRSpatialTextureResidencyReceipt):boolean{
  if(!receipt||receipt.format!==VSR_SPATIAL_TEXTURE_RESIDENCY_EXECUTION_FORMAT||!Array.isArray(receipt.residentLevels)||!Array.isArray(receipt.deferredLevels)||!Number.isInteger(receipt.selectedLevel)||receipt.residentLevels[0]!==receipt.selectedLevel)return false;
  const{root,...base}=receipt;return typeof root==='string'&&cryptographicHash(base)===root;
}
export function buildSpatialEnvironmentMipChain(texture:VSRSpatialTexture,maxLevels=12):VSRSpatialTexture{
  validateTextureLevel(texture.id,texture);const limit=Math.max(1,Math.min(12,Math.floor(maxLevels))),mipmaps:VSRSpatialTextureLevel[]=[],srgbToLinear=(value:number):number=>value<=.04045?value/12.92:Math.pow((value+.055)/1.055,2.4);let source:VSRSpatialTextureLevel=texture;
  while(mipmaps.length<limit-1&&(source.width>1||source.height>1)){
    const width=Math.max(1,Math.floor(source.width/2)),height=Math.max(1,Math.floor(source.height/2)),pixels=new Array<number>(width*height*4).fill(0),toStored=(value:number):number=>source.colorSpace==='srgb'?Math.round(clamp(linearToSrgb(value),0,1)*255):Math.round(clamp(value,0,1)*255);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){const samples:number[][]=[];for(let oy=0;oy<2;oy++)for(let ox=0;ox<2;ox++){const sx=Math.min(source.width-1,x*2+ox),sy=Math.min(source.height-1,y*2+oy),index=(sy*source.width+sx)*4;samples.push([source.pixels[index]??255,source.pixels[index+1]??255,source.pixels[index+2]??255,source.pixels[index+3]??255])}const output=(y*width+x)*4;for(let channel=0;channel<3;channel++){const average=samples.reduce((sum,sample)=>sum+(source.colorSpace==='srgb'?srgbToLinear(sample[channel]!/255):sample[channel]!/255),0)/samples.length;pixels[output+channel]=toStored(average)}pixels[output+3]=Math.round(samples.reduce((sum,sample)=>sum+sample[3]!,0)/samples.length)}
    const next:VSRSpatialTextureLevel={width,height,pixels,colorSpace:source.colorSpace,wrapU:source.wrapU,wrapV:source.wrapV,filter:'linear'};mipmaps.push(next);source=next;
  }
  return{...texture,mipmaps}
}
export function resolveSpatialBudget(options:VSRSpatialCompileOptions={}):VSRSpatialResolvedBudget{const qualityTier=options.qualityTier??'balanced',defaults={economy:{width:640,height:360,maxLights:4,shadowMapSize:128,shadows:false,lodBias:.8,gpuTextureBudgetBytes:16*1024*1024,gpuBufferBudgetBytes:32*1024*1024},balanced:{width:960,height:540,maxLights:8,shadowMapSize:256,shadows:true,lodBias:1,gpuTextureBudgetBytes:64*1024*1024,gpuBufferBudgetBytes:128*1024*1024},quality:{width:1280,height:720,maxLights:16,shadowMapSize:512,shadows:true,lodBias:1.2,gpuTextureBudgetBytes:128*1024*1024,gpuBufferBudgetBytes:256*1024*1024},cinematic:{width:1920,height:1080,maxLights:32,shadowMapSize:1024,shadows:true,lodBias:1.5,gpuTextureBudgetBytes:256*1024*1024,gpuBufferBudgetBytes:512*1024*1024}}[qualityTier];return{qualityTier,width:Math.max(16,Math.floor(options.width??defaults.width)),height:Math.max(16,Math.floor(options.height??defaults.height)),maxLights:Math.max(1,Math.floor(options.maxLights??defaults.maxLights)),shadowMapSize:Math.max(32,Math.floor(options.shadowMapSize??defaults.shadowMapSize)),shadows:options.enableShadows??defaults.shadows,lodBias:Math.max(.1,options.lodBias??defaults.lodBias),gpuTextureBudgetBytes:Math.max(4,Math.floor(options.gpuTextureBudgetBytes??defaults.gpuTextureBudgetBytes)),gpuBufferBudgetBytes:Math.max(4,Math.floor(options.gpuBufferBudgetBytes??defaults.gpuBufferBudgetBytes))}}

function validateScene(scene:VSRSpatialScene3D):void{
  if(scene.format!==VSR_SPATIAL_SCENE_FORMAT)throw new Error(`Unsupported spatial scene format ${String(scene.format)}.`);
  const ids=new Set<string>();
  for(const mesh of scene.meshes){if(ids.has(mesh.id))throw new Error(`Duplicate mesh ${mesh.id}.`);ids.add(mesh.id);validateMesh(mesh)}
  for(const material of scene.materials)if(ids.has(material.id))throw new Error(`Duplicate id ${material.id}.`);else ids.add(material.id);
  for(const texture of scene.textures??[]){if(ids.has(texture.id))throw new Error(`Duplicate id ${texture.id}.`);ids.add(texture.id);validateTextureLevel(texture.id,texture);let previousWidth=texture.width,previousHeight=texture.height;for(const level of texture.mipmaps??[]){validateTextureLevel(texture.id,level);if(level.width>previousWidth||level.height>previousHeight)throw new Error(`Texture ${texture.id} mip levels must not grow.`);previousWidth=level.width;previousHeight=level.height}}
  for(const skin of scene.skins??[]){if(ids.has(skin.id))throw new Error(`Duplicate id ${skin.id}.`);ids.add(skin.id);if(!skin.joints.length)throw new Error(`Skin ${skin.id} must contain joints.`);if(skin.inverseBindMatrices&&skin.inverseBindMatrices.length!==skin.joints.length)throw new Error(`Skin ${skin.id} inverse bind matrix length mismatch.`)}
  for(const node of scene.nodes)if(ids.has(node.id))throw new Error(`Duplicate id ${node.id}.`);else ids.add(node.id);
  if(!scene.cameras.some(camera=>camera.id===scene.activeCameraId))throw new Error(`Missing active camera ${scene.activeCameraId}.`);
  const nodeIds=new Set(scene.nodes.map(node=>node.id)),textureIds=new Set((scene.textures??[]).map(texture=>texture.id)),skinIds=new Set((scene.skins??[]).map(skin=>skin.id));
  if(scene.hlod){
    const clusterIds=new Set<string>(),sourceNodeIds=new Set<string>(),proxyNodeIds=new Set<string>();
    for(const cluster of scene.hlod.clusters){
      if(!cluster.id||clusterIds.has(cluster.id))throw new Error(`Duplicate HLOD cluster ${cluster.id}.`);
      clusterIds.add(cluster.id);
      if(!cluster.sourceNodeIds.length)throw new Error(`HLOD cluster ${cluster.id} must contain source nodes.`);
      for(const nodeId of cluster.sourceNodeIds){if(!nodeIds.has(nodeId))throw new Error(`HLOD cluster ${cluster.id} missing source node ${nodeId}.`);if(sourceNodeIds.has(nodeId))throw new Error(`HLOD source node ${nodeId} belongs to multiple clusters.`);sourceNodeIds.add(nodeId)}
      if(!cluster.levels.length)throw new Error(`HLOD cluster ${cluster.id} must contain proxy levels.`);
      const levelProxyIds=new Set<string>();
      for(let index=0;index<cluster.levels.length;index++){const level=cluster.levels[index]!;if(!Number.isFinite(level.maxDistance)||level.maxDistance<=0)throw new Error(`HLOD cluster ${cluster.id} level distance is invalid.`);if(index>0&&level.maxDistance<=cluster.levels[index-1]!.maxDistance)throw new Error(`HLOD cluster ${cluster.id} levels must be ordered.`);if(!level.proxyNodeIds.length)throw new Error(`HLOD cluster ${cluster.id} level ${index} must contain proxy nodes.`);for(const nodeId of level.proxyNodeIds){if(!nodeIds.has(nodeId))throw new Error(`HLOD cluster ${cluster.id} missing proxy node ${nodeId}.`);if(levelProxyIds.has(nodeId)||proxyNodeIds.has(nodeId))throw new Error(`HLOD proxy node ${nodeId} belongs to multiple levels.`);levelProxyIds.add(nodeId);proxyNodeIds.add(nodeId)}}
    }
    for(const nodeId of sourceNodeIds)if(proxyNodeIds.has(nodeId))throw new Error(`HLOD node ${nodeId} cannot be both source and proxy.`);
  }
  if(scene.streaming){
    if(!scene.streaming.worldId)throw new Error('Spatial streaming worldId is required.');
    const cellIds=new Set<string>();
    for(const cell of scene.streaming.cells){
      if(!cell.id||cellIds.has(cell.id))throw new Error(`Duplicate streaming cell ${cell.id}.`);
      cellIds.add(cell.id);
      if(!validVec3(cell.center)||!Number.isFinite(cell.radius)||cell.radius<=0)throw new Error(`Streaming cell ${cell.id} bounds are invalid.`);
      for(const radius of [cell.loadRadius,cell.unloadRadius])if(radius!==undefined&&(!Number.isFinite(radius)||radius<0))throw new Error(`Streaming cell ${cell.id} radius is invalid.`);
      if(cell.unloadRadius!==undefined&&cell.loadRadius!==undefined&&cell.unloadRadius<cell.loadRadius)throw new Error(`Streaming cell ${cell.id} unloadRadius must be >= loadRadius.`);
      for(const nodeId of cell.nodeIds)if(!nodeIds.has(nodeId))throw new Error(`Streaming cell ${cell.id} missing node ${nodeId}.`);
    }
    for(const nodeId of scene.streaming.persistentNodeIds??[])if(!nodeIds.has(nodeId))throw new Error(`Streaming persistent node ${nodeId} is missing.`);
  }
  if(scene.environment?.textureId&&!textureIds.has(scene.environment.textureId))throw new Error(`Environment missing texture ${scene.environment.textureId}.`);
  for(const probe of scene.environment?.probes??[])if(!validVec3(probe.position)||!Number.isFinite(probe.radius)||probe.radius<=0)throw new Error(`Environment probe ${probe.id??'unnamed'} bounds are invalid.`);
  for(const skin of scene.skins??[])for(const joint of skin.joints)if(!nodeIds.has(joint))throw new Error(`Skin ${skin.id} missing joint ${joint}.`);
  for(const material of scene.materials){
    const bindings=[material.baseColorTextureId,material.metallicRoughnessTextureId,material.normalTextureId,material.occlusionTextureId,material.emissiveTextureId,material.lightmapTextureId,material.reactiveMaskTextureId].filter((value):value is string=>Boolean(value));
    for(const textureId of bindings)if(!textureIds.has(textureId))throw new Error(`Material ${material.id} missing texture ${textureId}.`);
  }
  for(const node of scene.nodes){if(node.parentId&&!nodeIds.has(node.parentId))throw new Error(`Node ${node.id} missing parent ${node.parentId}.`);if(node.meshId&&!scene.meshes.some(mesh=>mesh.id===node.meshId))throw new Error(`Node ${node.id} missing mesh ${node.meshId}.`);if(node.materialId&&!scene.materials.some(material=>material.id===node.materialId))throw new Error(`Node ${node.id} missing material ${node.materialId}.`);if(node.skinId&&!skinIds.has(node.skinId))throw new Error(`Node ${node.id} missing skin ${node.skinId}.`)}
  const animationIds=new Set<string>();
  for(const clip of scene.animations??[]){if(animationIds.has(clip.id))throw new Error(`Duplicate animation ${clip.id}.`);animationIds.add(clip.id);if(!Number.isFinite(clip.duration)||clip.duration<0)throw new Error(`Animation ${clip.id} duration must be non-negative.`);for(const channel of clip.channels){if(!nodeIds.has(channel.nodeId))throw new Error(`Animation ${clip.id} missing node ${channel.nodeId}.`);const dimension=channel.path==='rotationQuaternion'?4:3;if(channel.times.length!==channel.values.length||!channel.times.length)throw new Error(`Animation ${clip.id} channel length mismatch.`);if(channel.interpolation==='CUBICSPLINE'&&(channel.inTangents?.length!==channel.values.length||channel.outTangents?.length!==channel.values.length))throw new Error(`Animation ${clip.id} cubic channel tangent length mismatch.`);for(let index=0;index<channel.times.length;index++){if(!Number.isFinite(channel.times[index]!)||(index>0&&channel.times[index]!<channel.times[index-1]!))throw new Error(`Animation ${clip.id} channel times must be finite and ordered.`);const value=channel.values[index]!;if(value.length!==dimension||value.some(component=>!Number.isFinite(component)))throw new Error(`Animation ${clip.id} channel value dimension mismatch.`);for(const tangent of [channel.inTangents?.[index],channel.outTangents?.[index]])if(tangent&&(tangent.length!==dimension||tangent.some(component=>!Number.isFinite(component))))throw new Error(`Animation ${clip.id} channel tangent dimension mismatch.`)}}}
}

const compositionClone=<T>(value:T):T=>structuredClone(value);
function compositionFragmentId(value:unknown):string{const id=String(value??'').trim();if(!id||id.length>160||/[\u0000-\u001f]/.test(id))throw new Error('Spatial scene composition fragment id is invalid.');return id}
function compositionRemap(prefix:string,kind:string,value:string):string{return`${prefix}:${kind}:${value}`}
function compositionMapped(map:Map<string,string>,value:string,kind:string):string{const mapped=map.get(value);if(!mapped)throw new Error(`Spatial scene composition ${kind} ${value} is missing.`);return mapped}

/**
 * Compose independently imported VSR scenes into one candidate scene. Each
 * fragment is placed beneath a synthetic anchor node, so component transforms
 * preserve the source node hierarchy instead of overwriting root transforms.
 * Resource IDs, skins, animations, streaming cells, and HLOD references are
 * remapped into an isolated namespace; no RNCS state is written.
 */
export function composeSpatialSceneFragments(fragments:VSRSpatialSceneCompositionFragment[],options:VSRSpatialSceneCompositionOptions):VSRSpatialSceneCompositionResult{
  if(!Array.isArray(fragments)||fragments.length<1||fragments.length>1024)throw new Error('Spatial scene composition requires 1-1024 fragments.');
  if(!options||!String(options.sceneId??'').trim())throw new Error('Spatial scene composition sceneId is required.');
  const ordered=fragments.map(fragment=>({id:compositionFragmentId(fragment.id),scene:fragment.scene,transform:compositionClone(fragment.transform??{}),tags:[...(fragment.tags??[])]})).sort((a,b)=>a.id.localeCompare(b.id));
  if(new Set(ordered.map(fragment=>fragment.id)).size!==ordered.length)throw new Error('Spatial scene composition fragment IDs must be unique.');
  for(const fragment of ordered)validateScene(fragment.scene);
  const sourceSceneRoots=ordered.map(fragment=>cryptographicHash(fragment.scene));
  const first=ordered[0]!;
  const meshes:VSRSpatialMesh[]=[],materials:VSRSpatialMaterial[]=[],textures:VSRSpatialTexture[]=[],animations:VSRSpatialAnimationClip[]=[],skins:VSRSpatialSkin[]=[],nodes:VSRSpatialNode[]=[],hlodClusters:VSRSpatialHLODCluster[]=[],streamingCells:VSRSpatialStreamingCell[]=[],streamingPersistentNodeIds:string[]=[];
  const preserveStreaming=options.preserveStreaming!==false&&ordered.some(fragment=>Boolean(fragment.scene.streaming));
  for(const fragment of ordered){
    const prefix=`fragment:${fragment.id}`;
    const meshIds=new Map(fragment.scene.meshes.map(mesh=>[mesh.id,compositionRemap(prefix,'mesh',mesh.id)]));
    const materialIds=new Map(fragment.scene.materials.map(material=>[material.id,compositionRemap(prefix,'material',material.id)]));
    const textureIds=new Map((fragment.scene.textures??[]).map(texture=>[texture.id,compositionRemap(prefix,'texture',texture.id)]));
    const skinIds=new Map((fragment.scene.skins??[]).map(skin=>[skin.id,compositionRemap(prefix,'skin',skin.id)]));
    const nodeIds=new Map(fragment.scene.nodes.map(node=>[node.id,compositionRemap(prefix,'node',node.id)]));
    const animationIds=new Map((fragment.scene.animations??[]).map(animation=>[animation.id,compositionRemap(prefix,'animation',animation.id)]));
    for(const mesh of fragment.scene.meshes)meshes.push({...compositionClone(mesh),id:compositionMapped(meshIds,mesh.id,'mesh')});
    for(const texture of fragment.scene.textures??[])textures.push({...compositionClone(texture),id:compositionMapped(textureIds,texture.id,'texture')});
    for(const material of fragment.scene.materials){const next=compositionClone(material);next.id=compositionMapped(materialIds,material.id,'material');for(const key of ['baseColorTextureId','metallicRoughnessTextureId','normalTextureId','occlusionTextureId','emissiveTextureId','lightmapTextureId','reactiveMaskTextureId'] as const){const value=next[key];if(value)next[key]=compositionMapped(textureIds,value,'texture')}materials.push(next)}
    for(const skin of fragment.scene.skins??[])skins.push({...compositionClone(skin),id:compositionMapped(skinIds,skin.id,'skin'),joints:skin.joints.map(joint=>compositionMapped(nodeIds,joint,'node'))});
    for(const animation of fragment.scene.animations??[])animations.push({...compositionClone(animation),id:compositionMapped(animationIds,animation.id,'animation'),channels:animation.channels.map(channel=>({...compositionClone(channel),nodeId:compositionMapped(nodeIds,channel.nodeId,'node')}))});
    const anchorId=`${prefix}:anchor`;
    nodes.push({id:anchorId,transform:compositionClone(fragment.transform),tags:[...new Set(['vsr-composition-anchor',`fragment:${fragment.id}`,...fragment.tags])]});
    for(const node of fragment.scene.nodes){const next=compositionClone(node);next.id=compositionMapped(nodeIds,node.id,'node');next.parentId=node.parentId?compositionMapped(nodeIds,node.parentId,'node'):anchorId;if(next.meshId)next.meshId=compositionMapped(meshIds,next.meshId,'mesh');if(next.materialId)next.materialId=compositionMapped(materialIds,next.materialId,'material');if(next.skinId)next.skinId=compositionMapped(skinIds,next.skinId,'skin');if(next.lods)next.lods=next.lods.map(lod=>({...lod,meshId:compositionMapped(meshIds,lod.meshId,'mesh')}));next.tags=[...new Set([...(next.tags??[]),`fragment:${fragment.id}`,...fragment.tags])];nodes.push(next)}
    for(const cluster of fragment.scene.hlod?.clusters??[])hlodClusters.push({id:`${prefix}:hlod:${cluster.id}`,sourceNodeIds:cluster.sourceNodeIds.map(nodeId=>compositionMapped(nodeIds,nodeId,'node')),levels:cluster.levels.map(level=>({maxDistance:level.maxDistance,proxyNodeIds:level.proxyNodeIds.map(nodeId=>compositionMapped(nodeIds,nodeId,'node'))}))});
    if(preserveStreaming&&fragment.scene.streaming){for(const cell of fragment.scene.streaming.cells)streamingCells.push({...compositionClone(cell),id:`${prefix}:cell:${cell.id}`,nodeIds:cell.nodeIds.map(nodeId=>compositionMapped(nodeIds,nodeId,'node'))});for(const nodeId of fragment.scene.streaming.persistentNodeIds??[])streamingPersistentNodeIds.push(compositionMapped(nodeIds,nodeId,'node'))}
  }
  const firstTextureIds=new Map((first.scene.textures??[]).map(texture=>[texture.id,compositionRemap(`fragment:${first.id}`,'texture',texture.id)]));
  const environment=options.environment?compositionClone(options.environment):compositionClone(first.scene.environment??{});
  if(environment.textureId)environment.textureId=compositionMapped(firstTextureIds,environment.textureId,'environment texture');
  const firstCamera=first.scene.cameras.find(camera=>camera.id===first.scene.activeCameraId);
  const camera=options.camera?compositionClone(options.camera):{...compositionClone(firstCamera!),id:`camera:composition:${first.id}`};
  const worldId=String(options.worldId??first.scene.reality?.worldId??`world:${options.sceneId}`).trim();
  const realityRoot=String(options.realityRoot??first.scene.reality?.realityRoot??cryptographicHash({worldId,sourceSceneRoots}));
  const scene:VSRSpatialScene3D={format:VSR_SPATIAL_SCENE_FORMAT,sceneId:String(options.sceneId).trim(),...(options.title?{title:options.title}:{}),background:first.scene.background,environment,activeCameraId:camera.id,meshes,materials,textures,animations,skins,nodes,cameras:[camera],lights:options.lights?compositionClone(options.lights):compositionClone(first.scene.lights),...(hlodClusters.length?{hlod:{clusters:hlodClusters}}:{}),...(preserveStreaming?{streaming:{worldId,cells:streamingCells,persistentNodeIds:[...new Set(streamingPersistentNodeIds)]}}:{}),reality:{worldId,realityRoot}};
  validateScene(scene);
  const sceneRoot=cryptographicHash(scene),receiptBase={format:VSR_SPATIAL_SCENE_COMPOSITION_FORMAT,version:'0.1.0' as const,sceneId:scene.sceneId,worldId,fragmentIds:ordered.map(fragment=>fragment.id),fragmentCount:ordered.length,sourceSceneRoots,sceneRoot,candidateOnly:true as const,authoritative:false as const};
  return{scene,receipt:{...receiptBase,receiptRoot:cryptographicHash(receiptBase)}};
}

export function verifySpatialSceneCompositionReceipt(receipt:VSRSpatialSceneCompositionReceipt,options:{scene?:VSRSpatialScene3D;fragments?:VSRSpatialSceneCompositionFragment[]}={}):boolean{
  try{if(!receipt||receipt.format!==VSR_SPATIAL_SCENE_COMPOSITION_FORMAT||receipt.version!=='0.1.0'||!receipt.sceneId||!receipt.worldId||receipt.candidateOnly!==true||receipt.authoritative!==false||!Number.isSafeInteger(receipt.fragmentCount)||receipt.fragmentCount<1||receipt.fragmentCount>1024||!Array.isArray(receipt.fragmentIds)||receipt.fragmentIds.length!==receipt.fragmentCount||receipt.fragmentIds.some(id=>typeof id!=='string'||!id.trim())||new Set(receipt.fragmentIds).size!==receipt.fragmentIds.length||!Array.isArray(receipt.sourceSceneRoots)||receipt.sourceSceneRoots.length!==receipt.fragmentCount||receipt.sourceSceneRoots.some(root=>!/^[a-f0-9]{64}$/i.test(root))||!/^[a-f0-9]{64}$/i.test(receipt.sceneRoot))return false;const{receiptRoot,...base}=receipt;if(!/^[a-f0-9]{64}$/i.test(receiptRoot)||cryptographicHash(base)!==receiptRoot)return false;if(options.scene){validateScene(options.scene);if(options.scene.sceneId!==receipt.sceneId||cryptographicHash(options.scene)!==receipt.sceneRoot)return false}if(options.fragments){const ordered=options.fragments.map(fragment=>({id:compositionFragmentId(fragment.id),scene:fragment.scene})).sort((a,b)=>a.id.localeCompare(b.id));for(const fragment of ordered)validateScene(fragment.scene);if(JSON.stringify(ordered.map(fragment=>fragment.id))!==JSON.stringify(receipt.fragmentIds)||JSON.stringify(ordered.map(fragment=>cryptographicHash(fragment.scene)))!==JSON.stringify(receipt.sourceSceneRoots))return false}return true}catch{return false}
}

export function resolveSpatialStreaming(scene:VSRSpatialScene3D,observerPosition:Vec3,options:VSRSpatialStreamingOptions={}):VSRSpatialStreamingResolution|undefined{
  const config=scene.streaming;if(!config)return undefined;
  const defaultLoadRadius=Math.max(0,options.loadRadius??64),defaultUnloadRadius=Math.max(defaultLoadRadius,options.unloadRadius??defaultLoadRadius*1.25),cells=[...config.cells].sort((a,b)=>(b.priority??0)-(a.priority??0)||a.id.localeCompare(b.id)),cellIds=new Set(cells.map(cell=>cell.id));
  const previousActiveCellIds=[...(options.previousActiveCellIds??[])].filter((id,index,array)=>cellIds.has(id)&&array.indexOf(id)===index).sort(),forcedCellIds=[...(options.forcedCellIds??[])].filter((id,index,array)=>cellIds.has(id)&&array.indexOf(id)===index).sort(),previous=new Set(previousActiveCellIds),forced=new Set(forcedCellIds),activeCellIds:string[]=[];
  for(const cell of cells){
    const loadRadius=Math.max(0,cell.loadRadius??defaultLoadRadius),unloadRadius=Math.max(loadRadius,cell.unloadRadius??defaultUnloadRadius),threshold=previous.has(cell.id)?unloadRadius:loadRadius;
    if(forced.has(cell.id)||distance3(observerPosition,cell.center)<=cell.radius+threshold)activeCellIds.push(cell.id);
  }
  const active=new Set(activeCellIds),enteredCellIds=activeCellIds.filter(id=>!previous.has(id)).sort(),exitedCellIds=previousActiveCellIds.filter(id=>!active.has(id)).sort(),persistentNodeIds=[...(config.persistentNodeIds??[])].filter((id,index,array)=>array.indexOf(id)===index).sort(),streamedNodeSet=new Set(persistentNodeIds);
  for(const cell of cells)if(active.has(cell.id))for(const nodeId of cell.nodeIds)streamedNodeSet.add(nodeId);
  const nodeIds=scene.nodes.filter(node=>streamedNodeSet.has(node.id)).map(node=>node.id),catalogRoot=cryptographicHash({worldId:config.worldId,cells:config.cells,persistentNodeIds:config.persistentNodeIds??[]}),base={format:VSR_SPATIAL_STREAMING_FORMAT,worldId:config.worldId,observerPosition:[...observerPosition] as Vec3,loadRadius:defaultLoadRadius,unloadRadius:defaultUnloadRadius,previousActiveCellIds,forcedCellIds,activeCellIds:[...activeCellIds].sort(),enteredCellIds,exitedCellIds,persistentNodeIds,nodeIds,catalogRoot};
  return{...base,root:cryptographicHash(base)};
}

function lerpVec3(a:Vec3,b:Vec3,t:number):Vec3{return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function hermiteVec3(a:Vec3,b:Vec3,outTangent:Vec3,inTangent:Vec3,t:number,span:number):Vec3{const t2=t*t,t3=t2*t,h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;return[h00*a[0]+h10*span*outTangent[0]+h01*b[0]+h11*span*inTangent[0],h00*a[1]+h10*span*outTangent[1]+h01*b[1]+h11*span*inTangent[1],h00*a[2]+h10*span*outTangent[2]+h01*b[2]+h11*span*inTangent[2]]}
function hermiteVec4(a:Vec4,b:Vec4,outTangent:Vec4,inTangent:Vec4,t:number,span:number):Vec4{const t2=t*t,t3=t2*t,h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;return[h00*a[0]+h10*span*outTangent[0]+h01*b[0]+h11*span*inTangent[0],h00*a[1]+h10*span*outTangent[1]+h01*b[1]+h11*span*inTangent[1],h00*a[2]+h10*span*outTangent[2]+h01*b[2]+h11*span*inTangent[2],h00*a[3]+h10*span*outTangent[3]+h01*b[3]+h11*span*inTangent[3]]}
function sampleAnimationValue(channel:VSRSpatialAnimationChannel,index:number,nextIndex:number,alpha:number,span:number):VSRSpatialAnimationValue{const a=channel.values[index]!,b=channel.values[nextIndex]!;if(channel.interpolation==='STEP')return channel.path==='rotationQuaternion'?normalizeQuaternion(a as Vec4):a;if(channel.path==='rotationQuaternion'){if(channel.interpolation==='CUBICSPLINE'&&channel.outTangents?.[index]&&channel.inTangents?.[nextIndex])return normalizeQuaternion(hermiteVec4(a as Vec4,b as Vec4,channel.outTangents[index] as Vec4,channel.inTangents[nextIndex] as Vec4,alpha,span));return quaternionSlerp(a as Vec4,b as Vec4,alpha)}if(channel.interpolation==='CUBICSPLINE'&&channel.outTangents?.[index]&&channel.inTangents?.[nextIndex])return hermiteVec3(a as Vec3,b as Vec3,channel.outTangents[index] as Vec3,channel.inTangents[nextIndex] as Vec3,alpha,span);return lerpVec3(a as Vec3,b as Vec3,alpha)}
export function sampleSpatialAnimation(scene:VSRSpatialScene3D,clipId:string,timeSeconds:number,loop=true):Map<string,VSRSpatialTransform>{const clip=(scene.animations??[]).find(entry=>entry.id===clipId);if(!clip)throw new Error(`Missing animation ${clipId}.`);const t=clip.duration>0?(loop?((timeSeconds%clip.duration)+clip.duration)%clip.duration:clamp(timeSeconds,0,clip.duration)):0,out=new Map<string,VSRSpatialTransform>();for(const channel of clip.channels){let index=0;while(index<channel.times.length-2&&t>=channel.times[index+1]!)index++;const nextIndex=Math.min(index+1,channel.times.length-1),aTime=channel.times[index]!,bTime=channel.times[nextIndex]!,span=Math.max(EPS,bTime-aTime),alpha=channel.interpolation==='STEP'?0:clamp((t-aTime)/span,0,1),value=sampleAnimationValue(channel,index,nextIndex,alpha,span),current=out.get(channel.nodeId)??{};if(channel.path==='translation')current.translation=value as Vec3;else if(channel.path==='scale')current.scale=value as Vec3;else if(channel.path==='rotationQuaternion')current.rotationQuaternion=value as Vec4;else current.rotationEulerDeg=value as Vec3;out.set(channel.nodeId,current)}return out}

type WeightedVec3={sum:Vec3;weight:number};
type WeightedQuaternion={entries:Array<{value:Vec4;weight:number}>};
interface AnimationBlendAccumulator {translation?:WeightedVec3;rotationEulerDeg?:WeightedVec3;rotationQuaternion?:WeightedQuaternion;scale?:WeightedVec3}
const zero3:Vec3=[0,0,0],one3:Vec3=[1,1,1],identityQuaternion:Vec4=[0,0,0,1];
function weightedVec3(accumulator:Map<string,AnimationBlendAccumulator>,nodeId:string,path:'translation'|'rotationEulerDeg'|'scale',value:Vec3,weight:number):void{const current=accumulator.get(nodeId)??{};const target=current[path]??{sum:[0,0,0] as Vec3,weight:0};target.sum=[target.sum[0]+value[0]*weight,target.sum[1]+value[1]*weight,target.sum[2]+value[2]*weight];target.weight+=weight;current[path]=target;accumulator.set(nodeId,current)}
function weightedQuaternion(accumulator:Map<string,AnimationBlendAccumulator>,nodeId:string,value:Vec4,weight:number):void{const current=accumulator.get(nodeId)??{},target=current.rotationQuaternion??{entries:[]};target.entries.push({value:normalizeQuaternion(value),weight});current.rotationQuaternion=target;accumulator.set(nodeId,current)}
function blendVec3(base:Vec3|undefined,target:WeightedVec3|undefined,defaultValue:Vec3):Vec3|undefined{if(!target||target.weight<=EPS)return undefined;const baseWeight=Math.max(0,1-target.weight),total=baseWeight+target.weight,source=base??defaultValue;return[(source[0]*baseWeight+target.sum[0])/total,(source[1]*baseWeight+target.sum[1])/total,(source[2]*baseWeight+target.sum[2])/total]}
function blendQuaternion(base:Vec4|undefined,target:WeightedQuaternion|undefined):Vec4|undefined{if(!target||!target.entries.length)return undefined;const weight=target.entries.reduce((sum,entry)=>sum+entry.weight,0),entries=[{value:normalizeQuaternion(base??identityQuaternion),weight:Math.max(0,1-weight)},...target.entries].filter(entry=>entry.weight>EPS);if(!entries.length)return undefined;let result=entries[0]!.value,total=entries[0]!.weight;for(const entry of entries.slice(1)){const alpha=entry.weight/(total+entry.weight);result=quaternionSlerp(result,entry.value,alpha);total+=entry.weight}return normalizeQuaternion(result)}
function quaternionMultiply(a:Vec4,b:Vec4):Vec4{return normalizeQuaternion([a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]])}
function quaternionInverse(value:Vec4):Vec4{const normalized=normalizeQuaternion(value);return[-normalized[0],-normalized[1],-normalized[2],normalized[3]]}
function masked(layer:VSRSpatialAnimationLayer,nodeId:string):boolean{return!layer.nodeIds||layer.nodeIds.includes(nodeId)}
function applyAdditiveTransform(result:VSRSpatialTransform,sample:VSRSpatialTransform,reference:VSRSpatialTransform,weight:number):void{if(sample.translation){const base=result.translation??zero3,rest=reference.translation??zero3;result.translation=[base[0]+(sample.translation[0]-rest[0])*weight,base[1]+(sample.translation[1]-rest[1])*weight,base[2]+(sample.translation[2]-rest[2])*weight]}if(sample.scale){const base=result.scale??one3,rest=reference.scale??one3;result.scale=base.map((value,index)=>value*((sample.scale as Vec3)[index]!/(Math.abs(rest[index]!)<EPS?1:rest[index]!))**weight) as Vec3}if(sample.rotationEulerDeg){const base=result.rotationEulerDeg??[0,0,0],rest=reference.rotationEulerDeg??[0,0,0];result.rotationEulerDeg=[base[0]+(sample.rotationEulerDeg[0]-rest[0])*weight,base[1]+(sample.rotationEulerDeg[1]-rest[1])*weight,base[2]+(sample.rotationEulerDeg[2]-rest[2])*weight];delete result.rotationQuaternion}if(sample.rotationQuaternion){const base=result.rotationQuaternion??identityQuaternion,rest=reference.rotationQuaternion??identityQuaternion,delta=quaternionMultiply(quaternionInverse(rest),sample.rotationQuaternion);result.rotationQuaternion=quaternionMultiply(base,quaternionSlerp(identityQuaternion,delta,weight));delete result.rotationEulerDeg}}
export function sampleSpatialAnimationLayers(scene:VSRSpatialScene3D,layers:VSRSpatialAnimationLayer[]):Map<string,VSRSpatialTransform>{const overrides=new Map<string,AnimationBlendAccumulator>(),additives=new Map<string,Array<{sample:VSRSpatialTransform;reference:VSRSpatialTransform;weight:number}>>();for(const layer of layers){const weight=clamp(layer.weight??1,0,1);if(weight<=EPS)continue;const sample=sampleSpatialAnimation(scene,layer.clipId,layer.timeSeconds,layer.loop??true),reference=layer.mode==='additive'?sampleSpatialAnimation(scene,layer.clipId,0,false):undefined;for(const [nodeId,transform] of sample){if(!masked(layer,nodeId))continue;if(layer.mode==='additive'){const list=additives.get(nodeId)??[];list.push({sample:transform,reference:reference?.get(nodeId)??{},weight});additives.set(nodeId,list);continue}if(transform.translation)weightedVec3(overrides,nodeId,'translation',transform.translation,weight);if(transform.rotationEulerDeg)weightedVec3(overrides,nodeId,'rotationEulerDeg',transform.rotationEulerDeg,weight);if(transform.rotationQuaternion)weightedQuaternion(overrides,nodeId,transform.rotationQuaternion,weight);if(transform.scale)weightedVec3(overrides,nodeId,'scale',transform.scale,weight)}}const nodeById=new Map(scene.nodes.map(node=>[node.id,node])),nodeIds=new Set([...overrides.keys(),...additives.keys()]),result=new Map<string,VSRSpatialTransform>();for(const nodeId of nodeIds){const base=nodeById.get(nodeId)?.transform??{},accumulator=overrides.get(nodeId),transform:VSRSpatialTransform={...base};const translation=blendVec3(base.translation,accumulator?.translation,zero3),rotationEulerDeg=blendVec3(base.rotationEulerDeg,accumulator?.rotationEulerDeg,zero3),scale=blendVec3(base.scale,accumulator?.scale,one3),rotationQuaternion=blendQuaternion(base.rotationQuaternion,accumulator?.rotationQuaternion);if(translation)transform.translation=translation;if(scale)transform.scale=scale;if(rotationQuaternion){transform.rotationQuaternion=rotationQuaternion;delete transform.rotationEulerDeg}else if(rotationEulerDeg){transform.rotationEulerDeg=rotationEulerDeg;delete transform.rotationQuaternion}for(const additive of additives.get(nodeId)??[])applyAdditiveTransform(transform,additive.sample,additive.reference,additive.weight);result.set(nodeId,transform)}return result}
export function sampleSpatialAnimationGraph(scene:VSRSpatialScene3D,input:VSRSpatialAnimationGraphInput):Map<string,VSRSpatialTransform>{const states=new Map(input.graph.states.map(state=>[state.id,state])),transition=input.transition;if(transition){const from=states.get(transition.fromStateId),to=states.get(transition.toStateId);if(!from||!to)throw new Error('Animation graph transition references an unknown state.');const progress=clamp(transition.progress,0,1),time=input.timeSeconds;return sampleSpatialAnimationLayers(scene,[{clipId:from.clipId,timeSeconds:time*(from.speed??1),loop:from.loop??true,weight:1-progress,nodeIds:from.nodeIds},{clipId:to.clipId,timeSeconds:time*(to.speed??1),loop:to.loop??true,weight:progress,nodeIds:to.nodeIds}])}const state=states.get(input.stateId??input.graph.initialState);if(!state)throw new Error(`Animation graph state ${input.stateId??input.graph.initialState} is missing.`);return sampleSpatialAnimationLayers(scene,[{clipId:state.clipId,timeSeconds:input.timeSeconds*(state.speed??1),loop:state.loop??true,nodeIds:state.nodeIds}])}

function cloneSpatialTransform(transform:VSRSpatialTransform={}):VSRSpatialTransform{
  return{
    ...transform,
    ...(transform.matrix?{matrix:[...transform.matrix] as Mat4}:{}),
    ...(transform.translation?{translation:[...transform.translation] as Vec3}:{}),
    ...(transform.rotationEulerDeg?{rotationEulerDeg:[...transform.rotationEulerDeg] as Vec3}:{}),
    ...(transform.rotationQuaternion?{rotationQuaternion:[...transform.rotationQuaternion] as Vec4}:{}),
    ...(transform.scale?{scale:[...transform.scale] as Vec3}:{}),
  }
}
function quaternionFromRotationMatrix(matrix:Mat4):Vec4{
  const x=normalize3([matrix[0],matrix[4],matrix[8]]),y=normalize3([matrix[1],matrix[5],matrix[9]]),z=normalize3([matrix[2],matrix[6],matrix[10]]),m00=x[0],m01=y[0],m02=z[0],m10=x[1],m11=y[1],m12=z[1],m20=x[2],m21=y[2],m22=z[2],trace=m00+m11+m22;
  if(trace>0){const scale=Math.sqrt(trace+1)*2;return normalizeQuaternion([(m21-m12)/scale,(m02-m20)/scale,(m10-m01)/scale,.25*scale])}
  if(m00>m11&&m00>m22){const scale=Math.sqrt(1+m00-m11-m22)*2;return normalizeQuaternion([.25*scale,(m01+m10)/scale,(m02+m20)/scale,(m21-m12)/scale])}
  if(m11>m22){const scale=Math.sqrt(1+m11-m00-m22)*2;return normalizeQuaternion([(m01+m10)/scale,.25*scale,(m12+m21)/scale,(m02-m20)/scale])}
  const scale=Math.sqrt(1+m22-m00-m11)*2;return normalizeQuaternion([(m02+m20)/scale,(m12+m21)/scale,.25*scale,(m10-m01)/scale])
}
function quaternionFromBasis(right:Vec3,up:Vec3,back:Vec3):Vec4{return quaternionFromRotationMatrix([right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,0,0,0,1])}
function quaternionFromAxisAngle(axis:Vec3,angle:number):Vec4{const half=angle/2,s=Math.sin(half),unit=normalize3(axis);return normalizeQuaternion([unit[0]*s,unit[1]*s,unit[2]*s,Math.cos(half)])}
function quaternionFromTo(fromValue:Vec3,toValue:Vec3):Vec4{
  const from=normalize3(fromValue),to=normalize3(toValue),cosine=clamp(dot3(from,to),-1,1);
  if(length3(from)<EPS||length3(to)<EPS||cosine>1-EPS)return identityQuaternion;
  if(cosine<-1+EPS){const axis=normalize3(cross3(from,Math.abs(from[0])<.9?[1,0,0]:[0,1,0]));return quaternionFromAxisAngle(axis,Math.PI)}
  const axis=cross3(from,to),scale=Math.sqrt((1+cosine)*2),inverseScale=1/scale;return normalizeQuaternion([axis[0]*inverseScale,axis[1]*inverseScale,axis[2]*inverseScale,scale*.5])
}
function effectiveNodeTransform(scene:VSRSpatialScene3D,overrides:Map<string,VSRSpatialTransform>,nodeId:string):VSRSpatialTransform{
  const node=scene.nodes.find(candidate=>candidate.id===nodeId);if(!node)throw new Error(`Animation constraint references missing node ${nodeId}.`);return cloneSpatialTransform({...node.transform,...(overrides.get(nodeId)??{})})
}
function setWorldRotation(scene:VSRSpatialScene3D,overrides:Map<string,VSRSpatialTransform>,nodeId:string,desiredWorldRotation:Vec4,weight:number):void{
  if(weight<=EPS)return;
  const node=scene.nodes.find(candidate=>candidate.id===nodeId);if(!node)throw new Error(`Animation constraint references missing node ${nodeId}.`);
  const matrices=worldMatrices(scene,overrides),currentWorldRotation=quaternionFromRotationMatrix(matrices.get(nodeId)!),blendedWorldRotation=quaternionSlerp(currentWorldRotation,desiredWorldRotation,clamp(weight,0,1)),parentWorldRotation=node.parentId?quaternionFromRotationMatrix(matrices.get(node.parentId)!):identityQuaternion,next=effectiveNodeTransform(scene,overrides,nodeId);
  next.rotationQuaternion=quaternionMultiply(quaternionInverse(parentWorldRotation),blendedWorldRotation);delete next.rotationEulerDeg;overrides.set(nodeId,next)
}
function applyLookAtConstraint(scene:VSRSpatialScene3D,overrides:Map<string,VSRSpatialTransform>,constraint:Extract<VSRSpatialAnimationConstraint,{type:'look-at'}>):void{
  const matrices=worldMatrices(scene,overrides),nodeWorld=matrices.get(constraint.nodeId)!,position=transformPoint3(nodeWorld,[0,0,0]),direction=normalize3(sub3(constraint.target,position));if(length3(direction)<EPS)return;
  const requestedUp=normalize3(constraint.up??[0,1,0]);let right=normalize3(cross3(direction,requestedUp));if(length3(right)<EPS)right=normalize3(cross3(direction,Math.abs(direction[1])<.9?[0,1,0]:[1,0,0]));const up=normalize3(cross3(right,direction)),desiredWorldRotation=quaternionFromBasis(right,up,scale3(direction,-1));setWorldRotation(scene,overrides,constraint.nodeId,desiredWorldRotation,constraint.weight??1)
}
function applyTwoBoneIKConstraint(scene:VSRSpatialScene3D,overrides:Map<string,VSRSpatialTransform>,constraint:Extract<VSRSpatialAnimationConstraint,{type:'two-bone-ik'}>):void{
  const nodeById=new Map(scene.nodes.map(node=>[node.id,node])),root=nodeById.get(constraint.rootNodeId),mid=nodeById.get(constraint.midNodeId),end=nodeById.get(constraint.endNodeId);if(!root||!mid||!end)throw new Error('Animation two-bone IK references a missing node.');if(mid.parentId!==root.id||end.parentId!==mid.id)throw new Error('Animation two-bone IK requires a root -> mid -> end chain.');
  const matrices=worldMatrices(scene,overrides),rootPosition=transformPoint3(matrices.get(root.id)!,[0,0,0]),midPosition=transformPoint3(matrices.get(mid.id)!,[0,0,0]),endPosition=transformPoint3(matrices.get(end.id)!,[0,0,0]),rootLength=distance3(rootPosition,midPosition),midLength=distance3(midPosition,endPosition);if(rootLength<EPS||midLength<EPS)throw new Error('Animation two-bone IK requires non-zero bone lengths.');
  const rawTargetVector=sub3(constraint.target,rootPosition),rawTargetDistance=length3(rawTargetVector),targetDirection=rawTargetDistance<EPS?normalize3(sub3(endPosition,rootPosition)):normalize3(rawTargetVector),minimumDistance=Math.abs(rootLength-midLength)+EPS,maximumDistance=Math.max(minimumDistance,rootLength+midLength-EPS),targetDistance=clamp(rawTargetDistance,minimumDistance,maximumDistance),solvedEnd=add3(rootPosition,scale3(targetDirection,targetDistance));
  const poleDirection=normalize3(sub3(constraint.pole??midPosition,rootPosition));let planeNormal=normalize3(cross3(targetDirection,poleDirection));if(length3(planeNormal)<EPS)planeNormal=normalize3(cross3(targetDirection,normalize3(sub3(midPosition,rootPosition))));if(length3(planeNormal)<EPS)planeNormal=normalize3(cross3(targetDirection,Math.abs(targetDirection[1])<.9?[0,1,0]:[1,0,0]));const bendDirection=normalize3(cross3(planeNormal,targetDirection)),cosine=clamp((rootLength*rootLength+targetDistance*targetDistance-midLength*midLength)/(2*rootLength*targetDistance),-1,1),sine=Math.sqrt(Math.max(0,1-cosine*cosine)),solvedMid=add3(rootPosition,scale3(add3(scale3(targetDirection,cosine),scale3(bendDirection,sine)),rootLength)),currentRootDirection=normalize3(sub3(midPosition,rootPosition)),desiredRootDirection=normalize3(sub3(solvedMid,rootPosition));
  const rootDelta=quaternionFromTo(currentRootDirection,desiredRootDirection),rootWorldRotation=quaternionFromRotationMatrix(matrices.get(root.id)!);setWorldRotation(scene,overrides,root.id,quaternionMultiply(rootDelta,rootWorldRotation),constraint.weight??1);
  const afterRoot=worldMatrices(scene,overrides),afterMidPosition=transformPoint3(afterRoot.get(mid.id)!,[0,0,0]),afterEndPosition=transformPoint3(afterRoot.get(end.id)!,[0,0,0]),currentEndDirection=normalize3(sub3(afterEndPosition,afterMidPosition)),desiredEndDirection=normalize3(sub3(solvedEnd,afterMidPosition));if(length3(currentEndDirection)>=EPS&&length3(desiredEndDirection)>=EPS){const midDelta=quaternionFromTo(currentEndDirection,desiredEndDirection),midWorldRotation=quaternionFromRotationMatrix(afterRoot.get(mid.id)!);setWorldRotation(scene,overrides,mid.id,quaternionMultiply(midDelta,midWorldRotation),constraint.weight??1)}
}
function validVec3(value:unknown):value is Vec3{return Array.isArray(value)&&value.length===3&&value.every(component=>typeof component==='number'&&Number.isFinite(component))}
function validAnimationConstraint(value:unknown):value is VSRSpatialAnimationConstraint{
  if(!value||typeof value!=='object'||Array.isArray(value))return false;const constraint=value as Record<string,unknown>,weight=constraint.weight; if(weight!==undefined&&(typeof weight!=='number'||!Number.isFinite(weight)||weight<0||weight>1)||!validVec3(constraint.target))return false;
  if(constraint.type==='look-at')return typeof constraint.nodeId==='string'&&constraint.nodeId.length>0&&(constraint.up===undefined||constraint.up===null||validVec3(constraint.up));
  return constraint.type==='two-bone-ik'&&typeof constraint.rootNodeId==='string'&&constraint.rootNodeId.length>0&&typeof constraint.midNodeId==='string'&&constraint.midNodeId.length>0&&typeof constraint.endNodeId==='string'&&constraint.endNodeId.length>0&&(constraint.pole===undefined||constraint.pole===null||validVec3(constraint.pole))
}
function validateAnimationConstraints(scene:VSRSpatialScene3D,constraints:VSRSpatialAnimationConstraint[]):void{
  if(!Array.isArray(constraints))throw new TypeError('animationConstraints must be an array.');const nodeIds=new Set(scene.nodes.map(node=>node.id));for(const constraint of constraints){if(!validAnimationConstraint(constraint))throw new TypeError('animation constraint is invalid.');const ids=constraint.type==='look-at'?[constraint.nodeId]:[constraint.rootNodeId,constraint.midNodeId,constraint.endNodeId];for(const id of ids)if(!nodeIds.has(id))throw new Error(`Animation constraint references missing node ${id}.`);if(constraint.type==='two-bone-ik'){const root=scene.nodes.find(node=>node.id===constraint.rootNodeId)!,mid=scene.nodes.find(node=>node.id===constraint.midNodeId)!,end=scene.nodes.find(node=>node.id===constraint.endNodeId)!;if(mid.parentId!==root.id||end.parentId!==mid.id)throw new Error('Animation two-bone IK requires a root -> mid -> end chain.')}}
}
export function applySpatialAnimationConstraints(scene:VSRSpatialScene3D,baseOverrides:Map<string,VSRSpatialTransform>,constraints:VSRSpatialAnimationConstraint[]=[]):Map<string,VSRSpatialTransform>{
  validateAnimationConstraints(scene,constraints);const overrides=new Map<string,VSRSpatialTransform>([...baseOverrides.entries()].map(([nodeId,transform])=>[nodeId,cloneSpatialTransform(transform)]));for(const constraint of constraints){if(constraint.type==='look-at')applyLookAtConstraint(scene,overrides,constraint);else applyTwoBoneIKConstraint(scene,overrides,constraint)}return overrides
}

export interface VSRSpatialVisualIntentVerification {ok:boolean;diagnostics:string[];expectedRoot?:string;actualRoot?:string}
export function verifySpatialVisualIntent(value:unknown):VSRSpatialVisualIntentVerification{
  const diagnostics:string[]=[];
  if(!value||typeof value!=='object'||Array.isArray(value))return{ok:false,diagnostics:['visual intent must be an object']};
  const intent=value as Partial<VSRSpatialVisualIntent> & {root?:unknown};
  if(intent.format!==VSR_SPATIAL_VISUAL_INTENT_FORMAT)diagnostics.push('visual intent format mismatch');
  if(intent.version!==VSR_SPATIAL_VISUAL_INTENT_VERSION)diagnostics.push('visual intent version mismatch');
  if(typeof intent.sourceAssetId!=='string'||intent.sourceAssetId.trim()==='')diagnostics.push('visual intent sourceAssetId is required');
  if(typeof intent.root!=='string'||intent.root.length===0)diagnostics.push('visual intent root is required');
  const hasAnimation=Boolean(intent.animation),hasLayers=Array.isArray(intent.animationLayers)&&intent.animationLayers.length>0,hasGraph=Boolean(intent.animationGraph),hasConstraints=Array.isArray(intent.animationConstraints)&&intent.animationConstraints.length>0;
  if(!hasAnimation&&!hasLayers&&!hasGraph&&!hasConstraints)diagnostics.push('visual intent has no animation or constraint selection');
  if(intent.animation&&!validAnimation(intent.animation))diagnostics.push('visual intent animation is invalid');
  if(intent.animationLayers&&!validLayers(intent.animationLayers))diagnostics.push('visual intent animationLayers are invalid');
  if(intent.animationGraph&&!validGraph(intent.animationGraph))diagnostics.push('visual intent animationGraph is invalid');
  if(intent.animationConstraints&&!intent.animationConstraints.every(validAnimationConstraint))diagnostics.push('visual intent animationConstraints are invalid');
  if(intent.deformation&&!validDeformation(intent.deformation))diagnostics.push('visual intent deformation is invalid');
  let expectedRoot:string|undefined;
  if(diagnostics.length===0){const {root:actualRoot,...payload}=intent;expectedRoot=cryptographicHash(payload);if(actualRoot!==expectedRoot)diagnostics.push('visual intent root mismatch')}
  return{ok:diagnostics.length===0,diagnostics,expectedRoot,actualRoot:typeof intent.root==='string'?intent.root:undefined}
}

export function compileSpatialFrameFromVisualIntent(scene:VSRSpatialScene3D,intent:VSRSpatialVisualIntent,options:VSRSpatialCompileOptions={}):VSRSpatialFramePlan{
  const verification=verifySpatialVisualIntent(intent);if(!verification.ok)throw new Error(verification.diagnostics.join('; '));
  if(intent.sceneId&&intent.sceneId!==scene.sceneId)throw new Error(`visual intent scene ${intent.sceneId} does not match ${scene.sceneId}`);
  const deformation=intent.deformation;
  if(deformation&&!scene.nodes.some(node=>node.id===deformation.nodeId))throw new Error(`visual intent deformation node ${deformation.nodeId} is missing`);
  if(deformation?.skinId&&!scene.skins?.some(skin=>skin.id===deformation.skinId))throw new Error(`visual intent skin ${deformation.skinId} is missing`);
  const sceneWithDeformation=deformation?{...scene,nodes:scene.nodes.map(node=>node.id===deformation.nodeId?{...node,...(deformation.skinId?{skinId:deformation.skinId}:{}),...(deformation.morphWeights?{morphWeights:[...deformation.morphWeights]}:{})}:node)}:scene;
  const animationLayers=intent.animationLayers??(intent.animation&&intent.nodeIds?.length?[{...intent.animation,weight:1,mode:'override' as const,nodeIds:[...intent.nodeIds]}]:undefined);
  return compileSpatialFrame(sceneWithDeformation,{...options,animation:intent.animation??undefined,animationLayers,animationGraph:intent.animationGraph??undefined,animationConstraints:intent.animationConstraints??undefined,visualIntentRoot:intent.root});
}

function validAnimation(value:VSRSpatialVisualIntent['animation']):boolean{return Boolean(value&&typeof value.clipId==='string'&&value.clipId.length>0&&Number.isFinite(value.timeSeconds)&&value.timeSeconds>=0&&(value.loop===undefined||typeof value.loop==='boolean'))}
function validLayers(value:VSRSpatialAnimationLayer[]):boolean{return value.every(layer=>typeof layer.clipId==='string'&&layer.clipId.length>0&&Number.isFinite(layer.timeSeconds)&&layer.timeSeconds>=0&&(layer.weight===undefined||Number.isFinite(layer.weight)&&layer.weight>=0&&layer.weight<=1)&&(layer.loop===undefined||typeof layer.loop==='boolean')&&(layer.mode===undefined||layer.mode==='override'||layer.mode==='additive')&&(layer.nodeIds===undefined||layer.nodeIds.every(nodeId=>typeof nodeId==='string'&&nodeId.length>0)))}
function validGraph(value:VSRSpatialAnimationGraphInput):boolean{return Boolean(value&&Number.isFinite(value.timeSeconds)&&value.timeSeconds>=0&&value.graph&&typeof value.graph.initialState==='string'&&value.graph.states.length>0&&value.graph.states.every(state=>typeof state.id==='string'&&state.id.length>0&&typeof state.clipId==='string'&&state.clipId.length>0&&(state.speed===undefined||Number.isFinite(state.speed)&&state.speed>0))&&(value.transition===undefined||Number.isFinite(value.transition.progress)&&value.transition.progress>=0&&value.transition.progress<=1))}
function validDeformation(value:NonNullable<VSRSpatialVisualIntent['deformation']>):boolean{return typeof value.nodeId==='string'&&value.nodeId.length>0&&(value.skinId===undefined||value.skinId===null||typeof value.skinId==='string'&&value.skinId.length>0)&&(value.morphWeights===undefined||value.morphWeights===null||value.morphWeights.length<=4&&value.morphWeights.every(weight=>Number.isFinite(weight)&&weight>=-1&&weight<=1))&&(Boolean(value.skinId)||Boolean(value.morphWeights))}

function worldMatrices(scene:VSRSpatialScene3D,overrides=new Map<string,VSRSpatialTransform>()):Map<string,Mat4>{const byId=new Map(scene.nodes.map(node=>[node.id,node])),cache=new Map<string,Mat4>(),visiting=new Set<string>();const resolve=(id:string):Mat4=>{const cached=cache.get(id);if(cached)return cached;if(visiting.has(id))throw new Error(`Node hierarchy cycle at ${id}.`);visiting.add(id);const node=byId.get(id)!,override=overrides.get(id)??{},effective={...node.transform,...override},local=transformToMat4(effective),world=node.parentId?multiplyMat4(resolve(node.parentId),local):local;cache.set(id,world);visiting.delete(id);return world};for(const node of scene.nodes)resolve(node.id);return cache}
function resolveSpatialMorphWeights(mesh:VSRSpatialMesh,node:VSRSpatialNode):number[]{return(mesh.morphTargets??[]).slice(0,4).map((target,index)=>clamp(node.morphWeights?.[index]??target.defaultWeight??0,-1,1))}
function resolveSpatialDeformation(mesh:VSRSpatialMesh,node:VSRSpatialNode,skinById:Map<string,VSRSpatialSkin>,world:Map<string,Mat4>):{skinId?:string;jointMatrices:Mat4[];morphWeights:number[];deformationRoot:string}{const skin=node.skinId?skinById.get(node.skinId):undefined,jointMatrices=skin?skin.joints.map((joint,index)=>multiplyMat4(world.get(joint)!,skin.inverseBindMatrices?.[index]??identityMat4())):[identityMat4()],morphWeights=resolveSpatialMorphWeights(mesh,node),base={skinId:skin?.id??null,jointMatrices,morphWeights};return{skinId:skin?.id,jointMatrices,morphWeights,deformationRoot:cryptographicHash(base)}}
function resolveSpatialTemporalReactive(node:VSRSpatialNode,material:{temporalReactive?:number},deformation:{skinId?:string;morphWeights:number[]}):number{const animated=Boolean(deformation.skinId)||deformation.morphWeights.some(weight=>Math.abs(weight)>EPS);return clamp(Math.max(node.temporalReactive??0,material.temporalReactive??0,animated?1:0),0,1)}
function deformSpatialMesh(mesh:VSRSpatialMesh,packet:VSRSpatialDrawPacket):VSRSpatialMesh{const targets=mesh.morphTargets?.slice(0,4)??[],weights=packet.morphWeights,hasMorph=targets.some((target,index)=>Math.abs(weights[index]??0)>EPS),hasSkin=Boolean(packet.skinId),hasDeformation=hasMorph||hasSkin;if(!hasDeformation)return mesh;const positions=mesh.positions.slice(),normals=(mesh.normals??calculateMeshNormals({...mesh,morphTargets:undefined})).slice();for(let targetIndex=0;targetIndex<targets.length;targetIndex++){const weight=weights[targetIndex]??0;if(Math.abs(weight)<EPS)continue;const target=targets[targetIndex]!;for(let index=0;index<positions.length;index++)positions[index]!+=target.positions[index]!*weight;for(let index=0;index<(target.normals?.length??0);index++)normals[index]!+=target.normals![index]!*weight}if(hasSkin){for(let vertex=0;vertex<positions.length/3;vertex++){const position:Vec3=[positions[vertex*3]!,positions[vertex*3+1]!,positions[vertex*3+2]!],normal:Vec3=[normals[vertex*3]!,normals[vertex*3+1]!,normals[vertex*3+2]!],indices=mesh.jointIndices?.slice(vertex*4,vertex*4+4)??[0,0,0,0],jointWeights=mesh.jointWeights?.slice(vertex*4,vertex*4+4)??[1,0,0,0];let skinnedPosition:Vec3=[0,0,0],skinnedNormal:Vec3=[0,0,0];for(let influence=0;influence<4;influence++){const weight=jointWeights[influence]??0,matrix=packet.jointMatrices[indices[influence]??0]??identityMat4();if(weight<=EPS)continue;skinnedPosition=add3(skinnedPosition,scale3(transformPoint3(matrix,position),weight));skinnedNormal=add3(skinnedNormal,scale3(transformDirection3(matrix,normal),weight))}positions[vertex*3]=skinnedPosition[0];positions[vertex*3+1]=skinnedPosition[1];positions[vertex*3+2]=skinnedPosition[2];normals[vertex*3]=skinnedNormal[0];normals[vertex*3+1]=skinnedNormal[1];normals[vertex*3+2]=skinnedNormal[2]}}return{...mesh,positions,normals,morphTargets:undefined}}
function chooseLOD(node:VSRSpatialNode,distance:number,bias:number):{meshId:string|undefined;level:number}{const lods=[...(node.lods??[])].sort((a,b)=>a.maxDistance-b.maxDistance);for(let i=0;i<lods.length;i++)if(distance<=lods[i]!.maxDistance*bias)return{meshId:lods[i]!.meshId,level:i};return{meshId:node.meshId??lods.at(-1)?.meshId,level:lods.length}}
function nodeHasRenderableGeometry(node:VSRSpatialNode,meshById:Map<string,VSRSpatialMesh>):boolean{return Boolean((node.meshId&&meshById.has(node.meshId))||node.lods?.some(lod=>meshById.has(lod.meshId)))}
function resolveSpatialHLOD(scene:VSRSpatialScene3D,cameraPosition:Vec3,world:Map<string,Mat4>,meshById:Map<string,VSRSpatialMesh>,streamedNodeIds:Set<string>|undefined,bias:number):{resolution:VSRSpatialHLODResolution;suppressedNodeIds:Set<string>;proxyNodeIds:Set<string>;selectedProxyNodeIds:Set<string>}|undefined{
  const config=scene.hlod;if(!config?.clusters.length)return undefined;
  const nodesById=new Map(scene.nodes.map(node=>[node.id,node])),proxyNodeIds=new Set<string>(),selectedProxyNodeIds=new Set<string>(),suppressedNodeIds=new Set<string>(),clusters:VSRSpatialHLODClusterResolution[]=[];
  for(const cluster of [...config.clusters].sort((a,b)=>a.id.localeCompare(b.id))){
    let bounds:VSRSpatialMeshBounds|undefined;
    for(const nodeId of cluster.sourceNodeIds){const node=nodesById.get(nodeId),meshId=node?.meshId??node?.lods?.[0]?.meshId,mesh=meshId?meshById.get(meshId):undefined;if(!node||!mesh)continue;const transformed=transformBounds(meshBounds(mesh),world.get(nodeId)??identityMat4());bounds=bounds?mergeSpatialBounds(bounds,transformed):transformed}
    const distanceToCamera=distance3(cameraPosition,bounds?.center??[0,0,0]),levels=[...cluster.levels].sort((a,b)=>a.maxDistance-b.maxDistance);let desiredLevel=-1;
    for(let index=0;index<levels.length;index++){if(distanceToCamera<=levels[index]!.maxDistance*bias)break;desiredLevel=index}
    let selectedLevel:'source'|number='source',selectedNodeIds=[...cluster.sourceNodeIds],proxyAvailable=false;
    for(let index=desiredLevel;index>=0;index--){const candidates=levels[index]!.proxyNodeIds,available=candidates.every(nodeId=>{const node=nodesById.get(nodeId);return Boolean(node&&node.visible!==false&&nodeHasRenderableGeometry(node,meshById)&&(!streamedNodeIds||streamedNodeIds.has(nodeId)))});if(!available)continue;selectedLevel=index;selectedNodeIds=[...candidates];proxyAvailable=true;break}
    if(selectedLevel!=='source'){for(const nodeId of cluster.sourceNodeIds)suppressedNodeIds.add(nodeId);for(const nodeId of selectedNodeIds)selectedProxyNodeIds.add(nodeId)}
    for(const level of levels)for(const nodeId of level.proxyNodeIds)proxyNodeIds.add(nodeId);
    clusters.push({id:cluster.id,distanceToCamera,selectedLevel,selectedNodeIds,suppressedNodeIds:selectedLevel==='source'?[]:[...cluster.sourceNodeIds],proxyAvailable})
  }
  const base={format:VSR_SPATIAL_HLOD_FORMAT,clusters};return{resolution:{...base,root:cryptographicHash(base)},suppressedNodeIds,proxyNodeIds,selectedProxyNodeIds}
}
function sphereInFrustum(bounds:VSRSpatialMeshBounds,viewProjection:Mat4):boolean{const clip=transformVec4(viewProjection,[bounds.center[0],bounds.center[1],bounds.center[2],1]);if(clip[3]<=0)return false;const margin=bounds.radius*Math.max(Math.abs(viewProjection[0]),Math.abs(viewProjection[5]),1);return clip[0]>=-clip[3]-margin&&clip[0]<=clip[3]+margin&&clip[1]>=-clip[3]-margin&&clip[1]<=clip[3]+margin&&clip[2]>=-clip[3]-margin&&clip[2]<=clip[3]+margin}
function packetInstances(packet:VSRSpatialDrawPacket):VSRSpatialInstance[]{return packet.instances?.length?packet.instances:[{nodeId:packet.nodeId,worldMatrix:packet.worldMatrix,previousWorldMatrix:packet.worldMatrix,worldBounds:packet.worldBounds,distanceToCamera:packet.distanceToCamera}]}
function packetInstanceCount(packet:VSRSpatialDrawPacket):number{return packet.instanceCount??packetInstances(packet).length}
function mergeSpatialBounds(a:VSRSpatialMeshBounds,b:VSRSpatialMeshBounds):VSRSpatialMeshBounds{const min:Vec3=[Math.min(a.min[0],b.min[0]),Math.min(a.min[1],b.min[1]),Math.min(a.min[2],b.min[2])],max:Vec3=[Math.max(a.max[0],b.max[0]),Math.max(a.max[1],b.max[1]),Math.max(a.max[2],b.max[2])],center:Vec3=[(min[0]+max[0])/2,(min[1]+max[1])/2,(min[2]+max[2])/2];return{min,max,center,radius:Math.max(distance3(min,center),distance3(max,center))}}

function spatialIrradianceSource(scene:VSRSpatialScene3D):Record<string,unknown>{return{format:scene.format,sceneId:scene.sceneId,meshes:scene.meshes.map(mesh=>({id:mesh.id,positions:mesh.positions,normals:mesh.normals??null,indices:mesh.indices})),materials:scene.materials.map(material=>({id:material.id,baseColor:material.baseColor??null,emissive:material.emissive??null,emissiveStrength:material.emissiveStrength??0})),nodes:scene.nodes.map(node=>({id:node.id,parentId:node.parentId??null,meshId:node.meshId??null,materialId:node.materialId??null,transform:node.transform??null})),lights:scene.lights,environment:{diffuseColor:scene.environment?.diffuseColor??null,specularColor:scene.environment?.specularColor??null,intensity:scene.environment?.intensity??1,textureId:scene.environment?.textureId??null,texture:scene.environment?.textureId?scene.textures?.find(texture=>texture.id===scene.environment?.textureId)??null:null}}}
function irradianceBakeColor(value:Vec3,scale:number):string{const channels=value.map(channel=>Math.round(clamp(channel/Math.max(scale,1),0,1)*255).toString(16).padStart(2,'0'));return`#${channels.join('')}`}
function irradianceBakePositions(scene:VSRSpatialScene3D,options:VSRSpatialIrradianceProbeBakeOptions):{positions:Vec3[];radius:number}{const worlds=worldMatrices(scene);let bounds:VSRSpatialMeshBounds|undefined;for(const node of scene.nodes){if(!node.meshId)continue;const mesh=scene.meshes.find(entry=>entry.id===node.meshId);if(!mesh)continue;const transformed=transformBounds(meshBounds(mesh),worlds.get(node.id)??identityMat4());bounds=bounds?mergeSpatialBounds(bounds,transformed):transformed}const requested=options.positions?.slice(0,8).map(position=>{if(position.length!==3||position.some(component=>!Number.isFinite(component)))throw new Error('Irradiance probe positions must be finite XYZ triples.');return[...position] as Vec3});if(requested?.length)return{positions:requested,radius:clamp(Number.isFinite(options.radius)?options.radius!:Math.max(1,bounds?.radius??1),.01,100000)};const count=clamp(Math.floor(options.count??4),1,8),min=bounds?.min??[-1,-1,-1],max=bounds?.max??[1,1,1],extent:Vec3=[Math.max(max[0]-min[0],1),Math.max(max[1]-min[1],1),Math.max(max[2]-min[2],1)],coordinates:Vec3[]=[[.5,.5,.5],[.25,.5,.25],[.75,.5,.25],[.25,.5,.75],[.75,.5,.75],[.25,.25,.5],[.75,.25,.5],[.5,.75,.5]],positions=coordinates.slice(0,count).map(coordinate=>[min[0]+extent[0]*coordinate[0],min[1]+extent[1]*coordinate[1],min[2]+extent[2]*coordinate[2]] as Vec3);return{positions,radius:clamp(Number.isFinite(options.radius)?options.radius!:Math.max(1,bounds?.radius??1)*1.5,.01,100000)}}
export function bakeSpatialIrradianceProbes(scene:VSRSpatialScene3D,options:VSRSpatialIrradianceProbeBakeOptions={}):VSRSpatialIrradianceProbeBake{validateScene(scene);const sourceRoot=cryptographicHash(spatialIrradianceSource(scene)),layout=irradianceBakePositions(scene,options),idPrefix=options.idPrefix?.trim()||'irradiance',worlds=worldMatrices(scene),environment=scene.environment??{},environmentTexture=environment.textureId?scene.textures?.find(texture=>texture.id===environment.textureId):undefined,environmentDiffuse=environmentTexture?sampleSpatialEnvironment(environmentTexture,[0,1,0],1):materialColor(environment.diffuseColor??'#000000'),environmentSpecular=environmentTexture?sampleSpatialEnvironment(environmentTexture,[0,0,1],0):materialColor(environment.specularColor??'#000000'),environmentIntensity=clamp(environment.intensity??1,0,32),emissiveSources=scene.nodes.flatMap(node=>{const mesh=node.meshId?scene.meshes.find(entry=>entry.id===node.meshId):undefined,material=node.materialId?scene.materials.find(entry=>entry.id===node.materialId):undefined;if(!mesh||!material||(material.emissiveStrength??0)<=0)return[];return[{center:transformBounds(meshBounds(mesh),worlds.get(node.id)??identityMat4()).center,radiance:scale3(materialColor(material.emissive??'#000000'),Math.max(0,material.emissiveStrength??0))}]}),probes=layout.positions.map((position,index)=>{let diffuse=scale3(environmentDiffuse,environmentIntensity),specular=scale3(environmentSpecular,environmentIntensity);for(const light of scene.lights.slice(0,VSR_SPATIAL_MAX_DYNAMIC_LIGHTS)){const color=materialColor(light.color??'#ffffff'),intensity=Math.max(0,light.intensity??1);if(light.kind==='ambient'){diffuse=add3(diffuse,scale3(color,intensity));specular=add3(specular,scale3(color,intensity*.35));continue}if(light.kind==='directional'){diffuse=add3(diffuse,scale3(color,intensity*.45));specular=add3(specular,scale3(color,intensity*.2));continue}const distance=distance3(position,light.position??[0,2,0]),range=Math.max(.001,light.range??10),attenuation=Math.pow(clamp(1-distance/range,0,1),2);diffuse=add3(diffuse,scale3(color,intensity*attenuation*.5));specular=add3(specular,scale3(color,intensity*attenuation*.25))}for(const source of emissiveSources){const influence=1/(1+distance3(position,source.center));diffuse=add3(diffuse,scale3(source.radiance,influence*.5));specular=add3(specular,scale3(source.radiance,influence*.15))}const scale=Math.max(1,...diffuse,...specular);return{id:`${idPrefix}:${index}`,position,radius:layout.radius,diffuseColor:irradianceBakeColor(diffuse,scale),specularColor:irradianceBakeColor(specular,scale),intensity:scale}}),settings={count:probes.length,radius:layout.radius,positions:layout.positions.map(position=>[...position] as Vec3),idPrefix},base={format:VSR_SPATIAL_IRRADIANCE_BAKE_FORMAT,version:'0.1.0' as const,sceneId:scene.sceneId,sourceRoot,settings,probes};return{...base,root:cryptographicHash(base)}}
export function verifySpatialIrradianceProbeBake(bake:VSRSpatialIrradianceProbeBake):{ok:boolean;diagnostics:string[]}{const diagnostics:string[]=[];if(bake.format!==VSR_SPATIAL_IRRADIANCE_BAKE_FORMAT)diagnostics.push('irradiance bake format mismatch');if(bake.version!=='0.1.0')diagnostics.push('irradiance bake version mismatch');if(!Number.isInteger(bake.settings.count)||bake.settings.count<1||bake.settings.count>8)diagnostics.push('irradiance bake settings count is outside 1..8');if(!Number.isFinite(bake.settings.radius)||bake.settings.radius<=0)diagnostics.push('irradiance bake settings radius is invalid');if(bake.settings.positions.length!==bake.settings.count)diagnostics.push('irradiance bake settings positions do not match count');if(bake.probes.length!==bake.settings.count)diagnostics.push('irradiance bake probes do not match settings count');if(bake.probes.length<1||bake.probes.length>8)diagnostics.push('irradiance bake probe count is outside 1..8');if(bake.settings.positions.some(position=>position.length!==3||position.some(component=>!Number.isFinite(component))))diagnostics.push('irradiance bake settings contain an invalid position');if(bake.probes.some(probe=>!probe.id||probe.position.length!==3||probe.position.some(component=>!Number.isFinite(component))||!Number.isFinite(probe.radius)||probe.radius<=0))diagnostics.push('irradiance bake contains an invalid probe');const {root,...base}=bake;if(cryptographicHash(base)!==root)diagnostics.push('irradiance bake root mismatch');return{ok:diagnostics.length===0,diagnostics}}
export function applySpatialIrradianceProbeBake(scene:VSRSpatialScene3D,bake:VSRSpatialIrradianceProbeBake):VSRSpatialScene3D{const verification=verifySpatialIrradianceProbeBake(bake);if(!verification.ok)throw new Error(verification.diagnostics.join('; '));if(bake.sceneId!==scene.sceneId)throw new Error(`Irradiance bake scene ${bake.sceneId} does not match ${scene.sceneId}.`);const sourceRoot=cryptographicHash(spatialIrradianceSource(scene));if(sourceRoot!==bake.sourceRoot)throw new Error('Irradiance bake source root mismatch.');return{...scene,environment:{...(scene.environment??{}),probes:bake.probes.map(probe=>({...probe,position:[...probe.position] as Vec3})),irradianceBakeRoot:bake.root}}}

export const VSR_SPATIAL_VERTEX_WGSL_V04=`struct Camera { viewProjection: mat4x4<f32>, cameraPosition:vec4<f32>, ambient:vec4<f32>, sunDirection:vec4<f32>, sunColor:vec4<f32>, environmentDiffuse:vec4<f32>, environmentSpecular:vec4<f32>, environmentParams:vec4<f32> }; @group(0) @binding(0) var<uniform> camera: Camera; struct TemporalCamera { currentInverseViewProjection:mat4x4<f32>, previousViewProjection:mat4x4<f32> }; @group(0) @binding(9) var<uniform> temporalCamera:TemporalCamera; struct Object { world:mat4x4<f32>, reactive:vec4<f32> }; @group(1) @binding(0) var<uniform> object:Object; @group(1) @binding(1) var<storage,read> jointMatrices:array<mat4x4<f32>>; struct Deformation { skinEnabled:f32, vertexCount:f32, morphCount:f32, _pad:f32, morphWeights:vec4<f32> }; @group(1) @binding(2) var<uniform> deformation:Deformation; @group(1) @binding(3) var<storage,read> morphDeltas:array<vec4<f32>>; struct InstanceTransform { current:mat4x4<f32>, previous:mat4x4<f32> }; @group(1) @binding(4) var<storage,read> instanceTransforms:array<InstanceTransform>; @group(1) @binding(5) var<storage,read> visibleInstanceIndices:array<u32>; struct VSIn { @location(0) position:vec3<f32>, @location(1) normal:vec3<f32>, @location(2) uv:vec2<f32>, @location(3) uv1:vec2<f32>, @location(4) joints:vec4<f32>, @location(5) weights:vec4<f32>, @builtin(vertex_index) vertexIndex:u32, @builtin(instance_index) instanceIndex:u32 }; struct VSOut { @builtin(position) position:vec4<f32>, @location(0) worldPosition:vec3<f32>, @location(1) normal:vec3<f32>, @location(2) uv:vec2<f32>, @location(3) lightmapUv:vec2<f32>, @location(4) temporalReactive:f32, @location(5) motion:vec3<f32> }; fn morphPosition(position:vec3<f32>,vertexIndex:u32)->vec3<f32>{var result=position;let vertexCount=u32(deformation.vertexCount);for(var morph:u32=0u;morph<4u;morph=morph+1u){if(morph<u32(deformation.morphCount)){result=result+morphDeltas[morph*vertexCount+vertexIndex].xyz*deformation.morphWeights[morph];}}return result;} fn skinPosition(position:vec3<f32>,joints:vec4<f32>,weights:vec4<f32>)->vec3<f32>{if(deformation.skinEnabled<0.5){return position;}let total=weights.x+weights.y+weights.z+weights.w;if(total<=0.0001){return position;}return(jointMatrices[u32(joints.x)]*vec4<f32>(position,1.0)*weights.x+jointMatrices[u32(joints.y)]*vec4<f32>(position,1.0)*weights.y+jointMatrices[u32(joints.z)]*vec4<f32>(position,1.0)*weights.z+jointMatrices[u32(joints.w)]*vec4<f32>(position,1.0)*weights.w).xyz/total;} fn skinNormal(normal:vec3<f32>,joints:vec4<f32>,weights:vec4<f32>)->vec3<f32>{if(deformation.skinEnabled<0.5){return normal;}let total=weights.x+weights.y+weights.z+weights.w;if(total<=0.0001){return normal;}return normalize((jointMatrices[u32(joints.x)]*vec4<f32>(normal,0.0)*weights.x+jointMatrices[u32(joints.y)]*vec4<f32>(normal,0.0)*weights.y+jointMatrices[u32(joints.z)]*vec4<f32>(normal,0.0)*weights.z+jointMatrices[u32(joints.w)]*vec4<f32>(normal,0.0)*weights.w).xyz);} @vertex fn vs_main(input:VSIn)->VSOut{var out:VSOut;let localPosition=skinPosition(morphPosition(input.position,input.vertexIndex),input.joints,input.weights);let instanceTransform=instanceTransforms[visibleInstanceIndices[input.instanceIndex]];let instanceWorld=object.world*instanceTransform.current;let worldPosition=instanceWorld*vec4<f32>(localPosition,1.0);let currentClip=camera.viewProjection*worldPosition;let previousWorldPosition=object.world*instanceTransform.previous*vec4<f32>(localPosition,1.0);let previousClip=temporalCamera.previousViewProjection*previousWorldPosition;let currentNdc=currentClip.xy/max(abs(currentClip.w),0.0001);let previousNdc=previousClip.xy/max(abs(previousClip.w),0.0001);out.position=currentClip;out.worldPosition=worldPosition.xyz;out.normal=normalize((instanceWorld*vec4<f32>(skinNormal(input.normal,input.joints,input.weights),0.0)).xyz);out.uv=input.uv;out.lightmapUv=input.uv1;out.temporalReactive=object.reactive.x;out.motion=vec3<f32>(currentNdc-previousNdc,previousClip.z/max(abs(previousClip.w),0.0001)*0.5+0.5);return out;}`;
export const VSR_SPATIAL_FRAGMENT_WGSL_V04=`
 struct ShadowCamera { lightViewProjection:mat4x4<f32>, params:vec4<f32> };
 @group(0) @binding(1) var shadowSampler:sampler;
 @group(0) @binding(2) var shadowMap:texture_depth_2d;
 @group(0) @binding(3) var<uniform> shadowCamera:ShadowCamera;
 @group(0) @binding(4) var environmentSampler:sampler;
 @group(0) @binding(5) var environmentTexture:texture_2d<f32>;
 struct SpatialLight { positionOrDirection:vec4<f32>, colorIntensity:vec4<f32>, params:vec4<f32> };
 @group(0) @binding(6) var<storage,read> spatialLights:array<SpatialLight>;
 struct EnvironmentProbe { positionRadius:vec4<f32>, diffuseIntensity:vec4<f32>, specularIntensity:vec4<f32> };
 @group(0) @binding(7) var<storage,read> environmentProbes:array<EnvironmentProbe>;
  struct EnvironmentVolumeField { header:vec4<f32>, data:array<vec4<f32>> };
  @group(0) @binding(8) var<storage,read> environmentVolume:EnvironmentVolumeField;
 struct Material { baseColor: vec4<f32>, params:vec4<f32>, emissive:vec4<f32>, advanced:vec4<f32>, lightmap:vec4<f32>, reactive:vec4<f32> };
 @group(2) @binding(0) var<uniform> material:Material;
 @group(2) @binding(1) var baseColorSampler:sampler;
 @group(2) @binding(2) var baseColorTexture:texture_2d<f32>;
 @group(2) @binding(3) var metallicRoughnessSampler:sampler;
 @group(2) @binding(4) var metallicRoughnessTexture:texture_2d<f32>;
 @group(2) @binding(5) var normalSampler:sampler;
 @group(2) @binding(6) var normalTexture:texture_2d<f32>;
 @group(2) @binding(7) var occlusionSampler:sampler;
 @group(2) @binding(8) var occlusionTexture:texture_2d<f32>;
  @group(2) @binding(9) var emissiveSampler:sampler;
  @group(2) @binding(10) var emissiveTexture:texture_2d<f32>;
   @group(2) @binding(11) var lightmapSampler:sampler;
   @group(2) @binding(12) var lightmapTexture:texture_2d<f32>;
   @group(2) @binding(13) var reactiveSampler:sampler;
   @group(2) @binding(14) var reactiveTexture:texture_2d<f32>;
 const PI:f32=3.14159265359;
fn distributionGGX(nDotH:f32,roughness:f32)->f32{let a=roughness*roughness;let a2=a*a;let d=nDotH*nDotH*(a2-1.0)+1.0;return a2/max(PI*d*d,0.000001);}
fn geometrySchlickGGX(nDotV:f32,roughness:f32)->f32{let r=roughness+1.0;let k=(r*r)/8.0;return nDotV/max(nDotV*(1.0-k)+k,0.000001);}
fn geometrySmith(nDotV:f32,nDotL:f32,roughness:f32)->f32{return geometrySchlickGGX(nDotV,roughness)*geometrySchlickGGX(nDotL,roughness);}
fn fresnelSchlick(cosTheta:f32,f0:vec3<f32>)->vec3<f32>{return f0+(vec3<f32>(1.0)-f0)*pow(clamp(1.0-cosTheta,0.0,1.0),5.0);}
fn environmentUv(direction:vec3<f32>)->vec2<f32>{let d=normalize(direction);return vec2<f32>(0.5+atan2(d.z,d.x)/(PI*2.0),0.5+asin(clamp(d.y,-1.0,1.0))/PI);}
fn environmentSample(direction:vec3<f32>,fallback:vec3<f32>,roughness:f32)->vec3<f32>{return select(fallback,textureSampleLevel(environmentTexture,environmentSampler,environmentUv(direction),clamp(roughness,0.0,1.0)*camera.environmentParams.y).rgb,camera.environmentParams.x>0.5);}
 fn volumeIndex(x:u32,y:u32,z:u32,dimensions:vec3<u32>)->u32{return x+dimensions.x*(y+dimensions.y*z);}
 fn environmentVolumeSample(worldPosition:vec3<f32>,fallback:vec3<f32>,specular:bool)->vec3<f32>{let volumeCount=min(u32(environmentVolume.header.x),arrayLength(&environmentVolume.data)/4u);if(volumeCount==0u){return fallback;}var fieldWeighted=vec3<f32>(0.0);var fieldTotal=0.0;let blendDistance=max(environmentVolume.header.z,0.001);for(var volumeIndexValue:u32=0u;volumeIndexValue<volumeCount;volumeIndexValue=volumeIndexValue+1u){let record=volumeIndexValue*4u;let boundsMin=environmentVolume.data[record].xyz;let boundsMax=environmentVolume.data[record+1u].xyz;let dimensions=vec3<u32>(u32(environmentVolume.data[record+2u].x),u32(environmentVolume.data[record+2u].y),u32(environmentVolume.data[record+2u].z));let sampleOffset=u32(environmentVolume.data[record+2u].w);if(dimensions.x<2u||dimensions.y<2u||dimensions.z<2u){continue;}let clampedPosition=clamp(worldPosition,boundsMin,boundsMax);let distanceToBounds=distance(worldPosition,clampedPosition);let geometryWeight=select(clamp(1.0-distanceToBounds/blendDistance,0.0,1.0),1.0,distanceToBounds<=0.0001);let volumeBlend=geometryWeight*clamp(environmentVolume.data[record+3u].x,0.0,1.0);if(volumeBlend<=0.0001){continue;}let span=boundsMax-boundsMin;let safeSpan=vec3<f32>(max(span.x,0.0001),max(span.y,0.0001),max(span.z,0.0001));let normalized=clamp((clampedPosition-boundsMin)/safeSpan,vec3<f32>(0.0),vec3<f32>(1.0));let coordinate=normalized*vec3<f32>(f32(dimensions.x-1u),f32(dimensions.y-1u),f32(dimensions.z-1u));let low=vec3<u32>(u32(floor(coordinate.x)),u32(floor(coordinate.y)),u32(floor(coordinate.z)));let high=vec3<u32>(min(low.x+1u,dimensions.x-1u),min(low.y+1u,dimensions.y-1u),min(low.z+1u,dimensions.z-1u));let weights=coordinate-vec3<f32>(f32(low.x),f32(low.y),f32(low.z));var volumeWeighted=vec3<f32>(0.0);var sampleTotal=0.0;for(var z:u32=0u;z<2u;z=z+1u){for(var y:u32=0u;y<2u;y=y+1u){for(var x:u32=0u;x<2u;x=x+1u){let sampleIndex=volumeCount*4u+(sampleOffset+volumeIndex(select(low.x,high.x,x==1u),select(low.y,high.y,y==1u),select(low.z,high.z,z==1u),dimensions))*2u;let sampleColor=select(environmentVolume.data[sampleIndex].xyz,environmentVolume.data[sampleIndex+1u].xyz,specular);let sampleIntensity=select(environmentVolume.data[sampleIndex].w,environmentVolume.data[sampleIndex+1u].w,specular);let sampleWeight=select(1.0-weights.x,weights.x,x==1u)*select(1.0-weights.y,weights.y,y==1u)*select(1.0-weights.z,weights.z,z==1u);volumeWeighted=volumeWeighted+sampleColor*sampleIntensity*sampleWeight;sampleTotal=sampleTotal+sampleWeight;}}}if(sampleTotal>0.0001){fieldWeighted=fieldWeighted+(volumeWeighted/max(sampleTotal,0.0001))*volumeBlend;fieldTotal=fieldTotal+volumeBlend;}}if(fieldTotal<=0.0001){return fallback;}return mix(fallback,fieldWeighted/max(fieldTotal,0.0001),clamp(fieldTotal,0.0,1.0));}
fn environmentProbeSample(worldPosition:vec3<f32>,fallback:vec3<f32>,specular:bool)->vec3<f32>{var weighted=vec3<f32>(0.0);var total=0.0;let count=min(u32(camera.environmentParams.w),arrayLength(&environmentProbes));for(var index:u32=0u;index<count;index=index+1u){let probe=environmentProbes[index];let influence=clamp(1.0-distance(worldPosition,probe.positionRadius.xyz)/max(probe.positionRadius.w,0.0001),0.0,1.0);let color=select(probe.diffuseIntensity.rgb,probe.specularIntensity.rgb,specular);let intensity=select(probe.diffuseIntensity.a,probe.specularIntensity.a,specular);weighted=weighted+color*intensity*influence;total=total+influence;}if(total<=0.0001){return fallback;}return mix(fallback,weighted/max(total,0.0001),clamp(total,0.0,1.0));}
 fn shadowVisibility(worldPosition:vec3<f32>)->f32{
   if(shadowCamera.params.x<0.5){return 1.0;}
   let clip=shadowCamera.lightViewProjection*vec4<f32>(worldPosition,1.0);if(clip.w<=0.0){return 1.0;}
   let uv=vec2<f32>(clip.x/clip.w*0.5+0.5,1.0-(clip.y/clip.w*0.5+0.5));if(any(uv<vec2<f32>(0.0))||any(uv>vec2<f32>(1.0))){return 1.0;}
   let depth=clip.z/clip.w*0.5+0.5;let shadowDepth=textureSampleLevel(shadowMap,shadowSampler,uv,0u);let visible=select(0.0,1.0,depth-shadowCamera.params.y<=shadowDepth);return mix(0.2,1.0,visible);
 }
  struct SpatialFragmentOut { @location(0) color:vec4<f32>, @location(1) depth:f32, @location(2) reactive:vec4<f32>, @location(3) velocity:vec4<f32> };
 @fragment fn fs_main(@builtin(position) fragPosition:vec4<f32>,@location(0) worldPosition:vec3<f32>,@location(1) normal:vec3<f32>,@location(2) uv:vec2<f32>,@location(3) lightmapUv:vec2<f32>,@location(4) temporalReactive:f32,@location(5) motion:vec3<f32>)->SpatialFragmentOut{
   let n0=normalize(normal);let tangent=normalize(cross(select(vec3<f32>(1.0,0.0,0.0),vec3<f32>(0.0,1.0,0.0),abs(n0.y)>0.9),n0));let bitangent=normalize(cross(n0,tangent));let normalSample=textureSample(normalTexture,normalSampler,uv);let n=normalize(tangent*((normalSample.x*2.0-1.0))+bitangent*((normalSample.y*2.0-1.0))+n0*(normalSample.z*2.0-1.0));
   let baseSample=textureSample(baseColorTexture,baseColorSampler,uv);let baseColor=material.baseColor*baseSample;let metallicRoughness=textureSample(metallicRoughnessTexture,metallicRoughnessSampler,uv);let metallic=clamp(material.params.x*metallicRoughness.b,0.0,1.0);let roughness=max(material.params.y*metallicRoughness.g,0.04);let emissiveSample=textureSample(emissiveTexture,emissiveSampler,uv);let selectedLightmapUv=select(uv,lightmapUv,material.lightmap.y>0.5);let lightmapSample=textureSample(lightmapTexture,lightmapSampler,selectedLightmapUv);let aoSample=textureSample(occlusionTexture,occlusionSampler,uv);let reactiveSample=textureSample(reactiveTexture,reactiveSampler,uv);
   let v=normalize(camera.cameraPosition.xyz-worldPosition);let emissiveStrength=material.params.z;let opacity=material.params.w*baseColor.a;if(material.lightmap.z>0.5&&material.lightmap.z<1.5&&opacity<material.lightmap.w){discard;}let reactive=clamp(max(max(material.reactive.x,temporalReactive),reactiveSample.r),0.0,1.0);
   let ao=mix(1.0,aoSample.r,material.advanced.x);let clearcoat=material.advanced.y;let clearcoatRoughness=max(material.advanced.z,0.04);let ior=max(material.advanced.w,1.0);
   let nDotV=max(dot(n,v),0.0001);let dielectric=pow((ior-1.0)/(ior+1.0),2.0);let f0=mix(vec3<f32>(dielectric),baseColor.rgb,vec3<f32>(metallic));
   let environmentF=fresnelSchlick(nDotV,f0);let environmentKd=(vec3<f32>(1.0)-environmentF)*(1.0-metallic);let reflection=normalize(2.0*nDotV*n-v);let environmentDiffuseColor=environmentProbeSample(worldPosition,environmentVolumeSample(worldPosition,environmentSample(n,camera.environmentDiffuse.rgb,1.0),false),false);let environmentSpecularColor=environmentProbeSample(worldPosition,environmentVolumeSample(worldPosition,environmentSample(reflection,camera.environmentSpecular.rgb,roughness),true),true);let environmentDiffuse=environmentKd*baseColor.rgb/PI*environmentDiffuseColor*camera.environmentDiffuse.a*ao;let environmentSpecular=environmentSpecularColor*camera.environmentSpecular.a*environmentF*(0.35+0.65*(1.0-roughness));
   var direct=vec3<f32>(0.0);let lightCount=min(u32(camera.environmentParams.z),arrayLength(&spatialLights));
   for(var lightIndex:u32=0u;lightIndex<lightCount;lightIndex=lightIndex+1u){let light=spatialLights[lightIndex];let directional=light.params.y>0.5;let delta=light.positionOrDirection.xyz-worldPosition;let distance=max(length(delta),0.0001);let l=select(normalize(delta),normalize(-light.positionOrDirection.xyz),directional);let attenuation=select(pow(clamp(1.0-distance/max(light.params.x,0.0001),0.0,1.0),2.0),1.0,directional);let h=normalize(l+v);let nDotL=max(dot(n,l),0.0);let nDotH=max(dot(n,h),0.0);let vDotH=max(dot(v,h),0.0);let f=fresnelSchlick(vDotH,f0);let d=distributionGGX(nDotH,roughness);let g=geometrySmith(nDotV,nDotL,roughness);let specular=f*(d*g/max(4.0*nDotV*nDotL,0.0001));let kd=(vec3<f32>(1.0)-f)*(1.0-metallic);let diffuse=kd*baseColor.rgb/PI;let coatF=fresnelSchlick(vDotH,vec3<f32>(0.04));let coatD=distributionGGX(nDotH,clearcoatRoughness);let coatG=geometrySmith(nDotV,nDotL,clearcoatRoughness);let coat=coatF*(coatD*coatG/max(4.0*nDotV*nDotL,0.0001))*clearcoat;let shadowed=directional&&light.params.z>0.5;let visibility=select(1.0,shadowVisibility(worldPosition),shadowed);direct=direct+(diffuse+specular+coat)*light.colorIntensity.rgb*light.colorIntensity.a*nDotL*attenuation*visibility;}
   let ambient=baseColor.rgb*camera.ambient.rgb*camera.ambient.a*ao;
   let shadedColor=environmentDiffuse+environmentSpecular+ambient+direct+lightmapSample.rgb*baseColor.rgb*material.lightmap.x*ao+material.emissive.rgb*emissiveSample.rgb*emissiveStrength;var output:SpatialFragmentOut;output.color=vec4<f32>(shadedColor,opacity);output.depth=fragPosition.z;output.reactive=vec4<f32>(reactive,0.0,0.0,1.0);output.velocity=vec4<f32>(motion,1.0);return output;
 }`;
export const VSR_SPATIAL_OIT_FRAGMENT_WGSL_V04=VSR_SPATIAL_FRAGMENT_WGSL_V04.replace('struct SpatialFragmentOut { @location(0) color:vec4<f32>, @location(1) depth:f32, @location(2) reactive:vec4<f32>, @location(3) velocity:vec4<f32> };','struct SpatialOITFragmentOut { @location(0) accum:vec4<f32>, @location(1) reveal:vec4<f32>, @location(2) reactive:vec4<f32>, @location(3) velocity:vec4<f32> };').replace(')->SpatialFragmentOut{',')->SpatialOITFragmentOut{').replace('var output:SpatialFragmentOut;output.color=vec4<f32>(shadedColor,opacity);output.depth=fragPosition.z;output.reactive=vec4<f32>(reactive,0.0,0.0,1.0);output.velocity=vec4<f32>(motion,1.0);return output;','var output:SpatialOITFragmentOut;let weight=clamp(0.03/(0.00001+pow(fragPosition.z,4.0)),0.01,3000.0);output.accum=vec4<f32>(shadedColor*opacity*weight,opacity*weight);output.reveal=vec4<f32>(0.0,0.0,0.0,opacity);output.reactive=vec4<f32>(reactive*opacity,0.0,0.0,1.0);output.velocity=vec4<f32>(motion*opacity*weight,opacity*weight);return output;');
export const VSR_SPATIAL_OIT_COMPOSITE_WGSL_V04=`struct OITCompositeOut { @builtin(position) position:vec4<f32>, @location(0) uv:vec2<f32> };
@group(0) @binding(0) var oitSampler:sampler;
@group(0) @binding(1) var sceneColor:texture_2d<f32>;
@group(0) @binding(2) var oitAccumulation:texture_2d<f32>;
@group(0) @binding(3) var oitRevealage:texture_2d<f32>;
@group(0) @binding(4) var sceneReactive:texture_2d<f32>;
@group(0) @binding(5) var oitReactive:texture_2d<f32>;
@group(0) @binding(6) var sceneVelocity:texture_2d<f32>;
@group(0) @binding(7) var oitVelocity:texture_2d<f32>;
@vertex fn vs_composite(@builtin(vertex_index) index:u32)->OITCompositeOut{var positions=array<vec2<f32>,3>(vec2<f32>(-1.0,-1.0),vec2<f32>(3.0,-1.0),vec2<f32>(-1.0,3.0));let position=positions[index];var out:OITCompositeOut;out.position=vec4<f32>(position,0.0,1.0);out.uv=vec2<f32>(position.x*.5+.5,1.0-(position.y*.5+.5));return out;}
 struct OITCompositeResult { @location(0) color:vec4<f32>, @location(1) reactive:vec4<f32>, @location(2) velocity:vec4<f32> };
 @fragment fn fs_composite(input:OITCompositeOut)->OITCompositeResult{let opaque=textureSampleLevel(sceneColor,oitSampler,input.uv,0.0);let accumulation=textureSampleLevel(oitAccumulation,oitSampler,input.uv,0.0);let revealage=textureSampleLevel(oitRevealage,oitSampler,input.uv,0.0).r;let alpha=clamp(1.0-revealage,0.0,1.0);let weightedColor=accumulation.rgb/max(accumulation.a,0.0001);let opaqueVelocity=textureSampleLevel(sceneVelocity,oitSampler,input.uv,0.0);let velocityAccumulation=textureSampleLevel(oitVelocity,oitSampler,input.uv,0.0);let weightedVelocity=velocityAccumulation.xyz/max(velocityAccumulation.w,0.0001);let authoredReactive=max(textureSampleLevel(sceneReactive,oitSampler,input.uv,0.0).r,clamp(textureSampleLevel(oitReactive,oitSampler,input.uv,0.0).r,0.0,1.0));var output:OITCompositeResult;output.color=vec4<f32>(mix(opaque.rgb,weightedColor,alpha),1.0);output.reactive=vec4<f32>(authoredReactive,0.0,0.0,1.0);output.velocity=vec4<f32>(mix(opaqueVelocity.xyz,weightedVelocity,alpha),max(opaqueVelocity.a,alpha));return output;}`;
export const VSR_SPATIAL_TONEMAP_WGSL_V04=`struct ToneMapOut { @builtin(position) position:vec4<f32>, @location(0) uv:vec2<f32> };
@group(0) @binding(0) var sceneSampler:sampler;
 @group(0) @binding(1) var sceneColor:texture_2d<f32>;
 @group(0) @binding(3) var sceneDepth:texture_depth_2d;
 @group(0) @binding(4) var historyColor:texture_2d<f32>;
 struct TemporalCamera { currentInverseViewProjection:mat4x4<f32>, previousViewProjection:mat4x4<f32> };
 @group(0) @binding(5) var<uniform> temporalCamera:TemporalCamera;
  @group(0) @binding(6) var historyDepth:texture_2d<f32>;
  @group(0) @binding(7) var reactiveMask:texture_2d<f32>;
  @group(0) @binding(8) var sceneVelocity:texture_2d<f32>;
  @group(0) @binding(9) var historyVelocity:texture_2d<f32>;
  struct PostProcess { exposure:f32, contrast:f32, saturation:f32, vignette:f32, bloomThreshold:f32, bloomIntensity:f32, bloomRadius:f32, temporalClamp:f32, dofFocus:f32, dofRange:f32, dofIntensity:f32, dofRadius:f32, temporalBlend:f32, temporalValid:f32, ssaoIntensity:f32, ssaoRadius:f32, ssgiIntensity:f32, ssgiRadius:f32, ssgiSteps:f32, ssgiThickness:f32, temporalReactive:f32, temporalReactiveThreshold:f32, temporalVelocityThreshold:f32, temporalVelocityDilation:f32 };
@group(0) @binding(2) var<uniform> post:PostProcess;
fn aces(value:vec3<f32>)->vec3<f32>{let a=2.51;let b=.03;let c=2.43;let d=.59;let e=.14;return clamp((value*(a*value+b))/(value*(c*value+d)+e),vec3<f32>(0.0),vec3<f32>(1.0));}
fn linearToSrgb(value:vec3<f32>)->vec3<f32>{return select(value*12.92,1.055*pow(value,vec3<f32>(1.0/2.4))-vec3<f32>(.055),value>vec3<f32>(.0031308));}
@vertex fn vs_fullscreen(@builtin(vertex_index) index:u32)->ToneMapOut{var positions=array<vec2<f32>,3>(vec2<f32>(-1.0,-1.0),vec2<f32>(3.0,-1.0),vec2<f32>(-1.0,3.0));let position=positions[index];var out:ToneMapOut;out.position=vec4<f32>(position,0.0,1.0);out.uv=vec2<f32>(position.x*.5+.5,1.0-(position.y*.5+.5));return out;}
fn depthAt(uv:vec2<f32>)->f32{let dimensions=vec2<i32>(textureDimensions(sceneDepth));let maxPixel=dimensions-vec2<i32>(1,1);let pixel=vec2<i32>(clamp(uv*vec2<f32>(dimensions),vec2<f32>(0.0),vec2<f32>(maxPixel)));return textureLoad(sceneDepth,pixel,0);}
fn depthOfField(uv:vec2<f32>,base:vec3<f32>)->vec3<f32>{let coc=clamp(abs(depthAt(uv)-post.dofFocus)/max(post.dofRange,0.0001)*post.dofIntensity,0.0,1.0);if(coc<=0.0001||post.dofRadius<=0.0){return base;}let dimensions=vec2<f32>(textureDimensions(sceneColor));let texel=post.dofRadius/max(dimensions,vec2<f32>(1.0));let weights=array<f32,9>(.32,.12,.05,.12,.05,.12,.05,.12,.05);let offsets=array<vec2<f32>,9>(vec2<f32>(0.0,0.0),vec2<f32>(1.0,0.0),vec2<f32>(1.0,1.0),vec2<f32>(0.0,1.0),vec2<f32>(-1.0,1.0),vec2<f32>(-1.0,0.0),vec2<f32>(-1.0,-1.0),vec2<f32>(0.0,-1.0),vec2<f32>(1.0,-1.0));var blurred=vec3<f32>(0.0);for(var index:u32=0u;index<9u;index=index+1u){blurred=blurred+textureSampleLevel(sceneColor,sceneSampler,uv+offsets[index]*texel,0.0).rgb*weights[index];}return mix(base,blurred,coc);}
fn bloomContribution(uv:vec2<f32>)->vec3<f32>{let dimensions=vec2<f32>(textureDimensions(sceneColor));let texel=post.bloomRadius/max(dimensions,vec2<f32>(1.0));let weights=array<f32,9>(.32,.12,.05,.12,.05,.12,.05,.12,.05);let offsets=array<vec2<f32>,9>(vec2<f32>(0.0,0.0),vec2<f32>(1.0,0.0),vec2<f32>(1.0,1.0),vec2<f32>(0.0,1.0),vec2<f32>(-1.0,1.0),vec2<f32>(-1.0,0.0),vec2<f32>(-1.0,-1.0),vec2<f32>(0.0,-1.0),vec2<f32>(1.0,-1.0));var result=vec3<f32>(0.0);for(var index:u32=0u;index<9u;index=index+1u){let sampleColor=textureSampleLevel(sceneColor,sceneSampler,uv+offsets[index]*texel,0.0).rgb;let luminance=dot(sampleColor,vec3<f32>(.2126,.7152,.0722));let threshold=max((luminance-post.bloomThreshold)/max(luminance,0.0001),0.0);result=result+sampleColor*threshold*weights[index];}return result*post.bloomIntensity;}
fn screenSpaceAmbientOcclusion(uv:vec2<f32>)->f32{if(post.ssaoIntensity<=0.0||post.ssaoRadius<=0.0){return 1.0;}let dimensions=vec2<f32>(textureDimensions(sceneDepth));let texel=post.ssaoRadius/max(dimensions,vec2<f32>(1.0));let current=depthAt(uv);if(current>=1.0){return 1.0;}let offsets=array<vec2<f32>,8>(vec2<f32>(-1.0,-1.0),vec2<f32>(0.0,-1.0),vec2<f32>(1.0,-1.0),vec2<f32>(-1.0,0.0),vec2<f32>(1.0,0.0),vec2<f32>(-1.0,1.0),vec2<f32>(0.0,1.0),vec2<f32>(1.0,1.0));var occluded:f32=0.0;var samples:f32=0.0;for(var index:u32=0u;index<8u;index=index+1u){let neighbor=depthAt(uv+offsets[index]*texel);if(neighbor<1.0){samples=samples+1.0;if(neighbor>current+0.0005){occluded=occluded+1.0;}}}return 1.0-post.ssaoIntensity*0.65*occluded/max(samples,1.0);}
fn screenSpaceGlobalIllumination(uv:vec2<f32>)->vec3<f32>{if(post.ssgiIntensity<=0.0||post.ssgiRadius<=0.0){return vec3<f32>(0.0);}let dimensions=vec2<f32>(textureDimensions(sceneColor));let texel=post.ssgiRadius/max(dimensions,vec2<f32>(1.0));let current=depthAt(uv);if(current>=1.0){return vec3<f32>(0.0);}let offsets=array<vec2<f32>,8>(vec2<f32>(-1.0,-1.0),vec2<f32>(0.0,-1.0),vec2<f32>(1.0,-1.0),vec2<f32>(-1.0,0.0),vec2<f32>(1.0,0.0),vec2<f32>(-1.0,1.0),vec2<f32>(0.0,1.0),vec2<f32>(1.0,1.0));var indirect=vec3<f32>(0.0);var weightTotal:f32=0.0;let steps=min(8u,max(1u,u32(post.ssgiSteps)));for(var index:u32=0u;index<8u;index=index+1u){if(index>=steps){continue;}let sampleUv=uv+offsets[index]*texel;let sampleDepth=depthAt(sampleUv);if(sampleDepth>=1.0){continue;}let separation=clamp(abs(sampleDepth-current)/max(post.ssgiThickness,0.0001),0.0,1.0);let sampleWeight=separation/(1.0+length(offsets[index]));indirect=indirect+textureSampleLevel(sceneColor,sceneSampler,sampleUv,0.0).rgb*sampleWeight;weightTotal=weightTotal+sampleWeight;}return indirect/max(weightTotal,0.0001)*post.ssgiIntensity*0.18;}
fn historyDepthAt(uv:vec2<f32>)->f32{let dimensions=vec2<i32>(textureDimensions(historyDepth));let maxPixel=dimensions-vec2<i32>(1,1);let pixel=vec2<i32>(clamp(uv*vec2<f32>(dimensions),vec2<f32>(0.0),vec2<f32>(maxPixel)));return textureLoad(historyDepth,pixel,0).r;}
fn temporalHistoryUv(uv:vec2<f32>,depth:f32)->vec3<f32>{let clip=temporalCamera.currentInverseViewProjection*vec4<f32>(uv.x*2.0-1.0,1.0-uv.y*2.0,depth*2.0-1.0,1.0);let world=clip/max(abs(clip.w),0.0001);let previous=temporalCamera.previousViewProjection*vec4<f32>(world.xyz,1.0);let ndc=previous.xyz/max(abs(previous.w),0.0001);return vec3<f32>(ndc.x*.5+.5,1.0-(ndc.y*.5+.5),ndc.z*.5+.5);}
fn temporalNeighborhoodClamp(uv:vec2<f32>,history:vec3<f32>)->vec3<f32>{if(post.temporalClamp<=0.0){return history;}let dimensions=vec2<f32>(textureDimensions(sceneColor));let texel=1.0/max(dimensions,vec2<f32>(1.0));let offsets=array<vec2<f32>,9>(vec2<f32>(-1.0,-1.0),vec2<f32>(0.0,-1.0),vec2<f32>(1.0,-1.0),vec2<f32>(-1.0,0.0),vec2<f32>(0.0,0.0),vec2<f32>(1.0,0.0),vec2<f32>(-1.0,1.0),vec2<f32>(0.0,1.0),vec2<f32>(1.0,1.0));var minimum=textureSampleLevel(sceneColor,sceneSampler,uv,0.0).rgb;var maximum=minimum;for(var index:u32=0u;index<9u;index=index+1u){let sampleColor=textureSampleLevel(sceneColor,sceneSampler,uv+offsets[index]*texel,0.0).rgb;minimum=min(minimum,sampleColor);maximum=max(maximum,sampleColor);}let expansion=(maximum-minimum)*post.temporalClamp;return clamp(history,minimum-expansion,maximum+expansion);}
 fn temporalVelocityAt(uv:vec2<f32>)->vec4<f32>{return textureSampleLevel(sceneVelocity,sceneSampler,uv,0.0);}
 fn dilatedTemporalVelocity(uv:vec2<f32>)->vec4<f32>{let dimensions=vec2<f32>(textureDimensions(sceneVelocity));let texel=1.0/max(dimensions,vec2<f32>(1.0));let radius=i32(ceil(post.temporalVelocityDilation));var best=temporalVelocityAt(uv);var bestLength=select(-1.0,length(best.xy),best.a>0.5);for(var offsetY:i32=-4;offsetY<=4;offsetY=offsetY+1){for(var offsetX:i32=-4;offsetX<=4;offsetX=offsetX+1){if(abs(offsetX)>radius||abs(offsetY)>radius){continue;}let candidate=temporalVelocityAt(uv+vec2<f32>(f32(offsetX),f32(offsetY))*texel);let candidateLength=select(-1.0,length(candidate.xy),candidate.a>0.5);if(candidateLength>bestLength){best=candidate;bestLength=candidateLength;}}}return best;}
 fn temporalResolve(uv:vec2<f32>,current:vec3<f32>)->vec3<f32>{if(post.temporalValid<0.5||post.temporalBlend<=0.0){return current;}let currentDepth=depthAt(uv);if(currentDepth>=1.0){return current;}let currentVelocity=dilatedTemporalVelocity(uv);let velocityLength=length(currentVelocity.xy);let velocityActive=currentVelocity.a>0.5&&velocityLength>post.temporalVelocityThreshold;let velocityUv=uv+vec2<f32>(-currentVelocity.x*.5,currentVelocity.y*.5);let projection=temporalHistoryUv(uv,currentDepth);let historyUv=select(projection.xy,velocityUv,velocityActive);if(historyUv.x<0.0||historyUv.x>1.0||historyUv.y<0.0||historyUv.y>1.0){return current;}let previousDepth=select(projection.z,currentVelocity.z,velocityActive&&currentVelocity.z>=0.0&&currentVelocity.z<=1.0);let storedDepth=historyDepthAt(historyUv);let historyVelocitySample=textureSampleLevel(historyVelocity,sceneSampler,historyUv,0.0);if(storedDepth>=0.999||abs(storedDepth-previousDepth)>.035||(velocityActive&&historyVelocitySample.a>0.5&&length(historyVelocitySample.xy-currentVelocity.xy)>.25)){return current;}let history=temporalNeighborhoodClamp(historyUv,textureSampleLevel(historyColor,sceneSampler,historyUv,0.0).rgb);let luminance=max(dot(max(current,vec3<f32>(0.0)),vec3<f32>(.2126,.7152,.0722)),0.0);let luminanceReactive=clamp(max(luminance-post.temporalReactiveThreshold,0.0)*post.temporalReactive,0.0,1.0);let authoredReactive=clamp(textureSampleLevel(reactiveMask,sceneSampler,uv,0.0).r,0.0,1.0);let velocityReactive=select(0.0,clamp((velocityLength-post.temporalVelocityThreshold)*4.0/max(post.temporalVelocityDilation,1.0),0.0,1.0),velocityActive);let reactive=max(max(luminanceReactive,authoredReactive),velocityReactive);let effectiveBlend=clamp(post.temporalBlend,0.0,1.0)*(1.0-reactive);return mix(current,history,effectiveBlend);}
 @fragment fn fs_tonemap(input:ToneMapOut)->@location(0) vec4<f32>{let scene=textureSample(sceneColor,sceneSampler,input.uv);let current=depthOfField(input.uv,scene.rgb*screenSpaceAmbientOcclusion(input.uv)+screenSpaceGlobalIllumination(input.uv))+bloomContribution(input.uv);let hdr=temporalResolve(input.uv,current);let mapped=aces(hdr*post.exposure);let luminance=dot(mapped,vec3<f32>(.2126,.7152,.0722));let graded=(mix(vec3<f32>(luminance),mapped,post.saturation)-vec3<f32>(.5))*post.contrast+vec3<f32>(.5);let edge=smoothstep(.25,.85,distance(input.uv,vec2<f32>(.5)));return vec4<f32>(linearToSrgb(clamp(graded*(1.0-post.vignette*edge),vec3<f32>(0.0),vec3<f32>(1.0))),scene.a);}`;
export const VSR_SPATIAL_SHADOW_WGSL_V04=`struct ShadowCamera { lightViewProjection:mat4x4<f32> }; @group(0) @binding(0) var<uniform> shadowCamera:ShadowCamera; struct Object { world:mat4x4<f32> }; @group(1) @binding(0) var<uniform> object:Object; @group(1) @binding(1) var<storage,read> jointMatrices:array<mat4x4<f32>>; struct Deformation { skinEnabled:f32, vertexCount:f32, morphCount:f32, _pad:f32, morphWeights:vec4<f32> }; @group(1) @binding(2) var<uniform> deformation:Deformation; @group(1) @binding(3) var<storage,read> morphDeltas:array<vec4<f32>>; struct InstanceTransform { current:mat4x4<f32>, previous:mat4x4<f32> }; @group(1) @binding(4) var<storage,read> instanceTransforms:array<InstanceTransform>; @group(1) @binding(5) var<storage,read> visibleInstanceIndices:array<u32>; struct ShadowIn { @location(0) position:vec3<f32>, @location(4) joints:vec4<f32>, @location(5) weights:vec4<f32>, @builtin(vertex_index) vertexIndex:u32, @builtin(instance_index) instanceIndex:u32 }; fn morphPosition(position:vec3<f32>,vertexIndex:u32)->vec3<f32>{var result=position;let vertexCount=u32(deformation.vertexCount);for(var morph:u32=0u;morph<4u;morph=morph+1u){if(morph<u32(deformation.morphCount)){result=result+morphDeltas[morph*vertexCount+vertexIndex].xyz*deformation.morphWeights[morph];}}return result;} fn skinPosition(position:vec3<f32>,joints:vec4<f32>,weights:vec4<f32>)->vec3<f32>{if(deformation.skinEnabled<0.5){return position;}let total=weights.x+weights.y+weights.z+weights.w;if(total<=0.0001){return position;}return(jointMatrices[u32(joints.x)]*vec4<f32>(position,1.0)*weights.x+jointMatrices[u32(joints.y)]*vec4<f32>(position,1.0)*weights.y+jointMatrices[u32(joints.z)]*vec4<f32>(position,1.0)*weights.z+jointMatrices[u32(joints.w)]*vec4<f32>(position,1.0)*weights.w).xyz/total;} @vertex fn vs_shadow(input:ShadowIn)->@builtin(position) vec4<f32>{let localPosition=skinPosition(morphPosition(input.position,input.vertexIndex),input.joints,input.weights);return shadowCamera.lightViewProjection*object.world*instanceTransforms[visibleInstanceIndices[input.instanceIndex]].current*vec4<f32>(localPosition,1.0);}`;

export const VSR_SPATIAL_CULL_WGSL_V04=`struct CullCamera { viewProjection:mat4x4<f32> };
@group(0) @binding(0) var<uniform> camera:CullCamera;
struct Bounds { centerRadius:vec4<f32> };
@group(0) @binding(1) var<storage,read> bounds:array<Bounds>;
@group(0) @binding(2) var<storage,read_write> visibleIndices:array<u32>;
@group(0) @binding(3) var<storage,read_write> visibleCount:atomic<u32>;
@group(0) @binding(4) var<storage,read_write> indirectArgs:array<u32>;
fn visible(centerRadius:vec4<f32>)->bool{let clip=camera.viewProjection*vec4<f32>(centerRadius.xyz,1.0);let margin=centerRadius.w*max(max(abs(camera.viewProjection[0][0]),abs(camera.viewProjection[1][1])),1.0);return clip.w>0.0&&clip.x>=-clip.w-margin&&clip.x<=clip.w+margin&&clip.y>=-clip.w-margin&&clip.y<=clip.w+margin&&clip.z>=-margin&&clip.z<=clip.w+margin;}
@compute @workgroup_size(64) fn cs_reset(@builtin(global_invocation_id) id:vec3<u32>){if(id.x==0u){atomicStore(&visibleCount,0u);indirectArgs[1]=0u;}}
@compute @workgroup_size(64) fn cs_cull(@builtin(global_invocation_id) id:vec3<u32>){if(id.x>=arrayLength(&bounds)){return;}if(visible(bounds[id.x].centerRadius)){let destination=atomicAdd(&visibleCount,1u);visibleIndices[destination]=id.x;}}
@compute @workgroup_size(64) fn cs_finalize(@builtin(global_invocation_id) id:vec3<u32>){if(id.x==0u){indirectArgs[1]=atomicLoad(&visibleCount);}}`;

type SpatialShaderProgram = VSRSpatialFramePlan['shaders'];
const spatialShaderSourceFields = ['vertex', 'fragment', 'oitFragment', 'oitComposite', 'shadowVertex', 'toneMap', 'compute'] as const;
const builtInSpatialShaderPrograms = new Map<number, Readonly<SpatialShaderProgram>>();

function spatialShaderSourceRoot(program: Omit<SpatialShaderProgram, 'sourceRoot'>): string {
  return cryptographicHash(spatialShaderSourceFields.map(field => program[field]).filter(source => source !== undefined));
}

function builtInSpatialShaderProgram(weightedTransparency: boolean, gpuCulling: boolean): Readonly<SpatialShaderProgram> {
  const key = Number(weightedTransparency) + 2 * Number(gpuCulling);
  const existing = builtInSpatialShaderPrograms.get(key);
  if (existing) return existing;
  const sources = {
    vertex: VSR_SPATIAL_VERTEX_WGSL_V04,
    fragment: VSR_SPATIAL_FRAGMENT_WGSL_V04,
    ...(weightedTransparency ? { oitFragment: VSR_SPATIAL_OIT_FRAGMENT_WGSL_V04, oitComposite: VSR_SPATIAL_OIT_COMPOSITE_WGSL_V04 } : {}),
    shadowVertex: VSR_SPATIAL_SHADOW_WGSL_V04,
    toneMap: VSR_SPATIAL_TONEMAP_WGSL_V04,
    ...(gpuCulling ? { compute: VSR_SPATIAL_CULL_WGSL_V04 } : {}),
  };
  const program = Object.freeze({ ...sources, sourceRoot: spatialShaderSourceRoot(sources) });
  builtInSpatialShaderPrograms.set(key, program);
  return program;
}

function verifySpatialShaderSourceRoot(program: SpatialShaderProgram | undefined): boolean {
  if (!program || ![program.vertex, program.fragment, program.shadowVertex].every(source => typeof source === 'string' && source.length > 0)) return false;
  if (!spatialShaderSourceFields.every(field => program[field] === undefined || typeof program[field] === 'string')) return false;
  const builtIn = builtInSpatialShaderProgram(Boolean(program.oitFragment || program.oitComposite), Boolean(program.compute));
  const sourceRoot = spatialShaderSourceFields.every(field => program[field] === builtIn[field])
    ? builtIn.sourceRoot : spatialShaderSourceRoot(program);
  return sourceRoot === program.sourceRoot;
}

export function compileSpatialFrame(scene:VSRSpatialScene3D,options:VSRSpatialCompileOptions={}):VSRSpatialFramePlan{
  validateScene(scene);const transparencyMode=resolveSpatialTransparencyMode(options.transparencyMode),budget=resolveSpatialBudget(options),postProcess=sanitizeSpatialPostProcess(options.postProcess),baseAnimationOverrides=options.animationGraph?sampleSpatialAnimationGraph(scene,options.animationGraph):options.animationLayers?sampleSpatialAnimationLayers(scene,options.animationLayers):options.animation?sampleSpatialAnimation(scene,options.animation.clipId,options.animation.timeSeconds,options.animation.loop??true):new Map<string,VSRSpatialTransform>(),animationConstraints=options.animationConstraints??[],animationOverrides=applySpatialAnimationConstraints(scene,baseAnimationOverrides,animationConstraints),visualIntentRoot=options.visualIntentRoot??null,animationRoot=cryptographicHash({selection:options.animation??null,layers:options.animationLayers??null,graph:options.animationGraph??null,...(animationConstraints.length?{animationConstraints}:{}),...(visualIntentRoot?{visualIntentRoot}:{}),overrides:[...animationOverrides.entries()]}),camera=scene.cameras.find(entry=>entry.id===scene.activeCameraId)!,aspect=budget.width/budget.height,near=Math.max(.001,camera.near??.1),far=Math.max(near+.01,camera.far??1000),view=cameraViewMatrix(camera),projection=camera.projection==='orthographic'?orthographicMat4(camera.orthoHeight??10,aspect,near,far):perspectiveMat4(camera.fovYDeg??60,aspect,near,far),viewProjection=multiplyMat4(projection,view),cameraPos=cameraPosition(camera),streaming=scene.streaming?resolveSpatialStreaming(scene,cameraPos,options.streaming):undefined,streamedNodeIds=streaming?new Set(streaming.nodeIds):undefined,world=worldMatrices(scene,animationOverrides),meshById=new Map(scene.meshes.map(mesh=>[mesh.id,mesh])),materialById=new Map(scene.materials.map(material=>[material.id,sanitizeMaterial(material)])),skinById=new Map((scene.skins??[]).map(skin=>[skin.id,skin])),hlodSelection=resolveSpatialHLOD(scene,cameraPos,world,meshById,streamedNodeIds,budget.lodBias);
  const visiblePackets:VSRSpatialDrawPacket[]=[];let culled=0;const streamingCulledCells=streaming?scene.streaming!.cells.length-streaming.activeCellIds.length:0,hlodSuppressedNodeIds=hlodSelection?.suppressedNodeIds??new Set<string>(),hlodProxyNodeIds=hlodSelection?.proxyNodeIds??new Set<string>(),hlodSelectedProxyNodeIds=hlodSelection?.selectedProxyNodeIds??new Set<string>(),lodHistogram:Record<string,number>={};
  for(const node of scene.nodes){if(streamedNodeIds&&!streamedNodeIds.has(node.id))continue;if(hlodSuppressedNodeIds.has(node.id)||(hlodProxyNodeIds.has(node.id)&&!hlodSelectedProxyNodeIds.has(node.id)))continue;if(node.visible===false||(!node.meshId&&!node.lods?.length))continue;const matrix=world.get(node.id)!,baseMeshId=node.meshId??node.lods?.[0]?.meshId,baseMesh=baseMeshId?meshById.get(baseMeshId):undefined;if(!baseMesh){culled++;continue}const baseWorldBounds=transformBounds(meshBounds(baseMesh),matrix),distance=distance3(cameraPos,baseWorldBounds.center),selected=chooseLOD(node,distance,budget.lodBias),mesh=selected.meshId?meshById.get(selected.meshId):undefined;if(!mesh){culled++;continue}const bounds=transformBounds(meshBounds(mesh),matrix);if(!options.gpuDrivenCulling&&!sphereInFrustum(bounds,viewProjection)){culled++;continue}const materialId=node.materialId??scene.materials[0]?.id??'material:default';if(!materialById.has(materialId))materialById.set(materialId,sanitizeMaterial({id:materialId}));lodHistogram[String(selected.level)]=(lodHistogram[String(selected.level)]??0)+1;const material=materialById.get(materialId)!,textureBindings={baseColor:material.baseColorTextureId,metallicRoughness:material.metallicRoughnessTextureId,normal:material.normalTextureId,occlusion:material.occlusionTextureId,emissive:material.emissiveTextureId,lightmap:material.lightmapTextureId,reactive:material.reactiveMaskTextureId},deformation=resolveSpatialDeformation(mesh,node,skinById,world),temporalReactive=resolveSpatialTemporalReactive(node,material,deformation),instance:VSRSpatialInstance={nodeId:node.id,worldMatrix:matrix,previousWorldMatrix:options.previousWorldMatrices?.[node.id]??options.temporalHistory?.previousWorldMatrices?.[node.id]??matrix,worldBounds:bounds,distanceToCamera:distance},packetBase={nodeId:node.id,meshId:mesh.id,materialId,worldMatrix:matrix,worldBounds:bounds,distanceToCamera:distance,lodLevel:selected.level,indexCount:mesh.indices.length,castShadow:node.castShadow??true,receiveShadow:node.receiveShadow??true,temporalReactive,textureBindings,...deformation,instances:[instance],instanceCount:1};visiblePackets.push({...packetBase,packetRoot:cryptographicHash(packetBase)})}
  const groupedPackets=new Map<string,VSRSpatialDrawPacket>();for(const packet of visiblePackets){const key=cryptographicHash({meshId:packet.meshId,materialId:packet.materialId,lodLevel:packet.lodLevel,castShadow:packet.castShadow,receiveShadow:packet.receiveShadow,temporalReactive:packet.temporalReactive,textureBindings:packet.textureBindings,deformationRoot:packet.deformationRoot}),existing=groupedPackets.get(key);if(!existing){groupedPackets.set(key,packet);continue}const instances=[...packetInstances(existing),...packetInstances(packet)];existing.instances=instances;existing.instanceCount=instances.length;existing.worldBounds=mergeSpatialBounds(existing.worldBounds,packet.worldBounds);existing.distanceToCamera=Math.min(existing.distanceToCamera,packet.distanceToCamera)}const drawPackets=[...groupedPackets.values()].map(packet=>{const {packetRoot:_packetRoot,...base}=packet;return{...base,packetRoot:cryptographicHash(base)}});
  const lights=scene.lights.slice(0,budget.maxLights).map(light=>({...light,color:light.color??'#ffffff',intensity:Math.max(0,light.intensity??1),range:Math.max(.001,light.range??10)})),environment=sanitizeSpatialEnvironment(scene.environment,streaming?.activeCellIds),environmentTexture=environment.textureId?scene.textures?.find(texture=>texture.id===environment.textureId):undefined;if(environmentTexture)environment.mipLevelCount=textureLevelCount(environmentTexture);
  const transparentDraws=drawPackets.filter(packet=>(materialById.get(packet.materialId)?.alphaMode??'OPAQUE')==='BLEND').length,hasOit=transparencyMode==='weighted-blended-oit'&&transparentDraws>0,shadowCasterCount=drawPackets.reduce((sum,packet)=>sum+(packet.castShadow?packetInstanceCount(packet):0),0),passes:VSRSpatialRenderPass[]=[];if(budget.shadows&&lights.some(light=>light.kind==='directional'&&light.castShadow)&&shadowCasterCount)passes.push({id:'shadow-depth',kind:'shadow-depth',dependsOn:[],resourceIds:['shadow-depth']});passes.push({id:'scene-depth-color',kind:'scene-depth-color',dependsOn:passes.length?['shadow-depth']:[],resourceIds:['scene-color','scene-depth','reactive-mask','temporal-velocity',...(passes.length?['shadow-depth']:[])]},{id:'tone-map',kind:'tone-map',dependsOn:['scene-depth-color'],resourceIds:['scene-color','reactive-mask','temporal-velocity','temporal-velocity-history','present-color']});
  if(hasOit){passes.pop();passes.push({id:'transparent-oit',kind:'transparent-oit',dependsOn:['scene-depth-color'],resourceIds:['scene-depth','oit-accumulation','oit-revealage','oit-reactive','oit-velocity']},{id:'oit-composite',kind:'oit-composite',dependsOn:['transparent-oit'],resourceIds:['scene-color','reactive-mask','temporal-velocity','oit-accumulation','oit-revealage','oit-reactive','oit-velocity','resolved-color','resolved-reactive','resolved-velocity']},{id:'tone-map',kind:'tone-map',dependsOn:['oit-composite'],resourceIds:['resolved-color','resolved-reactive','resolved-velocity','temporal-velocity-history','present-color']})}
  const resources:VSRSpatialGPUResource[]=[],activeSkinIds=new Set(drawPackets.map(packet=>packet.skinId).filter((id):id is string=>Boolean(id)));for(const mesh of scene.meshes){const vertexCount=mesh.positions.length/3;resources.push({id:`mesh:${mesh.id}:vertices`,kind:'vertex-buffer',byteLength:vertexCount*18*4,resourceRoot:cryptographicHash({positions:mesh.positions,normals:mesh.normals??calculateMeshNormals(mesh),uvs:mesh.uvs??[],uvs1:mesh.uvs1??[],jointIndices:mesh.jointIndices??[],jointWeights:mesh.jointWeights??[],morphTargets:mesh.morphTargets??[]})},{id:`mesh:${mesh.id}:indices`,kind:'index-buffer',byteLength:mesh.indices.length*4,resourceRoot:cryptographicHash(mesh.indices)});if(mesh.morphTargets?.length)resources.push({id:`mesh:${mesh.id}:morphs`,kind:'morph-buffer',byteLength:mesh.morphTargets.length*vertexCount*4*4,resourceRoot:cryptographicHash(mesh.morphTargets)})}for(const skin of scene.skins??[])if(activeSkinIds.has(skin.id))resources.push({id:`skin:${skin.id}:joints`,kind:'joint-buffer',byteLength:skin.joints.length*64,resourceRoot:cryptographicHash(skin)});for(const packet of drawPackets){const instanceCount=packetInstanceCount(packet);resources.push({id:`instances:${packet.nodeId}`,kind:'instance-buffer',byteLength:instanceCount*64,resourceRoot:cryptographicHash(packetInstances(packet))});if(options.gpuDrivenCulling)resources.push({id:`indirect:${packet.nodeId}`,kind:'indirect-buffer',byteLength:20,format:'draw-indexed-indirect',resourceRoot:cryptographicHash(packSpatialIndirectDrawCommand(packet))},{id:`culling-bounds:${packet.nodeId}`,kind:'culling-bounds-buffer',byteLength:instanceCount*16,format:'vec4-center-radius',resourceRoot:cryptographicHash(packSpatialInstanceBoundsBuffer(packet))},{id:`visible-indices:${packet.nodeId}`,kind:'visible-index-buffer',byteLength:instanceCount*4,format:'u32',resourceRoot:cryptographicHash(packSpatialVisibleInstanceIndices(packet))},{id:`culling-counter:${packet.nodeId}`,kind:'culling-counter-buffer',byteLength:4,format:'atomic-u32',resourceRoot:cryptographicHash({packet:packet.nodeId,kind:'visible-counter'})})}for(const texture of scene.textures??[])resources.push({id:`texture:${texture.id}`,kind:'texture-2d',byteLength:textureByteLength(texture),format:'rgba8unorm',mipLevelCount:textureLevelCount(texture),resourceRoot:cryptographicHash(texture)});resources.push({id:'materials',kind:'material-buffer',byteLength:materialById.size*96,resourceRoot:cryptographicHash([...materialById.values()])},{id:'lights',kind:'light-buffer',byteLength:packSpatialLightBuffer(lights).byteLength,resourceRoot:cryptographicHash(lights)},{id:'environment-probes',kind:'environment-probe-buffer',byteLength:packSpatialEnvironmentProbeBuffer(environment).byteLength,format:'position-radius-diffuse-specular',resourceRoot:cryptographicHash({probes:environment.probes??[],irradianceBakeRoot:environment.irradianceBakeRoot??null})},{id:'post-process',kind:'post-process-buffer',byteLength:96,format:'exposure-contrast-saturation-vignette-bloom-dof-temporal-clamp-ssao-ssgi-reactive-luminance',resourceRoot:cryptographicHash(postProcess)},{id:'temporal-camera',kind:'temporal-uniform-buffer',byteLength:128,format:'current-inverse-previous-view-projection',resourceRoot:cryptographicHash({current:viewProjection,previous:options.temporalHistory?.viewProjectionMatrix??viewProjection})},{id:'temporal-history',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({historyRoot:options.temporalHistory?.root??'0'.repeat(64),depthRoot:cryptographicHash(options.temporalHistory?.depth?Array.from(options.temporalHistory.depth,value=>Number.isFinite(value)?value:null):[]),viewProjectionMatrix:options.temporalHistory?.viewProjectionMatrix??null,width:budget.width,height:budget.height})},{id:'temporal-depth-history',kind:'color-texture',byteLength:budget.width*budget.height*4,format:'r32float',resourceRoot:cryptographicHash({historyRoot:options.temporalHistory?.root??'0'.repeat(64),depthRoot:cryptographicHash(options.temporalHistory?.depth?Array.from(options.temporalHistory.depth,value=>Number.isFinite(value)?value:null):[]),width:budget.width,height:budget.height})},{id:'scene-depth',kind:'depth-texture',byteLength:budget.width*budget.height*4,format:'depth32float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'depth32float'})},{id:'scene-color',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float'})},{id:'reactive-mask',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'authored-reactive-mask'})},{id:'present-color',kind:'color-texture',byteLength:budget.width*budget.height*4,format:'bgra8unorm',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'bgra8unorm'})});if(passes.some(pass=>pass.id==='shadow-depth'))resources.push({id:'shadow-depth',kind:'shadow-texture',byteLength:budget.shadowMapSize**2*4,format:'depth32float',resourceRoot:cryptographicHash({size:budget.shadowMapSize,format:'depth32float'})});
   if(hasOit)resources.push({id:'oit-accumulation',kind:'oit-accumulation-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'weighted-accumulation'})},{id:'oit-revealage',kind:'oit-revealage-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'revealage'})},{id:'oit-reactive',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'oit-reactive-mask'})},{id:'resolved-color',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'oit-resolved'})},{id:'resolved-reactive',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'oit-resolved-reactive-mask'})},{id:'oit-velocity',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'oit-velocity'})},{id:'resolved-velocity',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'oit-resolved-velocity'})});
   resources.push({id:'environment-volume',kind:'environment-volume-buffer',byteLength:packSpatialIrradianceVolumeFieldBuffer(environment).byteLength,format:'multi-volume-bounds-grid-trilinear-diffuse-specular',resourceRoot:cryptographicHash({irradianceVolume:environment.irradianceVolume??null,irradianceVolumeBakeRoot:environment.irradianceVolumeBakeRoot??null,irradianceVolumeField:environment.irradianceVolumeField??null,irradianceVolumeFieldRoot:environment.irradianceVolumeFieldRoot??null})});
   for(const resource of resources)if(resource.kind==='instance-buffer')resource.byteLength*=2;
   resources.push({id:'temporal-velocity',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({width:budget.width,height:budget.height,format:'rgba16float',role:'temporal-velocity'})},{id:'temporal-velocity-history',kind:'color-texture',byteLength:budget.width*budget.height*8,format:'rgba16float',resourceRoot:cryptographicHash({historyRoot:options.temporalHistory?.root??'0'.repeat(64),velocityRoot:cryptographicHash(options.temporalHistory?.velocity?[...options.temporalHistory.velocity]:[]),width:budget.width,height:budget.height,format:'rgba16float',role:'temporal-velocity-history'})});
   const sourceRealityRoot=cryptographicHash({format:scene.format,sceneId:scene.sceneId,reality:scene.reality??null}),geometryRoot=cryptographicHash(scene.meshes.map(mesh=>({id:mesh.id,positions:mesh.positions,normals:mesh.normals??null,uvs:mesh.uvs??null,uvs1:mesh.uvs1??null,indices:mesh.indices,jointIndices:mesh.jointIndices??null,jointWeights:mesh.jointWeights??null,morphTargets:mesh.morphTargets??null}))),materialRoot=cryptographicHash([...materialById.values()]),textureRoot=cryptographicHash(scene.textures??[]),environmentRoot=cryptographicHash(environment),temporalRoot=cryptographicHash({blend:postProcess.temporalBlend,reset:postProcess.temporalReset,neighborhoodClamp:postProcess.temporalClamp,reactive:postProcess.temporalReactive,reactiveThreshold:postProcess.temporalReactiveThreshold,historyRoot:options.temporalHistory?.root??'0'.repeat(64),historyViewProjectionMatrix:options.temporalHistory?.viewProjectionMatrix??null}),commandRoot=cryptographicHash({drawPackets,passes,lights,budget,postProcess,textureRoot,environmentRoot,temporalRoot,animationRoot,streaming:streaming??null,gpuDrivenCulling:Boolean(options.gpuDrivenCulling),assetStreaming:options.assetStreaming??null,...(hlodSelection?{hlod:hlodSelection.resolution}: {})});
  const shaders = { ...builtInSpatialShaderProgram(hasOit, Boolean(options.gpuDrivenCulling)) };
  const stats:VSRSpatialFrameStats={meshCount:scene.meshes.length,nodeCount:scene.nodes.length,textureCount:(scene.textures??[]).length,materialTextureBindings:drawPackets.reduce((sum,packet)=>sum+Object.values(packet.textureBindings).filter(Boolean).length,0),animationClipCount:(scene.animations??[]).length,visibleDraws:drawPackets.length,transparentDraws,visibleInstances:visiblePackets.length,instancedDraws:drawPackets.filter(packet=>packetInstanceCount(packet)>1).length,gpuDrivenDraws:options.gpuDrivenCulling?drawPackets.length:0,activeCells:streaming?.activeCellIds.length??0,streamedNodes:streaming?.nodeIds.length??scene.nodes.length,streamingCulledCells,culledDraws:culled,triangleCount:drawPackets.reduce((sum,packet)=>sum+packet.indexCount/3*packetInstanceCount(packet),0),lightCount:lights.length,shadowCasterCount,skinnedDraws:drawPackets.reduce((sum,packet)=>sum+(packet.skinId?packetInstanceCount(packet):0),0),morphedDraws:drawPackets.reduce((sum,packet)=>sum+(packet.morphWeights.some(weight=>Math.abs(weight)>EPS)?packetInstanceCount(packet):0),0),lodHistogram,...(hlodSelection?{hlodProxyDraws:hlodSelectedProxyNodeIds.size,hlodSuppressedNodes:hlodSuppressedNodeIds.size}: {})};const base={format:VSR_SPATIAL_FRAME_FORMAT,version:VSR_SPATIAL_REALITY_VERSION,sceneId:scene.sceneId,viewport:{width:budget.width,height:budget.height},budget,camera:{id:camera.id,viewMatrix:view,projectionMatrix:projection,viewProjectionMatrix:viewProjection,position:cameraPos},environment,postProcess,transparencyMode,drawPackets,lights,passes,resources,shaders,stats,sourceRealityRoot,geometryRoot,materialRoot,textureRoot,animationRoot,environmentRoot,temporalRoot,...(streaming?{streaming}:{}),...(hlodSelection?{hlod:hlodSelection.resolution}:{}),...(options.gpuDrivenCulling?{gpuDrivenCulling:true}:{}),...(options.assetStreaming?{assetStreaming:options.assetStreaming}:{}),...(visualIntentRoot?{visualIntentRoot}:{}),commandRoot};return{...base,frameRoot:cryptographicHash(base)}
}

export function verifySpatialFrame(plan:VSRSpatialFramePlan):VSRSpatialFrameVerification{
  const diagnostics:string[]=[];
  if(plan.format!==VSR_SPATIAL_FRAME_FORMAT)diagnostics.push('frame format mismatch');
  if(!verifySpatialShaderSourceRoot(plan.shaders))diagnostics.push('shader source root mismatch');
  if(plan.streaming){const {root,...streamingBase}=plan.streaming;if(cryptographicHash(streamingBase)!==root)diagnostics.push('streaming root mismatch')}
  if(plan.hlod){const {root,...hlodBase}=plan.hlod;if(cryptographicHash(hlodBase)!==root)diagnostics.push('HLOD root mismatch')}
  if(plan.assetStreaming){const {root,...assetStreamingBase}=plan.assetStreaming;if(cryptographicHash(assetStreamingBase)!==root)diagnostics.push('asset streaming root mismatch')}
  if(plan.environment.irradianceVolumeField){const verification=verifySpatialIrradianceVolumeField(plan.environment.irradianceVolumeField);if(!verification.ok)diagnostics.push(...verification.diagnostics.map(diagnostic=>`environment irradiance volume field: ${diagnostic}`));if(plan.environment.irradianceVolumeFieldRoot!==plan.environment.irradianceVolumeField.root)diagnostics.push('environment irradiance volume field root mismatch')}
  const resourceIds=new Set(plan.resources.map(resource=>resource.id));
  for(const pass of plan.passes){for(const dep of pass.dependsOn)if(!plan.passes.some(candidate=>candidate.id===dep))diagnostics.push(`pass ${pass.id} missing dependency ${dep}`);for(const id of pass.resourceIds)if(!resourceIds.has(id))diagnostics.push(`pass ${pass.id} missing resource ${id}`)}
  for(const packet of plan.drawPackets){const instances=packetInstances(packet);if(packet.instanceCount!==undefined&&packet.instanceCount!==instances.length)diagnostics.push(`draw packet ${packet.nodeId} instance count mismatch`);if(!instances.length)diagnostics.push(`draw packet ${packet.nodeId} has no instances`);const {packetRoot,...base}=packet;if(cryptographicHash(base)!==packetRoot)diagnostics.push(`draw packet ${packet.nodeId} root mismatch`)}
  const commandRoot=cryptographicHash({drawPackets:plan.drawPackets,passes:plan.passes,lights:plan.lights,budget:plan.budget,postProcess:plan.postProcess,textureRoot:plan.textureRoot,environmentRoot:plan.environmentRoot,temporalRoot:plan.temporalRoot,animationRoot:plan.animationRoot,streaming:plan.streaming??null,gpuDrivenCulling:Boolean(plan.gpuDrivenCulling),assetStreaming:plan.assetStreaming??null,...(plan.hlod?{hlod:plan.hlod}: {})});
  if(commandRoot!==plan.commandRoot)diagnostics.push('command root mismatch');
  const {frameRoot,...base}=plan;if(cryptographicHash(base)!==frameRoot)diagnostics.push('frame root mismatch');
  return{ok:diagnostics.length===0,diagnostics}
}

interface SpatialMotionVector {x:number;y:number;previousDepth:number;alpha:number}
interface SpatialVertexVaryings {world:Vec3;normal:Vec3;uv:Vec2;lightmapUv:Vec2}
interface ClipVertex extends SpatialVertexVaryings {clip:Vec4;previousClip:Vec4}
interface ScreenVertex extends SpatialVertexVaryings {x:number;y:number;depth:number;invW:number;motion:SpatialMotionVector}
interface ShadowContext {size:number;depth:Float32Array;viewProjection:Mat4;bias:number}
function materialColor(color:string):Vec3{const parsed=parseColor(color);return[parsed[0]/255,parsed[1]/255,parsed[2]/255]}
const mix3=(a:Vec3,b:Vec3,t:number):Vec3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mul3=(a:Vec3,b:Vec3):Vec3=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
export function distributionGGX(nDotH:number,roughness:number):number{const a=Math.max(.04,roughness)**2,a2=a*a,d=nDotH*nDotH*(a2-1)+1;return a2/Math.max(Math.PI*d*d,1e-9)}
export function geometrySchlickGGX(nDotV:number,roughness:number):number{const r=Math.max(.04,roughness)+1,k=r*r/8;return nDotV/Math.max(nDotV*(1-k)+k,1e-9)}
export function geometrySmith(nDotV:number,nDotL:number,roughness:number):number{return geometrySchlickGGX(nDotV,roughness)*geometrySchlickGGX(nDotL,roughness)}
export function fresnelSchlick(cosTheta:number,f0:Vec3):Vec3{const factor=Math.pow(clamp(1-cosTheta,0,1),5);return[f0[0]+(1-f0[0])*factor,f0[1]+(1-f0[1])*factor,f0[2]+(1-f0[2])*factor]}
export interface VSRPBRLightingInput{baseColor:Vec3;metallic:number;roughness:number;ior:number;clearcoat:number;clearcoatRoughness:number;normal:Vec3;view:Vec3;light:Vec3;radiance:Vec3}
export function evaluatePBRLighting(input:VSRPBRLightingInput):Vec3{const n=normalize3(input.normal),v=normalize3(input.view),l=normalize3(input.light),h=normalize3(add3(v,l)),nDotL=Math.max(0,dot3(n,l)),nDotV=Math.max(.0001,dot3(n,v)),nDotH=Math.max(0,dot3(n,h)),vDotH=Math.max(0,dot3(v,h)),metallic=clamp(input.metallic,0,1),roughness=clamp(input.roughness,.04,1),dielectric=Math.pow((clamp(input.ior,1,2.5)-1)/(clamp(input.ior,1,2.5)+1),2),f0=mix3([dielectric,dielectric,dielectric],input.baseColor,metallic),f=fresnelSchlick(vDotH,f0),d=distributionGGX(nDotH,roughness),g=geometrySmith(nDotV,nDotL,roughness),specular=scale3(f,d*g/Math.max(4*nDotV*nDotL,.0001)),kd=scale3([1-f[0],1-f[1],1-f[2]],1-metallic),diffuse=scale3(mul3(kd,input.baseColor),1/Math.PI),coatRoughness=clamp(input.clearcoatRoughness,.04,1),coatF=fresnelSchlick(vDotH,[.04,.04,.04]),coat=scale3(coatF,distributionGGX(nDotH,coatRoughness)*geometrySmith(nDotV,nDotL,coatRoughness)/Math.max(4*nDotV*nDotL,.0001)*clamp(input.clearcoat,0,1));return scale3(mul3(add3(add3(diffuse,specular),coat),input.radiance),nDotL)}
function linearToSrgb(value:number):number{return value<=.0031308?12.92*value:1.055*Math.pow(value,1/2.4)-.055}
function aces(value:number):number{const a=2.51,b=.03,c=2.43,d=.59,e=.14;return clamp((value*(a*value+b))/(value*(c*value+d)+e),0,1)}
export function weightedTransparencyWeight(depth:number):number{return clamp(.03/(.00001+Math.pow(Math.abs(depth),4)),.01,3000)}
function edge(a:ScreenVertex,b:ScreenVertex,x:number,y:number):number{return(x-a.x)*(b.y-a.y)-(y-a.y)*(b.x-a.x)}
function projectClipVertex(position:Vec3, normal:Vec3, uv:Vec2, world:Mat4, viewProjection:Mat4,
  lightmapUv:Vec2 = [0,0], previousWorld:Mat4 = world, previousViewProjection:Mat4 = viewProjection):ClipVertex {
  const local:Vec4 = [...position,1];
  const world4 = transformVec4(world,local);
  return {
    clip: transformVec4(viewProjection,world4),
    previousClip: transformVec4(previousViewProjection,transformVec4(previousWorld,local)),
    world: [world4[0],world4[1],world4[2]], normal: transformDirection3(world,normal), uv, lightmapUv,
  };
}
function screenVertex(vertex:ClipVertex, width:number, height:number):ScreenVertex {
  const {clip,previousClip,world,normal,uv,lightmapUv} = vertex;
  const invW=1/clip[3],ndcX=clip[0]*invW,ndcY=clip[1]*invW,ndcZ=clip[2]*invW;
  const previousInvW=Math.abs(previousClip[3])>EPS?1/previousClip[3]:0;
  const previousNdcX=previousClip[0]*previousInvW,previousNdcY=previousClip[1]*previousInvW;
  return {
    x:(ndcX*.5+.5)*(width-1), y:(1-(ndcY*.5+.5))*(height-1), depth:ndcZ*.5+.5,
    world,normal,uv,lightmapUv,invW,
    motion:{x:ndcX-previousNdcX,y:ndcY-previousNdcY,previousDepth:previousClip[2]*previousInvW*.5+.5,alpha:previousInvW>0?1:0},
  };
}
function projectVertex(position:Vec3, normal:Vec3, uv:Vec2, world:Mat4, viewProjection:Mat4,width:number,height:number):ScreenVertex|null {
  const vertex=projectClipVertex(position,normal,uv,world,viewProjection);
  return vertex.clip[3]<=EPS?null:screenVertex(vertex,width,height);
}
function nearPlaneIntersection(a:ClipVertex, b:ClipVertex, t:number):ClipVertex {
  const mix4 = (from:Vec4,to:Vec4):Vec4 => [
    from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t,
    from[2]+(to[2]-from[2])*t,from[3]+(to[3]-from[3])*t,
  ];
  const mix2 = (from:Vec2,to:Vec2):Vec2 => [from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t];
  const clip=mix4(a.clip,b.clip);
  clip[2]=-clip[3];
  return {
    clip, previousClip:mix4(a.previousClip,b.previousClip),
    world:mix3(a.world,b.world,t), normal:mix3(a.normal,b.normal,t), uv:mix2(a.uv,b.uv), lightmapUv:mix2(a.lightmapUv,b.lightmapUv),
  };
}
function clipCameraNearPlane(vertices:ClipVertex[]):ClipVertex[] {
  // The projection matrices map the camera near plane to z = -w.
  const distances=vertices.map(({clip})=>clip[2]+clip[3]);
  if(distances.every(distance=>distance>=-EPS))return vertices;
  const clipped:ClipVertex[]=[];
  for(const [index,vertex] of vertices.entries()) {
    const previous=(index+vertices.length-1)%vertices.length;
    const distance=distances[index]!,previousDistance=distances[previous]!;
    const inside=distance>=-EPS,previousInside=previousDistance>=-EPS;
    if(inside!==previousInside) {
      const t=clamp(previousDistance/(previousDistance-distance),0,1);
      clipped.push(nearPlaneIntersection(vertices[previous]!,vertex,t));
    }
    if(inside)clipped.push(vertex);
  }
  return clipped;
}
export interface VSRSpatialShadowCamera {size:number;viewProjection:Mat4;bias:number}
export function resolveSpatialShadowCamera(plan:VSRSpatialFramePlan):VSRSpatialShadowCamera|undefined{const light=plan.lights.find(entry=>entry.kind==='directional'&&entry.castShadow),packets=plan.drawPackets.filter(packet=>packet.castShadow);if(!plan.budget.shadows||!light||!packets.length)return undefined;let min:Vec3=[Infinity,Infinity,Infinity],max:Vec3=[-Infinity,-Infinity,-Infinity];for(const packet of packets)for(const instance of packetInstances(packet)){min=[Math.min(min[0],instance.worldBounds.min[0]),Math.min(min[1],instance.worldBounds.min[1]),Math.min(min[2],instance.worldBounds.min[2])];max=[Math.max(max[0],instance.worldBounds.max[0]),Math.max(max[1],instance.worldBounds.max[1]),Math.max(max[2],instance.worldBounds.max[2])]}const center:Vec3=[(min[0]+max[0])/2,(min[1]+max[1])/2,(min[2]+max[2])/2],radius=Math.max(1,distance3(min,max)/2),direction=normalize3(light.direction??[-.5,-1,-.35]),eye=sub3(center,scale3(direction,radius*2.5)),view=lookAtMat4(eye,center,[0,1,0]),projection=orthographicMat4(radius*2.4,1,.01,radius*6);return{size:plan.budget.shadowMapSize,viewProjection:multiplyMat4(projection,view),bias:.0025}}
function buildShadow(scene:VSRSpatialScene3D,plan:VSRSpatialFramePlan,meshById:Map<string,VSRSpatialMesh>):ShadowContext|undefined{const camera=resolveSpatialShadowCamera(plan);if(!camera)return undefined;const depth=new Float32Array(camera.size*camera.size);depth.fill(Infinity);for(const packet of plan.drawPackets.filter(entry=>entry.castShadow))for(const instance of packetInstances(packet)){const mesh=deformSpatialMesh(meshById.get(packet.meshId)!,packet);for(let i=0;i<mesh.indices.length;i+=3){const vertices=[] as ScreenVertex[];for(const index of [mesh.indices[i]!,mesh.indices[i+1]!,mesh.indices[i+2]!]){const base=index*3,v=projectVertex([mesh.positions[base]!,mesh.positions[base+1]!,mesh.positions[base+2]!],[0,1,0],[0,0],instance.worldMatrix,camera.viewProjection,camera.size,camera.size);if(v)vertices.push(v)}if(vertices.length!==3)continue;const [a,b,c]=vertices as [ScreenVertex,ScreenVertex,ScreenVertex],area=edge(a,b,c.x,c.y);if(Math.abs(area)<EPS)continue;const minX=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),maxX=Math.min(camera.size-1,Math.ceil(Math.max(a.x,b.x,c.x))),minY=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),maxY=Math.min(camera.size-1,Math.ceil(Math.max(a.y,b.y,c.y)));for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const px=x+.5,py=y+.5,w0=edge(b,c,px,py)/area,w1=edge(c,a,px,py)/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const z=w0*a.depth+w1*b.depth+w2*c.depth,idx=y*camera.size+x;if(z<depth[idx]!)depth[idx]=z}}}return{size:camera.size,depth,viewProjection:camera.viewProjection,bias:camera.bias}}
function shadowFactor(context:ShadowContext|undefined,world:Vec3):number{if(!context)return 1;const clip=transformVec4(context.viewProjection,[...world,1]);if(clip[3]<=0)return 1;const x=(clip[0]/clip[3]*.5+.5)*(context.size-1),y=(1-(clip[1]/clip[3]*.5+.5))*(context.size-1),z=clip[2]/clip[3]*.5+.5;if(x<0||y<0||x>=context.size||y>=context.size)return 1;let lit=0,samples=0;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const sx=Math.max(0,Math.min(context.size-1,Math.round(x)+ox)),sy=Math.max(0,Math.min(context.size-1,Math.round(y)+oy)),stored=context.depth[sy*context.size+sx]!;lit+=z-context.bias<=stored?1:.2;samples++}return lit/samples}
function textureTexel(texture:VSRSpatialTextureLevel,x:number,y:number,colorSpace:'srgb'|'linear'):Vec4{
  const ix=Math.max(0,Math.min(texture.width-1,x)),iy=Math.max(0,Math.min(texture.height-1,y)),index=(iy*texture.width+ix)*4,toLinear=(value:number):number=>colorSpace==='linear'?value:Math.pow(value,2.2);
  return[toLinear((texture.pixels[index]??255)/255),toLinear((texture.pixels[index+1]??255)/255),toLinear((texture.pixels[index+2]??255)/255),(texture.pixels[index+3]??255)/255]
}
export function sampleSpatialTexture(texture:VSRSpatialTextureLevel,uv:Vec2,colorSpace:texturespace=texture.colorSpace??'srgb'):Vec4{
  const wrap=(value:number,mode:'repeat'|'clamp'):number=>mode==='repeat'?((value%1)+1)%1:clamp(value,0,1),u=wrap(uv[0],texture.wrapU??'repeat'),v=wrap(uv[1],texture.wrapV??'repeat'),fx=u*(texture.width-1),fy=(1-v)*(texture.height-1);
  if((texture.filter??'nearest')==='nearest')return textureTexel(texture,Math.round(fx),Math.round(fy),colorSpace);
  const x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(texture.width-1,x0+1),y1=Math.min(texture.height-1,y0+1),tx=fx-x0,ty=fy-y0;
  const a=textureTexel(texture,x0,y0,colorSpace),b=textureTexel(texture,x1,y0,colorSpace),c=textureTexel(texture,x0,y1,colorSpace),d=textureTexel(texture,x1,y1,colorSpace),mix=(p:number,q:number,t:number)=>p+(q-p)*t;
  return[0,1,2,3].map(channel=>mix(mix(a[channel]!,b[channel]!,tx),mix(c[channel]!,d[channel]!,tx),ty)) as Vec4
}
export function spatialEnvironmentUV(direction:Vec3):Vec2{const d=normalize3(direction);return[.5+Math.atan2(d[2],d[0])/(Math.PI*2),.5+Math.asin(clamp(d[1],-1,1))/Math.PI]}
export function sampleSpatialEnvironment(texture:VSRSpatialTexture,direction:Vec3,roughness=0):Vec3{const maxMip=texture.mipmaps?.length??0,level=Math.min(maxMip,Math.max(0,Math.round(clamp(roughness,0,1)*maxMip))),mip=level>0?texture.mipmaps![level-1]:undefined,sampled:VSRSpatialTextureLevel=mip?{...texture,...mip,mipmaps:undefined}:texture,sample=sampleSpatialTexture({...sampled,wrapU:sampled.wrapU??texture.wrapU??'repeat',wrapV:sampled.wrapV??texture.wrapV??'clamp'},spatialEnvironmentUV(direction));return[sample[0],sample[1],sample[2]]}
export function sampleSpatialEnvironmentProbes(environment:VSRSpatialEnvironment|VSRSpatialResolvedEnvironment|undefined,worldPosition:Vec3,fallbackDiffuse:Vec3,fallbackSpecular:Vec3):{diffuse:Vec3;specular:Vec3}{const volume=environment?.irradianceVolumeField?sampleSpatialIrradianceVolumeField(environment.irradianceVolumeField,worldPosition,fallbackDiffuse,fallbackSpecular):sampleSpatialIrradianceVolume(environment?.irradianceVolume,worldPosition,fallbackDiffuse,fallbackSpecular),probes=environment?.probes??[];if(!probes.length)return volume;let total=0,diffuseWeighted:Vec3=[0,0,0],specularWeighted:Vec3=[0,0,0];for(const probe of probes.slice(0,8)){const influence=clamp(1-distance3(worldPosition,probe.position)/Math.max(.01,probe.radius),0,1),intensity=Number.isFinite(probe.intensity)?clamp(probe.intensity??1,0,32):1;if(influence<=EPS||intensity<=EPS)continue;const weight=influence*intensity;total+=influence;diffuseWeighted=add3(diffuseWeighted,scale3(materialColor(probe.diffuseColor??environment?.diffuseColor??'#000000'),weight));specularWeighted=add3(specularWeighted,scale3(materialColor(probe.specularColor??environment?.specularColor??'#000000'),weight))}if(total<=EPS)return volume;const blend=clamp(total,0,1),diffuse=scale3(diffuseWeighted,1/Math.max(total,EPS)),specular=scale3(specularWeighted,1/Math.max(total,EPS));return{diffuse:mix3(volume.diffuse,diffuse,blend),specular:mix3(volume.specular,specular,blend)}}
export function spatialIrradianceVolumeSampleCount(environment:VSRSpatialResolvedEnvironment|undefined):number{return environment?.irradianceVolumeField?.volumes.reduce((sum,entry)=>sum+entry.volume.samples.length,0)??environment?.irradianceVolume?.samples.length??0}
type texturespace='srgb'|'linear';
interface SampledSpatialMaterial{baseColor:Vec3;metallic:number;roughness:number;emissive:Vec3;lightmap:Vec3;occlusion:number;normal:Vec3;opacity:number;reactive:number;discarded:boolean}
function triangleTangentFrame(a:ScreenVertex,b:ScreenVertex,c:ScreenVertex,normal:Vec3):{tangent:Vec3;bitangent:Vec3}{
  const edge1=sub3(b.world,a.world),edge2=sub3(c.world,a.world),du1=b.uv[0]-a.uv[0],dv1=b.uv[1]-a.uv[1],du2=c.uv[0]-a.uv[0],dv2=c.uv[1]-a.uv[1],det=du1*dv2-du2*dv1;
  if(Math.abs(det)<EPS){const axis=Math.abs(normal[1])<.95?[0,1,0] as Vec3:[1,0,0] as Vec3,tangent=normalize3(cross3(axis,normal));return{tangent,bitangent:normalize3(cross3(normal,tangent))}}
  const inv=1/det,tangent=normalize3(sub3(scale3(edge1,dv2*inv),scale3(edge2,dv1*inv))),bitangent=normalize3(sub3(scale3(edge2,du1*inv),scale3(edge1,du2*inv)));
  return{tangent,bitangent}
}
function prepareSpatialReferenceMaterial(material:VSRSpatialMaterial,textures:Map<string,VSRSpatialTexture>){
  const values=sanitizeMaterial(material);
  const textureFor=(id:string|undefined)=>id?textures.get(id):undefined;
  return {
    ...values,
    baseFactor:materialColor(values.baseColor),
    emissiveFactor:materialColor(values.emissive),
    baseTexture:textureFor(values.baseColorTextureId),
    metallicRoughnessTexture:textureFor(values.metallicRoughnessTextureId),
    occlusionTexture:textureFor(values.occlusionTextureId),
    emissiveTexture:textureFor(values.emissiveTextureId),
    normalTexture:textureFor(values.normalTextureId),
    lightmapTexture:textureFor(values.lightmapTextureId),
    reactiveTexture:textureFor(values.reactiveMaskTextureId),
  };
}
type SpatialReferenceMaterial=ReturnType<typeof prepareSpatialReferenceMaterial>;
function sampleSpatialMaterial(m:SpatialReferenceMaterial,uv:Vec2,lightmapUv:Vec2,geometricNormal:Vec3,tangent:Vec3,bitangent:Vec3):SampledSpatialMaterial{
  const baseSample=m.baseTexture?sampleSpatialTexture(m.baseTexture,uv,'srgb'):[1,1,1,1] as Vec4;
  let metallic=m.metallic,roughness=m.roughness;
  if(m.metallicRoughnessTexture){
    const sample=sampleSpatialTexture(m.metallicRoughnessTexture,uv,'linear');
    roughness=clamp(roughness*sample[1],.04,1);
    metallic=clamp(metallic*sample[2],0,1);
  }
  const occlusion=m.occlusionTexture?1-m.occlusionStrength*(1-sampleSpatialTexture(m.occlusionTexture,uv,'linear')[0]):1;
  const emissiveSample=m.emissiveTexture?sampleSpatialTexture(m.emissiveTexture,uv,'srgb'):[1,1,1,1] as Vec4;
  let normal=normalize3(geometricNormal);
  if(m.normalTexture){
    const sample=sampleSpatialTexture(m.normalTexture,uv,'linear');
    const local=normalize3([(sample[0]*2-1)*m.normalScale,(sample[1]*2-1)*m.normalScale,sample[2]*2-1]);
    normal=normalize3(add3(add3(scale3(tangent,local[0]),scale3(bitangent,local[1])),scale3(normal,local[2])));
  }
  const lightmapSample=m.lightmapTexture?sampleSpatialTexture(m.lightmapTexture,m.lightmapUvSet===1?lightmapUv:uv,'linear'):[0,0,0,1] as Vec4;
  const reactiveSample=m.reactiveTexture?sampleSpatialTexture(m.reactiveTexture,uv,'linear'):[0,0,0,1] as Vec4;
  const opacity=clamp(m.opacity*baseSample[3],0,1),discarded=m.alphaMode==='MASK'&&opacity<m.alphaCutoff;
  return{baseColor:mul3(m.baseFactor,[baseSample[0],baseSample[1],baseSample[2]]),metallic,roughness,emissive:scale3(mul3(m.emissiveFactor,[emissiveSample[0],emissiveSample[1],emissiveSample[2]]),m.emissiveStrength),lightmap:scale3([lightmapSample[0],lightmapSample[1],lightmapSample[2]],m.lightmapIntensity),occlusion,normal,opacity:m.alphaMode==='MASK'?1:opacity,reactive:clamp(Math.max(m.temporalReactive,reactiveSample[0]??0),0,1),discarded}
}
function prepareSpatialReferenceLighting(plan:VSRSpatialFramePlan,textures:Map<string,VSRSpatialTexture>){
  const environment=plan.environment;
  const environmentTexture=environment.textureId?textures.get(environment.textureId):undefined;
  const lights=plan.lights.map(light=>({
    kind:light.kind,
    castShadow:light.castShadow,
    color:materialColor(light.color??'#ffffff'),
    intensity:Math.max(0,light.intensity??1),
    direction:light.kind==='directional'?normalize3(scale3(light.direction??[-.4,-1,-.3],-1)):undefined,
    position:light.position??[0,2,0] as Vec3,
    range:Math.max(.001,light.range??10),
  }));
  return {environment,environmentTexture,lights,
    diffuseColor:materialColor(environment.diffuseColor),
    specularColor:materialColor(environment.specularColor)};
}
type SpatialReferenceLighting=ReturnType<typeof prepareSpatialReferenceLighting>;
function shade(m:SpatialReferenceMaterial,sample:SampledSpatialMaterial,world:Vec3,camera:Vec3,lighting:SpatialReferenceLighting,shadow:ShadowContext|undefined,receiveShadow:boolean):Vec3{
  const {environment,environmentTexture,lights}=lighting;
  const v=normalize3(sub3(camera,world)),n=normalize3(sample.normal),nDotV=Math.max(.0001,dot3(n,v));
  const dielectric=Math.pow((m.ior-1)/(m.ior+1),2),f0=mix3([dielectric,dielectric,dielectric],sample.baseColor,sample.metallic);
  const environmentF=fresnelSchlick(nDotV,f0);
  const environmentKd=scale3([1-environmentF[0],1-environmentF[1],1-environmentF[2]],1-sample.metallic);
  const baseEnvironmentDiffuseColor=environmentTexture?sampleSpatialEnvironment(environmentTexture,n,1):lighting.diffuseColor;
  const baseEnvironmentSpecularColor=environmentTexture
    ?sampleSpatialEnvironment(environmentTexture,normalize3(sub3(scale3(n,2*nDotV),v)),sample.roughness)
    :lighting.specularColor;
  const probeEnvironment=sampleSpatialEnvironmentProbes(environment,world,baseEnvironmentDiffuseColor,baseEnvironmentSpecularColor);
  const environmentDiffuse=scale3(mul3(mul3(environmentKd,sample.baseColor),probeEnvironment.diffuse),environment.intensity*sample.occlusion/Math.PI);
  const environmentSpecular=scale3(mul3(probeEnvironment.specular,environmentF),environment.intensity*(.35+.65*(1-sample.roughness)));
  const lightmapIndirect=scale3(mul3(sample.baseColor,sample.lightmap),sample.occlusion);
  let color=add3(lightmapIndirect,add3(sample.emissive,add3(environmentDiffuse,environmentSpecular)));
  for(const light of lights){
    if(light.kind==='ambient'){
      color=add3(color,scale3(mul3(sample.baseColor,light.color),light.intensity*sample.occlusion));
      continue;
    }
    let direction=light.direction,attenuation=1;
    if(!direction){
      const delta=sub3(light.position,world),distance=Math.max(.001,length3(delta));
      direction=scale3(delta,1/distance);
      attenuation=Math.pow(clamp(1-distance/light.range,0,1),2);
    }
    const visibility=receiveShadow&&light.kind==='directional'&&light.castShadow?shadowFactor(shadow,world):1;
    const direct=evaluatePBRLighting({baseColor:sample.baseColor,metallic:sample.metallic,roughness:sample.roughness,
      ior:m.ior,clearcoat:m.clearcoat,clearcoatRoughness:m.clearcoatRoughness,normal:sample.normal,view:v,
      light:direction,radiance:scale3(light.color,light.intensity*attenuation*visibility)});
    color=add3(color,direct);
  }
  return color;
}
function sampleSpatialBloom(color:Float32Array,width:number,height:number,x:number,y:number,postProcess:VSRSpatialResolvedPostProcess):Vec3{if(postProcess.bloomIntensity<=0)return[0,0,0];let result:Vec3=[0,0,0];for(let offsetY=-1;offsetY<=1;offsetY++)for(let offsetX=-1;offsetX<=1;offsetX++){const weight=offsetX===0&&offsetY===0?.32:offsetX===0||offsetY===0?.12:.05,sampleX=Math.max(0,Math.min(width-1,Math.round(x+offsetX*postProcess.bloomRadius))),sampleY=Math.max(0,Math.min(height-1,Math.round(y+offsetY*postProcess.bloomRadius))),index=(sampleY*width+sampleX)*4,sample:Vec3=[color[index]??0,color[index+1]??0,color[index+2]??0],luminance=dot3(sample,[.2126,.7152,.0722]),threshold=clamp((luminance-postProcess.bloomThreshold)/Math.max(luminance,.0001),0,1);result=add3(result,scale3(sample,weight*threshold))}return scale3(result,postProcess.bloomIntensity)}
function sampleSpatialDepthOfField(color:Float32Array,depth:Float32Array,width:number,height:number,x:number,y:number,postProcess:VSRSpatialResolvedPostProcess):Vec3{const index=(y*width+x)*4,base:Vec3=[color[index]??0,color[index+1]??0,color[index+2]??0];if(postProcess.dofIntensity<=0||postProcess.dofRadius<=0)return base;const currentDepth=Number.isFinite(depth[y*width+x]!)?depth[y*width+x]!:1,coc=clamp(Math.abs(currentDepth-postProcess.dofFocus)/Math.max(postProcess.dofRange,.0001)*postProcess.dofIntensity,0,1);if(coc<=0)return base;let blurred:Vec3=[0,0,0];for(let offsetY=-1;offsetY<=1;offsetY++)for(let offsetX=-1;offsetX<=1;offsetX++){const weight=offsetX===0&&offsetY===0?.32:offsetX===0||offsetY===0?.12:.05,sampleX=Math.max(0,Math.min(width-1,Math.round(x+offsetX*postProcess.dofRadius))),sampleY=Math.max(0,Math.min(height-1,Math.round(y+offsetY*postProcess.dofRadius))),sampleIndex=(sampleY*width+sampleX)*4;blurred=add3(blurred,scale3([color[sampleIndex]??0,color[sampleIndex+1]??0,color[sampleIndex+2]??0],weight))}return mix3(base,blurred,coc)}
function applySpatialAmbientOcclusion(color:Float32Array,depth:Float32Array,width:number,height:number,postProcess:VSRSpatialResolvedPostProcess):Float32Array{const output=new Float32Array(color);if(postProcess.ssaoIntensity<=0||postProcess.ssaoRadius<=0)return output;const offsets:[number,number][]=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],radius=Math.max(1,postProcess.ssaoRadius);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const currentDepth=depth[y*width+x]!;if(!Number.isFinite(currentDepth)||currentDepth>=1)continue;let occluded=0,samples=0;for(const [offsetX,offsetY] of offsets){const sampleX=Math.max(0,Math.min(width-1,Math.round(x+offsetX*radius))),sampleY=Math.max(0,Math.min(height-1,Math.round(y+offsetY*radius))),sampleDepth=depth[sampleY*width+sampleX]!;if(!Number.isFinite(sampleDepth)||sampleDepth>=1)continue;samples++;if(sampleDepth>currentDepth+.0005)occluded++}if(samples===0)continue;const factor=1-postProcess.ssaoIntensity*.65*occluded/samples,index=(y*width+x)*4;output[index]=output[index]!*factor;output[index+1]=output[index+1]!*factor;output[index+2]=output[index+2]!*factor}return output}
function applySpatialScreenSpaceGlobalIllumination(color:Float32Array,depth:Float32Array,width:number,height:number,postProcess:VSRSpatialResolvedPostProcess):Float32Array{const output=new Float32Array(color);if(postProcess.ssgiIntensity<=0||postProcess.ssgiRadius<=0)return output;const offsets:[number,number][]=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],radius=Math.max(1,postProcess.ssgiRadius),steps=Math.min(8,Math.max(1,Math.round(postProcess.ssgiSteps))),thickness=Math.max(.001,postProcess.ssgiThickness),scale=postProcess.ssgiIntensity*.18;for(let y=0;y<height;y++)for(let x=0;x<width;x++){const currentDepth=depth[y*width+x]!;if(!Number.isFinite(currentDepth)||currentDepth>=1)continue;let indirect:Vec3=[0,0,0],weightTotal=0;for(let step=0;step<steps;step++){const [offsetX,offsetY]=offsets[step]!,sampleX=Math.max(0,Math.min(width-1,Math.round(x+offsetX*radius))),sampleY=Math.max(0,Math.min(height-1,Math.round(y+offsetY*radius))),sampleDepth=depth[sampleY*width+sampleX]!;if(!Number.isFinite(sampleDepth)||sampleDepth>=1)continue;const separation=clamp(Math.abs(sampleDepth-currentDepth)/thickness,0,1),weight=separation/(1+Math.hypot(offsetX,offsetY)),sampleIndex=(sampleY*width+sampleX)*4;indirect=add3(indirect,scale3([color[sampleIndex]??0,color[sampleIndex+1]??0,color[sampleIndex+2]??0],weight));weightTotal+=weight}if(weightTotal<=EPS)continue;const index=(y*width+x)*4,normalized=scale3(indirect,scale/weightTotal);output[index]=output[index]!+normalized[0];output[index+1]=output[index+1]!+normalized[1];output[index+2]=output[index+2]!+normalized[2]}return output}
function sampleSpatialTemporalHistory(history:VSRSpatialTemporalHistory,uv:Vec2):Vec3{const x=clamp(uv[0],0,1)*(history.width-1),y=clamp(uv[1],0,1)*(history.height-1),x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(history.width-1,x0+1),y1=Math.min(history.height-1,y0+1),tx=x-x0,ty=y-y0,index=(sampleX:number,sampleY:number)=>(sampleY*history.width+sampleX)*4,mixValue=(channel:number):number=>{const top=(history.pixels[index(x0,y0)+channel]??0)*(1-tx)+(history.pixels[index(x1,y0)+channel]??0)*tx,bottom=(history.pixels[index(x0,y1)+channel]??0)*(1-tx)+(history.pixels[index(x1,y1)+channel]??0)*tx;return top*(1-ty)+bottom*ty};return[mixValue(0),mixValue(1),mixValue(2)]}
function clampSpatialTemporalHistoryColor(color:Float32Array,historyColor:Vec3,x:number,y:number,width:number,height:number,amount:number):Vec3{if(amount<=0)return historyColor;const minimum:Vec3=[Infinity,Infinity,Infinity],maximum:Vec3=[-Infinity,-Infinity,-Infinity];for(let offsetY=-1;offsetY<=1;offsetY++)for(let offsetX=-1;offsetX<=1;offsetX++){const sampleX=Math.max(0,Math.min(width-1,x+offsetX)),sampleY=Math.max(0,Math.min(height-1,y+offsetY)),index=(sampleY*width+sampleX)*4;for(let channel=0;channel<3;channel++){const value=color[index+channel]??0;minimum[channel]=Math.min(minimum[channel]!,value);maximum[channel]=Math.max(maximum[channel]!,value)}}return[0,1,2].map(channel=>clamp(historyColor[channel]!,minimum[channel]!-((maximum[channel]!-minimum[channel]!)*amount),maximum[channel]!+((maximum[channel]!-minimum[channel]!)*amount))) as Vec3}
function projectTemporalHistoryUv(x:number,y:number,currentDepth:number,width:number,height:number,inverseViewProjection:Mat4,previousViewProjection:Mat4):{uv:Vec2;depth:number}|null{const clip=transformVec4(inverseViewProjection,[x/width*2-1,1-y/height*2,currentDepth*2-1,1]);if(Math.abs(clip[3])<EPS)return null;const world=transformVec4(previousViewProjection,[clip[0]/clip[3],clip[1]/clip[3],clip[2]/clip[3],1]);if(Math.abs(world[3])<EPS)return null;const ndcX=world[0]/world[3],ndcY=world[1]/world[3],ndcZ=world[2]/world[3],uv:Vec2=[ndcX*.5+.5,1-(ndcY*.5+.5)];if(uv[0]<0||uv[0]>1||uv[1]<0||uv[1]>1)return null;return{uv,depth:ndcZ*.5+.5}}
function sampleSpatialTemporalVelocity(velocity:Float32Array,width:number,height:number,x:number,y:number):SpatialMotionVector{const sampleX=Math.max(0,Math.min(width-1,Math.round(x))),sampleY=Math.max(0,Math.min(height-1,Math.round(y))),index=(sampleY*width+sampleX)*4;return{x:velocity[index]??0,y:velocity[index+1]??0,previousDepth:velocity[index+2]??0,alpha:velocity[index+3]??0}}
function dilateSpatialTemporalVelocity(velocity:Float32Array,width:number,height:number,x:number,y:number,radius:number):SpatialMotionVector{const center=sampleSpatialTemporalVelocity(velocity,width,height,x,y),searchRadius=Math.min(4,Math.max(0,Math.round(radius)));let best=center,bestLength=center.alpha>.5?Math.hypot(center.x,center.y):-1;for(let offsetY=-searchRadius;offsetY<=searchRadius;offsetY++)for(let offsetX=-searchRadius;offsetX<=searchRadius;offsetX++){const candidate=sampleSpatialTemporalVelocity(velocity,width,height,x+offsetX,y+offsetY),length=candidate.alpha>.5?Math.hypot(candidate.x,candidate.y):-1;if(length>bestLength){best=candidate;bestLength=length}}return best}
function resolveSpatialTemporalColor(color:Float32Array,depth:Float32Array,viewProjection:Mat4,postProcess:VSRSpatialResolvedPostProcess,history:VSRSpatialTemporalHistory|undefined,width:number,height:number,reactiveMask?:Float32Array,velocity:Float32Array=new Float32Array(width*height*4)):Float32Array{const output=new Float32Array(color),blend=postProcess.temporalBlend;if(blend<=0||postProcess.temporalReset||!history||history.width!==width||history.height!==height||history.pixels.length!==output.length)return output;const inverseViewProjection=history.viewProjectionMatrix?inverseMat4(viewProjection):undefined,historyDepth=history.depth&&history.depth.length===width*height?history.depth:undefined;for(let pixel=0;pixel<width*height;pixel++){const currentDepth=depth[pixel]!,x=pixel%width,y=Math.floor(pixel/width),index=pixel*4,currentLuminance=Math.max(0,color[index]!*0.2126+color[index+1]!*0.7152+color[index+2]!*0.0722),luminanceReactive=clamp((currentLuminance-postProcess.temporalReactiveThreshold)*postProcess.temporalReactive,0,1),authoredReactive=clamp(reactiveMask?.[pixel]??0,0,1),currentVelocity=dilateSpatialTemporalVelocity(velocity,width,height,x,y,postProcess.temporalVelocityDilation),velocityLength=Math.hypot(currentVelocity.x,currentVelocity.y),velocityActive=currentVelocity.alpha>.5&&velocityLength>postProcess.temporalVelocityThreshold,velocityUv:Vec2=[(x+.5)/width-currentVelocity.x*.5,(y+.5)/height+currentVelocity.y*.5],velocityReactive=velocityActive?clamp((velocityLength-postProcess.temporalVelocityThreshold)*4/Math.max(postProcess.temporalVelocityDilation,1),0,1):0,reactive=Math.max(luminanceReactive,authoredReactive),effectiveBlend=blend*(1-reactive)*(1-velocityReactive);if(!Number.isFinite(currentDepth)||effectiveBlend<=0)continue;const cameraProjected=inverseViewProjection&&history.viewProjectionMatrix?projectTemporalHistoryUv(x+.5,y+.5,currentDepth,width,height,inverseViewProjection,history.viewProjectionMatrix):{uv:[(x+.5)/width,(y+.5)/height] as Vec2,depth:currentDepth},projected=velocityActive&&currentVelocity.previousDepth>=0&&currentVelocity.previousDepth<=1?{uv:velocityUv,depth:currentVelocity.previousDepth}:cameraProjected;if(!projected||projected.uv[0]<0||projected.uv[0]>1||projected.uv[1]<0||projected.uv[1]>1)continue;if(historyDepth){const historyX=Math.max(0,Math.min(width-1,Math.round(projected.uv[0]*(width-1)))),historyY=Math.max(0,Math.min(height-1,Math.round(projected.uv[1]*(height-1)))),previousDepth=historyDepth[historyY*width+historyX]!;if(Number.isFinite(previousDepth)&&Math.abs(previousDepth-projected.depth)>.035)continue}const previous=clampSpatialTemporalHistoryColor(color,sampleSpatialTemporalHistory(history,projected.uv),x,y,width,height,postProcess.temporalClamp);output[index]=output[index]!*(1-effectiveBlend)+previous[0]*effectiveBlend;output[index+1]=output[index+1]!*(1-effectiveBlend)+previous[1]*effectiveBlend;output[index+2]=output[index+2]!*(1-effectiveBlend)+previous[2]*effectiveBlend}return output}
function applySpatialPostProcess(color:Vec3,postProcess:VSRSpatialResolvedPostProcess,x:number,y:number,width:number,height:number,bloom:Vec3=[0,0,0]):Vec3{const hdr=add3(color,bloom),exposure=Math.pow(2,postProcess.exposure),mapped:Vec3=[aces(hdr[0]*exposure),aces(hdr[1]*exposure),aces(hdr[2]*exposure)],luminance=mapped[0]*.2126+mapped[1]*.7152+mapped[2]*.0722,saturated:[number,number,number]=[luminance+(mapped[0]-luminance)*postProcess.saturation,luminance+(mapped[1]-luminance)*postProcess.saturation,luminance+(mapped[2]-luminance)*postProcess.saturation],graded=saturated.map(value=>clamp((value-.5)*postProcess.contrast+.5,0,1)) as Vec3,distance=Math.hypot((x+.5)/width-.5,(y+.5)/height-.5),t=clamp((distance-.25)/.6,0,1),edge=t*t*(3-2*t),factor=1-postProcess.vignette*edge;return scale3(graded,factor)}

function rasterizeSpatialReference(scene:VSRSpatialScene3D,options:VSRSpatialCompileOptions){
  const plan=compileSpatialFrame(scene,options),verification=verifySpatialFrame(plan);if(!verification.ok)throw new Error(verification.diagnostics.join('; '));
  const width=plan.viewport.width,height=plan.viewport.height,color=new Float32Array(width*height*4),depth=new Float32Array(width*height),velocity=new Float32Array(width*height*4);depth.fill(Infinity);const bg=parseColor(scene.background??'#0b1020');
  for(let i=0;i<width*height;i++){color[i*4]=bg[0]/255;color[i*4+1]=bg[1]/255;color[i*4+2]=bg[2]/255;color[i*4+3]=1}
  const oitAccumulation=plan.transparencyMode==='weighted-blended-oit'?new Float32Array(width*height*4):undefined,oitRevealage=plan.transparencyMode==='weighted-blended-oit'?new Float32Array(width*height).fill(1):undefined,oitVelocity=plan.transparencyMode==='weighted-blended-oit'?new Float32Array(width*height*4):undefined,reactiveMask=new Float32Array(width*height);
  const meshById=new Map(scene.meshes.map(mesh=>[mesh.id,{...mesh,normals:mesh.normals??calculateMeshNormals(mesh)}])),materialById=new Map(scene.materials.map(material=>[material.id,material])),textureById=new Map((scene.textures??[]).map(texture=>[texture.id,texture])),shadow=buildShadow(scene,plan,new Map([...meshById.entries()].map(([id,mesh])=>[id,mesh])));
  const lighting=prepareSpatialReferenceLighting(plan,textureById);
  for(const packet of [...plan.drawPackets].sort((a,b)=>{const aBlend=(materialById.get(a.materialId)?.alphaMode??'OPAQUE')==='BLEND',bBlend=(materialById.get(b.materialId)?.alphaMode??'OPAQUE')==='BLEND';if(aBlend!==bBlend)return aBlend?1:-1;if(plan.transparencyMode==='weighted-blended-oit')return a.nodeId.localeCompare(b.nodeId);return(aBlend?b.distanceToCamera-a.distanceToCamera:a.distanceToCamera-b.distanceToCamera)||a.nodeId.localeCompare(b.nodeId)})){
    const mesh=deformSpatialMesh(meshById.get(packet.meshId)!,packet),material=materialById.get(packet.materialId)??{id:packet.materialId},prepared=prepareSpatialReferenceMaterial(material,textureById);
    const transparent=prepared.alphaMode==='BLEND';
    for(const instance of packetInstances(packet)) {
      const worldMatrix=instance.worldMatrix;
      for(let i=0;i<mesh.indices.length;i+=3) {
        const vertices:ClipVertex[]=[];
        for(const index of [mesh.indices[i]!,mesh.indices[i+1]!,mesh.indices[i+2]!]) {
          const p=index*3,u=index*2;
          vertices.push(projectClipVertex([mesh.positions[p]!,mesh.positions[p+1]!,mesh.positions[p+2]!],
            [mesh.normals![p]!,mesh.normals![p+1]!,mesh.normals![p+2]!],
            [mesh.uvs?.[u]??0,mesh.uvs?.[u+1]??0],worldMatrix,plan.camera.viewProjectionMatrix,
            [mesh.uvs1?.[u]??mesh.uvs?.[u]??0,mesh.uvs1?.[u+1]??mesh.uvs?.[u+1]??0],
            instance.previousWorldMatrix??worldMatrix,options.temporalHistory?.viewProjectionMatrix??plan.camera.viewProjectionMatrix));
        }
        const clipped=clipCameraNearPlane(vertices);
        if(clipped.length<3||clipped.some(vertex=>vertex.clip[3]<=EPS))continue;
        const projected=clipped.map(vertex=>screenVertex(vertex,width,height));
        const a=projected[0]!;
        for(let vertex=1;vertex+1<projected.length;vertex++) {
          const b=projected[vertex]!,c=projected[vertex+1]!,area=edge(a,b,c.x,c.y);
          if(Math.abs(area)<EPS||(area<0&&!prepared.doubleSided))continue;
          const internalEdge=vertex>1;
          const faceNormal=normalize3(cross3(sub3(b.world,a.world),sub3(c.world,a.world))),basis=triangleTangentFrame(a,b,c,faceNormal);
          const minX=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),maxX=Math.min(width-1,Math.ceil(Math.max(a.x,b.x,c.x)));
          const minY=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),maxY=Math.min(height-1,Math.ceil(Math.max(a.y,b.y,c.y)));
          for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++) {
            const px=x+.5,py=y+.5,w0=edge(b,c,px,py)/area,w1=edge(c,a,px,py)/area;
            // The first triangle owns the generated diagonal, including for translucent draws.
            const w2=internalEdge?edge(a,b,px,py)/area:1-w0-w1;
            if(w0<0||w1<0||w2<0||(internalEdge&&w2===0))continue;
            const inv=w0*a.invW+w1*b.invW+w2*c.invW;
            if(inv<=0)continue;
            // Projected depth is affine in screen space. Varyings below still use perspective correction.
            const z=w0*a.depth+w1*b.depth+w2*c.depth,index=y*width+x;
            if(z<0||z>1||z>=depth[index]!)continue;
            const p0=w0*a.invW/inv,p1=w1*b.invW/inv,p2=w2*c.invW/inv;
            const world:Vec3=[p0*a.world[0]+p1*b.world[0]+p2*c.world[0],p0*a.world[1]+p1*b.world[1]+p2*c.world[1],p0*a.world[2]+p1*b.world[2]+p2*c.world[2]],normal=normalize3([p0*a.normal[0]+p1*b.normal[0]+p2*c.normal[0],p0*a.normal[1]+p1*b.normal[1]+p2*c.normal[1],p0*a.normal[2]+p1*b.normal[2]+p2*c.normal[2]]),uv:Vec2=[p0*a.uv[0]+p1*b.uv[0]+p2*c.uv[0],p0*a.uv[1]+p1*b.uv[1]+p2*c.uv[1]],lightmapUv:Vec2=[p0*a.lightmapUv[0]+p1*b.lightmapUv[0]+p2*c.lightmapUv[0],p0*a.lightmapUv[1]+p1*b.lightmapUv[1]+p2*c.lightmapUv[1]],motion:SpatialMotionVector={x:p0*a.motion.x+p1*b.motion.x+p2*c.motion.x,y:p0*a.motion.y+p1*b.motion.y+p2*c.motion.y,previousDepth:p0*a.motion.previousDepth+p1*b.motion.previousDepth+p2*c.motion.previousDepth,alpha:p0*a.motion.alpha+p1*b.motion.alpha+p2*c.motion.alpha},sample=sampleSpatialMaterial(prepared,uv,lightmapUv,normal,basis.tangent,basis.bitangent);sample.reactive=Math.max(sample.reactive,packet.temporalReactive);if(sample.discarded)continue;
            reactiveMask[index]=Math.max(reactiveMask[index]!,sample.reactive*sample.opacity);if(!transparent)depth[index]=z;const rgb=shade(prepared,sample,world,plan.camera.position,lighting,shadow,packet.receiveShadow),opacity=sample.opacity;if(transparent&&plan.transparencyMode==='weighted-blended-oit'&&oitAccumulation&&oitRevealage&&oitVelocity){const weight=weightedTransparencyWeight(z);oitAccumulation[index*4]=oitAccumulation[index*4]!+rgb[0]*opacity*weight;oitAccumulation[index*4+1]=oitAccumulation[index*4+1]!+rgb[1]*opacity*weight;oitAccumulation[index*4+2]=oitAccumulation[index*4+2]!+rgb[2]*opacity*weight;oitAccumulation[index*4+3]=oitAccumulation[index*4+3]!+opacity*weight;oitVelocity[index*4]=oitVelocity[index*4]!+motion.x*opacity*weight;oitVelocity[index*4+1]=oitVelocity[index*4+1]!+motion.y*opacity*weight;oitVelocity[index*4+2]=oitVelocity[index*4+2]!+motion.previousDepth*opacity*weight;oitVelocity[index*4+3]=oitVelocity[index*4+3]!+opacity*weight;oitRevealage[index]=oitRevealage[index]!*Math.max(0,1-opacity)}else{color[index*4]=rgb[0]*opacity+color[index*4]!*(1-opacity);color[index*4+1]=rgb[1]*opacity+color[index*4+1]!*(1-opacity);color[index*4+2]=rgb[2]*opacity+color[index*4+2]!*(1-opacity);color[index*4+3]=1;velocity[index*4]=motion.x*opacity+velocity[index*4]!*(1-opacity);velocity[index*4+1]=motion.y*opacity+velocity[index*4+1]!*(1-opacity);velocity[index*4+2]=motion.previousDepth*opacity+velocity[index*4+2]!*(1-opacity);velocity[index*4+3]=Math.max(velocity[index*4+3]!,motion.alpha*opacity)}
          }
        }
      }
    }
  }
  if(oitAccumulation&&oitRevealage&&oitVelocity)for(let i=0;i<width*height;i++){const alpha=clamp(1-oitRevealage[i]!,0,1),weight=oitAccumulation[i*4+3]!,weighted:[number,number,number]=weight>EPS?[oitAccumulation[i*4]!/weight,oitAccumulation[i*4+1]!/weight,oitAccumulation[i*4+2]!/weight]:[0,0,0],weightedVelocity:[number,number,number]=weight>EPS?[oitVelocity[i*4]!/weight,oitVelocity[i*4+1]!/weight,oitVelocity[i*4+2]!/weight]:[0,0,0],opaqueVelocity:[number,number,number]=[velocity[i*4]!,velocity[i*4+1]!,velocity[i*4+2]!];color[i*4]=weighted[0]*alpha+color[i*4]!*(1-alpha);color[i*4+1]=weighted[1]*alpha+color[i*4+1]!*(1-alpha);color[i*4+2]=weighted[2]*alpha+color[i*4+2]!*(1-alpha);velocity[i*4]=weightedVelocity[0]*alpha+opaqueVelocity[0]*(1-alpha);velocity[i*4+1]=weightedVelocity[1]*alpha+opaqueVelocity[1]*(1-alpha);velocity[i*4+2]=weightedVelocity[2]*alpha+opaqueVelocity[2]*(1-alpha);velocity[i*4+3]=Math.max(velocity[i*4+3]!,alpha)}
  const postProcess=plan.postProcess,ambientColor=applySpatialAmbientOcclusion(color,depth,width,height,postProcess),indirectColor=applySpatialScreenSpaceGlobalIllumination(ambientColor,depth,width,height,postProcess),temporalColor=resolveSpatialTemporalColor(indirectColor,depth,plan.camera.viewProjectionMatrix,postProcess,options.temporalHistory,width,height,reactiveMask,velocity),surface=new PixelSurface(width,height);let minDepth=Infinity,maxDepth=-Infinity;for(let i=0;i<width*height;i++){const d=depth[i]!,x=i%width,y=Math.floor(i/width),defocused=sampleSpatialDepthOfField(temporalColor,depth,width,height,x,y,postProcess),bloom=sampleSpatialBloom(temporalColor,width,height,x,y,postProcess),graded=applySpatialPostProcess(defocused,postProcess,x,y,width,height,bloom);if(Number.isFinite(d)){minDepth=Math.min(minDepth,d);maxDepth=Math.max(maxDepth,d)}surface.data[i*4]=Math.round(clamp(linearToSrgb(graded[0]),0,1)*255);surface.data[i*4+1]=Math.round(clamp(linearToSrgb(graded[1]),0,1)*255);surface.data[i*4+2]=Math.round(clamp(linearToSrgb(graded[2]),0,1)*255);surface.data[i*4+3]=255}
  const depthRange={min:Number.isFinite(minDepth)?minDepth:1,max:Number.isFinite(maxDepth)?maxDepth:1};
  const pixelRoot=cryptographicHashByteArray(surface.data);
  return {surface,depth,velocity,temporalColor,framePlan:plan,depthRange,pixelRoot};
}

export function renderSpatialReferencePixels(scene:VSRSpatialScene3D,options:VSRSpatialCompileOptions={}):VSRSpatialReferencePixels{
  const {surface,framePlan,depthRange,pixelRoot}=rasterizeSpatialReference(scene,options);
  return {pixels:surface.data,width:surface.width,height:surface.height,framePlan,depthRange,pixelRoot};
}

export function renderSpatialReference(scene:VSRSpatialScene3D,options:VSRSpatialCompileOptions={}):VSRSpatialReferenceRender{
  const {surface,depth,velocity,temporalColor,framePlan,depthRange,pixelRoot}=rasterizeSpatialReference(scene,options);
  const {width,height}=surface,viewProjectionMatrix=framePlan.camera.viewProjectionMatrix;
  const temporalHistory={
    width,height,pixels:temporalColor,depth:new Float32Array(depth),velocity:new Float32Array(velocity),
    viewProjectionMatrix:[...viewProjectionMatrix] as Mat4,
    previousWorldMatrices:Object.fromEntries(framePlan.drawPackets.flatMap(packet=>packetInstances(packet)
      .map(instance=>[instance.nodeId,[...instance.worldMatrix] as Mat4]))),
    root:cryptographicHash({width,height,pixels:[...temporalColor],depth:Array.from(depth,value=>Number.isFinite(value)?value:null),
      velocity:[...velocity],viewProjectionMatrix}),
  };
  return {png:encodePng(surface,{compressionLevel:6}),pixelRoot,framePlan,depthRange,temporalHistory};
}

export interface VSRSpatialWebGPURequirements {requiredFeatures?:string[];requiredLimits?:Record<string,number>}
export interface VSRSpatialWebGPUCapabilities {format:'vsr.spatial-webgpu-capabilities.v0.4';available:boolean;secureContext:boolean;adapterName?:string;features:string[];limits:Record<string,number>;requiredFeatures:string[];requiredLimits:Record<string,number>;missingFeatures:string[];missingLimits:Record<string,{required:number;available?:number}>;reason?:string}
export interface VSRSpatialWebGPUReceipt {format:'vsr.spatial-webgpu-receipt.v0.4';frameRoot:string;sceneId:string;adapterName:string;drawCalls:number;triangles:number;submitted:boolean;deviceLost:boolean;deviceLostReason?:string;compileMs:number;uploadMs:number;encodeMs:number;submitMs:number;materialTextureBindings?:number;shadowPasses?:number;oitPasses?:number;velocityPasses?:number;toneMapPasses?:number;ssgiPasses?:number;irradianceCacheProbes?:number;irradianceVolumeSamples?:number;visibleInstances?:number;instancedDraws?:number;gpuDrivenDraws?:number;gpuDrivenShadowDraws?:number;transparentDraws?:number;textureBytesResident?:number;textureUploads?:number;textureEvictions?:number;bufferBytesResident?:number;bufferUploads?:number;bufferEvictions?:number;receiptRoot:string}
export interface VSRSpatialWebGPUOptions extends VSRSpatialWebGPURequirements {powerPreference?:'low-power'|'high-performance';alphaMode?:'opaque'|'premultiplied'}

function transposeMat4(matrix:Mat4):Float32Array{return new Float32Array([matrix[0],matrix[4],matrix[8],matrix[12],matrix[1],matrix[5],matrix[9],matrix[13],matrix[2],matrix[6],matrix[10],matrix[14],matrix[3],matrix[7],matrix[11],matrix[15]])}
export function packSpatialVertexBuffer(mesh:VSRSpatialMesh):Float32Array{validateMesh(mesh);const normals=mesh.normals??calculateMeshNormals(mesh),uvs=mesh.uvs??new Array<number>(mesh.positions.length/3*2).fill(0),uvs1=mesh.uvs1??uvs,vertices=mesh.positions.length/3,joints=mesh.jointIndices??new Array<number>(vertices*4).fill(0),weights=mesh.jointWeights??Array.from({length:vertices*4},(_,index)=>index%4===0?1:0),out=new Float32Array(vertices*18);for(let index=0;index<vertices;index++){const base=index*18;out[base]=mesh.positions[index*3]!;out[base+1]=mesh.positions[index*3+1]!;out[base+2]=mesh.positions[index*3+2]!;out[base+3]=normals[index*3]!;out[base+4]=normals[index*3+1]!;out[base+5]=normals[index*3+2]!;out[base+6]=uvs[index*2]??0;out[base+7]=uvs[index*2+1]??0;out[base+8]=uvs1[index*2]??0;out[base+9]=uvs1[index*2+1]??0;out[base+10]=joints[index*4]??0;out[base+11]=joints[index*4+1]??0;out[base+12]=joints[index*4+2]??0;out[base+13]=joints[index*4+3]??0;out[base+14]=weights[index*4]??1;out[base+15]=weights[index*4+1]??0;out[base+16]=weights[index*4+2]??0;out[base+17]=weights[index*4+3]??0}return out}
export function packSpatialIndexBuffer(mesh:VSRSpatialMesh):Uint32Array{validateMesh(mesh);return new Uint32Array(mesh.indices)}
export function packSpatialObjectUniform(packet:VSRSpatialDrawPacket):Float32Array{return new Float32Array([...transposeMat4(packet.worldMatrix),packet.temporalReactive,0,0,0])}
export function packSpatialInstanceBuffer(packet:VSRSpatialDrawPacket):Float32Array{const instances=packetInstances(packet),out=new Float32Array(instances.length*32);for(let index=0;index<instances.length;index++){const instance=instances[index]!;out.set(transposeMat4(instance.worldMatrix),index*32);out.set(transposeMat4(instance.previousWorldMatrix??instance.worldMatrix),index*32+16)}return out}
export function packSpatialInstanceBoundsBuffer(packet:VSRSpatialDrawPacket):Float32Array{const instances=packetInstances(packet),out=new Float32Array(instances.length*4);for(let index=0;index<instances.length;index++){const bounds=instances[index]!.worldBounds;out.set([...bounds.center,bounds.radius],index*4)}return out}
export function packSpatialVisibleInstanceIndices(packet:VSRSpatialDrawPacket):Uint32Array{return Uint32Array.from(packetInstances(packet).map((_,index)=>index))}
export function packSpatialIndirectDrawCommand(packet:VSRSpatialDrawPacket):Uint32Array{return new Uint32Array([packet.indexCount,packetInstanceCount(packet),0,0,0])}
export function packSpatialJointBuffer(packet:VSRSpatialDrawPacket):Float32Array{const joints=packet.jointMatrices.length?packet.jointMatrices:[identityMat4()],out=new Float32Array(joints.length*16);for(let index=0;index<joints.length;index++)out.set(transposeMat4(joints[index]!),index*16);return out}
export function packSpatialMorphBuffer(mesh:VSRSpatialMesh):Float32Array{const targets=mesh.morphTargets??[],vertices=mesh.positions.length/3,out=new Float32Array(Math.max(4,targets.length*vertices*4));for(let targetIndex=0;targetIndex<targets.length;targetIndex++){const target=targets[targetIndex]!;for(let vertex=0;vertex<vertices;vertex++){const source=vertex*3,destination=(targetIndex*vertices+vertex)*4;out[destination]=target.positions[source]??0;out[destination+1]=target.positions[source+1]??0;out[destination+2]=target.positions[source+2]??0;out[destination+3]=0}}return out}
export function packSpatialDeformationUniform(packet:VSRSpatialDrawPacket,vertexCount:number,morphCount:number):Float32Array{return new Float32Array([packet.skinId?1:0,vertexCount,morphCount,0,...packet.morphWeights.slice(0,4),...new Array<number>(Math.max(0,4-packet.morphWeights.length)).fill(0)])}
export function packSpatialMaterialUniform(material:VSRSpatialMaterial):Float32Array{const m=sanitizeMaterial(material),base=parseColor(m.baseColor),emissive=parseColor(m.emissive),alphaMode=m.alphaMode==='MASK'?1:m.alphaMode==='BLEND'?2:0;return new Float32Array([base[0]/255,base[1]/255,base[2]/255,base[3]/255,m.metallic,m.roughness,m.emissiveStrength,m.opacity,emissive[0]/255,emissive[1]/255,emissive[2]/255,emissive[3]/255,m.occlusionStrength,m.clearcoat,m.clearcoatRoughness,m.ior,m.lightmapIntensity,m.lightmapUvSet,alphaMode,m.alphaCutoff,m.temporalReactive,0,0,0])}
export function packSpatialShadowUniform(camera:VSRSpatialShadowCamera|undefined):Float32Array{const matrix=transposeMat4(camera?.viewProjection??identityMat4());return new Float32Array([...matrix,camera?1:0,camera?.bias??0,camera?1/camera.size:0,0])}
export function packSpatialPostProcess(postProcess:VSRSpatialPostProcess|undefined,temporalHistoryValid=false):Float32Array{const post=sanitizeSpatialPostProcess(postProcess);return new Float32Array([Math.pow(2,post.exposure),post.contrast,post.saturation,post.vignette,post.bloomThreshold,post.bloomIntensity,post.bloomRadius,post.temporalClamp,post.dofFocus,post.dofRange,post.dofIntensity,post.dofRadius,post.temporalBlend,temporalHistoryValid&&!post.temporalReset?1:0,post.ssaoIntensity,post.ssaoRadius,post.ssgiIntensity,post.ssgiRadius,post.ssgiSteps,post.ssgiThickness,post.temporalReactive,post.temporalReactiveThreshold,post.temporalVelocityThreshold,post.temporalVelocityDilation])}
export function packSpatialTemporalUniform(viewProjection:Mat4,previousViewProjection:Mat4):Float32Array{return new Float32Array([...transposeMat4(inverseMat4(viewProjection)),...transposeMat4(previousViewProjection)])}
export function packSpatialCameraUniform(plan:VSRSpatialFramePlan):Float32Array{const ambient=plan.lights.find(light=>light.kind==='ambient'),sun=plan.lights.find(light=>light.kind==='directional'),ambientColor=materialColor(ambient?.color??'#ffffff'),sunColor=materialColor(sun?.color??'#ffffff'),sunDirection=normalize3(sun?.direction??[-.4,-1,-.3]),environment=plan.environment??sanitizeSpatialEnvironment(undefined),environmentDiffuse=materialColor(environment.diffuseColor),environmentSpecular=materialColor(environment.specularColor),dynamicCount=Math.min(VSR_SPATIAL_MAX_DYNAMIC_LIGHTS,plan.lights.filter(light=>light.kind!=='ambient').length),probeCount=Math.min(8,environment.probes?.length??0),matrix=transposeMat4(plan.camera.viewProjectionMatrix),out=new Float32Array(44);out.set(matrix,0);out.set([...plan.camera.position,1],16);out.set([...ambientColor,ambient?.intensity??.12],20);out.set([...sunDirection,0],24);out.set([...sunColor,sun?.intensity??1],28);out.set([...environmentDiffuse,environment.intensity],32);out.set([...environmentSpecular,environment.intensity],36);out.set([environment.textureId?1:0,Math.max(0,(environment.mipLevelCount??1)-1),dynamicCount,probeCount],40);return out}
export function packSpatialEnvironmentProbeBuffer(environment:VSRSpatialEnvironment|VSRSpatialResolvedEnvironment|undefined):Float32Array{const probes=environment?.probes??[],out=new Float32Array(Math.max(1,Math.min(8,probes.length))*12);for(const [index,probe] of probes.slice(0,8).entries()){const base=index*12,diffuse=materialColor(probe.diffuseColor??environment?.diffuseColor??'#000000'),specular=materialColor(probe.specularColor??environment?.specularColor??'#000000'),intensity=Number.isFinite(probe.intensity)?Math.max(0,probe.intensity??1):1;out.set([...probe.position,Math.max(.01,probe.radius)],base);out.set([...diffuse,intensity],base+4);out.set([...specular,intensity],base+8)}return out}
export function packSpatialLightBuffer(lights:VSRSpatialLight[]):Float32Array{const dynamic=lights.filter(light=>light.kind!=='ambient').slice(0,VSR_SPATIAL_MAX_DYNAMIC_LIGHTS),out=new Float32Array(Math.max(1,dynamic.length)*12);for(const [index,light] of dynamic.entries()){const color=materialColor(light.color??'#ffffff'),direction=normalize3(light.direction??[-.4,-1,-.3]),position=light.position??[0,0,0],directional=light.kind==='directional';out.set([...(directional?direction:position),directional?1:0],index*12);out.set([...color,Math.max(0,light.intensity??1)],index*12+4);out.set([Math.max(.001,light.range??10),directional?1:0,light.castShadow?1:0,0],index*12+8)}return out}
function spatialAdapterName(adapter:any):string|undefined{const name=adapter?.info?.description??adapter?.info?.device??adapter?.name;return name===undefined?undefined:String(name)}
function spatialFeatureList(adapter:any):string[]{const features=adapter?.features;if(!features)return[];return Array.from(features as Iterable<unknown>).map(String).sort()}
function spatialLimitRecord(limits:any):Record<string,number>{const result:Record<string,number>={};if(!limits)return result;const keys=typeof limits.keys==='function'?Array.from(limits.keys() as Iterable<unknown>).map(String):Object.keys(limits);for(const key of keys){const value=Number(typeof limits.get==='function'?limits.get(key):limits[key]);if(Number.isFinite(value))result[key]=value}return result}
export function evaluateSpatialWebGPUCapabilities(adapter:any,requirements:VSRSpatialWebGPURequirements={},secureContext=true,reason?:string):VSRSpatialWebGPUCapabilities{const features=spatialFeatureList(adapter),limits=spatialLimitRecord(adapter?.limits),requiredFeatures=Array.from(new Set(requirements.requiredFeatures??[])).map(String).sort(),requiredLimits:Record<string,number>={};for(const [key,value] of Object.entries(requirements.requiredLimits??{}).sort(([a],[b])=>a.localeCompare(b))){const numberValue=Number(value);if(Number.isFinite(numberValue)&&numberValue>=0)requiredLimits[key]=numberValue}const missingFeatures=requiredFeatures.filter(feature=>!features.includes(feature)),missingLimits:Record<string,{required:number;available?:number}>={};for(const [key,required] of Object.entries(requiredLimits)){const available=limits[key];if(available===undefined||available<required)missingLimits[key]=available===undefined?{required}:{required,available}}const reasons:string[]=[];if(!adapter)reasons.push(reason??'adapter unavailable');if(!secureContext)reasons.push('insecure context');if(missingFeatures.length)reasons.push(`missing features: ${missingFeatures.join(',')}`);const limitNames=Object.keys(missingLimits);if(limitNames.length)reasons.push(`missing limits: ${limitNames.join(',')}`);return{format:'vsr.spatial-webgpu-capabilities.v0.4',available:Boolean(adapter)&&secureContext&&!missingFeatures.length&&!limitNames.length,secureContext,adapterName:spatialAdapterName(adapter),features,limits,requiredFeatures,requiredLimits,missingFeatures,missingLimits,reason:reasons.length?reasons.join('; '):undefined}}
export function probeSpatialWebGPU():VSRSpatialWebGPUCapabilities{const secure=typeof window==='undefined'||window.isSecureContext,nav=(typeof navigator==='undefined'?{}:navigator) as Navigator&{gpu?:unknown};return{format:'vsr.spatial-webgpu-capabilities.v0.4',available:Boolean(nav.gpu)&&secure,secureContext:secure,features:[],limits:{},requiredFeatures:[],requiredLimits:{},missingFeatures:[],missingLimits:{},reason:nav.gpu?(secure?undefined:'insecure context'):'navigator.gpu unavailable'}}
export async function inspectSpatialWebGPU(options:VSRSpatialWebGPUOptions={}):Promise<VSRSpatialWebGPUCapabilities>{const secure=typeof window==='undefined'||window.isSecureContext,nav=(typeof navigator==='undefined'?{}:navigator) as Navigator&{gpu?:{requestAdapter:(options?:Record<string,unknown>)=>Promise<any>}};if(!nav.gpu)return evaluateSpatialWebGPUCapabilities(undefined,options,secure,'navigator.gpu unavailable');try{const adapter=await nav.gpu.requestAdapter({powerPreference:options.powerPreference??'high-performance'});return evaluateSpatialWebGPUCapabilities(adapter,options,secure,'adapter unavailable')}catch(error){return evaluateSpatialWebGPUCapabilities(undefined,options,secure,`requestAdapter failed: ${error instanceof Error?error.message:String(error)}`)}}

const GPU_BUFFER_USAGE={COPY_DST:0x08,INDEX:0x10,VERTEX:0x20,UNIFORM:0x40,STORAGE:0x80,INDIRECT:0x100};
const GPU_SHADER_STAGE={COMPUTE:0x4};
const GPU_TEXTURE_USAGE={COPY_DST:0x02,TEXTURE_BINDING:0x04,RENDER_ATTACHMENT:0x10,COPY_SRC:0x01};
const now=():number=>typeof performance!=='undefined'?performance.now():Date.now();
type VSRSpatialGPUCullingRecord={bounds:any;visible:any;counter:any;indirect:any;root:string;byteLength:number};
type VSRSpatialBufferResidency={buffers:any[];byteLength:number;lastUsedFrame:number;onEvict:()=>void};

export class VSRSpatialWebGPUExecutor{
  private temporalVelocitySize='';private historyVelocitySize='';
  readonly canvas:HTMLCanvasElement;readonly adapter:any;readonly device:any;readonly context:any;readonly format:string;
  private oitPipeline:any;private oitCompositePipeline:any;private oitAccumulationTexture:any;private oitRevealageTexture:any;private oitReactiveTexture:any;private oitVelocityTexture:any;private resolvedColorTexture:any;private resolvedReactiveTexture:any;private resolvedVelocityTexture:any;private oitSize='';private oitEnabled=false;
  private pipeline:any;private blendPipeline:any;private shadowPipeline:any;private toneMapPipeline:any;private cullingPipelines?:{reset:any;cull:any;finalize:any};private cullingBindGroupLayout:any;private depthTexture:any;private sceneColorTexture:any;private temporalDepthTexture:any;private temporalReactiveTexture:any;private temporalVelocityTexture:any;private historyTexture:any;private historyDepthTexture:any;private historyVelocityTexture:any;private shadowTexture:any;private depthSize='';private sceneColorSize='';private historySize='';private shadowSize=0;private historyValid=false;private shadowSampler:any;private toneMapSampler:any;private shadowUniformBuffer:any;private lightBuffer:any;private lightBufferSize=0;private environmentProbeBuffer:any;private environmentProbeBufferSize=0;private environmentVolumeBuffer:any;private environmentVolumeBufferSize=0;private postBuffer:any;private temporalBuffer:any;private previousViewProjection?:Mat4;private previousWorldMatrices?:Record<string,Mat4>;private lost=false;private lostReason?:string;private adapterName='unknown';private renderSerial=0;private textureUploadsThisFrame=0;private textureEvictionsThisFrame=0;private bufferUploadsThisFrame=0;private bufferEvictionsThisFrame=0;private bufferResidency=new Map<string,VSRSpatialBufferResidency>();private meshBuffers=new Map<string,{vertex:any;index:any;indexCount:number;root:string}>();private materialBuffers=new Map<string,{buffer:any;root:string}>();private objectBuffers=new Map<string,any>();private instanceBuffers=new Map<string,{buffer:any;root:string;byteLength:number}>();private identityIndexBuffers=new Map<string,{buffer:any;root:string;byteLength:number}>();private cullingBuffers=new Map<string,VSRSpatialGPUCullingRecord>();private shadowCullingBuffers=new Map<string,VSRSpatialGPUCullingRecord>();private deformationBuffers=new Map<string,{joint:any;morph:any;uniform:any;root:string}>();private textures=new Map<string,{texture:any;root:string;byteLength:number;lastUsedFrame:number}>();private samplers=new Map<string,any>();private cameraBuffer:any;private shadowCullingCameraBuffer:any;
  private constructor(canvas:HTMLCanvasElement,adapter:any,device:any,context:any,format:string){this.canvas=canvas;this.adapter=adapter;this.device=device;this.context=context;this.format=format;this.adapterName=String(adapter?.info?.description??adapter?.name??'unknown');void device.lost?.then?.((info:any)=>{this.lost=true;const detail=info?.message??info?.reason;if(detail)this.lostReason=String(detail)})}
  static fromDevice(canvas:HTMLCanvasElement,adapter:any,device:any,context:any,format:string):VSRSpatialWebGPUExecutor{return new VSRSpatialWebGPUExecutor(canvas,adapter,device,context,format)}
  static async create(canvas:HTMLCanvasElement,options:VSRSpatialWebGPUOptions={}):Promise<VSRSpatialWebGPUExecutor>{const nav=navigator as Navigator&{gpu?:{requestAdapter:(options?:Record<string,unknown>)=>Promise<any>;getPreferredCanvasFormat:()=>string}};if(!nav.gpu)throw new Error('WebGPU unavailable: navigator.gpu is missing.');const secure=typeof window==='undefined'||window.isSecureContext,adapter=await nav.gpu.requestAdapter({powerPreference:options.powerPreference??'high-performance'});if(!adapter)throw new Error('WebGPU adapter unavailable.');const capabilities=evaluateSpatialWebGPUCapabilities(adapter,options,secure);if(!capabilities.available)throw new Error(`WebGPU requirements unavailable: ${capabilities.reason??'unknown capability mismatch'}`);const device=await adapter.requestDevice({requiredFeatures:options.requiredFeatures??[],requiredLimits:options.requiredLimits??{}}),context=canvas.getContext('webgpu') as any;if(!context)throw new Error('Unable to acquire webgpu canvas context.');const format=nav.gpu.getPreferredCanvasFormat();context.configure({device,format,alphaMode:options.alphaMode??'opaque'});return new VSRSpatialWebGPUExecutor(canvas,adapter,device,context,format)}
  isLost():boolean{return this.lost}
  lossReason():string|undefined{return this.lostReason}
  private ensurePipeline():any{if(this.pipeline)return this.pipeline;const module=this.device.createShaderModule({code:`${VSR_SPATIAL_VERTEX_WGSL_V04}\n${VSR_SPATIAL_FRAGMENT_WGSL_V04}`});this.pipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_main',buffers:[{arrayStride:72,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x2'},{shaderLocation:3,offset:32,format:'float32x2'},{shaderLocation:4,offset:40,format:'float32x4'},{shaderLocation:5,offset:56,format:'float32x4'}]}]},fragment:{module,entryPoint:'fs_main',targets:[{format:'rgba16float'},{format:'r32float'},{format:'rgba16float'},{format:'rgba16float'}]},primitive:{topology:'triangle-list',frontFace:'ccw',cullMode:'back'},depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less'}});return this.pipeline}
  private ensureBlendPipeline():any{if(this.blendPipeline)return this.blendPipeline;const module=this.device.createShaderModule({code:`${VSR_SPATIAL_VERTEX_WGSL_V04}\n${VSR_SPATIAL_FRAGMENT_WGSL_V04}`});this.blendPipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_main',buffers:[{arrayStride:72,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x2'},{shaderLocation:3,offset:32,format:'float32x2'},{shaderLocation:4,offset:40,format:'float32x4'},{shaderLocation:5,offset:56,format:'float32x4'}]}]},fragment:{module,entryPoint:'fs_main',targets:[{format:'rgba16float',blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'}}},{format:'r32float'},{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}},{format:'rgba16float',blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'}}}]},primitive:{topology:'triangle-list',frontFace:'ccw',cullMode:'back'},depthStencil:{format:'depth32float',depthWriteEnabled:false,depthCompare:'less-equal'}});return this.blendPipeline}
  private ensureOitPipeline():any{if(this.oitPipeline)return this.oitPipeline;const module=this.device.createShaderModule({code:`${VSR_SPATIAL_VERTEX_WGSL_V04}\n${VSR_SPATIAL_OIT_FRAGMENT_WGSL_V04}`});this.oitPipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_main',buffers:[{arrayStride:72,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:1,offset:12,format:'float32x3'},{shaderLocation:2,offset:24,format:'float32x2'},{shaderLocation:3,offset:32,format:'float32x2'},{shaderLocation:4,offset:40,format:'float32x4'},{shaderLocation:5,offset:56,format:'float32x4'}]}]},fragment:{module,entryPoint:'fs_main',targets:[{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}},{format:'rgba16float',blend:{color:{srcFactor:'zero',dstFactor:'one-minus-src-alpha',operation:'add'},alpha:{srcFactor:'zero',dstFactor:'one-minus-src-alpha',operation:'add'}}},{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}},{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}}]},primitive:{topology:'triangle-list',frontFace:'ccw',cullMode:'back'},depthStencil:{format:'depth32float',depthWriteEnabled:false,depthCompare:'less-equal'}});return this.oitPipeline}
  private ensureOitCompositePipeline():any{if(this.oitCompositePipeline)return this.oitCompositePipeline;const module=this.device.createShaderModule({code:VSR_SPATIAL_OIT_COMPOSITE_WGSL_V04});this.oitCompositePipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_composite'},fragment:{module,entryPoint:'fs_composite',targets:[{format:'rgba16float'},{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}},{format:'rgba16float',blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}}]},primitive:{topology:'triangle-list'}});return this.oitCompositePipeline}
  private ensureOitFrameBuffers(plan:VSRSpatialFramePlan):void{this.ensureTemporalVelocityBuffers(plan);const enabled=plan.transparencyMode==='weighted-blended-oit'&&plan.stats.transparentDraws>0,size=`${plan.viewport.width}x${plan.viewport.height}`;if(this.oitSize===size&&this.oitEnabled===enabled)return;this.oitAccumulationTexture?.destroy?.();this.oitRevealageTexture?.destroy?.();this.oitReactiveTexture?.destroy?.();this.oitVelocityTexture?.destroy?.();this.resolvedColorTexture?.destroy?.();this.resolvedReactiveTexture?.destroy?.();this.resolvedVelocityTexture?.destroy?.();this.oitAccumulationTexture=undefined;this.oitRevealageTexture=undefined;this.oitReactiveTexture=undefined;this.oitVelocityTexture=undefined;this.resolvedColorTexture=undefined;this.resolvedReactiveTexture=undefined;this.resolvedVelocityTexture=undefined;this.oitSize=size;this.oitEnabled=enabled;if(!enabled)return;const renderAndSample=GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING;this.oitAccumulationTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample});this.oitRevealageTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample});this.oitReactiveTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample});this.oitVelocityTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample});this.resolvedColorTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample|GPU_TEXTURE_USAGE.COPY_SRC});this.resolvedReactiveTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample});this.resolvedVelocityTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:renderAndSample|GPU_TEXTURE_USAGE.COPY_SRC})}
  private ensureToneMapPipeline():any{if(this.toneMapPipeline)return this.toneMapPipeline;const module=this.device.createShaderModule({code:VSR_SPATIAL_TONEMAP_WGSL_V04});this.toneMapPipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_fullscreen'},fragment:{module,entryPoint:'fs_tonemap',targets:[{format:this.format}]},primitive:{topology:'triangle-list'}});return this.toneMapPipeline}
  private ensureShadowPipeline():any{if(this.shadowPipeline)return this.shadowPipeline;const module=this.device.createShaderModule({code:VSR_SPATIAL_SHADOW_WGSL_V04});this.shadowPipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs_shadow',buffers:[{arrayStride:72,attributes:[{shaderLocation:0,offset:0,format:'float32x3'},{shaderLocation:4,offset:40,format:'float32x4'},{shaderLocation:5,offset:56,format:'float32x4'}]}]},primitive:{topology:'triangle-list',frontFace:'ccw',cullMode:'back'},depthStencil:{format:'depth32float',depthWriteEnabled:true,depthCompare:'less'}});return this.shadowPipeline}
  private ensureCullingPipelines():{reset:any;cull:any;finalize:any}{if(this.cullingPipelines)return this.cullingPipelines;const module=this.device.createShaderModule({code:VSR_SPATIAL_CULL_WGSL_V04}),bindGroupLayout=this.device.createBindGroupLayout({entries:[{binding:0,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'uniform'}},{binding:1,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'read-only-storage'}},{binding:2,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},{binding:3,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},{binding:4,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}}]}),layout=this.device.createPipelineLayout({bindGroupLayouts:[bindGroupLayout]}),make=(entryPoint:string)=>this.device.createComputePipeline({layout,compute:{module,entryPoint}});this.cullingBindGroupLayout=bindGroupLayout;this.cullingPipelines={reset:make('cs_reset'),cull:make('cs_cull'),finalize:make('cs_finalize')};return this.cullingPipelines}
  private uploadBuffer(data:ArrayBufferView,usage:number):any{const size=Math.max(4,Math.ceil(data.byteLength/4)*4),buffer=this.device.createBuffer({size,usage:usage|GPU_BUFFER_USAGE.COPY_DST});if(data.byteLength)this.device.queue.writeBuffer(buffer,0,data.buffer,data.byteOffset,data.byteLength);return buffer}
  private trackBuffer(key:string,buffers:any[],byteLength:number,onEvict:()=>void):void{this.bufferResidency.delete(key);this.bufferResidency.set(key,{buffers,byteLength,lastUsedFrame:this.renderSerial,onEvict});this.bufferUploadsThisFrame++}
  private touchBuffer(key:string):void{const entry=this.bufferResidency.get(key);if(entry)entry.lastUsedFrame=this.renderSerial}
  private trimBufferResidency(maxBytes:number):number{let residentBytes=[...this.bufferResidency.values()].reduce((sum,entry)=>sum+entry.byteLength,0);if(residentBytes<=maxBytes)return residentBytes;const candidates=[...this.bufferResidency.entries()].filter(([,entry])=>entry.lastUsedFrame!==this.renderSerial).sort(([a,left],[b,right])=>left.lastUsedFrame-right.lastUsedFrame||a.localeCompare(b));for(const [key,entry] of candidates){if(residentBytes<=maxBytes)break;for(const buffer of entry.buffers)buffer.destroy?.();entry.onEvict();this.bufferResidency.delete(key);residentBytes-=entry.byteLength;this.bufferEvictionsThisFrame++}return residentBytes}
  private mesh(scene:VSRSpatialScene3D,meshId:string):{vertex:any;index:any;indexCount:number;root:string}{const source=scene.meshes.find(mesh=>mesh.id===meshId);if(!source)throw new Error(`Missing mesh ${meshId}`);const root=cryptographicHash(source),key=`mesh:${meshId}`,cached=this.meshBuffers.get(meshId);if(cached?.root===root&&this.bufferResidency.has(key)){this.touchBuffer(key);return cached}cached?.vertex.destroy?.();cached?.index.destroy?.();const vertexData=packSpatialVertexBuffer(source),indexData=packSpatialIndexBuffer(source),value={vertex:this.uploadBuffer(vertexData,GPU_BUFFER_USAGE.VERTEX),index:this.uploadBuffer(indexData,GPU_BUFFER_USAGE.INDEX),indexCount:source.indices.length,root};this.meshBuffers.set(meshId,value);this.trackBuffer(key,[value.vertex,value.index],vertexData.byteLength+indexData.byteLength,()=>{if(this.meshBuffers.get(meshId)?.root===root)this.meshBuffers.delete(meshId)});return value}
  private material(scene:VSRSpatialScene3D,materialId:string):any{const source=scene.materials.find(material=>material.id===materialId)??{id:materialId},root=cryptographicHash(source),key=`material:${materialId}`,cached=this.materialBuffers.get(materialId);if(cached?.root===root&&this.bufferResidency.has(key)){this.touchBuffer(key);return cached.buffer}cached?.buffer.destroy?.();const data=packSpatialMaterialUniform(source),buffer=this.uploadBuffer(data,GPU_BUFFER_USAGE.UNIFORM);this.materialBuffers.set(materialId,{buffer,root});this.trackBuffer(key,[buffer],data.byteLength,()=>{if(this.materialBuffers.get(materialId)?.root===root)this.materialBuffers.delete(materialId)});return buffer}
  private ensureFrameBuffers(plan:VSRSpatialFramePlan,temporalHistoryValid:boolean,previousViewProjection:Mat4):void{const cameraBytes=packSpatialCameraUniform(plan);if(!this.cameraBuffer)this.cameraBuffer=this.uploadBuffer(cameraBytes,GPU_BUFFER_USAGE.UNIFORM);else this.device.queue.writeBuffer(this.cameraBuffer,0,cameraBytes.buffer,cameraBytes.byteOffset,cameraBytes.byteLength);const lightBytes=packSpatialLightBuffer(plan.lights);if(!this.lightBuffer||this.lightBufferSize!==lightBytes.byteLength){this.lightBuffer?.destroy?.();this.lightBuffer=this.uploadBuffer(lightBytes,GPU_BUFFER_USAGE.STORAGE);this.lightBufferSize=lightBytes.byteLength}else this.device.queue.writeBuffer(this.lightBuffer,0,lightBytes.buffer,lightBytes.byteOffset,lightBytes.byteLength);const probeBytes=packSpatialEnvironmentProbeBuffer(plan.environment);if(!this.environmentProbeBuffer||this.environmentProbeBufferSize!==probeBytes.byteLength){this.environmentProbeBuffer?.destroy?.();this.environmentProbeBuffer=this.uploadBuffer(probeBytes,GPU_BUFFER_USAGE.STORAGE);this.environmentProbeBufferSize=probeBytes.byteLength}else this.device.queue.writeBuffer(this.environmentProbeBuffer,0,probeBytes.buffer,probeBytes.byteOffset,probeBytes.byteLength);const volumeBytes=packSpatialIrradianceVolumeFieldBuffer(plan.environment);if(!this.environmentVolumeBuffer||this.environmentVolumeBufferSize!==volumeBytes.byteLength){this.environmentVolumeBuffer?.destroy?.();this.environmentVolumeBuffer=this.uploadBuffer(volumeBytes,GPU_BUFFER_USAGE.STORAGE);this.environmentVolumeBufferSize=volumeBytes.byteLength}else this.device.queue.writeBuffer(this.environmentVolumeBuffer,0,volumeBytes.buffer,volumeBytes.byteOffset,volumeBytes.byteLength);const postBytes=packSpatialPostProcess(plan.postProcess,temporalHistoryValid);if(!this.postBuffer)this.postBuffer=this.uploadBuffer(postBytes,GPU_BUFFER_USAGE.UNIFORM);else this.device.queue.writeBuffer(this.postBuffer,0,postBytes.buffer,postBytes.byteOffset,postBytes.byteLength);const temporalBytes=packSpatialTemporalUniform(plan.camera.viewProjectionMatrix,previousViewProjection);if(!this.temporalBuffer)this.temporalBuffer=this.uploadBuffer(temporalBytes,GPU_BUFFER_USAGE.UNIFORM);else this.device.queue.writeBuffer(this.temporalBuffer,0,temporalBytes.buffer,temporalBytes.byteOffset,temporalBytes.byteLength);const size=`${plan.viewport.width}x${plan.viewport.height}`;if(size!==this.depthSize){this.depthTexture?.destroy?.();this.depthTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'depth32float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING});this.depthSize=size}if(size!==this.sceneColorSize){this.sceneColorTexture?.destroy?.();this.sceneColorTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_SRC});this.sceneColorSize=size}if(size!==this.historySize){this.temporalDepthTexture?.destroy?.();this.temporalReactiveTexture?.destroy?.();this.historyTexture?.destroy?.();this.historyDepthTexture?.destroy?.();this.temporalDepthTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'r32float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_SRC});this.temporalReactiveTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING});this.historyTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_DST});this.historyDepthTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'r32float',usage:GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_DST});this.historySize=size;this.historyValid=false}const shadowCamera=resolveSpatialShadowCamera(plan),shadowSize=shadowCamera?.size??Math.max(1,plan.budget.shadowMapSize);if(shadowSize!==this.shadowSize){this.shadowTexture?.destroy?.();this.shadowTexture=this.device.createTexture({size:[shadowSize,shadowSize,1],format:'depth32float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING});this.shadowSize=shadowSize}const shadowBytes=packSpatialShadowUniform(shadowCamera);if(!this.shadowUniformBuffer)this.shadowUniformBuffer=this.uploadBuffer(shadowBytes,GPU_BUFFER_USAGE.UNIFORM);else this.device.queue.writeBuffer(this.shadowUniformBuffer,0,shadowBytes.buffer,shadowBytes.byteOffset,shadowBytes.byteLength);if(!this.shadowSampler)this.shadowSampler=this.device.createSampler({magFilter:'nearest',minFilter:'nearest',addressModeU:'clamp-to-edge',addressModeV:'clamp-to-edge'});if(!this.toneMapSampler)this.toneMapSampler=this.device.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'clamp-to-edge',addressModeV:'clamp-to-edge'});this.ensureOitFrameBuffers(plan)}
  private ensureTemporalVelocityBuffers(plan:VSRSpatialFramePlan):void{const size=`${plan.viewport.width}x${plan.viewport.height}x1`;if(this.temporalVelocitySize!==size){this.temporalVelocityTexture?.destroy?.();this.temporalVelocityTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:GPU_TEXTURE_USAGE.RENDER_ATTACHMENT|GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_SRC});this.temporalVelocitySize=size}if(this.historyVelocitySize!==size){this.historyVelocityTexture?.destroy?.();this.historyVelocityTexture=this.device.createTexture({size:[plan.viewport.width,plan.viewport.height,1],format:'rgba16float',usage:GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.COPY_DST});this.historyVelocitySize=size;this.historyValid=false}}
  private textureResource(scene:VSRSpatialScene3D,textureId:string|undefined,fallback:'base'|'metallic-roughness'|'normal'|'occlusion'|'emissive'|'environment'|'lightmap'|'reactive'):{view:any;sampler:any}{
    const source=textureId?scene.textures?.find(texture=>texture.id===textureId):undefined,key=source?`texture:${source.id}:${fallback}`:`fallback:${fallback}`,root=cryptographicHash(source??{fallback}),cached=this.textures.get(key);let texture=cached?.texture;
    const fallbackPixels=fallback==='normal'?[128,128,255,255]:fallback==='metallic-roughness'?[255,255,0,255]:fallback==='reactive'?[0,0,0,255]:[255,255,255,255],levels:VSRSpatialTextureLevel[]=source?[source,...(source.mipmaps??[])]:[{width:1,height:1,pixels:fallbackPixels}];
    if(!cached||cached.root!==root){cached?.texture.destroy?.();texture=this.device.createTexture({size:[levels[0]!.width,levels[0]!.height,1],mipLevelCount:levels.length,format:((fallback==='base'||fallback==='emissive'||fallback==='environment')&&source?.colorSpace!=='linear')?'rgba8unorm-srgb':'rgba8unorm',usage:GPU_TEXTURE_USAGE.COPY_DST|GPU_TEXTURE_USAGE.TEXTURE_BINDING});for(const [mipIndex,level] of levels.entries()){const bytesPerRow=Math.max(256,Math.ceil(level.width*4/256)*256),data=new Uint8Array(bytesPerRow*level.height);for(let y=0;y<level.height;y++)for(let x=0;x<level.width;x++){const sourceIndex=(y*level.width+x)*4,dataIndex=y*bytesPerRow+x*4;data[dataIndex]=level.pixels[sourceIndex]??255;data[dataIndex+1]=level.pixels[sourceIndex+1]??255;data[dataIndex+2]=level.pixels[sourceIndex+2]??255;data[dataIndex+3]=level.pixels[sourceIndex+3]??255}this.device.queue.writeTexture({texture,mipLevel:mipIndex},data,{bytesPerRow,rowsPerImage:level.height},[level.width,level.height,1])}this.textures.set(key,{texture,root,byteLength:levels.reduce((sum,level)=>sum+level.pixels.length,0),lastUsedFrame:this.renderSerial});this.textureUploadsThisFrame++}
    const entry=this.textures.get(key)!;entry.lastUsedFrame=this.renderSerial;texture=entry.texture;const filter=source?.filter??(fallback==='environment'?'linear':'nearest'),hasMipmaps=levels.length>1,samplerKey=source?`${source.id}:${filter}:${source.wrapU??'repeat'}:${source.wrapV??(fallback==='environment'?'clamp':'repeat')}:${levels.length}`:`fallback:${fallback}`;let sampler=this.samplers.get(samplerKey);if(!sampler){sampler=this.device.createSampler({magFilter:filter==='nearest'?'nearest':'linear',minFilter:filter==='nearest'?'nearest':'linear',...(hasMipmaps?{mipmapFilter:'linear'}:{}),addressModeU:source?.wrapU==='clamp'?'clamp-to-edge':'repeat',addressModeV:source?.wrapV==='clamp'||fallback==='environment'&&source?.wrapV===undefined?'clamp-to-edge':'repeat'});this.samplers.set(samplerKey,sampler)}return{view:texture.createView(),sampler}}
  private trimTextureResidency(maxBytes:number):number{let residentBytes=[...this.textures.values()].reduce((sum,entry)=>sum+entry.byteLength,0);if(residentBytes<=maxBytes)return residentBytes;const candidates=[...this.textures.entries()].filter(([,entry])=>entry.lastUsedFrame!==this.renderSerial).sort(([a,left],[b,right])=>left.lastUsedFrame-right.lastUsedFrame||a.localeCompare(b));for(const [key,entry] of candidates){if(residentBytes<=maxBytes)break;entry.texture.destroy?.();this.textures.delete(key);residentBytes-=entry.byteLength;this.textureEvictionsThisFrame++}return residentBytes}
  private objectBuffer(packet:VSRSpatialDrawPacket):any{const data=packSpatialObjectUniform({...packet,worldMatrix:identityMat4()}),key=`object:${packet.nodeId}`;let buffer=this.objectBuffers.get(packet.nodeId);if(!buffer||!this.bufferResidency.has(key)){buffer=this.uploadBuffer(data,GPU_BUFFER_USAGE.UNIFORM);this.objectBuffers.set(packet.nodeId,buffer);this.trackBuffer(key,[buffer],data.byteLength,()=>this.objectBuffers.delete(packet.nodeId))}else{this.device.queue.writeBuffer(buffer,0,data.buffer,data.byteOffset,data.byteLength);this.touchBuffer(key)}return buffer}
  private instanceBuffer(packet:VSRSpatialDrawPacket):any{const data=packSpatialInstanceBuffer(packet),root=cryptographicHash(packetInstances(packet)),key=`instance:${packet.nodeId}`,cached=this.instanceBuffers.get(packet.nodeId);if(!cached||!this.bufferResidency.has(key)||cached.byteLength!==data.byteLength){cached?.buffer.destroy?.();const buffer=this.uploadBuffer(data,GPU_BUFFER_USAGE.STORAGE),value={buffer,root,byteLength:data.byteLength};this.instanceBuffers.set(packet.nodeId,value);this.trackBuffer(key,[buffer],data.byteLength,()=>{if(this.instanceBuffers.get(packet.nodeId)?.root===root)this.instanceBuffers.delete(packet.nodeId)});return buffer}if(cached.root!==root){this.device.queue.writeBuffer(cached.buffer,0,data.buffer,data.byteOffset,data.byteLength);this.instanceBuffers.set(packet.nodeId,{...cached,root})}this.touchBuffer(key);return cached.buffer}
  private identityIndexBuffer(packet:VSRSpatialDrawPacket):any{const data=packSpatialVisibleInstanceIndices(packet),root=cryptographicHash(data),key=`identity:${packet.nodeId}`,cached=this.identityIndexBuffers.get(packet.nodeId);if(!cached||!this.bufferResidency.has(key)||cached.byteLength!==data.byteLength){cached?.buffer.destroy?.();const buffer=this.uploadBuffer(data,GPU_BUFFER_USAGE.STORAGE),value={buffer,root,byteLength:data.byteLength};this.identityIndexBuffers.set(packet.nodeId,value);this.trackBuffer(key,[buffer],data.byteLength,()=>{if(this.identityIndexBuffers.get(packet.nodeId)?.root===root)this.identityIndexBuffers.delete(packet.nodeId)});return buffer}this.touchBuffer(key);return cached.buffer}
  private shadowCullingCamera(camera:VSRSpatialShadowCamera):any{const data=transposeMat4(camera.viewProjection);if(!this.shadowCullingCameraBuffer)this.shadowCullingCameraBuffer=this.uploadBuffer(data,GPU_BUFFER_USAGE.UNIFORM);else this.device.queue.writeBuffer(this.shadowCullingCameraBuffer,0,data.buffer,data.byteOffset,data.byteLength);return this.shadowCullingCameraBuffer}
  private culling(packet:VSRSpatialDrawPacket,buffers:Map<string,VSRSpatialGPUCullingRecord>=this.cullingBuffers):VSRSpatialGPUCullingRecord{
    const boundsData=packSpatialInstanceBoundsBuffer(packet),identity=packSpatialVisibleInstanceIndices(packet),command=packSpatialIndirectDrawCommand(packet),root=cryptographicHash({bounds:[...boundsData],command:[...command]}),cached=buffers.get(packet.nodeId),key=`${buffers===this.cullingBuffers?'culling':'shadow-culling'}:${packet.nodeId}`;
    if(!cached||!this.bufferResidency.has(key)||cached.byteLength!==boundsData.byteLength){cached?.bounds.destroy?.();cached?.visible.destroy?.();cached?.counter.destroy?.();cached?.indirect.destroy?.();const counter=new Uint32Array([0]),value={bounds:this.uploadBuffer(boundsData,GPU_BUFFER_USAGE.STORAGE),visible:this.uploadBuffer(identity,GPU_BUFFER_USAGE.STORAGE),counter:this.uploadBuffer(counter,GPU_BUFFER_USAGE.STORAGE),indirect:this.uploadBuffer(command,GPU_BUFFER_USAGE.STORAGE|GPU_BUFFER_USAGE.INDIRECT),root,byteLength:boundsData.byteLength};buffers.set(packet.nodeId,value);this.trackBuffer(key,[value.bounds,value.visible,value.counter,value.indirect],boundsData.byteLength+identity.byteLength+counter.byteLength+command.byteLength,()=>{if(buffers.get(packet.nodeId)===value)buffers.delete(packet.nodeId)});return value}
    if(cached.root!==root){this.device.queue.writeBuffer(cached.bounds,0,boundsData.buffer,boundsData.byteOffset,boundsData.byteLength);this.device.queue.writeBuffer(cached.visible,0,identity.buffer,identity.byteOffset,identity.byteLength);this.device.queue.writeBuffer(cached.counter,0,new Uint32Array([0]).buffer,0,4);this.device.queue.writeBuffer(cached.indirect,0,command.buffer,command.byteOffset,command.byteLength);buffers.set(packet.nodeId,{...cached,root})}this.touchBuffer(key);return cached
  }
  private deformation(scene:VSRSpatialScene3D,packet:VSRSpatialDrawPacket):{joint:any;morph:any;uniform:any}{const mesh=scene.meshes.find(entry=>entry.id===packet.meshId);if(!mesh)throw new Error(`Missing mesh ${packet.meshId}`);const root=cryptographicHash({deformation:packet.deformationRoot,morphTargets:mesh.morphTargets??[]}),key=`deformation:${packet.nodeId}`,cached=this.deformationBuffers.get(packet.nodeId);if(cached?.root===root&&this.bufferResidency.has(key)){this.touchBuffer(key);return cached}cached?.joint.destroy?.();cached?.morph.destroy?.();cached?.uniform.destroy?.();const jointData=packSpatialJointBuffer(packet),morphData=packSpatialMorphBuffer(mesh),uniformData=packSpatialDeformationUniform(packet,mesh.positions.length/3,mesh.morphTargets?.length??0),joint=this.uploadBuffer(jointData,GPU_BUFFER_USAGE.STORAGE),morph=this.uploadBuffer(morphData,GPU_BUFFER_USAGE.STORAGE),uniform=this.uploadBuffer(uniformData,GPU_BUFFER_USAGE.UNIFORM),value={joint,morph,uniform,root};this.deformationBuffers.set(packet.nodeId,value);this.trackBuffer(key,[joint,morph,uniform],jointData.byteLength+morphData.byteLength+uniformData.byteLength,()=>{if(this.deformationBuffers.get(packet.nodeId)?.root===root)this.deformationBuffers.delete(packet.nodeId)});return value}
  private objectGroup(pipeline:any,buffer:any,instanceBuffer:any,deformation:{joint:any;morph:any;uniform:any},visibleIndexBuffer:any):any{return this.device.createBindGroup({layout:pipeline.getBindGroupLayout(1),entries:[{binding:0,resource:{buffer}},{binding:1,resource:{buffer:deformation.joint}},{binding:2,resource:{buffer:deformation.uniform}},{binding:3,resource:{buffer:deformation.morph}},{binding:4,resource:{buffer:instanceBuffer}},{binding:5,resource:{buffer:visibleIndexBuffer}}]})}
  private materialGroup(pipeline:any,scene:VSRSpatialScene3D,packet:VSRSpatialDrawPacket):any{const material=scene.materials.find(entry=>entry.id===packet.materialId),base=this.textureResource(scene,material?.baseColorTextureId,'base'),metallicRoughness=this.textureResource(scene,material?.metallicRoughnessTextureId,'metallic-roughness'),normal=this.textureResource(scene,material?.normalTextureId,'normal'),occlusion=this.textureResource(scene,material?.occlusionTextureId,'occlusion'),emissive=this.textureResource(scene,material?.emissiveTextureId,'emissive'),lightmap=this.textureResource(scene,material?.lightmapTextureId,'lightmap'),reactive=this.textureResource(scene,material?.reactiveMaskTextureId,'reactive');return this.device.createBindGroup({layout:pipeline.getBindGroupLayout(2),entries:[{binding:0,resource:{buffer:this.material(scene,packet.materialId)}},{binding:1,resource:base.sampler},{binding:2,resource:base.view},{binding:3,resource:metallicRoughness.sampler},{binding:4,resource:metallicRoughness.view},{binding:5,resource:normal.sampler},{binding:6,resource:normal.view},{binding:7,resource:occlusion.sampler},{binding:8,resource:occlusion.view},{binding:9,resource:emissive.sampler},{binding:10,resource:emissive.view},{binding:11,resource:lightmap.sampler},{binding:12,resource:lightmap.view},{binding:13,resource:reactive.sampler},{binding:14,resource:reactive.view}]})}
  private async renderWeightedOit(scene:VSRSpatialScene3D,plan:VSRSpatialFramePlan,compileMs:number):Promise<VSRSpatialWebGPUReceipt>{
    if(this.lost)throw new Error('WebGPU device is lost.');
    this.canvas.width=plan.viewport.width;this.canvas.height=plan.viewport.height;
    const pipeline=this.ensurePipeline(),oitPipeline=this.ensureOitPipeline(),shadowCamera=resolveSpatialShadowCamera(plan),gpuDriven=Boolean(plan.gpuDrivenCulling),uploadStart=now(),temporalSize=`${plan.viewport.width}x${plan.viewport.height}`;
    if(temporalSize!==this.historySize||plan.postProcess.temporalReset){this.historyValid=false;this.previousViewProjection=undefined}
    const previousViewProjection=this.previousViewProjection??plan.camera.viewProjectionMatrix;this.ensureFrameBuffers(plan,this.historyValid,previousViewProjection);
    if(!this.oitAccumulationTexture||!this.oitRevealageTexture||!this.oitReactiveTexture||!this.oitVelocityTexture||!this.resolvedColorTexture||!this.resolvedReactiveTexture||!this.resolvedVelocityTexture)throw new Error('Weighted OIT resources were not created.');
    const environmentResource=this.textureResource(scene,plan.environment.textureId,'environment'),cameraEntries=[{binding:0,resource:{buffer:this.cameraBuffer}},{binding:1,resource:this.shadowSampler},{binding:2,resource:this.shadowTexture.createView()},{binding:3,resource:{buffer:this.shadowUniformBuffer}},{binding:4,resource:environmentResource.sampler},{binding:5,resource:environmentResource.view},{binding:6,resource:{buffer:this.lightBuffer}},{binding:7,resource:{buffer:this.environmentProbeBuffer}},{binding:8,resource:{buffer:this.environmentVolumeBuffer}},{binding:9,resource:{buffer:this.temporalBuffer}}],cameraGroup=this.device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:cameraEntries}),oitCameraGroup=this.device.createBindGroup({layout:oitPipeline.getBindGroupLayout(0),entries:cameraEntries}),isTransparent=(packet:VSRSpatialDrawPacket)=>(scene.materials.find(material=>material.id===packet.materialId)?.alphaMode??'OPAQUE')==='BLEND',opaquePackets=plan.drawPackets.filter(packet=>!isTransparent(packet)),transparentPackets=plan.drawPackets.filter(isTransparent),shadowPackets=opaquePackets.filter(packet=>packet.castShadow),cullingRecords=new Map<string,VSRSpatialGPUCullingRecord>(),shadowCullingRecords=new Map<string,VSRSpatialGPUCullingRecord>();
    if(gpuDriven)for(const packet of plan.drawPackets)cullingRecords.set(packet.nodeId,this.culling(packet));
    if(gpuDriven&&shadowCamera)for(const packet of shadowPackets)shadowCullingRecords.set(packet.nodeId,this.culling(packet,this.shadowCullingBuffers));
    const uploadMs=now()-uploadStart,encodeStart=now(),encoder=this.device.createCommandEncoder();
    const encodeCulling=(cameraBuffer:any,records:Map<string,VSRSpatialGPUCullingRecord>,packets:VSRSpatialDrawPacket[]):void=>{const cullingPipelines=this.ensureCullingPipelines(),computePass=encoder.beginComputePass();for(const packet of packets){const culling=records.get(packet.nodeId)!;const group=this.device.createBindGroup({layout:this.cullingBindGroupLayout,entries:[{binding:0,resource:{buffer:cameraBuffer}},{binding:1,resource:{buffer:culling.bounds}},{binding:2,resource:{buffer:culling.visible}},{binding:3,resource:{buffer:culling.counter}},{binding:4,resource:{buffer:culling.indirect}}]});computePass.setBindGroup(0,group);computePass.setPipeline(cullingPipelines.reset);computePass.dispatchWorkgroups(1);computePass.setPipeline(cullingPipelines.cull);computePass.dispatchWorkgroups(Math.max(1,Math.ceil(packetInstanceCount(packet)/64)));computePass.setPipeline(cullingPipelines.finalize);computePass.dispatchWorkgroups(1)}computePass.end()};
    if(gpuDriven&&shadowCamera)encodeCulling(this.shadowCullingCamera(shadowCamera),shadowCullingRecords,shadowPackets);if(gpuDriven)encodeCulling(this.cameraBuffer,cullingRecords,plan.drawPackets);
    if(shadowCamera){const shadowPipeline=this.ensureShadowPipeline(),shadowGroup=this.device.createBindGroup({layout:shadowPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.shadowUniformBuffer}}]}),shadowPass=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.shadowTexture.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});shadowPass.setPipeline(shadowPipeline);shadowPass.setBindGroup(0,shadowGroup);for(const packet of shadowPackets){const mesh=this.mesh(scene,packet.meshId),objectBuffer=this.objectBuffer(packet),instanceBuffer=this.instanceBuffer(packet),deformation=this.deformation(scene,packet),culling=gpuDriven?shadowCullingRecords.get(packet.nodeId):undefined;shadowPass.setBindGroup(1,this.objectGroup(shadowPipeline,objectBuffer,instanceBuffer,deformation,culling?.visible??this.identityIndexBuffer(packet)));shadowPass.setVertexBuffer(0,mesh.vertex);shadowPass.setIndexBuffer(mesh.index,'uint32');if(culling)shadowPass.drawIndexedIndirect(culling.indirect,0);else shadowPass.drawIndexed(mesh.indexCount,packetInstanceCount(packet),0,0,0)}shadowPass.end()}
     const scenePass=encoder.beginRenderPass({colorAttachments:[{view:this.sceneColorTexture.createView(),clearValue:{r:.02,g:.035,b:.075,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalDepthTexture.createView(),clearValue:{r:1,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalReactiveTexture.createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalVelocityTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}],depthStencilAttachment:{view:this.depthTexture.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});scenePass.setPipeline(pipeline);scenePass.setBindGroup(0,cameraGroup);for(const packet of opaquePackets.sort((a,b)=>a.nodeId.localeCompare(b.nodeId))){const mesh=this.mesh(scene,packet.meshId),objectBuffer=this.objectBuffer(packet),instanceBuffer=this.instanceBuffer(packet),deformation=this.deformation(scene,packet),culling=gpuDriven?cullingRecords.get(packet.nodeId):undefined;scenePass.setBindGroup(1,this.objectGroup(pipeline,objectBuffer,instanceBuffer,deformation,culling?.visible??this.identityIndexBuffer(packet)));scenePass.setBindGroup(2,this.materialGroup(pipeline,scene,packet));scenePass.setVertexBuffer(0,mesh.vertex);scenePass.setIndexBuffer(mesh.index,'uint32');if(culling)scenePass.drawIndexedIndirect(culling.indirect,0);else scenePass.drawIndexed(mesh.indexCount,packetInstanceCount(packet),0,0,0)}scenePass.end();
     const oitPass=encoder.beginRenderPass({colorAttachments:[{view:this.oitAccumulationTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'},{view:this.oitRevealageTexture.createView(),clearValue:{r:1,g:1,b:1,a:1},loadOp:'clear',storeOp:'store'},{view:this.oitReactiveTexture.createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.oitVelocityTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}],depthStencilAttachment:{view:this.depthTexture.createView(),depthLoadOp:'load',depthStoreOp:'store'}});oitPass.setPipeline(oitPipeline);oitPass.setBindGroup(0,oitCameraGroup);for(const packet of transparentPackets.sort((a,b)=>a.nodeId.localeCompare(b.nodeId))){const mesh=this.mesh(scene,packet.meshId),objectBuffer=this.objectBuffer(packet),instanceBuffer=this.instanceBuffer(packet),deformation=this.deformation(scene,packet),culling=gpuDriven?cullingRecords.get(packet.nodeId):undefined;oitPass.setBindGroup(1,this.objectGroup(oitPipeline,objectBuffer,instanceBuffer,deformation,culling?.visible??this.identityIndexBuffer(packet)));oitPass.setBindGroup(2,this.materialGroup(oitPipeline,scene,packet));oitPass.setVertexBuffer(0,mesh.vertex);oitPass.setIndexBuffer(mesh.index,'uint32');if(culling)oitPass.drawIndexedIndirect(culling.indirect,0);else oitPass.drawIndexed(mesh.indexCount,packetInstanceCount(packet),0,0,0)}oitPass.end();
     const compositePipeline=this.ensureOitCompositePipeline(),compositePass=encoder.beginRenderPass({colorAttachments:[{view:this.resolvedColorTexture.createView(),clearValue:{r:.02,g:.035,b:.075,a:1},loadOp:'clear',storeOp:'store'},{view:this.resolvedReactiveTexture.createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.resolvedVelocityTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}]});compositePass.setPipeline(compositePipeline);compositePass.setBindGroup(0,this.device.createBindGroup({layout:compositePipeline.getBindGroupLayout(0),entries:[{binding:0,resource:this.toneMapSampler},{binding:1,resource:this.sceneColorTexture.createView()},{binding:2,resource:this.oitAccumulationTexture.createView()},{binding:3,resource:this.oitRevealageTexture.createView()},{binding:4,resource:this.temporalReactiveTexture.createView()},{binding:5,resource:this.oitReactiveTexture.createView()},{binding:6,resource:this.temporalVelocityTexture.createView()},{binding:7,resource:this.oitVelocityTexture.createView()}]}));compositePass.draw(3);compositePass.end();
     const toneMapPipeline=this.ensureToneMapPipeline(),toneMapPass=encoder.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.02,g:.035,b:.075,a:1},loadOp:'clear',storeOp:'store'}]});toneMapPass.setPipeline(toneMapPipeline);toneMapPass.setBindGroup(0,this.device.createBindGroup({layout:toneMapPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:this.toneMapSampler},{binding:1,resource:this.resolvedColorTexture.createView()},{binding:2,resource:{buffer:this.postBuffer}},{binding:3,resource:this.depthTexture.createView()},{binding:4,resource:this.historyTexture.createView()},{binding:5,resource:{buffer:this.temporalBuffer}},{binding:6,resource:this.historyDepthTexture.createView()},{binding:7,resource:this.resolvedReactiveTexture.createView()},{binding:8,resource:this.resolvedVelocityTexture.createView()},{binding:9,resource:this.historyVelocityTexture.createView()}]}));toneMapPass.draw(3);toneMapPass.end();encoder.copyTextureToTexture?.({texture:this.resolvedColorTexture},{texture:this.historyTexture},[plan.viewport.width,plan.viewport.height,1]);encoder.copyTextureToTexture?.({texture:this.temporalDepthTexture},{texture:this.historyDepthTexture},[plan.viewport.width,plan.viewport.height,1]);encoder.copyTextureToTexture?.({texture:this.resolvedVelocityTexture},{texture:this.historyVelocityTexture},[plan.viewport.width,plan.viewport.height,1]);const commands=encoder.finish(),encodeMs=now()-encodeStart,submitStart=now();this.device.queue.submit([commands]);await this.device.queue.onSubmittedWorkDone?.();this.historyValid=true;this.previousViewProjection=[...plan.camera.viewProjectionMatrix] as Mat4;this.previousWorldMatrices=Object.fromEntries(plan.drawPackets.flatMap(packet=>packetInstances(packet).map(instance=>[instance.nodeId,[...instance.worldMatrix] as Mat4])));const textureBytesResident=this.trimTextureResidency(plan.budget.gpuTextureBudgetBytes),bufferBytesResident=this.trimBufferResidency(plan.budget.gpuBufferBudgetBytes),submitMs=now()-submitStart,base={format:'vsr.spatial-webgpu-receipt.v0.4' as const,frameRoot:plan.frameRoot,sceneId:scene.sceneId,adapterName:this.adapterName,drawCalls:plan.drawPackets.length,triangles:plan.stats.triangleCount,submitted:true,deviceLost:this.lost,...(this.lostReason?{deviceLostReason:this.lostReason}:{}),compileMs,uploadMs,encodeMs,submitMs,materialTextureBindings:plan.stats.materialTextureBindings,shadowPasses:shadowCamera?1:0,oitPasses:2,velocityPasses:1,toneMapPasses:1,ssgiPasses:plan.postProcess.ssgiIntensity>0?1:0,irradianceCacheProbes:plan.environment.irradianceBakeRoot?plan.environment.probes?.length??0:0,transparentDraws:plan.stats.transparentDraws,visibleInstances:plan.stats.visibleInstances??plan.drawPackets.reduce((sum,packet)=>sum+packetInstanceCount(packet),0),instancedDraws:plan.stats.instancedDraws??plan.drawPackets.filter(packet=>packetInstanceCount(packet)>1).length,gpuDrivenDraws:gpuDriven?plan.drawPackets.length:0,gpuDrivenShadowDraws:gpuDriven&&shadowCamera?shadowPackets.length:0,textureBytesResident,textureUploads:this.textureUploadsThisFrame,textureEvictions:this.textureEvictionsThisFrame,bufferBytesResident,bufferUploads:this.bufferUploadsThisFrame,bufferEvictions:this.bufferEvictionsThisFrame};return{...base,receiptRoot:cryptographicHash(base)}
  }

  async render(scene:VSRSpatialScene3D,options:VSRSpatialCompileOptions={}):Promise<VSRSpatialWebGPUReceipt>{
    this.renderSerial++;this.textureUploadsThisFrame=0;this.textureEvictionsThisFrame=0;this.bufferUploadsThisFrame=0;this.bufferEvictionsThisFrame=0;const compileOptions=this.previousWorldMatrices?{...options,previousWorldMatrices:this.previousWorldMatrices}:options,compileStart=now(),plan=compileSpatialFrame(scene,compileOptions),verification=verifySpatialFrame(plan);
    if(!verification.ok)throw new Error(verification.diagnostics.join('; '));
    const compileMs=now()-compileStart;
    if(plan.transparencyMode==='weighted-blended-oit'&&plan.stats.transparentDraws>0)return this.renderWeightedOit(scene,plan,compileMs).then(receipt=>{const {receiptRoot:_receiptRoot,...base}=receipt,enriched={...base,irradianceVolumeSamples:spatialIrradianceVolumeSampleCount(plan.environment)};return{...enriched,receiptRoot:cryptographicHash(enriched)}});
    if(this.lost)throw new Error('WebGPU device is lost.');
    this.canvas.width=plan.viewport.width;this.canvas.height=plan.viewport.height;
    const pipeline=this.ensurePipeline(),blendPipeline=this.ensureBlendPipeline(),shadowCamera=resolveSpatialShadowCamera(plan),gpuDriven=Boolean(plan.gpuDrivenCulling),uploadStart=now(),temporalSize=`${plan.viewport.width}x${plan.viewport.height}`;
    if(temporalSize!==this.historySize||plan.postProcess.temporalReset){this.historyValid=false;this.previousViewProjection=undefined}
    const previousViewProjection=this.previousViewProjection??plan.camera.viewProjectionMatrix;
    this.ensureFrameBuffers(plan,this.historyValid,previousViewProjection);this.ensureTemporalVelocityBuffers(plan);
    const environmentResource=this.textureResource(scene,plan.environment.textureId,'environment'),cameraEntries=[{binding:0,resource:{buffer:this.cameraBuffer}},{binding:1,resource:this.shadowSampler},{binding:2,resource:this.shadowTexture.createView()},{binding:3,resource:{buffer:this.shadowUniformBuffer}},{binding:4,resource:environmentResource.sampler},{binding:5,resource:environmentResource.view},{binding:6,resource:{buffer:this.lightBuffer}},{binding:7,resource:{buffer:this.environmentProbeBuffer}},{binding:8,resource:{buffer:this.environmentVolumeBuffer}},{binding:9,resource:{buffer:this.temporalBuffer}}],cameraGroup=this.device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:cameraEntries}),blendCameraGroup=this.device.createBindGroup({layout:blendPipeline.getBindGroupLayout(0),entries:cameraEntries}),shadowPackets=plan.drawPackets.filter(entry=>entry.castShadow),cullingRecords=new Map<string,VSRSpatialGPUCullingRecord>(),shadowCullingRecords=new Map<string,VSRSpatialGPUCullingRecord>();
    if(gpuDriven)for(const packet of plan.drawPackets)cullingRecords.set(packet.nodeId,this.culling(packet));
    if(gpuDriven&&shadowCamera)for(const packet of shadowPackets)shadowCullingRecords.set(packet.nodeId,this.culling(packet,this.shadowCullingBuffers));
    const uploadMs=now()-uploadStart,encodeStart=now(),encoder=this.device.createCommandEncoder();
    const encodeCulling=(cameraBuffer:any,records:Map<string,VSRSpatialGPUCullingRecord>,packets:VSRSpatialDrawPacket[]):void=>{
      const cullingPipelines=this.ensureCullingPipelines(),computePass=encoder.beginComputePass();
      for(const packet of packets){const culling=records.get(packet.nodeId)!;const group=this.device.createBindGroup({layout:this.cullingBindGroupLayout,entries:[{binding:0,resource:{buffer:cameraBuffer}},{binding:1,resource:{buffer:culling.bounds}},{binding:2,resource:{buffer:culling.visible}},{binding:3,resource:{buffer:culling.counter}},{binding:4,resource:{buffer:culling.indirect}}]});computePass.setBindGroup(0,group);computePass.setPipeline(cullingPipelines.reset);computePass.dispatchWorkgroups(1);computePass.setPipeline(cullingPipelines.cull);computePass.dispatchWorkgroups(Math.max(1,Math.ceil(packetInstanceCount(packet)/64)));computePass.setPipeline(cullingPipelines.finalize);computePass.dispatchWorkgroups(1)}
      computePass.end();
    };
    if(gpuDriven&&shadowCamera)encodeCulling(this.shadowCullingCamera(shadowCamera),shadowCullingRecords,shadowPackets);
    if(gpuDriven)encodeCulling(this.cameraBuffer,cullingRecords,plan.drawPackets);
    if(shadowCamera){
      const shadowPipeline=this.ensureShadowPipeline(),shadowGroup=this.device.createBindGroup({layout:shadowPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.shadowUniformBuffer}}]}),shadowPass=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.shadowTexture.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});
      shadowPass.setPipeline(shadowPipeline);shadowPass.setBindGroup(0,shadowGroup);
      for(const packet of shadowPackets){const mesh=this.mesh(scene,packet.meshId),objectBuffer=this.objectBuffer(packet),instanceBuffer=this.instanceBuffer(packet),deformation=this.deformation(scene,packet),culling=gpuDriven?shadowCullingRecords.get(packet.nodeId):undefined;shadowPass.setBindGroup(1,this.objectGroup(shadowPipeline,objectBuffer,instanceBuffer,deformation,culling?.visible??this.identityIndexBuffer(packet)));shadowPass.setVertexBuffer(0,mesh.vertex);shadowPass.setIndexBuffer(mesh.index,'uint32');if(culling)shadowPass.drawIndexedIndirect(culling.indirect,0);else shadowPass.drawIndexed(mesh.indexCount,packetInstanceCount(packet),0,0,0)}
      shadowPass.end();
    }
    const pass=encoder.beginRenderPass({colorAttachments:[{view:this.sceneColorTexture.createView(),clearValue:{r:.02,g:.035,b:.075,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalDepthTexture.createView(),clearValue:{r:1,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalReactiveTexture.createView(),clearValue:{r:0,g:0,b:0,a:1},loadOp:'clear',storeOp:'store'},{view:this.temporalVelocityTexture.createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}],depthStencilAttachment:{view:this.depthTexture.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}});
    let activePipeline:any=pipeline,activeCameraGroup:any=cameraGroup;pass.setPipeline(activePipeline);pass.setBindGroup(0,activeCameraGroup);
    for(const packet of [...plan.drawPackets].sort((a,b)=>{const aBlend=(scene.materials.find(material=>material.id===a.materialId)?.alphaMode??'OPAQUE')==='BLEND',bBlend=(scene.materials.find(material=>material.id===b.materialId)?.alphaMode??'OPAQUE')==='BLEND';if(aBlend!==bBlend)return aBlend?1:-1;return(aBlend?b.distanceToCamera-a.distanceToCamera:a.distanceToCamera-b.distanceToCamera)||a.nodeId.localeCompare(b.nodeId)})){const transparent=(scene.materials.find(material=>material.id===packet.materialId)?.alphaMode??'OPAQUE')==='BLEND',packetPipeline=transparent?blendPipeline:pipeline;if(packetPipeline!==activePipeline){activePipeline=packetPipeline;activeCameraGroup=transparent?blendCameraGroup:cameraGroup;pass.setPipeline(activePipeline);pass.setBindGroup(0,activeCameraGroup)}const mesh=this.mesh(scene,packet.meshId),objectBuffer=this.objectBuffer(packet),instanceBuffer=this.instanceBuffer(packet),deformation=this.deformation(scene,packet),culling=gpuDriven?cullingRecords.get(packet.nodeId):undefined;pass.setBindGroup(1,this.objectGroup(packetPipeline,objectBuffer,instanceBuffer,deformation,culling?.visible??this.identityIndexBuffer(packet)));pass.setBindGroup(2,this.materialGroup(packetPipeline,scene,packet));pass.setVertexBuffer(0,mesh.vertex);pass.setIndexBuffer(mesh.index,'uint32');if(culling)pass.drawIndexedIndirect(culling.indirect,0);else pass.drawIndexed(mesh.indexCount,packetInstanceCount(packet),0,0,0)}
    pass.end();const toneMapPipeline=this.ensureToneMapPipeline(),toneMapPass=encoder.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.02,g:.035,b:.075,a:1},loadOp:'clear',storeOp:'store'}]});toneMapPass.setPipeline(toneMapPipeline);toneMapPass.setBindGroup(0,this.device.createBindGroup({layout:toneMapPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:this.toneMapSampler},{binding:1,resource:this.sceneColorTexture.createView()},{binding:2,resource:{buffer:this.postBuffer}},{binding:3,resource:this.depthTexture.createView()},{binding:4,resource:this.historyTexture.createView()},{binding:5,resource:{buffer:this.temporalBuffer}},{binding:6,resource:this.historyDepthTexture.createView()},{binding:7,resource:this.temporalReactiveTexture.createView()},{binding:8,resource:this.temporalVelocityTexture.createView()},{binding:9,resource:this.historyVelocityTexture.createView()}]}));toneMapPass.draw(3);toneMapPass.end();
    encoder.copyTextureToTexture?.({texture:this.sceneColorTexture},{texture:this.historyTexture},[plan.viewport.width,plan.viewport.height,1]);encoder.copyTextureToTexture?.({texture:this.temporalDepthTexture},{texture:this.historyDepthTexture},[plan.viewport.width,plan.viewport.height,1]);encoder.copyTextureToTexture?.({texture:this.temporalVelocityTexture},{texture:this.historyVelocityTexture},[plan.viewport.width,plan.viewport.height,1]);const commands=encoder.finish(),encodeMs=now()-encodeStart,submitStart=now();this.device.queue.submit([commands]);await this.device.queue.onSubmittedWorkDone?.();this.historyValid=true;this.previousViewProjection=[...plan.camera.viewProjectionMatrix] as Mat4;this.previousWorldMatrices=Object.fromEntries(plan.drawPackets.flatMap(packet=>packetInstances(packet).map(instance=>[instance.nodeId,[...instance.worldMatrix] as Mat4])));const textureBytesResident=this.trimTextureResidency(plan.budget.gpuTextureBudgetBytes),bufferBytesResident=this.trimBufferResidency(plan.budget.gpuBufferBudgetBytes),submitMs=now()-submitStart,base={format:'vsr.spatial-webgpu-receipt.v0.4' as const,frameRoot:plan.frameRoot,sceneId:scene.sceneId,adapterName:this.adapterName,drawCalls:plan.drawPackets.length,triangles:plan.stats.triangleCount,submitted:true,deviceLost:this.lost,...(this.lostReason?{deviceLostReason:this.lostReason}:{}),compileMs,uploadMs,encodeMs,submitMs,materialTextureBindings:plan.stats.materialTextureBindings,shadowPasses:shadowCamera?1:0,velocityPasses:1,toneMapPasses:1,ssgiPasses:plan.postProcess.ssgiIntensity>0?1:0,irradianceCacheProbes:plan.environment.irradianceBakeRoot?plan.environment.probes?.length??0:0,visibleInstances:plan.stats.visibleInstances??plan.drawPackets.reduce((sum,packet)=>sum+packetInstanceCount(packet),0),instancedDraws:plan.stats.instancedDraws??plan.drawPackets.filter(packet=>packetInstanceCount(packet)>1).length,gpuDrivenDraws:gpuDriven?plan.drawPackets.length:0,gpuDrivenShadowDraws:gpuDriven&&shadowCamera?shadowPackets.length:0,textureBytesResident,textureUploads:this.textureUploadsThisFrame,textureEvictions:this.textureEvictionsThisFrame,bufferBytesResident,bufferUploads:this.bufferUploadsThisFrame,bufferEvictions:this.bufferEvictionsThisFrame};
     const enriched={...base,irradianceVolumeSamples:spatialIrradianceVolumeSampleCount(plan.environment)};return{...enriched,receiptRoot:cryptographicHash(enriched)}
  }
  destroy():void{
    this.oitReactiveTexture?.destroy?.();this.oitVelocityTexture?.destroy?.();this.resolvedReactiveTexture?.destroy?.();this.resolvedVelocityTexture?.destroy?.();this.temporalReactiveTexture?.destroy?.();this.temporalVelocityTexture?.destroy?.();this.historyVelocityTexture?.destroy?.();
    for(const mesh of this.meshBuffers.values()){mesh.vertex.destroy?.();mesh.index.destroy?.()}for(const material of this.materialBuffers.values())material.buffer.destroy?.();for(const buffer of this.objectBuffers.values())buffer.destroy?.();for(const instance of this.instanceBuffers.values())instance.buffer.destroy?.();for(const identity of this.identityIndexBuffers.values())identity.buffer.destroy?.();
    for(const records of [this.cullingBuffers,this.shadowCullingBuffers])for(const culling of records.values()){culling.bounds.destroy?.();culling.visible.destroy?.();culling.counter.destroy?.();culling.indirect.destroy?.()}
    for(const deformation of this.deformationBuffers.values()){deformation.joint.destroy?.();deformation.morph.destroy?.();deformation.uniform.destroy?.()}for(const entry of this.textures.values())entry.texture.destroy?.();
    this.oitAccumulationTexture?.destroy?.();this.oitRevealageTexture?.destroy?.();this.oitVelocityTexture?.destroy?.();this.resolvedColorTexture?.destroy?.();this.resolvedVelocityTexture?.destroy?.();this.cameraBuffer?.destroy?.();this.lightBuffer?.destroy?.();this.environmentProbeBuffer?.destroy?.();this.environmentVolumeBuffer?.destroy?.();this.postBuffer?.destroy?.();this.temporalBuffer?.destroy?.();this.shadowCullingCameraBuffer?.destroy?.();this.shadowUniformBuffer?.destroy?.();this.depthTexture?.destroy?.();this.sceneColorTexture?.destroy?.();this.temporalDepthTexture?.destroy?.();this.historyTexture?.destroy?.();this.historyDepthTexture?.destroy?.();this.shadowTexture?.destroy?.();
    this.meshBuffers.clear();this.materialBuffers.clear();this.objectBuffers.clear();this.instanceBuffers.clear();this.identityIndexBuffers.clear();this.cullingBuffers.clear();this.shadowCullingBuffers.clear();this.deformationBuffers.clear();this.bufferResidency.clear();this.textures.clear();this.samplers.clear();this.pipeline=undefined;this.blendPipeline=undefined;this.oitPipeline=undefined;this.oitCompositePipeline=undefined;this.shadowPipeline=undefined;this.toneMapPipeline=undefined;this.cullingPipelines=undefined;this.cullingBindGroupLayout=undefined;this.oitAccumulationTexture=undefined;this.oitRevealageTexture=undefined;this.oitReactiveTexture=undefined;this.oitVelocityTexture=undefined;this.resolvedColorTexture=undefined;this.resolvedReactiveTexture=undefined;this.resolvedVelocityTexture=undefined;this.oitSize='';this.oitEnabled=false;this.sceneColorTexture=undefined;this.sceneColorSize='';this.temporalDepthTexture=undefined;this.temporalReactiveTexture=undefined;this.temporalVelocityTexture=undefined;this.historyTexture=undefined;this.historyDepthTexture=undefined;this.historyVelocityTexture=undefined;this.historySize='';this.temporalVelocitySize='';this.historyVelocitySize='';this.historyValid=false;this.temporalBuffer=undefined;this.environmentVolumeBuffer=undefined;this.environmentVolumeBufferSize=0;this.previousViewProjection=undefined;this.previousWorldMatrices=undefined
  }
}

export function verifySpatialWebGPUReceipt(receipt:VSRSpatialWebGPUReceipt):boolean{const {receiptRoot,...base}=receipt;return cryptographicHash(base)===receiptRoot}

export * from './lightmap-baking.js';
export * from './irradiance-volume.js';
export * from './irradiance-volume-field.js';

export function createSpatialShowcaseScene():VSRSpatialScene3D{return{format:VSR_SPATIAL_SCENE_FORMAT,sceneId:'spatial-showcase',title:'VSR v0.4 三维空间现实',background:'#07101e',environment:{diffuseColor:'#243b5a',specularColor:'#d9e7ff',intensity:.65},activeCameraId:'camera:main',meshes:[createCubeMesh('mesh:cube',1),createPlaneMesh('mesh:ground',9,9),createUVSphereMesh('mesh:sphere',.7,24,16),createCubeMesh('mesh:cube-low',1)],materials:[{id:'mat:blue-metal',baseColor:'#3b82f6',metallic:.72,roughness:.24},{id:'mat:red',baseColor:'#ef4444',metallic:.08,roughness:.45},{id:'mat:ground',baseColor:'#253449',metallic:.05,roughness:.85,doubleSided:true},{id:'mat:emissive',baseColor:'#5eead4',metallic:.2,roughness:.3,emissive:'#14b8a6',emissiveStrength:.25}],nodes:[{id:'ground',meshId:'mesh:ground',materialId:'mat:ground',receiveShadow:true,castShadow:false},{id:'cube-a',meshId:'mesh:cube',materialId:'mat:blue-metal',transform:{translation:[-1.5,.65,0],rotationEulerDeg:[0,28,0]},lods:[{maxDistance:8,meshId:'mesh:cube'},{maxDistance:100,meshId:'mesh:cube-low'}]},{id:'sphere-a',meshId:'mesh:sphere',materialId:'mat:red',transform:{translation:[0,.8,-.6]}},{id:'cube-b',meshId:'mesh:cube',materialId:'mat:emissive',transform:{translation:[1.6,.55,.5],rotationEulerDeg:[10,-22,8],scale:[.8,1.1,.8]}},{id:'child-cube',parentId:'cube-b',meshId:'mesh:cube',materialId:'mat:blue-metal',transform:{translation:[0,1.25,0],scale:[.35,.35,.35]}}],cameras:[{id:'camera:main',projection:'perspective',fovYDeg:52,near:.1,far:100,transform:{translation:[4.8,3.4,6.4],rotationEulerDeg:[-18,36,0]}}],lights:[{id:'light:ambient',kind:'ambient',color:'#7c9bc4',intensity:.16},{id:'light:sun',kind:'directional',color:'#fff2d6',intensity:2.1,direction:[-.55,-1,-.35],castShadow:true},{id:'light:fill',kind:'point',color:'#60a5fa',intensity:5,position:[-2.8,2.4,2.5],range:7}],reality:{worldId:'world:spatial-showcase',generation:1,realityRoot:cryptographicHash({world:'spatial-showcase',generation:1})}}}
