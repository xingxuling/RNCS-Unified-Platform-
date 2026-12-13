import assert from 'node:assert/strict';
import test from 'node:test';
import {RealityNetworkRuntime} from '@taowind/reality-network-runtime';
import {createStudioNetworkWorld} from '../../../examples/studio-authored-network-world-v03/project.mjs';
import {renderAuthorityObserver} from '../src/authority-observer/projection.mjs';
import {createAuthorityObserverRenderer} from '../src/authority-observer/renderer.mjs';

test('the observer reconstructs a consecutive delta from its last verified frame', async () => {
  const {compilation} = createStudioNetworkWorld();
  const sessionId = 'session:observer-delta';
  const runtime = new RealityNetworkRuntime();
  await runtime.createSessionFromCompilation({sessionId, compilation});
  const size = {width: 96, height: 64};
  const render = createAuthorityObserverRenderer({assetConfig: {}, ...size});
  const before = runtime.pullSnapshot({sessionId});
  runtime.advanceServerTick({sessionId});
  const delta = runtime.pullDelta({sessionId});
  const readDelta = (packet, view) => render({packet, view, draw: true, incremental: true});

  assert.deepEqual(await readDelta(delta), {rejected: true});
  const first = await render({packet: before, draw: true});
  const view = first.frame.view;
  const damaged = structuredClone(delta);
  damaged.rsrDelta.targetStateRoot = 'fnv1a64:0000000000000000';
  assert.deepEqual(await readDelta(damaged, view), {rejected: true});

  const incremental = await readDelta(delta, view);
  const full = runtime.pullSnapshot({sessionId});
  const expected = renderAuthorityObserver(full.rsrSnapshot, view, size);
  assert.equal(incremental.frame.stateRoot, full.stateRoot);
  assert.equal(incremental.frame.frameRoot, expected.framePlan.frameRoot);
  assert.equal(incremental.frame.pixelRoot, expected.pixelRoot);

  runtime.advanceServerTick({sessionId, ticks: 2});
  assert.deepEqual(await readDelta(runtime.pullDelta({sessionId}), view), {rejected: true});
  const latest = runtime.pullSnapshot({sessionId});
  const base = {sessionId, baseTick: full.tick, baseStateRoot: full.stateRoot};
  assert.equal(runtime.pullDeltaFrom({...base, baseStateRoot: latest.stateRoot}), null);
  assert.equal(runtime.pullDeltaFrom({...base, baseTick: latest.tick}), null);
  const gap = runtime.pullDeltaFrom(base);
  assert.equal(gap.rsrDelta.fromTick, full.tick);
  assert.equal(gap.rsrDelta.toTick, latest.tick);
  assert.equal(gap.serverReceiptRoot, latest.serverReceiptRoot);
  const recovered = await readDelta(gap, view);
  const latestFrame = renderAuthorityObserver(latest.rsrSnapshot, view, size);
  assert.equal(recovered.frame.stateRoot, latest.stateRoot);
  assert.equal(recovered.frame.pixelRoot, latestFrame.pixelRoot);
  runtime.advanceServerTick({sessionId});
  assert.equal((await readDelta(runtime.pullDelta({sessionId}), view)).frame.stateRoot, runtime.pullSnapshot({sessionId}).stateRoot);
});
