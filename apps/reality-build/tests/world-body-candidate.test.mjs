import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { Script } from 'node:vm';
import { createStudioNetworkWorld } from '../../../examples/studio-authored-network-world-v03/project.mjs';
import {
  compileStudioWorldBodyCandidate,
} from '@taowind/world-body-studio-bridge';
import {
  createWorldBodyRealityBuildPresentationCandidate,
  verifyWorldBodyBuildPresentationCandidate,
} from '../src/world-body-candidate.mjs';
import { createWorldBodyEventRuntime } from '@taowind/world-body-ir/event-runtime';
import { semanticHash } from '@taowind/world-body-ir';
import { buildProject, verifyBuild } from '../src/builder.mjs';
import { readJson } from '../src/canonical.mjs';

test('Reality Build consumes the same World Body candidate through its existing presentation binding seam', () => {
  const { session, compilation: networkCompilation } = createStudioNetworkWorld();
  const candidate = compileStudioWorldBodyCandidate(session.project, { networkCompilation });
  const presentationCandidate = createWorldBodyRealityBuildPresentationCandidate({
    project: session.project,
    candidate,
    presentationScene: session.exportArtifacts().spatial_scene,
  });
  assert.equal(verifyWorldBodyBuildPresentationCandidate(presentationCandidate), true);
  assert.equal(presentationCandidate.presentation.bindings.length, 6);
  assert.equal(presentationCandidate.presentation.unmapped_bodies.length, 0);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'reality-build-world-body-'));
  const projectFile = path.join(directory, 'candidate-project.json');
  const outputDir = path.join(directory, 'output');
  fs.writeFileSync(projectFile, `${JSON.stringify(session.project)}\n`);
  const build = buildProject({
    project_file: projectFile,
    output_dir: outputDir,
    targets: ['web-release'],
    app: { app_id: 'com.taowind.worldbodybuild', title: 'World Body Build Candidate', version_name: '0.1.0', version_code: 1 },
    build_time: '2026-09-10T00:00:00.000Z',
    runtime_trace: [{}, {}],
    spatial_trace: [],
    presentation_candidate: presentationCandidate,
  });
  const evidence = readJson(path.join(outputDir, 'runtime-evidence.json'));
  assert.equal(build.verification.valid, true);
  assert.equal(verifyBuild(outputDir).valid, true);
  assert.equal(evidence.presentation_scene_bound, true);
  assert.equal(evidence.presentation_scene_source_root, presentationCandidate.presentation.presentation_source_root);
  assert.equal(evidence.presentation_binding_count, 6);
  assert.ok(evidence.presentation_scene_frame_root);
});

test('Reality Build candidate binding fails closed when a World Body has no presentation node', () => {
  const { session, compilation: networkCompilation } = createStudioNetworkWorld();
  const candidate = compileStudioWorldBodyCandidate(session.project, { networkCompilation });
  const scene = session.exportArtifacts().spatial_scene;
  scene.nodes = scene.nodes.filter(node => node.id !== 'body:orb');
  assert.throws(
    () => createWorldBodyRealityBuildPresentationCandidate({ project: session.project, candidate, presentationScene: scene }),
    error => error.code === 'REALITY_BUILD_WORLD_BODY_PRESENTATION_UNMAPPED',
  );
});

