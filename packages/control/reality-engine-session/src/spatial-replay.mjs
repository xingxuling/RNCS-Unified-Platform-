import { createHash } from 'node:crypto';
import { canonicalJson, rootHash } from '@taowind/rncs-core-contract';
import {
  SpatialEmbodimentWorld,
  spatialEmbodimentSnapshotToCausalDelta,
  verifySpatialEmbodimentCausalDelta,
  verifySpatialEmbodimentSnapshot,
} from '@taowind/reality-simulation-runtime/spatial-embodiment';
import {
  spatialEmbodimentSceneRoot,
  spatialEmbodimentSnapshotToVSRScene,
} from '@taowind/reality-simulation-runtime/spatial-embodiment-vsr';
import {
  compileSpatialFrame,
  verifySpatialFrame,
} from '@taowind/visual-state-runtime/spatial-reality-3d';

export const SPATIAL_REPLAY_BUNDLE_FORMAT = 'rncs.spatial-replay-bundle.v0.1';
export const SPATIAL_REPLAY_CHECKPOINT_FORMAT = 'rncs.spatial-replay-checkpoint.v0.1';
export const SPATIAL_REPLAY_RESULT_FORMAT = 'rncs.spatial-replay-result.v0.1';
export const SPATIAL_REPLAY_VERSION = '0.1.0';

const clone = value => value === undefined ? undefined : structuredClone(value);
const isRoot = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
const requireCondition = (condition, code, details = null) => {
  if (!condition) throw new SpatialReplayError(code, code, details);
};

export class SpatialReplayError extends Error {
  constructor(code, message = code, details = null) {
    super(message);
    this.name = 'SpatialReplayError';
    this.code = code;
    this.details = details;
  }
}

// RNCS roots intentionally reject floats. Replay metadata may contain camera
// decimals, so encode non-integer numbers as stable decimal strings before
// hashing while leaving fixed-point RSR integers as integers.
function rootSafe(value) {
  if (value === undefined) return null;
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return value;
    return Number.isFinite(value) ? value.toString() : String(value);
  }
  if (Array.isArray(value)) return value.map(rootSafe);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, rootSafe(value[key])]));
  }
  return value;
}

function canonicalRoot(value) {
  return rootHash(rootSafe(value));
}

function projection(snapshot, options) {
  const scene = spatialEmbodimentSnapshotToVSRScene(snapshot, options);
  const framePlan = compileSpatialFrame(scene, options);
  const frameVerification = verifySpatialFrame(framePlan);
  requireCondition(frameVerification.ok, 'SPATIAL_REPLAY_FRAME_INVALID', frameVerification);
  return {
    scene,
    sceneRoot: spatialEmbodimentSceneRoot(scene),
    framePlan,
    frameRoot: framePlan.frameRoot,
    frameVerification,
  };
}

function replayEndTick(initialTick, ticks) {
  if (!Number.isSafeInteger(initialTick) || initialTick < 0 || !Number.isSafeInteger(ticks) || ticks < 1) return null;
  const end = initialTick + ticks;
  return Number.isSafeInteger(end) ? end : null;
}

function checkRecordedState(roots, snapshot, firstTick) {
  const expected = roots[snapshot.tick - firstTick];
  requireCondition(snapshot.stateRoot === expected, 'SPATIAL_REPLAY_RECORDED_STATE_MISMATCH',
    {tick:snapshot.tick, expected, actual:snapshot.stateRoot});
}

function normalizeCommands(initialSnapshot, ticks, commands, {sort = true} = {}) {
  const count = Number(ticks);
  requireCondition(Number.isSafeInteger(count) && count > 0, 'SPATIAL_REPLAY_TICKS_INVALID');
  requireCondition(Array.isArray(commands), 'SPATIAL_REPLAY_COMMANDS_INVALID');
  const end = replayEndTick(initialSnapshot.tick, count);
  requireCondition(end !== null, 'SPATIAL_REPLAY_TICK_RANGE_INVALID');
  const start = initialSnapshot.tick + 1;
  const ids = new Set();
  const normalized = clone(commands).map(command => {
    requireCondition(command && typeof command === 'object', 'SPATIAL_REPLAY_COMMAND_INVALID');
    requireCondition(typeof command.id === 'string' && command.id.length > 0, 'SPATIAL_REPLAY_COMMAND_ID_REQUIRED');
    requireCondition(!ids.has(command.id), 'SPATIAL_REPLAY_COMMAND_ID_DUPLICATE', { id: command.id });
    ids.add(command.id);
    const tick = Number(command.tick);
    requireCondition(Number.isSafeInteger(tick) && tick >= start && tick <= end, 'SPATIAL_REPLAY_COMMAND_TICK_INVALID', { id: command.id, tick, start, end });
    return { ...command, tick };
  });
  if (sort) normalized.sort((left, right) => left.tick - right.tick || left.id.localeCompare(right.id));
  return { ticks: count, commands: normalized, commandRoot: canonicalRoot(normalized) };
}

function groupCommandsByTick(commands) {
  const result = new Map();
  for (const command of commands) {
    const list = result.get(command.tick) ?? [];
    list.push(command);
    result.set(command.tick, list);
  }
  return result;
}

function createCommandPrefix() {
  const hash = createHash('sha256').update('[');
  let hasCommands = false;
  return {
    append(command) {
      if (hasCommands) hash.update(',');
      hash.update(canonicalJson(rootSafe(command)));
      hasCommands = true;
    },
    root() {
      return hash.copy().update(']').digest('hex');
    },
  };
}

function cumulativeCommandRoots(commands) {
  const prefix = createCommandPrefix();
  let index = 0;
  let lastTick = -1;
  return tick => {
    if (!Number.isSafeInteger(tick) || tick < lastTick) {
      return canonicalRoot(commands.filter(command => command.tick <= tick));
    }
    while (index < commands.length && commands[index].tick <= tick) prefix.append(commands[index++]);
    lastTick = tick;
    return prefix.root();
  };
}

