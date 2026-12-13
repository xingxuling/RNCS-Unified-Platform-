import {createHash} from 'node:crypto';

export const GMF_VERSION = '0.1.0-alpha.1';
export const GMF_GRAPH_FORMAT = 'rncs.generative-morphogenesis.semantic-graph.v0.1';
export const GMF_5D_FORMAT = 'rncs.generative-morphogenesis.five-dimensional-attribute-model.v0.1';
export const GMF_COMPLEXITY_FORMAT = 'rncs.generative-morphogenesis.complexity-state-machine.v0.1';
export const GMF_DIFFUSION_FORMAT = 'rncs.generative-morphogenesis.distributed-diffusion-plan.v0.1';
export const GMF_CANDIDATE_FORMAT = 'rncs.generative-morphogenesis.candidate.v0.1';
export const GMF_BRIDGE_FORMAT = 'rncs.generative-morphogenesis.downstream-projection-plan.v0.1';

const clone = value => structuredClone(value);
const rec = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const arr = value => Array.isArray(value) ? value : [];
const uniq = values => [...new Set(values.map(String).filter(Boolean))];
const fail = (condition, code) => { if (!condition) throw new Error(code); };
const canonical = value => JSON.stringify(sortDeep(value));
const digest = value => createHash('sha256').update(canonical(value)).digest('hex');

function sortDeep(value) {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortDeep(value[key])]));
}

function authorityEnvelope(extra = {}) {
  return {candidate_only:true, authoritative:false, canonical_state_mutated:false, rncs_authority_required_for_commit:true, ...clone(extra)};
}

function hasCandidateAuthority(value) {
  const authority = rec(value);
  return authority.candidate_only === true && authority.authoritative === false
    && authority.canonical_state_mutated === false && authority.rncs_authority_required_for_commit === true;
}

function hasSealedRoot(value, field) {
  const {[field]: root, ...payload} = rec(value);
  if (typeof root !== 'string' || !/^[0-9a-f]{64}$/.test(root)) return false;
  try {
    return digest(payload) === root;
  } catch {
    return false;
  }
}

function normalizeId(value, fallback) {
  const id = String(value ?? fallback ?? '').trim();
  fail(id.length > 0, 'GMF_ID_REQUIRED');
  fail(/^[A-Za-z0-9_.:-]+$/.test(id), 'GMF_ID_INVALID');
  return id;
}

function slug(text) {
  const ascii = String(text).normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return ascii || `u-${digest(String(text)).slice(0, 12)}`;
}

function normalizeEntity(value, index) {
  const item = typeof value === 'string' ? {label:value} : rec(value);
  const label = String(item.label ?? item.name ?? item.id ?? '').trim();
  fail(label, 'GMF_ENTITY_LABEL_REQUIRED');
  return {node_id:normalizeId(item.node_id ?? item.id, `node.${index}.${slug(label)}`), label, type:String(item.type ?? item.kind ?? 'entity'), attributes:clone(rec(item.attributes)), provenance:clone(rec(item.provenance))};
}

const RELATION_PATTERNS = [
  {relation:'contains', patterns:[/([^，。；;]+?)包含(?:了|着)?([^，。；;]+)/g,/([^.;]+?)\s+contains\s+([^.;]+)/gi]},
  {relation:'surrounds', patterns:[/([^，。；;]+?)围绕(?:着)?([^，。；;]+)/g,/([^，。；;]+?)环绕(?:着)?([^，。；;]+)/g,/([^.;]+?)\s+surrounds\s+([^.;]+)/gi]},
  {relation:'above', patterns:[/([^，。；;]+?)悬浮在([^，。；;]+?)上(?:方)?/g,/([^.;]+?)\s+(?:is\s+)?above\s+([^.;]+)/gi]},
  {relation:'supports', patterns:[/([^，。；;]+?)顶端(?:长着|有)([^，。；;]+)/g,/([^.;]+?)\s+supports\s+([^.;]+)/gi]},
  {relation:'gaze_target', patterns:[/([^，。；;]+?)仰望(?:着)?([^，。；;]+)/g,/([^，。；;]+?)看向([^，。；;]+)/g,/([^.;]+?)\s+looks?\s+(?:at|toward)\s+([^.;]+)/gi]},
  {relation:'emits', patterns:[/([^，。；;]+?)(?:散发|发出)([^，。；;]+)/g,/([^.;]+?)\s+emits\s+([^.;]+)/gi]}
];

