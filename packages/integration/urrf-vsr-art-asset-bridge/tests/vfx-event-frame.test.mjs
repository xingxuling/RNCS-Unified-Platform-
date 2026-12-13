import assert from 'node:assert/strict';
import test from 'node:test';
import {createVfxReferenceProvider, deriveGenomeFromIntent, normalizeIntent} from '@taowind/reality-asset-genesis-fabric';
import {advanceWorldTime, createWorldEvent, createWorldTime, worldStateRoot} from '@taowind/rncs-core-contract';
import {renderSpatialReference} from '@taowind/visual-state-runtime/spatial-reality-3d';
import {createWorldBodyIR} from '@taowind/world-body-ir';
import {createWorldBodyEventRuntime} from '@taowind/world-body-ir/event-runtime';
import {minimalWorldBodyInput} from '../../../world/world-body-ir/examples/minimal-world-body.mjs';
import {createWorldBodyVfxDeliveryProvider, projectUrrfVsrVfxEventFrame, verifyUrrfVsrVfxEventFrame} from '../src/index.mjs';

function setup({simulationRate = '60hz', kinds} = {}) {
  const genome = deriveGenomeFromIntent(normalizeIntent({description: 'A deterministic impact flash and cloud.', asset_kind: 'vfx-3d', seed: 'event-frame'}));
  const assetId = genome.identity.asset_id;
  const execution = createVfxReferenceProvider().generate({genome, asset_id: assetId, seed: genome.seed, request: {representation_contract: {visual_effect: {required_kinds: kinds}}}});
  assert.equal(execution.status, 'COMPLETED');
  const worldId = 'world:vfx-test';
  const start = createWorldTime({world_id: worldId, simulation_rate: simulationRate, simulation_tick: 33, logical_clock: 41, causal_sequence: 8});
  const event = createWorldEvent({
    world_id: worldId, world_time: start, authority_receipt: {receipt_root: 'a'.repeat(64)},
    objects: [assetId], previous_state_root: worldStateRoot({})
  });
  return {providerResult: execution.result, event, worldTime: start};
}

test('a sealed RNCS event projects all four VFX kinds at the same world-time step', async () => {
  const input = setup();
  const before = structuredClone(input);
  const at = simulationTickDelta => ({...input, worldTime: advanceWorldTime(input.worldTime, {simulationTickDelta})});
  const [start, playing, expired] = await Promise.all([at(0), at(7), at(16)].map(projectUrrfVsrVfxEventFrame));
  assert.equal(start.receipt.event_root, input.event.event_root);
  assert.equal(start.scene.reality.realityRoot, input.event.next_state_root);
  assert.equal(playing.receipt.provider_result_root, input.providerResult.result_root);
  assert.equal(playing.receipt.effect_graph_root, input.providerResult.format_output.artifact_roots['vfx-effect-graph']);
  assert.equal(playing.receipt.step_index, 7);
  assert.equal(playing.receipt.step_hz, 60);
  assert.equal(playing.receipt.world_time_root, at(7).worldTime.time_root);
  assert.deepEqual(playing.receipt.projections.map(entry => entry.kind), ['curve', 'flipbook', 'particle', 'volume']);
  assert.ok(playing.receipt.projections.every(entry => entry.renderables > 0));
  assert.equal(expired.receipt.projections.find(entry => entry.kind === 'flipbook').renderables, 0);
  assert.equal(await verifyUrrfVsrVfxEventFrame(playing, at(7)), true);
  assert.equal(await verifyUrrfVsrVfxEventFrame(playing, at(16)), false);
  const paused = await projectUrrfVsrVfxEventFrame({...at(7), worldTime: advanceWorldTime(at(7).worldTime, {status: 'paused', logicalClockDelta: 1})});
  assert.equal(paused.receipt.scene_root, playing.receipt.scene_root);
  assert.notEqual(paused.receipt.world_time_root, playing.receipt.world_time_root);
  const render = frame => renderSpatialReference(frame.scene, {width: 96, height: 96, enableShadows: false});
  assert.ok(render(playing).framePlan.stats.visibleDraws > 0);
  assert.notEqual(render(playing).pixelRoot, render(expired).pixelRoot);
  assert.deepEqual(input, before);
});

