import test from 'node:test';
import assert from 'node:assert/strict';
import {createSpatialShowcaseScene,verifySpatialFrame} from '../../../packages/world/visual-state-runtime/dist/packages/spatial-reality-3d/src/index.js';
import {createSpatialPresentationCandidate,createSpatialSequenceAnimationPlayback,createSpatialSequenceFrameProjection,verifySpatialPresentationCandidate,verifySpatialSequenceAnimationPlayback,verifySpatialSequenceFrameProjection} from '../src/presentation-candidate.mjs';
import {compileBoundPresentationScene} from '../src/runtime-evidence.mjs';
import {normalizeSequence,evaluateSequence} from '@taowind/reality-studio-native';
import {createAudioTargetProfile} from '@taowind/audio-target-runtime';
import {seal} from '../src/canonical.mjs';
import {createSpatialSequenceCameraPlayback, selectSequenceCameraCut, verifySpatialSequenceCameraPlayback} from '../src/sequence-camera-playback.mjs';
import {assertSequenceAudioTargetManifest,createSpatialSequenceAudioPlayback,verifySpatialSequenceAudioPlayback} from '../src/sequence-audio-playback.mjs';

test('Reality Build binds external VSR presentation scene to authoritative RSR body',()=>{
  const scene=createSpatialShowcaseScene();
  const node=scene.nodes[0];
  assert.ok(node?.id);
  const project={spatial3d:{
    presentation_scene:scene,
    presentation_source_root:'dwac:test:external-vsr-scene',
    presentation_bindings:[{body_id:'avatar',node_id:node.id,position_scale:1000}],
    editor:{viewport:{width:640,height:360,quality_tier:'quality'}}
  }};
  const snapshot={bodies:[{id:'avatar',position:{x:1500,y:2500,z:-500},rotationDeg:{x:0,y:90000,z:0}}]};
  const result=compileBoundPresentationScene(project,snapshot,null,null);
  assert.equal(result.bound,true);
  assert.equal(result.binding_count,1);
  assert.equal(result.source_root,'dwac:test:external-vsr-scene');
  const bound=result.scene.nodes.find(item=>item.id===node.id);
  assert.deepEqual(bound.transform.translation,[1.5,2.5,-0.5]);
  assert.deepEqual(bound.transform.rotationEulerDeg,[0,90,0]);
  assert.equal(verifySpatialFrame(result.frame_plan).ok,true);
  assert.ok(result.frame_plan.frameRoot);
});

test('Reality Build preserves legacy spatial projection when no presentation scene is bound',()=>{
  const fallbackScene={sceneId:'fallback'};
  const fallbackFrame={frameRoot:'fallback-frame'};
  const result=compileBoundPresentationScene({spatial3d:{}},{bodies:[]},fallbackScene,fallbackFrame);
  assert.equal(result.bound,false);
  assert.equal(result.scene,fallbackScene);
  assert.equal(result.frame_plan,fallbackFrame);
});

test('Reality Build lowers candidate animation on the authoritative spatial tick',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[{id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]}];
  const candidate=createSpatialPresentationCandidate({
    projectRoot:'project-root:animation-candidate',
    scene,
    source:{kind:'vsr-animation-target-lowering',scene_id:scene.sceneId},
    animationPolicy:{clip_id:'candidate:walk',tick_hz:60,speed:1,phase_seconds:0,loop:true},
  });
  const project={spatial3d:{editor:{viewport:{width:640,height:360,quality_tier:'quality'}}}};
  const initial=compileBoundPresentationScene(project,{tick:0,bodies:[]},null,null,candidate);
  const advanced=compileBoundPresentationScene(project,{tick:15,bodies:[]},null,null,candidate);
  assert.equal(initial.bound,true);
  assert.equal(initial.animation_options.animation.timeSeconds,0);
  assert.equal(advanced.animation_options.animation.timeSeconds,.25);
  assert.equal(initial.frame_plan.stats.animationClipCount,1);
  assert.equal(initial.frame_plan.sourceRealityRoot,advanced.frame_plan.sourceRealityRoot);
  assert.notEqual(initial.frame_plan.animationRoot,advanced.frame_plan.animationRoot);
  assert.notEqual(initial.frame_plan.frameRoot,advanced.frame_plan.frameRoot);
  assert.equal(advanced.animation_policy.clip_id,'candidate:walk');
});

