import {clone} from './protocol.mjs';
import {ClientPredictionRuntime} from './client.mjs';
import {authorityOrder, authoritySnapshotEtag, verifyPacketSnapshot} from './authority-snapshot.mjs';

function requireText(value, code) {
  const normalized = String(value ?? '').trim();
  if (!normalized) throw new Error(code);
  return normalized;
}

function normalizeTicks(value) {
  const ticks = Number(value ?? 1);
  if (!Number.isSafeInteger(ticks) || ticks < 1) throw new Error('HTTP_AUTHORITY_TICKS_INVALID');
  return Math.min(120, ticks);
}

export class HttpAuthorityClient {
  #latestJoin = 0;

  constructor({baseUrl, fetchImpl = globalThis.fetch} = {}) {
    this.baseUrl = requireText(baseUrl, 'HTTP_AUTHORITY_BASE_URL_REQUIRED').replace(/\/+$/, '');
    if (typeof fetchImpl !== 'function') throw new Error('HTTP_AUTHORITY_FETCH_UNAVAILABLE');
    this.fetchImpl = fetchImpl;
    this.player = null;
    this.delegation = null;
    this.prediction = null;
    this.lastServerStateRoot = null;
    this.lastServerTick = -1;
    this.transportTick = 0;
  }

  async request(pathname, {method = 'GET', body, ifNoneMatch = null} = {}) {
    const headers = body === undefined ? {} : {'content-type': 'application/json'};
    if (ifNoneMatch) headers['if-none-match'] = ifNoneMatch;
    const response = await this.fetchImpl(new URL(pathname, `${this.baseUrl}/`).toString(), {
      method,
      headers: body === undefined && !ifNoneMatch ? undefined : headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (response.status === 304 && ifNoneMatch) {
      if (response.headers?.get?.('etag') !== ifNoneMatch) throw new Error('HTTP_AUTHORITY_NOT_MODIFIED_ETAG_INVALID');
      return null;
    }
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      const failure = new Error(`HTTP_AUTHORITY_RESPONSE_INVALID:${error.message}`);
      failure.status = response.status;
      throw failure;
    }
    if (!response.ok) {
      const failure = new Error(payload?.message ?? payload?.error ?? `HTTP_AUTHORITY_REQUEST_FAILED:${response.status}`);
      failure.code = payload?.error ?? 'HTTP_AUTHORITY_REQUEST_FAILED';
      failure.status = response.status;
      failure.payload = payload;
      throw failure;
    }
    return payload;
  }

  requirePrediction() {
    if (!this.prediction) throw new Error('HTTP_AUTHORITY_CLIENT_NOT_JOINED');
    return this.prediction;
  }

  recordServerHead(tick, stateRoot) {
    if (!Number.isSafeInteger(tick) || tick <= this.lastServerTick || typeof stateRoot !== 'string' || !stateRoot) return;
    this.lastServerTick = tick;
    this.lastServerStateRoot = stateRoot;
  }

  async join({slotId, subjectId} = {}) {
    const body = {
      slot_id: requireText(slotId, 'HTTP_AUTHORITY_SLOT_ID_REQUIRED'),
      ...(subjectId === undefined ? {} : {subject_id: requireText(subjectId, 'HTTP_AUTHORITY_SUBJECT_ID_REQUIRED')})
    };
    const sequence = ++this.#latestJoin;
    const joined = await this.request('/network/authority/join', {
      method: 'POST',
      body
    });
    const player = joined.player ?? {
      sessionId: joined.delegation?.constraints?.session_id,
      subjectId: joined.delegation?.delegate_id,
      playerId: joined.playerId,
      characterId: joined.delegation?.constraints?.character_id,
      bodyId: joined.bodyId
    };
    for (const [key, code] of [['sessionId', 'HTTP_AUTHORITY_SESSION_ID_MISSING'], ['subjectId', 'HTTP_AUTHORITY_SUBJECT_ID_MISSING'], ['playerId', 'HTTP_AUTHORITY_PLAYER_ID_MISSING'], ['characterId', 'HTTP_AUTHORITY_CHARACTER_ID_MISSING'], ['bodyId', 'HTTP_AUTHORITY_BODY_ID_MISSING']]) requireText(player[key], code);
    if (!joined.delegation || !joined.snapshot) throw new Error('HTTP_AUTHORITY_JOIN_PAYLOAD_INVALID');
    const nextInputSequence = joined.nextInputSequence ?? 1;
    if (!Number.isSafeInteger(nextInputSequence) || nextInputSequence < 1) throw new Error('HTTP_AUTHORITY_JOIN_SEQUENCE_INVALID');
    const prediction = await ClientPredictionRuntime.create({player, delegation: joined.delegation, initialSnapshot: joined.snapshot});
    if (sequence !== this.#latestJoin) return clone(joined);
    prediction.nextSequence = nextInputSequence;
    this.player = clone(player);
    this.delegation = clone(joined.delegation);
    this.prediction = prediction;
    this.lastServerStateRoot = joined.snapshot.stateRoot;
    this.lastServerTick = joined.snapshot.tick;
    this.transportTick = joined.snapshot.tick;
    return clone(joined);
  }

  async submitInput(command, options = {}) {
    const prediction = this.requirePrediction();
    return this.#sendInput(prediction, prediction.createInput(command, options));
  }

  async retryPendingInputs() {
    const prediction = this.requirePrediction();
    const results = [];
    for (const {input} of prediction.unacknowledged) {
      if (this.prediction !== prediction) break;
      results.push(await this.#sendInput(prediction, input));
    }
    return results;
  }

  async #sendInput(prediction, input) {
    const result = await this.request('/network/authority/input', {method: 'POST', body: {input}});
    if (this.prediction !== prediction) return {...clone(result), input: clone(input)};
    this.transportTick += 1;
    prediction.markSent(input.inputSequence, this.transportTick);
    if (result.accepted === false && result.rejection) prediction.receiveRejection(result.rejection);
    if (result.accepted && result.duplicate && result.ack && result.snapshot) {
      const acknowledgement = prediction.receiveAck(result.ack, result.snapshot, {cumulative: false});
      if (acknowledgement) {
        const {tick, stateRoot} = prediction.lastConfirmed;
        this.recordServerHead(tick, stateRoot);
        this.transportTick = Math.max(this.transportTick, tick);
      }
    }
    return {...clone(result), input: clone(input)};
  }

  async tick(ticks = 1) {
    const prediction = this.requirePrediction();
    const result = await this.request('/network/authority/tick', {method: 'POST', body: {ticks: normalizeTicks(ticks)}});
    if (this.prediction !== prediction) return {...clone(result), reconciliation: null};
    let acknowledgement = null;
    for (const frame of [...(result.intermediateAcknowledgements ?? []), result]) {
      for (const ack of frame.acks ?? []) {
        if (ack.playerId === prediction.player.playerId) {
          acknowledgement = prediction.receiveAck(ack, frame.snapshot, {cumulative: false}) ?? acknowledgement;
        }
      }
    }
    const delta = result.delta && result.delta.tick > prediction.lastConfirmed.tick ? prediction.receiveDelta(result.delta) : null;
    const correction = result.snapshot?.tick > prediction.lastConfirmed.tick ? prediction.reconcile(result.snapshot) : null;
    const confirmed = prediction.lastConfirmed;
    this.recordServerHead(confirmed.tick, confirmed.stateRoot);
    this.transportTick = Math.max(this.transportTick, confirmed.tick);
    let reconciliation = delta ?? correction;
    if (acknowledgement) {
      const {stateRoot: afterRoot} = prediction.currentSnapshot();
      reconciliation = {
        ...acknowledgement,
        afterRoot,
        correction: correction ?? acknowledgement.correction,
        converged: confirmed.tick >= result.tick && prediction.unacknowledged.length === 0 && afterRoot === confirmed.stateRoot
      };
    }
    return {...clone(result), reconciliation: reconciliation ?? null};
  }

  async health() {
    const prediction = this.prediction;
    const health = await this.request('/network/authority/health');
    if (this.prediction === prediction) this.recordServerHead(health.server?.tick, health.server?.stateRoot);
    return health;
  }

  async snapshot() {
    return this.#readSnapshot(this.prediction);
  }

  async #readSnapshot(prediction, ifNoneMatch = null) {
    const packet = await this.request('/network/authority/snapshot', {ifNoneMatch});
    if (packet === null) return {packet: null, correction: null};
    if (this.prediction !== prediction) return {packet: clone(packet), correction: null};
    const correction = prediction?.reconcile(packet) ?? null;
    const head = prediction?.lastConfirmed ?? packet;
    this.recordServerHead(head.tick, head.stateRoot);
    this.transportTick = Math.max(this.transportTick, Number(head.tick) || this.transportTick);
    return {packet: clone(packet), correction};
  }

  async delta({compact = false} = {}) {
    const prediction = this.prediction;
    const baseline = prediction?.lastConfirmed;
    const ifNoneMatch = baseline ? authoritySnapshotEtag(baseline) : null;
    const query = baseline ? new URLSearchParams({
      base_tick: baseline.tick,
      base_state_root: baseline.stateRoot,
    }) : null;
    if (compact && query) query.set('representation', 'rsr');
    let packet;
    try {
      packet = await this.request('/network/authority/delta' + (query ? '?' + query : ''), {ifNoneMatch});
    } catch (error) {
      if (!baseline || error?.status !== 409 || error.code !== 'NETWORK_DELTA_BASE_UNAVAILABLE') throw error;
      if (this.prediction !== prediction) return {packet: null, applied: null};
      return this.#recoverDeltaSnapshot(prediction);
    }
    if (packet === null || this.prediction !== prediction) return {packet: clone(packet), applied: null};
    const order = prediction ? authorityOrder(packet, prediction.lastConfirmed, prediction.player.sessionId) : null;
    const applied = prediction?.receiveDelta(packet) ?? null;
    if (!applied && order === 1) return this.#recoverDeltaSnapshot(prediction);
    const head = prediction?.lastConfirmed ?? packet;
    this.recordServerHead(head.tick, head.stateRoot);
    this.transportTick = Math.max(this.transportTick, Number(head.tick) || this.transportTick);
    return {packet: clone(packet), applied};
  }

  async #recoverDeltaSnapshot(prediction) {
    const beforeTick = prediction.lastConfirmed.tick;
    const {packet} = await this.#readSnapshot(prediction, authoritySnapshotEtag(prediction.lastConfirmed));
    const applied = this.prediction === prediction && prediction.lastConfirmed.tick > beforeTick
      && prediction.lastConfirmed.tick === packet?.tick && prediction.lastConfirmed.stateRoot === packet.stateRoot
      && verifyPacketSnapshot(packet, packet.rsrSnapshot)
      ? prediction.currentSnapshot() : null;
    return {packet, applied};
  }

  metrics() {
    return this.requirePrediction().metrics(this.lastServerStateRoot ?? '');
  }
}