function cleanFragment(value) {
  return String(value ?? '').trim().replace(/^(一座|一个|一名|一位|一条|巨大的|巨大|未来的|未来|中央的|中央|发光的|发光|的)+/g,'').replace(/(上方|上|中央|前景|左前景|顶端)$/g,'').trim();
}

function ensureNode(nodes, label, type='entity') {
  const exact = nodes.find(node => node.label === String(label ?? '').trim());
  if (exact) return exact;
  const cleaned = cleanFragment(label); if (!cleaned) return null;
  let found = nodes.find(node => node.label === cleaned);
  if (!found) { found = normalizeEntity({label:cleaned,type}, nodes.length); nodes.push(found); }
  return found;
}

function resolveRelationNode(nodes, endpoint, type) {
  const id = String(endpoint ?? '').trim();
  return nodes.find(node => node.node_id === id) ?? ensureNode(nodes, endpoint, type);
}

function hasGraphReferences(graph) {
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) return false;
  const nodeIds = new Set(graph.nodes.map(node => node?.node_id));
  const edgeIds = new Set(graph.edges.map(edge => edge?.edge_id));
  return nodeIds.size === graph.nodes.length && edgeIds.size === graph.edges.length
    && graph.nodes.every(node => typeof node?.node_id === 'string' && node.node_id.length > 0)
    && graph.edges.every(edge => typeof edge?.edge_id === 'string' && edge.edge_id.length > 0
      && nodeIds.has(edge.source) && nodeIds.has(edge.target));
}

function finite01(value) { const n=Number(value); fail(Number.isFinite(n),'GMF_NUMBER_REQUIRED'); return Math.max(0,Math.min(1,n)); }

export function compileTextGraphIntent(input={}) {
  const value = typeof input === 'string' ? {text:input} : rec(input);
  const text = String(value.text ?? value.intent ?? '').trim(); fail(text,'GMF_TEXT_REQUIRED');
  const graphId = normalizeId(value.graph_id ?? value.id, `graph.${digest(text).slice(0,12)}`);
  const nodes = arr(value.entities).map(normalizeEntity); const edges=[];
  for (const hint of arr(value.relations)) {
    const h=rec(hint);
    const sourceEndpoint = h.source ?? h.from;
    const targetEndpoint = h.target ?? h.to;
    if (!String(sourceEndpoint ?? '').trim() || !String(targetEndpoint ?? '').trim()) continue;
    const source = resolveRelationNode(nodes, sourceEndpoint, h.source_type);
    const target = resolveRelationNode(nodes, targetEndpoint, h.target_type);
    if (!source || !target) continue;
    edges.push({edge_id:normalizeId(h.edge_id,`edge.${edges.length}.${slug(h.relation ?? h.type ?? 'related')}`),source:source.node_id,target:target.node_id,relation:String(h.relation ?? h.type ?? 'related_to'),weight:finite01(h.weight ?? 1),provenance:{source:'explicit-relation',...clone(rec(h.provenance))}});
  }
  for (const entry of RELATION_PATTERNS) for (const pattern of entry.patterns) {
    pattern.lastIndex=0; let match;
    while ((match=pattern.exec(text))) {
      const source=ensureNode(nodes,match[1]); const target=ensureNode(nodes,match[2]);
      if(!source||!target||source.node_id===target.node_id) continue;
      if(!edges.some(edge=>edge.source===source.node_id&&edge.target===target.node_id&&edge.relation===entry.relation)) edges.push({edge_id:`edge.${edges.length}.${entry.relation}`,source:source.node_id,target:target.node_id,relation:entry.relation,weight:1,provenance:{source:'deterministic-text-pattern',matched_text:match[0]}});
    }
  }
  for (const term of arr(value.key_entities)) ensureNode(nodes,term); fail(nodes.length>0,'GMF_GRAPH_NO_ENTITIES');
  const constraints=arr(value.constraints).map((constraint,index)=>{const c=typeof constraint==='string'?{expression:constraint}:rec(constraint); return {constraint_id:normalizeId(c.constraint_id ?? c.id,`constraint.${index}`),expression:String(c.expression ?? c.rule ?? '').trim(),strength:finite01(c.strength ?? 1),kind:String(c.kind ?? 'semantic'),provenance:clone(rec(c.provenance))};}).filter(item=>item.expression);
  const graph={format:GMF_GRAPH_FORMAT,version:GMF_VERSION,graph_id:graphId,source_text:text,nodes,edges,constraints,authority:authorityEnvelope()};
  fail(hasGraphReferences(graph), 'GMF_GRAPH_REFERENCES_INVALID');
  return {...graph,graph_root:digest(graph)};
}

