import {clone, FORMATS} from './protocol.mjs';

const HISTORY_SIZE = 32;

export class SnapshotInterpolator {
  constructor({interpolationDelay = 2, maximumPredictionWindow = 4, errorThreshold = 500, teleportThreshold = 4000} = {}) {
    this.interpolationDelay = interpolationDelay;
    this.maximumPredictionWindow = maximumPredictionWindow;
    this.errorThreshold = errorThreshold;
    this.teleportThreshold = teleportThreshold;
    this.buffers = new Map();
    this.latestTick = -1;
  }

  push(packet) {
    const {tick} = packet;
    const retention = HISTORY_SIZE + this.interpolationDelay;
    if (!Number.isSafeInteger(tick) || tick < 0 || tick < this.latestTick - retention) return;
    const stepHz = Number.isFinite(packet.stepHz) && packet.stepHz > 0 ? packet.stepHz : 60;
    const objects = packet.objects ?? [];
    const removed = new Set(packet.removedBodyIds ?? []);
    const fullSnapshot = packet.fullSnapshot || packet.format === FORMATS.snapshot;
    if (fullSnapshot && tick >= this.latestTick) {
      const active = new Set(objects.map(object => object.objectId));
      for (const [id, samples] of this.buffers) {
        if (!active.has(id) && samples.at(-1).object) removed.add(id);
      }
    }
    for (const object of objects) {
      if (fullSnapshot && this.latestTick >= 0 && tick > this.latestTick && !this.buffers.has(object.objectId)) {
        this.#record(object.objectId, {tick: this.latestTick, stepHz, object: null});
      }
      this.#record(object.objectId, {tick, stepHz, object: clone(object)});
    }
    for (const id of removed) {
      if (this.buffers.has(id)) this.#record(id, {tick, stepHz, object: null});
    }
    this.latestTick = Math.max(tick, this.latestTick);
    for (const [id, samples] of this.buffers) {
      const last = samples.at(-1);
      if (!last.object && this.latestTick - last.tick > retention) this.buffers.delete(id);
    }
  }

  #record(id, sample) {
    const samples = this.buffers.get(id) ?? [];
    const existing = samples.findIndex(entry => entry.tick === sample.tick);
    if (existing < 0) {
      samples.push(sample);
      samples.sort((a, b) => a.tick - b.tick);
      if (samples.length > HISTORY_SIZE) samples.shift();
    } else samples[existing] = sample;
    this.buffers.set(id, samples);
  }

  sample(objectId, serverTick) {
    const samples = this.buffers.get(objectId);
    if (!samples?.length || !Number.isFinite(serverTick)) return null;
    const target = serverTick - this.interpolationDelay;
    const rightIndex = samples.findIndex(entry => entry.tick > target);
    const before = rightIndex < 0 ? samples.at(-1) : samples[Math.max(0, rightIndex - 1)];
    if (!before.object) return null;
    if (target <= before.tick) return {...clone(before.object), mode: 'hold'};
    if (rightIndex < 0) {
      if (samples.length === 1) return {...clone(before.object), mode: 'hold'};
      const seconds = Math.min(target - before.tick, this.maximumPredictionWindow) / before.stepHz;
      const {position, velocity} = before.object;
      return {...clone(before.object), position: {
        x: position.x + velocity.x * seconds, y: position.y + velocity.y * seconds, z: position.z + velocity.z * seconds,
      }, mode: 'extrapolate'};
    }
    const after = samples[rightIndex];
    if (!after.object) return {...clone(before.object), mode: 'hold'};
    const a = before.object.position;
    const b = after.object.position;
    if (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) > this.teleportThreshold) return {...clone(after.object), mode: 'teleport'};
    const ratio = (target - before.tick) / (after.tick - before.tick);
    const lerp = (x, y) => Math.round(x + (y - x) * ratio);
    return {...clone(after.object), position: {x: lerp(a.x, b.x), y: lerp(a.y, b.y), z: lerp(a.z, b.z)}, mode: 'interpolate'};
  }
}
