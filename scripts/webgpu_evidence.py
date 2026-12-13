import os
import shutil

from playwright.sync_api import sync_playwright


FIXTURE_URL = 'http://localhost/vsr-webgpu-fixture'

BROWSER_TEST = '''async ({scene, options, includePng}) => {
  const vsr = globalThis.VSRSpatial3D;
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) throw new Error('No WebGPU adapter');
  const device = await adapter.requestDevice();
  const plan = vsr.compileSpatialFrame(scene, options);
  const {width, height} = plan.viewport;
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
    let png;
    if (includePng) {
      const image = document.createElement('canvas');
      image.width = width;
      image.height = height;
      const rgba = new Uint8ClampedArray(pixels.buffer);
      image.getContext('2d').putImageData(new ImageData(rgba, width, height), 0, 0);
      png = image.toDataURL('image/png').split(',')[1];
    }
    const info = adapter.info;
    return {
      capability: vsr.evaluateSpatialWebGPUCapabilities(adapter, {}, isSecureContext),
      sourceRealityRoot: plan.sourceRealityRoot,
      receipt,
      png,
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


def capture_offscreen_frames(bundle, fixtures, *, include_png=False):
    executable = os.environ.get('RNCS_CHROMIUM_EXECUTABLE') or shutil.which('chromium')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=executable, args=['--enable-unsafe-webgpu'])
        try:
            frames = {}
            for name, scene, options in fixtures:
                page = browser.new_page()
                page_errors = []
                page.on('pageerror', lambda error: page_errors.append(str(error)))
                page.route(FIXTURE_URL, lambda route: route.fulfill(body='<!doctype html><body></body>', content_type='text/html'))
                page.goto(FIXTURE_URL)
                page.add_script_tag(path=bundle)
                try:
                    frames[name] = page.evaluate(BROWSER_TEST, {'scene': scene, 'options': options, 'includePng': include_png})
                    if page_errors:
                        raise RuntimeError('\n'.join(page_errors))
                except Exception as error:
                    raise RuntimeError(f'VSR offscreen WebGPU fixture {name} failed: {error}') from error
                finally:
                    page.close()
            return {'browserVersion': browser.version, 'frames': frames}
        finally:
            browser.close()