function normalizeQuantity(value, index) {
  const quantity = rec(value);
  const numeric = Number(quantity.value ?? value);
  const min = quantity.min == null ? null : Number(quantity.min);
  const max = quantity.max == null ? null : Number(quantity.max);
  fail(Number.isFinite(numeric), 'GMF_QUANTITY_VALUE_REQUIRED');
  fail(min === null || Number.isFinite(min), 'GMF_QUANTITY_MIN_INVALID');
  fail(max === null || Number.isFinite(max), 'GMF_QUANTITY_MAX_INVALID');
  fail((min === null || min <= numeric) && (max === null || numeric <= max), 'GMF_QUANTITY_OUTSIDE_RANGE');
  return {
    quantity_id: normalizeId(quantity.quantity_id ?? quantity.id, `q.${index}`),
    value: numeric,
    unit: String(quantity.unit ?? 'normalized'),
    weight: finite01(quantity.weight ?? 1),
    min, max,
    provenance: clone(rec(quantity.provenance))
  };
}
function normalizeDimension(value, index) {
  const dimension = rec(value);
  const quantities = arr(dimension.quantities).map(normalizeQuantity);
  fail(quantities.length > 0, 'GMF_DIMENSION_QUANTITIES_REQUIRED');
  const weighted = quantities.reduce((sum, quantity) => sum + quantity.value * quantity.weight, 0);
  const weightTotal = quantities.reduce((sum, quantity) => sum + quantity.weight, 0) || 1;
  const aggregate = weighted / weightTotal;
  fail(Number.isFinite(aggregate), 'GMF_DIMENSION_AGGREGATE_INVALID');
  return {
    dimension_id: normalizeId(dimension.dimension_id ?? dimension.id, `dimension.${index}`),
    label: String(dimension.label ?? dimension.name ?? `dimension-${index + 1}`),
    role: String(dimension.role ?? 'domain-defined'),
    quantities, aggregate,
    metadata: clone(rec(dimension.metadata))
  };
}

export function createFiveDimensionalAttributeModel(input={}) {
  const value=rec(input); const dimensions=arr(value.dimensions).map(normalizeDimension); fail(dimensions.length===5,'GMF_EXACTLY_FIVE_DIMENSIONS_REQUIRED'); fail(new Set(dimensions.map(d=>d.dimension_id)).size===5,'GMF_DIMENSION_ID_DUPLICATE');
  const model={format:GMF_5D_FORMAT,version:GMF_VERSION,model_id:normalizeId(value.model_id ?? value.id,`model.${digest(dimensions).slice(0,12)}`),object_id:normalizeId(value.object_id,'candidate-object'),domain:String(value.domain ?? 'generic'),dimensions,cross_dimension_constraints:clone(arr(value.cross_dimension_constraints)),authority:authorityEnvelope()};
  return {...model,model_root:digest(model)};
}

function isVerifiedAttributeModel(model) {
  if (model?.format !== GMF_5D_FORMAT || !hasSealedRoot(model, 'model_root')) return false;
  try {
    return createFiveDimensionalAttributeModel(model).model_root === model.model_root;
  } catch {
    return false;
  }
}