test('Reality Build rejects animation policies that cannot be lowered deterministically',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[{id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]}];
  const base={projectRoot:'project-root:animation-negative',scene,source:{kind:'vsr-animation-target-lowering',scene_id:scene.sceneId}};
  assert.throws(()=>createSpatialPresentationCandidate({...base,animationPolicy:{mode:'wall-clock',clip_id:'candidate:walk'}}),error=>error?.code==='REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_MODE_UNSUPPORTED');
  assert.throws(()=>createSpatialPresentationCandidate({...base,animationPolicy:{clip_id:'candidate:missing'}}),error=>error?.code==='REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_CLIP_MISSING');
});

test('Reality Build lowers VSR animation layers through the same fixed Tick',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[
    {id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]},
    {id:'candidate:offset',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[0,0,.5]]}]}
  ];
  const candidate=createSpatialPresentationCandidate({
    projectRoot:'project-root:animation-layers',scene,
    source:{kind:'vsr-animation-layer-lowering',scene_id:scene.sceneId},
    animationPolicy:{selection:'layers',tick_hz:60,speed:1,phase_seconds:0,loop:true,layers:[
      {clip_id:'candidate:walk',weight:.5,mode:'override'},
      {clip_id:'candidate:offset',weight:1,mode:'additive'}
    ]}
  });
  const project={spatial3d:{editor:{viewport:{width:640,height:360,quality_tier:'quality'}}}};
  const initial=compileBoundPresentationScene(project,{tick:0,bodies:[]},null,null,candidate);
  const advanced=compileBoundPresentationScene(project,{tick:15,bodies:[]},null,null,candidate);
  assert.equal(initial.animation_options.animationLayers.length,2);
  assert.equal(initial.animation_options.animationLayers[0].timeSeconds,0);
  assert.equal(advanced.animation_options.animationLayers[0].timeSeconds,.25);
  assert.equal(initial.frame_plan.stats.animationClipCount,2);
  assert.equal(initial.frame_plan.sourceRealityRoot,advanced.frame_plan.sourceRealityRoot);
  assert.notEqual(initial.frame_plan.animationRoot,advanced.frame_plan.animationRoot);
  assert.equal(advanced.animation_policy.selection,'layers');
});

test('Reality Build lowers a VSR animation graph and transition through the same fixed Tick',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[
    {id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]},
    {id:'candidate:run',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[1,0,0]]}]}
  ];
  const candidate=createSpatialPresentationCandidate({
    projectRoot:'project-root:animation-graph',scene,
    source:{kind:'vsr-animation-graph-lowering',scene_id:scene.sceneId},
    animationPolicy:{selection:'graph',tick_hz:60,speed:1,phase_seconds:0,loop:true,state_id:'run',graph:{initial_state:'walk',states:[
      {id:'walk',clip_id:'candidate:walk',speed:1},
      {id:'run',clip_id:'candidate:run',speed:1.5}
    ]},transition:{from_state_id:'walk',to_state_id:'run',progress:.25}}
  });
  const project={spatial3d:{editor:{viewport:{width:640,height:360,quality_tier:'quality'}}}};
  const initial=compileBoundPresentationScene(project,{tick:0,bodies:[]},null,null,candidate);
  const advanced=compileBoundPresentationScene(project,{tick:15,bodies:[]},null,null,candidate);
  assert.equal(initial.animation_options.animationGraph.stateId,'run');
  assert.equal(initial.animation_options.animationGraph.transition.progress,.25);
  assert.equal(initial.animation_options.animationGraph.timeSeconds,0);
  assert.equal(advanced.animation_options.animationGraph.timeSeconds,.25);
  assert.equal(initial.frame_plan.stats.animationClipCount,2);
  assert.equal(initial.frame_plan.sourceRealityRoot,advanced.frame_plan.sourceRealityRoot);
  assert.notEqual(initial.frame_plan.animationRoot,advanced.frame_plan.animationRoot);
  assert.equal(advanced.animation_policy.selection,'graph');
});

test('Reality Build rejects malformed VSR layer and graph policies before lowering',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[{id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]}];
  const base={projectRoot:'project-root:animation-structured-negative',scene,source:{kind:'vsr-animation-structured-negative',scene_id:scene.sceneId}};
  assert.throws(()=>createSpatialPresentationCandidate({...base,animationPolicy:{selection:'layers',layers:[{clip_id:'candidate:walk',weight:2}]}}),error=>error?.code==='REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_LAYER_WEIGHT_INVALID');
  assert.throws(()=>createSpatialPresentationCandidate({...base,animationPolicy:{selection:'graph',graph:{initial_state:'missing',states:[{id:'walk',clip_id:'candidate:walk'}]}}}),error=>error?.code==='REALITY_BUILD_SPATIAL_PRESENTATION_ANIMATION_GRAPH_INITIAL_STATE_INVALID');
});

