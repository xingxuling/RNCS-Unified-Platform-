# URRF ↔ VSR Art Asset Bridge

`@taowind/urrf-vsr-art-asset-bridge` binds the reusable Visual State Runtime
consumer handlers to the URRF/Large World Runtime sealed component registry.
It covers all thirteen current component representation kinds:

- mesh: glTF/PBR component import;
- rig and animation: standalone or optional geometry-fused rig/clip import;
- Particle import accepts RAGF particle presets and `rsr.vfx-particle-emitter.v0.1` reference emitters, including directional gravity. Spatial mode projects the emitter into bounded cross-billboards for VSR rendering.
- Flipbook import pairs an RGBA8 sprite sheet with its RAGF playback metadata
  from the same provider stage and binds the roots of both resources. Spatial
  mode selects a frame from elapsed time and projects its alpha-blended sprite
  into the VSR scene. Frames before spawn and after the one-shot duration have
  no sprite draw.
- Volume import verifies sparse `[index, density, temperature, emission]`
  samples with x-fastest indexing. Spatial mode uses the authored samples to
  build a bounded stack of alpha-blended slices along the selected axis. Older
  descriptor-only resources can still be imported as metadata. Their spatial
  projection reports `VOLUME_DENSITY_SAMPLES_MISSING`.
- Curve import accepts both the generic binary curve descriptor and the
  RAGF `vsr.vfx-curve-ribbon.v0.1` resource. Spatial mode samples the
  Catmull–Rom spline on the CPU within the render point budget and creates
  a ribbon with authored widths, an arc-length UV gradient, and open or
  closed topology. The receipt binds the source bytes, curve candidate, and
  output scene. Other VFX resources are recorded as deferred.
- sdf, voxel, point-cloud, gaussian-splat, neural-field, and material:
  descriptor/payload-page validation. An explicit four-channel RAGF PBR pack
  is routed through `createVsrPbrMaterialComponentImportHandler`, which
  verifies `pbr/material.json`, channel roots, color spaces, and logical-to-
  physical resource bindings; generic material descriptors remain available as
  the fallback. `createUrrfVsrArtAssetSpatialImportBinding` additionally
  connects the particle, SDF, voxel, point-cloud, Gaussian, neural-field, and
  curve candidate lowerers to the handler output; material remains a
  candidate-only material package, not a GPU-rendered scene.

The bridge keeps responsibilities separate: URRF/LWR selects components,
rehashes bytes, records coverage and execution receipts; VSR interprets the
representation. The registry and all results remain candidate-only and cannot
write RNCS authoritative state. The fixed neural-field, Gaussian, SDF, voxel,
curve, and point-cloud profiles are bounded CPU candidates; this package does
not prove arbitrary model training, GPU-native rendering, target-device
performance, or AAA art direction.

From the RNCS workspace root, run `npm run verify:vfx-webgpu-offscreen` with
Python Playwright and a WebGPU-capable Chromium. The command compares the
browser receipts against the Node frame plans and verifies read-back pixels
for all four RAGF VFX representations. It writes the receipts and PNGs to
`artifacts/vfx-webgpu/`.

`projectUrrfVsrVfxEventFrame({providerResult, event, worldTime})` verifies the
reference bundle and projects every representation declared by its effect
graph. The RNCS event must reference the asset, and the sampled world time
must share its world, epoch, and simulation rate. The receipt binds the event,
clock, graph, individual projections, and composed scene. It records elapsed
time as an integer step index and frequency. Validation and projection failures
leave the event and any previously delivered frame available to the caller.

Register `createWorldBodyVfxDeliveryProvider({ir, resolve, present})` as the
`visual` provider on a World Body event runtime and call `dispatchTickAsync()`.
The route target is the RAGF asset ID. Set the authored event's `exactlyOnceKey`
to the committed RNCS `event_root` and its `sourceAuthorityRoot` to that
event's `next_state_root`. The resolver supplies `providerResult`, `event`, and
`worldTime`. The runtime records the candidate frame's receipt root once
`present` completes. A presenter can return `false` to decline delivery.
