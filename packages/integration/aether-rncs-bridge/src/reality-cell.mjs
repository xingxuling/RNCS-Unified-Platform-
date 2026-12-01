import {rootHash} from '@taowind/rncs-core-contract';
import {createContentAddressedAssetCache} from '@taowind/rncs-asset-cache';
import {hash,makeObserverRelevanceView} from '@taowind/reality-network-runtime';
import {resolveSpatialAssetStreaming,VSRSpatialAssetStreamer,verifySpatialAssetStreamingReceipt} from '@taowind/visual-state-runtime/spatial-asset-streaming';
import {composeImportedSpatialScene} from '@taowind/visual-state-runtime/gltf-asset';
import {resolveSpatialStreaming} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {readKernelStateBatch} from './kernel-spatial-binding.mjs';

export const REALITY_CELL_FORMAT='rncs.reality-cell-state.v0.1';
export const REALITY_CELL_CATALOG_FORMAT='rncs.reality-cell-catalog.v0.1';
export const REALITY_CELL_VERSION='0.1.0';
export const REALITY_CELL_ASSET_CACHE_FORMAT='rncs.reality-cell-asset-cache.v0.1';

const clone=value=>structuredClone(value);
const uniqueSorted=values=>[...new Set((Array.isArray(values)?values:[]).map(String))].sort();
const finite=(value,fallback)=>Number.isFinite(value)?Number(value):fallback;
const integer=(value,fallback)=>Number.isSafeInteger(value)?value:fallback;
const fail=(condition,code)=>{if(!condition)throw new TypeError(code)};
const asVector=value=>Array.isArray(value)&&value.length===3?value.map(Number):value&&['x','y','z'].every(key=>Number.isFinite(value[key]))?[Number(value.x),Number(value.y),Number(value.z)]:null;
const distanceSquared=(a,b)=>{const dx=a[0]-b[0],dy=a[1]-b[1],dz=a[2]-b[2];return dx*dx+dy*dy+dz*dz};
const quantize=(value,scale)=>Math.round(finite(value,0)*scale);
const quantizedVector=(value,scale)=>asVector(value)?.map(component=>quantize(component,scale))??[0,0,0];
const worldVector=(value,scale)=>value.map(component=>component/scale);
function cloneAssetCatalog(value){
  const catalog=Array.isArray(value)?value:value?.catalog;
  fail(Array.isArray(catalog)&&catalog.length>0,'REALITY_CELL_ASSET_CATALOG_EMPTY');
  return catalog.map(asset=>({...asset,...(Array.isArray(asset.dependencies)?{dependencies:[...asset.dependencies]}:{}),...(Array.isArray(asset.cellIds)?{cellIds:[...asset.cellIds]}:{})}));
}

function assertAssetRuntime(runtime){
  fail(runtime&&typeof runtime.acquire==='function','REALITY_CELL_ASSET_RUNTIME_INVALID');
}

// Preserve the Reality Cell cache format while delegating storage mechanics to the shared provider.
export function createRealityCellAssetCache(directory,{maxBytes=Number.MAX_SAFE_INTEGER}={}){
  fail(typeof directory==='string'&&directory.length>0,'REALITY_CELL_ASSET_CACHE_DIRECTORY_REQUIRED');
  return createContentAddressedAssetCache(directory,{maxBytes,format:REALITY_CELL_ASSET_CACHE_FORMAT,version:REALITY_CELL_VERSION,codePrefix:'REALITY_CELL_ASSET_CACHE'});
}

function assetFormat(asset){
  const metadata=asset?.metadata;
  if(asset?.format)return String(asset.format).toLowerCase();
  if(metadata&&typeof metadata==='object'&&metadata.format)return String(metadata.format).toLowerCase();
  const uri=String(asset?.uri??'').toLowerCase();
  return uri.endsWith('.glb')?'glb':uri.endsWith('.gltf')?'gltf':undefined;
}

function assetResourceUris(asset){
  const metadata=asset?.metadata;
  return [asset?.uri,metadata&&typeof metadata==='object'?metadata.resourceUri:undefined,metadata&&typeof metadata==='object'?metadata.uri:undefined].filter(value=>typeof value==='string'&&value.length>0);
}

function resolveGltfResource(rootAsset,catalog,receipt,runtime,reference){
  const value=String(reference),references=new Set([value]);
  try{references.add(new URL(value,rootAsset.uri).href)}catch{}
  const resource=[...catalog.values()].find(asset=>asset.id!==rootAsset.id&&assetResourceUris(asset).some(uri=>references.has(uri)));
  fail(resource&&receipt.readyAssetIds.includes(resource.id),'REALITY_CELL_GLTF_RESOURCE_NOT_READY');
  const bytes=runtime.get?.(resource.id);
  fail(bytes instanceof Uint8Array,'REALITY_CELL_GLTF_RESOURCE_BYTES_MISSING');
  return {asset:resource,bytes};
}

