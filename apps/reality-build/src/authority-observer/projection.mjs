import {POSITION_SCALE} from '@taowind/reality-simulation-runtime/spatial-embodiment';
import {projectSpatialEmbodiment, spatialEmbodimentSnapshotToVSRScene} from '@taowind/reality-simulation-runtime/spatial-embodiment-vsr';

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

export function renderAuthorityObserver(snapshot, view, {width, height}) {
  const {x, y, z, scale} = view;
  const scene = spatialEmbodimentSnapshotToVSRScene(snapshot, {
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
  return projectSpatialEmbodiment(snapshot, {sceneOverride: scene, width, height, qualityTier: 'economy'});
}
