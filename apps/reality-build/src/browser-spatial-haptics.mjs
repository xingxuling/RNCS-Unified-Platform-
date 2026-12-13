// The browser host receives this factory as source in the offline targets.
export function createBrowserSpatialHaptics({
  readGamepads = () => globalThis.navigator?.getGamepads?.() ?? [],
  isVisible = () => globalThis.document?.visibilityState !== 'hidden',
} = {}) {
  let bindings = new Map();
  const active = new Map();
  const receipts = [];
  let generation = 0;
  let lastTick = -1;

  function snapshot() {
    return {
      format: 'reality-build.spatial-haptics.v0.1',
      bindings: [...bindings].map(([bodyId, gamepadIndex]) => ({bodyId, gamepadIndex})),
      receipts: receipts.map(receipt => ({...receipt})),
    };
  }

  function stopEffects() {
    generation++;
    for (const receipt of receipts) if (receipt.status === 'requested') receipt.status = 'stopped';
    for (const actuator of active.keys()) {
      try { Promise.resolve(actuator.reset?.()).catch(() => {}); } catch {}
    }
    active.clear();
  }

  function setBindings(entries, bodyIds) {
    if (!Array.isArray(entries)) throw new Error('SPATIAL_HAPTIC_BINDINGS_INVALID');
    const next = new Map();
    for (const entry of entries) {
      const {bodyId, gamepadIndex} = entry ?? {};
      if (typeof bodyId !== 'string' || !bodyIds.has(bodyId)) throw new Error('SPATIAL_HAPTIC_BODY_UNKNOWN');
      if (!Number.isSafeInteger(gamepadIndex) || gamepadIndex < 0 || next.has(bodyId)) {
        throw new Error('SPATIAL_HAPTIC_BINDING_INVALID');
      }
      next.set(bodyId, gamepadIndex);
    }
    stopEffects();
    bindings = next;
    return snapshot();
  }

  function remember(event, gamepadIndex, status) {
    const receipt = {
      eventId: event.id, tick: event.tick, bodyId: event.bodyId, zone: event.zone, gamepadIndex,
      amplitudeQ: event.amplitudeQ, frequencyHz: event.frequencyHz, durationMs: event.durationMs,
      status,
    };
    receipts.push(receipt);
    if (receipts.length > 256) receipts.shift();
    return receipt;
  }

  function play(event, gamepadIndex, gamepads) {
    let actuator;
    try {
      const gamepad = gamepads?.[gamepadIndex];
      actuator = gamepad?.vibrationActuator;
      if (gamepad?.connected === false || typeof actuator?.playEffect !== 'function'
        || (Array.isArray(actuator.effects) && !actuator.effects.includes('dual-rumble'))) {
        remember(event, gamepadIndex, 'device-unavailable');
        return;
      }
    } catch {
      remember(event, gamepadIndex, 'provider-error');
      return;
    }
    const receipt = remember(event, gamepadIndex, 'requested');
    const effectGeneration = generation;
    const finish = status => {
      if (effectGeneration !== generation) return;
      receipt.status = status;
      const remaining = active.get(actuator) - 1;
      if (remaining > 0) active.set(actuator, remaining);
      else active.delete(actuator);
    };
    try {
      const magnitude = event.amplitudeQ / 1_000_000;
      const result = actuator.playEffect('dual-rumble', {
        duration: event.durationMs, strongMagnitude: magnitude, weakMagnitude: magnitude,
      });
      active.set(actuator, (active.get(actuator) ?? 0) + 1);
      Promise.resolve(result).then(
        status => finish(status === 'complete' || status === 'preempted' ? status : 'provider-error'),
        () => finish('provider-error'),
      );
    } catch {
      receipt.status = 'provider-error';
    }
  }

  function dispatch(tick, events) {
    if (!Number.isSafeInteger(tick) || tick <= lastTick) return;
    lastTick = tick;
    if (!bindings.size || !isVisible()) return;
    const selected = new Map();
    for (const event of events) {
      const gamepadIndex = bindings.get(event.bodyId);
      if (event.kind !== 'haptic' || event.tick !== tick || gamepadIndex === undefined
        || !Number.isSafeInteger(event.amplitudeQ) || event.amplitudeQ < 1 || event.amplitudeQ > 1_000_000
        || !Number.isSafeInteger(event.durationMs) || event.durationMs < 1) continue;
      const previous = selected.get(gamepadIndex);
      if (!previous || event.amplitudeQ > previous.amplitudeQ
        || (event.amplitudeQ === previous.amplitudeQ && event.id < previous.id)) {
        if (previous) remember(previous, gamepadIndex, 'coalesced');
        selected.set(gamepadIndex, event);
      } else {
        remember(event, gamepadIndex, 'coalesced');
      }
    }
    if (!selected.size) return;
    let gamepads;
    try { gamepads = readGamepads(); } catch { gamepads = []; }
    for (const [gamepadIndex, event] of selected) play(event, gamepadIndex, gamepads);
  }

  function reset() {
    stopEffects();
    bindings.clear();
    receipts.length = 0;
    lastTick = -1;
  }

  return {setBindings, dispatch, snapshot, stopEffects, reset};
}
