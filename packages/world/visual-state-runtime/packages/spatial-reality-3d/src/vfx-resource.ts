import { sha256Bytes } from '../../spec/src/index.js';

interface VfxComponentAsset {
  id: string;
  format?: string;
  sha256?: string;
  metadata?: Record<string, unknown>;
  role?: string;
}

export interface VfxComponentContext {
  entry: Record<string, unknown>;
  assets: VfxComponentAsset[];
  payloads: Map<string, Uint8Array>;
}

export const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

export function validateVfxComponentBindings({entry, assets, payloads}: VfxComponentContext, kind: string): string {
  const componentId = entry.component_id ?? entry.componentId;
  if (!isText(componentId) || (entry.representation_kind ?? entry.representationKind) !== kind || !Array.isArray(assets) || assets.some(asset => !isText(asset?.id)) || new Set(assets.map(asset => asset.id)).size !== assets.length || !(payloads instanceof Map)) throw new Error(`VSR ${kind} component bindings are invalid.`);
  return componentId;
}

export function readVfxComponentResource({assets, payloads}: VfxComponentContext, componentId: string, role: string, formats: string[], limit: number) {
  const matches = assets.filter(asset => (asset.metadata?.role ?? asset.role) === role);
  const asset = matches[0];
  if (matches.length !== 1 || !asset || !asset.format || !formats.includes(asset.format)) throw new Error(`VSR requires exactly one ${role} resource in ${formats.join(' or ')}.`);
  if (asset.metadata?.component_id !== undefined && asset.metadata.component_id !== componentId) throw new Error(`VSR ${role} belongs to a different component.`);
  const bytes = payloads.get(asset.id);
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0 || bytes.byteLength > limit) throw new Error(`VSR ${role} payload length is invalid.`);
  const contentRoot = sha256Bytes(bytes);
  if (asset.sha256 !== undefined && asset.sha256 !== contentRoot) throw new Error(`VSR ${role} content root does not match the resource.`);
  return {asset, bytes, contentRoot};
}
