import base64
import hashlib
import json
from pathlib import Path
import subprocess

from webgpu_evidence import capture_offscreen_frames


ROOT = Path(__file__).resolve().parents[1]
BUNDLE = ROOT / 'packages/world/visual-state-runtime/apps/spatial-v04/vsr-spatial-browser.js'
OUTPUT = ROOT / 'artifacts/vfx-webgpu'


def run():
    source = json.loads(subprocess.check_output(
        ['node', str(ROOT / 'scripts/vfx-webgpu-fixture.mjs')], cwd=ROOT, text=True,
    ))
    fixtures = source['fixtures']
    capture = capture_offscreen_frames(BUNDLE, [
        (name, fixture['scene'], fixture['options']) for name, fixture in fixtures.items()
    ], include_png=True)
    frames = capture['frames']
    for name, frame in frames.items():
        expected = fixtures[name]['expected']
        if not frame['verified'] or not frame['submitted'] or frame['deviceLost']:
            raise RuntimeError(f'{name}: WebGPU receipt did not verify a submitted frame')
        if (frame['frameRoot'], frame['draws'], frame['sourceRealityRoot']) != (expected['frameRoot'], expected['draws'], expected['realityRoot']):
            raise RuntimeError(f'{name}: browser frame plan differs from the Node frame plan')

    controls = [
        ('particle', 'particle-hidden'), ('curve', 'curve-hidden'), ('volume', 'volume-hidden'),
        ('flipbook-first', 'flipbook-expired'), ('flipbook-third', 'flipbook-expired'),
    ]
    for active, hidden in controls:
        visible, empty = frames[active], frames[hidden]
        if visible['distinctColors'] <= 1 or visible['draws'] <= empty['draws'] or visible['pixelRoot'] == empty['pixelRoot']:
            raise RuntimeError(f'{active}: rendered effect did not change the offscreen output')
    if frames['flipbook-first']['pixelRoot'] == frames['flipbook-third']['pixelRoot']:
        raise RuntimeError('Flipbook playback did not change the rendered frame')
    if frames['event-playing']['pixelRoot'] == frames['event-after-flipbook']['pixelRoot']:
        raise RuntimeError('World time did not change the composed VFX frame')

    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, frame in frames.items():
        png = base64.b64decode(frame.pop('png'), validate=True)
        path = OUTPUT / f'{name}.png'
        path.write_bytes(png)
        frame.update({
            'png': path.name,
            'pngSha256': hashlib.sha256(png).hexdigest(),
            'importOutputRoot': fixtures[name]['importOutputRoot'],
            'importReceiptRoot': fixtures[name]['importReceiptRoot'],
        })
    evidence = {
        'format': 'rncs.vfx-webgpu-evidence.v0.1',
        'status': 'PASS',
        'output': 'offscreen-texture',
        'browserVersion': capture['browserVersion'],
        'assetId': source['assetId'],
        'providerResultRoot': source['providerResultRoot'],
        'effectGraphRoot': source['effectGraphRoot'],
        'eventRoot': source['eventRoot'],
        'frames': frames,
    }
    canonical = json.dumps(evidence, sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    evidence['evidenceRoot'] = hashlib.sha256(canonical.encode('utf-8')).hexdigest()
    path = OUTPUT / 'receipt.json'
    path.write_text(json.dumps(evidence, indent=2) + '\n', encoding='utf-8')
    print(f'Verified {len(frames)} offscreen VFX frames in {path}')


if __name__ == '__main__':
    run()