function checkpointRootPayload(checkpoint) {
  return {
    format: SPATIAL_REPLAY_CHECKPOINT_FORMAT,
    version: SPATIAL_REPLAY_VERSION,
    index: checkpoint.index,
    tick: checkpoint.tick,
    before_state_root: checkpoint.before_state_root,
    state_root: checkpoint.state_root,
    command_root: checkpoint.command_root,
    cumulative_command_root: checkpoint.cumulative_command_root,
    scene_root: checkpoint.scene_root,
    frame_root: checkpoint.frame_root,
    causal_delta_root: checkpoint.causal_delta_root,
  };
}

function bundleRootPayload(bundle) {
  return {
    format: SPATIAL_REPLAY_BUNDLE_FORMAT,
    version: SPATIAL_REPLAY_VERSION,
    bundle_id: bundle.bundle_id,
    branch_id: bundle.branch_id,
    parent_bundle_root: bundle.parent_bundle_root,
    base_checkpoint_root: bundle.base_checkpoint_root,
    initial: {
      tick: bundle.initial_snapshot.tick,
      state_root: bundle.initial_snapshot.stateRoot,
      scene_root: bundle.initial_projection.scene_root,
      frame_root: bundle.initial_projection.frame_root,
    },
    ticks: bundle.ticks,
    checkpoint_every: bundle.checkpoint_every,
    command_root: bundle.command_root,
    metadata_root: bundle.metadata_root,
    projection_options_root: bundle.projection_options_root,
    checkpoint_roots: bundle.checkpoints.map(checkpoint => checkpoint.checkpoint_root),
    final: {
      tick: bundle.final_snapshot.tick,
      state_root: bundle.final_snapshot.stateRoot,
      scene_root: bundle.final_projection.scene_root,
      frame_root: bundle.final_projection.frame_root,
      causal_delta_root: bundle.final_causal_delta.deltaRoot,
    },
  };
}

function createWorld({ initialSnapshot, spatialConfig }) {
  const world = initialSnapshot
    ? SpatialEmbodimentWorld.fromSnapshot(initialSnapshot)
    : new SpatialEmbodimentWorld(spatialConfig);
  const snapshot = world.snapshot();
  requireCondition(verifySpatialEmbodimentSnapshot(snapshot), 'SPATIAL_REPLAY_INITIAL_SNAPSHOT_INVALID');
  return { world, snapshot };
}

function checkpointFor({ index, before, snapshot, tickCommands, cumulativeCommandRoot, projectionResult }) {
  const causalDelta = spatialEmbodimentSnapshotToCausalDelta(snapshot, before.stateRoot);
  const checkpoint = {
    format: SPATIAL_REPLAY_CHECKPOINT_FORMAT,
    version: SPATIAL_REPLAY_VERSION,
    index,
    tick: snapshot.tick,
    before_state_root: before.stateRoot,
    state_root: snapshot.stateRoot,
    command_root: canonicalRoot(tickCommands),
    cumulative_command_root: cumulativeCommandRoot,
    scene_root: projectionResult.sceneRoot,
    frame_root: projectionResult.frameRoot,
    causal_delta_root: causalDelta.deltaRoot,
    snapshot: clone(snapshot),
    scene: clone(projectionResult.scene),
    frame_plan: clone(projectionResult.framePlan),
    causal_delta: clone(causalDelta),
  };
  checkpoint.checkpoint_root = canonicalRoot(checkpointRootPayload(checkpoint));
  return checkpoint;
}

export function createSpatialReplayBundle({
  initialSnapshot = null,
  spatialConfig = null,
  commands = [],
  ticks = 1,
  checkpointEvery = 1,
  projectionOptions = {},
  bundleId = null,
  branchId = 'branch:main',
  parentBundleRoot = null,
  baseCheckpointRoot = null,
  metadata = {},
  expectedStateRoots = null,
} = {}) {
  const { world, snapshot: initial } = createWorld({ initialSnapshot, spatialConfig });
  const plan = normalizeCommands(initial, ticks, commands);
  const every = Number(checkpointEvery);
  requireCondition(Number.isSafeInteger(every) && every > 0 && every <= plan.ticks, 'SPATIAL_REPLAY_CHECKPOINT_INTERVAL_INVALID');
  if (expectedStateRoots !== null) {
    requireCondition(Array.isArray(expectedStateRoots) && expectedStateRoots.length === plan.ticks + 1,
      'SPATIAL_REPLAY_EXPECTED_STATE_ROOTS_INVALID');
    checkRecordedState(expectedStateRoots, initial, initial.tick);
  }
  const initialProjection = projection(initial, projectionOptions);
  const byTick = groupCommandsByTick(plan.commands);
  let current = initial;
  let finalProjection = initialProjection;
  const commandPrefix = createCommandPrefix();
  const checkpoints = [];
  for (let tick = initial.tick + 1; tick <= initial.tick + plan.ticks; tick += 1) {
    const tickCommands = byTick.get(tick) ?? [];
    for (const command of tickCommands) commandPrefix.append(command);
    const before = current;
    current = world.step(tickCommands).snapshot;
    if (expectedStateRoots !== null) checkRecordedState(expectedStateRoots, current, initial.tick);
    if ((tick - initial.tick) % every === 0 || tick === initial.tick + plan.ticks) {
      finalProjection = projection(current, projectionOptions);
      checkpoints.push(checkpointFor({
        index: checkpoints.length,
        before,
        snapshot: current,
        tickCommands,
        cumulativeCommandRoot: commandPrefix.root(),
        projectionResult: finalProjection,
      }));
    }
  }
  const finalCausalDelta = spatialEmbodimentSnapshotToCausalDelta(current, initial.stateRoot);
  const metadataRoot = canonicalRoot(metadata);
  const normalizedBundleId = String(bundleId ?? `replay:${branchId}:${initial.stateRoot.slice(0, 16)}:${plan.commandRoot.slice(0, 16)}`);
  const bundle = {
    format: SPATIAL_REPLAY_BUNDLE_FORMAT,
    version: SPATIAL_REPLAY_VERSION,
    bundle_id: normalizedBundleId,
    branch_id: String(branchId),
    parent_bundle_root: parentBundleRoot,
    base_checkpoint_root: baseCheckpointRoot,
    initial_snapshot: clone(initial),
    initial_projection: {
      scene_root: initialProjection.sceneRoot,
      frame_root: initialProjection.frameRoot,
      scene: clone(initialProjection.scene),
      frame_plan: clone(initialProjection.framePlan),
    },
    ticks: plan.ticks,
    checkpoint_every: every,
    commands: clone(plan.commands),
    command_root: plan.commandRoot,
    projection_options: clone(projectionOptions),
    projection_options_root: canonicalRoot(projectionOptions),
    metadata: clone(metadata),
    metadata_root: metadataRoot,
    checkpoints,
    final_snapshot: clone(current),
    final_projection: {
      scene_root: finalProjection.sceneRoot,
      frame_root: finalProjection.frameRoot,
      scene: clone(finalProjection.scene),
      frame_plan: clone(finalProjection.framePlan),
    },
    final_causal_delta: clone(finalCausalDelta),
  };
  bundle.bundle_root = canonicalRoot(bundleRootPayload(bundle));
  return bundle;
}

