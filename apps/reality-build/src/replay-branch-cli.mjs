import fs from 'node:fs';
import {parseArgs} from 'node:util';
import {createSpatialReplayBranch} from './rncs-runtime.mjs';

function integer(value, minimum, option) {
  const parsed = Number(value);
  if (!/^(0|[1-9][0-9]*)$/.test(value ?? '') || !Number.isSafeInteger(parsed) || parsed < minimum) {
    throw new Error(`SPATIAL_REPLAY_BRANCH_OPTION_INVALID:${option}`);
  }
  return parsed;
}

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function main() {
  const {values, tokens} = parseArgs({
    tokens:true,
    options:{
      'from-tick':{type:'string'},
      ticks:{type:'string',default:'1'},
      'checkpoint-every':{type:'string',default:'1'},
      commands:{type:'string'},
      archive:{type:'string'},
      'branch-id':{type:'string'},
      help:{type:'boolean'},
    },
  });
  if (tokens.length !== new Set(tokens.map(token => token.name)).size) {
    throw new Error('SPATIAL_REPLAY_BRANCH_OPTION_DUPLICATE');
  }
  if (values.help) {
    console.log('Usage: node branch-replay.mjs --from-tick TICK [--ticks COUNT] [--commands FILE] [--checkpoint-every COUNT] [--archive FILE] [--branch-id ID]');
    return;
  }
  const fromTick = integer(values['from-tick'], 0, 'from-tick');
  const ticks = integer(values.ticks, 1, 'ticks');
  const checkpointEvery = integer(values['checkpoint-every'], 1, 'checkpoint-every');
  const branchId = values['branch-id']?.trim();
  if (branchId === '') throw new Error('SPATIAL_REPLAY_BRANCH_OPTION_INVALID:branch-id');

  const file = values.archive ?? new URL('./spatial-replay-bundle.json', import.meta.url);
  if (values.archive === undefined && !fs.existsSync(file)) throw new Error('SPATIAL_REPLAY_PACKAGED_ARCHIVE_UNAVAILABLE');
  const parent = readJson(file);
  if (values.archive === undefined) {
    const evidence = readJson(new URL('./runtime-evidence.json', import.meta.url));
    if (!evidence.spatial_replay_bundle_root || parent?.bundle_root !== evidence.spatial_replay_bundle_root) {
      throw new Error('SPATIAL_REPLAY_PACKAGED_PARENT_ROOT_MISMATCH');
    }
  }
  const commands = values.commands === undefined ? [] : readJson(values.commands);
  const branch = createSpatialReplayBranch(parent, {fromTick,ticks,checkpointEvery,commands,branchId});
  console.log(JSON.stringify(branch, null, 2));
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
