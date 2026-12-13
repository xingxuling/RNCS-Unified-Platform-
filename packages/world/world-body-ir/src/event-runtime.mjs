import {
  canonicalClone,
  compareUtf8,
  isSha256,
  isWorldBodyEventConsumer,
  isWorldBodyId,
  semanticHash,
  verifyWorldBodyIR,
} from './index.mjs';

export const WORLD_BODY_EVENT_DELIVERY_PLAN_FORMAT = 'taowind.world-body-event-delivery-plan.v0.1';
export const WORLD_BODY_EVENT_RUNTIME_FORMAT = 'taowind.world-body-event-runtime.v0.1';
export const WORLD_BODY_EVENT_RUNTIME_VERSION = '0.1.0-alpha.1';

export class WorldBodyEventRuntimeError extends Error {
  constructor(code, message, details = undefined) {
    super(`${code}: ${message}`);
    this.name = 'WorldBodyEventRuntimeError';
    this.code = code;
    this.details = details;
  }
}

function fail(code, message, details = undefined) {
  throw new WorldBodyEventRuntimeError(code, message, details);
}

function clone(value) {
  return structuredClone(value);
}

function requiredTick(value) {
  if (!Number.isSafeInteger(value) || value < 0) fail('WORLD_BODY_EVENT_TICK_INVALID', 'Event runtime tick must be a non-negative safe integer', { value });
  return value;
}

function normalizeProvider(consumer, provider) {
  if (typeof provider === 'function') return { providerId: `${consumer}:provider`, deliver: provider };
  if (provider && typeof provider === 'object' && typeof provider.deliver === 'function') {
    return { providerId: String(provider.providerId ?? `${consumer}:provider`), deliver: provider.deliver };
  }
  fail('WORLD_BODY_EVENT_PROVIDER_INVALID', `Provider for ${consumer} must be a function or { providerId, deliver } object`);
}

export function createWorldBodyEventDeliveryPlan(ir) {
  const verification = verifyWorldBodyIR(ir);
  if (!verification.ok) fail('WORLD_BODY_EVENT_IR_INVALID', 'Event delivery planning requires a verified World Body IR', { diagnostics: verification.diagnostics });
  const deliveries = ir.worldEventState.events.flatMap(event => event.routes.map(route => ({
    eventId: event.id,
    eventKind: event.kind,
    tick: event.tick,
    sequence: event.sequence,
    routeId: route.id,
    consumer: route.consumer,
    target: route.target,
    sourceAuthorityRoot: event.sourceAuthorityRoot,
    deliveryKey: `${event.exactlyOnceKey}:${route.id}`,
  })));
  const seen = new Set();
  for (const {deliveryKey} of deliveries) {
    if (seen.has(deliveryKey)) fail('WORLD_BODY_EVENT_DELIVERY_KEY_DUPLICATE', 'Delivery keys must identify one event route', { deliveryKey });
    seen.add(deliveryKey);
  }
  deliveries.sort((left, right) => left.tick - right.tick || left.sequence - right.sequence
    || compareUtf8(left.eventId, right.eventId) || compareUtf8(left.routeId, right.routeId));
  const base = {
    format: WORLD_BODY_EVENT_DELIVERY_PLAN_FORMAT,
    sourceWorldBodyRoot: ir.roots.worldBodyRoot,
    deliveries,
  };
  return canonicalClone({ ...base, deliveryPlanRoot: semanticHash(base) });
}