function checkProjection(errors, projectionValue, label, expectedSceneRoot, expectedFrameRoot) {
  if (!projectionValue || typeof projectionValue !== 'object') {
    errors.push(`${label}_MISSING`);
    return;
  }
  try {
    const frameVerification = projectionValue.frame_plan
      ? verifySpatialFrame(projectionValue.frame_plan)
      : { ok: false, diagnostics: ['frame plan missing'] };
    if (!frameVerification.ok) errors.push(...frameVerification.diagnostics.map(code => `${label}_FRAME_INVALID:${code}`));
    if (spatialEmbodimentSceneRoot(projectionValue.scene) !== expectedSceneRoot) errors.push(`${label}_SCENE_ROOT_MISMATCH`);
    if (projectionValue.frame_plan?.frameRoot !== expectedFrameRoot) errors.push(`${label}_FRAME_ROOT_MISMATCH`);
  } catch (error) {
    errors.push(`${label}_INVALID:${error.message}`);
  }
}

function verifyBundleStructure(bundle) {
  const errors = [];
  const check = (condition, code) => { if (!condition) errors.push(code); };
  check(bundle?.format === SPATIAL_REPLAY_BUNDLE_FORMAT, 'SPATIAL_REPLAY_FORMAT_INVALID');
  check(bundle?.version === SPATIAL_REPLAY_VERSION, 'SPATIAL_REPLAY_VERSION_INVALID');
  check(typeof bundle?.bundle_id === 'string' && bundle.bundle_id.length > 0, 'SPATIAL_REPLAY_BUNDLE_ID_INVALID');
  check(isRoot(bundle?.bundle_root), 'SPATIAL_REPLAY_ROOT_INVALID');
  if (bundle?.bundle_root) {
    try { check(canonicalRoot(bundleRootPayload(bundle)) === bundle.bundle_root, 'SPATIAL_REPLAY_ROOT_MISMATCH'); }
    catch (error) { errors.push(`SPATIAL_REPLAY_ROOT_UNHASHABLE:${error.message}`); }
  }
  const initial = bundle?.initial_snapshot;
  const final = bundle?.final_snapshot;
  const initialValid = verifySpatialEmbodimentSnapshot(initial);
  const finalValid = verifySpatialEmbodimentSnapshot(final);
  check(initialValid, 'SPATIAL_REPLAY_INITIAL_SNAPSHOT_INVALID');
  check(finalValid, 'SPATIAL_REPLAY_FINAL_SNAPSHOT_INVALID');
  const endTick = replayEndTick(initial?.tick, bundle?.ticks);
  const recordedStateRoots = bundle?.metadata?.recorded_state_roots;
  if (recordedStateRoots !== undefined) {
    check(Array.isArray(recordedStateRoots) && recordedStateRoots.length === bundle.ticks + 1
      && recordedStateRoots.every(root=>typeof root==='string' && root.length>0), 'SPATIAL_REPLAY_EXPECTED_STATE_ROOTS_INVALID');
  }
  const interval = bundle?.checkpoint_every;
  const validInterval = Number.isSafeInteger(interval) && interval > 0 && interval <= bundle?.ticks;
  check(endTick !== null, 'SPATIAL_REPLAY_TICK_RANGE_INVALID');
  check(validInterval, 'SPATIAL_REPLAY_CHECKPOINT_INTERVAL_INVALID');
  if (endTick !== null) check(final?.tick === endTick, 'SPATIAL_REPLAY_FINAL_TICK_MISMATCH');
  if (initialValid && finalValid) check(final.worldId === initial.worldId, 'SPATIAL_REPLAY_FINAL_WORLD_MISMATCH');
  let commands = null;
  let canonicalCommandOrder = false;
  if (!Array.isArray(bundle?.commands)) errors.push('SPATIAL_REPLAY_COMMANDS_INVALID');
  else if (endTick !== null) {
    try {
      const plan = normalizeCommands(initial, bundle.ticks, bundle.commands, {sort: false});
      commands = plan.commands;
      check(plan.commandRoot === bundle.command_root, 'SPATIAL_REPLAY_COMMAND_ROOT_MISMATCH');
      // Preserve the recorded order of commands sharing a tick across locales.
      canonicalCommandOrder = bundle.commands.every((command, index) => Number.isSafeInteger(command.tick)
        && (index === 0 || command.tick >= commands[index - 1].tick));
      check(canonicalCommandOrder, 'SPATIAL_REPLAY_COMMANDS_NON_CANONICAL');
    } catch (error) {
      errors.push(error.code ?? `SPATIAL_REPLAY_COMMAND_ROOT_UNHASHABLE:${error.message}`);
    }
  }
  try { check(canonicalRoot(bundle?.metadata ?? {}) === bundle?.metadata_root, 'SPATIAL_REPLAY_METADATA_ROOT_MISMATCH'); }
  catch (error) { errors.push(`SPATIAL_REPLAY_METADATA_ROOT_UNHASHABLE:${error.message}`); }
  try { check(canonicalRoot(bundle?.projection_options ?? {}) === bundle?.projection_options_root, 'SPATIAL_REPLAY_PROJECTION_ROOT_MISMATCH'); }
  catch (error) { errors.push(`SPATIAL_REPLAY_PROJECTION_ROOT_UNHASHABLE:${error.message}`); }
  checkProjection(errors, bundle?.initial_projection, 'SPATIAL_REPLAY_INITIAL_PROJECTION', bundle?.initial_projection?.scene_root, bundle?.initial_projection?.frame_root);
  checkProjection(errors, bundle?.final_projection, 'SPATIAL_REPLAY_FINAL_PROJECTION', bundle?.final_projection?.scene_root, bundle?.final_projection?.frame_root);
  const finalCausal = bundle?.final_causal_delta;
  check(Boolean(finalCausal), 'SPATIAL_REPLAY_FINAL_CAUSAL_MISSING');
  if (finalCausal) {
    const causalValid = verifySpatialEmbodimentCausalDelta(finalCausal);
    check(causalValid, 'SPATIAL_REPLAY_FINAL_CAUSAL_CONTENT_MISMATCH');
    if (initialValid && finalValid && causalValid) {
      const expectedFinalCausal = spatialEmbodimentSnapshotToCausalDelta(final, initial.stateRoot);
      check(expectedFinalCausal.deltaRoot === finalCausal.deltaRoot, 'SPATIAL_REPLAY_FINAL_CAUSAL_ROOT_MISMATCH');
      check(finalCausal.tick === final.tick, 'SPATIAL_REPLAY_FINAL_CAUSAL_TICK_MISMATCH');
    }
  }
  if (!Array.isArray(bundle?.checkpoints) || bundle.checkpoints.length === 0) errors.push('SPATIAL_REPLAY_CHECKPOINTS_MISSING');
  else {
    const commandsByTick = canonicalCommandOrder ? groupCommandsByTick(commands) : null;
    const cumulativeRootAt = canonicalCommandOrder ? cumulativeCommandRoots(commands) : null;
    const expectedCount = endTick !== null && validInterval ? Math.ceil(bundle.ticks / interval) : null;
    if (expectedCount !== null) check(bundle.checkpoints.length === expectedCount, 'SPATIAL_REPLAY_CHECKPOINT_COUNT_MISMATCH');
    let priorTick = initial?.tick ?? -1;
    for (let index = 0; index < bundle.checkpoints.length; index += 1) {
      const checkpoint = bundle.checkpoints[index];
      check(checkpoint?.format === SPATIAL_REPLAY_CHECKPOINT_FORMAT
        && checkpoint?.version === SPATIAL_REPLAY_VERSION, `SPATIAL_REPLAY_CHECKPOINT_FORMAT_INVALID:${index}`);
      check(checkpoint?.index === index, `SPATIAL_REPLAY_CHECKPOINT_INDEX_INVALID:${index}`);
      const currentTick = checkpoint?.tick;
      check(Number.isSafeInteger(currentTick) && currentTick > priorTick, `SPATIAL_REPLAY_CHECKPOINT_ORDER_INVALID:${index}`);
      if (expectedCount !== null) {
        const expectedTick = index < expectedCount - 1 ? initial.tick + (index + 1) * interval : endTick;
        check(currentTick === expectedTick, `SPATIAL_REPLAY_CHECKPOINT_SCHEDULE_MISMATCH:${index}`);
      }
      priorTick = currentTick;
      const snapshotValid = verifySpatialEmbodimentSnapshot(checkpoint?.snapshot);
      check(snapshotValid, `SPATIAL_REPLAY_CHECKPOINT_SNAPSHOT_INVALID:${index}`);
      if (initialValid && snapshotValid) {
        check(checkpoint.snapshot.worldId === initial.worldId, `SPATIAL_REPLAY_CHECKPOINT_WORLD_MISMATCH:${index}`);
      }
      check(checkpoint?.snapshot?.stateRoot === checkpoint?.state_root, `SPATIAL_REPLAY_CHECKPOINT_STATE_ROOT_MISMATCH:${index}`);
      check(checkpoint?.snapshot?.tick === checkpoint?.tick, `SPATIAL_REPLAY_CHECKPOINT_TICK_MISMATCH:${index}`);
      try { check(canonicalRoot(checkpointRootPayload(checkpoint)) === checkpoint.checkpoint_root, `SPATIAL_REPLAY_CHECKPOINT_ROOT_MISMATCH:${index}`); }
      catch (error) { errors.push(`SPATIAL_REPLAY_CHECKPOINT_ROOT_UNHASHABLE:${index}:${error.message}`); }
      checkProjection(errors, { scene: checkpoint?.scene, frame_plan: checkpoint?.frame_plan }, `SPATIAL_REPLAY_CHECKPOINT_${index}`, checkpoint?.scene_root, checkpoint?.frame_root);
      const causal = checkpoint?.causal_delta;
      if (!causal || causal.deltaRoot !== checkpoint?.causal_delta_root) errors.push(`SPATIAL_REPLAY_CHECKPOINT_CAUSAL_ROOT_MISMATCH:${index}`);
      if (causal) {
        const causalValid = verifySpatialEmbodimentCausalDelta(causal);
        let contentMatches = causalValid;
        if (causalValid && snapshotValid && typeof checkpoint.before_state_root === 'string') {
          const expected = spatialEmbodimentSnapshotToCausalDelta(checkpoint.snapshot, checkpoint.before_state_root);
          contentMatches = expected.deltaRoot === causal.deltaRoot;
        }
        check(contentMatches, `SPATIAL_REPLAY_CHECKPOINT_CAUSAL_CONTENT_MISMATCH:${index}`);
      }
      if (commands && checkpoint) {
        const tickCommands = commandsByTick ? commandsByTick.get(checkpoint.tick) ?? [] : commands.filter(command => command.tick === checkpoint.tick);
        try { check(canonicalRoot(tickCommands) === checkpoint.command_root, `SPATIAL_REPLAY_CHECKPOINT_TICK_COMMAND_ROOT_MISMATCH:${index}`); }
        catch (error) { errors.push(`SPATIAL_REPLAY_CHECKPOINT_TICK_COMMAND_ROOT_UNHASHABLE:${index}:${error.message}`); }
        try {
          const cumulativeRoot = cumulativeRootAt ? cumulativeRootAt(checkpoint.tick)
            : canonicalRoot(commands.filter(command => command.tick <= checkpoint.tick));
          check(cumulativeRoot === checkpoint.cumulative_command_root, `SPATIAL_REPLAY_CHECKPOINT_COMMAND_ROOT_MISMATCH:${index}`);
        }
        catch (error) { errors.push(`SPATIAL_REPLAY_CHECKPOINT_COMMAND_ROOT_UNHASHABLE:${index}:${error.message}`); }
      }
    }
    if (finalValid && endTick !== null) {
      check(bundle.checkpoints.at(-1)?.state_root === final.stateRoot, 'SPATIAL_REPLAY_FINAL_CHECKPOINT_ROOT_MISMATCH');
    }
  }
  return errors;
}