function parseGltfJson(bytes){
  try{return JSON.parse(new TextDecoder().decode(bytes))}
  catch(error){throw new TypeError(`REALITY_CELL_GLTF_JSON_INVALID:${error instanceof Error?error.message:String(error)}`)}
}

function decodeGltfExternalImage(input){
  if(input.mimeType!=='application/x-vsr-rgba+json'&&input.image?.mimeType!=='application/x-vsr-rgba+json')return undefined;
  const value=parseGltfJson(input.bytes),width=integer(value.width,0),height=integer(value.height,0),pixels=Array.isArray(value.pixels)?value.pixels.map(Number):[];
  fail(width>0&&height>0&&pixels.length===width*height*4,'REALITY_CELL_GLTF_IMAGE_INVALID');
  return {id:input.id,width,height,pixels,colorSpace:value.colorSpace==='linear'?'linear':'srgb',filter:'linear',wrapU:'repeat',wrapV:'repeat'};
}

function resolveGltfExternalResources(rootAsset,document,catalog,receipt,runtime){
  const buffers={},imageBytes={},resources=[];
  for(const buffer of document.buffers??[]){
    if(typeof buffer.uri!=='string'||buffer.uri.startsWith('data:'))continue;
    const resource=resolveGltfResource(rootAsset,catalog,receipt,runtime,buffer.uri);
    buffers[buffer.uri]=resource.bytes;resources.push({id:resource.asset.id,sha256:resource.asset.sha256,byteLength:resource.bytes.byteLength});
  }
  for(const image of document.images??[]){
    if(typeof image.uri!=='string'||image.uri.startsWith('data:'))continue;
    const resource=resolveGltfResource(rootAsset,catalog,receipt,runtime,image.uri);
    imageBytes[image.uri]=resource.bytes;resources.push({id:resource.asset.id,sha256:resource.asset.sha256,byteLength:resource.bytes.byteLength});
  }
  const uniqueResources=[...new Map(resources.map(resource=>[resource.id,resource])).values()].sort((a,b)=>a.id.localeCompare(b.id));
  return {buffers,imageBytes,resources:uniqueResources,resourceAssetIds:uniqueResources.map(resource=>resource.id)};
}

function mergeImportedAssetScene(baseScene,imported,asset,target,resourceAssetIds=[]){
  const {instanceId,placement,parentNodeId}=target;
  const composed=composeImportedSpatialScene(baseScene,imported,{assetId:asset.id,instanceId,idPrefix:`cell-asset:${instanceId}:`,mode:'append',placement,parentNodeId,cellIds:asset.cellIds,payloadRoot:asset.sha256,assetFormat:assetFormat(asset),resourceAssetIds});
  const {bindingRoot: vsrBindingRoot, ...binding}=composed.binding;
  const bindingBase={...binding,format:'rncs.reality-cell-asset-binding.v0.1',...(binding.attachment?{vsrBindingRoot}:{bindingRoot:vsrBindingRoot})};
  return {scene:composed.scene,binding:{...bindingBase,bindingRoot:rootHash(bindingBase)}};
}

export function createRealityCellAssetRuntime(assetCatalog,loader,{maxConcurrent=4,cacheDirectory,cacheByteBudget=Number.MAX_SAFE_INTEGER}={}){
  fail(typeof loader==='function','REALITY_CELL_ASSET_LOADER_REQUIRED');
  const catalog=cloneAssetCatalog(assetCatalog),cache=typeof cacheDirectory==='string'&&cacheDirectory.length>0?createRealityCellAssetCache(cacheDirectory,{maxBytes:cacheByteBudget}):undefined,cachedLoader=async(asset,context)=>{const cached=await cache?.read(asset);if(cached)return cached;const bytes=await loader(asset,context);if(cache)await cache.write(asset,bytes);return bytes},streamer=new VSRSpatialAssetStreamer(catalog,cachedLoader,{maxConcurrent:Number.isFinite(maxConcurrent)?Math.max(1,Math.floor(maxConcurrent)):4});
  return {
    format:'rncs.reality-cell-asset-runtime.v0.1',
    catalog,
    streamer,
    cache,
    cacheReady:()=>cache?.ready()??Promise.resolve(),
    resolve:request=>resolveSpatialAssetStreaming(catalog,request),
    acquire:request=>streamer.acquire(request),
    prefetch:request=>streamer.prefetch(request),
    reconcile:(previousReceipt,nextReceipt)=>streamer.reconcile(previousReceipt,nextReceipt),
    release:assetIds=>streamer.release(assetIds),
    evict:assetIds=>streamer.evict(assetIds),
    inspect:()=>({...streamer.inspect(),...(cache?{cache:cache.inspect()}: {})}),
    state:assetId=>streamer.state(assetId),
    get:assetId=>streamer.get(assetId)
  };
}

