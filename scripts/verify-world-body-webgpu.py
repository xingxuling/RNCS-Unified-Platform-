import hashlib
import json
from pathlib import Path
import subprocess

from webgpu_evidence import capture_offscreen_frames


ROOT = Path(__file__).resolve().parents[1]
DIFFERENTIAL = ROOT / 'packages/world/world-body-formal-theory/scripts/production-differential.mjs'
BROWSER_BUNDLE = ROOT / 'packages/world/visual-state-runtime/apps/spatial-v04/vsr-spatial-browser.js'
OUTPUT = ROOT / 'artifacts/world-body-webgpu.json'


def run():
    fixture = json.loads(subprocess.check_output(
        ['node', str(DIFFERENTIAL), '--webgpu-fixture'], cwd=ROOT, text=True,
    ))
    capture = capture_offscreen_frames(BROWSER_BUNDLE, [
        ('normal', fixture['scene'], fixture['options']),
        ('replay', fixture['scene'], fixture['options']),
        ('hidden', fixture['hiddenScene'], fixture['options']),
    ])
    frames = {
        name: {key: value for key, value in frame.items() if key not in {'capability', 'sourceRealityRoot', 'receipt', 'png'}}
        for name, frame in capture['frames'].items()
    }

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
        'browserVersion': capture['browserVersion'],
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