test('Reality Build lowers a Studio evaluated Sequence frame through an explicit VSR binding',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[{id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]}];
  const sequence=normalizeSequence({sequence_id:'sequence:build-projection',fps:60,duration:1,tracks:[{track_id:'track:animation',type:'animation',clips:[{clip_id:'candidate:walk',start:0,duration:1,payload:{source:'studio-authored'}}]}]});
  const frame=evaluateSequence(sequence,.25,{previousTime:0});
  const projection=createSpatialSequenceFrameProjection({scene,sequence,frame,animationBindings:[{track_id:'track:animation',clip_id:'candidate:walk',node_ids:[node.id],weight:1,mode:'override',loop:true}]});
  const candidate=createSpatialPresentationCandidate({projectRoot:'project-root:sequence-frame',scene,source:{kind:'studio-sequence-frame-projection',sequence_id:sequence.sequence_id},sequenceFrameProjection:projection});
  const project={spatial3d:{editor:{viewport:{width:640,height:360,quality_tier:'quality'}}}};
  const result=compileBoundPresentationScene(project,{tick:0,bodies:[]},null,null,candidate);
  assert.equal(verifySpatialPresentationCandidate(candidate,{projectRoot:'project-root:sequence-frame'}),true);
  assert.equal(result.sequence_frame_projection.frame.frame_root,frame.frame_root);
  assert.equal(result.animation_options.animationLayers[0].timeSeconds,.25);
  assert.equal(result.animation_options.animationLayers[0].clipId,'candidate:walk');
  assert.equal(result.frame_plan.stats.animationClipCount,1);
  assert.ok(result.frame_plan.sourceRealityRoot);
  assert.ok(result.frame_plan.animationRoot);
  const nonCanonicalProjection={...projection,animation_layers:[{...projection.animation_layers[0],weight:'1'}]};
  assert.equal(verifySpatialSequenceFrameProjection(nonCanonicalProjection,scene),false);
});

test('Reality Build rejects ambiguous Sequence ownership and missing explicit VSR bindings',()=>{
  const scene=structuredClone(createSpatialShowcaseScene()),node=scene.nodes.find(entry=>entry.meshId);
  assert.ok(node?.id);
  scene.animations=[{id:'candidate:walk',duration:1,channels:[{nodeId:node.id,path:'translation',times:[0,1],values:[[0,0,0],[.5,0,0]]}]}];
  const sequence=normalizeSequence({sequence_id:'sequence:negative',fps:60,duration:1,tracks:[{track_id:'track:animation',type:'animation',clips:[{clip_id:'candidate:walk',start:0,duration:1,payload:{}}]}]});
  const frame=evaluateSequence(sequence,.25);
  assert.throws(()=>createSpatialSequenceFrameProjection({scene,sequence,frame}),error=>error?.code==='REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_MISSING');
  const projection=createSpatialSequenceFrameProjection({scene,sequence,frame,animationBindings:[{track_id:'track:animation',clip_id:'candidate:walk',node_ids:[node.id]}]});
  assert.throws(()=>createSpatialPresentationCandidate({projectRoot:'project-root:sequence-conflict',scene,source:{kind:'sequence-conflict'},animationPolicy:{clip_id:'candidate:walk'},sequenceFrameProjection:projection}),error=>error?.code==='REALITY_BUILD_PRESENTATION_ANIMATION_OWNER_CONFLICT');
});

