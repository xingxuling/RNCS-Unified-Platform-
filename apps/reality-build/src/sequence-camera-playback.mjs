import { isDeepStrictEqual } from 'node:util';
import { BuildError, rootHash, seal } from './canonical.mjs';
import { normalizeSequencePlaybackSource, sampleSequencePlaybackBoundaries } from './sequence-playback-clock.mjs';
export { selectSequencePlaybackCut as selectSequenceCameraCut } from './sequence-playback-clock.mjs';

export const SEQUENCE_CAMERA_PLAYBACK_FORMAT = 'reality-build.sequence-camera-playback.v0.1';
const presentationAuthority = 'candidate-build-presentation-only';
const studioSource = 'reality-studio.evaluateSequence';
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const defaultCameraOf = scene => scene?.activeCameraId ?? scene?.cameras?.[0]?.id;
const motionChannels = new Set(['translation', 'fov_y_degrees', 'ortho_height']);
const clipKey = (trackId, clipId) => JSON.stringify([trackId, clipId]);

function normalizeCameraMotion(clip, camera) {
  const source = clip.payload.camera_motion;
  const entries = Object.entries(source ?? {});
  if (!entries.length || entries.some(([channel]) => !motionChannels.has(channel))) {
    throw new BuildError('SEQUENCE_CAMERA_MOTION_CHANNEL_INVALID', clip.clip_id);
  }
  const values = {start_seconds: clip.start};
  for (const [channel, frames] of entries) {
    if ((channel === 'fov_y_degrees' && camera.projection === 'orthographic')
      || (channel === 'ortho_height' && camera.projection !== 'orthographic')) {
      throw new BuildError('SEQUENCE_CAMERA_MOTION_PROJECTION_MISMATCH', camera.id);
    }
    if (!Array.isArray(frames) || !frames.length) throw new BuildError('SEQUENCE_CAMERA_MOTION_KEYS_INVALID', channel);
    let previous = -1;
    values[channel] = frames.map(frame => {
      const time = frame?.time_seconds;
      const value = frame?.value;
      if (!Number.isFinite(time) || time < 0 || time > clip.duration || time <= previous) {
        throw new BuildError('SEQUENCE_CAMERA_MOTION_TIME_INVALID', channel);
      }
      previous = time;
      const valid = channel === 'translation'
        ? Array.isArray(value) && value.length === 3 && [0, 1, 2].every(axis => Number.isFinite(value[axis]))
        : Number.isFinite(value) && value > 0 && (channel !== 'fov_y_degrees' || value < 180);
      if (!valid) throw new BuildError('SEQUENCE_CAMERA_MOTION_VALUE_INVALID', channel);
      return {time_seconds: time, value};
    });
  }
  return values;
}

function bindingFromStudioFrame(frame, cameras, motions) {
  const active = frame.presentation_state.filter(clip => clip.track_type === 'camera');
  if (active.length > 1) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_AMBIGUOUS', `Multiple camera clips are active at ${frame.time} seconds`);
  if (!active.length) return null;
  const [clip] = active;
  const cameraId = clip.payload?.camera_id ?? clip.payload?.cameraId;
  if (!hasText(clip.track_id) || !hasText(clip.clip_id) || !hasText(cameraId) || !cameras.has(cameraId)) {
    throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CAMERA_MISSING', `Camera clip ${clip.clip_id} must name a camera in the VSR scene`);
  }
  const motion = clip.payload?.camera_motion != null ? motions.get(clipKey(clip.track_id, clip.clip_id)) : null;
  return {track_id: clip.track_id, clip_id: clip.clip_id, camera_id: cameraId, ...(motion ? {motion} : {})};
}

export function createSpatialSequenceCameraPlayback({ scene, sequence, stepHz = 60 } = {}) {
  const {authored, endTick} = normalizeSequencePlaybackSource(sequence, stepHz, 'camera');
  const cameras = new Map((scene?.cameras ?? []).map(camera => [camera.id, camera]));
  const defaultCameraId = defaultCameraOf(scene);
  if (!hasText(defaultCameraId) || !cameras.has(defaultCameraId)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_DEFAULT_CAMERA_MISSING');
  const motions = new Map();
  for (const track of authored.tracks) {
    if (track.type !== 'camera' || track.muted) continue;
    for (const clip of track.clips) {
      if (!clip.enabled || clip.payload?.camera_motion == null) continue;
      const key = clipKey(track.track_id, clip.clip_id);
      const camera = cameras.get(clip.payload.camera_id ?? clip.payload.cameraId);
      if (!camera) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CAMERA_MISSING', String(clip.clip_id));
      if (motions.has(key)) throw new BuildError('SEQUENCE_CAMERA_MOTION_CLIP_DUPLICATE', String(clip.clip_id));
      motions.set(key, normalizeCameraMotion(clip, camera));
    }
  }
  const cuts = [];
  let previousBindingRoot = null;
  for (const {tick, frame} of sampleSequencePlaybackBoundaries(authored, stepHz, endTick, 'camera')) {
    const binding = bindingFromStudioFrame(frame, cameras, motions);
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

export function sampleSequenceCameraPose(binding, tick, stepHz) {
  const motion = binding?.motion;
  if (!motion) return null;
  const time = tick / stepHz - motion.start_seconds;
  function sample(frames) {
    let left = 0;
    let right = frames.length - 1;
    const mix = (from, to, alpha) => from * (1 - alpha) + to * alpha;
    if (time <= frames[left].time_seconds) right = left;
    if (time >= frames[right].time_seconds) left = right;
    while (right - left > 1) {
      const middle = Math.floor((left + right) / 2);
      if (frames[middle].time_seconds <= time) left = middle;
      else right = middle;
    }
    const from = frames[left];
    const to = frames[right];
    const alpha = left === right ? 0 : (time - from.time_seconds) / (to.time_seconds - from.time_seconds);
    return Array.isArray(from.value)
      ? from.value.map((value, axis) => mix(value, to.value[axis], alpha))
      : mix(from.value, to.value, alpha);
  }
  return {
    ...(motion.translation ? {translation: sample(motion.translation)} : {}),
    ...(motion.fov_y_degrees ? {fov_y_degrees: sample(motion.fov_y_degrees)} : {}),
    ...(motion.ortho_height ? {ortho_height: sample(motion.ortho_height)} : {}),
  };
}

export function applySequenceCameraPose(scene, cameraId, pose = null) {
  return {
    ...scene,
    activeCameraId: cameraId,
    ...(pose ? {cameras: scene.cameras.map(camera => camera.id !== cameraId ? camera : {
      ...camera,
      ...(pose.translation ? {transform: {...camera.transform, translation: pose.translation}} : {}),
      ...(pose.fov_y_degrees !== undefined ? {fovYDeg: pose.fov_y_degrees} : {}),
      ...(pose.ortho_height !== undefined ? {orthoHeight: pose.ortho_height} : {}),
    })} : {}),
  };
}

export function verifySpatialSequenceCameraPlayback(value, scene) {
  try {
    const expected = createSpatialSequenceCameraPlayback({scene, sequence: value?.studio_sequence, stepHz: value?.step_hz});
    return isDeepStrictEqual(value, expected);
  } catch {
    return false;
  }
}
