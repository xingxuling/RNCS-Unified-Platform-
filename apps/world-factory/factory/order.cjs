'use strict';
const {createHash} = require('node:crypto');
const {Domain} = require('./solver.cjs');
const {resolveGoal} = require('./world-goal.cjs');

const infinity = 255;
const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const sha = data => createHash('sha256').update(data).digest('hex');
function fault(code, detail) {
    const error = new Error(code + ' ' + JSON.stringify(detail));
    error.code = code; error.detail = detail; throw error;
}
function need(ok, msg) { if (!ok) fault('invalid-order', msg); }
function keys(obj, allowed) { need(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k => allowed.includes(k)), 'unknown or missing record'); }
const label = x => typeof x === 'string' && x.trim().length > 0 && x.length <= 100;
function bounds(row, caps) {
    need(Array.isArray(row) && row.length === caps.length, 'stock coordinate count');
    return row.map((v,i) => {
        if (v === null) return [0,caps[i]];
        if (int(v,0,caps[i])) return [v,v];
        need(Array.isArray(v) && v.length === 2 && int(v[0],0,caps[i]) && int(v[1],v[0],caps[i]), 'invalid stock interval');
        return [...v];
    });
}
function normalized(order, stocks, participants) {
    keys(order,['title','total','origin','unitLimit','milestones','resilience']);
    const caps = stocks.map(s => s.capacity);
    need(caps.length >= 2 && caps.length <= 6 && caps.every(c => int(c,1,64)) &&
        caps.reduce((p,c) => p*(c+1),1) <= 16384,'finite product exceeds the exact world backend');
    need(label(order.title) && int(order.total,0,caps.reduce((a,b)=>a+b)) && int(order.unitLimit,1,4),'title, total or intervention bound');
    need(Array.isArray(order.milestones) && order.milestones.length >= 1 && order.milestones.length <= 20,'missing or excessive milestones');
    let prior = 0;
    const milestones = order.milestones.map(m => {
        keys(m,['at','title','stock']);
        need(label(m.title) && int(m.at,prior+1,24),'milestones need strictly increasing rounds, 1..24');
        prior = m.at; return {at:m.at,title:m.title,stock:bounds(m.stock,caps)};
    });
    const risk=order.resilience;
    if(risk!==undefined){
        keys(risk,['budget','failAttempts']);
        need(int(risk.budget,1,Math.min(4,prior)) && Array.isArray(risk.failAttempts) &&
            risk.failAttempts.length<=risk.budget &&
            risk.failAttempts.every((x,i)=>int(x,(risk.failAttempts[i-1]??0)+1,prior)),
            'expected 1..4 outages and strictly increasing intervention numbers within the horizon');
    }
    const origin = bounds(order.origin ?? caps.map(() => null),caps);
    stocks.forEach((s,i) => {
        if (s.initial === undefined) return;
        if (!int(s.initial,origin[i][0],origin[i][1])) fault('empty-origin',{stock:s.id,initial:s.initial,range:origin[i]});
        origin[i] = [s.initial,s.initial];
    });
    return {title:order.title, total:order.total, origin, unitLimit:order.unitLimit, quorum:participants,
        horizon:prior, milestones,...(risk?{resilience:{budget:risk.budget,failAttempts:[...risk.failAttempts]}}:{})};
}
const fits = (point, mask) => !mask || point.every((v,i) => v >= mask[i][0] && v <= mask[i][1]);