function replayBundleInternal(bundle, sampleTick, recordState) {
  const world = SpatialEmbodimentWorld.fromSnapshot(bundle.initial_snapshot);
  const checkpointByTick = new Map(bundle.checkpoints.map(checkpoint => [checkpoint.tick, checkpoint]));
  const commandsByTick = groupCommandsByTick(bundle.commands);
  const checkpoints = [];
  const options = bundle.projection_options ?? {};
  const recordedStateRoots = bundle.metadata?.recorded_state_roots;
  const firstTick = bundle.initial_snapshot.tick;
  const endTick = bundle.initial_snapshot.tick + bundle.ticks;
  let finalSnapshot = world.snapshot();
  if (recordedStateRoots) checkRecordedState(recordedStateRoots, finalSnapshot, firstTick);
  const initialStateRoot = finalSnapshot.stateRoot;
  recordState?.(finalSnapshot, null, true);
  const initialProjection = projection(finalSnapshot, options);
  let sample = sampleTick === finalSnapshot.tick
    ? {snapshot: finalSnapshot, projected: initialProjection, causal: null, beforeRoot: null} : null;
  let finalProjection = null;
  for (let tick = bundle.initial_snapshot.tick + 1; tick <= endTick; tick += 1) {
    const beforeRoot = finalSnapshot.stateRoot;
    finalSnapshot = world.step(commandsByTick.get(tick) ?? []).snapshot;
    if (recordedStateRoots) checkRecordedState(recordedStateRoots, finalSnapshot, firstTick);
    const expected = checkpointByTick.get(tick);
    recordState?.(finalSnapshot, beforeRoot, Boolean(expected));
    const sampleHere = tick === sampleTick;
    if (expected || sampleHere || tick === endTick) {
      const projected = projection(finalSnapshot, options);
      const causal = expected || sampleHere ? spatialEmbodimentSnapshotToCausalDelta(finalSnapshot, beforeRoot) : null;
      if (expected) checkpoints.push({
        tick, stateRoot: finalSnapshot.stateRoot, sceneRoot: projected.sceneRoot, frameRoot: projected.frameRoot,
        causalRoot: causal.deltaRoot, expected,
      });
      if (sampleHere) sample = {snapshot: finalSnapshot, projected, causal, beforeRoot};
      if (tick === endTick) finalProjection = projected;
    }
  }
  finalProjection ??= projection(finalSnapshot, options);
  const finalCausal = spatialEmbodimentSnapshotToCausalDelta(finalSnapshot, bundle.initial_snapshot.stateRoot);
  return {
    initialStateRoot, initialSceneRoot: initialProjection.sceneRoot, initialFrameRoot: initialProjection.frameRoot,
    checkpoints, finalSnapshot, finalProjection, finalCausal, sample,
  };
}