export function verifyWorldBodyEventDeliveryPlan(plan) {
  try {
    if (!plan || plan.format !== WORLD_BODY_EVENT_DELIVERY_PLAN_FORMAT || !isSha256(plan.sourceWorldBodyRoot)
      || !Array.isArray(plan.deliveries) || !isSha256(plan.deliveryPlanRoot)) return false;
    const {deliveryPlanRoot, ...base} = plan;
    if (semanticHash(base) !== deliveryPlanRoot) return false;

    const seenKeys = new Set();
    const events = new Map();
    const eventByOnceKey = new Map();
    const authorityRoot = plan.deliveries[0]?.sourceAuthorityRoot;
    for (const delivery of plan.deliveries) {
      const {deliveryKey, eventId, eventKind, routeId, consumer, target, tick, sequence, sourceAuthorityRoot} = delivery;
      if (![eventId, eventKind, routeId, target].every(isWorldBodyId) || !isWorldBodyEventConsumer(consumer)
        || ![tick, sequence].every(value => Number.isSafeInteger(value) && value >= 0)
        || !isSha256(sourceAuthorityRoot) || sourceAuthorityRoot !== authorityRoot) return false;
      const suffix = `:${routeId}`;
      if (typeof deliveryKey !== 'string' || !deliveryKey.endsWith(suffix) || seenKeys.has(deliveryKey)) return false;
      const onceKey = deliveryKey.slice(0, -suffix.length);
      if (!onceKey || onceKey.length > 512 || (eventByOnceKey.has(onceKey) && eventByOnceKey.get(onceKey) !== eventId)) return false;
      const previous = events.get(eventId);
      if (previous && (previous.eventKind !== eventKind || previous.tick !== tick || previous.sequence !== sequence || previous.onceKey !== onceKey)) return false;
      events.set(eventId, {eventKind, tick, sequence, onceKey});
      eventByOnceKey.set(onceKey, eventId);
      seenKeys.add(deliveryKey);
    }
    return true;
  } catch {
    return false;
  }
}

function deliveryReceipt({ delivery, status, providerId, attempt }) {
  return {
    deliveryKey: delivery.deliveryKey,
    eventId: delivery.eventId,
    eventKind: delivery.eventKind,
    routeId: delivery.routeId,
    consumer: delivery.consumer,
    target: delivery.target,
    tick: delivery.tick,
    sequence: delivery.sequence,
    status,
    providerId: providerId ?? null,
    attempt,
  };
}

export class WorldBodyEventRuntime {
  #inFlight = new Set();
  #activeAsyncTicks = new Set();

  constructor({ ir, providers = {} } = {}) {
    const verification = verifyWorldBodyIR(ir);
    if (!verification.ok) fail('WORLD_BODY_EVENT_IR_INVALID', 'Event runtime requires a verified World Body IR', { diagnostics: verification.diagnostics });
    this.ir = canonicalClone(ir);
    this.plan = createWorldBodyEventDeliveryPlan(this.ir);
    this.providers = new Map();
    this.delivered = new Set();
    this.attempts = new Map();
    for (const [consumer, provider] of Object.entries(providers)) this.setProvider(consumer, provider);
  }

  setProvider(consumer, provider) {
    this.providers.set(String(consumer), normalizeProvider(String(consumer), provider));
    return this;
  }

  removeProvider(consumer) {
    this.providers.delete(String(consumer));
    return this;
  }