test('Reality Build carries explicit World Body event delivery into the candidate runtime boundary', () => {
  const { session, compilation: networkCompilation } = createStudioNetworkWorld();
  const event = {
    id: 'event:studio:contact:1:0',
    source: 'interaction',
    kind: 'contact-begin',
    tick: 1,
    sequence: 0,
    sourceAuthorityRoot: session.project.project_root,
    exactlyOnceKey: `${session.project.project_root}:1:0`,
    routes: [{ id: 'route:audio:hero-contact', consumer: 'audio', target: 'audio:hero-contact' }],
  };
  const candidate = compileStudioWorldBodyCandidate(session.project, { networkCompilation, events: [event] });
  const eventRuntime = createWorldBodyEventRuntime({ ir: candidate.worldBody.ir });
  assert.equal(eventRuntime.dispatchTick(1).receipts[0].status, 'blocked-provider');
  eventRuntime.setProvider('audio', { providerId: 'test-audio-provider', deliver: () => ({ status: 'delivered' }) });
  assert.equal(eventRuntime.dispatchTick(1).receipts[0].status, 'delivered');
  assert.equal(eventRuntime.dispatchTick(1).receipts[0].status, 'duplicate-suppressed');

  const presentationCandidate = createWorldBodyRealityBuildPresentationCandidate({
    project: session.project,
    candidate,
    presentationScene: session.exportArtifacts().spatial_scene,
  });
  assert.equal(verifyWorldBodyBuildPresentationCandidate(presentationCandidate), true);
  assert.equal(presentationCandidate.presentation.event_delivery_plan.deliveries.length, 1);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'reality-build-world-body-events-'));
  const projectFile = path.join(directory, 'candidate-project.json');
  const outputDir = path.join(directory, 'output');
  fs.writeFileSync(projectFile, `${JSON.stringify(session.project)}\n`);
  const buildInput = {
    project_file: projectFile,
    output_dir: outputDir,
    targets: ['web-release'],
    app: { app_id: 'com.taowind.worldbodyevents', title: 'World Body Event Build Candidate', version_name: '0.1.0', version_code: 1 },
    build_time: '2026-09-10T00:00:00.000Z',
    runtime_trace: [{}, {}],
    spatial_trace: [],
    presentation_candidate: presentationCandidate,
  };
  const build = buildProject(buildInput);
  const evidence = readJson(path.join(outputDir, 'runtime-evidence.json'));
  const browserData = fs.readFileSync(path.join(outputDir, 'web-release', 'build-data.js'), 'utf8');
  const browserRuntime = fs.readFileSync(path.join(outputDir, 'web-release', 'game.js'), 'utf8');
  assert.equal(build.verification.valid, true);
  assert.equal(verifyBuild(outputDir).valid, true);
  assert.equal(evidence.presentation_event_delivery_count, 1);
  assert.ok(evidence.presentation_event_delivery_plan_root);
  assert.deepEqual(evidence.presentation_event_consumer_counts, { audio: 1 });
  assert.match(browserData, /world_body_event_delivery_plan/);
  assert.match(browserRuntime, /dispatchWorldBodyEventTick/);
  assert.match(browserRuntime, /retryWorldBodyEventTick/);

  const project = structuredClone(session.project);
  const plan = presentationCandidate.presentation.event_delivery_plan;
  project.spatial3d.event_delivery_plan = plan;
  fs.writeFileSync(projectFile, JSON.stringify(project));
  const embeddedOutput = path.join(directory, 'embedded-output');
  const embeddedInput = {...buildInput, presentation_candidate: undefined, output_dir: embeddedOutput};
  const embeddedBuild = buildProject(embeddedInput);
  assert.equal(readJson(path.join(embeddedOutput, 'runtime-evidence.json')).presentation_event_delivery_plan_root, plan.deliveryPlanRoot);

  const {deliveryPlanRoot, ...base} = plan;
  const changedBase = {...base, deliveries: base.deliveries.map(delivery => ({...delivery, target: 'audio:replacement'}))};
  project.spatial3d.event_delivery_plan = {...changedBase, deliveryPlanRoot: semanticHash(changedBase)};
  fs.writeFileSync(projectFile, JSON.stringify(project));
  const rebuilt = buildProject(embeddedInput);
  assert.equal(rebuilt.cache_hit, false);
  assert.notEqual(rebuilt.build_key, embeddedBuild.build_key);
  assert.equal(readJson(path.join(embeddedOutput, 'runtime-evidence.json')).presentation_event_delivery_plan_root, project.spatial3d.event_delivery_plan.deliveryPlanRoot);

  const invalid = {...base, deliveries: base.deliveries.map(delivery => ({...delivery, consumer: 'authority'}))};
  project.spatial3d.event_delivery_plan = {...invalid, deliveryPlanRoot: semanticHash(invalid)};
  fs.writeFileSync(projectFile, JSON.stringify(project));
  assert.throws(() => buildProject(embeddedInput), error => error.code === 'UNIFIED_PROJECT_INVALID'
    && error.details.errors.some(item => item.code === 'WORLD_BODY_EVENT_PLAN_INVALID'));
  assert.equal(verifyBuild(embeddedOutput).receipt.build_key, rebuilt.build_key);
});

