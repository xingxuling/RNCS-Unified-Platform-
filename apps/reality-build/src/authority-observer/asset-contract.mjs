export const OBSERVER_ASSET_PLAN_FILE = 'asset-placement.json';
export const OBSERVER_ASSET_FORMAT = 'reality-build.authority-observer-assets.v0.1';
export const observerGlbFile = digest => `assets/${digest}.glb`;
export const isSha256 = digest => typeof digest === 'string' && /^[a-f0-9]{64}$/.test(digest);
