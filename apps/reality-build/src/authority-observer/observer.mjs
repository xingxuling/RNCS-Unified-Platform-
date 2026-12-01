import {authorityOrder, authoritySnapshotEtag, verifyPacketSnapshot} from '@taowind/reality-network-runtime/authority-snapshot';
import {loadAuthorityObserverAssets} from './assets.mjs';
import {createAuthorityObserverView, renderAuthorityObserver} from './projection.mjs';

const observer = document.querySelector('main');
const {sessionId, worldId} = observer.dataset;
const assetsReady = loadAuthorityObserverAssets(observer.dataset);
const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d', {alpha: false});
const refreshButton = document.querySelector('button');
const status = document.querySelector('#status');
const world = document.querySelector('#world');
const tick = document.querySelector('#tick');
const stateRoot = document.querySelector('#state-root');
const snapshotUrl = new URL('../snapshot', import.meta.url);
const eventsUrl = new URL('./events', import.meta.url);
const pollInterval = 1500;
let current = null;
let inFlight = false;
let refreshRequested = false;
let eventStream = null;
let streamReady = false;
let timer = null;

function showStatus(message, failed = false) {
  if (status.textContent !== message) status.textContent = message;
  status.classList.toggle('warning', failed);
}

function showLiveStatus(assets) {
  showStatus(assets.unavailable ? 'Live · Snapshot verified · Authored assets unavailable' : 'Live · Snapshot verified', assets.unavailable);
}

function cancelPoll() {
  clearTimeout(timer);
  timer = null;
}

function connectEvents() {
  if (document.hidden || eventStream || typeof EventSource !== 'function') return;
  const source = new EventSource(eventsUrl);
  eventStream = source;
  source.addEventListener('snapshot', event => {
    if (source !== eventStream) return;
    let revision;
    try { revision = JSON.parse(event.data); } catch { return; }
    if (!revision || !Number.isSafeInteger(revision.tick) || revision.tick < 0) return;
    const tag = authoritySnapshotEtag(revision);
    if (!tag || tag !== revision.etag) return;
    streamReady = true;
    if (tag !== current?.etag || status.classList.contains('warning')) refresh();
    else cancelPoll();
  });
  source.addEventListener('error', () => {
    if (source !== eventStream) return;
    streamReady = false;
    if (!inFlight && timer === null && !document.hidden) timer = setTimeout(refresh, pollInterval);
  });
}

async function refresh() {
  if (document.hidden) return;
  if (inFlight) {
    refreshRequested = true;
    return;
  }
  cancelPoll();
  inFlight = true;
  let problem = 'Snapshot unavailable';
  let failed = false;
  try {
    const requestedTag = current?.etag;
    const response = await fetch(snapshotUrl, {
      cache: 'no-store', signal: AbortSignal.timeout(5000),
      headers: requestedTag ? {'If-None-Match': requestedTag} : undefined,
    });
    if (response.status === 304) {
      problem = 'Snapshot rejected';
      if (!requestedTag || response.headers.get('etag') !== requestedTag) throw new Error();
      showLiveStatus(await assetsReady);
      return;
    }
    if (!response.ok) throw new Error();

    problem = 'Snapshot rejected';
    const packet = await response.json();
    const order = authorityOrder(packet, current, sessionId);
    const snapshot = packet?.rsrSnapshot;
    if (order === null || packet.worldId !== worldId || packet.stepHz !== snapshot?.stepHz
      || !verifyPacketSnapshot(packet, snapshot)) throw new Error();
    if (order < 0) {
      problem = 'Older snapshot ignored';
      throw new Error();
    }
    const assets = await assetsReady;
    if (order > 0) {
      problem = 'Viewport unavailable';
      const view = current?.view ?? createAuthorityObserverView(snapshot);
      const frame = renderAuthorityObserver(snapshot, view, {width: canvas.width, height: canvas.height, output: 'pixels'}, assets.placements);
      if (!frame.frameVerified || frame.sourceStateRoot !== packet.stateRoot) throw new Error();
      const {buffer, byteOffset, byteLength} = frame.pixels;
      const rgba = new Uint8ClampedArray(buffer, byteOffset, byteLength);
      context.putImageData(new ImageData(rgba, frame.width, frame.height), 0, 0);
      current = {tick: packet.tick, worldId: packet.worldId, stateRoot: packet.stateRoot, view};
      canvas.dataset.frameRoot = frame.framePlan.frameRoot;
      canvas.dataset.pixelRoot = frame.pixelRoot;
      canvas.dataset.assetAttachments = String(frame.assetAttachments);
      world.textContent = current.worldId;
      tick.textContent = String(current.tick);
      stateRoot.textContent = current.stateRoot;
    }
    const receivedTag = response.headers.get('etag');
    current.etag = receivedTag === authoritySnapshotEtag(packet) ? receivedTag : null;
    showLiveStatus(assets);
  } catch {
    failed = true;
    showStatus(current ? `${problem} · Showing tick ${current.tick}` : problem, true);
  } finally {
    inFlight = false;
    const queued = refreshRequested;
    refreshRequested = false;
    if (!document.hidden) {
      if (queued) refresh();
      else if (!streamReady || failed) timer = setTimeout(refresh, pollInterval);
    }
  }
}

refreshButton.addEventListener('click', refresh);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelPoll();
    eventStream?.close();
    eventStream = null;
    streamReady = false;
  } else {
    connectEvents();
    refresh();
  }
});
connectEvents();
refresh();