export async function bindRealityCellAssetScene(runtime,state,scene,{assetIds,placements={},instances}={}){
  assertAssetRuntime(runtime);
  const verification=verifyRealityCellState(state);
  fail(verification.ok,'REALITY_CELL_STATE_INVALID');
  fail(scene?.format,'REALITY_CELL_SCENE_INVALID');
  let receipt;
  try{
    const requestedInstances=Array.isArray(instances)&&instances.length>0?instances.map((item,index)=>({assetId:String(item?.assetId??''),instanceId:String(item?.instanceId??`${item?.assetId??'asset'}:instance:${index}`),placement:item?.placement??placements?.[item?.assetId],parentNodeId:item?.parentNodeId})):undefined;
    if(requestedInstances?.some(item=>!item.assetId||!item.instanceId))throw new TypeError('REALITY_CELL_ASSET_INSTANCE_INVALID');
    if(requestedInstances&&new Set(requestedInstances.map(item=>item.instanceId)).size!==requestedInstances.length)throw new TypeError('REALITY_CELL_ASSET_INSTANCE_DUPLICATE');
    receipt=await acquireRealityCellAssets(runtime,state,{requestedAssetIds:requestedInstances?.map(item=>item.assetId)});
    const catalog=new Map((runtime.catalog??[]).map(asset=>[asset.id,asset])),targets=requestedInstances??(Array.isArray(assetIds)?uniqueSorted(assetIds).map(id=>({assetId:id,instanceId:id,placement:placements?.[id]})):receipt.readyAssetIds.filter(id=>['glb','gltf'].includes(assetFormat(catalog.get(id)))).map(id=>({assetId:id,instanceId:id,placement:placements?.[id]}))),gltf=targets.length?await import('@taowind/visual-state-runtime/gltf-asset'):undefined;
    let boundScene=clone(scene);const bindings=[];
    for(const target of targets){
      const id=target.assetId,asset=catalog.get(id),bytes=runtime.get?.(id);
      fail(asset&&receipt.readyAssetIds.includes(id),'REALITY_CELL_ASSET_NOT_READY');
      const format=assetFormat(asset);
      fail(['glb','gltf'].includes(format),'REALITY_CELL_ASSET_FORMAT_UNSUPPORTED');
      fail(bytes instanceof Uint8Array,'REALITY_CELL_ASSET_BYTES_MISSING');
      let imported,resourceAssetIds=[];
      if(format==='glb')imported=gltf.importGlbToSpatialScene(bytes,{sceneId:`cell-asset:${target.instanceId}`,title:`Cell Asset ${id}`,defaultCamera:true,sourceRoot:asset.sha256});
      else{
        const document=parseGltfJson(bytes),external=resolveGltfExternalResources(asset,document,catalog,receipt,runtime);
        resourceAssetIds=external.resourceAssetIds;
        imported=await gltf.importGltfToSpatialSceneAsync(document,{sceneId:`cell-asset:${target.instanceId}`,title:`Cell Asset ${id}`,defaultCamera:true,buffers:external.buffers,imageBytes:external.imageBytes,imageDecoder:decodeGltfExternalImage,sourceRoot:rootHash({assetRoot:asset.sha256,resources:external.resources})});
      }
      fail(gltf.verifyGltfImportReceipt(imported.receipt),'REALITY_CELL_GLTF_RECEIPT_INVALID');
      const merged=mergeImportedAssetScene(boundScene,imported,asset,target,resourceAssetIds);
      boundScene=merged.scene;bindings.push(merged.binding);
    }
    const base={format:'rncs.reality-cell-asset-scene-binding.v0.1',cellStateRoot:state.root,assetStreamingRoot:state.assetStreaming.root,assetIds:bindings.map(binding=>binding.assetId).sort(),instanceIds:bindings.map(binding=>binding.instanceId??binding.assetId).sort(),bindings};
    return {format:base.format,scene:boundScene,receipt,assetBindings:bindings,bindingRoot:rootHash(base)};
  }catch(error){
    if(receipt)releaseRealityCellAssets(runtime,receipt);
    throw error;
  }
}

// Acquire the next scene before releasing the current scene so a Cell transition has no empty ownership window.
export function createRealityCellAssetSceneRuntime(runtime){
  assertAssetRuntime(runtime);
  fail(typeof runtime.reconcile==='function','REALITY_CELL_ASSET_RUNTIME_RECONCILE_UNAVAILABLE');
  let active;
  return {
    format:'rncs.reality-cell-asset-scene-runtime.v0.1',
    runtime,
    async bind(state,scene,options={}){
      const next=await bindRealityCellAssetScene(runtime,state,scene,options),previous=active,transition=runtime.reconcile(previous?.receipt,next.receipt),released=transition.releasedAssetIds,evicted=transition.evictedAssetIds,lifecycleBase={format:'rncs.reality-cell-asset-transition.v0.1',previousBindingRoot:previous?.bindingRoot??null,bindingRoot:next.bindingRoot,previousCellStateRoot:previous?.cellStateRoot??null,cellStateRoot:state.root,assetIds:next.assetBindings.map(binding=>binding.assetId).sort(),releasedAssetIds:released,evictedAssetIds:evicted},lifecycle={...lifecycleBase,lifecycleRoot:rootHash(lifecycleBase)};
      active={...next,cellStateRoot:state.root,lifecycle};
      return active;
    },
    active:()=>active?clone(active):undefined,
    release(){
      if(!active){const base={format:'rncs.reality-cell-asset-transition.v0.1',active:false,releasedAssetIds:[],evictedAssetIds:[]};return {...base,lifecycleRoot:rootHash(base)}}
      const released=releaseRealityCellAssets(runtime,active.receipt),evicted=evictRealityCellAssets(runtime,active.receipt.leasedAssetIds),base={format:'rncs.reality-cell-asset-transition.v0.1',active:false,bindingRoot:active.bindingRoot,cellStateRoot:active.cellStateRoot,releasedAssetIds:released,evictedAssetIds:evicted};
      active=undefined;
      return {...base,lifecycleRoot:rootHash(base)};
    },
    inspect:()=>runtime.inspect()
  };
}

