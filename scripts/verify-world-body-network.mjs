import {mkdir, writeFile} from 'node:fs/promises';
import {ClientPredictionRuntime, LoopbackTransport, ServerAuthoritativeWorld} from '@taowind/reality-network-runtime';
import {SpatialEmbodimentWorld, verifySpatialEmbodimentSnapshot} from '@taowind/reality-simulation-runtime/spatial-embodiment';
import {spatialEmbodimentSnapshotToVSRScene} from '@taowind/reality-simulation-runtime/spatial-embodiment-vsr';
import {compileSpatialFrame, verifySpatialFrame} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {TemporalPresentationBuffer} from '@taowind/visual-state-runtime/temporal-presentation';
import {semanticHash} from '@taowind/world-body-ir';
import {minimalWorldBodyIR as ir} from '../packages/world/world-body-ir/examples/minimal-world-body.mjs';
import {rsrWorldConfig} from '../packages/world/world-body-codegen/examples/generated/minimal/rsr-world-config.generated.mjs';
import {applyWorldBodyVisualBindings} from '../packages/world/world-body-codegen/examples/generated/minimal/vsr-bindings.generated.mjs';
import {deserializeNetworkSnapshot, serializeNetworkSnapshot} from '../packages/world/world-body-codegen/examples/generated/minimal/temporal-network.generated.mjs';

const sessionId = 'session:world-body-network-differential';
const serverEndpoint = 'server:world-body';
const observerEndpoint = 'observer:world-body';
const faults = {seed: 77, fixedLatencyTicks: 2, jitterTicks: 2, lossRate: 0.25, duplicateRate: 0.5, reorderRate: 0.5};
const server = await ServerAuthoritativeWorld.create({sessionId, worldConfig: rsrWorldConfig, clock: () => '2026-01-01T00:00:00.000Z'});
const reference = new SpatialEmbodimentWorld(rsrWorldConfig);
const initial = server.pullSnapshot('network-differential-initial');
const client = await ClientPredictionRuntime.create({player: {sessionId}, delegation: null, initialSnapshot: initial});
const transport = new LoopbackTransport({seed: faults.seed});
const policy = ir.temporalPresentationState.policies[0];
const presentation = new TemporalPresentationBuffer({
  interpolationDelayTicks: policy.interpolationDelayTicks,
  maximumExtrapolationTicks: policy.maximumExtrapolationTicks,
  teleportDistance: policy.snapDistanceMm
});
presentation.push(deserializeNetworkSnapshot(serializeNetworkSnapshot(initial.rsrFrame)).packet);

const deliveries = [];
transport.register(observerEndpoint, ({type, payload}) => {
  const {authority, temporal} = payload;
  const bound = deserializeNetworkSnapshot(temporal);
  if (bound.tick !== authority.tick || bound.sourceStateRoot !== authority.stateRoot) throw new Error('World Body network payload roots diverge.');
  const beforeTick = client.lastConfirmed.tick;
  const beforeRoot = client.lastConfirmed.stateRoot;
  if (type === 'delta') client.receiveDelta(authority);
  else client.reconcile(authority);
  const afterTick = client.lastConfirmed.tick;
  const afterRoot = client.lastConfirmed.stateRoot;
  if (afterTick > beforeTick) presentation.push(bound.packet);
  deliveries.push({type, receivedTick: authority.tick, beforeTick, beforeRoot, afterTick, afterRoot});
});

function send(type, packet, frame) {
  transport.send(serverEndpoint, observerEndpoint, type, {authority: packet, temporal: serializeNetworkSnapshot(frame)});
}

const authorityMatches = [initial.stateRoot === reference.snapshot().stateRoot];
let disconnectedTick = null;
let beforeReconnectTick = null;
for (let tick = 1; tick <= 12; tick++) {
  if (tick === 4) {
    disconnectedTick = client.lastConfirmed.tick;
    transport.disconnect(observerEndpoint);
  }
  if (tick === 8) {
    beforeReconnectTick = client.lastConfirmed.tick;
    transport.reconnect(observerEndpoint);
  }
  const result = server.advanceTick();
  authorityMatches.push(result.snapshot.stateRoot === reference.step().snapshot.stateRoot);
  send('delta', result.delta, result.snapshot.rsrFrame);
  transport.advance(1);
  if (tick === 1) transport.setConditions(faults);
}
transport.advance(12);