test('a Studio animation clip can bind a differently named VSR animation', () => {
  const scene = createSpatialShowcaseScene();
  const node = scene.nodes.find(entry => entry.meshId);
  scene.animations = [{id: 'vsr:walk', duration: 1, channels: [{
    nodeId: node.id, path: 'translation', times: [0, 1], values: [[0, 0, 0], [.5, 0, 0]],
  }]}];
  const sequence = normalizeSequence({sequence_id: 'sequence:cast', duration: 1, tracks: [{
    track_id: 'track:cast', type: 'animation', clips: [{clip_id: 'actor:enter', start: .25, duration: .5}],
  }]});
  const frame = evaluateSequence(sequence, .5);
  const projection = createSpatialSequenceFrameProjection({scene, sequence, frame, animationBindings: [{
    track_id: 'track:cast', sequence_clip_id: 'actor:enter', clip_id: 'vsr:walk', node_ids: [node.id],
  }]});
  const candidate = createSpatialPresentationCandidate({projectRoot: 'project:cast', scene, source: {kind: 'studio-sequence'}, sequenceFrameProjection: projection});
  const compiled = compileBoundPresentationScene({}, {tick: 0, bodies: []}, null, null, candidate);
  assert.equal(compiled.animation_options.animationLayers[0].clipId, 'vsr:walk');
  assert.equal(compiled.animation_options.animationLayers[0].timeSeconds, .25);
  assert.equal(projection.animation_layers[0].sequence_clip_id, 'actor:enter');
  const wrongClip = {...projection.animation_layers[0], sequence_clip_id: 'actor:exit'};
  assert.equal(verifySpatialSequenceFrameProjection(seal({...projection, animation_layers: [wrongClip]}, 'projection_root'), scene), false);
  const wrongTime = {...projection.animation_layers[0], time_seconds: .3};
  assert.equal(verifySpatialSequenceFrameProjection(seal({...projection, animation_layers: [wrongTime]}, 'projection_root'), scene), false);
});

test('Reality Build lowers a Studio camera cut through an explicit VSR camera binding',()=>{
  const scene=structuredClone(createSpatialShowcaseScene());
  scene.cameras.push({id:'camera:alternate',projection:'perspective',fovYDeg:42,near:.1,far:100,transform:{translation:[2,2,4],rotationEulerDeg:[-10,18,0]}});
  const sequence=normalizeSequence({sequence_id:'sequence:camera-projection',fps:60,duration:2,tracks:[{track_id:'track:camera',type:'camera',clips:[{clip_id:'camera:alternate-shot',start:0,duration:2,payload:{kind:'camera-cut',camera_id:'camera:alternate'}}]}]});
  const frame=evaluateSequence(sequence,.25,{previousTime:0});
  const projection=createSpatialSequenceFrameProjection({scene,sequence,frame,cameraBindings:[{track_id:'track:camera',clip_id:'camera:alternate-shot',camera_id:'camera:alternate'}]});
  const candidate=createSpatialPresentationCandidate({projectRoot:'project-root:camera-frame',scene,source:{kind:'studio-sequence-camera-projection',sequence_id:sequence.sequence_id},sequenceFrameProjection:projection});
  const result=compileBoundPresentationScene({spatial3d:{editor:{viewport:{width:640,height:360,quality_tier:'quality'}}}},{tick:0,bodies:[]},null,null,candidate);
  assert.equal(verifySpatialPresentationCandidate(candidate,{projectRoot:'project-root:camera-frame'}),true);
  assert.equal(projection.camera_binding.camera_id,'camera:alternate');
  assert.equal(result.scene.activeCameraId,'camera:alternate');
  assert.equal(result.frame_plan.camera.id,'camera:alternate');
  assert.equal(result.sequence_frame_projection.camera_binding.track_id,'track:camera');
});

test('a packaged Sequence projection binds the authored timeline and the Studio frame receipts', () => {
  const scene = createSpatialShowcaseScene();
  const cameraId = scene.cameras[0].id;
  const sequence = normalizeSequence({sequence_id: 'sequence:rooted-camera', fps: 60, duration: 2, tracks: [{
    track_id: 'track:camera', type: 'camera', clips: [{clip_id: 'shot', start: 0, duration: 2, payload: {camera_id: cameraId}}],
  }, {
    track_id: 'track:behavior', type: 'behavior', clips: [{clip_id: 'event', start: .25, duration: 0, payload: {event_id: 'advance'}}],
  }]});
  const frame = evaluateSequence(sequence, .5, {previousTime: .1});
  assert.deepEqual(frame.fired.map(clip => clip.clip_id), ['event']);
  const options = {scene, sequence, frame, cameraBindings: [{track_id: 'track:camera', clip_id: 'shot', camera_id: cameraId}]};
  const changedSequence = normalizeSequence({...sequence, duration: 3});
  assert.throws(() => createSpatialSequenceFrameProjection({...options, sequence: changedSequence}), {code: 'REALITY_BUILD_SEQUENCE_FRAME_SOURCE_MISMATCH'});

  const projection = createSpatialSequenceFrameProjection(options);
  assert.equal(verifySpatialSequenceFrameProjection(projection, scene), true);
  const inconsistent = seal({...projection, frame: {...frame, presentation_root: '0'.repeat(64)}}, 'projection_root');
  assert.equal(verifySpatialSequenceFrameProjection(inconsistent, scene), false);
});