function evaluateSpatialReplayBundle(bundle, replay, sampleTick, recordState) {
  const errors = verifyBundleStructure(bundle);
  let deterministic = false;
  let replayed = null;
  if (errors.length === 0 && replay) {
    try {
      replayed = replayBundleInternal(bundle, sampleTick, recordState);
      if (replayed.initialStateRoot !== bundle.initial_snapshot.stateRoot) errors.push('SPATIAL_REPLAY_INITIAL_STATE_ROOT_MISMATCH');
      if (replayed.initialSceneRoot !== bundle.initial_projection.scene_root) errors.push('SPATIAL_REPLAY_INITIAL_SCENE_ROOT_MISMATCH');
      if (replayed.initialFrameRoot !== bundle.initial_projection.frame_root) errors.push('SPATIAL_REPLAY_INITIAL_FRAME_ROOT_MISMATCH');
      for (const checkpoint of replayed.checkpoints) {
        if (checkpoint.stateRoot !== checkpoint.expected.state_root) errors.push(`SPATIAL_REPLAY_STATE_ROOT_MISMATCH:${checkpoint.tick}`);
        if (checkpoint.sceneRoot !== checkpoint.expected.scene_root) errors.push(`SPATIAL_REPLAY_SCENE_ROOT_MISMATCH:${checkpoint.tick}`);
        if (checkpoint.frameRoot !== checkpoint.expected.frame_root) errors.push(`SPATIAL_REPLAY_FRAME_ROOT_MISMATCH:${checkpoint.tick}`);
        if (checkpoint.causalRoot !== checkpoint.expected.causal_delta_root) errors.push(`SPATIAL_REPLAY_CAUSAL_ROOT_MISMATCH:${checkpoint.tick}`);
      }
      if (replayed.finalSnapshot.stateRoot !== bundle.final_snapshot.stateRoot) errors.push('SPATIAL_REPLAY_FINAL_STATE_ROOT_MISMATCH');
      if (replayed.finalProjection.sceneRoot !== bundle.final_projection.scene_root) errors.push('SPATIAL_REPLAY_FINAL_SCENE_ROOT_MISMATCH');
      if (replayed.finalProjection.frameRoot !== bundle.final_projection.frame_root) errors.push('SPATIAL_REPLAY_FINAL_FRAME_ROOT_MISMATCH');
      if (replayed.finalCausal.deltaRoot !== bundle.final_causal_delta.deltaRoot) errors.push('SPATIAL_REPLAY_FINAL_CAUSAL_ROOT_MISMATCH');
      deterministic = errors.length === 0;
    } catch (error) {
      errors.push(`SPATIAL_REPLAY_EXECUTION_FAILED:${error.code ?? error.message}`);
    }
  }
  return {
    replayed,
    verification: {
      valid: errors.length === 0,
      deterministic,
      errors,
      bundle_root: bundle?.bundle_root ?? null,
      initial_state_root: bundle?.initial_snapshot?.stateRoot ?? null,
      final_state_root: bundle?.final_snapshot?.stateRoot ?? null,
      final_frame_root: bundle?.final_projection?.frame_root ?? null,
      checkpoint_count: bundle?.checkpoints?.length ?? 0,
    },
  };
}

