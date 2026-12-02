# World Body Studio Bridge

`@taowind/world-body-studio-bridge` is the narrow ingress adapter from a Reality Studio Unified Project to the existing World Body compilation spine.

It reuses:

- Studio's active spatial world, scene roots, asset registry, and optional network compilation;
- `taowind.world-declaration.v0.1` as the semantic hand-off;
- `@taowind/world-body-codegen` for World Body IR, RSR, VSR, temporal/network, render/event, RCL, proof-template, and generated-test artifacts.

It does not implement a second physics runtime, renderer, network runtime, asset streamer, or scene IR. Studio-only facets that are not owned by World Body are preserved in a sidecar and listed as gaps.

Explicit `options.events` are lowered into the World Body `worldEventState` and the shared delivery plan consumed by Formal, Codegen, Studio Bridge, and Reality Build. The bridge does not synthesize event routes from RSR sensory events or Studio Sequence clips; missing authored events remain an explicit gap. The resulting plan is candidate evidence only and does not bind an audio decoder or commit authority.

The adapter is candidate-only. `compileStudioWorldBodyCandidate()` never commits, promotes, or mutates the Studio project. `verifyStudioWorldBodyCandidate()` verifies the bridge manifest and the underlying generated artifact bundle.

For downstream runtime archaeology, `compileStudioWorldBodyAetherProjection()` lowers the candidate's physical bodies into the existing sealed `rncs.entity-state-batch.v0.1` contract, and `projectStudioWorldBodyCandidateToRealityCell()` executes the existing Kernel → RSR → Reality Cell → VSR seam. Lossy projection is blocked by default. Passing `allowLossyProjection: true` is an explicit candidate experiment when source facets remain unbound; when a caller supplies a verified Reality Cell asset runtime and opts into `bindNetworkObserver: true`, the bridge executes the existing GLB asset-scene and Network Observer Relevance paths and verifies those bindings instead of declaring those two facets lost.

The current donor now consumes dynamic mass through the shared optional `spatial.body.mass_q` → RSR `SpatialBodySpec.massQ` lowering, the complete fixture collection through `spatial.fixtures.items` → RSR `SpatialBodySpec.fixtures[]`, and Studio character controllers through `spatial.character` → RSR character specs. Verified asset instances are lowered through the existing Reality Cell asset streamer/GLB importer, including repeated instances of one content-addressed payload; verified Network Compilation player slots are lowered into the existing observer relevance profile. Any unconfigured asset/network facets remain explicit `RCL_GAP_WB_AETHER_*` losses rather than being silently dropped. `verifyStudioWorldBodyAetherProjection()` binds the receipt to the emitted runtime roots and checks any executed asset/relevance bindings.

Each imported instance attaches to its RSR body node in the VSR scene. The attachment carries the World Body visual offset, and the imported asset retains its authored local transform. The receipt binds the payload and attachment, and the verifier checks the parent pose against the final RSR snapshot.
Pass the original Unified Project as `studioProject` to load embedded GLBs from its asset registry. The bridge verifies each referenced payload against the World Body before requesting it through the Reality Cell asset streamer.

Studio joints enter the World Body physical state and the generated RSR configuration. Aether resolves the same physical body IDs to its entity rows. Previously compiled Studio candidates can still load joint definitions from their verified sidecars.

Studio distance, ball, and hinge constraints use `spatial.joints.items`.
Each item is attached to its first body's row, with both body references
translated to the projected entity IDs. The RSR materializer validates the
constraints before simulation, and the projection receipt binds the resulting
joint root.

`spatial.materials.items` and `spatial.listeners.items` carry the world’s
authored physical materials and listener definitions. The bridge restores
fixture material IDs and body settings from the sealed Studio sidecar. This
preserves the original fixed-point mass and friction values in RSR.

The projection also carries the declared tick rate, gravity, floor height,
and solver settings into RSR. Explicit projection options can override those
defaults. The receipt binds the effective configuration.

Convex hulls and heightfields use the same World Body fixture shape data in
generated RSR and Aether. Terrain preserves integer heights and sample
spacing. RSR accepts terrain on unrotated static bodies and fixed-rotation
kinematic bodies.

One-way fixture rules carry their normal, approach speed, and contact skin
through both projections. The RSR solver preserves passage from below and
collisions when a body approaches from above.

The `model-3d` Studio asset kind is explicitly lowered to the closed World Body `mesh` kind. The original kind, asset root, file root, and mapping reason remain in the sidecar. Studio's 2D scene transform is also preserved as source metadata; it is not silently treated as a 3D transform.

### 接触角响应

在 Studio 动态刚体上设置 `angularContactResponse: true` 和 `inertiaQ`，可让 RSR 在接触点计算线速度、角速度和有效质量。惯量沿用刚体局部坐标的对角量，以 `kg·m² × 1000000` 表示。固定旋转的刚体沿用平移响应。 与启用角响应的刚体接触时，旋转的运动学表面可通过摩擦传递切向速度。

World Body IR、Kernel 的 `angular_contact_response` 字段及 Aether 运行时均携带这项设置。可从完整 RSR 快照恢复其接触角响应。
