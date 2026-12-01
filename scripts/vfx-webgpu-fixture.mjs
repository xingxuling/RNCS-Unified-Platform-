import {
  createVfxReferenceProvider,
  deriveGenomeFromIntent,
  normalizeIntent,
  verifyVfxReferenceBundle
} from '@taowind/reality-asset-genesis-fabric';
import {advanceWorldTime, createWorldEvent, createWorldTime, rootHash, worldStateRoot} from '@taowind/rncs-core-contract';
import {compileSpatialFrame} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {createUrrfVsrArtAssetSpatialImportBinding, projectUrrfVsrVfxEventFrame} from '@taowind/urrf-vsr-art-asset-bridge';

const genome = deriveGenomeFromIntent(normalizeIntent({
  description: 'A burst with particles, a ribbon, a sprite sheet and a translucent density field.',
  asset_kind: 'vfx-3d',
  target_platforms: ['desktop', 'web'],
  seed: 'rncs-vfx-offscreen-verification'
}));
const assetId = genome.identity.asset_id;
const execution = createVfxReferenceProvider().generate({genome, asset_id: assetId, seed: genome.seed});
if (execution.status !== 'COMPLETED') throw new Error('The RAGF VFX reference provider failed.');
const bundle = verifyVfxReferenceBundle(execution.result, {genome});
if (!bundle.valid) throw new Error(`The RAGF VFX reference bundle failed to verify: ${bundle.errors.join(',')}`);
const {files, result_root: providerResultRoot} = execution.result;
const assets = files.map(file => ({id: file.path, format: file.format, sha256: file.sha256, role: file.role}));
const payloads = new Map(files.map(file => [file.path, Buffer.from(file.content, 'base64')]));
const frameOptions = {width: 128, height: 128, enableShadows: false, transparencyMode: 'weighted-blended-oit'};

const fixtures = {};
function addFrame(name, scene, importOutputRoot, importReceiptRoot) {
  const plan = compileSpatialFrame(scene, frameOptions);
  fixtures[name] = {
    scene,
    options: frameOptions,
    expected: {frameRoot: plan.frameRoot, draws: plan.stats.visibleDraws, realityRoot: plan.sourceRealityRoot},
    importOutputRoot,
    importReceiptRoot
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
  addFrame(name, scene, result.output_root, result.receipt.receiptRoot);
  if (recordHidden) addFrame(`${name}-hidden`, {...scene, nodes: scene.nodes.map(node => ({...node, visible: false}))}, result.output_root, result.receipt.receiptRoot);
}

await createFrame('particle', 'particle', {timeSeconds: 0.12, maxParticles: 16, sizeScale: 0.08}, true);
await createFrame('curve', 'curve', {maxPoints: 25}, true);
await createFrame('flipbook-first', 'flipbook', {timeSeconds: 0});
await createFrame('flipbook-third', 'flipbook', {timeSeconds: 0.13});
await createFrame('flipbook-expired', 'flipbook', {timeSeconds: 0.24});
await createFrame('volume', 'volume', {maxSlices: 6}, true);

const worldId = 'world:vfx-offscreen-fixture';
const start = createWorldTime({world_id: worldId, simulation_rate: '60hz'});
const event = createWorldEvent({world_id: worldId, world_time: start, objects: [assetId], previous_state_root: worldStateRoot({}), authority_receipt: {receipt_root: rootHash({fixture: 'vfx-spawn'})}});
for (const [name, simulationTickDelta] of [['event-playing', 7], ['event-after-flipbook', 16]]) {
  const worldTime = advanceWorldTime(start, {simulationTickDelta});
  const {scene, receipt} = await projectUrrfVsrVfxEventFrame({providerResult: execution.result, event, worldTime});
  addFrame(name, scene, receipt.scene_root, receipt.receipt_root);
}
process.stdout.write(JSON.stringify({assetId, providerResultRoot, effectGraphRoot: bundle.effect_graph_root, eventRoot: event.event_root, fixtures}));