function replayResult(bundle, replayed) {
  const replayPayload = {
    format: SPATIAL_REPLAY_RESULT_FORMAT,
    version: SPATIAL_REPLAY_VERSION,
    bundle_root: bundle.bundle_root,
    final_state_root: replayed.finalSnapshot.stateRoot,
    final_frame_root: replayed.finalProjection.frameRoot,
    checkpoint_roots: replayed.checkpoints.map(item => item.expected.checkpoint_root),
  };
  return {
    ...replayPayload,
    replay_root: canonicalRoot(replayPayload),
    deterministic: true,
    final_snapshot: clone(replayed.finalSnapshot),
    final_projection: {
      scene_root: replayed.finalProjection.sceneRoot,
      frame_root: replayed.finalProjection.frameRoot,
      scene: clone(replayed.finalProjection.scene),
      frame_plan: clone(replayed.finalProjection.framePlan),
    },
    checkpoints: replayed.checkpoints.map(item => ({
      tick: item.tick,
      state_root: item.stateRoot,
      frame_root: item.frameRoot,
      checkpoint_root: item.expected.checkpoint_root,
    })),
  };
}

function replaySample(bundleRoot, {snapshot, projected, causal, beforeRoot}, {preview = false} = {}) {
  const payload = {
    format: 'rncs.spatial-replay-sample.v0.1',
    bundle_root: bundleRoot,
    tick: snapshot.tick,
    before_state_root: beforeRoot,
    state_root: snapshot.stateRoot,
    scene_root: projected.sceneRoot,
    frame_root: projected.frameRoot,
    causal_delta_root: causal?.deltaRoot ?? null,
  };
  const receipt = {...payload, sample_root: canonicalRoot(payload)};
  if (preview) return {...receipt, scene: clone(projected.scene)};
  return {...receipt, snapshot: clone(snapshot),
    scene: clone(projected.scene), frame_plan: clone(projected.framePlan), causal_delta: clone(causal)};
}

export function verifySpatialReplayBundle(bundle, {replay = true, includeResult = false, sampleTick} = {}) {
  let sampleError = null;
  if (sampleTick !== undefined) {
    const initialTick = bundle?.initial_snapshot?.tick;
    const endTick = replayEndTick(initialTick, bundle?.ticks);
    if (!replay) sampleError = 'SPATIAL_REPLAY_SAMPLE_REQUIRES_REPLAY';
    else if (!Number.isSafeInteger(sampleTick) || sampleTick < 0) sampleError = 'SPATIAL_REPLAY_SAMPLE_TICK_INVALID';
    else if (endTick !== null && (sampleTick < initialTick || sampleTick > endTick)) {
      sampleError = 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE';
    }
  }
  const {verification, replayed} = evaluateSpatialReplayBundle(bundle, replay, sampleError ? undefined : sampleTick);
  if (includeResult) verification.result = verification.deterministic ? replayResult(bundle, replayed) : null;
  if (sampleTick !== undefined) {
    verification.sample = verification.deterministic && replayed.sample ? replaySample(bundle.bundle_root, replayed.sample) : null;
    verification.sample_error = sampleError ?? (verification.sample ? null : 'SPATIAL_REPLAY_SAMPLE_UNAVAILABLE');
  }
  return verification;
}

export function replaySpatialReplayBundle(bundle) {
  const {verification, replayed} = evaluateSpatialReplayBundle(bundle, true);
  requireCondition(verification.valid, 'SPATIAL_REPLAY_BUNDLE_INVALID', verification);
  return replayResult(bundle, replayed);
}