function planner(caps, word, goal) {
    const units = Math.max(1,goal.unitLimit,...word.map(r => r[2]));
    const d = new Domain(caps,units);
    const lookup = new Map(d.alphabet.map((e,i)=>[e.join(','),i]));
    const ops = word.map(e=>lookup.get(e.join(',')));
    need(ops.every(Number.isInteger),'unknown passive law');
    const permitted=goal.actionLinks && new Set(goal.actionLinks.flatMap(([a,b])=>[a+','+b,b+','+a]));
    const edges=d.alphabet.filter(([a,b,u])=>u<=goal.unitLimit&&(!permitted||permitted.has(a+','+b))), moves = [null,...edges];
    const byTime = new Map(goal.milestones.map(m=>[m.at,m.stock]));
    const budget=goal.resilience?.budget??0;
    const costs=Array.from({length:budget+1},()=>Array.from({length:goal.horizon+1},()=>new Uint8Array(d.size).fill(infinity)));
    const domain = d.points.map((p,i)=>p.reduce((a,b)=>a+b)===goal.total?i:-1).filter(i=>i>=0);
    for(const layers of costs){
        const final = layers[goal.horizon];
        for (const i of domain) if (fits(d.points[i],byTime.get(goal.horizon))) final[i]=0;
    }
    // Invert the passive word first. Reserve the cheapest continuation among potentially many targets.
    for (let t=goal.horizon-1;t>=0;t--) {
        // At x, a cancelled intervention runs the same passive word from x.
        let cancelled;
        for(const layers of costs){
            let mid=layers[t+1];
            for (let r=ops.length-1;r>=0;r--) {
                const back=new Uint8Array(d.size).fill(infinity);
                for (const y of domain) if (mid[y]!==infinity)
                    for (const x of d.preimage(ops[r],y)) if (mid[y]<back[x]) back[x]=mid[y];
                mid=back;
            }
            const here=layers[t];
            for (const y of domain) {
                if (mid[y]===infinity) continue;
                if (mid[y]<here[y]) here[y]=mid[y];
                const q=d.points[y];
                for (const [a,b,u] of edges) {
                    if (q[a]+u>caps[a] || q[b]<u) continue;
                    const x=y+u*(d.stride[a]-d.stride[b]);
                    const worst=cancelled?Math.max(mid[y],cancelled[x]):mid[y];
                    if (worst+1<here[x]) here[x]=worst+1;
                }
            }
            cancelled=mid;
            const predicate=byTime.get(t);
            if (predicate) for (const x of domain) if (!fits(d.points[x],predicate)) here[x]=infinity;
        }
    }
    const layers=costs[budget];
    function choices(stock, t, left=budget) {
        if (!int(t,0,goal.horizon-1)) return [];
        const before=d.encode(stock), actions=[];
        moves.forEach((edge,id) => {
            let mid=before;
            if (edge) {
                const [a,b,u]=edge;
                if (stock[a]<u || caps[b]-stock[b]<u) return;
                mid+=u*(d.stride[b]-d.stride[a]);
            }
            const end=d.run(ops,mid), cost=costs[left][t+1][end];
            if(budget){
                const alternative=edge&&left?d.run(ops,before):null;
                const loss=alternative===null?0:costs[left-1][t+1][alternative];
                const worst=Math.max(cost,loss);
                actions.push({id,edge,after:d.points[end],remaining:cost===infinity?null:cost,
                    cancelled:alternative===null?null:d.points[alternative],
                    worst:worst===infinity?null:worst+Number(!!edge),
                    recommended:worst!==infinity&&worst+Number(!!edge)===costs[left][t][before]});
                return;
            }
            actions.push({id, edge, after:d.points[end], remaining:cost===infinity?null:cost});
        });
        return actions;
    }
    return {d,domain,layers,costs,choices};
}

function compileOrder(spec, routing=null) {
    const raw=routing?routing.input:spec.goals.dynamics;
    need(raw && Array.isArray(raw.stocks) && raw.observations,'world goal needs observations of its law');
    const goal=normalized(spec.goals.order,raw.stocks,spec.goals.cooperation.participants);
    if(routing) goal.actionLinks=routing.actionLinks;
    const fitted=routing?{status:'identified',words:[routing.result.word],goal:{goals:{dynamics:raw}}}:resolveGoal(spec);
    if(fitted.status!=='identified') fault('law-'+fitted.status,{next:fitted.nextObservation,
        alternatives:fitted.possibleAfter,reason:fitted.evidence.reason,behaviors:fitted.evidence.behaviors});
    const word=fitted.words[0], caps=raw.stocks.map(s=>s.capacity);
    const {d,domain,layers,costs}=planner(caps,word,goal);
    const counts=layers.map(layer=>domain.filter(c=>layer[c]!==infinity).length);
    const starts=domain.filter(c=>fits(d.points[c],goal.origin) && layers[0][c]!==infinity);
    if (!starts.length) fault('empty-origin-preimage',{total:goal.total,origin:goal.origin,layerCounts:counts,
        originStates:domain.filter(c=>fits(d.points[c],goal.origin)).length});
    const max=Math.max(...starts.map(c=>layers[0][c])), hardest=starts.filter(c=>layers[0][c]===max);
    const start=hardest[spec.seed%hardest.length], initial=d.points[start];
    const hashes=layers.map(x=>sha(x));
    const proof={fullProduct:d.size,conservedStates:domain.length,compatibleStarts:starts.length,
        minInterventions:max,layerCounts:counts,costSHA256:hashes,minimumLawLength:word.length,equivalentWords:fitted.words.length};
    if(goal.resilience) proof.resilience={
        costSHA256:costs.map(rows=>rows.map(row=>sha(row))),
        attemptsByBudget:costs.map(rows=>rows[0][start])};
    if(routing){delete proof.equivalentWords;proof.lawScope='shortest full slides on selected links, clean buffer';}
    const tag=Buffer.from(sha(JSON.stringify([spec.seed,goal.milestones,word])),'hex');
    const passage={rx:(tag[0]%2?1:-1)*(3+tag[1]%4),rz:(tag[2]%2?1:-1)*(1+tag[3]%4)};
    const planned={schema:'rncs.world-order/1',...goal,initial,word,passage,proof};
    const input=fitted.goal.goals.dynamics;
    input.stocks=input.stocks.map((s,i)=>({...s,initial:initial[i]}));
    input.actions={...input.actions,maxUnits:Math.max(input.actions?.maxUnits??2,goal.unitLimit)};
    return {planned,input};
}
module.exports={compileOrder,planner,fits,infinity};
