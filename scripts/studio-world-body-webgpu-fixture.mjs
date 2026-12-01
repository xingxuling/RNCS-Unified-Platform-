import assert from 'node:assert/strict';
import {compileSpatialFrame, transformPoint3} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {compileStudioWorldBodyCandidate, projectStudioWorldBodyCandidateToRealityCell, verifyStudioWorldBodyAetherProjection} from '@taowind/world-body-studio-bridge';
import {createStudioNetworkWorld} from '../examples/studio-authored-network-world-v03/project.mjs';

const {session} = createStudioNetworkWorld();
const studioProject = session.project;
const candidate = compileStudioWorldBodyCandidate(studioProject);
const bodies = candidate.worldBody.ir.physicalBodyState.bodies;
const bodyId = 'entity:studio:studio-player-blue';
const bodyIds = bodies.map(body => body.entityId);
const worldOptions = {
  studioProject,
  cellCatalog: [{id: 'cell:studio-world', center: [0, 0, 0], radius: 100, bodyIds}],
  cameraPosition: [7, 5, 9], width: 192, height: 108
};
const options = {width: worldOptions.width, height: worldOptions.height, enableShadows: false, qualityTier: 'balanced'};

const initial = await projectStudioWorldBodyCandidateToRealityCell(candidate, worldOptions);
const originalPosition = initial.runtime.snapshot.bodies.find(body => body.id === bodyId).position;
const moved = await projectStudioWorldBodyCandidateToRealityCell(candidate, {
  ...worldOptions, advance_ticks: 1,
  commands: [{id: 'probe:move-studio-asset', type: 'teleport', tick: 1, bodyId, position: {...originalPosition, x: originalPosition.x + 1600}}]
});

function observe(result) {
  assert.equal(verifyStudioWorldBodyAetherProjection(result), true);
  const {scene} = result.runtime.projection;
  const instance = result.assetBindingPlan.instances.find(item => item.bodyId === bodyId);
  const binding = result.runtime.assetBinding.assetBindings.find(item => item.instanceId === instance.instanceId);
  const body = result.runtime.snapshot.bodies.find(item => item.id === bodyId);
  const expected = summarize(scene);
  const importedDraw = expected.packets.find(packet => binding.nodeIds.includes(packet.nodeId));
  assert.ok(importedDraw);
  return {
    scene, expected: expected.metadata, nodeIds: binding.nodeIds,
    source: {aetherReceiptRoot: result.receipt.receiptRoot, authorityRoot: result.runtime.snapshot.stateRoot,
      frameTick: result.runtime.snapshot.tick, bodyPositionMm: body.position,
      assetOrigin: transformPoint3(importedDraw.worldMatrix, [0, 0, 0]), payloadRoot: binding.payloadRoot}
  };
}

function summarize(scene) {
  const frame = compileSpatialFrame(scene, options);
  return {metadata: {frameRoot: frame.frameRoot, draws: frame.drawPackets.length, sourceRealityRoot: frame.sourceRealityRoot}, packets: frame.drawPackets};
}

const start = observe(initial);
const end = observe(moved);
const deltaMm = end.source.bodyPositionMm.x - start.source.bodyPositionMm.x;
assert.ok(Math.abs(deltaMm) > 1000);
assert.ok(Math.abs(end.source.assetOrigin[0] - start.source.assetOrigin[0] - deltaMm / 1000) < 1e-6);
const hiddenAssetNodes = new Set(end.nodeIds);
const hidden = {...end.scene, nodes: end.scene.nodes.map(node => hiddenAssetNodes.has(node.id) ? {...node, visible: false} : node)};
const hiddenFrame = summarize(hidden);
assert.ok(hiddenFrame.metadata.draws < end.expected.draws);
process.stdout.write(JSON.stringify({studioProjectRoot: studioProject.project_root, worldBodyRoot: candidate.manifest.worldBodyRoot,
  instances: {initial: start.source, moved: end.source}, options, frames: [
    {name: 'initial', scene: start.scene, expected: start.expected},
    {name: 'moved', scene: end.scene, expected: end.expected},
    {name: 'moved-model-hidden', scene: hidden, expected: hiddenFrame.metadata}
  ]}));
