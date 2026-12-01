import { minimalWorldBodyIR } from '../../world-body-ir/examples/minimal-world-body.mjs';
import { rsrWorldConfig } from '../../world-body-codegen/examples/generated/minimal/rsr-world-config.generated.mjs';
import {
  applyWorldBodyVisualBindings,
  visualBindings,
} from '../../world-body-codegen/examples/generated/minimal/vsr-bindings.generated.mjs';
import { bindAuthoritativeFrame } from '../../world-body-codegen/examples/generated/minimal/temporal-network.generated.mjs';
import { createWorldBodyWebGpuFixture, runWorldBodyProductionDifferential } from '../src/production-differential.mjs';

const input = {
  ir: minimalWorldBodyIR,
  rsrWorldConfig,
  applyWorldBodyVisualBindings,
  visualBindings,
  bindAuthoritativeFrame,
};

if (process.argv.includes('--webgpu-fixture')) {
  process.stdout.write(`${JSON.stringify(createWorldBodyWebGpuFixture(input, 'entity:hero'))}\n`);
} else {
  const report = runWorldBodyProductionDifferential(input);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (report.status !== 'PASS') process.exitCode = 1;
}