const DEFAULT_SIGNAL_WEIGHTS=Object.freeze({semantic_importance:0.24,screen_coverage:0.18,edit_focus:0.18,representation_error:0.18,motion_importance:0.08,proximity:0.08,visibility:0.06,compute_pressure:-0.16,occlusion:-0.08});
function normalizeComplexityState(value,index){const s=rec(value);return {state_id:normalizeId(s.state_id ?? s.id,`state.${index}`),rank:Number.isFinite(Number(s.rank))?Number(s.rank):index,complexity:Object.fromEntries(Object.entries(rec(s.complexity)).map(([key,n])=>{const amount=Number(n);fail(Number.isFinite(amount)&&amount>=0,'GMF_COMPLEXITY_VALUE_INVALID');return [key,amount];})),metadata:clone(rec(s.metadata))};}
export function createComplexityStateMachine(input = {}) {
  const value = rec(input);
  const states = arr(value.states).map(normalizeComplexityState).sort((a, b) => a.rank - b.rank);
  fail(states.length >= 2, 'GMF_COMPLEXITY_STATES_MIN_TWO');
  fail(new Set(states.map(state => state.state_id)).size === states.length, 'GMF_COMPLEXITY_STATE_DUPLICATE');
  const initial = String(value.initial_state ?? states[0].state_id);
  fail(states.some(state => state.state_id === initial), 'GMF_COMPLEXITY_INITIAL_STATE_UNKNOWN');
  const suppliedThresholds = arr(value.thresholds);
  fail(suppliedThresholds.length === 0 || suppliedThresholds.length === states.length - 1, 'GMF_COMPLEXITY_THRESHOLD_COUNT');
  const thresholds = suppliedThresholds.length
    ? suppliedThresholds.map(Number) : states.slice(0, -1).map((_, index) => (index + 1) / states.length);
  fail(thresholds.every(value => Number.isFinite(value) && value >= 0 && value <= 1), 'GMF_COMPLEXITY_THRESHOLD_INVALID');
  fail(thresholds.every((value, index) => index === 0 || thresholds[index - 1] <= value), 'GMF_COMPLEXITY_THRESHOLD_ORDER');

  const weights = {...DEFAULT_SIGNAL_WEIGHTS, ...Object.fromEntries(
    Object.entries(rec(value.signal_weights)).map(([key, weight]) => [key, Number(weight)])
  )};
  fail(Number.isFinite(Object.values(weights).reduce((sum, weight) => sum + Math.abs(weight), 0)), 'GMF_COMPLEXITY_WEIGHT_INVALID');
  const hysteresis = Number(value.hysteresis ?? 0.04);
  fail(Number.isFinite(hysteresis), 'GMF_COMPLEXITY_HYSTERESIS_INVALID');
  const machine = {
    format: GMF_COMPLEXITY_FORMAT,
    version: GMF_VERSION,
    machine_id: normalizeId(value.machine_id ?? value.id, `complexity.${digest(states).slice(0, 12)}`),
    representation_kind: String(value.representation_kind ?? 'generic'),
    states,
    initial_state: initial,
    thresholds,
    hysteresis: Math.max(0, Math.min(0.25, hysteresis)),
    signal_weights: weights,
    authority: authorityEnvelope()
  };
  return {...machine, machine_root: digest(machine)};
}

function isVerifiedComplexityMachine(machine) {
  if (machine?.format !== GMF_COMPLEXITY_FORMAT || !hasSealedRoot(machine, 'machine_root')) return false;
  try {
    return createComplexityStateMachine(machine).machine_root === machine.machine_root;
  } catch {
    return false;
  }
}

export function evaluateComplexityState(machine, signals = {}, currentStateId = null) {
  fail(isVerifiedComplexityMachine(machine), 'GMF_COMPLEXITY_MACHINE_INVALID');
  const current = String(currentStateId ?? machine.initial_state);
  const currentIndex = machine.states.findIndex(state => state.state_id === current);
  fail(currentIndex >= 0, 'GMF_COMPLEXITY_CURRENT_STATE_UNKNOWN');
  const normalizedSignals = Object.fromEntries(Object.entries(rec(signals)).map(([key, value]) => [key, finite01(value)]));
  let weighted = 0;
  let positiveCapacity = 0;
  for (const [key, weight] of Object.entries(machine.signal_weights)) {
    const signal = Object.hasOwn(normalizedSignals, key) ? normalizedSignals[key] : 0;
    weighted += signal * weight;
    if (weight > 0) positiveCapacity += weight;
  }
  const demand = Math.max(0, Math.min(1, positiveCapacity > 0 ? weighted / positiveCapacity : 0));
  let targetIndex = 0;
  for (let index = 0; index < machine.thresholds.length; index++) {
    if (demand >= machine.thresholds[index]) targetIndex = index + 1;
  }
  if (targetIndex > currentIndex && demand < machine.thresholds[currentIndex] + machine.hysteresis) targetIndex = currentIndex;
  if (targetIndex < currentIndex && demand > machine.thresholds[currentIndex - 1] - machine.hysteresis) targetIndex = currentIndex;
  const target = machine.states[targetIndex];
  return {
    machine_id: machine.machine_id,
    from_state: current,
    to_state: target.state_id,
    transition: targetIndex === currentIndex ? 'HOLD' : targetIndex > currentIndex ? 'EXPAND' : 'CONTRACT',
    demand,
    signals: normalizedSignals,
    target_complexity: clone(target.complexity),
    authority: authorityEnvelope()
  };
}

