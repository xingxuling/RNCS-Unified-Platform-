#!/usr/bin/env node
import fs from 'node:fs';import path from 'node:path';
import {ensureSpatialWorkspace} from '@taowind/reality-studio-native';
import {verifySpatialReplayBundle} from '@taowind/reality-engine-session/spatial-replay';
import {compileProjectRclSpatialLowering} from './runtime-evidence.mjs';
import {compileBuildRclSpatialLowering} from './rcl-spatial-replay.mjs';
import {
  assertProject, BuildError, buildProject, createSpatialPresentationCandidate, createSpatialSequenceAnimationPlayback,
  createSpatialSequenceAudioPlayback, createSpatialSequenceCameraPlayback, doctorReport, inspectBuild,
  normalizeBuildRequest, readJson, SUPPORTED_TARGETS,
} from './index.mjs';
function args(argv){const out={_:[]};for(let i=0;i<argv.length;i++){const a=argv[i];if(a.startsWith('--')){const k=a.slice(2).replaceAll('-','_'),n=argv[i+1];if(!n||n.startsWith('--'))out[k]=true;else{out[k]=n;i++;}}else out._.push(a);}return out;}

function readInput(file, flag) {
  if (typeof file !== 'string' || !file.trim()) throw new BuildError('BUILD_CLI_INPUT_REQUIRED', `Provide a JSON file for ${flag}`);
  return readJson(path.resolve(file));
}

function compileRclSpatialCandidate(options) {
  const usingArchive = options.archive !== undefined;
  if (usingArchive && options.project !== undefined) {
    throw new BuildError('BUILD_RCL_SPATIAL_SOURCE_CONFLICT', 'Choose --project or --archive');
  }
  if (typeof options.source !== 'string' || !options.source.trim()) {
    throw new BuildError('BUILD_CLI_INPUT_REQUIRED', 'Provide an RCL file for --source');
  }
  const source = fs.readFileSync(path.resolve(options.source), 'utf8');
  if (!usingArchive) {
    if (options.sample_tick !== undefined) {
      throw new BuildError('BUILD_RCL_SPATIAL_SAMPLE_REQUIRES_ARCHIVE', '--sample-tick requires --archive');
    }
    return compileProjectRclSpatialLowering(assertProject(readInput(options.project, '--project')), source);
  }
  const tick = Number(options.sample_tick);
  if (typeof options.sample_tick !== 'string' || !/^\d+$/.test(options.sample_tick) || !Number.isSafeInteger(tick)) {
    throw new BuildError('BUILD_RCL_SPATIAL_SAMPLE_TICK_INVALID', 'Provide a nonnegative integer tick for --sample-tick');
  }
  const archive = readInput(options.archive, '--archive');
  const verified = verifySpatialReplayBundle(archive, {sampleTick:tick});
  if (!verified.deterministic) throw new BuildError('BUILD_RCL_SPATIAL_ARCHIVE_INVALID', '', {errors:verified.errors});
  if (!verified.sample) throw new BuildError('BUILD_RCL_SPATIAL_SAMPLE_UNAVAILABLE', '', {tick,reason:verified.sample_error});
  return compileBuildRclSpatialLowering(source, verified.sample.snapshot);
}

function compileSequenceCandidate(options) {
  const project = assertProject(readInput(options.project, '--project'));
  const scene = readInput(options.scene, '--scene');
  const sequence = project.sequencer;
  if (!sequence) throw new BuildError('SEQUENCE_CLI_SOURCE_REQUIRED', 'Save the authored Studio sequence in the project first');
  for (const flag of ['camera', 'audio']) {
    if (options[flag] !== undefined && options[flag] !== true) throw new BuildError('BUILD_CLI_FLAG_INVALID', `--${flag} takes no value`);
  }
  if (!options.camera && !options.audio && options.animation_bindings === undefined) {
    throw new BuildError('SEQUENCE_CLI_TRACKS_REQUIRED', 'Choose --camera, --audio, or --animation-bindings');
  }
  const workspace = ensureSpatialWorkspace(project).spatial3d;
  const stepHz = workspace.worlds[workspace.active_world_id].stepHz;
  const playbackSource = {scene, sequence, stepHz};
  const sequenceCameraPlayback = options.camera ? createSpatialSequenceCameraPlayback(playbackSource) : null;
  const sequenceAnimationPlayback = options.animation_bindings === undefined ? null : createSpatialSequenceAnimationPlayback({
    ...playbackSource, animationBindings: readInput(options.animation_bindings, '--animation-bindings'),
  });
  const sequenceAudioPlayback = options.audio ? createSpatialSequenceAudioPlayback({
    ...playbackSource, audioTargetProfile: project.audio_target,
  }) : null;
  return createSpatialPresentationCandidate({
    projectRoot: project.project_root, scene, source: {kind: 'studio-sequence', sequence_id: sequence.sequence_id},
    sequenceCameraPlayback, sequenceAnimationPlayback, sequenceAudioPlayback,
  });
}

