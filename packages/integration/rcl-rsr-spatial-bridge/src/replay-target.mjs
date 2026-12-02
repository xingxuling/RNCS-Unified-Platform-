import {createHash} from 'node:crypto';

// Preserve the snapshot encoding used by Reality Build's persisted lowering receipts.
function canonicalSnapshotValue(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(Number(value.toFixed(9)));
  if (Array.isArray(value)) return `[${value.map(canonicalSnapshotValue).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).filter(key => value[key] !== undefined)
      .sort((left, right) => Buffer.compare(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8')));
    return `{${keys.map(key => `${JSON.stringify(key)}:${canonicalSnapshotValue(value[key])}`).join(',')}}`;
  }
  throw new TypeError('RCL_SPATIAL_REPLAY_SNAPSHOT_VALUE_INVALID');
}

export function createRclReplaySnapshotTarget(snapshot) {
  return {
    worldId:snapshot.worldId,
    generation:snapshot.reality?.generation ?? 0,
    generationRoot:createHash('sha256').update(canonicalSnapshotValue(snapshot)).digest('hex'),
    tick:snapshot.tick,
  };
}

export function matchesRclReplaySnapshotTarget(batch, snapshot) {
  if (!batch || !snapshot) return false;
  const target = createRclReplaySnapshotTarget(snapshot);
  return batch.world_id === target.worldId && batch.generation === target.generation
    && batch.generation_root === target.generationRoot && batch.tick === target.tick;
}