// Schedule an early snapshot to arrive after the recovery snapshot.
const authority = server.pullSnapshot('network-differential-recovery');
transport.setConditions({fixedLatencyTicks: 6, jitterTicks: 0, lossRate: 0, duplicateRate: 0, reorderRate: 0});
send('snapshot', initial, initial.rsrFrame);
transport.setConditions({fixedLatencyTicks: 1});
send('snapshot', authority, authority.rsrFrame);
transport.advance(8);

const recovered = client.currentSnapshot();
const observedBody = recovered.bodies.find(body => body.id === 'body:hero');
const interpolated = client.interpolator.sample(observedBody.id, authority.tick + client.interpolator.interpolationDelay);
const presentationFrame = presentation.sampleFrame(authority.tick);
const project = snapshot => compileSpatialFrame(applyWorldBodyVisualBindings(spatialEmbodimentSnapshotToVSRScene(snapshot)));
const referenceFrame = project(reference.snapshot());
const recoveredFrame = project(recovered);
const stats = transport.getStats();
const checks = {
  serverMatchesReference: authorityMatches.every(Boolean),
  deltaAdvancesClient: deliveries.some(delivery => delivery.type === 'delta' && delivery.afterTick > delivery.beforeTick && delivery.afterTick === delivery.receivedTick),
  faultsObserved: stats.dropped > 0 && stats.duplicated > 0 && stats.queued === 0,
  disconnectLeavesClientBehind: disconnectedTick !== null && beforeReconnectTick < 7,
  lateSnapshotPreservesHead: deliveries.some(delivery => delivery.type === 'snapshot' && delivery.receivedTick === 0 && delivery.beforeTick === authority.tick && delivery.afterTick === authority.tick && delivery.beforeRoot === delivery.afterRoot),
  confirmedTicksMonotonic: deliveries.every(delivery => delivery.beforeTick <= delivery.afterTick),
  recoveredAuthorityVerified: verifySpatialEmbodimentSnapshot(recovered) && recovered.tick === authority.tick && recovered.stateRoot === authority.stateRoot,
  networkInterpolatorMatchesRsr: client.interpolator.latestTick === authority.tick && Boolean(interpolated) && semanticHash(interpolated.position) === semanticHash(observedBody.position),
  temporalAndRenderRootsMatch: presentationFrame.authorityStateRoot === authority.stateRoot && verifySpatialFrame(recoveredFrame).ok && recoveredFrame.frameRoot === referenceFrame.frameRoot,
  projectionPreservesServer: server.lastSnapshot.stateRoot === authority.stateRoot
};
const report = {
  format: 'taowind.world-body-network-differential.v0.1',
  status: Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL',
  transport: 'rncs-deterministic-loopback', worldBodyRoot: ir.roots.worldBodyRoot,
  observedFaults: {sent: stats.sent, dropped: stats.dropped, duplicated: stats.duplicated, delivered: stats.delivered},
  transportFabricRoot: stats.transport?.fabric_root ?? null,
  clientDeltaBaseMismatches: client.deltaBaseMismatchCount, disconnect: {atClientTick: disconnectedTick, beforeReconnectTick},
  finalTick: authority.tick, serverStateRoot: authority.stateRoot, recoveredStateRoot: recovered.stateRoot,
  renderFrameRoot: recoveredFrame.frameRoot, referenceFrameRoot: referenceFrame.frameRoot, checks, deliveries
};
const output = new URL('../artifacts/world-body-network.json', import.meta.url);
await mkdir(new URL('./', output), {recursive: true});
await writeFile(output, `${JSON.stringify({...report, evidenceRoot: semanticHash(report)}, null, 2)}\n`);
console.log(JSON.stringify({status: report.status, checks, output: output.pathname}, null, 2));
if (report.status !== 'PASS') process.exitCode = 1;
