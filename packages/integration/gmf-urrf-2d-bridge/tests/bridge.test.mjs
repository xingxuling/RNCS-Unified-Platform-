import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canonicalRoot,
  compileGenerativeMorphogenesisCandidate
} from '@taowind/generative-morphogenesis-fabric';
import {verifyUrrf2DCompositionReceipt} from '@taowind/reality-representation-fabric/2d';
import {materializeMorphogenesis2D} from '../src/index.mjs';

function compileCandidate(target = 'urrf-2d') {
  return compileGenerativeMorphogenesisCandidate({
    target,
    graph: {text: 'Tower supports Beacon.'},
    attributes: {
      object_id: 'object:tower',
      dimensions: ['geometry', 'meaning', 'material', 'motion', 'continuity']
        .map(id => ({id, quantities: [{value: 1}]}))
    },
    complexity: {
      states: [
        {id: 'proxy', complexity: {vector_nodes: 2, points: 3}},
        {id: 'detailed', complexity: {vector_nodes: 24, points: 90}}
      ],
      signal_weights: {focus: 2}
    },
    diffusion: {channels: [{id: 'shape'}]},
    provider_hints: {dvg: 'local.tower'}
  });
}

const stateRoot = canonicalRoot({scene: 'tower', tick: 2});

test('materializes DVG and PPD through the URRF working set with stable receipts', async () => {
  const candidate = compileCandidate();
  const inputs = [];
  const adapters = {
    dvg(input) {
      inputs.push(input);
      const nodes = input.candidate.graph.nodes.map(({node_id, label}) => ({node_id, label}));
      return {output_root: canonicalRoot(nodes)};
    },
    ppd(input) {
      inputs.push(input);
      const {points} = input.plan.resource_decision.resource_budget;
      return {output_root: canonicalRoot({density: points, branch: input.object.branch})};
    }
  };
  const options = {
    stateRoot, branch: 'scene-edit', bounds: [0, 0, 100, 100],
    signals: {focus: 1}, resourceBudget: {vector_nodes: 8, points: 200}, adapters
  };
  const first = await materializeMorphogenesis2D(candidate, options);
  assert.equal(first.receipt.status, 'EXECUTED', JSON.stringify(first.receipt.layers));
  assert.equal(verifyUrrf2DCompositionReceipt(first.receipt).valid, true);
  assert.equal(first.receipt.canonical_state_mutated, false);
  assert.equal(first.object.state_root, stateRoot);
  assert.equal(first.object.content_root, candidate.candidate_root);
  assert.equal(first.complexity.to_state, 'detailed');
  assert.deepEqual(inputs.map(value => value.plan.resource_decision.resource_budget), [
    {vector_nodes: 8, zoom_ppm: 1_000_000}, {points: 90, zoom_ppm: 1_000_000}
  ]);
  assert.equal(inputs[0].provider_hint, 'local.tower');
  assert.ok(inputs.every(input => input.authority.canonical_state_mutation_allowed === false));
  const second = await materializeMorphogenesis2D(candidate, options);
  assert.equal(second.receipt.receipt_root, first.receipt.receipt_root);
});

test('keeps an unbound provider partial and defers objects outside the viewport', async () => {
  const candidate = compileCandidate();
  let calls = 0;
  const dvg = () => {
    calls++;
    return {output_root: canonicalRoot({vector: 2})};
  };
  const options = {stateRoot, adapters: {dvg}, bounds: [0, 0, 1, 1]};
  const partial = await materializeMorphogenesis2D(candidate, options);
  assert.equal(partial.receipt.status, 'PARTIAL');
  assert.deepEqual(partial.receipt.layers.map(layer => layer.status), ['EXECUTED', 'NOT_EXECUTED']);
  const deferred = await materializeMorphogenesis2D(candidate, {...options, viewport: [2, 2, 3, 3]});
  assert.equal(deferred.receipt.status, 'PARTIAL');
  assert.equal(deferred.receipt.output_root, null);
  assert.equal(verifyUrrf2DCompositionReceipt(deferred.receipt).valid, true);
  assert.deepEqual(deferred.receipt.deferred_object_ids, [candidate.projection.object_id]);
  assert.deepEqual(deferred.receipt.layers, []);
  assert.equal(calls, 1);
});

test('rejects invalid candidate roots, unsupported targets and missing state roots before invoking adapters', async () => {
  const candidate = compileCandidate();
  let called = false;
  const options = {stateRoot, adapters: {dvg: () => { called = true; }}};
  await assert.rejects(materializeMorphogenesis2D({...candidate, candidate_root: null}, options), /CANDIDATE_INVALID:ROOT/);
  await assert.rejects(materializeMorphogenesis2D(compileCandidate('world'), options), /TARGET_REQUIRED/);
  await assert.rejects(materializeMorphogenesis2D(candidate, {...options, stateRoot: undefined}), /OBJECT_STATE_ROOT_INVALID/);
  assert.equal(called, false);
});

test('propagates URRF rejection when an adapter claims authority', async () => {
  const result = await materializeMorphogenesis2D(compileCandidate(), {
    stateRoot, adapters: {dvg: () => ({authoritative: true, output_root: stateRoot})}
  });
  assert.equal(result.receipt.status, 'FAILED');
  assert.equal(result.receipt.layers[0].failure.code, 'URRF_PROVIDER_AUTHORITY_ESCALATION');
  assert.equal(result.object.state_root, stateRoot);
});
