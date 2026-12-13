import {decodeGltfImageToSpatialTexture, importGlbToSpatialSceneAsync} from '@taowind/visual-state-runtime/gltf-asset';
import {isSha256, OBSERVER_ASSET_FORMAT, OBSERVER_ASSET_PLAN_FILE, observerGlbFile} from './asset-contract.mjs';

async function readVerified(relativePath, digest) {
  const response = await fetch(new URL(relativePath, import.meta.url), {cache: 'no-store', signal: AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error('Observer asset unavailable');
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const actual = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
  if (actual !== digest) throw new Error('Observer asset hash mismatch');
  return bytes;
}

export async function loadAuthorityObserverAssets({assetsSha256, compilationRoot, worldId}) {
  if (!assetsSha256) return {placements: [], unavailable: false};
  try {
    if (!isSha256(assetsSha256)) throw new Error('Observer asset plan hash invalid');
    const bytes = await readVerified(OBSERVER_ASSET_PLAN_FILE, assetsSha256);
    const plan = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
    if (plan?.format !== OBSERVER_ASSET_FORMAT || plan.compilation_root !== compilationRoot || plan.world_id !== worldId
      || !Array.isArray(plan.files) || !Array.isArray(plan.bindings)) throw new Error('Observer asset plan invalid');
    const files = new Map(plan.files.map(file => [file.sha256, file]));
    if (files.size !== plan.files.length || !plan.bindings.every(binding => files.has(binding.sha256)
      && typeof binding.binding_id === 'string' && typeof binding.asset_id === 'string' && typeof binding.body_id === 'string'
      && Number.isSafeInteger(binding.scale_milli))) throw new Error('Observer asset bindings invalid');
    const results = await Promise.allSettled(plan.files.map(async file => {
      if (!isSha256(file.sha256)) throw new Error('Observer asset hash invalid');
      const data = await readVerified(observerGlbFile(file.sha256), file.sha256);
      if (data.byteLength !== file.size) throw new Error('Observer asset size mismatch');
      const imported = await importGlbToSpatialSceneAsync(data, {
        sourceRoot: file.sha256, imageDecoder: decodeGltfImageToSpatialTexture, requireMaterialTextureBindings: true,
      });
      return [file.sha256, imported];
    }));
    const imports = new Map(results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []));
    const placements = plan.bindings.filter(binding => imports.has(binding.sha256))
      .map(binding => ({binding, imported: imports.get(binding.sha256)}));
    return {placements, unavailable: placements.length < plan.bindings.length};
  } catch {
    return {placements: [], unavailable: true};
  }
}
