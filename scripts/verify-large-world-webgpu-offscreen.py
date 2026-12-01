import base64
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

from webgpu_evidence import capture_offscreen_frames


ROOT = Path(__file__).resolve().parents[1]
BUNDLE = ROOT / 'packages/world/visual-state-runtime/apps/spatial-v04/vsr-spatial-browser.js'
OUTPUT = ROOT / 'artifacts/large-world-webgpu'
FIXTURES = {
    'large-world-webgpu': (
        'URRF_LARGE_WORLD_WEBGPU', 'large-world-webgpu.integration.test.mjs', False,
    ),
    'large-world-pbr-material-diversity-webgpu': (
        'URRF_LARGE_WORLD_PBR_MATERIAL_DIVERSITY', 'large-world-pbr-material-diversity.integration.test.mjs', True,
    ),
    'large-world-working-set-budget-webgpu': (
        'URRF_LARGE_WORLD_WORKING_SET_BUDGET_WEBGPU', 'large-world-working-set-budget-webgpu.integration.test.mjs', True,
    ),
}


def fixture_data(document, name):
    _, marker, remainder = document.partition(f'const {name}=')
    if not marker:
        raise ValueError(f'WebGPU browser fixture is missing {name}')
    return json.JSONDecoder().raw_decode(remainder.lstrip())[0]


def build_fixtures(directory):
    environment = dict(os.environ)
    tests = []
    for case, file, _ in FIXTURES.values():
        environment[f'{case}_OUT'] = str(directory / case)
        tests.append(f'tests/{file}')
    subprocess.run(['node', '--test', *tests], cwd=ROOT, env=environment, check=True)


def save_receipt(directory, stem, frame, browser_version, include_png):
    report = json.loads((directory / f'{stem}-report.json').read_text(encoding='utf-8'))
    if frame['frameRoot'] != report['frame_root'] or not frame['verified'] or not frame['submitted'] or frame['deviceLost']:
        raise RuntimeError(f'{stem}: invalid WebGPU receipt or frame root mismatch')
    if frame['distinctColors'] <= 1:
        raise RuntimeError(f'{stem}: the offscreen texture has no visible color variation')
    if 'contact_source_reality_root' in report and frame['sourceRealityRoot'] != report['contact_source_reality_root']:
        raise RuntimeError(f'{stem}: source reality root mismatch')
    evidence = {
        'format': f'urrf.{stem}-browser-receipt.v0.1',
        'status': 'EXECUTED',
        'execution_environment': f'Chromium {browser_version} through Playwright',
        'output': 'offscreen-texture',
        'adapter': frame['adapter'],
        'capability': frame['capability'],
        'source_reality_root': frame['sourceRealityRoot'],
        'frame_root': frame['frameRoot'],
        'receipt_frame_root_matches_cpu': True,
        'pixel_root': frame['pixelRoot'],
        'receipt': frame['receipt'],
        'authority': {'candidate_only': True, 'authoritative': False, 'canonical_write_authorized': False},
    }
    if 'scene_root' in report:
        evidence['scene_root'] = report['scene_root']
    if include_png:
        name = f'{stem}-browser.png'
        png = base64.b64decode(frame['png'], validate=True)
        (directory / name).write_bytes(png)
        evidence.update(png=name, png_sha256=hashlib.sha256(png).hexdigest(), png_bytes=len(png))
    (directory / f'{stem}-browser-receipt.json').write_text(json.dumps(evidence, indent=2) + '\n', encoding='utf-8')


def run():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='large-world-webgpu-', dir=OUTPUT.parent) as generated:
        directory = Path(generated)
        build_fixtures(directory)
        fixtures = []
        for stem, (case, _, _) in FIXTURES.items():
            document = (directory / case / f'{stem}.html').read_text(encoding='utf-8')
            fixtures.append((stem, fixture_data(document, 'scene'), fixture_data(document, 'options')))
        capture = capture_offscreen_frames(BUNDLE, fixtures, include_png=True)
        for stem, (case, _, include_png) in FIXTURES.items():
            save_receipt(directory / case, stem, capture['frames'][stem], capture['browserVersion'], include_png)
        build_fixtures(directory)
        shutil.copytree(directory, OUTPUT, dirs_exist_ok=True)
    print(f'WebGPU receipts verified for {len(FIXTURES)} large-world fixtures in {OUTPUT}')


if __name__ == '__main__':
    run()