export function createSpatialReplayCursor(bundle) {
  const anchors = [];
  const stateRoots = [];
  const {verification} = evaluateSpatialReplayBundle(bundle, true, undefined, (snapshot, beforeRoot, checkpoint) => {
    stateRoots.push(snapshot.stateRoot);
    if (checkpoint) anchors.push({snapshot, beforeRoot});
  });
  requireCondition(verification.deterministic, 'SPATIAL_REPLAY_BUNDLE_INVALID', verification);
  const bundleRoot = bundle.bundle_root;
  const firstTick = bundle.initial_snapshot.tick;
  const lastTick = bundle.final_snapshot.tick;
  const checkpointEvery = bundle.checkpoint_every;
  const options = clone(bundle.projection_options ?? {});
  const commandsByTick = groupCommandsByTick(clone(bundle.commands));
  const checkpointsByTick = new Map(bundle.checkpoints.map(({tick, index, checkpoint_root}) => [tick, {index, checkpoint_root}]));
  const parent = {bundle_root:bundleRoot, bundle_id:bundle.bundle_id, branch_id:bundle.branch_id, projection_options:options};

  function advanceTo(anchor, tick) {
    let {snapshot, beforeRoot} = anchor;
    if (snapshot.tick < tick) {
      const world = SpatialEmbodimentWorld.fromSnapshot(snapshot);
      for (let next = snapshot.tick + 1; next <= tick; next += 1) {
        beforeRoot = snapshot.stateRoot;
        snapshot = world.step(commandsByTick.get(next) ?? []).snapshot;
      }
    }
    return {snapshot, beforeRoot};
  }

  function verifiedStateAt(tick) {
    requireCondition(Number.isSafeInteger(tick) && tick >= 0, 'SPATIAL_REPLAY_SAMPLE_TICK_INVALID', {tick});
    requireCondition(tick >= firstTick && tick <= lastTick, 'SPATIAL_REPLAY_SAMPLE_TICK_OUT_OF_RANGE', {tick, firstTick, lastTick});
    const offset = tick - firstTick;
    const anchorIndex = tick === lastTick ? anchors.length - 1 : Math.floor(offset / checkpointEvery);
    const stateRoot = stateRoots[offset];
    const beforeStateRoot = offset === 0 ? null : stateRoots[offset - 1];
    let {snapshot, beforeRoot} = advanceTo(anchors[anchorIndex], tick);
    // Continue from the initial state if restoring a later checkpoint loses runtime state.
    if (anchorIndex > 0 && (snapshot.stateRoot !== stateRoot || beforeRoot !== beforeStateRoot)) {
      ({snapshot, beforeRoot} = advanceTo(anchors[0], tick));
    }
    requireCondition(snapshot.stateRoot === stateRoot && beforeRoot === beforeStateRoot,
      'SPATIAL_REPLAY_SAMPLE_STATE_MISMATCH', {tick});
    return {snapshot, beforeRoot};
  }

  function sampleAt(tick, {preview = false} = {}) {
    const {snapshot, beforeRoot} = verifiedStateAt(tick);
    const projected = projection(snapshot, options);
    const causal = beforeRoot === null ? null : spatialEmbodimentSnapshotToCausalDelta(snapshot, beforeRoot);
    return replaySample(bundleRoot, {snapshot, projected, causal, beforeRoot}, {preview});
  }
  function forkAt(tick, branchOptions = {}) {
    const checkpoint = checkpointsByTick.get(tick);
    if (checkpoint) {
      return createBranchFromAnchor(parent, {checkpoint, initialSnapshot:verifiedStateAt(tick).snapshot}, branchOptions);
    }
    const sample = sampleAt(tick);
    return createBranchFromAnchor(parent, {initialSnapshot:sample.snapshot, sampleRoot:sample.sample_root}, branchOptions);
  }

  return Object.freeze({bundleRoot, firstTick, lastTick, sampleAt, forkAt});
}

function createBranchFromAnchor(bundle, {checkpoint, initialSnapshot, sampleRoot}, {
  branchId,
  bundleId = null,
  commands = [],
  ticks = 1,
  checkpointEvery = 1,
  projectionOptions = bundle?.projection_options ?? {},
  metadata = {},
} = {}) {
  const start = checkpoint ? checkpoint.index + 1 : `tick-${initialSnapshot.tick}`;
  const id = String(branchId ?? `branch:${bundle.bundle_id}:${start}`);
  const parentCheckpointRoot = checkpoint?.checkpoint_root ?? null;
  return createSpatialReplayBundle({
    initialSnapshot,
    commands,
    ticks,
    checkpointEvery,
    projectionOptions,
    branchId: id,
    bundleId: bundleId ?? `${bundle.bundle_id}/${id}`,
    parentBundleRoot: bundle.bundle_root,
    baseCheckpointRoot: parentCheckpointRoot,
    metadata: {
      ...clone(metadata),
      parent_branch_id: bundle.branch_id,
      parent_checkpoint_root: parentCheckpointRoot,
      ...(checkpoint ? {} : {parent_sample_tick: initialSnapshot.tick, parent_sample_root: sampleRoot}),
    },
  });
}

export function createSpatialReplayBranch(bundle, {fromCheckpoint = null, fromTick, ...options} = {}) {
  requireCondition(fromTick === undefined || fromCheckpoint === null, 'SPATIAL_REPLAY_BRANCH_SOURCE_CONFLICT');
  const verification = verifySpatialReplayBundle(bundle, {sampleTick:fromTick});
  requireCondition(verification.valid, 'SPATIAL_REPLAY_PARENT_INVALID', verification);
  if (fromTick !== undefined) {
    requireCondition(verification.sample, 'SPATIAL_REPLAY_BRANCH_TICK_UNAVAILABLE', {fromTick, reason:verification.sample_error});
    const checkpoint = bundle.checkpoints.find(item => item.tick === fromTick);
    return createBranchFromAnchor(bundle, {
      checkpoint, initialSnapshot:checkpoint?.snapshot ?? verification.sample.snapshot, sampleRoot:verification.sample.sample_root,
    }, options);
  }
  const checkpoint = typeof fromCheckpoint === 'number'
    ? bundle.checkpoints[fromCheckpoint]
    : typeof fromCheckpoint === 'string'
      ? bundle.checkpoints.find(item => item.checkpoint_root === fromCheckpoint || String(item.index) === fromCheckpoint)
      : bundle.checkpoints.at(-1);
  requireCondition(checkpoint, 'SPATIAL_REPLAY_CHECKPOINT_NOT_FOUND', {fromCheckpoint});
  return createBranchFromAnchor(bundle, {checkpoint, initialSnapshot:checkpoint.snapshot}, options);
}

