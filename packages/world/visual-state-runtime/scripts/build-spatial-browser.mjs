import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = path.resolve(packageRoot, '../../..');
const studioRoot = path.join(repositoryRoot, 'apps/reality-studio');
const inUnifiedWorkspace = packageRoot === path.join(repositoryRoot, 'packages/world/visual-state-runtime')
  && existsSync(path.join(studioRoot, 'package.json'));
// Candidate builds locate workspace dependencies through NODE_PATH.
const { build } = createRequire(import.meta.url)('esbuild');
const entryPoint = path.join(packageRoot, 'packages/spatial-reality-3d/src/index.ts');
const gltfEntryPoint = path.join(packageRoot, 'packages/gltf-asset/src/index.ts');
const bundles = [
  { entryPoint, globalName: 'VSRSpatial3D', fileName: 'vsr-spatial-browser.js' },
  { entryPoint: gltfEntryPoint, globalName: 'VSRGltfAsset', fileName: 'vsr-gltf-browser.js' },
];
const outputDirectories = [path.join(packageRoot, 'apps/spatial-v04')];
if (inUnifiedWorkspace) outputDirectories.push(path.join(studioRoot, 'web'));

for (const bundle of bundles) {
  for (const directory of outputDirectories) {
    mkdirSync(directory, { recursive: true });
    await build({
      entryPoints: [bundle.entryPoint],
      bundle: true,
      platform: 'browser',
      format: 'iife',
      globalName: bundle.globalName,
      outfile: path.join(directory, bundle.fileName),
      sourcemap: false,
      legalComments: 'none',
      treeShaking: true,
    });
  }
}

console.log(`VSR spatial and glTF browser bundles written: ${bundles.length * outputDirectories.length}`);