function normalizeChannel(value,index){const c=rec(value);return {channel_id:normalizeId(c.channel_id ?? c.id,`channel.${index}`),role:String(c.role ?? c.channel_id ?? c.id ?? `channel-${index}`),depends_on:uniq(arr(c.depends_on)),damping:finite01(c.damping ?? 0.5),worker_hint:String(c.worker_hint ?? `worker.${index%4}`),initial:clone(c.initial ?? 0),metadata:clone(rec(c.metadata))};}
function topologicalWaves(channels) {
  const ids = new Set(channels.map(channel => channel.channel_id));
  fail(ids.size === channels.length, 'GMF_DIFFUSION_CHANNEL_DUPLICATE');
  for (const {depends_on} of channels) {
    for (const dependency of depends_on) {
      fail(ids.has(dependency), `GMF_DIFFUSION_DEPENDENCY_UNKNOWN:${dependency}`);
    }
  }
  const pending = new Map(channels.map(channel => [channel.channel_id, channel.depends_on]));
  const waves = [];
  const resolved = new Set();
  while (pending.size) {
    const wave = [...pending.entries()]
      .filter(([, dependencies]) => dependencies.every(dependency => resolved.has(dependency)))
      .map(([id]) => id).sort();
    fail(wave.length > 0, 'GMF_DIFFUSION_GRAPH_CYCLE');
    waves.push(wave);
    for (const id of wave) {
      pending.delete(id);
      resolved.add(id);
    }
  }
  return waves;
}

export function createDistributedGenerativeDiffusionPlan(input = {}) {
  const value = rec(input);
  const channels = arr(value.channels).map(normalizeChannel);
  fail(channels.length > 0, 'GMF_DIFFUSION_CHANNEL_REQUIRED');
  const maxIterations = Number(value.max_iterations ?? 12);
  const epsilon = Number(value.convergence_epsilon ?? 1e-4);
  fail(Number.isInteger(maxIterations), 'GMF_DIFFUSION_MAX_ITERATIONS_INVALID');
  fail(Number.isFinite(epsilon), 'GMF_DIFFUSION_EPSILON_INVALID');
  const plan = {
    format: GMF_DIFFUSION_FORMAT,
    version: GMF_VERSION,
    plan_id: normalizeId(value.plan_id ?? value.id, `diffusion.${digest(channels).slice(0, 12)}`),
    channels,
    execution_waves: topologicalWaves(channels),
    max_iterations: Math.max(1, Math.min(128, maxIterations)),
    convergence_epsilon: Math.max(0, epsilon),
    authority: authorityEnvelope()
  };
  return {...plan, plan_root: digest(plan)};
}

