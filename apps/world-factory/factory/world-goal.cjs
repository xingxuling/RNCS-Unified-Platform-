'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { solve, partition, distinguish } = require('./solver.cjs');

function resolveGoal(source, additionalRows = []) {
    const dynamics = source?.goals?.dynamics;
    if (!dynamics?.observations || !Array.isArray(dynamics.stocks) || !Array.isArray(additionalRows) ||
        ['agents', 'schedules', 'probes'].some(key => dynamics[key] !== undefined &&
            !(Array.isArray(dynamics[key]) && dynamics[key].length === 0))) {
        throw Error('This exact backend accepts passive observation-only world goals');
    }
    const names = dynamics.stocks.map(s => s.id);
    if (names.some(n => typeof n !== 'string' || !n.trim()) || new Set(names).size !== names.length) {
        throw Error('Stock names must be unique');
    }
    const spec = { ...dynamics.observations, rows: [...dynamics.observations.rows, ...additionalRows] };
    if (spec.rows.length > 64) throw Error('The shipped world factory accepts at most 64 observation rows');
    const r = solve(dynamics.stocks, spec);
    const evidence = { counts: r.stats, reason: r.cause, finiteStates: r.domain.size };
    if (!r.complete) return { status: 'budget', evidence };
    if (r.matches.length === 0) return { status: 'no-solution', evidence };
    if (r.matches.length*r.domain.size>16000000) {
        evidence.reason={type:'behavior-table-budget',words:r.matches.length,states:r.domain.size,limit:16000000};
        return {status:'budget',evidence};
    }
    const groups = partition(r.domain, r.matches);
    evidence.behaviors = groups.length;
    if (groups.length > 1) {
        const query = distinguish(r.domain, groups);
        return { status: 'ambiguous', evidence, nextObservation: { before: query.before, steps: 1 },
            possibleAfter: [...new Set(groups.map(g => g.map[query.code]))].map(code => r.domain.points[code]) };
    }
    const words = groups[0].words.map(w => w.map(op => r.domain.alphabet[op]));
    const goal = structuredClone(source);
    goal.goals.dynamics.schedules = words[0].map(([a, b, units]) => ({ from: names[a], to: names[b], units, every: 1 }));
    // The frozen compiler checks all measurements against this resolved schedule without adding more instructions.
    goal.goals.dynamics.observations = { rows: spec.rows, maxTransfers: 0, maxUnits: spec.maxUnits ?? 2,
        budget: 1, maxAbsoluteError: 0 };
    return { status: 'identified', evidence, words, goal };
}
if (require.main === module) {
    const [input, folder, additional] = process.argv.slice(2);
    if (!input || !folder) throw Error('node world-goal.cjs goal.json new-output-folder [additional-observations.json]');
    const read = name => JSON.parse(fs.readFileSync(name, 'utf8').replace(/^\uFEFF/, ''));
    const { goal, ...decision } = resolveGoal(read(input), additional ? read(additional) : []);
    fs.mkdirSync(folder);
    const write = (name, contents) => fs.writeFileSync(path.join(folder, name), JSON.stringify(contents, null, 2) + '\n');
    if (goal) write('goal.json', goal);
    write('decision.json', decision);
    console.log(JSON.stringify({ status: decision.status, behaviors: decision.evidence.behaviors,
        nextObservation: decision.nextObservation, goal: goal ? path.join(folder, 'goal.json') : null }));
}
module.exports = { resolveGoal };
