# RNCS posed garment contact — Humanoit PMC extraction

This opt-in kernel is the independently replayed Humanoit/PMC contact extraction from TaoWind's 2026-12-21 three-project study, not a replacement of the default R9 radial garment renderer. The RNCS adapter prepares a refittable triangle BVH in a posed frame, projects garment vertices, and applies the fold-preserving neighbourhood correction. The PMC-lowered `lift` and `capture` gates replace the corresponding original arithmetic decisions. Body geometry is not edited by projection.

```js
import {preparePosedContact} from './src/contact/index.js';
const contact = preparePosedContact({triangles}, {positions: posedBodyPositions});
contact.project(garmentPositions, contactTriples, 0.002);
```

Coordinates must share a posed frame in metres, with a closed outward-wound body mesh for meaningful inside/outside tests. A prepared handle is for one pose: prepare again after deforming the body. A separate garment buffer and optional contact triples are caller-owned, mutated in place. The API validates shapes, coordinate finiteness, indices and the 0–32 mm clearance range; it cannot certify arbitrary malformed topology or winding. Do not interpret the measured convex-prism fixture as general collision guarantees.

## Provenance and license

- Upstream: `azakhary/humanoit`, commit `b995bd48d308169952dcdb6736ffc3e80d6711f3`, `src/clothing/cloth-contact.js`, `fold-clearance.js`, and the projection portion of `stretch-fit.js`. Upstream code is MIT; see the complete adjacent LICENSE (Avetis Zakharyan and Humanoit contributors). No models, textures, hairstyles or other third-party assets included.
- `cloth-contact.js` and `fold-clearance.js` originate from that source. `project.js` is the PMC adaptation, `gates.js` is the generated scalar logic, `reference.js` is the isolated original projection for regression only and is not imported by the adapter. `index.js` is the RNCS public adapter.
- Gate source: TaoWind PMC-Triad local contracts `lift.rcl` / `capture.rcl` and generated JS in the original lab. This is a bounded execution/contract replay, not a whole-pipeline formal proof.

## Local regression

From RNCS repository root: `node apps/world-factory/characters/tests/posed-contact.mjs`.

12 deformed closed convex prism poses × 512 garment samples. The independent signed-segment oracle finds 2353 initially inside and 2685 below clearance; after contact: 0 inside and 0 below 1.99 mm tolerance, minimum signed clearance 1.990734 mm. The adapted and reference projection plus contact output match exactly; the refitted and rebuilt trees agree in closest distance to 1e-7 m; body buffers remain unchanged and out-of-contact queries remain untouched. Alias, nonfinite and clearance errors are rejected. No default character render path changes.
