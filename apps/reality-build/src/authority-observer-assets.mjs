import path from 'node:path';
import {sha256} from './canonical.mjs';
import {isSha256, OBSERVER_ASSET_FORMAT, OBSERVER_ASSET_PLAN_FILE, observerGlbFile} from './authority-observer/asset-contract.mjs';

export const OBSERVER_ASSET_MANIFEST = `authority-observer/${OBSERVER_ASSET_PLAN_FILE}`;
export const observerGlbEntry = digest => `authority-observer/${observerGlbFile(digest)}`;

export function materializeObserverAssets(compilation, assetManifest, bakeDir) {
  const bindings = [];
  const payloads = new Map();
  for (const binding of compilation.asset_bindings) {
    if (!binding.visible || binding.asset_mime !== 'model/gltf-binary') continue;
    const record = assetManifest?.records?.[binding.asset_id];
    if (record?.asset_root !== binding.asset_root) continue;
    const file = record?.files?.find(candidate => candidate.sha256 === binding.asset_sha256 && candidate.mime === binding.asset_mime);
    if (!file) continue;
    const digest = file.sha256;
    if (!payloads.has(digest)) payloads.set(digest, {
      entry: observerGlbEntry(digest), sha256: digest, size: file.size, source: path.join(bakeDir, file.store_path),
    });
    bindings.push({
      binding_id: binding.binding_id, binding_root: binding.binding_root, body_id: binding.body_id,
      asset_id: binding.asset_id, asset_root: binding.asset_root, sha256: digest, scale_milli: binding.scale_milli,
    });
  }
  if (!bindings.length) return null;
  const packaged = [...payloads.values()];
  const files = packaged.map(({entry, sha256, size}) => ({entry, sha256, size}));
  const plan = {
    format: OBSERVER_ASSET_FORMAT, compilation_root: compilation.compilation_root, world_id: compilation.world_id,
    bindings, files,
  };
  const source = JSON.stringify(plan) + '\n';
  return {
    source, payloads: packaged,
    manifest: {entry: OBSERVER_ASSET_MANIFEST, sha256: sha256(source), files},
  };
}

export function verifyObserverAssetPlan(plan, projection, compilation, receiptFiles) {
  if (!Array.isArray(compilation?.asset_bindings) || plan?.format !== OBSERVER_ASSET_FORMAT || plan.compilation_root !== compilation.compilation_root
    || plan.world_id !== compilation.world_id || !Array.isArray(plan.bindings) || !plan.bindings.length
    || !Array.isArray(plan.files) || !Array.isArray(projection?.files) || plan.files.length !== projection.files.length) return false;

  const payloads = new Map();
  for (const [index, file] of plan.files.entries()) {
    const binding = projection.files[index];
    if (!isSha256(file?.sha256) || file.entry !== observerGlbEntry(file.sha256) || !Number.isSafeInteger(file.size)
      || file.size <= 0 || payloads.has(file.sha256) || binding?.entry !== file.entry || binding.sha256 !== file.sha256
      || binding.size !== file.size || !receiptFiles.some(row => row?.path === file.entry && row.sha256 === file.sha256 && row.size === file.size)) return false;
    payloads.set(file.sha256, file);
  }
  const compiledBindings = new Map(compilation.asset_bindings.filter(Boolean).map(binding => [binding.binding_id, binding]));
  const used = new Set();
  const attached = new Set();
  for (const binding of plan.bindings) {
    const compiled = compiledBindings.get(binding?.binding_id);
    if (!compiled?.visible || compiled.asset_mime !== 'model/gltf-binary' || attached.has(binding.binding_id)
      || binding.binding_root !== compiled.binding_root || binding.body_id !== compiled.body_id || binding.asset_id !== compiled.asset_id
      || binding.asset_root !== compiled.asset_root || binding.scale_milli !== compiled.scale_milli || binding.sha256 !== compiled.asset_sha256
      || !payloads.has(binding.sha256)) return false;
    used.add(binding.sha256);
    attached.add(binding.binding_id);
  }
  return used.size === payloads.size;
}
