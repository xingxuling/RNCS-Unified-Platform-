import {assertRclRsrSpatialLowering, lowerRclSpatialCommandPlan} from '@taowind/rcl-rsr-spatial-bridge';
import {BuildError, clone, rootHash, sha256} from './canonical.mjs';

export const RCL_SPATIAL_LOWERING_FILE = 'rcl-spatial-lowering.json';

function targetForSnapshot(snapshot) {
  return {
    worldId: snapshot.worldId,
    generation: snapshot.reality?.generation ?? 0,
    // Studio can edit the candidate world while keeping its generation. Bind the complete Build baseline.
    generationRoot: rootHash(snapshot),
    tick: snapshot.tick,
  };
}

export function matchesBuildRclSpatialTarget(batch, snapshot) {
  if (!batch || !snapshot) return false;
  const target = targetForSnapshot(snapshot);
  return batch.world_id === target.worldId && batch.generation === target.generation
    && batch.generation_root === target.generationRoot && batch.tick === target.tick;
}

export async function compileBuildRclSpatialLowering(source, snapshot) {
  const {compileRclAuthorityPlan} = await import('@taowind/rncs-rcl-control-plane');
  const plan = await compileRclAuthorityPlan(source);
  return lowerRclSpatialCommandPlan(plan, {target: targetForSnapshot(snapshot)});
}

export function createBuildRclSpatialReplay(lowering, snapshot) {
  assertRclRsrSpatialLowering(lowering);
  const batch = lowering.kernel_command_batch;
  if (!batch) throw new BuildError('BUILD_RCL_SPATIAL_TARGET_REQUIRED');
  if (!matchesBuildRclSpatialTarget(batch, snapshot)) {
    throw new BuildError('BUILD_RCL_SPATIAL_TARGET_MISMATCH', '', {world_id: snapshot.worldId, generation: snapshot.reality?.generation ?? 0, tick: snapshot.tick});
  }
  const length = Math.max(...lowering.commands.map(command => command.tick)) - snapshot.tick;
  if (length > 0xffffffff) throw new BuildError('BUILD_RCL_SPATIAL_TRACE_LENGTH_INVALID');
  const trace = Array.from({length}, () => []);
  for (const command of lowering.commands) trace[command.tick - snapshot.tick - 1].push(clone(command));
  const source = JSON.stringify(lowering, null, 2) + '\n';
  const binding = {
    lowering_root: lowering.lowering_root,
    kernel_command_batch_root: batch.batch_root,
    target_generation_root: batch.generation_root,
    profile_root: lowering.source_profile_root,
    source_state_root: lowering.source_state_root,
    initial_state_root: snapshot.stateRoot,
    artifact_sha256: sha256(source),
  };
  return {trace, binding};
}

// Also used by the generated Node verifier after it has replayed the bundled world.
export function verifyArchivedRclSpatialReplay(binding, lowering, digest, bundle) {
  if (!binding || !lowering || !bundle || !Array.isArray(lowering.commands)) return false;
  const batch = lowering.kernel_command_batch;
  const initial = bundle.initial_snapshot;
  if (!batch || !initial || !lowering.commands.every(command => command && Number.isSafeInteger(command.tick)
    && typeof command.id === 'string')) return false;
  const commands = [...lowering.commands].sort((left, right) => left.tick - right.tick || left.id.localeCompare(right.id));
  return binding.artifact_sha256 === digest && binding.lowering_root === lowering.lowering_root
    && binding.kernel_command_batch_root === batch?.batch_root && binding.profile_root === lowering.source_profile_root
    && binding.target_generation_root === batch.generation_root
    && binding.source_state_root === lowering.source_state_root && binding.initial_state_root === initial?.stateRoot
    && batch?.world_id === initial?.worldId && batch?.generation === (initial?.reality?.generation ?? 0)
    && batch?.tick === initial?.tick && JSON.stringify(bundle.metadata?.rcl_spatial_lowering) === JSON.stringify(binding)
    && JSON.stringify(commands) === JSON.stringify(bundle.commands);
}
