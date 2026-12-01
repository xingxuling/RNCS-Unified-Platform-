import assert from 'node:assert/strict';
import test from 'node:test';
import { minimalWorldBodyIR } from '../examples/minimal-world-body.mjs';
import { createWorldBodyIR, semanticHash } from '../src/index.mjs';
import {
  createWorldBodyEventDeliveryPlan,
  createWorldBodyEventRuntime,
  verifyWorldBodyEventDeliveryPlan,
} from '../src/event-runtime.mjs';

test('shared World Body event delivery plan retains authority, order and tick', () => {
  const plan = createWorldBodyEventDeliveryPlan(minimalWorldBodyIR);
  assert.equal(plan.sourceWorldBodyRoot, minimalWorldBodyIR.roots.worldBodyRoot);
  assert.deepEqual(plan.deliveries.map(item => [item.tick, item.sequence, item.consumer, item.target]), [
    [12, 0, 'animation', 'animation:hero-land'],
    [12, 0, 'audio', 'audio:hero-contact'],
  ]);
  assert.ok(plan.deliveries.every(item => item.sourceAuthorityRoot === minimalWorldBodyIR.authorityState.sourceRealityRoot));
  assert.equal(new Set(plan.deliveries.map(item => item.deliveryKey)).size, plan.deliveries.length);
});

test('delivery plan verification checks data independently of a matching root', () => {
  const plan = createWorldBodyEventDeliveryPlan(minimalWorldBodyIR);
  assert.equal(verifyWorldBodyEventDeliveryPlan(plan), true);
  const {deliveryPlanRoot, ...base} = plan;
  const reseal = deliveries => {
    const next = {...base, deliveries};
    return {...next, deliveryPlanRoot: semanticHash(next)};
  };
  const [first, second] = base.deliveries;
  assert.equal(verifyWorldBodyEventDeliveryPlan(reseal([second, first])), true);
  assert.equal(verifyWorldBodyEventDeliveryPlan(reseal([first, first])), false);
  assert.equal(verifyWorldBodyEventDeliveryPlan(reseal([first, {...second, consumer: 'authority'}])), false);
  assert.equal(verifyWorldBodyEventDeliveryPlan(reseal([first, {...second, tick: second.tick + 1}])), false);
  assert.equal(verifyWorldBodyEventDeliveryPlan(reseal([first, {...second, deliveryKey: 'invalid'}])), false);
  assert.equal(verifyWorldBodyEventDeliveryPlan({...plan, deliveryPlanRoot: '0'.repeat(64)}), false);
});

test('event runtime fails closed, retries after provider admission and suppresses duplicate delivery', () => {
  const calls = [];
  const runtime = createWorldBodyEventRuntime({ ir: minimalWorldBodyIR });
  const blocked = runtime.dispatchTick(12);
  assert.deepEqual(blocked.receipts.map(item => item.status), ['blocked-provider', 'blocked-provider']);
  runtime.setProvider('audio', {
    providerId: 'test.audio-provider',
    deliver: ({ delivery }) => { calls.push(delivery.deliveryKey); return { status: 'delivered' }; },
  });
  const delivered = runtime.dispatchTick(12);
  assert.equal(delivered.receipts.find(item => item.consumer === 'audio').status, 'delivered');
  assert.equal(delivered.receipts.find(item => item.consumer === 'animation').status, 'blocked-provider');
  const duplicate = runtime.dispatchTick(12);
  assert.equal(duplicate.receipts.find(item => item.consumer === 'audio').status, 'duplicate-suppressed');
  assert.equal(calls.length, 1);
  assert.equal(runtime.snapshot().deliveredKeys.length, 1);
});

test('event runtime dispatch roots are deterministic for the same provider result', () => {
  const create = () => createWorldBodyEventRuntime({
    ir: minimalWorldBodyIR,
    providers: {
      audio: { providerId: 'test.audio-provider', deliver: () => ({ status: 'delivered' }) },
      animation: { providerId: 'test.animation-provider', deliver: () => ({ status: 'delivered' }) },
    },
  });
  const left = create().dispatchTick(12);
  const right = create().dispatchTick(12);
  assert.deepEqual(left, right);
});

test('provider rejection and errors stay uncommitted until a later accepted attempt', () => {
  const runtime = createWorldBodyEventRuntime({ ir: minimalWorldBodyIR });
  runtime.setProvider('audio', { providerId: 'audio-rejecting', deliver: () => ({ status: 'blocked' }) });
  assert.equal(runtime.dispatchTick(12).receipts.find(receipt => receipt.consumer === 'audio')?.status, 'provider-rejected');
  runtime.setProvider('audio', { providerId: 'audio-failing', deliver: () => { throw new Error('decoder unavailable'); } });
  assert.equal(runtime.dispatchTick(12).receipts.find(receipt => receipt.consumer === 'audio')?.status, 'provider-error');
  runtime.setProvider('audio', { providerId: 'audio-ready', deliver: () => ({ status: 'delivered' }) });
  assert.equal(runtime.dispatchTick(12).receipts.find(receipt => receipt.consumer === 'audio')?.status, 'delivered');
  assert.equal(runtime.snapshot().deliveredKeys.length, 1);
});