test('the standalone World Body event dispatcher waits for providers and drops completions after reset', async () => {
  const { createBrowserWorldBodyEvents } = await import('../src/browser-world-body-events.mjs');
  const standalone = `(${createBrowserWorldBodyEvents.toString()})`;
  const createEvents = new Script(standalone).runInNewContext({ AbortController, structuredClone });
  const delivery = { tick: 1, deliveryKey: 'event:first:visual', consumer: 'visual', target: 'asset:impact' };
  const plan = { deliveryPlanRoot: 'a'.repeat(64), sourceWorldBodyRoot: 'b'.repeat(64), deliveries: [delivery] };
  const snapshotStatus = snapshot => snapshot.receipts.at(-1).status;
  const runtime = createEvents(plan);
  const dispatch = events => Promise.resolve(events.dispatchWorldBodyEventTick(1)).then(events.snapshot);
  assert.equal(runtime.dispatchWorldBodyEventTick(0), undefined);
  assert.equal(snapshotStatus(await dispatch(runtime)), 'blocked-provider');
  let calls = 0;
  let sourceRoot;
  let providerSignal;
  let release;
  const first = new Promise(resolve => { release = resolve; });
  runtime.setProvider('visual', ({delivery: context, source_world_body_root, signal}) => {
    calls++;
    sourceRoot = source_world_body_root;
    providerSignal = signal;
    context.target = 'changed:provider-local';
    return first;
  });
  const active = dispatch(runtime);
  assert.equal(snapshotStatus(runtime.snapshot()), 'provider-pending');
  assert.equal(runtime.snapshot().pending_count, 1);
  assert.equal(runtime.snapshot().delivered_count, 0);
  assert.equal(snapshotStatus(await dispatch(runtime)), 'provider-pending');
  assert.equal(calls, 1);
  assert.equal(sourceRoot, plan.sourceWorldBodyRoot);
  assert.equal(delivery.target, 'asset:impact');
  runtime.dispose();
  assert.equal(providerSignal.aborted, true);
  release(true);
  assert.equal((await active).delivered_count, 0);

  const replacement = createEvents(plan);
  const retry = () => dispatch(replacement);
  replacement.setProvider('visual', async () => { throw new Error('provider unavailable'); });
  assert.equal(snapshotStatus(await retry()), 'provider-error');
  replacement.setProvider('visual', async () => false);
  assert.equal(snapshotStatus(await retry()), 'provider-rejected');
  replacement.setProvider('visual', async () => ({ status: 'delivered', outputRoot: 'invalid' }));
  assert.equal(snapshotStatus(await retry()), 'provider-error');
  const outputRoot = 'c'.repeat(64);
  replacement.setProvider('visual', async () => ({ status: 'delivered', providerId: 'test:visual', outputRoot }));
  const good = await retry();
  assert.equal(snapshotStatus(good), 'delivered');
  assert.equal(good.receipts.at(-1).output_root, outputRoot);
  assert.equal(good.receipts.at(-1).provider_id, 'test:visual');
  assert.equal(good.pending_count, 0);
  assert.equal(snapshotStatus(await retry()), 'duplicate-suppressed');

  const reversed = [
    {...delivery, eventId: 'event:later', sequence: 1, deliveryKey: 'event:00:later'},
    {...delivery, eventId: 'event:early', sequence: 0, deliveryKey: 'event:99:early'},
  ];
  const causalRuntime = createEvents({...plan, deliveries: reversed});
  const callsInOrder = [];
  let finishFirst;
  causalRuntime.setProvider('visual', ({delivery: current}) => {
    callsInOrder.push(current.eventId);
    if (current.sequence === 0) return new Promise(resolve => { finishFirst = resolve; });
  });
  const queued = dispatch(causalRuntime);
  assert.equal(snapshotStatus(await dispatch(causalRuntime)), 'provider-pending');
  assert.deepEqual(callsInOrder, ['event:early']);
  finishFirst(true);
  assert.equal((await queued).delivered_count, 2);
  assert.deepEqual(callsInOrder, ['event:early', 'event:later']);
});
