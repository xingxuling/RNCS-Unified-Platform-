import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import test from 'node:test';
import { createStudioNetworkWorld } from '../../../examples/studio-authored-network-world-v03/project.mjs';
import { FORMATS, HttpAuthorityClient, NETWORK_PROTOCOL } from '@taowind/reality-network-runtime';
import { buildProject, verifyBuild } from '../src/builder.mjs';
import { readJson, rootHash, verifySeal } from '../src/canonical.mjs';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function waitForHealth(url, child) {
  let lastError = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`headless server exited with ${child.exitCode}`);
    try {
      const response = await fetch(`${url}/health`);
      if (response.ok) return response.json();
    } catch (error) {
      lastError = error;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw lastError ?? new Error('headless server did not become healthy');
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

test('Reality Build carries the existing network compilation into a runnable local headless target', async () => {
  const { session, compilation } = createStudioNetworkWorld();
  const outputRoot = path.join(appRoot, 'output');
  fs.mkdirSync(outputRoot, {recursive: true});
  const directory = fs.mkdtempSync(path.join(outputRoot, 'network-build-test-'));
  const projectFile = path.join(directory, 'project.json');
  const outputDir = path.join(directory, 'output');
  fs.writeFileSync(projectFile, `${JSON.stringify(session.project)}\n`);
  let child = null;
  const port = 48000 + Math.floor(Math.random() * 1000);
  const baseUrl = `http://127.0.0.1:${port}`;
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
    assert.equal(targetPackage.dependencies['@taowind/reality-network-runtime'], '^0.2.0-alpha.1');
    assert.deepEqual(targetManifest.network_endpoints, [
      '/network/health', '/network/join', '/network/input', '/network/tick',
      '/network/disconnect', '/network/reconnect', '/network/authority/health',
      '/network/authority/join', '/network/authority/input', '/network/authority/tick',
      '/network/authority/snapshot', '/network/authority/delta',
      '/network/authority/checkpoint', '/network/authority/recover',
    ]);
    assert.equal(targetManifest.network_runtime_mode, 'loopback-local-candidate');
    assert.equal(targetManifest.network_checkpoint_mode, 'node-local-file-candidate');
    assert.equal(targetManifest.network_checkpoint_path_env, 'RNCS_NETWORK_CHECKPOINT_PATH');

    const checkpointFile = path.join(directory, 'network-session-checkpoint.json');
    const spawnServer = () => spawn(process.execPath, ['server.mjs'], {
      cwd: targetRoot,
      env: { ...process.env, PORT: String(port), RNCS_NETWORK_CHECKPOINT_PATH: checkpointFile },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child = spawnServer();
    const health = await waitForHealth(baseUrl, child);
    assert.equal(health.deterministic, true);
    assert.equal(health.format, 'reality-build.headless-server.v0.2');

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
    const authorityTick = await authorityClient.tick(1);
    assert.equal(authorityTick.reconciliation.converged, true);
    const idleBatch = await authorityClient.tick(3);
    assert.equal(idleBatch.tick, authorityTick.tick + 3);
    assert.equal(authorityClient.metrics().clientStateRoot, idleBatch.snapshot.stateRoot);
    assert.equal(authorityClient.metrics().syncStatus, 'synchronized');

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

    const authorityHealth = await authorityClient.health();
    assert.equal(authorityHealth.externalClients.blue.connected, true);
    assert.equal(authorityClient.metrics().syncStatus, 'synchronized');

    const checkpointSaved = await requestJson(`${baseUrl}/network/authority/checkpoint`, 'POST', {});
    assert.equal(checkpointSaved.status, 'COMMITTED_CANDIDATE');
    assert.equal(checkpointSaved.receipt.candidateOnly, true);
    assert.equal(checkpointSaved.receipt.authoritative, false);
    assert.equal(checkpointSaved.receipt.commitStatus, 'NOT_COMMITTED');
    assert.equal(fs.existsSync(checkpointFile), true);
    const savedCheckpoint = JSON.parse(fs.readFileSync(checkpointFile, 'utf8'));
    assert.equal(savedCheckpoint.checkpointRoot, checkpointSaved.checkpointRoot);
    const savedAuthorityRoot = checkpointSaved.checkpointRoot;

    child.kill('SIGTERM');
    await new Promise(resolve => child.once('exit', resolve));
    child = spawnServer();
    await waitForHealth(baseUrl, child);
    const checkpointRecovered = await requestJson(`${baseUrl}/network/authority/recover`, 'POST', {});
    assert.equal(checkpointRecovered.status, 'RECOVERED_CANDIDATE');
    assert.equal(checkpointRecovered.checkpointRoot, savedAuthorityRoot);
    assert.equal(checkpointRecovered.receipt.candidateOnly, true);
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
    assert.equal(resumedJoin.nextInputSequence, immediate.input.inputSequence + 1);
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

    const networkFile = path.join(outputDir, 'network-world-compilation.json');
    const networkFileBytes = fs.readFileSync(networkFile);
    fs.appendFileSync(networkFile, '\n');
    assert.equal(verifyBuild(outputDir).valid, false);
    fs.writeFileSync(networkFile, networkFileBytes);
    assert.equal(verifyBuild(outputDir).valid, true);
    fs.rmSync(networkFile);
    assert.equal(verifyBuild(outputDir).valid, false);
  } finally {
    if (child) {
      child.kill('SIGTERM');
      await new Promise(resolve => child.once('exit', resolve));
    }
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

console.log('network build integration test: 1 PASS');
