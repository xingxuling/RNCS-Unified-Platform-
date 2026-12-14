'use strict';
const { createHash } = require('node:crypto');

function bounded(value, low, high) {
    return Number.isSafeInteger(value) && value >= low && value <= high;
}

class Domain {
    constructor(caps, maxUnits) {
        if (!Array.isArray(caps) || !bounded(caps.length, 2, 6) ||
            !caps.every(cap => bounded(cap, 1, 4096)) || !bounded(maxUnits, 1, 4)) {
            throw Error('Invalid exact finite-stock grammar');
        }
        this.size = caps.reduce((n, cap) => n * (cap + 1), 1);
        if (this.size > 65536) throw Error('State product exceeds this exact table backend (65536)');
        this.caps = caps.slice();
        this.stride = caps.map((_, i) => caps.slice(i + 1).reduce((p, cap) => p * (cap + 1), 1));
        this.points = Array.from({ length: this.size }, (_, code) => this.stride.map((s, i) =>
            Math.floor(code / s) % (caps[i] + 1)));
        this.alphabet = [];
        for (let from = 0; from < caps.length; from++) {
            for (let to = 0; to < caps.length; to++) {
                if (from === to) continue;
                for (let units = 1; units <= maxUnits; units++) this.alphabet.push([from, to, units]);
            }
        }
        this.forward = this.alphabet.map(([from, to, units]) => Uint32Array.from(this.points, (x, c) =>
            c + Math.min(units, x[from], caps[to] - x[to]) * (this.stride[to] - this.stride[from])));
    }
    encode(x) {
        if (!Array.isArray(x) || x.length !== this.caps.length ||
            !x.every((v, i) => bounded(v, 0, this.caps[i]))) throw Error('Point outside stock domain');
        return x.reduce((code, v, i) => code + this.stride[i] * v, 0);
    }
    preimage(op, code) {
        const [from, to, units] = this.alphabet[op], y = this.points[code];
        const upper = Math.min(units, this.caps[from] - y[from], y[to]);
        const lower = (y[from] === 0 || y[to] === this.caps[to]) ? 0 : units;
        const values = [];
        for (let d = lower; d <= upper; d++) values.push(code + d * (this.stride[from] - this.stride[to]));
        return values;
    }
    run(word, code, steps = 1) {
        for (let t = 0; t < steps; t++) for (const op of word) code = this.forward[op][code];
        return code;
    }
}

function checkedRows(domain, rows) {
    if (!Array.isArray(rows) || rows.length === 0) throw Error('Missing measurements');
    return rows.map(({ before, after, steps = 1 }) => {
        const input = domain.encode(before);
        if (!Array.isArray(after) || after.length !== domain.caps.length || !after.some(x => x !== null) ||
            !after.every((v, i) => v === null || bounded(v, 0, domain.caps[i])) || !bounded(steps, 1, 8)) {
            throw Error('Invalid projected observation');
        }
        const total = before.reduce((a, b) => a + b);
        return { input, after, steps, total, visible: after.map((v, i) => i).filter(i => after[i] !== null) };
    });
}

function words(length, alpha) {
    let result = [[]];
    for (let depth = 0; depth < length; depth++) {
        const next = [];
        for (const prefix of result) for (let op = 0; op < alpha; op++) next.push([...prefix, op]);
        result = next;
    }
    return result;
}