test('Studio camera cuts select the same VSR camera at fixed ticks and return to the scene camera between clips', () => {
  const scene = createSpatialShowcaseScene();
  const defaultCameraId = scene.activeCameraId;
  const template = scene.cameras.find(camera => camera.id === defaultCameraId);
  scene.cameras.push({...template, id: 'camera:left'}, {...template, id: 'camera:right'});
  const sequence = normalizeSequence({ sequence_id: 'sequence:fixed-camera-cuts', duration: .3, tracks: [{
    track_id: 'camera-track', type: 'camera', clips: [
      {clip_id: 'left', start: 0, duration: .1, payload: {camera_id: 'camera:left'}},
      {clip_id: 'right', start: .15, duration: .12, payload: {camera_id: 'camera:right'}},
    ],
  }] });
  const playback = createSpatialSequenceCameraPlayback({ scene, sequence });
  assert.equal(verifySpatialSequenceCameraPlayback(playback, scene), true);
  const {studio_sequence: studioSequence, ...playbackPayload} = playback;
  const firstCut = playback.cuts[0];
  for (const forgedCut of [
    {...firstCut, authority_events: []},
    {...firstCut, camera_binding: {...firstCut.camera_binding, camera_id: 'camera:right'}},
    {...firstCut, studio_frame_root: 'a'.repeat(64)},
  ]) {
    const resealed = seal({...playbackPayload, cuts: [forgedCut, ...playback.cuts.slice(1)]}, 'playback_root');
    assert.equal(verifySpatialSequenceCameraPlayback({...resealed, studio_sequence: studioSequence}, scene), false);
  }
  assert.equal(verifySpatialSequenceCameraPlayback({...playback, duration_seconds: .3 - 1e-10}, scene), false);
  assert.throws(() => selectSequenceCameraCut(playback, .5), /SEQUENCE_PLAYBACK_TICK_INVALID/);
  assert.deepEqual(playback.cuts.map(cut => [cut.tick, cut.camera_binding?.camera_id ?? null]), [
    [0, 'camera:left'], [7, null], [9, 'camera:right'], [17, null],
  ]);
  for (const cut of playback.cuts) {
    const time = cut.tick / playback.step_hz;
    assert.equal(cut.studio_frame_root, evaluateSequence(sequence, time, {previousTime: time}).frame_root);
  }
  const candidate = createSpatialPresentationCandidate({projectRoot: 'project:camera-playback', scene, source: {kind: 'studio-sequence'}, sequenceCameraPlayback: playback});
  assert.equal(verifySpatialPresentationCandidate(JSON.parse(JSON.stringify(candidate))), true);
  for (const [tick, cameraId] of [[0, 'camera:left'], [6, 'camera:left'], [7, defaultCameraId], [9, 'camera:right'], [16, 'camera:right'], [17, defaultCameraId], [25, defaultCameraId]]) {
    const compiled = compileBoundPresentationScene({}, {tick, stepHz: 60, bodies: []}, null, null, candidate);
    assert.equal(compiled.frame_plan.camera.id, cameraId);
    assert.equal(compiled.sequence_camera_cut, selectSequenceCameraCut(compiled.sequence_camera_playback, tick));
  }
  assert.throws(() => compileBoundPresentationScene({}, {tick: 0, stepHz: 30, bodies: []}, null, null, candidate), /SEQUENCE_CAMERA_PLAYBACK_CLOCK_MISMATCH/);

  const overlap = structuredClone(sequence);
  overlap.tracks[0].clips[1].start = .1;
  assert.throws(() => createSpatialSequenceCameraPlayback({scene, sequence: normalizeSequence(overlap)}), {code: 'SEQUENCE_CAMERA_PLAYBACK_AMBIGUOUS'});
});