export function realityCellAssetRequest(state,overrides={}){
  const verification=verifyRealityCellState(state);
  fail(verification.ok,'REALITY_CELL_STATE_INVALID');
  const plan=state.assetStreaming;
  fail(plan&&Array.isArray(plan.activeCellIds)&&Array.isArray(plan.requestedAssetIds),'REALITY_CELL_ASSET_PLAN_MISSING');
  const extra=overrides&&typeof overrides==='object'?overrides:{};
  const prefetchCellIds=Array.isArray(extra.prefetchCellIds)?[...extra.prefetchCellIds]:[...(plan.prefetchCellIds??[])],prefetchAssetIds=Array.isArray(extra.prefetchAssetIds)?[...extra.prefetchAssetIds]:[...(plan.prefetchAssetIds??[])],hasPrefetch=prefetchCellIds.length>0||prefetchAssetIds.length>0;
  return {
    ...extra,
    activeCellIds:[...plan.activeCellIds],
    requestedAssetIds:Array.isArray(extra.requestedAssetIds)?[...extra.requestedAssetIds]:[...plan.requestedAssetIds],
    residentAssetIds:[...plan.residentAssetIds],
    maxAssets:extra.maxAssets??plan.maxAssets,
    maxBytes:extra.maxBytes??plan.maxBytes,
    ...(hasPrefetch?{prefetchCellIds,prefetchAssetIds,maxPrefetchAssets:extra.maxPrefetchAssets??plan.maxPrefetchAssets,maxPrefetchBytes:extra.maxPrefetchBytes??plan.maxPrefetchBytes}: {})
  };
}

export async function acquireRealityCellAssets(runtime,state,overrides={}){
  assertAssetRuntime(runtime);
  const receipt=await runtime.acquire(realityCellAssetRequest(state,overrides));
  fail(verifySpatialAssetStreamingReceipt(receipt),'REALITY_CELL_ASSET_RECEIPT_INVALID');
  return receipt;
}

export async function prefetchRealityCellAssets(runtime,state,overrides={}){
  fail(runtime&&typeof runtime.prefetch==='function','REALITY_CELL_ASSET_RUNTIME_PREFETCH_UNAVAILABLE');
  const receipt=await runtime.prefetch(realityCellAssetRequest(state,overrides));
  fail(verifySpatialAssetStreamingReceipt(receipt),'REALITY_CELL_ASSET_PREFETCH_RECEIPT_INVALID');
  return receipt;
}

export function releaseRealityCellAssets(runtime,receiptOrAssetIds){
  fail(runtime&&typeof runtime.release==='function','REALITY_CELL_ASSET_RUNTIME_RELEASE_UNAVAILABLE');
  const assetIds=Array.isArray(receiptOrAssetIds)?receiptOrAssetIds:receiptOrAssetIds?.leasedAssetIds;
  fail(Array.isArray(assetIds),'REALITY_CELL_ASSET_LEASES_INVALID');
  return runtime.release([...assetIds]);
}

export function evictRealityCellAssets(runtime,receiptOrStateOrAssetIds){
  fail(runtime&&typeof runtime.evict==='function','REALITY_CELL_ASSET_RUNTIME_EVICT_UNAVAILABLE');
  const assetIds=Array.isArray(receiptOrStateOrAssetIds)?receiptOrStateOrAssetIds:receiptOrStateOrAssetIds?.resolution?.evictedAssetIds??receiptOrStateOrAssetIds?.assetStreaming?.evictedAssetIds;
  fail(Array.isArray(assetIds),'REALITY_CELL_ASSET_EVICTION_INVALID');
  return runtime.evict([...assetIds]);
}

function cellCenter(cell){return asVector(cell.center??cell.position)??[0,0,0]}

function nodeBodyId(node,bodyIds){
  const candidates=[node.id,...(node.tags??[])];
  for(const bodyId of bodyIds){
    if(candidates.includes(`body:${bodyId}`)||candidates.some(value=>value===`node:${bodyId}`||value.startsWith(`node:${bodyId}:`)))return bodyId;
  }
  return undefined;
}

function bodyNodeIds(scene,bodyIds){
  const ids=new Set(bodyIds);
  return scene.nodes.filter(node=>nodeBodyId(node,ids)).map(node=>node.id).sort();
}

