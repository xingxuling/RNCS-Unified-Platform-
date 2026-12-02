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
      <details class="spatial-replay-fork">
        <summary data-fork-heading>派生分支</summary>
        <form>
          <label>继续模拟的刻数 <input name="ticks" type="number" min="1" step="1" value="30" required></label>
          <label>分支命令 JSON（可选） <input name="commands" type="file" accept=".json,application/json" aria-describedby="spatialReplayCommandHelp"></label>
          <small id="spatialReplayCommandHelp">可上传命令数组或与当前刻绑定的 RCL 编译结果。命令 tick 使用绝对刻。</small>
          <button type="submit" data-fork>下载分支回放</button>
        </form>
        <p class="spatial-replay-status" role="status" data-fork-status></p>
      </details>
    </section>`;
  document.body.append(dialog);

  const find = selector => dialog.querySelector(selector);
  const fileInput = find('input[type=file]');
  const status = find('[role=status]');
  const forkPanel = find('.spatial-replay-fork');
  const forkForm = forkPanel.querySelector('form');
  const forkButton = find('[data-fork]');
  const forkStatus = find('[data-fork-status]');
  const closeButton = find('[data-close]');
  const preview = find('[data-preview]');
  const slider = find('input[type=range]');
  const previousButton = find('[data-previous]');
  const nextButton = find('[data-next]');
  const tickOutput = find('output');
  const canvas = find('canvas');
  const context = canvas.getContext('2d', {alpha:false});
  const controls = document.querySelector('#spatialReplayControls');
  const recordButton = document.querySelector('#spatialReplayRecordBtn');
  const cancelRecordingButton = document.querySelector('#spatialReplayCancelBtn');
  const recordingStatus = document.querySelector('#spatialReplayRecordingStatus');

  let mounted = null;
  let opening = false;
  let forking = false;
  let seeking = false;
  let pendingTick = null;
  let closing = Promise.resolve();
  let renderer = null;
  let useWorker = typeof Worker === 'function';
  let recordingSession = null;
  let recording = null;
  let closedRecording = null;
  let recordingBusy = false;

  function showStatus(message, failed = false) {
    status.textContent = message;
    status.classList.toggle('error', failed);
  }

  function showForkStatus(message = '', failed = false) {
    forkStatus.textContent = message;
    forkStatus.classList.toggle('error', failed);
  }

  function resetForkForm() {
    forkPanel.open = false;
    forkForm.reset();
    showForkStatus();
  }

  function updateForkControls() {
    forkButton.disabled = opening || forking || seeking || !mounted || preview.hidden;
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

  function updateRecordingControls() {
    const inspection = app.getInspection();
    const sessionId = app.isServer() ? inspection?.session_id ?? null : null;
    if (recordingSession !== sessionId) {
      recordingSession = sessionId;
      recording = null;
      closedRecording = null;
    }
    const observed = inspection?.spatial?.replay_recording;
    if (sessionId && !recordingBusy && observed && observed.recording_id !== closedRecording
      && (!recording || observed.recording_id !== recording.recording_id || observed.last_tick >= recording.last_tick)) {
      recording = observed;
    }
    const ticks = recording ? recording.last_tick - recording.first_tick : 0;
    trigger.hidden = !sessionId;
    recordButton.hidden = !sessionId;
    cancelRecordingButton.hidden = !recording;
    recordingStatus.hidden = !recording;
    recordButton.textContent = recording ? '保存回放' : '开始录制';
    recordButton.disabled = recordingBusy || Boolean(recording && ticks === 0);
    cancelRecordingButton.disabled = recordingBusy;
    const message = recording ? `${recording.interruption ? '录制已结束' : '正在录制'} · ${ticks} 刻` : '';
    if (recordingStatus.textContent !== message) recordingStatus.textContent = message;
  }

  async function changeRecording(cancel = false) {
    if (!recordingSession || recordingBusy || (cancel && !recording)) return;
    const sessionId = recordingSession;
    const current = recording;
    recordingBusy = true;
    updateRecordingControls();
    try {
      if (!current) {
        const started = await request(sessionId, 'spatial-replay-record-start', {});
        if (recordingSession === sessionId) recording = started;
        return;
      }
      const result = await request(sessionId, cancel ? 'spatial-replay-record-cancel' : 'spatial-replay-record-finish', {
        recording_id:current.recording_id,
      });
      if (recordingSession === sessionId) {
        closedRecording = current.recording_id;
        recording = null;
      }
      if (!cancel) {
        const first = result.initial_snapshot.tick;
        const last = result.final_snapshot.tick;
        app.download(`空间回放-${first}-${last}-${result.bundle_root.slice(0,12)}.json`, result);
      }
    } catch (error) {
      if (recordingSession === sessionId && error.message === 'SPATIAL_REPLAY_RECORDING_NOT_OPEN') {
        closedRecording = current?.recording_id ?? null;
        recording = null;
      }
      app.toast(`录制操作失败 · ${error.message}`);
    } finally {
      recordingBusy = false;
      updateRecordingControls();
    }
  }

  function updateTimeline(tick) {
    slider.value = tick;
    previousButton.disabled = opening || tick <= mounted.first_tick;
    nextButton.disabled = opening || tick >= mounted.last_tick;
  }

  async function renderReference(scene, viewport) {
    if (useWorker) {
      let frame;
      try {
        renderer ??= new Worker('spatial-replay-renderer.js');
        frame = await new Promise((resolve, reject) => {
          renderer.onmessage = event => resolve(event.data);
          renderer.onerror = reject;
          renderer.onmessageerror = reject;
          renderer.postMessage({scene, viewport});
        });
      } catch {
        renderer?.terminate();
        renderer = null;
        useWorker = false;
      }
      if (frame) {
        if (frame.error) throw new Error(frame.error);
        return {...frame, backend:'worker'};
      }
    }
    const {width, height, pixels, pixelRoot, framePlan} = window.VSRSpatial3D.renderSpatialReferencePixels(scene, viewport);
    return {width, height, pixels, pixelRoot, frameRoot:framePlan.frameRoot, backend:'main-thread'};
  }

  function showSample(sample, render) {
    if (render.frameRoot !== sample.frame_root) throw new Error('SPATIAL_REPLAY_FRAME_MISMATCH');
    canvas.width = render.width;
    canvas.height = render.height;
    const rgba = new Uint8ClampedArray(render.pixels.buffer, render.pixels.byteOffset, render.pixels.byteLength);
    context.putImageData(new ImageData(rgba, render.width, render.height), 0, 0);
    canvas.dataset.tick = sample.tick;
    canvas.dataset.pixelRoot = render.pixelRoot;
    canvas.dataset.renderBackend = render.backend;
    find('[data-bundle]').textContent = sample.bundle_root;
    find('[data-state]').textContent = sample.state_root;
    find('[data-frame]').textContent = sample.frame_root;
    find('[data-causal]').textContent = sample.causal_delta_root ?? '—';
    tickOutput.textContent = `${sample.tick} / ${mounted.last_tick}`;
    find('[data-fork-heading]').textContent = `从第 ${sample.tick} 刻派生分支`;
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
    updateForkControls();
    while (mounted && pendingTick !== null) {
      const active = mounted;
      const wanted = pendingTick;
      pendingTick = null;
      const stillCurrent = () => mounted === active && !opening && pendingTick === null;
      showStatus(`正在读取第 ${wanted} 刻…`);
      try {
        const result = await request(active.sessionId, 'spatial-replay-seek', {
          bundle_root:active.bundle_root, tick:wanted, preview:true,
        });
        if (stillCurrent()) {
          if (result.bundle_root !== active.bundle_root || result.tick !== wanted) {
            throw new Error('SPATIAL_REPLAY_SAMPLE_MISMATCH');
          }
          const render = await renderReference(result.scene, active.viewport);
          if (stillCurrent()) showSample(result, render);
        }
      } catch (error) {
        if (stillCurrent()) {
          if (!preview.hidden) updateTimeline(Number(canvas.dataset.tick));
          showStatus(`回放读取失败 · ${error.message}`, true);
        }
      }
    }
    seeking = false;
    updateForkControls();
  }

  async function forkArchive(event) {
    event.preventDefault();
    if (forkButton.disabled) return;
    const active = mounted;
    const tick = Number(canvas.dataset.tick);
    const ticks = forkForm.elements.ticks.valueAsNumber;
    const commandsFile = forkForm.elements.commands.files[0];
    if (!Number.isSafeInteger(ticks) || ticks < 1) return;
    forking = true;
    updateForkControls();
    showForkStatus(`正在从第 ${tick} 刻派生…`);
    try {
      const options = {ticks, checkpointEvery:Math.min(30,ticks)};
      if (commandsFile) {
        let candidate;
        try { candidate = JSON.parse(await commandsFile.text()); }
        catch { throw new Error('命令文件不是有效的 JSON'); }
        if (Array.isArray(candidate)) options.commands = candidate;
        else if (candidate?.format === 'rncs.rcl-rsr-spatial-lowering.v0.1') options.rcl_spatial_lowering = candidate;
        else throw new Error('分支文件须为命令数组或 RCL 编译结果');
      }
      if (mounted !== active || opening) return;
      const branch = await request(active.sessionId, 'spatial-replay-fork', {
        bundle_root:active.bundle_root, tick, options,
      });
      if (mounted !== active || opening) return;
      const lastTick = branch.final_snapshot.tick;
      if (branch.parent_bundle_root !== active.bundle_root || branch.initial_snapshot.tick !== tick || lastTick !== tick + ticks) {
        throw new Error('SPATIAL_REPLAY_FORK_MISMATCH');
      }
      app.download(`空间分支-${tick}-${lastTick}-${branch.bundle_root.slice(0,12)}.json`, branch);
      showForkStatus(`已下载第 ${tick} 至 ${lastTick} 刻的分支`);
    } catch (error) {
      if (mounted === active && !opening) showForkStatus(`派生失败 · ${error.message}`, true);
    } finally {
      forking = false;
      updateForkControls();
    }
  }

  async function openArchive(file) {
    const sessionId = app.getInspection()?.session_id;
    if (!file || !sessionId || opening) return;
    opening = true;
    updateForkControls();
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
      resetForkForm();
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
      updateForkControls();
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
    resetForkForm();
    updateForkControls();
    find('[data-filename]').textContent = '';
    find('[data-filename]').title = '';
    if (active) closing = request(active.sessionId, 'spatial-replay-close', {bundle_root:active.bundle_root}).catch(() => {});
  });
  closeButton.onclick = () => dialog.close();
  fileInput.onchange = () => void openArchive(fileInput.files[0]);
  forkForm.onsubmit = event => void forkArchive(event);
  slider.oninput = () => void seek(Number(slider.value));
  previousButton.onclick = () => void seek(Number(slider.value) - 1);
  nextButton.onclick = () => void seek(Number(slider.value) + 1);
  trigger.onclick = () => {
    showStatus('');
    dialog.showModal();
  };
  controls.addEventListener('keydown', event => event.stopPropagation());
  recordButton.onclick = () => void changeRecording();
  cancelRecordingButton.onclick = () => void changeRecording(true);
  window.addEventListener('reality-studio-render', updateRecordingControls);
})();
