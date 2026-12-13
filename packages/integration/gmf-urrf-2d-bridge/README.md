# Generative Morphogenesis to URRF 2D

`materializeMorphogenesis2D(candidate, options)` verifies the GMF candidate and sends its DVG and PPD projection through the URRF 2D runtime. Pass the RNCS world state root as `stateRoot` (64 hexadecimal characters), the scene bounds, and any available DVG/PPD provider adapters.

```js
import {materializeMorphogenesis2D} from '@taowind/gmf-urrf-2d-bridge';

const {receipt} = await materializeMorphogenesis2D(candidate, {
  stateRoot,
  bounds: [0, 0, 1200, 800],
  resourceBudget: {vector_nodes: 200, points: 4000},
  adapters: {dvg: materializeVectorGraph, ppd: materializePointField}
});
```

The selected GMF complexity state bounds the vector-node and point allocations. Each adapter receives the URRF materialization input, a copy of the verified candidate, the complexity decision, and the candidate's provider hint. It returns a URRF provider result with an `output_root` on success. Missing adapters produce explicit unexecuted layers. The receipt and registered object remain candidate-only and are bound to the supplied world state and GMF candidate roots.

Run `npm test --workspace @taowind/gmf-urrf-2d-bridge` from the repository root.