function isVerifiedDiffusionPlan(plan) {
  if (plan?.format !== GMF_DIFFUSION_FORMAT || !hasCandidateAuthority(plan.authority)) return false;
  try {
    const normalized = createDistributedGenerativeDiffusionPlan(plan);
    return hasSealedRoot(plan, 'plan_root') && plan.plan_root === normalized.plan_root;
  } catch {
    return false;
  }
}
function blend(previous,proposed,damping){if(typeof previous==='number'&&typeof proposed==='number')return previous+(proposed-previous)*damping;if(Array.isArray(previous)&&Array.isArray(proposed)&&previous.length===proposed.length&&previous.every(Number.isFinite)&&proposed.every(Number.isFinite))return previous.map((v,i)=>v+(proposed[i]-v)*damping);if(previous&&proposed&&typeof previous==='object'&&typeof proposed==='object'&&!Array.isArray(previous)&&!Array.isArray(proposed)){const out=clone(previous);for(const [key,p] of Object.entries(proposed))out[key]=key in out?blend(out[key],p,damping):clone(p);return out;}return clone(proposed);}
function numericDelta(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b);
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return 1;
    return a.reduce((delta, value, index) => Math.max(delta, numericDelta(value, b[index])),
      a.length === b.length ? 0 : 1);
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    let delta = 0;
    for (const key of keys) delta = Math.max(delta, numericDelta(a[key], b[key]));
    return delta;
  }
  return canonical(a) === canonical(b) ? 0 : 1;
}
export function runDistributedGenerativeDiffusion(inputPlan, generators = {}, context = {}) {
  fail(isVerifiedDiffusionPlan(inputPlan), 'GMF_DIFFUSION_PLAN_INVALID');
  const plan = clone(inputPlan);
  const channels = new Map(plan.channels.map(channel => [channel.channel_id, channel]));
  const state = Object.fromEntries(plan.channels.map(channel => [channel.channel_id, clone(channel.initial)]));
  const receipts = [];
  let iterations = 0;
  let finalDelta = Infinity;
  for (let iteration = 0; iteration < plan.max_iterations; iteration++) {
    const before = clone(state);
    for (const wave of plan.execution_waves) {
      const proposals = wave.map(channelId => {
        const channel = channels.get(channelId);
        const generator = generators[channelId] ?? generators[channel.role];
        fail(typeof generator === 'function', `GMF_DIFFUSION_GENERATOR_MISSING:${channelId}`);
        const dependencies = Object.fromEntries(channel.depends_on.map(id => [id, clone(state[id])]));
        const proposed = generator({
          channel: clone(channel),
          previous: clone(state[channelId]),
          dependencies,
          global_state: clone(state),
          context: clone(context),
          iteration
        });
        return [channelId, blend(state[channelId], proposed, channel.damping)];
      });
      for (const [channelId, next] of proposals) {
        state[channelId] = next;
        receipts.push({iteration, channel_id: channelId, worker_hint: channels.get(channelId).worker_hint, state_root: digest(next)});
      }
    }
    iterations = iteration + 1;
    finalDelta = numericDelta(before, state);
    if (finalDelta <= plan.convergence_epsilon) break;
  }
  const result = {
    plan_id: plan.plan_id,
    status: finalDelta <= plan.convergence_epsilon ? 'CONVERGED' : 'BOUNDED_STOP',
    iterations,
    final_delta: finalDelta,
    state,
    worker_receipts: receipts,
    authority: authorityEnvelope()
  };
  return {...result, result_root: digest(result)};
}

export function createDownstreamProjectionPlan(input={}){const value=rec(input);const target=String(value.target ?? 'urrf');const objectId=normalizeId(value.object_id,'candidate-object');const requested=uniq(arr(value.representation_kinds));const defaults={'urrf-2d':['dvg','ppd'],'urrf-3d':['mesh','gaussian','point-cloud'],'ragf-3d':['mesh','material','rig','lod'],'ui':['component-graph','vector','layout'],'world':['entity-graph','mesh','field','simulation']};const representations=requested.length?requested:(defaults[target] ?? ['generic']);const plan={format:GMF_BRIDGE_FORMAT,version:GMF_VERSION,plan_id:normalizeId(value.plan_id,`projection.${target}.${slug(objectId)}`),object_id:objectId,target,representations:representations.map((kind,index)=>({representation_id:`${objectId}.${kind}.${index}`,kind,provider_hint:String(rec(value.provider_hints)[kind] ?? `candidate.${kind}`),candidate_only:true})),authority:authorityEnvelope({provider_can_write_authoritative_world_state:false})};return {...plan,plan_root:digest(plan)};}
export function compileGenerativeMorphogenesisCandidate(input = {}) {
  const value = rec(input);
  const graph = value.graph?.format === GMF_GRAPH_FORMAT
    ? clone(value.graph) : compileTextGraphIntent(value.graph ?? value.intent ?? value.text);
  const attributes = value.attributes?.format === GMF_5D_FORMAT
    ? clone(value.attributes) : createFiveDimensionalAttributeModel(value.attributes);
  const complexity = value.complexity?.format === GMF_COMPLEXITY_FORMAT
    ? clone(value.complexity) : createComplexityStateMachine(value.complexity);
  const diffusion = value.diffusion?.format === GMF_DIFFUSION_FORMAT
    ? clone(value.diffusion) : createDistributedGenerativeDiffusionPlan(value.diffusion);
  const projection = createDownstreamProjectionPlan({
    object_id: attributes.object_id,
    target: value.target ?? 'urrf-2d',
    representation_kinds: value.representation_kinds,
    provider_hints: value.provider_hints
  });
  const candidate = {
    format: GMF_CANDIDATE_FORMAT,
    version: GMF_VERSION,
    candidate_id: normalizeId(value.candidate_id ?? value.id,
      `candidate.${digest([graph.graph_root, attributes.model_root]).slice(0, 12)}`),
    graph, attributes, complexity, diffusion, projection,
    acceptance: candidateAcceptance({graph, attributes, complexity, diffusion, projection}),
    authority: authorityEnvelope({source_graph_authoritative: false, generated_geometry_authoritative: false})
  };
  const sealed = {...candidate, candidate_root: digest(candidate)};
  const verification = verifyGenerativeMorphogenesisCandidate(sealed);
  fail(verification.valid, `GMF_CANDIDATE_INVALID:${verification.errors.join(',')}`);
  return sealed;
}

