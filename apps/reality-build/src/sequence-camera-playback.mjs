import { isDeepStrictEqual } from 'node:util';
import { BuildError, rootHash, seal } from './canonical.mjs';
import { normalizeSequencePlaybackSource, sampleSequencePlaybackBoundaries } from './sequence-playback-clock.mjs';
export { selectSequencePlaybackCut as selectSequenceCameraCut } from './sequence-playback-clock.mjs';

export const SEQUENCE_CAMERA_PLAYBACK_FORMAT = 'reality-build.sequence-camera-playback.v0.1';
const presentationAuthority = 'candidate-build-presentation-only';
const studioSource = 'reality-studio.evaluateSequence';
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const cameraIdsOf = scene => new Set((scene?.cameras ?? []).map(camera => camera.id));
const defaultCameraOf = scene => scene?.activeCameraId ?? scene?.cameras?.[0]?.id;

function bindingFromStudioFrame(frame, cameraIds) {
  const active = frame.presentation_state.filter(clip => clip.track_type === 'camera');
  if (active.length > 1) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_AMBIGUOUS', `Multiple camera clips are active at ${frame.time} seconds`);
  if (!active.length) return null;
  const [clip] = active;
  const cameraId = clip.payload?.camera_id ?? clip.payload?.cameraId;
  if (!hasText(clip.track_id) || !hasText(clip.clip_id) || !hasText(cameraId) || !cameraIds.has(cameraId)) {
    throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CAMERA_MISSING', `Camera clip ${clip.clip_id} must name a camera in the VSR scene`);
  }
  return { track_id: clip.track_id, clip_id: clip.clip_id, camera_id: cameraId };
}

export function createSpatialSequenceCameraPlayback({ scene, sequence, stepHz = 60 } = {}) {
  const {authored, endTick} = normalizeSequencePlaybackSource(sequence, stepHz, 'camera');
  const cameraIds = cameraIdsOf(scene);
  const defaultCameraId = defaultCameraOf(scene);
  if (!hasText(defaultCameraId) || !cameraIds.has(defaultCameraId)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_DEFAULT_CAMERA_MISSING');
  const cuts = [];
  let previousBindingRoot = null;
  for (const {tick, frame} of sampleSequencePlaybackBoundaries(authored, stepHz, endTick, 'camera')) {
    const binding = bindingFromStudioFrame(frame, cameraIds);
    const bindingRoot = rootHash(binding);
    if (bindingRoot === previousBindingRoot) continue;
    previousBindingRoot = bindingRoot;
    cuts.push({ tick, camera_binding: binding, studio_frame_root: frame.frame_root });
  }
  const plan = seal({
    format: SEQUENCE_CAMERA_PLAYBACK_FORMAT,
    version: '0.1.0',
    authority: presentationAuthority,
    source: studioSource,
    sequence_id: authored.sequence_id,
    sequence_root: authored.sequence_root,
    step_hz: stepHz,
    duration_seconds: authored.duration,
    end_tick: endTick,
    default_camera_id: defaultCameraId,
    cuts,
  }, 'playback_root');
  // Retain the witness for Build verification. Targets only receive the sealed cuts.
  return {...plan, studio_sequence: authored};
}

export function verifySpatialSequenceCameraPlayback(value, scene) {
  try {
    const expected = createSpatialSequenceCameraPlayback({scene, sequence: value?.studio_sequence, stepHz: value?.step_hz});
    return isDeepStrictEqual(value, expected);
  } catch {
    return false;
  }
}
