import { isDeepStrictEqual } from 'node:util';
import { compileAudioTargetPlan, verifyAudioTargetProfile } from '@taowind/audio-target-runtime';
import { BuildError, clone, rootHash, seal } from './canonical.mjs';
import { normalizeSequencePlaybackSource, sampleSequencePlaybackBoundaries } from './sequence-playback-clock.mjs';

export const SEQUENCE_AUDIO_PLAYBACK_FORMAT = 'reality-build.sequence-audio-playback.v0.1';

export function createSpatialSequenceAudioPlayback({sequence, stepHz = 60, audioTargetProfile} = {}) {
  const {authored, endTick} = normalizeSequencePlaybackSource(sequence, stepHz, 'audio');
  if (!Array.isArray(audioTargetProfile?.bindings) || !verifyAudioTargetProfile(audioTargetProfile).valid) {
    throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_PROFILE_INVALID', 'Studio audio cues require an explicit audio target profile');
  }
  const bindings = new Map(audioTargetProfile.bindings.map(binding => [binding.cue_id, binding]));
  const eventIds = new Set();
  const events = [];
  for (const {tick, frame} of sampleSequencePlaybackBoundaries(authored, stepHz, endTick, 'audio', {includeFired: true})) {
    for (const clip of frame.fired.filter(entry => entry.track_type === 'audio')) {
      const cueId = clip.payload?.cue_id ?? clip.payload?.cueId ?? clip.payload?.cue;
      const binding = typeof cueId === 'string' && cueId.trim() ? bindings.get(cueId) : null;
      if (!binding) throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_CUE_NOT_BOUND', `Studio audio clip ${clip.clip_id} needs a bound cue_id`);
      if (clip.payload?.asset_id !== undefined && clip.payload.asset_id !== binding.asset_id) {
        throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_ASSET_MISMATCH', `Studio audio clip ${clip.clip_id} names a different asset than cue ${cueId}`);
      }
      const gain = clip.payload?.gain ?? 1;
      if (!Number.isFinite(gain) || gain < 0 || gain > 2) throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_GAIN_INVALID', String(clip.clip_id));
      const trackId = String(clip.track_id), clipId = String(clip.clip_id);
      const id = 'studio-sequence-audio:' + rootHash([authored.sequence_id, authored.sequence_root, trackId, clipId]);
      if (!trackId.trim() || !clipId.trim() || eventIds.has(id)) throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_CLIP_ID_INVALID', clipId);
      eventIds.add(id);
      events.push({
        tick, event_id: id, track_id: trackId, clip_id: clipId,
        cue_id: cueId, binding_id: binding.binding_id, asset_sha256: binding.asset_sha256,
        gain, studio_frame_root: frame.frame_root,
      });
    }
  }
  return {...seal({
    format: SEQUENCE_AUDIO_PLAYBACK_FORMAT,
    version: '0.1.0',
    authority: 'candidate-build-presentation-only',
    source: 'reality-studio.evaluateSequence',
    sequence_id: authored.sequence_id,
    sequence_root: authored.sequence_root,
    step_hz: stepHz,
    duration_seconds: authored.duration,
    end_tick: endTick,
    audio_profile_root: audioTargetProfile.profile_root,
    events,
  }, 'playback_root'), studio_sequence: authored, studio_audio_profile: clone(audioTargetProfile)};
}

export function verifySpatialSequenceAudioPlayback(value) {
  try {
    const expected = createSpatialSequenceAudioPlayback({
      sequence: value?.studio_sequence, stepHz: value?.step_hz, audioTargetProfile: value?.studio_audio_profile,
    });
    return isDeepStrictEqual(value, expected);
  } catch {
    return false;
  }
}

export function assertSequenceAudioTargetManifest(playback, audioTargetProfile, records) {
  if (!playback) return;
  if (playback.audio_profile_root !== audioTargetProfile?.profile_root) throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_PROFILE_MISMATCH');
  const plan = compileAudioTargetPlan(audioTargetProfile, {records});
  const bindings = new Map(plan.bindings.map(binding => [binding.cue_id, binding]));
  for (const event of playback.events) {
    const binding = bindings.get(event.cue_id);
    if (binding?.status !== 'bound' || !binding.uri || binding.binding_id !== event.binding_id || binding.asset_sha256 !== event.asset_sha256) {
      throw new BuildError('SEQUENCE_AUDIO_PLAYBACK_TARGET_UNAVAILABLE', event.cue_id, {status: binding?.status ?? 'missing-binding'});
    }
  }
}