test('asynchronous delivery commits once, after the provider completes', async () => {
  let resolve;
  let calls = 0;
  const result = new Promise(done => { resolve = done; });
  const runtime = createWorldBodyEventRuntime({ ir: minimalWorldBodyIR, providers: {
    audio: () => { calls++; return result; },
  } });
  const pending = runtime.dispatchTickAsync(12);
  const status = receipt => receipt.receipts.find(item => item.consumer === 'audio').status;
  assert.equal(status(runtime.dispatchTick(12)), 'provider-pending');
  assert.equal(status(await runtime.dispatchTickAsync(12)), 'provider-pending');
  assert.equal(runtime.snapshot().deliveredKeys.length, 0);
  assert.throws(() => runtime.reset(), { code: 'WORLD_BODY_EVENT_PROVIDER_PENDING' });
  resolve({ status: 'delivered' });
  assert.equal(status(await pending), 'delivered');
  assert.equal(status((await runtime.dispatchAllAsync())[0]), 'duplicate-suppressed');
  assert.equal(calls, 1);
  assert.equal(runtime.reset().snapshot().deliveredKeys.length, 0);
});

test('a synchronous dispatch of a failing promise remains retryable', async () => {
  const runtime = createWorldBodyEventRuntime({ ir: minimalWorldBodyIR, providers: {
    audio: () => Promise.reject(new Error('provider unavailable')),
  } });
  const status = receipt => receipt.receipts.find(item => item.consumer === 'audio').status;
  assert.equal(status(runtime.dispatchTick(12)), 'provider-pending');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(runtime.snapshot().deliveredKeys.length, 0);
  assert.equal(status(await runtime.dispatchTickAsync(12)), 'provider-error');
  runtime.setProvider('audio', async () => false);
  assert.equal(status(await runtime.dispatchTickAsync(12)), 'provider-rejected');
  runtime.setProvider('audio', async () => ({ status: 'delivered', outputRoot: 'invalid' }));
  assert.equal(status(await runtime.dispatchTickAsync(12)), 'provider-error');
  assert.equal(runtime.snapshot().deliveredKeys.length, 0);
  const outputRoot = 'a'.repeat(64);
  runtime.setProvider('audio', async () => ({ status: 'delivered', outputRoot }));
  const receipt = (await runtime.dispatchTickAsync(12)).receipts.find(item => item.consumer === 'audio');
  assert.equal(receipt.status, 'delivered');
  assert.equal(receipt.outputRoot, outputRoot);
});

test('distinct event routes cannot share an ambiguous exactly-once delivery key', () => {
  const input = structuredClone(minimalWorldBodyIR);
  const first = input.worldEventState.events[0];
  first.exactlyOnceKey = 'world';
  first.routes = [{ id: 'scope:route', consumer: 'audio', target: 'audio:one' }];
  input.worldEventState.events.push({
    ...first, id: 'event:other', sequence: 1, exactlyOnceKey: 'world:scope',
    routes: [{ id: 'route', consumer: 'audio', target: 'audio:two' }],
  });
  const ir = createWorldBodyIR(input);
  assert.throws(() => createWorldBodyEventDeliveryPlan(ir), { code: 'WORLD_BODY_EVENT_DELIVERY_KEY_DUPLICATE' });
});

test('event routes execute by tick and sequence even when their opaque keys sort in reverse order', async () => {
  const input = structuredClone(minimalWorldBodyIR);
  const [event] = input.worldEventState.events;
  const route = {id: 'route:one', consumer: 'audio', target: 'audio:one'};
  input.worldEventState.events = [
    {...event, id: 'event:late', tick: 13, exactlyOnceKey: 'key:first-alphabetically', routes: [route]},
    {...event, id: 'event:second', sequence: 1, exactlyOnceKey: 'key:second-alphabetically', routes: [route]},
    {...event, id: 'event:first', sequence: 0, exactlyOnceKey: 'key:third-alphabetically', routes: [route]},
  ];
  const ir = createWorldBodyIR(input);
  assert.deepEqual(createWorldBodyEventDeliveryPlan(ir).deliveries.map(delivery => delivery.eventId), ['event:first', 'event:second', 'event:late']);
  let release;
  const waitForFirst = new Promise(resolve => { release = resolve; });
  const calls = [];
  const runtime = createWorldBodyEventRuntime({ ir, providers: {audio: ({delivery}) => {
    calls.push(delivery.eventId);
    if (delivery.eventId === 'event:first') return waitForFirst;
  }} });
  const firstDispatch = runtime.dispatchTickAsync(12);
  const overlapping = await runtime.dispatchTickAsync(12);
  assert.deepEqual(overlapping.receipts.map(receipt => receipt.status), ['provider-pending', 'provider-pending']);
  assert.deepEqual(calls, ['event:first']);
  release(true);
  assert.deepEqual((await firstDispatch).receipts.map(receipt => receipt.status), ['delivered', 'delivered']);
  await runtime.dispatchTickAsync(13);
  assert.deepEqual(calls, ['event:first', 'event:second', 'event:late']);
});
