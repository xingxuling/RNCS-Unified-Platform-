import {isBuiltin} from 'node:module';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import {BuildError, sha256} from './canonical.mjs';

export const HEADLESS_RUNTIME_FILE = 'rncs-runtime.mjs';
const workspaceRoot = fileURLToPath(new URL('../../../', import.meta.url));
const applicationRoot = fileURLToPath(new URL('../', import.meta.url));

export function buildHeadlessRuntime({networkEnabled = false} = {}) {
  const exports = [
    "export {UnifiedManufacturingSession} from '@taowind/reality-studio-native';",
    "export {replaySpatialReplayBundle, verifySpatialReplayBundle} from '@taowind/reality-engine-session/spatial-replay';",
  ];
  if (networkEnabled) exports.push(
    "export {RealityNetworkRuntime} from '@taowind/reality-network-runtime';",
    "export {NetworkSessionCheckpointStore} from '@taowind/reality-network-runtime/node';",
  );
  let result;
  try {
    result = buildSync({
      absWorkingDir: workspaceRoot,
      stdin: {contents: exports.join('\n'), sourcefile: HEADLESS_RUNTIME_FILE, resolveDir: applicationRoot},
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      write: false,
      metafile: true,
      legalComments: 'eof',
      logLevel: 'silent',
      banner: {js: "import {createRequire} from 'node:module'; const require=createRequire(import.meta.url);"},
    });
  } catch (error) {
    throw new BuildError('HEADLESS_RUNTIME_BUNDLE_FAILED', error.message);
  }
  const external = Object.values(result.metafile.outputs).flatMap(output => output.imports)
    .filter(entry => entry.external && !isBuiltin(entry.path));
  if (external.length) throw new BuildError('HEADLESS_RUNTIME_EXTERNAL_MODULE', external.map(entry => entry.path).join(', '));
  const source = result.outputFiles[0].text;
  return {source, sha256: sha256(source)};
}
