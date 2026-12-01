import { isDeepStrictEqual } from 'node:util';
import { normalizeSequence, sampleSequenceFrames } from '@taowind/reality-studio-native';
import { BuildError, rootHash, seal } from './canonical.mjs';

export const SEQUENCE_CAMERA_PLAYBACK_FORMAT = 'reality-build.sequence-camera-playback.v0.1';
const presentationAuthority = 'candidate-build-presentation-only';
const studioSource = 'reality-studio.evaluateSequence';
const isRoot = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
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
  if (sequence?.format !== 'reality-studio.sequence.v1.7' || !hasText(sequence.sequence_id) || !isRoot(sequence.sequence_root)) {
    throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_SOURCE_INVALID');
  }
  const authored = normalizeSequence(sequence);
  if (authored.sequence_root !== sequence.sequence_root) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_SOURCE_ROOT_MISMATCH');
  if (typeof authored.title !== 'string' || !Number.isFinite(authored.fps) || authored.fps <= 0) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_SOURCE_INVALID');
  if (!Number.isSafeInteger(stepHz) || stepHz <= 0 || !Number.isFinite(authored.duration) || authored.duration < 0) {
    throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CLOCK_INVALID');
  }
  const endTick = Math.ceil(authored.duration * stepHz);
  if (!Number.isSafeInteger(endTick)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CLOCK_INVALID');

  const cameraIds = cameraIdsOf(scene);
  const defaultCameraId = defaultCameraOf(scene);
  if (!hasText(defaultCameraId) || !cameraIds.has(defaultCameraId)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_DEFAULT_CAMERA_MISSING');
  const sampleTicks = new Set([0, endTick]);
  for (const track of authored.tracks) {
    if (track.muted || track.type !== 'camera') continue;
    for (const clip of track.clips) {
      if (!clip.enabled) continue;
      for (const time of [clip.start, clip.start + clip.duration]) {
        if (!Number.isFinite(time)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CLIP_TIME_INVALID', String(clip.clip_id));
        const around = Math.floor(time * stepHz);
        for (const tick of [around - 1, around, around + 1]) if (tick >= 0 && tick <= endTick) sampleTicks.add(tick);
      }
    }
  }

  const ticks = [...sampleTicks].filter(tick => tick / stepHz <= authored.duration).sort((left, right) => left - right);
  const cuts = [];
  let previousBindingRoot = null;
  let sampleIndex = 0;
  for (const frame of sampleSequenceFrames(authored, ticks.map(tick => tick / stepHz))) {
    const tick = ticks[sampleIndex++];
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

// The browser host reuses this selector over the authored camera cuts.
export function selectSequenceCameraCut(playback, tick) {
  const cuts = playback?.cuts;
  if (!cuts?.length) return null;
  if (!Number.isSafeInteger(tick) || tick < 0) throw new RangeError('SEQUENCE_CAMERA_PLAYBACK_TICK_INVALID');
  if (tick / playback.step_hz > playback.duration_seconds) return null;
  let left = 1;
  let right = cuts.length;
  while (left < right) {
    const middle = Math.floor((left + right) / 2);
    if (cuts[middle].tick <= tick) left = middle + 1;
    else right = middle;
  }
  return cuts[left - 1];
}