const a=args(process.argv.slice(2)),cmd=a._[0]??'help';
try{
 if(cmd==='build'){
  const config=a.config?readJson(path.resolve(a.config)):{};const targets=a.targets?String(a.targets).split(',').map(x=>x.trim()).filter(Boolean):config.targets;
  const presentationCandidate=a.presentation_candidate===undefined
    ? config.presentation_candidate : readInput(a.presentation_candidate, '--presentation-candidate');
  const rclLowering=a.rcl_spatial_lowering===undefined?config.rcl_spatial_lowering:readInput(a.rcl_spatial_lowering,'--rcl-spatial-lowering');
  const request=normalizeBuildRequest({...config,presentation_candidate:presentationCandidate,rcl_spatial_lowering:rclLowering,project_file:a.project??config.project_file,output_dir:a.out??config.output_dir,targets,mode:a.mode??config.mode,quality_profile:a.quality??config.quality_profile,app:{...(config.app??{}),title:a.title??config.app?.title,app_id:a.app_id??config.app?.app_id,version_name:a.version??config.app?.version_name,version_code:a.version_code?Number(a.version_code):config.app?.version_code}});
  const r=buildProject(request);console.log(JSON.stringify(r,null,2));
 }else if(cmd==='compile-sequence'){console.log(JSON.stringify(compileSequenceCandidate(a),null,2));
 }else if(cmd==='compile-rcl-spatial'){
  console.log(JSON.stringify(await compileRclSpatialCandidate(a),null,2));
 }else if(cmd==='verify'){console.log(JSON.stringify(inspectBuild(path.resolve(a.out??'output/build')),null,2));}
 else if(cmd==='doctor'){console.log(JSON.stringify(doctorReport(),null,2));}
 else if(cmd==='targets'){console.log(JSON.stringify({version:'0.2.0-alpha.1',targets:SUPPORTED_TARGETS},null,2));}
 else if(cmd==='init'){
  const file=path.resolve(a.out??'reality-build.json');const config={project_file:'examples/冰境试炼.unified-project.json',output_dir:'output/release',targets:['web-release','web-single','windows-native','android-project','headless-server','replay-bundle'],mode:'release',quality_profile:'balanced',app:{app_id:'com.taowind.frosttrial',title:'冰境试炼',version_name:'0.2.0',version_code:2,orientation:'landscape',fullscreen:true},policy:{missing_asset:'fallback',embed_assets:true,deterministic:true},build_time:'2026-07-02T00:00:00.000Z'};fs.writeFileSync(file,JSON.stringify(config,null,2)+'\n');console.log(file);
 }else{console.log(`Reality Build Fabric v0.2\n\n  build --project <unified-project.json> --out <dir> --targets ${SUPPORTED_TARGETS.join(',')} [--presentation-candidate <candidate.json>] [--rcl-spatial-lowering <lowering.json>]\n  compile-rcl-spatial --project <unified-project.json> --source <commands.rcl>\n  compile-rcl-spatial --archive <replay.json> --sample-tick <tick> --source <commands.rcl>\n  compile-sequence --project <unified-project.json> --scene <vsr-scene.json> [--camera] [--animation-bindings <bindings.json>] [--audio]\n  verify --out <dir>\n  doctor\n  targets\n  init --out reality-build.json`);}
}catch(e){console.error(JSON.stringify({ok:false,code:e.code??'ERROR',message:e.message,details:e.details??null},null,2));process.exitCode=1;}