function normalizeCellCatalog(snapshot,scene,options,coordinateScale){
  const bodyMap=new Map((snapshot.bodies??[]).map(body=>[body.id,body]));
  const sceneNodeIds=new Set((scene.nodes??[]).map(node=>node.id));
  const rawCells=(Array.isArray(options.cellCatalog)?options.cellCatalog:options.cellCatalog?.cells)??options.cells??scene.streaming?.cells??[];
  fail(Array.isArray(rawCells)&&rawCells.length>0,'REALITY_CELL_CATALOG_EMPTY');
  const defaultLoadRadius=Math.max(0,finite(options.loadRadius,64));
  const defaultUnloadRadius=Math.max(defaultLoadRadius,finite(options.unloadRadius,defaultLoadRadius*1.25));
  const cells=rawCells.map(raw=>{
    const id=String(raw.id??'');
    const center=cellCenter(raw),radius=Math.max(0,finite(raw.radius,0));
    fail(id,'REALITY_CELL_ID_REQUIRED');fail(radius>0,'REALITY_CELL_RADIUS_INVALID');
    const explicitBodies=raw.bodyIds===undefined?null:uniqueSorted(raw.bodyIds);
    for(const bodyId of explicitBodies??[])fail(bodyMap.has(bodyId),'REALITY_CELL_BODY_UNKNOWN');
    const bodyIds=explicitBodies??[...bodyMap.values()].filter(body=>distanceSquared([body.position.x/snapshot.positionScale,body.position.y/snapshot.positionScale,body.position.z/snapshot.positionScale],center)<=radius*radius).map(body=>body.id).sort();
    const explicitNodes=raw.nodeIds===undefined?null:uniqueSorted(raw.nodeIds);
    for(const nodeId of explicitNodes??[])fail(sceneNodeIds.has(nodeId),'REALITY_CELL_NODE_UNKNOWN');
    const nodeIds=explicitNodes??bodyNodeIds(scene,bodyIds);
    const loadRadius=Math.max(0,finite(raw.loadRadius,defaultLoadRadius)),unloadRadius=Math.max(loadRadius,finite(raw.unloadRadius,defaultUnloadRadius));
    const cell={id,centerQ:quantizedVector(center,coordinateScale),radiusQ:quantize(radius,coordinateScale),nodeIds,bodyIds,priority:Math.round(finite(raw.priority,0)),loadRadiusQ:quantize(loadRadius,coordinateScale),unloadRadiusQ:quantize(unloadRadius,coordinateScale)};
    return cell;
  }).sort((a,b)=>a.id.localeCompare(b.id));
  fail(new Set(cells.map(cell=>cell.id)).size===cells.length,'REALITY_CELL_ID_DUPLICATE');
  const persistentNodeIds=uniqueSorted(options.persistentNodeIds??scene.streaming?.persistentNodeIds??scene.nodes.filter(node=>node.id==='ground').map(node=>node.id));
  for(const nodeId of persistentNodeIds)fail(sceneNodeIds.has(nodeId),'REALITY_CELL_PERSISTENT_NODE_UNKNOWN');
  return {coordinateScale,cells,persistentNodeIds,catalogRoot:rootHash({format:REALITY_CELL_CATALOG_FORMAT,version:REALITY_CELL_VERSION,worldId:snapshot.worldId,coordinateScale,cells,persistentNodeIds})};
}

function addEdge(adjacency,a,b,edgeIds,edgeId){
  if(!a||!b||a===b||!adjacency.has(a)||!adjacency.has(b))return;
  adjacency.get(a).add(b);adjacency.get(b).add(a);edgeIds.push(String(edgeId));
}

function deriveCausalIslands(snapshot,cells){
  const bodyIds=(snapshot.bodies??[]).map(body=>body.id).sort(),adjacency=new Map(bodyIds.map(id=>[id,new Set()])),edgeIds=[];
  for(const joint of snapshot.joints??[])if(joint.enabled!==false)addEdge(adjacency,joint.bodyA,joint.bodyB,edgeIds,joint.id);
  for(const contact of snapshot.contacts??[])if(!contact.sensor&&contact.bodyB!=='__floor__')addEdge(adjacency,contact.bodyA,contact.bodyB,edgeIds,contact.id);
  const seen=new Set(),islands=[];
  for(const start of bodyIds){if(seen.has(start))continue;const queue=[start],members=[];seen.add(start);while(queue.length){const id=queue.shift();members.push(id);for(const next of [...adjacency.get(id)].sort())if(!seen.has(next)){seen.add(next);queue.push(next)}}members.sort();const edges=edgeIds.filter(edgeId=>{const joint=(snapshot.joints??[]).find(value=>value.id===edgeId),contact=(snapshot.contacts??[]).find(value=>value.id===edgeId);return Boolean(joint&&members.includes(joint.bodyA)&&members.includes(joint.bodyB)||contact&&!contact.sensor&&members.includes(contact.bodyA)&&members.includes(contact.bodyB))}).sort();const root=rootHash({bodyIds:members,edgeIds:edges});islands.push({id:`island:${root.slice(0,16)}`,bodyIds:members,edgeIds,root,cellIds:cells.filter(cell=>cell.bodyIds.some(bodyId=>members.includes(bodyId))).map(cell=>cell.id).sort()})}
  return islands.sort((a,b)=>a.id.localeCompare(b.id));
}

