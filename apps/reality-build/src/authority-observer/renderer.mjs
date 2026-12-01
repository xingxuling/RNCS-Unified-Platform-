import {snapshotMatchesPacket, verifyPacketSnapshot} from '@taowind/reality-network-runtime/authority-snapshot';
import {applyAuthoritativeStateDelta, RSR_AUTHORITY_DELTA_FORMAT, RSR_AUTHORITY_PROTOCOL} from '@taowind/reality-simulation-runtime/network-reconciliation';
import {loadAuthorityObserverAssets} from './assets.mjs';
import {createAuthorityObserverView, renderAuthorityObserver} from './projection.mjs';

function snapshotFromDelta(packet, base) {
  const delta = packet.rsrDelta;
  if (!base || packet.fullSnapshot !== false || packet.previousRoot !== base.stateRoot
    || delta?.format !== RSR_AUTHORITY_DELTA_FORMAT || delta.protocol !== RSR_AUTHORITY_PROTOCOL) return null;
  try {
    const snapshot = applyAuthoritativeStateDelta(base, delta);
    return snapshotMatchesPacket(packet, snapshot) ? snapshot : null;
  } catch {
    return null;
  }
}

function createFrameProcessor({assetConfig, width, height}) {
  const assetsReady = loadAuthorityObserverAssets(assetConfig);
  let confirmedSnapshot = null;
  return async ({packet, view, draw, incremental = false}) => {
    const snapshot = incremental ? snapshotFromDelta(packet, confirmedSnapshot) : packet.rsrSnapshot;
    if (!snapshot || packet.stepHz !== snapshot.stepHz || (!incremental && !verifyPacketSnapshot(packet, snapshot))) return {rejected: true};
    const assets = await assetsReady;
    if (!draw) return {assetsUnavailable: assets.unavailable};
    try {
      const nextView = view ?? createAuthorityObserverView(snapshot);
      const frame = renderAuthorityObserver(snapshot, nextView, {width, height, output: 'pixels'}, assets.placements);
      if (!frame.frameVerified || frame.sourceStateRoot !== packet.stateRoot) throw new Error();
      confirmedSnapshot = snapshot;
      return {
        assetsUnavailable: assets.unavailable,
        frame: {
          view: nextView, pixels: frame.pixels, width: frame.width, height: frame.height,
          stateRoot: frame.sourceStateRoot, frameRoot: frame.framePlan.frameRoot,
          pixelRoot: frame.pixelRoot, assetAttachments: frame.assetAttachments,
        },
      };
    } catch {
      return {unrenderable: true};
    }
  };
}

export function startAuthorityObserverWorker() {
  let processFrame;
  globalThis.addEventListener('message', async ({data}) => {
    try {
      if (data.configuration) {
        if (data.configuration.assetConfig.assetsSha256
          && (typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function')) throw new Error();
        processFrame = createFrameProcessor(data.configuration);
        return;
      }
      const result = await processFrame(data);
      const transfer = result.frame ? [result.frame.pixels.buffer] : [];
      globalThis.postMessage(result, transfer);
    } catch {
      globalThis.postMessage({workerUnavailable: true});
    }
  });
}

function createWorkerFrameProcessor(configuration, workerUrl) {
  if (typeof Worker !== 'function') return null;
  let worker, pending;
  function fail(event) {
    event?.preventDefault();
    worker?.terminate();
    worker = null;
    pending?.reject(new Error('Observer render worker unavailable'));
    pending = null;
  }
  try {
    worker = new Worker(workerUrl, {type: 'module'});
    worker.addEventListener('error', fail);
    worker.addEventListener('messageerror', fail);
    worker.addEventListener('message', ({data}) => {
      if (data.workerUnavailable) return fail();
      const request = pending;
      pending = null;
      request?.resolve(data);
    });
    worker.postMessage({configuration});
  } catch {
    fail();
    return null;
  }
  return input => new Promise((resolve, reject) => {
    if (!worker) return reject(new Error('Observer render worker unavailable'));
    pending = {resolve, reject};
    try { worker.postMessage(input); } catch { fail(); }
  });
}

export function createAuthorityObserverRenderer(configuration, workerUrl) {
  let processWorkerFrame = createWorkerFrameProcessor(configuration, workerUrl);
  let processLocalFrame = processWorkerFrame ? null : createFrameProcessor(configuration);
  return async input => {
    if (processWorkerFrame) {
      try { return await processWorkerFrame(input); }
      catch { processWorkerFrame = null; }
    }
    processLocalFrame ??= createFrameProcessor(configuration);
    return processLocalFrame(input);
  };
}
