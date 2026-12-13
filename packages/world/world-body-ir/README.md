# @taowind/world-body-ir

World Body IR v0.1 is the deterministic, candidate-only contract between RNCS authority, RSR physical bodies, VSR visual bodies, temporal presentation, assets, observers, events, and backend render plans.

It turns repeated world glue into data that can be validated and generated. It does **not** own an RFE/RNCS commit, replace a physics solver, implement a Shader/GPU driver, or prove an unexecuted backend.

## Seven root objects

1. `authorityState`
2. `physicalBodyState`
3. `visualBodyState`
4. `temporalPresentationState`
5. `assetState`
6. `observerState`
7. `worldEventState`

`bodyMaps` and `renderGraphs` are cross-cutting roots. A sealed document carries a root for every component and one `worldBodyRoot` over the root set.

## Deterministic core

- Only safe integers are accepted as JSON numbers. Fractions use scaled integers or canonical decimal strings.
- Quaternion rotation is normalized at scale `1_000_000`; `q` and `-q` have one canonical sign.
- UTF-8 sorted canonical JSON is SHA-256 sealed.
- IDs, references, node hierarchies, event identity, authority binding, and observer capabilities fail closed.
- Render graphs reject cycles, reads before ordered initialization, unordered hazards, illegal transient escape, overlapping alias lifetimes, and missing/unjustified barriers.
- Render-graph resources, passes, dependencies, and accesses are bounded before transitive hazard analysis to keep untrusted declarations from creating unbounded validation work.

## BodyMap law

```text
visualWorld(t) = present(authorityPhysical(sample(t)), temporalPolicy)
                 compose visualOnlyOffset
```

Changing a `visualOnlyOffset` may change visual/body-map/frame roots, but it must not change authority or physical roots.

## Event delivery candidate

`src/event-runtime.mjs` exposes the candidate delivery runtime for `worldEventState`. `createWorldBodyEventDeliveryPlan()` assigns a unique delivery key to each authority-bound route and orders routes by tick and event sequence. Use `dispatchTickAsync()` or `dispatchAllAsync()` to wait for Promise-based providers. `dispatchTick()` reports `provider-pending` when a provider has yet to finish. While an asynchronous tick is running, overlapping retries leave its deliveries in progress. A completed receipt can bind the provider's SHA-256 `outputRoot`. Missing, rejected, and failed deliveries can be retried.

`verifyWorldBodyEventDeliveryPlan()` verifies serialized plans before they enter a build. It checks plan integrity, route identifiers, allowed consumers, and the consistency of each event and delivery key.

The optional `physicalBodyState.joints` collection uses the RSR distance, ball, and hinge specifications. Both ends reference physical body IDs, and the collection contributes to the physical and World Body roots. The generated RSR configuration carries those specifications into the production solver. The executable RSR reference step reports joint solving outside its supported scope.

Hinge limits use signed millidegrees. If both bounds are provided, the lower bound must be at or below the upper bound.

Physical bodies can include native RSR `massQ` alongside the whole-gram field. Codegen uses the fixed-point value when supplied, and the reference impulse calculation preserves that precision.

Physical bodies can include `inertiaQ` with three positive integer axes. The values are body-local moments of inertia in kg·m² scaled by 1,000,000. Generated RSR worlds and Studio’s Aether projection preserve the values for off-center impulses.
World Body also carries the authored RSR gravity scale, damping, friction, restitution, activation, sleep, and bullet settings. The reference step reports explicit dynamics outside its free-motion scope.

The optional `physicalBodyState.worldSettings` object binds world gravity, floor elevation and solver settings to the physical root. Gravity uses millimetres per second squared, and floor elevation, broad-phase cell size and contact persistence distance use millimetres. The clock rate remains in `temporalPresentationState.clock`. The free-motion reference accepts explicit zero gravity and reports nonzero world gravity as unsupported.

The optional `physicalBodyState.materials` collection holds RSR surface definitions. A fixture retains its `materialId` in the generated RSR config, where the contact runtime resolves the authored impact cue.

`physicalBodyState.characters` and `physicalBodyState.listeners` hold RSR character and spatial-listener specifications. Codegen carries both collections into the RSR world, including the character-to-body references.

This runtime is a routing and evidence boundary, not an audio decoder, haptic driver, renderer, network transport, or authority commit path. Providers must be admitted by the caller, and browser/Build targets remain candidate-only until their concrete consumer providers and real-device evidence exist.

## Run

```bash
npm test --workspace @taowind/world-body-ir
```

The JSON Schema is a portable structural contract. The runtime validator is the normative v0.1 invariant checker.