function lwcFromQuantized(positionQ,coordinateScale,sectorSizeQ){
  const sector=positionQ.map(value=>Math.floor(value/sectorSizeQ));
  return {sector,localQ:positionQ.map((value,index)=>value-sector[index]*sectorSizeQ)};
}

function cellIdsForBodies(cells,bodyIds){const wanted=new Set(bodyIds);return cells.filter(cell=>cell.bodyIds.some(bodyId=>wanted.has(bodyId))).map(cell=>cell.id).sort()}

function stateBase(state){const copy=clone(state);delete copy.stateRoot;delete copy.root;delete copy.vsr;delete copy.relevanceView;return copy}

export function verifyRealityCellState(state){
  if(!state||typeof state!=='object')return {ok:false,diagnostics:['state invalid']};
  const diagnostics=[];
  if(state.format!==REALITY_CELL_FORMAT)diagnostics.push('format mismatch');
  if(state.version!==REALITY_CELL_VERSION)diagnostics.push('version mismatch');
  if(!state.stateRoot||!state.root)diagnostics.push('root missing');
  const catalogCells=state.cells?.map(cell=>({id:cell.id,centerQ:cell.centerQ,radiusQ:cell.radiusQ,nodeIds:cell.nodeIds,bodyIds:cell.bodyIds,priority:cell.priority,loadRadiusQ:cell.loadRadiusQ,unloadRadiusQ:cell.unloadRadiusQ}));
  if(state.catalogRoot!==rootHash({format:REALITY_CELL_CATALOG_FORMAT,version:REALITY_CELL_VERSION,worldId:state.worldId,coordinateScale:state.coordinate?.scale,cells:catalogCells,persistentNodeIds:state.persistentNodeIds}))diagnostics.push('catalog root mismatch');
  const expectedCausalRoot=rootHash({format:'rncs.reality-cell-causality.v0.1',version:REALITY_CELL_VERSION,islands:(state.causalIslands??[]).map(island=>({id:island.id,bodyIds:island.bodyIds,edgeIds:island.edgeIds,root:island.root}))});
  if(state.causalRoot!==expectedCausalRoot)diagnostics.push('causal root mismatch');
  const expectedVsrConfigRoot=rootHash({worldId:state.worldId,cells:(state.cells??[]).map(cell=>({id:cell.id,centerQ:cell.centerQ,radiusQ:cell.radiusQ,nodeIds:cell.nodeIds,loadRadiusQ:cell.loadRadiusQ,unloadRadiusQ:cell.unloadRadiusQ,priority:cell.priority})),persistentNodeIds:state.persistentNodeIds});
  if(state.vsrConfigRoot!==expectedVsrConfigRoot)diagnostics.push('vsr config root mismatch');
  if(state.assetStreaming){
    if(state.vsr?.assetStreaming?.root!==state.assetStreaming.root)diagnostics.push('asset streaming root mismatch');
    if(!Array.isArray(state.assetStreaming.activeCellIds)||!state.assetStreaming.activeCellIds.every(id=>(state.activeCellIds??[]).includes(id)))diagnostics.push('asset streaming active cells mismatch');
  }
  if(state.relevanceView){const {viewRoot,...viewBase}=state.relevanceView;if(viewRoot!==hash(viewBase)||viewRoot!==state.relevance?.viewRoot)diagnostics.push('relevance view root mismatch')}
  const expectedStateRoot=rootHash(stateBase(state));
  if(state.stateRoot!==expectedStateRoot)diagnostics.push('state root mismatch');
  if(state.root!==rootHash({...stateBase(state),stateRoot:state.stateRoot}))diagnostics.push('root mismatch');
  const allowed=new Set(state.cells?.map(cell=>cell.id)??[]);
  for(const id of [...(state.activeCellIds??[]),...(state.forcedCellIds??[]),...(state.enteredCellIds??[]),...(state.exitedCellIds??[])])if(!allowed.has(id))diagnostics.push(`unknown cell ${id}`);
  return {ok:diagnostics.length===0,diagnostics};
}