function solve(stocks, observations) {
    const { maxTransfers = 3, maxUnits = 2, budget = 18000, maxAbsoluteError = 0 } = observations;
    if (!bounded(maxTransfers, 0, 4) || !bounded(budget, 1, 200000) || maxAbsoluteError !== 0) {
        throw Error('Exact backend supports depth 0..4 and zero measurement error');
    }
    const domain = new Domain(stocks.map(s => s.capacity), maxUnits);
    const rows = checkedRows(domain, observations.rows);
    const alpha = domain.alphabet.length;
    const represented = Array.from({ length: maxTransfers + 1 }, (_, d) => alpha ** d).reduce((a, b) => a + b);
    const stats = { represented, forwardTableEntries: alpha * domain.size, anchors: 0, prefixApplications: 0,
        suffixRows: 0, inverseCalls: 0, predecessorVisits: 0, wordVerifications: 0, byDepth: [] };
    const matches = [];
    const result = (complete, cause = null) => ({ domain, stats, matches, complete, cause });
    const anchors = [];
    for (const row of rows) {
        const fixed = row.visible.reduce((acc, i) => acc + row.after[i], 0);
        const unmeasuredCapacity = domain.caps.reduce((acc, cap, i) => acc + (row.after[i] === null ? cap : 0), 0);
        if (row.total < fixed || row.total > fixed + unmeasuredCapacity) {
            return result(true, { type: 'conservation', before: domain.points[row.input], after: row.after, total: row.total });
        }
        if (row.steps !== 1) continue;
        const targets = [];
        for (let c = 0; c < domain.size; c++) {
            const y = domain.points[c];
            if (row.visible.every(i => y[i] === row.after[i]) && y.reduce((a, b) => a + b) === row.total) {
                targets.push(c);
                if (targets.length > 48) break;
            }
        }
        // A wide row is still checked at final verification, just omitted from the index.
        if (targets.length <= 48) anchors.push({ input: row.input, targets });
    }
    anchors.sort((a, b) => a.targets.length - b.targets.length);
    stats.anchors = anchors.length;
    const lengths = new Map();
    function atLength(n) {
        if (!lengths.has(n)) lengths.set(n, words(n, alpha));
        return lengths.get(n);
    }
    for (let depth = 0; depth <= maxTransfers; depth++) {
        const frontLength = Math.floor(depth / 2);
        const front = atLength(frontLength), back = atLength(depth - frontLength);
        const powers = front.map((_, i) => 1n << BigInt(i));
        const indices = new Map(powers.map((bit, i) => [bit, i]));
        const all = (1n << BigInt(front.length)) - 1n;
        const indexed = anchors.map(({ input, targets }) => {
            const masks = new Map();
            front.forEach((prefix, i) => {
                const c = domain.run(prefix, input);
                stats.prefixApplications += prefix.length;
                masks.set(c, (masks.get(c) || 0n) | powers[i]);
            });
            return { targets, masks };
        });
        const phase = { depth, prefixes: front.length, suffixes: back.length, verified: 0, fit: 0, complete: false };
        stats.byDepth.push(phase);
        for (const suffix of back) {
            let surviving = all;
            for (const { targets, masks } of indexed) {
                stats.suffixRows++;
                let predecessors = targets;
                for (let i = suffix.length - 1; i >= 0 && predecessors.length; i--) {
                    const expanded = new Set();
                    for (const p of predecessors) {
                        stats.inverseCalls++;
                        const prior = domain.preimage(suffix[i], p);
                        stats.predecessorVisits += prior.length;
                        for (const q of prior) expanded.add(q);
                    }
                    predecessors = [...expanded];
                }
                let possible = 0n;
                for (const mid of predecessors) possible |= masks.get(mid) || 0n;
                surviving &= possible;
                if (surviving === 0n) break;
            }
            while (surviving) {
                if (stats.wordVerifications === budget) return result(false, { type: 'verification-budget', budget });
                const bit = surviving & -surviving;
                surviving ^= bit;
                const word = [...front[indices.get(bit)], ...suffix];
                stats.wordVerifications++;
                phase.verified++;
                if (rows.every(row => {
                    const y = domain.points[domain.run(word, row.input, row.steps)];
                    return row.visible.every(i => y[i] === row.after[i]);
                })) {
                    matches.push(word);
                    phase.fit++;
                }
            }
        }
        phase.complete = true;
    }
    return result(true);
}

function compareWords(a, b) {
    if (a.length !== b.length) return a.length - b.length;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
}

function partition(domain, matches) {
    const groups = new Map(), unique = [];
    for (const word of [...matches].sort(compareWords)) {
        const map = Uint32Array.from(domain.points, (_, i) => domain.run(word, i));
        const raw = Buffer.from(map.buffer), key = createHash('sha256').update(raw).digest('hex');
        const bucket = groups.get(key) || [];
        let group = bucket.find(g => Buffer.from(g.map.buffer).equals(raw));
        if (!group) {
            group = { map, words: [] };
            bucket.push(group); groups.set(key, bucket); unique.push(group);
        }
        group.words.push(word);
    }
    return unique;
}

function distinguish(domain, groups) {
    let best = null;
    for (let i = 0; i < domain.size; i++) {
        const frequencies = new Map();
        for (const group of groups) {
            const out = group.map[i];
            frequencies.set(out, (frequencies.get(out) || 0) + 1);
        }
        const score = groups.length ** 2 - [...frequencies.values()].reduce((s, n) => s + n * n, 0);
        if (score > (best?.score ?? 0)) best = { code: i, before: domain.points[i], score };
    }
    return best;
}

module.exports = { Domain, solve, partition, distinguish };
