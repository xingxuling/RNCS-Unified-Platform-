import { evaluateSequence, normalizeSequence } from '@taowind/reality-studio-native';
import { BuildError, rootHash, seal } from './canonical.mjs';

export const SEQUENCE_CAMERA_PLAYBACK_FORMAT = 'reality-build.sequence-camera-playback.v0.1';
const presentationAuthority = 'candidate-build-presentation-only';
const studioSource = 'reality-studio.evaluateSequence';
const planFields = ['format', 'version', 'authority', 'source', 'sequence_id', 'sequence_root', 'step_hz', 'duration_seconds', 'end_tick', 'default_camera_id', 'cuts', 'playback_root'];
const cutFields = ['tick', 'camera_binding', 'studio_frame_root'];
const bindingFields = ['track_id', 'clip_id', 'camera_id'];
const isRoot = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const hasOnlyFields = (value, fields) => Object.keys(value).every(key => fields.includes(key));
const cameraIdsOf = scene => new Set((scene?.cameras ?? []).map(camera => camera.id));
const defaultCameraOf = scene => scene?.activeCameraId ?? scene?.cameras?.[0]?.id;

function bindingFromStudioFrame(frame, cameraIds) {
  const active = frame.presentation_state.filter(clip => clip.track_type === 'camera');
  if (active.length > 1) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_AMBIGUOUS', `Multiple camera clips are active at ${frame.time} seconds`);
  if (!active.length) return null;
  const [clip] = active;
  const cameraId = clip.payload?.camera_id ?? clip.payload?.cameraId;
  if (!hasText(cameraId) || !cameraIds.has(cameraId)) {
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
  if (!Number.isSafeInteger(stepHz) || stepHz <= 0 || !Number.isFinite(authored.duration) || authored.duration < 0) {
    throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CLOCK_INVALID');
  }
  const endTick = Math.ceil(authored.duration * stepHz);
  if (!Number.isSafeInteger(endTick)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_CLOCK_INVALID');

  const cameraIds = cameraIdsOf(scene);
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

  const cuts = [];
  let previousBindingRoot = null;
  for (const tick of [...sampleTicks].sort((left, right) => left - right)) {
    const time = tick / stepHz;
    if (time > authored.duration) continue;
    const frame = evaluateSequence(authored, time, { previousTime: time });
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
    default_camera_id: defaultCameraOf(scene),
    cuts,
  }, 'playback_root');
  if (!verifySpatialSequenceCameraPlayback(plan, scene)) throw new BuildError('SEQUENCE_CAMERA_PLAYBACK_INVALID');
  return plan;
}

export function verifySpatialSequenceCameraPlayback(value, scene) {
  try {
    if (value?.format !== SEQUENCE_CAMERA_PLAYBACK_FORMAT || value.version !== '0.1.0' || value.authority !== presentationAuthority || value.source !== studioSource) return false;
    if (!hasOnlyFields(value, planFields)) return false;
    if (!hasText(value.sequence_id) || !isRoot(value.sequence_root) || !Number.isSafeInteger(value.step_hz) || value.step_hz <= 0) return false;
    if (!Number.isFinite(value.duration_seconds) || value.duration_seconds < 0 || !Number.isSafeInteger(value.end_tick) || value.end_tick !== Math.ceil(value.duration_seconds * value.step_hz)) return false;
    if (!Array.isArray(value.cuts) || value.cuts[0]?.tick !== 0) return false;
    const cameraIds = cameraIdsOf(scene);
    if (!cameraIds.has(value.default_camera_id) || value.default_camera_id !== defaultCameraOf(scene)) return false;
    let previousTick = -1;
    let previousBindingRoot = null;
    for (const cut of value.cuts) {
      if (!Number.isSafeInteger(cut?.tick) || cut.tick <= previousTick || cut.tick / value.step_hz > value.duration_seconds || !isRoot(cut.studio_frame_root)) return false;
      if (!hasOnlyFields(cut, cutFields)) return false;
      const binding = cut.camera_binding;
      if (binding !== null && (!hasText(binding?.track_id) || !hasText(binding?.clip_id) || !hasText(binding.camera_id) || !cameraIds.has(binding.camera_id) || !hasOnlyFields(binding, bindingFields))) return false;
      const root = rootHash(binding);
      if (root === previousBindingRoot) return false;
      previousTick = cut.tick;
      previousBindingRoot = root;
    }
    const {playback_root: playbackRoot, ...payload} = value;
    return playbackRoot === rootHash(payload);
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