export function resolveRealityCellState(snapshot,scene,options={}){
  fail(snapshot?.worldId,'REALITY_CELL_SNAPSHOT_INVALID');
  fail(scene?.format,'REALITY_CELL_SCENE_INVALID');
  const positionScale=Math.max(1,integer(snapshot.positionScale,1000)),coordinateScale=Math.max(1,integer(options.coordinateScale,positionScale)),sectorSize=Math.max(1,finite(options.sectorSize,1024)),sectorSizeQ=Math.max(1,Math.round(sectorSize*coordinateScale));
  const catalog=normalizeCellCatalog(snapshot,scene,options,coordinateScale),cells=catalog.cells,islands=deriveCausalIslands(snapshot,cells),islandByBody=new Map(islands.flatMap(island=>island.bodyIds.map(bodyId=>[bodyId,island])));
  const observerWorld=asVector(options.observerPosition??options.cameraPosition??scene.cameras?.find(camera=>camera.id===scene.activeCameraId)?.transform?.translation)??[0,0,0];
  const observerQ=quantizedVector(observerWorld,coordinateScale),normalizedObserver=worldVector(observerQ,coordinateScale),observerRsrQ=normalizedObserver.map(value=>Math.round(value*positionScale));
  const observerId=String(options.observerId??'observer:reality-cell'),relevanceRadius=options.relevanceRadius===null?null:Math.max(0,finite(options.relevanceRadius,options.loadRadius??64)),relevanceRadiusQ=relevanceRadius===null?null:Math.round(relevanceRadius*positionScale);
  const focusBodyIds=uniqueSorted(options.focusBodyIds),causalBodyIds=uniqueSorted(options.causalBodyIds),relevance=makeObserverRelevanceView(snapshot,{sessionId:String(options.sessionId??`session:${snapshot.worldId}`),observerId,position:{x:observerRsrQ[0],y:observerRsrQ[1],z:observerRsrQ[2]},radius:relevanceRadiusQ,semanticTags:options.semanticTags,causalBodyIds,focusBodyIds,maxObjects:options.maxObjects,minPriority:options.minPriority});
  const selectedBodyIds=relevance.selectedObjects.map(object=>object.objectId).sort(),requiredBodyIds=relevance.priorities.filter(item=>item.required).map(item=>item.objectId).sort(),causalExpansion=new Set([...causalBodyIds,...requiredBodyIds]);
  for(const bodyId of [...causalExpansion])for(const body of islandByBody.get(bodyId)?.bodyIds??[])causalExpansion.add(body);
  const selectedCellIds=cellIdsForBodies(cells,selectedBodyIds),expandedCellIds=cellIdsForBodies(cells,[...causalExpansion]),forcedCellIds=uniqueSorted([...(options.forcedCellIds??[]),...selectedCellIds,...expandedCellIds]);
  const vsrCells=cells.map(cell=>({id:cell.id,center:worldVector(cell.centerQ,coordinateScale),radius:cell.radiusQ/coordinateScale,nodeIds:[...cell.nodeIds],loadRadius:cell.loadRadiusQ/coordinateScale,unloadRadius:cell.unloadRadiusQ/coordinateScale,priority:cell.priority})),streamingScene={...scene,streaming:{worldId:snapshot.worldId,cells:vsrCells,persistentNodeIds:catalog.persistentNodeIds}},previousActiveCellIds=uniqueSorted(options.previousState?.activeCellIds??options.previousActiveCellIds),streamingOptions={previousActiveCellIds,forcedCellIds,loadRadius:Math.max(0,finite(options.loadRadius,64)),unloadRadius:Math.max(Math.max(0,finite(options.loadRadius,64)),finite(options.unloadRadius,Math.max(0,finite(options.loadRadius,64))*1.25))},resolution=resolveSpatialStreaming(streamingScene,normalizedObserver,streamingOptions),previousCells=new Map((options.previousState?.cells??[]).map(cell=>[cell.id,cell])),cellStates=cells.map(cell=>{const active=resolution.activeCellIds.includes(cell.id),previous=previousCells.get(cell.id),previousState=previous?.state??'unloaded',nextState=active?'active':'unloaded',transition=previousState===nextState?'retain':nextState==='active'?'enter':'exit',causalIslandIds=islands.filter(island=>island.cellIds.includes(cell.id)).map(island=>island.id).sort();return{id:cell.id,state:nextState,transition,reason:forcedCellIds.includes(cell.id)?'relevance-or-causal':active?'observer-radius':'outside-observer-radius',centerQ:cell.centerQ,radiusQ:cell.radiusQ,loadRadiusQ:cell.loadRadiusQ,unloadRadiusQ:cell.unloadRadiusQ,priority:cell.priority,nodeIds:cell.nodeIds,bodyIds:cell.bodyIds,causalIslandIds,lwc:lwcFromQuantized(cell.centerQ,coordinateScale,sectorSizeQ)}});
  const rawAssetCatalog=Array.isArray(options.assetCatalog)?options.assetCatalog:options.assetCatalog?.catalog??[],assetRequest=options.assetStreamingRequest&&typeof options.assetStreamingRequest==='object'?options.assetStreamingRequest:{},prefetchCellIds=uniqueSorted(assetRequest.prefetchCellIds??options.prefetchCellIds),assetStreaming=rawAssetCatalog.length?resolveSpatialAssetStreaming(rawAssetCatalog,{...assetRequest,activeCellIds:resolution.activeCellIds,...(prefetchCellIds.length?{prefetchCellIds}: {})}):undefined;
  const relevanceSummary={sourceStateRoot:relevance.sourceStateRoot,authorityFrameRoot:relevance.authorityFrameRoot,viewRoot:relevance.viewRoot,selectedBodyIds,requiredBodyIds,selectedCellIds,omittedBodyIds:relevance.omittedBodyIds,missingRequiredBodyIds:relevance.missingRequiredBodyIds,summary:relevance.summary};
  const causalRoot=rootHash({format:'rncs.reality-cell-causality.v0.1',version:REALITY_CELL_VERSION,islands:islands.map(island=>({id:island.id,bodyIds:island.bodyIds,edgeIds:island.edgeIds,root:island.root}))});
  const vsrConfigRoot=rootHash({worldId:snapshot.worldId,cells:cells.map(cell=>({id:cell.id,centerQ:cell.centerQ,radiusQ:cell.radiusQ,nodeIds:cell.nodeIds,loadRadiusQ:cell.loadRadiusQ,unloadRadiusQ:cell.unloadRadiusQ,priority:cell.priority})),persistentNodeIds:catalog.persistentNodeIds});
  const base={format:REALITY_CELL_FORMAT,version:REALITY_CELL_VERSION,worldId:snapshot.worldId,tick:snapshot.tick,coordinate:{scale:coordinateScale,sectorSizeQ},observer:{id:observerId,positionQ:observerQ,rsrPositionQ:observerRsrQ,lwc:lwcFromQuantized(observerQ,coordinateScale,sectorSizeQ),relevanceRadiusQ},persistentNodeIds:catalog.persistentNodeIds,cells:cellStates,causalIslands:islands,activeCellIds:resolution.activeCellIds,enteredCellIds:resolution.enteredCellIds,exitedCellIds:resolution.exitedCellIds,forcedCellIds,selectedCellIds,relevance:relevanceSummary,catalogRoot:catalog.catalogRoot,causalRoot,vsrConfigRoot,vsrResolutionRoot:resolution.root,...(assetStreaming?{assetStreaming}:{})};
  const state={...base,stateRoot:rootHash(base)};
  return {...state,root:rootHash({...base,stateRoot:state.stateRoot}),vsr:{config:streamingScene.streaming,options:streamingOptions,resolution,configRoot:vsrConfigRoot,resolutionRoot:resolution.root,...(assetStreaming?{assetStreaming}:{})},relevanceView:relevance};
}