test('VFX event projection rejects stale clocks and events that do not bind the asset', async () => {
  const input = setup();
  const wrongWorld = createWorldTime({...input.worldTime, world_id: 'world:wrong'});
  await assert.rejects(projectUrrfVsrVfxEventFrame({...input, worldTime: wrongWorld}), /incompatible/);
  const stale = createWorldTime({...input.worldTime, simulation_tick: input.worldTime.simulation_tick - 1});
  await assert.rejects(projectUrrfVsrVfxEventFrame({...input, worldTime: stale}), /incompatible/);
  const otherAsset = createWorldEvent({...input.event, objects: ['asset:other']});
  await assert.rejects(projectUrrfVsrVfxEventFrame({...input, event: otherAsset}), /references the asset/);
});

test('VFX event projection converts decimal hertz exactly and executes only declared kinds', async () => {
  const input = setup({simulationRate: '23.976hz', kinds: ['curve']});
  const frame = await projectUrrfVsrVfxEventFrame({...input, worldTime: advanceWorldTime(input.worldTime, {simulationTickDelta: 999})});
  assert.equal(frame.receipt.step_index, 2500);
  assert.deepEqual(frame.receipt.projections.map(entry => entry.kind), ['curve']);
  assert.deepEqual(input.providerResult.files.map(file => file.role), ['vfx-curve', 'vfx-effect-graph']);
});

test('World Body VFX delivery binds a verified route, RNCS event and presentation receipt', async () => {
  const input = setup({kinds: ['curve']});
  const base = structuredClone(minimalWorldBodyInput);
  base.worldId = base.authorityState.worldId = input.event.world_id;
  base.authorityState.sourceRealityRoot = input.event.next_state_root;
  const tick = input.event.world_time.simulation_tick;
  base.worldEventState.events = [{
    id: input.event.event_id, kind: 'vfx-impact', source: 'world', tick,
    sequence: input.event.world_time.causal_sequence, sourceAuthorityRoot: input.event.next_state_root,
    exactlyOnceKey: input.event.event_root,
    routes: [{id: 'route:impact', consumer: 'visual', target: input.providerResult.asset_id}]
  }];
  const ir = createWorldBodyIR(base);
  let resolved = input;
  let accepted = false;
  const presented = [];
  const provider = createWorldBodyVfxDeliveryProvider({
    ir, resolve: async () => resolved,
    present: async frame => { presented.push(frame); return accepted; }
  });
  const runtime = createWorldBodyEventRuntime({ir, providers: {visual: provider}});
  const [delivery] = runtime.plan.deliveries;
  assert.deepEqual(await provider.deliver({sourceWorldBodyRoot: ir.roots.worldBodyRoot, delivery: {...delivery, tick: tick + 1}}), {status: 'rejected'});
  const dispatch = async () => (await runtime.dispatchTickAsync(tick)).receipts[0];
  const otherClock = createWorldTime({...input.worldTime, causal_sequence: input.worldTime.causal_sequence + 1});
  for (const event of [
    createWorldEvent({...input.event, event_id: 'event:unrelated'}),
    createWorldEvent({...input.event, world_time: otherClock}),
    createWorldEvent({...input.event, previous_state_root: 'b'.repeat(64), next_state_root: 'b'.repeat(64)}),
    createWorldEvent({...input.event, authority_receipt: {receipt_root: 'b'.repeat(64)}})
  ]) {
    resolved = {...input, event};
    assert.equal((await dispatch()).status, 'provider-rejected');
  }
  assert.equal(presented.length, 0);
  resolved = input;
  assert.equal((await dispatch()).status, 'provider-rejected');
  assert.equal(runtime.snapshot().deliveredKeys.length, 0);
  accepted = true;
  const receipt = await dispatch();
  assert.equal(receipt.status, 'delivered');
  assert.equal(receipt.outputRoot, presented[1].receipt.receipt_root);
  assert.equal(await verifyUrrfVsrVfxEventFrame(presented[1], input), true);
  assert.equal((await dispatch()).status, 'duplicate-suppressed');
  assert.equal(presented.length, 2);
});