test('a camera clip active through the Sequence endpoint releases the camera on the next fixed tick', () => {
  const scene = createSpatialShowcaseScene();
  const defaultCameraId = scene.activeCameraId;
  const shot = {...scene.cameras.find(camera => camera.id === defaultCameraId), id: 'camera:shot'};
  scene.cameras.push(shot);
  for (const duration of [.3, .305]) {
    const sequence = normalizeSequence({sequence_id: 'sequence:last-shot', duration, tracks: [{
      type: 'camera', clips: [{start: 0, duration, payload: {camera_id: shot.id}}],
    }]});
    const playback = createSpatialSequenceCameraPlayback({scene, sequence});
    const candidate = createSpatialPresentationCandidate({projectRoot: 'project:last-shot', scene, source: {kind: 'studio-sequence'}, sequenceCameraPlayback: playback});
    const visible = tick => compileBoundPresentationScene({}, {tick, stepHz: 60, bodies: []}, null, null, candidate);
    assert.equal(visible(18).frame_plan.camera.id, shot.id);
    assert.equal(visible(19).frame_plan.camera.id, defaultCameraId);
    assert.equal(visible(19).sequence_camera_cut, null);
  }
});

test('authored camera translation and projection interpolate at fixed ticks and release the base camera', () => {
  const scene = createSpatialShowcaseScene();
  const baseCamera = structuredClone(scene.cameras[0]);
  const frameKeys = (start, end) => [{time_seconds: 0, value: start}, {time_seconds: .2, value: end}];
  const cameraMotion = {translation: frameKeys([0, 2, 6], [3, 1, 5]), fov_y_degrees: frameKeys(45, 75)};
  const raw = {sequence_id: 'sequence:camera-motion', duration: .4, tracks: [{
    track_id: 'camera', type: 'camera', clips: [{clip_id: 'travel', start: .075, duration: .2,
      payload: {camera_id: baseCamera.id, camera_motion: cameraMotion}}],
  }]};
  const sequence = normalizeSequence(raw);
  const playback = createSpatialSequenceCameraPlayback({scene, sequence});
  assert.deepEqual(playback.cuts.map(cut => [cut.tick, cut.camera_binding?.clip_id ?? null]), [[0, null], [5, 'travel'], [17, null]]);
  const candidate = createSpatialPresentationCandidate({projectRoot: 'project:camera-motion', scene, source: {kind: 'studio-sequence'}, sequenceCameraPlayback: playback});
  assert.equal(verifySpatialPresentationCandidate(JSON.parse(JSON.stringify(candidate))),true);
  const compile = tick => compileBoundPresentationScene({}, {tick, stepHz: 60, bodies: []}, null, null, candidate);
  for (const tick of [4, 5, 10, 16, 17, 30]) {
    const actual = compile(tick);
    const camera = actual.scene.cameras[0];
    assert.equal(actual.frame_plan.camera.id, baseCamera.id);
    const frame = evaluateSequence(sequence, tick / 60, {previousTime: tick / 60});
    const clip = frame.presentation_state[0];
    if (!clip) {
      assert.deepEqual(camera, baseCamera);
      continue;
    }
    const progress = clip.local_time / .2;
    const translation = [3 * progress, 2 - progress, 6 - progress];
    for (let axis = 0; axis < 3; axis++) assert.ok(Math.abs(camera.transform.translation[axis] - translation[axis]) < 1e-12);
    assert.ok(Math.abs(camera.fovYDeg - (45 + 30 * progress)) < 1e-12);
  }
  assert.notEqual(compile(5).frame_plan.frameRoot, compile(10).frame_plan.frameRoot);
  assert.deepEqual(scene.cameras[0], baseCamera);
  const orthographic = {...scene, cameras: [{...baseCamera, projection: 'orthographic', orthoHeight: 6}]};
  assert.throws(() => createSpatialSequenceCameraPlayback({scene: orthographic, sequence}), {code: 'SEQUENCE_CAMERA_MOTION_PROJECTION_MISMATCH'});
  raw.tracks[0].clips[0].payload.camera_motion = {ortho_height: frameKeys(4, 8)};
  assert.equal(verifySpatialSequenceCameraPlayback(createSpatialSequenceCameraPlayback({scene: orthographic, sequence: normalizeSequence(raw)}), orthographic), true);
  raw.tracks[0].clips[0].payload.camera_motion.ortho_height.reverse();
  assert.throws(() => createSpatialSequenceCameraPlayback({scene: orthographic, sequence: normalizeSequence(raw)}), {code: 'SEQUENCE_CAMERA_MOTION_TIME_INVALID'});
});

