import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, fork, spawn } from 'node:child_process';
import test from 'node:test';
import { createStudioNetworkWorld } from '../../../examples/studio-authored-network-world-v03/project.mjs';
import { FORMATS, hash, HttpAuthorityClient, NETWORK_PROTOCOL, RealityNetworkRuntime, verifyRsrDeltaEnvelope } from '@taowind/reality-network-runtime';
import { buildProject, verifyBuild, verifyTarget } from '../src/builder.mjs';
import { readJson, rootHash, seal, sha256File, verifySeal, writeJson } from '../src/canonical.mjs';
import { createHeadlessAuthorityLifecycle } from '../src/targets.mjs';
import {HEADLESS_RUNTIME_FILE} from '../src/headless-runtime.mjs';
import {AUTHORITY_OBSERVER_ASSETS, AUTHORITY_OBSERVER_ENDPOINT, AUTHORITY_OBSERVER_EVENTS_ENDPOINT} from '../src/authority-observer.mjs';
import {authoritySnapshotEtag} from '@taowind/reality-network-runtime/authority-snapshot';

function waitForHeadlessAddress(child) {
  return new Promise((resolve, reject) => {
    let output = '';
    let stderr = '';
    const finish = (error, address) => {
      clearTimeout(timeout);
      child.stdout.off('data', onData);
      child.stderr.off('data', onStderr);
      child.off('exit', onExit);
      child.off('error', onError);
      child.stdout.resume();
      child.stderr.resume();
      if (error) reject(error);
      else resolve(address);
    };
    const onData = chunk => {
      output = (output + chunk).slice(-2048);
      const address = /(?:^|\n)(http:\/\/127\.0\.0\.1:[1-9]\d{0,4})\r?\n/.exec(output)?.[1];
      if (address) finish(null, address);
    };
    const onStderr = chunk => { stderr = (stderr + chunk).slice(-2048); };
    const onExit = (code, signal) => finish(new Error(`Headless server exited before listening (${code ?? signal}). ${stderr}`));
    const onError = error => finish(error);
    const timeout = setTimeout(() => finish(new Error(`Headless server did not report a listening address. ${stderr}`)), 6_000);
    child.stdout.on('data', onData);
    child.stderr.on('data', onStderr);
    child.once('exit', onExit);
    child.once('error', onError);
  });
}

