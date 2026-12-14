'use strict';
// Exact inverse over clean port permutations. A full marker may slide only into the hole.
const assert = require('node:assert/strict');
const {initial,advance} = require('../resonance/machine.cjs');
const sequence = n => Array.from({length:n},(_,i)=>i);
const code = a => a.join('');
const pop = mask => { let k=0; for(;mask;mask&=mask-1) k++; return k; };
const allEdges = n => sequence(n+1).flatMap(i=>sequence(i).map(j=>[j,i]));
const tables = new Map();
function requireInput(ok, detail) { if(!ok) throw Error('invalid-routing: '+detail); }
function arrangements(items) {
    if(!items.length) return [[]];
    return items.flatMap((x,i)=>arrangements(items.filter((_,j)=>i!==j)).map(t=>[x,...t]));
}
function space(n) {
    if(tables.has(n)) return tables.get(n);
    const edges=allEdges(n), nodes=arrangements(sequence(n+1)), ids=new Map(nodes.map((a,i)=>[code(a),i]));
    const clean=new Map();
    const moves=nodes.map((a,i)=>{
        const hole=a.indexOf(n);
        if(hole===n) clean.set(code(sequence(n).map(k=>a.indexOf(k))),i);
        return edges.flatMap(([u,v],e)=>{
            if(hole!==u && hole!==v) return [];
            const from=hole===u?v:u, next=a.slice(); next[hole]=a[from]; next[from]=n;
            return [{bit:1<<e, dest:ids.get(code(next)), from, to:hole}];
        });
    });
    const result={n,edges,nodes,clean,moves}; tables.set(n,result); return result;
}
function closure(s,mask,retain=false) {
    const dist=new Int16Array(s.nodes.length).fill(-1), queue=new Uint16Array(s.nodes.length);
    const back=retain?new Map():null;
    dist[0]=0; let end=1;
    for(let k=0;k<end;k++) {
        const i=queue[k];
        for(const e of s.moves[i]) if((mask&e.bit) && dist[e.dest]<0) {
            queue[end++]=e.dest; dist[e.dest]=dist[i]+1;
            if(retain) back.set(e.dest,{prior:i,from:e.from,to:e.to});
        }
    }
    const laws=[...s.clean].filter(([,i])=>dist[i]>=0).map(([p])=>p).sort();
    return {dist,back,laws,states:end};
}
function parse(g) {
    const allowed=['ports','buffer','capacity','destination','family','fixed','available','maxLinks','mode'];
    requireInput(g && typeof g==='object' && Object.keys(g).every(k=>allowed.includes(k)),'unknown field');
    const n=g.ports?.length;
    requireInput(Array.isArray(g.ports)&&n>=2&&n<=5,'two through five visible ports');
    const ids=[...g.ports,g.buffer];
    requireInput(ids.every(v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=48&&!/[\x00-\x1f\x7f]/.test(v))&&new Set(ids).size===n+1,'distinct port names');
    requireInput(Number.isInteger(g.capacity)&&g.capacity>=1&&g.capacity<=4,'capacity 1..4');
    const s=space(n);
    function perm(a) {
        requireInput(Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n)&&new Set(a).size===n,'expected a permutation');
        return code(a);
    }
    const target=perm(g.destination);
    requireInput(g.family==='all'||(Array.isArray(g.family)&&g.family.length>=1&&g.family.length<=s.clean.size),'required family');
    const goals=new Set(g.family==='all'?s.clean.keys():g.family.map(perm));
    requireInput(goals.has(target),'destination must be in the required family');
    const mode=g.mode??'cover'; requireInput(['cover','exact'].includes(mode),'mode cover or exact');
    function mask(list) {
        requireInput(Array.isArray(list)&&list.length<=s.edges.length,'invalid installed links');
        let m=0;
        for(const pair of list) {
            requireInput(Array.isArray(pair)&&pair.length===2&&pair.every(i=>Number.isInteger(i)&&i>=0&&i<=n)&&pair[0]!==pair[1],'invalid link');
            const [a,b]=pair, e=s.edges.findIndex(([u,v])=>u===Math.min(a,b)&&v===Math.max(a,b));
            requireInput(!(m&(1<<e)),'duplicate link'); m|=1<<e;
        }
        return m;
    }
    const fixed=mask(g.fixed??[]), available=mask(g.available??s.edges);
    const max=g.maxLinks??pop(available);
    requireInput((fixed&available)===fixed&&Number.isInteger(max)&&max>=pop(fixed)&&max<=pop(available),'fixed, available and maxLinks inconsistent');
    return {s,fixed,available,max,goals,mode,target,ids};
}
function delta(laws, goals) {
    const have=new Set(laws);
    return {missing:[...goals].filter(v=>!have.has(v)).sort(),additional:laws.filter(v=>!goals.has(v))};
}
function solveRouting(g) {
    const {s,fixed,available,max,goals,mode,target}=parse(g);
    const links=m=>s.edges.filter((_,i)=>m&(1<<i));
    const inspect=(m,keep=false)=>{
        const c=closure(s,m,keep), d=delta(c.laws,goals);
        const lengths=c.laws.filter(k=>goals.has(k)).map(k=>c.dist[s.clean.get(k)]);
        const score=d.missing.length+(mode==='exact'?d.additional.length:0);
        return {m,c,d,score,worst:Math.max(0,...lengths),sum:lengths.reduce((a,b)=>a+b,0)};
    };
    const key=r=>[r.score,pop(r.m),r.worst,r.sum,r.m];
    const better=(r,v)=>{
        if(!v) return true; const a=key(r),b=key(v);
        for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return a[i]<b[i]; return false;
    };
    const describe=r=>({links:links(r.m),reachable:r.c.laws.length,covered:goals.size-r.d.missing.length,
        missing:r.d.missing,additional:r.d.additional,states:r.c.states,worstSlides:r.worst,totalSlides:r.sum});
    const free=available^fixed, groups=Array.from({length:max+1},()=>[]);
    for(let bits=free;;bits=(bits-1)&free) {
        const m=bits|fixed,k=pop(m); if(k<=max) groups[k].push(m);
        if(!bits) break;
    }
    const rounds=[];let closest,winner;
    for(let k=pop(fixed);k<=max;k++) {
        let matches=0,best;
        for(const m of groups[k]) {
            const r=inspect(m); if(better(r,best)) best=r;
            if(r.score===0) matches++;
        }
        if(better(best,closest)) closest=best;
        rounds.push({links:k,examined:groups[k].length,matches,best:describe(best)});
        if(matches) { winner=best;break; }
    }
    const r=inspect((winner??closest).m,true);
    // Reconstruct a nested, verified chain. Even zero single-edge gains remain eligible.
    const path=[r]; let ancestor=r.m;
    while(ancestor!==fixed) {
        let best;
        for(let i=0;i<s.edges.length;i++) if((ancestor&~fixed)&(1<<i)) {
            const choice=inspect(ancestor^(1<<i)); if(better(choice,best)) best=choice;
        }
        ancestor=best.m; path.unshift(best);
    }
    const edgeAblations=links(r.m).map(([a,b])=>{
        const bit=1<<s.edges.findIndex(([u,v])=>u===a&&v===b);
        const child=inspect(r.m^bit);
        return {edge:[a,b],wasFixed:!!(fixed&bit),covered:goals.size-child.d.missing.length,
            lost:r.c.laws.filter(k=>goals.has(k)&&!child.c.laws.includes(k)),missing:child.d.missing};
    });
    const result={schema:'rncs.clean-routing/1',status:winner?'solved':'infeasible-within-contract',mode,goalCount:goals.size,
        target,capacity:g.capacity,rounds,chain:path.map(describe),selected:describe(r),edgeAblations};
    if(!winner) return result;
    const word=[];let pos=s.clean.get(target);
    while(pos!==0){const e=r.c.back.get(pos);word.push([e.from,e.to,g.capacity]);pos=e.prior;}
    result.word=word.reverse();result.optimalSlides=word.length;result.optimalUnitSteps=word.length*g.capacity;
    return result;
}
function observations(n,c,dest) {
    let q=1, columns=[];
    while(columns.length<n) {
        q++; columns=sequence(1<<q).filter(v=>pop(v)===Math.floor(q/2));
    }
    return sequence(q).map(r=>{
        const before=sequence(n).map(i=>columns[i]&(1<<r)?c:0), after=Array(n).fill(0);
        dest.forEach((to,i)=>after[to]=before[i]);
        return {before:[...before,0],after:[...after,0],steps:1};
    });
}
function compileRouting(g) {
    const result=solveRouting(g);
    if(result.status!=='solved') {
        const e=Error(result.status+' '+JSON.stringify(result.selected));e.code=result.status;e.detail=result;throw e;
    }
    const ids=[...g.ports,g.buffer],n=g.ports.length;
    const input={stocks:ids.map((id,i)=>i===n?{id,capacity:g.capacity,initial:0}:{id,capacity:g.capacity}),
        schedules:result.word.map(([a,b,u])=>({from:ids[a],to:ids[b],units:u,every:1})),
        observations:{rows:observations(n,g.capacity,g.destination),maxTransfers:0,maxUnits:1,budget:1,maxAbsoluteError:0}};
    return {result,input,actionLinks:result.selected.links.filter(([a,b])=>a<n&&b<n)};
}
function verifyRouting(m) {
    const g=m.source.goals.routing, p=m.dynamics.program, r=m.routing, n=g.ports.length;
    assert.equal(r.status,'solved');
    const edges=new Set(r.selected.links.map(e=>e.join(',')));
    assert.deepEqual(p.schedules.map(t=>[t.from,t.to,t.units]),r.word);
    for(const [u,v] of r.word) assert.ok(edges.has([Math.min(u,v),Math.max(u,v)].join(',')));
    const count=(g.capacity+1)**n;
    for(let k=0;k<count;k++) {
        let i=k;const input=sequence(n).map(()=>{const x=i%(g.capacity+1);i=Math.floor(i/(g.capacity+1));return x;});
        const state=initial(p);state.stock=[...input,0];advance(p,state,false);
        const out=Array(n).fill(0); g.destination.forEach((j,h)=>out[j]=input[h]);
        assert.deepEqual(state.stock,[...out,0]);
    }
    return {schema:'rncs.clean-routing-acceptance/1',world:m.id,cleanStates:count,largestAbsoluteError:0,
        availableLaws:r.selected.reachable,requiredLaws:r.goalCount,law:g.destination,
        slides:r.optimalSlides,unitSteps:r.optimalUnitSteps,observationRows:p.stocks.length?m.dynamics.evidence.observations.rows:0};
}
module.exports={solveRouting,compileRouting,verifyRouting,observations,space,closure};