function candidateAcceptance({graph, attributes, complexity, diffusion, projection}) {
  return {
    graph_nonempty: arr(graph.nodes).length > 0,
    five_dimensions_exact: arr(attributes.dimensions).length === 5,
    complexity_bounded: arr(complexity.states).length >= 2,
    diffusion_acyclic: arr(diffusion.execution_waves).length > 0,
    downstream_candidate_only: projection.authority?.candidate_only === true
  };
}

export function verifyGenerativeMorphogenesisCandidate(candidate) {
  const value = rec(candidate);
  const graph = rec(value.graph);
  const attributes = rec(value.attributes);
  const complexity = rec(value.complexity);
  const diffusion = rec(value.diffusion);
  const projection = rec(value.projection);
  const authority = rec(value.authority);
  const errors = [];
  if (value.format !== GMF_CANDIDATE_FORMAT || value.version !== GMF_VERSION) errors.push('FORMAT');
  if (authority.candidate_only !== true) errors.push('CANDIDATE_ONLY');
  if (authority.authoritative !== false) errors.push('AUTHORITATIVE_FALSE');
  if (authority.canonical_state_mutated !== false) errors.push('NO_CANONICAL_MUTATION');
  if (authority.rncs_authority_required_for_commit !== true
      || authority.source_graph_authoritative !== false
      || authority.generated_geometry_authoritative !== false) errors.push('AUTHORITY');
  if (graph.format !== GMF_GRAPH_FORMAT || !hasGraphReferences(graph) || !hasSealedRoot(graph, 'graph_root')) errors.push('GRAPH');
  if (arr(attributes.dimensions).length !== 5) errors.push('FIVE_DIMENSIONS');
  if (!isVerifiedAttributeModel(attributes)) errors.push('ATTRIBUTES');
  if (!isVerifiedComplexityMachine(complexity)) errors.push('COMPLEXITY');
  if (!isVerifiedDiffusionPlan(diffusion)) errors.push('DIFFUSION');
  if (projection.format !== GMF_BRIDGE_FORMAT || projection.object_id !== attributes.object_id
      || !hasSealedRoot(projection, 'plan_root')) errors.push('PROJECTION');
  if (projection.authority?.provider_can_write_authoritative_world_state !== false
      || ![graph, attributes, complexity, projection].every(part => hasCandidateAuthority(part.authority))) {
    errors.push('PROVIDER_AUTHORITY');
  }
  const acceptance = candidateAcceptance({graph, attributes, complexity, diffusion, projection});
  if (Object.entries(acceptance).some(([key, accepted]) => !accepted || value.acceptance?.[key] !== accepted)) {
    errors.push('ACCEPTANCE');
  }
  if (!hasSealedRoot(value, 'candidate_root')) errors.push('ROOT');
  return {valid: errors.length === 0, errors};
}
export function canonicalRoot(value){return digest(value);}