async function requestJson(url, method = 'GET', payload) {
  const response = await fetch(url, {
    method,
    headers: payload === undefined ? undefined : { 'content-type': 'application/json' },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  const body = await response.json();
  assert.equal(response.ok, true, JSON.stringify(body));
  return body;
}

function requestSplitUtf8(url, payload, marker) {
  const bytes = Buffer.from(JSON.stringify(payload));
  const splitAt = bytes.indexOf(marker) + 1;
  assert.ok(splitAt > 1);
  return new Promise((resolve, reject) => {
    const request = http.request(url, {
      method:'POST', headers:{'content-type':'application/json','content-length':bytes.length},
    }, async response => {
      try {
        response.setEncoding('utf8');
        let body = '';
        for await (const chunk of response) body += chunk;
        assert.equal(response.statusCode,200,body);
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    request.setNoDelay(true);
    request.setTimeout(15_000, () => request.destroy(new Error('Split JSON request timed out')));
    request.on('error',reject);
    request.write(bytes.subarray(0,splitAt),()=>setTimeout(()=>request.end(bytes.subarray(splitAt)),25));
  });
}

function readSnapshotEvents(reader) {
  const decoder = new TextDecoder();
  let pending = '';
  return async () => {
    for (;;) {
      const end = pending.indexOf('\n\n');
      if (end !== -1) {
        const frame = pending.slice(0, end);
        pending = pending.slice(end + 2);
        const data = /^event: snapshot\ndata: (.+)$/.exec(frame)?.[1];
        if (data) return JSON.parse(data);
        continue;
      }
      const {done, value} = await reader.read();
      assert.equal(done, false, 'Authority event stream closed');
      pending += decoder.decode(value, {stream: true});
    }
  };
}

async function firstAuthorityRevision(baseUrl) {
  const response = await fetch(baseUrl + AUTHORITY_OBSERVER_EVENTS_ENDPOINT, {signal: AbortSignal.timeout(15_000)});
  assert.equal(response.status, 200);
  const reader = response.body.getReader();
  try {
    const nextRevision = readSnapshotEvents(reader);
    return await nextRevision();
  } finally {
    await reader.cancel();
  }
}

function requestPeer(child, operation, fields = {}) {
  return new Promise((resolve, reject) => {
    const complete = (error, result) => {
      clearTimeout(timeout);
      child.off('message', onMessage);
      child.off('exit', onExit);
      child.off('error', onError);
      if (error) reject(error);
      else resolve(result);
    };
    const onMessage = ({error, result}) => complete(error ? new Error(error) : null, result);
    const onExit = (code, signal) => complete(new Error(`HTTP authority peer exited (${code ?? signal})`));
    const onError = error => complete(error);
    const timeout = setTimeout(() => complete(new Error(`HTTP authority peer timed out during ${operation}`)), 6_000);
    child.once('message', onMessage);
    child.once('exit', onExit);
    child.once('error', onError);
    child.send({operation, ...fields}, error => { if (error) complete(error); });
  });
}

test('recovery owns headless authority initialization while a checkpoint is being read', async () => {
  let finish;
  const checkpoint = new Promise(resolve => { finish = resolve; });
  let initializeCount = 0;
  let restoreCount = 0;
  const lifecycle = createHeadlessAuthorityLifecycle(() => { initializeCount++; }, () => {
    restoreCount++;
    return checkpoint;
  });
  const recovery = lifecycle.recover();
  assert.equal(lifecycle.recover(), recovery);
  let ready = false;
  const read = lifecycle.ensure().then(() => { ready = true; });
  await Promise.resolve();
  assert.equal(restoreCount, 1);
  assert.equal(initializeCount, 0);
  assert.equal(ready, false);
  finish({status: 'RECOVERED'});
  assert.equal((await recovery).status, 'RECOVERED');
  await read;
  assert.equal(initializeCount, 0);
  assert.equal(ready, true);

  const missing = createHeadlessAuthorityLifecycle(() => { initializeCount++; }, async () => ({status: 'EMPTY'}));
  const [result] = await Promise.all([missing.recover(), missing.ensure(), missing.ensure()]);
  assert.equal(result.status, 'EMPTY');
  assert.equal(initializeCount, 1);
});

test('Reality Build boots a bundled headless target outside the workspace and recovers its compiled network state', async () => {
  const { session, compilation } = createStudioNetworkWorld();
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'network-build-test-'));
  const projectFile = path.join(directory, 'project.json');
  const outputDir = path.join(directory, 'output');
  fs.writeFileSync(projectFile, `${JSON.stringify(session.project)}\n`);
  let child = null;
  let contender = null;
  let peer = null;
  let baseUrl;
  try {
    const build = buildProject({
      project_file: projectFile,
      output_dir: outputDir,
      targets: ['headless-server'],
      app: { app_id: 'com.taowind.networkbuild', title: 'Network Build Candidate', version_name: '0.1.0', version_code: 1 },
      build_time: '2026-09-10T00:00:00.000Z',
      runtime_trace: [{}, {}],
      spatial_trace: [],
    });
    const targetRoot = path.join(outputDir, 'headless-server');
    const networkArtifact = readJson(path.join(outputDir, 'network-world-compilation.json'));
    const targetNetworkArtifact = readJson(path.join(targetRoot, 'network-world-compilation.json'));
    const targetPackage = readJson(path.join(targetRoot, 'package.json'));
    const targetManifest = readJson(path.join(targetRoot, 'server-manifest.json'));
    const graph = readJson(path.join(outputDir, 'build-graph.json'));
    const receipt = readJson(path.join(outputDir, 'build-receipt.json'));

    assert.equal(build.verification.valid, true);
    assert.equal(verifyBuild(outputDir).valid, true);
    assert.equal(networkArtifact.compilation_root, compilation.compilation_root);
    assert.equal(targetNetworkArtifact.compilation_root, compilation.compilation_root);
    assert.equal(verifySeal(networkArtifact, 'compilation_root'), true);
    assert.equal(rootHash(networkArtifact.world_config), networkArtifact.world_config_root);
    assert.equal(receipt.network_compilation_root, compilation.compilation_root);
    assert.ok(receipt.core_files.some(file => file.path === 'network-world-compilation.json'));
    assert.equal(graph.nodes.some(node => node.id === 'network-compilation'), true);
    assert.equal(targetPackage.dependencies, undefined);
    assert.equal(fs.existsSync(path.join(targetRoot, 'node_modules')), false);
    assert.deepEqual(targetManifest.runtime_bundle, {
      entry: HEADLESS_RUNTIME_FILE, sha256: sha256File(path.join(targetRoot, HEADLESS_RUNTIME_FILE)),
    });
    const replay = execFileSync(process.execPath, ['verify-replay.mjs'], {
      cwd: targetRoot, env: {...process.env,NODE_PATH:''}, encoding:'utf8',
    });
    assert.equal(JSON.parse(replay).ok, true);
    const targetReceiptPath = path.join(targetRoot, 'target-receipt.json');
    const targetReceipt = readJson(targetReceiptPath);
    writeJson(targetReceiptPath, seal({...targetReceipt, files:targetReceipt.files.filter(file=>file.path!==HEADLESS_RUNTIME_FILE)}, 'target_root'));
    assert.ok(verifyTarget(targetRoot).errors.some(error=>error.code==='TARGET_ENTRYPOINT_NOT_LISTED'&&error.path===HEADLESS_RUNTIME_FILE));
    writeJson(targetReceiptPath, targetReceipt);
    const observerScript = 'authority-observer/observer.mjs';
    assert.equal(targetManifest.authority_observer.endpoint, AUTHORITY_OBSERVER_ENDPOINT);
    assert.deepEqual(targetManifest.authority_observer.files,
      Object.keys(AUTHORITY_OBSERVER_ASSETS).map(entry => ({entry, sha256: sha256File(path.join(targetRoot, entry))})));
    const projection = targetManifest.authority_observer.asset_projection;
    const placement = readJson(path.join(targetRoot, projection.entry));
    assert.equal(placement.compilation_root, compilation.compilation_root);
    assert.deepEqual(placement.bindings.map(binding => binding.binding_root), compilation.asset_bindings.map(binding => binding.binding_root));
    assert.equal(projection.files.length, 1);
    assert.equal(projection.files[0].sha256, compilation.asset_bindings[0].asset_sha256);
    assert.deepEqual(placement.files, projection.files);
    writeJson(targetReceiptPath, seal({...targetReceipt, files:targetReceipt.files.filter(file=>file.path!==observerScript)}, 'target_root'));
    assert.ok(verifyTarget(targetRoot).errors.some(error=>error.code==='TARGET_ENTRYPOINT_NOT_LISTED'&&error.path===observerScript));
    writeJson(targetReceiptPath, targetReceipt);
    writeJson(targetReceiptPath, seal({...targetReceipt, files:targetReceipt.files.filter(file=>file.path!==projection.files[0].entry)}, 'target_root'));
    assert.ok(verifyTarget(targetRoot).errors.some(error=>error.code==='AUTHORITY_OBSERVER_ASSET_PROJECTION_INVALID'));
    writeJson(targetReceiptPath, targetReceipt);
    assert.deepEqual(targetManifest.network_endpoints, [
      '/network/health', '/network/join', '/network/input', '/network/tick',
      '/network/disconnect', '/network/reconnect', '/network/authority/health',
      '/network/authority/join', '/network/authority/input', '/network/authority/tick',
      '/network/authority/snapshot', '/network/authority/delta',
      '/network/authority/checkpoint', '/network/authority/recover', AUTHORITY_OBSERVER_ENDPOINT, AUTHORITY_OBSERVER_EVENTS_ENDPOINT,
    ]);
    assert.equal(targetManifest.network_runtime_mode, 'loopback-local-candidate');
    assert.equal(targetManifest.network_checkpoint_mode, 'node-local-file-candidate');
    assert.equal(targetManifest.network_checkpoint_path_env, 'RNCS_NETWORK_CHECKPOINT_PATH');
    assert.equal(targetManifest.network_checkpoint_auto_recover_env, 'RNCS_NETWORK_CHECKPOINT_AUTO_RECOVER');
    assert.equal(targetManifest.network_authority_history_ticks_env, 'RNCS_NETWORK_AUTHORITY_HISTORY_TICKS');

    const checkpointFile = path.join(directory, 'network-session-checkpoint.json');
    const spawnServer = (env = {}) => spawn(process.execPath, ['server.mjs'], {
      cwd: targetRoot,
      env: { ...process.env, PORT: '0', NODE_PATH: '', RNCS_NETWORK_CHECKPOINT_PATH: checkpointFile,
        RNCS_NETWORK_CHECKPOINT_AUTO_RECOVER: '0', ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child = spawnServer();
    baseUrl = await waitForHeadlessAddress(child);
    const health = await requestJson(`${baseUrl}/health`);
    assert.equal(health.deterministic, true);
    assert.equal(health.format, 'reality-build.headless-server.v0.2');
    const localizedInput = {move_right:true,description:'沿台阶行走 🌌'};
    const stepped = await requestSplitUtf8(`${baseUrl}/step`,{input:localizedInput},'沿');
    assert.deepEqual(stepped.runtime_timeline.entries.at(-1).input,localizedInput);
    assert.equal((await requestJson(`${baseUrl}/replay`)).deterministic,true);
    const observerUrl = baseUrl + AUTHORITY_OBSERVER_ENDPOINT;
    const redirect = await fetch(observerUrl.slice(0,-1), {redirect: 'manual'});
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get('location'), AUTHORITY_OBSERVER_ENDPOINT);
    for (const [file, mediaType] of Object.entries(AUTHORITY_OBSERVER_ASSETS)) {
      const asset = await fetch(new URL(file.split('/').at(-1).replace('index.html',''), observerUrl));
      assert.equal(asset.status, 200);
      assert.equal(asset.headers.get('content-type'), mediaType);
      assert.equal(asset.headers.get('cache-control'), 'no-store');
      assert.match(asset.headers.get('content-security-policy'), /connect-src 'self'/);
      assert.match(asset.headers.get('content-security-policy'), /worker-src 'self'/);
      assert.equal(await asset.text(), fs.readFileSync(path.join(targetRoot, file), 'utf8'));
    }
    const planResponse = await requestJson(new URL('asset-placement.json', observerUrl));
    assert.deepEqual(planResponse, placement);
    const modelUrl = new URL(projection.files[0].entry.slice('authority-observer/'.length), observerUrl);
    const modelResponse = await fetch(modelUrl);
    assert.equal(modelResponse.status, 200);
    assert.equal(modelResponse.headers.get('content-type'), 'model/gltf-binary');
    assert.deepEqual(Buffer.from(await modelResponse.arrayBuffer()), fs.readFileSync(path.join(targetRoot,projection.files[0].entry)));
    assert.equal((await fetch(new URL(`assets/${'0'.repeat(64)}.glb`,observerUrl))).status, 404);
    assert.equal((await fetch(observerUrl, {method:'POST'})).status, 404);
    assert.equal((await fetch(`${observerUrl}project.json`)).status, 404);
    const snapshotUrl = `${baseUrl}/network/authority/snapshot`;
    const initialResponse = await fetch(snapshotUrl);
    const initialBytes = await initialResponse.text();
    const initialSnapshot = JSON.parse(initialBytes);
    const firstTag = initialResponse.headers.get('etag');
    assert.equal(initialResponse.status, 200);
    assert.equal(firstTag, authoritySnapshotEtag(initialSnapshot));
    assert.equal(initialResponse.headers.get('cache-control'), 'no-store');
    assert.equal(await (await fetch(snapshotUrl)).text(), initialBytes);
    const unchanged = await fetch(snapshotUrl, {headers:{'if-none-match': `"other", ${firstTag.slice(2)}`}});
    assert.equal(unchanged.status, 304);
    assert.equal(unchanged.headers.get('etag'), firstTag);
    assert.equal(await unchanged.text(), '');
    contender = spawnServer();
    await assert.rejects(waitForHeadlessAddress(contender), /NETWORK_CHECKPOINT_PATH_IN_USE/);

    const blue = await requestJson(`${baseUrl}/network/join`, 'POST', { slot_id: 'slot:blue', subject_id: 'subject:blue' });
    const red = await requestJson(`${baseUrl}/network/join`, 'POST', { slot_id: 'slot:red', subject_id: 'subject:red' });
    assert.equal(blue.playerId, 'blue');
    assert.equal(red.playerId, 'red');
    const input = await requestJson(`${baseUrl}/network/input`, 'POST', {
      player_id: 'blue',
      command: { type: 'move', x: 1_000_000, z: 0 },
    });
    assert.equal(input.playerId, 'blue');
    const tick = await requestJson(`${baseUrl}/network/tick`, 'POST', { ticks: 1 });
    assert.equal(tick.tick, 1);
    const networkHealth = await requestJson(`${baseUrl}/network/health`);
    assert.equal(networkHealth.source.compilationRoot, compilation.compilation_root);
    assert.equal(networkHealth.source.projectRoot, compilation.project_root);
    assert.equal(networkHealth.server.tick, 1);
    assert.equal(networkHealth.clients.blue.syncStatus, 'synchronized');
    assert.equal(networkHealth.clients.red.syncStatus, 'synchronized');

    const authorityClient = new HttpAuthorityClient({ baseUrl });
    const authorityJoin = await authorityClient.join({ slotId: 'slot:blue', subjectId: 'subject:blue' });
    const rawAuthorityInput = (inputSequence, command, overrides = {}) => {
      const snapshot = authorityClient.prediction.currentSnapshot();
      return {
        format: FORMATS.input, protocol: NETWORK_PROTOCOL, subjectId: authorityClient.player.subjectId,
        playerId: authorityClient.player.playerId, sessionId: authorityClient.player.sessionId, inputSequence,
        clientTick: snapshot.tick, targetServerTick: snapshot.tick + 1, command,
        authorizationRoot: authorityClient.delegation.delegation_root, clientPredictionRoot: snapshot.stateRoot, ...overrides,
      };
    };
    const forgedInput = rawAuthorityInput(100, { type: 'move', x: 1, z: 0 }, { subjectId: 'subject:intruder' });
    const forgedResponse = await fetch(`${baseUrl}/network/authority/input`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: forgedInput }),
    });
    const forgedBody = await forgedResponse.json();
    assert.equal(forgedResponse.ok, true);
    assert.equal(forgedBody.accepted, false);
    assert.equal(forgedBody.rejection.code, 'SUBJECT_FORGED');
    const stateWriteInput = rawAuthorityInput(101, { type: 'move', x: 1, z: 0 });
    stateWriteInput.position = { x: 999, y: 999, z: 999 };
    const stateWriteResponse = await fetch(`${baseUrl}/network/authority/input`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: stateWriteInput }),
    });
    const stateWriteBody = await stateWriteResponse.json();
    assert.equal(stateWriteResponse.ok, true);
    assert.equal(stateWriteBody.accepted, false);
    assert.equal(stateWriteBody.rejection.code, 'CLIENT_STATE_WRITE_FORBIDDEN');
    const futureInput = rawAuthorityInput(102, { type: 'move', x: 1, z: 0 }, { targetServerTick: 999 });
    const futureResponse = await fetch(`${baseUrl}/network/authority/input`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: futureInput }),
    });
    const futureBody = await futureResponse.json();
    assert.equal(futureResponse.ok, true);
    assert.equal(futureBody.accepted, false);
    assert.equal(futureBody.rejection.code, 'INPUT_TOO_FAR_FUTURE');
    const accepted = await authorityClient.submitInput({ type: 'move', x: -1_000_000, z: 0 });
    assert.equal(accepted.accepted, true);
    const eventsUrl = baseUrl + AUTHORITY_OBSERVER_EVENTS_ENDPOINT;
    assert.equal((await fetch(eventsUrl, {method:'POST'})).status, 404);
    const events = await fetch(eventsUrl, {signal: AbortSignal.timeout(15_000)});
    assert.equal(events.status, 200);
    assert.match(events.headers.get('content-type'), /^text\/event-stream/);
    assert.equal(events.headers.get('cache-control'), 'no-store');
    const reader = events.body.getReader();
    const nextSnapshotEvent = readSnapshotEvents(reader);
    let authorityTick, advancedRevision;
    try {
      assert.deepEqual(await nextSnapshotEvent(), {
        tick: initialSnapshot.tick, stateRoot: initialSnapshot.stateRoot,
        serverReceiptRoot: initialSnapshot.serverReceiptRoot, etag: firstTag,
      });
      authorityTick = await authorityClient.tick(1);
      advancedRevision = await nextSnapshotEvent();
    } finally {
      await reader.cancel();
    }
    assert.equal(authorityTick.reconciliation.converged, true);
    assert.equal(authorityTick.receipt.rejectedInputRoot,
      hash([forgedBody.rejection, stateWriteBody.rejection, futureBody.rejection]));
    const advanced = await fetch(snapshotUrl, {headers:{'if-none-match': firstTag}});
    assert.equal(advanced.status, 200);
    const advancedBytes = await advanced.text();
    const advancedSnapshot = JSON.parse(advancedBytes);
    assert.equal(advancedSnapshot.stateRoot, authorityTick.snapshot.stateRoot);
    assert.equal(advanced.headers.get('etag'), authoritySnapshotEtag(advancedSnapshot));
    assert.deepEqual(advancedRevision, {
      tick: advancedSnapshot.tick, stateRoot: advancedSnapshot.stateRoot,
      serverReceiptRoot: advancedSnapshot.serverReceiptRoot, etag: advanced.headers.get('etag'),
    });
    assert.notEqual(advanced.headers.get('etag'), firstTag);
    assert.equal(await (await fetch(snapshotUrl)).text(), advancedBytes);
    const idleBatch = await authorityClient.tick(3);
    assert.equal(idleBatch.tick, authorityTick.tick + 3);
    assert.equal(idleBatch.receipt.rejectedInputRoot, hash([]));
    assert.equal(authorityClient.metrics().clientStateRoot, idleBatch.snapshot.stateRoot);
    assert.equal(authorityClient.metrics().syncStatus, 'synchronized');

    const deltaUrl = `${baseUrl}/network/authority/delta`;
    const deltaQuery = (baseTick, baseStateRoot) => new URLSearchParams({base_tick: baseTick, base_state_root: baseStateRoot});
    assert.deepEqual(await requestJson(deltaUrl), idleBatch.delta);
    const gap = await requestJson(`${deltaUrl}?${deltaQuery(authorityTick.tick, authorityTick.snapshot.stateRoot)}`);
    assert.equal(gap.rsrDelta.fromTick, authorityTick.tick);
    assert.equal(gap.rsrDelta.toTick, idleBatch.tick);
    assert.equal(gap.previousRoot, authorityTick.snapshot.stateRoot);
    assert.equal(gap.stateRoot, idleBatch.snapshot.stateRoot);
    assert.equal(gap.serverReceiptRoot, idleBatch.receipt.networkReceiptRoot);
    const compact = await requestJson(`${deltaUrl}?${deltaQuery(authorityTick.tick, authorityTick.snapshot.stateRoot)}&representation=rsr`);
    assert.equal(compact.format,FORMATS.rsrDelta);
    assert.equal(verifyRsrDeltaEnvelope(compact),true);
    assert.deepEqual(compact.rsrDelta,gap.rsrDelta);
    assert.equal(compact.serverReceiptRoot,gap.serverReceiptRoot);
    assert.equal(Object.hasOwn(compact,'changedBodies'),false);
    assert.ok(JSON.stringify(compact).length<JSON.stringify(gap).length);
    const adjacent = await requestJson(`${deltaUrl}?${deltaQuery(idleBatch.delta.rsrDelta.fromTick, idleBatch.delta.previousRoot)}`);
    assert.deepEqual(adjacent, idleBatch.delta);
    const compactAdjacent = await requestJson(`${deltaUrl}?${deltaQuery(idleBatch.delta.rsrDelta.fromTick, idleBatch.delta.previousRoot)}&representation=rsr`);
    assert.deepEqual(compactAdjacent.rsrDelta,adjacent.rsrDelta);
    assert.equal(verifyRsrDeltaEnvelope(compactAdjacent),true);
    const currentDeltaUrl = `${deltaUrl}?${deltaQuery(idleBatch.tick,idleBatch.snapshot.stateRoot)}&representation=rsr`;
    const idleTag = authoritySnapshotEtag(idleBatch.snapshot);
    const idleResponse = await fetch(currentDeltaUrl,{headers:{'if-none-match':idleTag}});
    assert.equal(idleResponse.status,304);
    assert.equal(idleResponse.headers.get('etag'),idleTag);
    assert.equal(await idleResponse.text(),'');
    assert.equal((await fetch(currentDeltaUrl)).status,409);
    assert.deepEqual(await authorityClient.delta({compact:true}),{packet:null,applied:null});
    const unknownRepresentation = await fetch(`${deltaUrl}?${deltaQuery(authorityTick.tick, authorityTick.snapshot.stateRoot)}&representation=unknown`);
    assert.equal(unknownRepresentation.status,400);
    assert.equal((await unknownRepresentation.json()).error,'NETWORK_DELTA_REPRESENTATION_INVALID');
    const mismatch = await fetch(`${deltaUrl}?${deltaQuery(authorityTick.tick, idleBatch.snapshot.stateRoot)}`);
    assert.equal(mismatch.status, 409);
    assert.equal((await mismatch.json()).error, 'NETWORK_DELTA_BASE_UNAVAILABLE');
    for (const query of ['representation=rsr','base_tick=0', 'base_state_root=fnv1a64:0000000000000000',
      'base_tick=0&base_tick=0&base_state_root=fnv1a64:0000000000000000',
      `${deltaQuery('9007199254740992', authorityTick.snapshot.stateRoot)}`]) {
      const invalid = await fetch(`${deltaUrl}?${query}`);
      assert.equal(invalid.status, 400, query);
      assert.equal((await invalid.json()).error, 'NETWORK_DELTA_BASE_INVALID');
    }

    const queued = await authorityClient.submitInput({ type: 'move', x: 1_000_000, z: 0 });
    assert.equal(queued.accepted, true);
    const inputBatch = await authorityClient.tick(3);
    assert.equal(inputBatch.acks.length, 0);
    assert.equal(inputBatch.intermediateAcknowledgements.length, 1);
    const intermediate = inputBatch.intermediateAcknowledgements[0];
    assert.equal(intermediate.snapshot.tick, queued.queuedForTick);
    assert.equal(intermediate.acks[0].inputSequence, queued.input.inputSequence);
    assert.equal(intermediate.acks[0].stateRoot, intermediate.snapshot.stateRoot);
    assert.equal(authorityClient.metrics().unacknowledgedInputs, 0);
    assert.equal(authorityClient.metrics().clientStateRoot, inputBatch.snapshot.stateRoot);
    assert.equal(inputBatch.reconciliation.converged, true);

    const command = { type: 'move', x: 1_000_000, z: 0 };
    const scheduled = await authorityClient.submitInput(command, { targetServerTick: inputBatch.tick + 4 });
    const immediate = await authorityClient.submitInput(command, { targetServerTick: inputBatch.tick + 1 });
    assert.equal(scheduled.accepted, true);
    assert.equal(immediate.accepted, true);
    const beforeScheduled = await authorityClient.tick(2);
    assert.equal(beforeScheduled.intermediateAcknowledgements[0].acks[0].inputSequence, immediate.input.inputSequence);
    assert.deepEqual(authorityClient.prediction.unacknowledged.map(entry => entry.input.inputSequence), [scheduled.input.inputSequence]);
    const afterScheduled = await authorityClient.tick(2);
    assert.equal(afterScheduled.acks[0].inputSequence, scheduled.input.inputSequence);
    assert.equal(authorityClient.metrics().unacknowledgedInputs, 0);
    assert.equal(authorityClient.metrics().clientStateRoot, afterScheduled.snapshot.stateRoot);

    const peerModule = new URL('./fixtures/http-authority-peer.mjs', import.meta.url);
    peer = fork(peerModule, [baseUrl]);
    assert.notEqual(peer.pid, child.pid);
    const peerJoin = await requestPeer(peer, 'join');
    assert.equal(peerJoin.playerId, 'red');
    assert.equal(peerJoin.stateRoot, afterScheduled.snapshot.stateRoot);
    const [blueInput, redInput] = await Promise.all([
      authorityClient.submitInput({type: 'move', x: -1_000_000, z: 0}),
      requestPeer(peer, 'submit', {command: {type: 'move', x: 0, z: 1_000_000}}),
    ]);
    assert.equal(blueInput.accepted, true);
    assert.equal(redInput.accepted, true);
    const sharedStep = await authorityClient.tick(2);
    assert.deepEqual(sharedStep.intermediateAcknowledgements[0].acks.map(ack => ack.playerId), ['blue', 'red']);
    const followed = await requestPeer(peer, 'follow');
    assert.equal(followed.tick, sharedStep.tick);
    assert.equal(followed.deltaFrom, afterScheduled.tick);
    assert.equal(followed.confirmedSequence, redInput.input.inputSequence);
    assert.equal(followed.metrics.unacknowledgedInputs, 0);
    assert.equal(followed.metrics.clientStateRoot, sharedStep.snapshot.stateRoot);
    assert.equal(authorityClient.metrics().clientStateRoot, followed.stateRoot);
    assert.deepEqual(followed.interpolatedBody, followed.authorityBody);
    peer.disconnect();

    const authorityHealth = await authorityClient.health();
    assert.equal(authorityHealth.externalClients.blue.connected, true);
    assert.equal(authorityClient.metrics().syncStatus, 'synchronized');

    const [checkpointSaved, concurrentSave] = await Promise.all([
      requestJson(`${baseUrl}/network/authority/checkpoint`, 'POST', {}),
      requestJson(`${baseUrl}/network/authority/checkpoint`, 'POST', {}),
    ]);
    assert.equal(checkpointSaved.status, 'COMMITTED_CANDIDATE');
    assert.equal(checkpointSaved.receipt.candidateOnly, true);
    assert.equal(checkpointSaved.receipt.authoritative, false);
    assert.equal(checkpointSaved.receipt.commitStatus, 'NOT_COMMITTED');
    assert.equal(concurrentSave.checkpointRoot, checkpointSaved.checkpointRoot);
    assert.equal(fs.existsSync(checkpointFile), true);
    const savedCheckpoint = JSON.parse(fs.readFileSync(checkpointFile, 'utf8'));
    assert.equal(savedCheckpoint.checkpointRoot, checkpointSaved.checkpointRoot);
    const savedAuthorityRoot = checkpointSaved.checkpointRoot;

    child.kill('SIGKILL');
    await new Promise(resolve => child.once('exit', resolve));
    const replacements = [spawnServer(), spawnServer()];
    [child, contender] = replacements;
    const starts = await Promise.allSettled(replacements.map(waitForHeadlessAddress));
    const winners = starts.flatMap((result, index) => result.status === 'fulfilled' ? [index] : []);
    assert.equal(winners.length, 1);
    const [winner] = winners;
    child = replacements[winner];
    contender = replacements[1 - winner];
    baseUrl = starts[winner].value;
    assert.match(starts[1 - winner].reason.message, /NETWORK_CHECKPOINT_PATH_IN_USE/);
    const foreign = new RealityNetworkRuntime();
    const foreignSessionId = 'build-network-authority:other-build';
    await foreign.createSessionFromCompilation({sessionId: foreignSessionId, compilation});
    const foreignCheckpoint = foreign.createCheckpoint({sessionId: foreignSessionId});
    fs.rmSync(checkpointFile);
    fs.writeFileSync(`${checkpointFile}.tmp`, JSON.stringify(foreignCheckpoint));
    const wrongBuild = await fetch(`${baseUrl}/network/authority/recover`, {method: 'POST'});
    assert.equal(wrongBuild.status, 409);
    assert.equal((await wrongBuild.json()).diagnostics.temporary, 'INVALID:NETWORK_CHECKPOINT_SESSION_MISMATCH');
    assert.equal(fs.existsSync(checkpointFile), false);
    fs.rmSync(`${checkpointFile}.tmp`);

    const otherCompilation = createStudioNetworkWorld({ transport: { seed: 137 } }).compilation;
    assert.notEqual(otherCompilation.compilation_root, compilation.compilation_root);
    await foreign.createSessionFromCompilation({ sessionId: savedCheckpoint.sessionId, compilation: otherCompilation });
    fs.writeFileSync(`${checkpointFile}.tmp`, JSON.stringify(foreign.createCheckpoint({ sessionId: savedCheckpoint.sessionId })));
    const wrongSource = await fetch(`${baseUrl}/network/authority/recover`, { method: 'POST' });
    assert.equal(wrongSource.status, 409);
    assert.equal((await wrongSource.json()).diagnostics.temporary, 'INVALID:NETWORK_CHECKPOINT_SOURCE_ROOT_MISMATCH');
    assert.equal(fs.existsSync(checkpointFile), false);
    fs.rmSync(`${checkpointFile}.tmp`);

    fs.writeFileSync(checkpointFile, JSON.stringify(savedCheckpoint));
    const restartedStream = await fetch(baseUrl + AUTHORITY_OBSERVER_EVENTS_ENDPOINT, {signal: AbortSignal.timeout(15_000)});
    assert.equal(restartedStream.status, 200);
    const restartedReader = restartedStream.body.getReader();
    const nextRestartedEvent = readSnapshotEvents(restartedReader);
    try {
      assert.equal((await nextRestartedEvent()).tick, 0);
      const checkpointRecovered = await requestJson(`${baseUrl}/network/authority/recover`, 'POST', {});
      assert.equal(checkpointRecovered.status, 'RECOVERED_CANDIDATE');
      assert.equal(checkpointRecovered.checkpointRoot, savedAuthorityRoot);
      assert.equal(checkpointRecovered.receipt.candidateOnly, true);
      const recoveredRevision = await nextRestartedEvent();
      assert.equal(recoveredRevision.tick, savedCheckpoint.tick);
      assert.equal(recoveredRevision.stateRoot, savedCheckpoint.stateRoot);
    } finally {
      await restartedReader.cancel();
    }
    let dropNextInputResponse = false;
    const resumedClient = new HttpAuthorityClient({ baseUrl, fetchImpl: async (url, options) => {
      const response = await fetch(url, options);
      if (dropNextInputResponse && url.endsWith('/network/authority/input')) {
        dropNextInputResponse = false;
        await response.arrayBuffer();
        throw new Error('simulated lost response');
      }
      return response;
    } });
    const resumedJoin = await resumedClient.join({ slotId: 'slot:blue', subjectId: 'subject:blue' });
    assert.equal(resumedJoin.resumed, true);
    assert.equal(resumedJoin.snapshot.stateRoot, savedCheckpoint.stateRoot);
    const resumedHealth = await requestJson(`${baseUrl}/network/authority/health`);
    assert.equal(resumedHealth.server.stateRoot, savedCheckpoint.stateRoot);
    assert.equal(resumedJoin.nextInputSequence, blueInput.input.inputSequence + 1);
    const resumedInput = await resumedClient.submitInput(command);
    assert.equal(resumedInput.input.inputSequence, resumedJoin.nextInputSequence);
    assert.equal(resumedInput.accepted, true);
    assert.ok(resumedInput.queuedForTick > savedCheckpoint.tick);
    const resumedTick = await resumedClient.tick();
    assert.equal(resumedTick.reconciliation.converged, true);
    assert.equal(resumedClient.metrics().clientStateRoot, resumedTick.snapshot.stateRoot);

    dropNextInputResponse = true;
    await assert.rejects(resumedClient.submitInput(command), /simulated lost response/);
    const [queuedRetry] = await resumedClient.retryPendingInputs();
    assert.equal(queuedRetry.duplicate, true);
    assert.equal(queuedRetry.ack.status, 'duplicate');
    assert.equal(resumedClient.metrics().unacknowledgedInputs, 1);
    const missingAck = await requestJson(`${baseUrl}/network/authority/tick`, 'POST', { ticks: 1 });
    assert.deepEqual(missingAck.inputs.map(entry => entry.inputSequence), [queuedRetry.input.inputSequence]);
    const [appliedRetry] = await resumedClient.retryPendingInputs();
    assert.equal(appliedRetry.duplicate, true);
    assert.equal(appliedRetry.ack.status, 'accepted');
    assert.equal(appliedRetry.ack.inputSequence, queuedRetry.input.inputSequence);
    assert.equal(resumedClient.metrics().unacknowledgedInputs, 0);
    assert.equal(resumedClient.metrics().clientStateRoot, missingAck.snapshot.stateRoot);
    assert.equal(resumedClient.metrics().syncStatus, 'synchronized');
    assert.deepEqual(await resumedClient.retryPendingInputs(), []);

    const startupCheckpoint = path.join(directory, 'startup-checkpoint.json');
    const startupOptions = {RNCS_NETWORK_CHECKPOINT_PATH: startupCheckpoint, RNCS_NETWORK_CHECKPOINT_AUTO_RECOVER: '1'};
    fs.writeFileSync(`${startupCheckpoint}.tmp`, JSON.stringify(savedCheckpoint));
    contender = spawnServer(startupOptions);
    const startupUrl = await waitForHeadlessAddress(contender);
    const firstRevision = await firstAuthorityRevision(startupUrl);
    assert.equal(firstRevision.tick, savedCheckpoint.tick);
    assert.equal(firstRevision.stateRoot, savedCheckpoint.stateRoot);
    assert.equal(firstRevision.etag, authoritySnapshotEtag(firstRevision));
    assert.deepEqual(JSON.parse(fs.readFileSync(startupCheckpoint, 'utf8')), savedCheckpoint);
    assert.equal(fs.existsSync(`${startupCheckpoint}.tmp`), false);
    const startupClient = new HttpAuthorityClient({baseUrl: startupUrl});
    const startupJoin = await startupClient.join({slotId: 'slot:blue', subjectId: 'subject:blue'});
    assert.equal(startupJoin.resumed, true);
    assert.equal(startupJoin.nextInputSequence, resumedJoin.nextInputSequence);
    assert.equal(startupJoin.snapshot.serverReceiptRoot, firstRevision.serverReceiptRoot);

    contender.kill('SIGKILL');
    await new Promise(resolve => contender.once('exit', resolve));
    const corruptCheckpoint = '{invalid json';
    fs.writeFileSync(startupCheckpoint, corruptCheckpoint);
    contender = spawnServer(startupOptions);
    await assert.rejects(waitForHeadlessAddress(contender), /NETWORK_CHECKPOINT_STARTUP_CORRUPT.*JSON_PARSE/);
    assert.equal(fs.readFileSync(startupCheckpoint, 'utf8'), corruptCheckpoint);
    assert.equal(fs.existsSync(`${startupCheckpoint}.owner`), false);

    fs.rmSync(startupCheckpoint);
    contender = spawnServer({...startupOptions, RNCS_NETWORK_AUTHORITY_HISTORY_TICKS:'1'});
    await assert.rejects(waitForHeadlessAddress(contender), /NETWORK_AUTHORITY_HISTORY_TICKS_INVALID/);
    contender = spawnServer({...startupOptions, RNCS_NETWORK_AUTHORITY_HISTORY_TICKS:'4'});
    const emptyStartupUrl = await waitForHeadlessAddress(contender);
    const emptyRevision = await firstAuthorityRevision(emptyStartupUrl);
    assert.equal(emptyRevision.tick, 0);
    const retained = await requestJson(`${emptyStartupUrl}/network/authority/tick`, 'POST', {ticks:8});
    const healthWithRetention = await requestJson(`${emptyStartupUrl}/network/authority/health`);
    assert.equal(healthWithRetention.server.historyTicks, 4);
    assert.equal(healthWithRetention.server.retainedSnapshots, 4);
    const earlyDelta = await fetch(`${emptyStartupUrl}/network/authority/delta?${deltaQuery(0,emptyRevision.stateRoot)}`);
    assert.equal(earlyDelta.status, 409);
    await requestJson(`${emptyStartupUrl}/network/authority/checkpoint`, 'POST');
    const retainedCheckpoint = readJson(startupCheckpoint);
    assert.deepEqual(retainedCheckpoint.snapshots.map(item => item.tick), [5,6,7,8]);
    assert.equal(retainedCheckpoint.limits.historyTicks, 4);
    contender.kill('SIGKILL');
    await new Promise(resolve => contender.once('exit', resolve));
    contender = spawnServer(startupOptions);
    const retainedStartupUrl = await waitForHeadlessAddress(contender);
    const retainedRevision = await firstAuthorityRevision(retainedStartupUrl);
    assert.equal(retainedRevision.stateRoot, retained.snapshot.stateRoot);
    assert.equal(retainedRevision.serverReceiptRoot, retained.receipt.networkReceiptRoot);
    const retainedHealth = await requestJson(`${retainedStartupUrl}/network/authority/health`);
    assert.equal(retainedHealth.server.historyTicks, 4);
    assert.equal(retainedHealth.server.retainedDeltas, 4);

    const networkFile = path.join(outputDir, 'network-world-compilation.json');
    const networkFileBytes = fs.readFileSync(networkFile);
    fs.appendFileSync(networkFile, '\n');
    assert.equal(verifyBuild(outputDir).valid, false);
    fs.writeFileSync(networkFile, networkFileBytes);
    assert.equal(verifyBuild(outputDir).valid, true);
    fs.rmSync(networkFile);
    assert.equal(verifyBuild(outputDir).valid, false);
  } finally {
    if (peer?.connected) peer.disconnect();
    for (const server of [child, contender]) {
      if (!server || server.exitCode !== null || server.signalCode !== null) continue;
      server.kill('SIGTERM');
      await new Promise(resolve => server.once('exit', resolve));
    }
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

console.log('network build integration test: 1 PASS');
