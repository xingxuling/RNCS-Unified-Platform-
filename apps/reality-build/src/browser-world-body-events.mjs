/** This function is serialized into the standalone game script. */
export function createBrowserWorldBodyEvents(plan) {
  const deliveriesByTick = new Map();
  for (const delivery of plan?.deliveries ?? []) {
    if (!deliveriesByTick.has(delivery.tick)) deliveriesByTick.set(delivery.tick, []);
    deliveriesByTick.get(delivery.tick).push(delivery);
  }
  const compareId = (left, right) => left === right ? 0 : left < right ? -1 : 1;
  for (const deliveries of deliveriesByTick.values()) {
    deliveries.sort((left, right) => left.sequence - right.sequence
      || compareId(left.eventId, right.eventId) || compareId(left.routeId, right.routeId));
  }
  const session = new AbortController();
  const delivered = new Set();
  const pending = new Set();
  const activeTicks = new Set();
  const providers = new Map();
  const receipts = [];

  function append(delivery, fields) {
    if (session.signal.aborted) return;
    receipts.push({...delivery, ...fields});
    if (receipts.length > 256) receipts.shift();
  }

  function snapshot() {
    return {
      format: 'taowind.world-body-event-browser-receipt.v0.1',
      delivery_plan_root: plan?.deliveryPlanRoot ?? null,
      delivery_count: plan?.deliveries?.length ?? 0,
      delivered_count: delivered.size,
      pending_count: pending.size,
      blocked_count: receipts.filter(item => item.status === 'blocked-provider').length,
      receipt_count: receipts.length,
      delivered_keys: [...delivered].sort(),
      receipts: structuredClone(receipts)
    };
  }

  function setProvider(consumer, provider) {
    if (typeof provider !== 'function') throw new TypeError('WORLD_BODY_EVENT_PROVIDER_INVALID');
    providers.set(String(consumer), provider);
    return snapshot();
  }

  function dispatch(delivery) {
    if (session.signal.aborted) return;
    const key = delivery.deliveryKey;
    if (delivered.has(key)) return append(delivery, {status: 'duplicate-suppressed'});
    if (pending.has(key)) return append(delivery, {status: 'provider-pending'});
    const provider = providers.get(delivery.consumer);
    if (!provider) return append(delivery, {status: 'blocked-provider', provider_id: null});

    const finish = result => {
      if (session.signal.aborted) return;
      const providerId = result?.provider_id ?? result?.providerId;
      const provider_id = providerId === undefined ? null : String(providerId);
      if (result === false || (result?.status !== undefined && result.status !== 'delivered')) {
        return append(delivery, {status: 'provider-rejected', provider_id});
      }
      const outputRoot = result?.output_root === undefined ? result?.outputRoot : result.output_root;
      if (outputRoot !== undefined && (typeof outputRoot !== 'string' || !/^[0-9a-f]{64}$/.test(outputRoot))) {
        throw new TypeError('WORLD_BODY_EVENT_OUTPUT_ROOT_INVALID');
      }
      delivered.add(key);
      append(delivery, {status: 'delivered', provider_id, ...(outputRoot === undefined ? {} : {output_root: outputRoot})});
    };
    const fail = error => append(delivery, {status: 'provider-error', provider_id: null, error: String(error?.message ?? error)});
    pending.add(key);
    let completion;
    try {
      const result = provider({delivery: structuredClone(delivery), source_world_body_root: plan.sourceWorldBodyRoot, signal: session.signal});
      if (typeof result?.then === 'function') {
        completion = Promise.resolve(result).then(finish).catch(fail).finally(() => pending.delete(key));
        append(delivery, {status: 'provider-pending'});
        return completion;
      }
      finish(result);
    } catch (error) {
      fail(error);
    } finally {
      if (!completion) pending.delete(key);
    }
  }

  function dispatchWorldBodyEventTick(tick) {
    const deliveries = deliveriesByTick.get(tick);
    if (!deliveries) return;
    if (activeTicks.has(tick)) {
      for (const delivery of deliveries) {
        if (pending.has(delivery.deliveryKey)) append(delivery, {status: 'provider-pending'});
      }
      return;
    }
    function drain(fromIndex) {
      for (let index = fromIndex; index < deliveries.length; index++) {
        const completion = dispatch(deliveries[index]);
        if (completion) return completion.then(() => drain(index + 1));
      }
    }
    activeTicks.add(tick);
    let completion;
    try {
      completion = drain(0);
      return completion?.finally(() => activeTicks.delete(tick));
    } finally {
      if (!completion) activeTicks.delete(tick);
    }
  }

  return {dispatchWorldBodyEventTick, setProvider, snapshot, dispose: () => session.abort()};
}

/** Associate explicit World Body route targets with packaged Web Audio cues. */
export function createBrowserWorldBodyAudioProvider(eventPlan, audioPlan, bindings, playCue) {
  if (eventPlan?.format !== 'taowind.world-body-event-delivery-plan.v0.1' || audioPlan?.format !== 'rncs.audio-target-plan.v0.1'
    || !Array.isArray(eventPlan.deliveries) || !Array.isArray(audioPlan.bindings)
    || !Array.isArray(bindings) || !bindings.length || typeof playCue !== 'function') {
    throw new TypeError('WORLD_BODY_AUDIO_BINDINGS_INVALID');
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('WORLD_BODY_AUDIO_DIGEST_UNAVAILABLE');
  const targets = new Set(eventPlan.deliveries.filter(delivery => delivery.consumer === 'audio').map(delivery => delivery.target));
  const boundCues = new Set(audioPlan.bindings.filter(binding => binding.status === 'bound').map(binding => binding.cue_id));
  const cueByTarget = new Map();
  for (const item of bindings) {
    const {target, cueId} = item ?? {};
    if (!targets.has(target) || !boundCues.has(cueId) || cueByTarget.has(target)) throw new TypeError('WORLD_BODY_AUDIO_BINDING_INVALID');
    cueByTarget.set(target, cueId);
  }
  return async ({delivery, signal}) => {
    const cue = cueByTarget.get(delivery.target);
    if (!cue || delivery.consumer !== 'audio' || signal?.aborted) return false;
    const immediate = await playCue(cue, {tick: delivery.tick, source_event_id: delivery.eventId, signal});
    if (!immediate) return false;
    const result = immediate.completion ? await immediate.completion : immediate;
    const receipt = result?.receipt;
    if (signal?.aborted || result?.status !== 'scheduled' || receipt?.status !== 'scheduled' || receipt.cue_id !== cue
      || receipt.plan_root !== audioPlan.plan_root || receipt.source_event_id !== delivery.eventId || receipt.tick !== delivery.tick
      || typeof receipt.provider_id !== 'string' || !receipt.provider_id) return false;
    const digest = await subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(receipt)));
    const outputRoot = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    return {status: 'delivered', providerId: receipt.provider_id, outputRoot};
  };
}