test('Studio playback matches independently evaluated layers across overlap, gaps and sequence endpoints', () => {
  const scene = createSpatialShowcaseScene();
  const node = scene.nodes.find(entry => entry.meshId);
  const shot = {...scene.cameras[0], id: 'camera:shot'};
  scene.cameras.push(shot);
  scene.animations = [['vsr:travel', 'translation', [[0, 0, 0], [2, 0, 0]]], ['vsr:rise', 'translation', [[0, 0, 0], [0, 2, 0]]]]
    .map(([id, path, values]) => ({id, duration: 1, channels: [{nodeId: node.id, path, times: [0, 1], values}]}));
  const sequence = normalizeSequence({sequence_id: 'sequence:animate', duration: .45, tracks: [
    {track_id: 'camera', type: 'camera', clips: [{clip_id: 'shot', start: .1, duration: .15, payload: {camera_id: shot.id}}]},
    {track_id: 'travel', type: 'animation', clips: [{clip_id: 'enter', start: .1, duration: .2}, {clip_id: 'exit', start: .405, duration: .045}]},
    {track_id: 'rise', type: 'animation', clips: [{clip_id: 'jump', start: .2, duration: .1}]},
  ]});
  const animationBindings = [
    {track_id: 'travel', sequence_clip_id: 'enter', clip_id: 'vsr:travel', loop: false},
    {track_id: 'travel', sequence_clip_id: 'exit', clip_id: 'vsr:travel', loop: false, weight: .5},
    {track_id: 'rise', sequence_clip_id: 'jump', clip_id: 'vsr:rise', mode: 'additive', weight: .25, node_ids: [node.id]},
  ];
  const sequenceAnimationPlayback = createSpatialSequenceAnimationPlayback({scene, sequence, animationBindings});
  assert.deepEqual(sequenceAnimationPlayback.cuts.map(cut => [cut.tick, cut.animation_layers.length]), [[0, 0], [6, 1], [12, 2], [19, 0], [25, 1]]);
  assert.equal(verifySpatialSequenceAnimationPlayback(sequenceAnimationPlayback, scene), true);
  const sequenceCameraPlayback = createSpatialSequenceCameraPlayback({scene, sequence});
  const options = {projectRoot: 'project:animate', scene, source: {kind: 'studio-sequence'}};
  const candidate = createSpatialPresentationCandidate({...options, sequenceAnimationPlayback, sequenceCameraPlayback});
  assert.equal(verifySpatialPresentationCandidate(JSON.parse(JSON.stringify(candidate))), true);
  const compile = (value, tick, stepHz = 60) => compileBoundPresentationScene({}, {tick, stepHz, bodies: []}, null, null, value);
  const animatedFrameRoots = new Set();
  for (const tick of [0, 5, 6, 11, 12, 15, 16, 18, 19, 23, 24, 25, 27, 28]) {
    const compiled = compile(candidate, tick);
    const time = tick / 60;
    const frame = evaluateSequence(sequence, time, {previousTime: time});
    if (frame.presentation_state.length) {
      const cameraBindings = frame.presentation_state.some(entry => entry.track_type === 'camera')
        ? [{track_id: 'camera', clip_id: 'shot', camera_id: shot.id}] : [];
      const projection = createSpatialSequenceFrameProjection({scene, sequence, frame, animationBindings, cameraBindings});
      const staticFrame = compile(createSpatialPresentationCandidate({...options, sequenceFrameProjection: projection}), tick);
      assert.deepEqual(compiled.animation_options, staticFrame.animation_options);
      assert.equal(compiled.frame_plan.frameRoot, staticFrame.frame_plan.frameRoot);
      animatedFrameRoots.add(compiled.frame_plan.animationRoot);
    } else {
      assert.deepEqual(compiled.animation_options.animationLayers, []);
      assert.equal(compiled.frame_plan.camera.id, scene.activeCameraId);
    }
  }
  assert.ok(animatedFrameRoots.size > 4);
  assert.throws(() => compile(candidate, 0, 30), /SEQUENCE_CAMERA_PLAYBACK_CLOCK_MISMATCH/);
  assert.throws(() => createSpatialSequenceAnimationPlayback({scene, sequence, animationBindings: animationBindings.slice(1)}), {code: 'REALITY_BUILD_SEQUENCE_ANIMATION_BINDING_MISSING'});
  assert.throws(() => createSpatialPresentationCandidate({...options, sequenceAnimationPlayback, animationPolicy: {clip_id: 'vsr:travel'}}), {code: 'REALITY_BUILD_PRESENTATION_ANIMATION_OWNER_CONFLICT'});
  const unrelatedCamera = createSpatialSequenceCameraPlayback({scene, sequence: normalizeSequence({...sequence, sequence_id: 'sequence:unrelated'})});
  assert.throws(() => createSpatialPresentationCandidate({...options, sequenceAnimationPlayback, sequenceCameraPlayback: unrelatedCamera}), {code: 'SEQUENCE_PLAYBACK_SOURCE_MISMATCH'});
  const forged = structuredClone(sequenceAnimationPlayback);
  forged.cuts[1].animation_layers[0].start_seconds = .09;
  assert.equal(verifySpatialSequenceAnimationPlayback(forged, scene), false);
});

