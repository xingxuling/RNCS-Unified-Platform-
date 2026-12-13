import {POSITION_SCALE} from '@taowind/reality-simulation-runtime/spatial-embodiment';
import {projectSpatialEmbodiment, spatialEmbodimentSnapshotToVSRScene} from '@taowind/reality-simulation-runtime/spatial-embodiment-vsr';
import {composeImportedSpatialScene} from '@taowind/visual-state-runtime/gltf-asset';
import {renderSpatialReferencePixels} from '@taowind/visual-state-runtime/spatial-reality-3d';

export function createAuthorityObserverView(snapshot) {
  const floor = snapshot.floorY / POSITION_SCALE;
  const first = snapshot.bodies[0]?.position;
  if (!first) return {x: 0, y: floor, z: 0, scale: 1};
  const min = {...first};
  const max = {...first};
  for (const {position} of snapshot.bodies) {
    for (const axis of ['x', 'y', 'z']) {
      min[axis] = Math.min(min[axis], position[axis]);
      max[axis] = Math.max(max[axis], position[axis]);
    }
  }
  const scale = Math.max(1,
    (max.x - min.x) / (8 * POSITION_SCALE),
    (max.y - min.y) / (5 * POSITION_SCALE),
    (max.z - min.z) / (6 * POSITION_SCALE),
  );
  return {
    x: (min.x + max.x) / (2 * POSITION_SCALE),
    y: Math.max(floor, (min.y + max.y) / (2 * POSITION_SCALE) - scale),
    z: (min.z + max.z) / (2 * POSITION_SCALE),
    scale,
  };
}

export function renderAuthorityObserver(snapshot, view, {width, height, output = 'png'}, placements = []) {
  const {x, y, z, scale} = view;
  let scene = spatialEmbodimentSnapshotToVSRScene(snapshot, {
    cameraPosition: [x + 7 * scale, y + 8 * scale, z + 9 * scale],
    cameraRotationDeg: [-34, 38, 0],
  });
  const camera = scene.cameras[0];
  camera.near *= scale;
  camera.far *= scale;
  scene.background = '#010203';
  const ground = scene.nodes.find(node => node.id === 'ground');
  ground.transform.translation = [x, ground.transform.translation[1], z];
  ground.transform.scale = [0.37 * scale, 1, 0.27 * scale];
  scene.materials.find(material => material.id === 'material:ground').baseColor = '#0d1016';
  let assetAttachments = 0;
  for (const {binding, imported} of placements) {
    const parentNodeId = `body:${binding.body_id}`;
    if (!scene.nodes.some(node => node.id === parentNodeId)) continue;
    const size = binding.scale_milli / 1000;
    scene = composeImportedSpatialScene(scene, imported, {
      assetId: binding.asset_id, instanceId: binding.binding_id, parentNodeId,
      placement: {scale: [size, size, size]},
    }).scene;
    for (const node of scene.nodes) {
      if (node.parentId === parentNodeId && node.tags?.includes('rsr-body-fixture')) node.visible = false;
    }
    assetAttachments++;
  }
  const options = {width, height, qualityTier: 'economy'};
  if (output === 'pixels') {
    const frame = renderSpatialReferencePixels(scene, {...options, enableShadows: true});
    return {...frame, sourceStateRoot: snapshot.stateRoot, frameVerified: true, assetAttachments};
  }
  return {...projectSpatialEmbodiment(snapshot, {...options, sceneOverride: scene}), assetAttachments};
}