export async function projectKernelStateToRealityCell(source,{query={},...options}={}){
  const batch=readKernelStateBatch(source,query),rsr=await (await import('@taowind/reality-simulation-runtime')).spatial(),vsr=await (await import('@taowind/reality-simulation-runtime')).spatialVsr();
  const binding=rsr.materializeKernelStateBatch(batch,options),world=new rsr.SpatialEmbodimentWorld(binding.config);
  if((options.advance_ticks??0)>0)world.run(Math.floor(options.advance_ticks),options.commands??[]);
  const snapshot=world.snapshot(),projectionOptions={...options,cameraPosition:options.cameraPosition??options.observerPosition??[7,5,9]},baseScene=vsr.spatialEmbodimentSnapshotToVSRScene(snapshot,projectionOptions),cellState=resolveRealityCellState(snapshot,baseScene,projectionOptions),streamingScene={...baseScene,streaming:cellState.vsr.config},assetBinding=options.assetSceneRuntime?await options.assetSceneRuntime.bind(cellState,streamingScene,{assetIds:options.assetSceneAssetIds,placements:options.assetScenePlacements,instances:options.assetSceneInstances}):options.assetRuntime?await bindRealityCellAssetScene(options.assetRuntime,cellState,streamingScene,{assetIds:options.assetSceneAssetIds,placements:options.assetScenePlacements,instances:options.assetSceneInstances}):undefined,projection=vsr.projectSpatialEmbodiment(snapshot,{...projectionOptions,sceneOverride:assetBinding?.scene??streamingScene,streaming:cellState.vsr.config,streamingOptions:cellState.vsr.options,assetStreaming:cellState.assetStreaming});
  const roots={kernel_state_root:batch.state_root,kernel_batch_root:batch.batch_root,binding_root:binding.binding_root,rsr_state_root:snapshot.stateRoot,rsr_body_root:snapshot.bodyRoot,...(snapshot.joints.length?{rsr_joint_root:snapshot.jointRoot}:{}),cell_state_root:cellState.root,vsr_scene_root:vsr.spatialEmbodimentSceneRoot(projection.scene),vsr_frame_root:projection.framePlan.frameRoot,vsr_pixel_root:projection.pixelRoot,...(cellState.assetStreaming?{asset_streaming_root:cellState.assetStreaming.root}:{}),...(assetBinding?{asset_binding_root:assetBinding.bindingRoot}:{}),...(assetBinding?.lifecycle?{asset_transition_root:assetBinding.lifecycle.lifecycleRoot}:{})};
  const base={format:'rncs.kernel-rsr-vsr-reality-cell.v0.1',version:REALITY_CELL_VERSION,roots};
  return {...base,binding,snapshot,cellState,projection,assetBinding,binding_root:rootHash(base)};
}