test('Studio cues fire once at their fixed tick and require the explicit baked asset', () => {
  const bytesHash = 'a'.repeat(64);
  const cueBinding = {binding_id: 'binding:entry', cue_id: 'entry', asset_id: 'asset:sound', file_role: 'sfx-wav', asset_sha256: bytesHash};
  const profile = createAudioTargetProfile({bindings: [cueBinding]});
  const sequence = normalizeSequence({sequence_id: 'sequence:cue', duration: .2, tracks: [{
    track_id: 'sounds', type: 'audio', clips: [
      {clip_id: 'intro', start: 0, duration: 0, payload: {cue_id: 'entry', gain: .4}},
      {clip_id: 'echo', start: .075, duration: .1, payload: {cue_id: 'entry', asset_id: 'asset:sound'}},
      {clip_id: 'ending', start: .2, duration: 0, payload: {cue_id: 'entry', gain: .5}},
      {clip_id: 'out-of-range', start: .21, duration: 1, payload: {}},
    ],
  }]});
  const playback = createSpatialSequenceAudioPlayback({sequence, audioTargetProfile: profile});
  assert.deepEqual(playback.events.map(event => [event.tick, event.clip_id, event.gain]), [[0, 'intro', .4], [5, 'echo', 1], [12, 'ending', .5]]);
  assert.equal(new Set(playback.events.map(event => event.event_id)).size, 3);
  assert.equal(verifySpatialSequenceAudioPlayback(JSON.parse(JSON.stringify(playback))), true);
  for (const event of playback.events) {
    const frame = evaluateSequence(sequence, event.tick / 60, {previousTime: event.tick === 0 ? -Infinity : (event.tick - 1) / 60});
    assert.deepEqual(frame.fired.map(clip => clip.clip_id), [event.clip_id]);
    assert.equal(event.studio_frame_root, frame.frame_root);
  }
  const scene = createSpatialShowcaseScene();
  const sequenceCameraPlayback = createSpatialSequenceCameraPlayback({scene, sequence});
  const candidate = createSpatialPresentationCandidate({projectRoot: 'project:cue', scene, source: {kind: 'studio-sequence'},
    sequenceCameraPlayback, sequenceAudioPlayback: playback});
  const runtime = compileBoundPresentationScene({audio_target: profile}, {tick: 0, stepHz: 60, bodies: []}, null, null, candidate);
  assert.deepEqual(runtime.sequence_audio_playback.events, playback.events);
  assert.throws(() => compileBoundPresentationScene({}, {tick: 0, stepHz: 60, bodies: []}, null, null, candidate), /SEQUENCE_AUDIO_PLAYBACK_PROFILE_MISMATCH/);
  const records = {'asset:sound': {files: [{role: 'sfx-wav', mime: 'audio/wav', sha256: bytesHash, store_path: 'assets/cue.wav'}]}};
  assert.doesNotThrow(() => assertSequenceAudioTargetManifest(playback, profile, records));
  assert.throws(() => assertSequenceAudioTargetManifest(playback, profile, {}), {code: 'SEQUENCE_AUDIO_PLAYBACK_TARGET_UNAVAILABLE'});
  assert.throws(() => assertSequenceAudioTargetManifest(playback, createAudioTargetProfile(), records), {code: 'SEQUENCE_AUDIO_PLAYBACK_PROFILE_MISMATCH'});
  const otherAsset = structuredClone(sequence);
  otherAsset.tracks[0].clips[1].payload.asset_id = 'asset:unbound';
  assert.throws(() => createSpatialSequenceAudioPlayback({sequence: normalizeSequence(otherAsset), audioTargetProfile: profile}), {code: 'SEQUENCE_AUDIO_PLAYBACK_ASSET_MISMATCH'});
});
