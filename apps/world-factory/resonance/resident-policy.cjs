'use strict';

function roundScore(value) {
  return Math.round((value + Number.EPSILON) * 1e6) / 1e6;
}

function createResidentPolicy() {
  // Keep the persisted shape used by rooms generated with the 0.5.0 desktop package.
  return {
    format: 'gamebrain.few-data-policy.v1',
    examples: [],
    actionBias: {
      consume_resource: 0.25,
      produce_resource: 0.225,
      transfer_resource: 0.2,
      move_actor: 0.175,
      share_knowledge: 0.12,
      idle: 0.02,
    },
    outcomes: {},
    updates: 0,
    learningRate: 0.15,
  };
}

function estimateSite(policy, site) {
  const key = 'site:' + site;
  const previous = policy.outcomes[key];
  const meanReward = previous?.attempts ? previous.reward / previous.attempts : 0;
  return roundScore((policy.actionBias[key] ?? 0) + 0.25 * meanReward);
}

function recordSiteOutcome(policy, site, movedStock) {
  const key = 'site:' + site;
  const outcome = policy.outcomes[key] ?? {attempts: 0, successes: 0, reward: 0};
  const reward = movedStock ? 0.7 : -0.7;
  outcome.attempts += 1;
  outcome.successes += Number(movedStock);
  outcome.reward = roundScore(outcome.reward + reward);
  policy.outcomes[key] = outcome;

  const nextBias = (policy.actionBias[key] ?? 0) + policy.learningRate * reward;
  policy.actionBias[key] = roundScore(Math.max(-1, Math.min(1, nextBias)));
  policy.updates += 1;
}

module.exports = {createResidentPolicy, estimateSite, recordSiteOutcome};
