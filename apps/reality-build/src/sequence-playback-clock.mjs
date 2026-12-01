import { normalizeSequence, sampleSequenceFrames } from '@taowind/reality-studio-native';
import { BuildError } from './canonical.mjs';

export function sequencePlaybackSourcesMatch(camera, animation) {
  return !camera || !animation || (camera.sequence_id === animation.sequence_id
    && camera.sequence_root === animation.sequence_root && camera.step_hz === animation.step_hz);
}

export function normalizeSequencePlaybackSource(sequence, stepHz, trackType) {
  const code = `SEQUENCE_${trackType.toUpperCase()}_PLAYBACK`;
  if (sequence?.format !== 'reality-studio.sequence.v1.7' || sequence.version !== '1.7.0-alpha.1'
    || typeof sequence.sequence_id !== 'string' || !sequence.sequence_id.trim()
    || typeof sequence.sequence_root !== 'string' || !/^[0-9a-f]{64}$/.test(sequence.sequence_root)) {
    throw new BuildError(`${code}_SOURCE_INVALID`);
  }
  const authored = normalizeSequence(sequence);
  if (authored.sequence_root !== sequence.sequence_root) throw new BuildError(`${code}_SOURCE_ROOT_MISMATCH`);
  if (typeof authored.title !== 'string' || !Number.isFinite(authored.fps) || authored.fps <= 0) {
    throw new BuildError(`${code}_SOURCE_INVALID`);
  }
  if (!Number.isSafeInteger(stepHz) || stepHz <= 0 || !Number.isFinite(authored.duration) || authored.duration < 0) {
    throw new BuildError(`${code}_CLOCK_INVALID`);
  }
  const endTick = Math.ceil(authored.duration * stepHz);
  if (!Number.isSafeInteger(endTick)) throw new BuildError(`${code}_CLOCK_INVALID`);
  return {authored, endTick};
}

export function* sampleSequencePlaybackBoundaries(authored, stepHz, endTick, trackType) {
  const sampleTicks = new Set([0, endTick]);
  for (const track of authored.tracks) {
    if (track.muted || track.type !== trackType) continue;
    for (const clip of track.clips) {
      if (!clip.enabled) continue;
      for (const time of [clip.start, clip.start + clip.duration]) {
        if (!Number.isFinite(time)) throw new BuildError(`SEQUENCE_${trackType.toUpperCase()}_PLAYBACK_CLIP_TIME_INVALID`, String(clip.clip_id));
        const around = Math.floor(time * stepHz);
        for (const tick of [around - 1, around, around + 1]) if (tick >= 0 && tick <= endTick) sampleTicks.add(tick);
      }
    }
  }
  const ticks = [...sampleTicks].filter(tick => tick / stepHz <= authored.duration).sort((left, right) => left - right);
  let sampleIndex = 0;
  for (const frame of sampleSequenceFrames(authored, ticks.map(tick => tick / stepHz))) {
    yield {tick: ticks[sampleIndex++], frame};
  }
}

// The generated browser host uses this selector for each presentation track.
export function selectSequencePlaybackCut(playback, tick) {
  const cuts = playback?.cuts;
  if (!cuts?.length) return null;
  if (!Number.isSafeInteger(tick) || tick < 0) throw new RangeError('SEQUENCE_PLAYBACK_TICK_INVALID');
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

export function sequenceAnimationPlaybackOptions(playback, tick, cut = selectSequencePlaybackCut(playback, tick)) {
  const time = tick / playback.step_hz;
  return {
    animationLayers: (cut?.animation_layers ?? []).map(layer => ({
      clipId: layer.clip_id,
      timeSeconds: Math.max(0, time - layer.start_seconds),
      weight: layer.weight,
      loop: layer.loop,
      mode: layer.mode,
      ...(layer.node_ids ? {nodeIds: [...layer.node_ids]} : {}),
    })),
  };
}