export function verifySpatialReplayBranch(parent, branch) {
  const branchVerification = verifySpatialReplayBundle(branch);
  const forkTick = branchVerification.valid ? branch.initial_snapshot.tick : undefined;
  const sampledFork = branchVerification.valid && branch.base_checkpoint_root === null;
  const parentVerification = verifySpatialReplayBundle(parent, {sampleTick: sampledFork ? forkTick : undefined});
  const errors = [
    ...parentVerification.errors.map(error => `PARENT:${error}`),
    ...branchVerification.errors.map(error => `BRANCH:${error}`),
  ];
  let checkpointRoot = null;
  let sampleRoot = null;
  if (parentVerification.valid && branchVerification.valid) {
    if (branch.parent_bundle_root !== parent.bundle_root || branch.metadata?.parent_branch_id !== parent.branch_id) {
      errors.push('SPATIAL_REPLAY_BRANCH_PARENT_MISMATCH');
    }
    let anchorSnapshot;
    if (sampledFork) {
      const sample = parentVerification.sample;
      if (!sample || branch.metadata?.parent_sample_tick !== forkTick || branch.metadata?.parent_sample_root !== sample.sample_root
        || branch.metadata?.parent_checkpoint_root !== null) {
        errors.push('SPATIAL_REPLAY_BRANCH_SAMPLE_MISMATCH');
      } else {
        sampleRoot = sample.sample_root;
        anchorSnapshot = sample.snapshot;
      }
    } else {
      const checkpoint = parent.checkpoints.find(item => item.checkpoint_root === branch.base_checkpoint_root);
      if (!checkpoint || checkpoint.tick !== forkTick || branch.metadata?.parent_checkpoint_root !== checkpoint.checkpoint_root) {
        errors.push('SPATIAL_REPLAY_BRANCH_CHECKPOINT_MISMATCH');
      } else {
        checkpointRoot = checkpoint.checkpoint_root;
        anchorSnapshot = checkpoint.snapshot;
      }
    }
    if (anchorSnapshot && (anchorSnapshot.stateRoot !== branch.initial_snapshot.stateRoot
      || anchorSnapshot.worldId !== branch.initial_snapshot.worldId)) {
      errors.push('SPATIAL_REPLAY_BRANCH_INITIAL_STATE_MISMATCH');
    }
  }
  const payload = {
    format: 'rncs.spatial-replay-branch-verification.v0.1',
    parent_bundle_root: isRoot(parentVerification.bundle_root) ? parentVerification.bundle_root : null,
    branch_bundle_root: isRoot(branchVerification.bundle_root) ? branchVerification.bundle_root : null,
    fork_tick: forkTick ?? null,
    parent_checkpoint_root: checkpointRoot,
    parent_sample_root: sampleRoot,
    valid: errors.length === 0,
    errors,
  };
  return {...payload, verification_root: canonicalRoot(payload)};
}

export function compareSpatialReplayBranches(left, right, {atTick} = {}) {
  const leftVerification = verifySpatialReplayBundle(left, {sampleTick: atTick});
  const rightVerification = verifySpatialReplayBundle(right, {sampleTick: atTick});
  requireCondition(leftVerification.valid, 'SPATIAL_REPLAY_LEFT_INVALID', leftVerification);
  requireCondition(rightVerification.valid, 'SPATIAL_REPLAY_RIGHT_INVALID', rightVerification);
  const leftSample = leftVerification.sample;
  const rightSample = rightVerification.sample;
  requireCondition(atTick === undefined || (leftSample && rightSample), 'SPATIAL_REPLAY_COMPARISON_TICK_UNAVAILABLE',
    {atTick, left: leftVerification.sample_error, right: rightVerification.sample_error});
  const leftSnapshot = leftSample?.snapshot ?? left.final_snapshot;
  const rightSnapshot = rightSample?.snapshot ?? right.final_snapshot;
  const leftFrameRoot = leftSample?.frame_root ?? left.final_projection.frame_root;
  const rightFrameRoot = rightSample?.frame_root ?? right.final_projection.frame_root;
  const leftBodies = new Map(leftSnapshot.bodies.map(body => [body.id, canonicalRoot(body)]));
  const rightBodies = new Map(rightSnapshot.bodies.map(body => [body.id, canonicalRoot(body)]));
  const bodyIds = [...new Set([...leftBodies.keys(), ...rightBodies.keys()])].sort();
  const changedBodyIds = bodyIds.filter(id => leftBodies.get(id) !== rightBodies.get(id));
  const snapshotSections = ['bodies', 'characters', 'joints', 'contacts', 'events', 'diagnostics', 'reality'];
  const changedSnapshotSections = snapshotSections.filter(section => (
    canonicalRoot(leftSnapshot[section] ?? null) !== canonicalRoot(rightSnapshot[section] ?? null)
  ));
  const comparison = {
    format: 'rncs.spatial-replay-comparison.v0.1',
    left_bundle_root: left.bundle_root,
    right_bundle_root: right.bundle_root,
    left_branch_id: left.branch_id,
    right_branch_id: right.branch_id,
    left_state_root: leftSnapshot.stateRoot,
    right_state_root: rightSnapshot.stateRoot,
    left_frame_root: leftFrameRoot,
    right_frame_root: rightFrameRoot,
    ...(leftSample ? {tick: atTick, left_sample_root: leftSample.sample_root, right_sample_root: rightSample.sample_root} : {}),
    same_state: leftSnapshot.stateRoot === rightSnapshot.stateRoot,
    same_frame: leftFrameRoot === rightFrameRoot,
    changed_body_ids: changedBodyIds,
    changed_snapshot_sections: changedSnapshotSections,
  };
  return { ...comparison, comparison_root: canonicalRoot(comparison) };
}
