import {
  evaluateComplexityState,
  verifyGenerativeMorphogenesisCandidate
} from '@taowind/generative-morphogenesis-fabric';
import {RealityRepresentationFabric} from '@taowind/reality-representation-fabric';
import {
  createDvg2DProvider,
  createDvg2DRepresentationRef,
  createPpd2DProvider,
  createPpd2DRepresentationRef,
  createUrrf2DScene,
  materializeUrrf2DScene
} from '@taowind/reality-representation-fabric/2d';

const formats = new Map([
  ['dvg', {createProvider: createDvg2DProvider, createRef: createDvg2DRepresentationRef}],
  ['ppd', {createProvider: createPpd2DProvider, createRef: createPpd2DRepresentationRef}]
]);

function boundedCount(key, complexity, budget) {
  const count = Math.floor(complexity[key] ?? 0);
  const capacity = budget[key] ?? count;
  if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(capacity) || capacity < 0) {
    throw new Error(`GMF_URRF_2D_BUDGET_INVALID:${key}`);
  }
  return Math.min(count, capacity);
}

export async function materializeMorphogenesis2D(candidate, {
  stateRoot,
  branch = 'main',
  bounds = [0, 0, 1, 1],
  viewport = bounds,
  zoom = 1,
  signals = {},
  currentStateId = null,
  resourceBudget = {},
  adapters = {}
} = {}) {
  const verification = verifyGenerativeMorphogenesisCandidate(candidate);
  if (!verification.valid) throw new Error(`GMF_URRF_2D_CANDIDATE_INVALID:${verification.errors.join(',')}`);

  const snapshot = structuredClone(candidate);
  const {projection, candidate_root} = snapshot;
  if (projection.target !== 'urrf-2d') throw new Error('GMF_URRF_2D_TARGET_REQUIRED');
  if (!Array.isArray(projection.representations) || projection.representations.length === 0) {
    throw new Error('GMF_URRF_2D_REPRESENTATIONS_REQUIRED');
  }

  const complexity = evaluateComplexityState(snapshot.complexity, signals, currentStateId);
  const budget = {
    vector_nodes: boundedCount('vector_nodes', complexity.target_complexity, resourceBudget),
    points: boundedCount('points', complexity.target_complexity, resourceBudget)
  };
  const kinds = new Set();
  const bindings = projection.representations.map(representation => {
    const {kind, representation_id, provider_hint} = representation;
    const format = formats.get(kind);
    if (!format || kinds.has(kind) || representation.candidate_only !== true) {
      throw new Error(`GMF_URRF_2D_REPRESENTATION_INVALID:${kind}`);
    }
    kinds.add(kind);
    const adapter = adapters[kind];
    if (adapter !== undefined && typeof adapter !== 'function') {
      throw new Error(`GMF_URRF_2D_ADAPTER_INVALID:${kind}`);
    }
    const provider = format.createProvider({
      materialize: adapter && (input => adapter({
        ...input,
        candidate: structuredClone(snapshot),
        complexity: structuredClone(complexity),
        provider_hint
      }))
    });
    const reference = format.createRef({
      representation_id,
      content_root: candidate_root,
      provenance: {candidate_root, projection_root: projection.plan_root, provider_hint}
    }, provider);
    return {provider, reference};
  });

  const fabric = new RealityRepresentationFabric({providers: bindings.map(({provider}) => provider)});
  const object = fabric.registerRealityObject({
    object_id: projection.object_id,
    branch,
    state_root: stateRoot,
    representations: bindings.map(({reference}) => reference)
  });
  const scene = createUrrf2DScene({
    scene_id: `gmf:${candidate_root}`,
    branch,
    canvas: bounds,
    objects: [{
      object_id: object.object_id,
      bounds,
      layers: bindings.map(({reference}) => ({
        layer_id: reference.representation_id,
        representation_id: reference.representation_id,
        kind: reference.representation_kind
      }))
    }]
  });
  const receipt = await materializeUrrf2DScene(fabric, scene, {viewport, zoom, resource_budget: budget});
  return {candidate_root, object, scene, complexity, receipt};
}
