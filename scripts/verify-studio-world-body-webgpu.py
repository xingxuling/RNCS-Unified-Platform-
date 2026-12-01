from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import subprocess

from webgpu_evidence import capture_offscreen_frames


ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'scripts/studio-world-body-webgpu-fixture.mjs'
BUNDLE = ROOT / 'packages/world/visual-state-runtime/apps/spatial-v04/vsr-spatial-browser.js'
OUTPUT = ROOT / 'artifacts/studio-world-body-webgpu'


def run():
    fixture = json.loads(subprocess.check_output(['node', str(FIXTURE)], cwd=ROOT, text=True))
    capture = capture_offscreen_frames(BUNDLE, [
        (entry['name'], entry['scene'], fixture['options']) for entry in fixture['frames']
    ], include_png=True)
    outputs = {}
    for entry in fixture['frames']:
        name = entry['name']
        frame = capture['frames'][name]
        assert frame['submitted'] and frame['verified'] and not frame['deviceLost'], frame
        assert frame['frameRoot'] == entry['expected']['frameRoot'], name
        assert frame['draws'] == entry['expected']['draws'], name
        assert frame['sourceRealityRoot'] == entry['expected']['sourceRealityRoot'], name
        assert frame['width'] == fixture['options']['width'] and frame['height'] == fixture['options']['height'], name
        assert frame['distinctColors'] > 1, name
        outputs[name] = {key: frame[key] for key in ['adapter', 'frameRoot', 'sourceRealityRoot', 'draws', 'width', 'height', 'distinctColors', 'pixelRoot']}

    assert outputs['initial']['pixelRoot'] != outputs['moved']['pixelRoot'], outputs
    assert outputs['moved']['pixelRoot'] != outputs['moved-model-hidden']['pixelRoot'], outputs
    assert outputs['moved']['draws'] > outputs['moved-model-hidden']['draws'], outputs
    evidence = {
        'format': 'taowind.studio-world-body-webgpu-evidence.v0.1',
        'status': 'PASS', 'output': 'offscreen-texture', 'browserVersion': capture['browserVersion'],
        'studioProjectRoot': fixture['studioProjectRoot'], 'worldBodyRoot': fixture['worldBodyRoot'],
        'instances': fixture['instances'], 'frames': outputs,
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, frame in outputs.items():
        png = b64decode(capture['frames'][name]['png'])
        frame['png'] = f'{name}.png'
        frame['pngSha256'] = sha256(png).hexdigest()
        (OUTPUT / frame['png']).write_bytes(png)
    canonical = json.dumps(evidence, sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    evidence['evidenceRoot'] = sha256(canonical.encode()).hexdigest()
    (OUTPUT / 'receipt.json').write_text(json.dumps(evidence, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'status': evidence['status'], 'frames': len(outputs), 'evidenceRoot': evidence['evidenceRoot'], 'output': str(OUTPUT)}))


if __name__ == '__main__':
    run()
