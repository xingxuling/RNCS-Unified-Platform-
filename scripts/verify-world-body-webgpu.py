import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
DIFFERENTIAL = ROOT / 'packages/world/world-body-formal-theory/scripts/production-differential.mjs'
BROWSER_BUNDLE = ROOT / 'packages/world/visual-state-runtime/apps/spatial-v04/vsr-spatial-browser.js'
OUTPUT = ROOT / 'artifacts/world-body-webgpu.json'
FIXTURE_URL = 'http://localhost/world-body-webgpu-fixture'

BROWSER_TEST = '''async ({scene, options}) => {
  const vsr = globalThis.VSRSpatial3D;
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) throw new Error('No WebGPU adapter');
  const device = await adapter.requestDevice();
  const {width, height} = options;
  const size = [width, height, 1];
  const format = 'rgba8unorm';
  const target = device.createTexture({size, format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC});
  const bytesPerRow = Math.ceil(width * 4 / 256) * 256;
  const readback = device.createBuffer({size: bytesPerRow * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
  const canvas = document.createElement('canvas');
  const executor = vsr.VSRSpatialWebGPUExecutor.fromDevice(canvas, adapter, device, {getCurrentTexture: () => target}, format);
  const errors = [];
  device.addEventListener('uncapturederror', event => errors.push(event.error.message));
  device.pushErrorScope('validation');
  try {
    const receipt = await executor.render(scene, options);
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({texture: target}, {buffer: readback, bytesPerRow}, size);
    device.queue.submit([encoder.finish()]);
    await readback.mapAsync(GPUMapMode.READ);
    const error = await device.popErrorScope();
    if (error) errors.push(error.message);
    if (errors.length) throw new Error(errors.join('\\n'));

    const mapped = new Uint8Array(readback.getMappedRange());
    const pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      pixels.set(mapped.subarray(y * bytesPerRow, y * bytesPerRow + width * 4), y * width * 4);
    }
    readback.unmap();
    const palette = new Set();
    for (let offset = 0; offset < pixels.length; offset += 4) {
      palette.add(pixels[offset] * 65536 + pixels[offset + 1] * 256 + pixels[offset + 2]);
    }
    const pixelDigest = await crypto.subtle.digest('SHA-256', pixels);
    const pixelRoot = Array.from(new Uint8Array(pixelDigest), byte => byte.toString(16).padStart(2, '0')).join('');
    const info = adapter.info;
    return {
      adapter: {vendor: info.vendor, architecture: info.architecture, fallback: info.isFallbackAdapter ?? null},
      frameRoot: receipt.frameRoot,
      receiptRoot: receipt.receiptRoot,
      verified: vsr.verifySpatialWebGPUReceipt(receipt),
      submitted: receipt.submitted,
      deviceLost: receipt.deviceLost,
      draws: receipt.drawCalls,
      width: canvas.width,
      height: canvas.height,
      distinctColors: palette.size,
      pixelRoot
    };
  } finally {
    executor.destroy();
    readback.destroy();
    target.destroy();
    device.destroy();
  }
}'''


def run():
    fixture = json.loads(subprocess.check_output(
        ['node', str(DIFFERENTIAL), '--webgpu-fixture'], cwd=ROOT, text=True,
    ))
    executable = os.environ.get('RNCS_CHROMIUM_EXECUTABLE') or shutil.which('chromium')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=executable, args=['--enable-unsafe-webgpu'])
        try:
            frames = {}
            for name, scene in [('normal', fixture['scene']), ('replay', fixture['scene']), ('hidden', fixture['hiddenScene'])]:
                page = browser.new_page()
                page_errors = []
                page.on('pageerror', lambda error: page_errors.append(str(error)))
                page.route(FIXTURE_URL, lambda route: route.fulfill(body='<!doctype html><body></body>', content_type='text/html'))
                page.goto(FIXTURE_URL)
                page.add_script_tag(path=BROWSER_BUNDLE)
                try:
                    frames[name] = page.evaluate(BROWSER_TEST, {'scene': scene, 'options': fixture['options']})
                    assert not page_errors, page_errors
                except Exception as error:
                    raise RuntimeError(f'World Body WebGPU {name} frame failed: {error}') from error
                finally:
                    page.close()
            browser_version = browser.version
        finally:
            browser.close()

    for name, frame in frames.items():
        expected = fixture['frames']['hidden' if name == 'hidden' else 'normal']
        assert frame['verified'] and frame['submitted'] and not frame['deviceLost'], frame
        assert frame['frameRoot'] == expected['frameRoot'] and frame['draws'] == expected['draws'], (expected, frame)
        assert frame['width'] == fixture['options']['width'] and frame['height'] == fixture['options']['height'], frame
        assert frame['distinctColors'] > 1, frame

    assert frames['normal']['draws'] > frames['hidden']['draws'], frames
    assert frames['normal']['pixelRoot'] == frames['replay']['pixelRoot'], frames
    assert frames['normal']['pixelRoot'] != frames['hidden']['pixelRoot'], frames

    evidence = {
        'format': 'taowind.world-body-webgpu-browser-evidence.v0.1',
        'status': 'PASS',
        'output': 'offscreen-texture',
        'browserVersion': browser_version,
        'worldBodyRoot': fixture['worldBodyRoot'],
        'sourceRealityRoot': fixture['sourceRealityRoot'],
        'authorityStateRoot': fixture['authorityStateRoot'],
        'hiddenNodeIds': fixture['hiddenNodeIds'],
        'frames': frames,
    }
    canonical = json.dumps(evidence, sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    evidence['evidenceRoot'] = hashlib.sha256(canonical.encode('utf-8')).hexdigest()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    encoded = json.dumps(evidence, indent=2, ensure_ascii=False) + '\n'
    OUTPUT.write_text(encoded, encoding='utf-8')
    print(encoded, end='')


if __name__ == '__main__':
    run()
