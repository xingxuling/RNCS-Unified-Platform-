import {authorityOrder, verifyPacketSnapshot} from '@taowind/reality-network-runtime/authority-snapshot';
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
const pollInterval = 1500;
let current = null;
let inFlight = false;
let timer;

function showStatus(message, failed = false) {
  if (status.textContent !== message) status.textContent = message;
  status.classList.toggle('warning', failed);
}

async function refresh() {
  if (inFlight) return;
  clearTimeout(timer);
  if (document.hidden) return;
  inFlight = true;
  let problem = 'Snapshot unavailable';
  try {
    const response = await fetch(snapshotUrl, {cache: 'no-store', signal: AbortSignal.timeout(5000)});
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
      const frame = renderAuthorityObserver(snapshot, view, {width: canvas.width, height: canvas.height}, assets.placements);
      if (!frame.frameVerified || frame.sourceStateRoot !== packet.stateRoot) throw new Error();
      const bitmap = await createImageBitmap(new Blob([frame.png], {type: 'image/png'}));
      try {
        context.drawImage(bitmap, 0, 0);
      } finally {
        bitmap.close();
      }
      current = {tick: packet.tick, worldId: packet.worldId, stateRoot: packet.stateRoot, view};
      canvas.dataset.frameRoot = frame.framePlan.frameRoot;
      canvas.dataset.pixelRoot = frame.pixelRoot;
      canvas.dataset.assetAttachments = String(frame.assetAttachments);
      world.textContent = current.worldId;
      tick.textContent = String(current.tick);
      stateRoot.textContent = current.stateRoot;
    }
    showStatus(assets.unavailable ? 'Live · Snapshot verified · Authored assets unavailable' : 'Live · Snapshot verified', assets.unavailable);
  } catch {
    showStatus(current ? `${problem} · Showing tick ${current.tick}` : problem, true);
  } finally {
    inFlight = false;
    if (!document.hidden) timer = setTimeout(refresh, pollInterval);
  }
}

refreshButton.addEventListener('click', refresh);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else refresh();
});
refresh();