  dispatchTick(tick) {
    const targetTick = requiredTick(tick);
    if (this.#activeAsyncTicks.has(targetTick)) return this.#pendingTick(targetTick);
    const receipts = this.plan.deliveries.filter(item => item.tick === targetTick).map(delivery => this.#dispatchDelivery(delivery).receipt);
    return this.#tickReceipt(targetTick, receipts);
  }

  async dispatchTickAsync(tick) {
    const targetTick = requiredTick(tick);
    if (this.#activeAsyncTicks.has(targetTick)) return this.#pendingTick(targetTick);
    this.#activeAsyncTicks.add(targetTick);
    try {
      const receipts = [];
      for (const delivery of this.plan.deliveries.filter(item => item.tick === targetTick)) {
        const { receipt, completion } = this.#dispatchDelivery(delivery);
        receipts.push(completion ? await completion : receipt);
      }
      return this.#tickReceipt(targetTick, receipts);
    } finally {
      this.#activeAsyncTicks.delete(targetTick);
    }
  }

  #nextAttempt(deliveryKey) {
    const attempt = (this.attempts.get(deliveryKey) ?? 0) + 1;
    this.attempts.set(deliveryKey, attempt);
    return attempt;
  }

  #pendingTick(tick) {
    const receipts = this.plan.deliveries.filter(item => item.tick === tick).map(delivery => {
      const status = this.delivered.has(delivery.deliveryKey) ? 'duplicate-suppressed' : 'provider-pending';
      return deliveryReceipt({ delivery, status, attempt: this.#nextAttempt(delivery.deliveryKey) });
    });
    return this.#tickReceipt(tick, receipts);
  }

  #dispatchDelivery(delivery) {
    const key = delivery.deliveryKey;
    const attempt = this.#nextAttempt(key);
    const receipt = (status, providerId) => deliveryReceipt({ delivery, status, providerId, attempt });
    if (this.delivered.has(key)) return { receipt: receipt('duplicate-suppressed') };
    if (this.#inFlight.has(key)) return { receipt: receipt('provider-pending') };
    const provider = this.providers.get(delivery.consumer);
    if (!provider) return { receipt: receipt('blocked-provider') };

    const complete = result => {
      const accepted = result !== false && (result?.status === undefined || result.status === 'delivered');
      const settled = receipt(accepted ? 'delivered' : 'provider-rejected', String(result?.providerId ?? provider.providerId));
      if (accepted) {
        if (result?.outputRoot !== undefined) {
          if (!isSha256(result.outputRoot)) return receipt('provider-error', provider.providerId);
          settled.outputRoot = result.outputRoot;
        }
        this.delivered.add(key);
      }
      return settled;
    };
    const error = () => receipt('provider-error', provider.providerId);
    this.#inFlight.add(key);
    let completion;
    try {
      const result = provider.deliver({ delivery: clone(delivery), sourceWorldBodyRoot: this.plan.sourceWorldBodyRoot });
      if (typeof result?.then === 'function') {
        completion = Promise.resolve(result).then(complete).catch(error).finally(() => this.#inFlight.delete(key));
        return { receipt: receipt('provider-pending', provider.providerId), completion };
      }
      return { receipt: complete(result) };
    } catch {
      return { receipt: error() };
    } finally {
      if (!completion) this.#inFlight.delete(key);
    }
  }

  #tickReceipt(targetTick, receipts) {
    const base = {
      format: WORLD_BODY_EVENT_RUNTIME_FORMAT,
      version: WORLD_BODY_EVENT_RUNTIME_VERSION,
      sourceWorldBodyRoot: this.plan.sourceWorldBodyRoot,
      deliveryPlanRoot: this.plan.deliveryPlanRoot,
      tick: targetTick,
      receipts,
      deliveredCount: this.delivered.size,
      pendingCount: this.plan.deliveries.filter(item => !this.delivered.has(item.deliveryKey)).length,
    };
    return canonicalClone({ ...base, receiptRoot: semanticHash(base) });
  }

  dispatchAll() {
    return [...new Set(this.plan.deliveries.map(item => item.tick))]
      .sort((left, right) => left - right)
      .map(tick => this.dispatchTick(tick));
  }

  async dispatchAllAsync() {
    const ticks = [...new Set(this.plan.deliveries.map(item => item.tick))].sort((left, right) => left - right);
    const receipts = [];
    for (const tick of ticks) receipts.push(await this.dispatchTickAsync(tick));
    return receipts;
  }

  snapshot() {
    const base = {
      format: WORLD_BODY_EVENT_RUNTIME_FORMAT,
      version: WORLD_BODY_EVENT_RUNTIME_VERSION,
      sourceWorldBodyRoot: this.plan.sourceWorldBodyRoot,
      deliveryPlanRoot: this.plan.deliveryPlanRoot,
      deliveredKeys: [...this.delivered].sort(compareUtf8),
      attempts: [...this.attempts.entries()].sort(([left], [right]) => compareUtf8(left, right)).map(([deliveryKey, count]) => ({ deliveryKey, count })),
    };
    return canonicalClone({ ...base, stateRoot: semanticHash(base) });
  }

  reset() {
    if (this.#inFlight.size > 0 || this.#activeAsyncTicks.size > 0) fail('WORLD_BODY_EVENT_PROVIDER_PENDING', 'Cannot reset while event deliveries are in progress');
    this.delivered.clear();
    this.attempts.clear();
    return this;
  }
}

export function createWorldBodyEventRuntime(options = {}) {
  return new WorldBodyEventRuntime(options);
}
