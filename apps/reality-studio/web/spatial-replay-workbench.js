(() => {
  'use strict';

  const app = window.RealityStudioApp;
  const trigger = document.querySelector('#spatialReplayBtn');
  if (!app || !trigger) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'spatial-replay-dialog';
  dialog.setAttribute('aria-labelledby', 'spatialReplayTitle');
  dialog.innerHTML = `
    <header class="spatial-replay-header">
      <h2 id="spatialReplayTitle">空间回放</h2>
      <button type="button" data-close>关闭</button>
    </header>
    <div class="spatial-replay-file">
      <label><input type="file" accept=".json,application/json"><span>打开回放 JSON</span></label>
      <span data-filename></span>
    </div>
    <p class="spatial-replay-status" role="status"></p>
    <section data-preview hidden>
      <canvas role="img" aria-label="已校验的空间回放画面"></canvas>
      <div class="spatial-replay-timeline">
        <button type="button" data-previous aria-label="上一刻">←</button>
        <input type="range" step="1" aria-label="回放刻">
        <button type="button" data-next aria-label="下一刻">→</button>
        <output></output>
      </div>
      <dl class="spatial-replay-roots">
        <dt>档案</dt><dd data-bundle></dd>
        <dt>状态</dt><dd data-state></dd>
        <dt>画面</dt><dd data-frame></dd>
        <dt>因果</dt><dd data-causal></dd>
      </dl>
    </section>`;
  document.body.append(dialog);

  const find = selector => dialog.querySelector(selector);
  const fileInput = find('input[type=file]');
  const status = find('[role=status]');
  const closeButton = find('[data-close]');
  const preview = find('[data-preview]');
  const slider = find('input[type=range]');
  const previousButton = find('[data-previous]');
  const nextButton = find('[data-next]');
  const tickOutput = find('output');
  const canvas = find('canvas');
  const context = canvas.getContext('2d', {alpha:false});

  let mounted = null;
  let opening = false;
  let seeking = false;
  let pendingTick = null;
  let closing = Promise.resolve();

  function showStatus(message, failed = false) {
    status.textContent = message;
    status.classList.toggle('error', failed);
  }

  async function request(sessionId, command, fields) {
    const response = await fetch('/api/unified/session/command', {
      method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({session_id:sessionId, command, ...fields}),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.code ?? `HTTP ${response.status}`);
    return result;
  }

  function updateTimeline(tick) {
    slider.value = tick;
    previousButton.disabled = opening || tick <= mounted.first_tick;
    nextButton.disabled = opening || tick >= mounted.last_tick;
  }

  function showSample(sample, viewport) {
    const render = window.VSRSpatial3D.renderSpatialReferencePixels(sample.scene, viewport);
    if (render.framePlan.frameRoot !== sample.frame_root) throw new Error('SPATIAL_REPLAY_FRAME_MISMATCH');
    canvas.width = render.width;
    canvas.height = render.height;
    const rgba = new Uint8ClampedArray(render.pixels.buffer, render.pixels.byteOffset, render.pixels.byteLength);
    context.putImageData(new ImageData(rgba, render.width, render.height), 0, 0);
    canvas.dataset.tick = sample.tick;
    canvas.dataset.pixelRoot = render.pixelRoot;
    find('[data-bundle]').textContent = sample.bundle_root;
    find('[data-state]').textContent = sample.state_root;
    find('[data-frame]').textContent = sample.frame_root;
    find('[data-causal]').textContent = sample.causal_delta_root ?? '—';
    tickOutput.textContent = `${sample.tick} / ${mounted.last_tick}`;
    preview.hidden = false;
    updateTimeline(sample.tick);
    showStatus('已校验');
  }

  async function seek(tick) {
    if (!mounted || opening || tick < mounted.first_tick || tick > mounted.last_tick) return;
    pendingTick = tick;
    updateTimeline(tick);
    if (seeking) return;

    seeking = true;
    while (mounted && pendingTick !== null) {
      const active = mounted;
      const wanted = pendingTick;
      pendingTick = null;
      showStatus(`正在读取第 ${wanted} 刻…`);
      try {
        const result = await request(active.sessionId, 'spatial-replay-seek', {
          bundle_root:active.bundle_root, tick:wanted,
        });
        if (mounted === active && !opening && pendingTick === null) {
          if (result.bundle_root !== active.bundle_root || result.tick !== wanted) {
            throw new Error('SPATIAL_REPLAY_SAMPLE_MISMATCH');
          }
          showSample(result, active.viewport);
        }
      } catch (error) {
        if (mounted === active && !opening && pendingTick === null) {
          if (!preview.hidden) updateTimeline(Number(canvas.dataset.tick));
          showStatus(`回放读取失败 · ${error.message}`, true);
        }
      }
    }
    seeking = false;
  }

  async function openArchive(file) {
    const sessionId = app.getInspection()?.session_id;
    if (!file || !sessionId || opening) return;
    opening = true;
    closeButton.disabled = true;
    fileInput.disabled = true;
    slider.disabled = true;
    pendingTick = null;
    if (mounted) updateTimeline(Number(slider.value));
    showStatus('正在校验档案…');
    let firstTick = null;
    try {
      await closing;
      const bundle = JSON.parse(await file.text());
      const receipt = await request(sessionId, 'spatial-replay-open', {bundle});
      mounted = {...receipt, sessionId, viewport:bundle.projection_options ?? {}};
      find('[data-filename]').textContent = file.name;
      find('[data-filename]').title = file.name;
      slider.min = receipt.first_tick;
      slider.max = receipt.last_tick;
      preview.hidden = true;
      firstTick = receipt.first_tick;
    } catch (error) {
      showStatus(`档案打开失败 · ${error.message}`, true);
    } finally {
      opening = false;
      closeButton.disabled = false;
      fileInput.value = '';
      fileInput.disabled = false;
      slider.disabled = false;
      if (mounted) updateTimeline(firstTick ?? (preview.hidden ? mounted.first_tick : Number(canvas.dataset.tick)));
    }
    if (firstTick !== null) await seek(firstTick);
  }

  dialog.addEventListener('cancel', event => {
    if (opening) event.preventDefault();
  });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('close', () => {
    const active = mounted;
    mounted = null;
    pendingTick = null;
    preview.hidden = true;
    find('[data-filename]').textContent = '';
    find('[data-filename]').title = '';
    if (active) closing = request(active.sessionId, 'spatial-replay-close', {bundle_root:active.bundle_root}).catch(() => {});
  });
  closeButton.onclick = () => dialog.close();
  fileInput.onchange = () => void openArchive(fileInput.files[0]);
  slider.oninput = () => void seek(Number(slider.value));
  previousButton.onclick = () => void seek(Number(slider.value) - 1);
  nextButton.onclick = () => void seek(Number(slider.value) + 1);
  trigger.onclick = () => {
    showStatus('');
    dialog.showModal();
  };
  window.addEventListener('reality-studio-render', () => {
    trigger.hidden = !app.isServer() || !app.getInspection()?.session_id;
  });
})();
