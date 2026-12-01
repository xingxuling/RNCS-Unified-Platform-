import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';
import {BuildError, sha256} from './canonical.mjs';

export const AUTHORITY_OBSERVER_ENDPOINT = '/network/authority/observer/';
export const AUTHORITY_OBSERVER_EVENTS_ENDPOINT = `${AUTHORITY_OBSERVER_ENDPOINT}events`;
export const AUTHORITY_SESSION_PREFIX = 'build-network-authority:';
export const AUTHORITY_OBSERVER_ASSETS = Object.freeze({
  'authority-observer/index.html': 'text/html; charset=utf-8',
  'authority-observer/observer.css': 'text/css; charset=utf-8',
  'authority-observer/observer.mjs': 'text/javascript; charset=utf-8',
});

const sourceDirectory = new URL('./authority-observer/', import.meta.url);
const workspaceRoot = fileURLToPath(new URL('../../../', import.meta.url));

export function buildAuthorityObserverSources() {
  let bundle;
  try {
    bundle = buildSync({
      absWorkingDir: workspaceRoot,
      entryPoints: [fileURLToPath(new URL('observer.mjs', sourceDirectory))],
      bundle: true,
      platform: 'browser',
      format: 'esm',
      target: 'es2022',
      minify: true,
      legalComments: 'eof',
      write: false,
      logLevel: 'silent',
    });
  } catch (error) {
    throw new BuildError('AUTHORITY_OBSERVER_BUNDLE_FAILED', error.message);
  }
  return {
    'authority-observer/index.html': fs.readFileSync(new URL('index.html', sourceDirectory), 'utf8'),
    'authority-observer/observer.css': fs.readFileSync(new URL('observer.css', sourceDirectory), 'utf8'),
    'authority-observer/observer.mjs': bundle.outputFiles[0].text,
  };
}

export function materializeAuthorityObserver(sources, {buildId, compilation, projection}) {
  const attributes = {
    SESSION: AUTHORITY_SESSION_PREFIX + buildId,
    WORLD: compilation.world_id,
    COMPILATION: compilation.compilation_root,
    ASSETS: projection?.manifest.sha256 ?? '',
  };
  const escapeAttribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  const files = {...sources};
  files['authority-observer/index.html'] = files['authority-observer/index.html'].replace(
    /__RNCS_AUTHORITY_(SESSION|WORLD|COMPILATION|ASSETS)__/g, (_, key) => escapeAttribute(attributes[key]),
  );
  return {
    files,
    manifest: {
      endpoint: AUTHORITY_OBSERVER_ENDPOINT,
      files: Object.entries(files).map(([entry, source]) => ({entry, sha256: sha256(source)})),
      ...(projection ? {asset_projection: projection.manifest} : {}),
    },
  };
}

export function authorityObserverRoutes(projection) {
  const files = Object.entries(AUTHORITY_OBSERVER_ASSETS);
  if (projection) {
    files.push([projection.entry, 'application/json; charset=utf-8']);
    for (const {entry} of projection.files) files.push([entry, 'model/gltf-binary']);
  }
  const assets = Object.fromEntries(files.map(([file, type]) => {
    const name = file.slice('authority-observer/'.length);
    const url = AUTHORITY_OBSERVER_ENDPOINT + (name === 'index.html' ? '' : name);
    return [url, {file, type}];
  }));
  return `const authorityObserverAssets=${JSON.stringify(assets)};
function serveAuthorityObserver(req,res,url){
  if(req.method!=='GET')return false;
  if(url.pathname===${JSON.stringify(AUTHORITY_OBSERVER_ENDPOINT.slice(0,-1))}){
    res.writeHead(308,{location:${JSON.stringify(AUTHORITY_OBSERVER_ENDPOINT)}});res.end();return true;
  }
  if(!Object.hasOwn(authorityObserverAssets,url.pathname))return false;
  const {file,type}=authorityObserverAssets[url.pathname];
  const bytes=fs.readFileSync(path.join(root,file));
  res.writeHead(200,{
    'content-type':type,
    'cache-control':'no-store',
    'x-content-type-options':'nosniff',
    'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; worker-src 'self'; img-src blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  });
  res.end(bytes);return true;
}
`;
}
