# Reality Engine Session

`@taowind/reality-engine-session` is the RNCS control boundary for a world
transition. It keeps a candidate inert until the following explicit sequence
has completed:

1. `propose()` seals an RNCS Reality Transition Envelope.
2. `simulate()` records the target generation and simulated state root.
3. `authorize()` records the resolver and authority decision.
4. `commit()` performs the canonical RFE commit and only then invokes the
   optional world projector or network runtime adapter.

`rollback()` withdraws a pre-commit candidate. Once the commit envelope is
sealed, the session reports `committing` while its adapters run. A sealed
commit requires a compensating transition to undo. A failed adapter leaves
the sealed envelope available in `commit_partial` for reconciliation.

The package intentionally accepts a `networkRuntime` adapter instead of
embedding a particular transport. The adapter must expose
`createSessionFromCompilation({ sessionId, compilation, network, clock })`.
This lets Reality Studio and the authoritative network runtime share the same
RFE boundary without granting model or organ output commit authority.

## Spatial RSR/VSR session

`src/spatial.mjs` adds a drop-in `createRealityEngineSession` implementation
for deterministic RSR spatial worlds and VSR 3D frame plans. Its commit path
requires all of the following roots to agree:

- the RSR snapshot root produced by the fixed-point world;
- the RNCS SHA-256 bridge root used by the transition envelope;
- the verified VSR frame root projected from the simulated snapshot.

The session accepts an RCL Foundation/RNCS bridge value through
`foundationTransition` and an RCL resource WAL-compatible `resourceRuntime`
through `recordOperation(type, input, fn)`. Those values remain evidence and
provider boundaries; they do not grant model or organ output commit authority.

Each spatial simulation now also emits a verified authority-to-presentation
chain:

- RSR `authoritativeFrame` binds each body to the simulated `stateRoot` and
  verifies every nested `bodyRoot`;
- VSR `temporalPacket` adapts that frame while preserving the authority root
  and body metadata (`grounded`, `awake`, `enabled`, `tags`);
- the RNCS session stores both roots in simulation outputs, commit receipts,
  and the session-root payload, then regenerates and compares them during
  commit.
- `runtime-binding` seals those two verified artifacts into
  `rncs.authority-presentation-binding.v0.1`; the binding checks the state-root
  link, frame-to-packet link, time domain, object identity and body-root parity.
  RCL and zhinao can consume this compact receipt without importing the RNCS
  implementation.

The RSR frame uses its existing semantic root format; the VSR packet seals its
own SHA-256 packet root and points `sourcePacketRoot` at the RSR frame root.
This keeps the hash domains explicit instead of pretending they are one
algorithm.

## Verified spatial replay and branches

`spatial-replay` turns an RSR snapshot plus fixed-point command trace into a
portable `rncs.spatial-replay-bundle.v0.1`. Every checkpoint carries the RSR
state root, VSR scene/frame roots and causal-delta root. The verifier replays
the trace instead of trusting the stored final snapshot, and a branch can be
created from any verified checkpoint without mutating the parent bundle.

```js
const bundle = session.createReplayBundle({ ticks: 30, commands });
const verification = verifySpatialReplayBundle(bundle, {sampleTick: 12});
const snapshotAtTick12 = verification.sample?.snapshot;
const branch = createSpatialReplayBranch(bundle, {
  fromCheckpoint: 10,
  branchId: 'branch:counterfactual-left',
  ticks: 20,
  commands: alternateCommands,
});
const comparison = compareSpatialReplayBranches(bundle, branch, {atTick: 16});
```

Pass `fromTick` to branch at an exact tick, including ticks between
checkpoints. The branch carries the verified parent sample root when its
starting tick has no archived checkpoint. Call `verifySpatialReplayBranch(parent, branch)` when
both archives are available to verify the recorded starting state and parent link.

The replay bundle is a simulation artifact, not authority. Committing a
selected branch still goes through the RNCS proposal, simulation, authority
and commit gates.
