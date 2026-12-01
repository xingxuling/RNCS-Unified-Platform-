import {
  createVfxReferenceProvider,
  deriveGenomeFromIntent,
  normalizeIntent
} from '@taowind/reality-asset-genesis-fabric';
import {compileSpatialFrame} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {createUrrfVsrArtAssetSpatialImportBinding} from '@taowind/urrf-vsr-art-asset-bridge';

const genome = deriveGenomeFromIntent(normalizeIntent({
  description: 'A burst with particles, a ribbon, a sprite sheet and a translucent density field.',
  asset_kind: 'vfx-3d',
  target_platforms: ['desktop', 'web'],
  seed: 'rncs-vfx-offscreen-verification'
}));
const assetId = genome.identity.asset_id;
const execution = createVfxReferenceProvider().generate({genome, asset_id: assetId, seed: genome.seed});
if (execution.status !== 'COMPLETED') throw new Error('The RAGF VFX reference provider failed.');
const {files, result_root: providerResultRoot} = execution.result;
const assets = files.map(file => ({id: file.path, format: file.format, sha256: file.sha256, role: file.role}));
const payloads = new Map(files.map(file => [file.path, Buffer.from(file.content, 'base64')]));
const frameOptions = {width: 128, height: 128, enableShadows: false, transparencyMode: 'weighted-blended-oit'};

const fixtures = {};
function addFrame(name, scene, result) {
  const plan = compileSpatialFrame(scene, frameOptions);
  fixtures[name] = {
    scene,
    options: frameOptions,
    expected: {frameRoot: plan.frameRoot, draws: plan.stats.visibleDraws, realityRoot: plan.sourceRealityRoot},
    importOutputRoot: result.output_root,
    importReceiptRoot: result.receipt.receiptRoot
  };
}

async function createFrame(name, kind, spatialOptions, recordHidden = false) {
  const entry = {asset_id: assetId, component_id: kind, representation_kind: kind};
  const context = {entry, assets, payloads};
  const {importers} = createUrrfVsrArtAssetSpatialImportBinding({spatial: {[kind]: spatialOptions}});
  const handler = importers[kind];
  const result = await handler.compile(context);
  if (result.status !== 'EXECUTED' || !await handler.verify({...context, result})) throw new Error(`The VSR ${kind} import failed verification.`);
  const {scene} = result.spatial;
  addFrame(name, scene, result);
  if (recordHidden) addFrame(`${name}-hidden`, {...scene, nodes: scene.nodes.map(node => ({...node, visible: false}))}, result);
}

await createFrame('particle', 'particle', {timeSeconds: 0.12, maxParticles: 16, sizeScale: 0.08}, true);
await createFrame('curve', 'curve', {maxPoints: 25}, true);
await createFrame('flipbook-first', 'flipbook', {timeSeconds: 0});
await createFrame('flipbook-third', 'flipbook', {timeSeconds: 0.13});
await createFrame('flipbook-expired', 'flipbook', {timeSeconds: 0.24});
await createFrame('volume', 'volume', {maxSlices: 6}, true);
process.stdout.write(JSON.stringify({assetId, providerResultRoot, fixtures}));
