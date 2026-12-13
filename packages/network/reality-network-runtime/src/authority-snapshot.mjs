import {verifySpatialEmbodimentSnapshot} from '@taowind/reality-simulation-runtime/spatial-embodiment';

export function authoritySnapshotEtag({stateRoot, serverReceiptRoot}) {
  if (typeof stateRoot !== 'string' || !/^fnv1a64:[0-9a-f]{16}$/.test(stateRoot)
    || typeof serverReceiptRoot !== 'string' || !/^[0-9a-f]{64}$/.test(serverReceiptRoot)) return null;
  return `W/"${stateRoot}/${serverReceiptRoot}"`;
}

export function authorityOrder(packet, current, sessionId) {
  if (!packet || packet.sessionId !== sessionId || !Number.isSafeInteger(packet.tick) || packet.tick < 0
    || typeof packet.worldId !== 'string' || !packet.worldId || typeof packet.stateRoot !== 'string' || !packet.stateRoot) return null;
  if (!current) return 1;
  if (packet.worldId !== current.worldId || (packet.tick === current.tick && packet.stateRoot !== current.stateRoot)) return null;
  return Math.sign(packet.tick - current.tick);
}

export function snapshotMatchesPacket(packet, snapshot) {
  return snapshot?.tick === packet.tick && snapshot.worldId === packet.worldId && snapshot.stateRoot === packet.stateRoot;
}

export function verifyPacketSnapshot(packet, snapshot) {
  if (!snapshotMatchesPacket(packet, snapshot)) return false;
  try {
    return verifySpatialEmbodimentSnapshot(snapshot);
  } catch {
    return false;
  }
}
