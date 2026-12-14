'use strict';
// Invert the known equal two-tap average along a permutation of spatial sites.
// Nullspace coordinates are indexed by the least-numbered site of each even cycle.
function fieldPlan(next) {
    if(!Array.isArray(next)||!next.length||next.length>65536||
        next.some(i=>!Number.isInteger(i)||i<0||i>=next.length)||new Set(next).size!==next.length)
        throw Error('expected a permutation of 1..65536 site indices starting at zero');
    const cycles=[], seen=new Uint8Array(next.length);
    for(let i=0;i<next.length;i++) if(!seen[i]) {
        const loop=[];let j=i;
        while(!seen[j]) {loop.push(j);seen[j]=1;j=next[j];}
        cycles.push(loop);
    }
    return {size:next.length,cycles,anchors:cycles.filter(c=>c.length%2===0).map(c=>c[0])};
}
function vector(field,size) {
    if(!field||field.length!==size||!Array.from(field).every(Number.isFinite))throw Error('invalid finite field');
}
function capture(plan,field) {
    vector(field,plan.size);return plan.anchors.map(i=>[i,field[i]]);
}
function invert(plan,after,anchors=[],tolerance=0) {
    vector(after,plan.size);
    if(!Number.isFinite(tolerance)||tolerance<0||!Array.isArray(anchors))throw Error('invalid precision or anchors');
    const optional=new Set(plan.anchors),fixed=new Map();
    for(const row of anchors) {
        if(!Array.isArray(row)||row.length!==2||!optional.has(row[0])||!Number.isFinite(row[1])||fixed.has(row[0]))
            throw Error('invalid or duplicated even-cycle anchor');
        fixed.set(row[0],row[1]);
    }
    const answer=Array(plan.size).fill(0),missing=[],failures=[];
    for(const loop of plan.cycles) {
        const k=loop[0],last=loop.at(-1);
        for(let j=1;j<loop.length;j++) answer[loop[j]]=2*after[loop[j]]-answer[loop[j-1]];
        const defect=2*after[k]-answer[last],odd=loop.length%2===1;
        if(!odd && Math.abs(defect)>tolerance){failures.push({cycle:k,alternatingSum:defect/2});continue;}
        if(!odd&&!fixed.has(k)) missing.push(k);
        const base=odd?defect/2:(fixed.get(k)??0);
        loop.forEach((site,j)=>{answer[site]+=(j%2?-1:1)*base;});
    }
    if(failures.length) return {status:'outside-image',failures};
    return {status:missing.length?'family':'unique',old:answer,freeAnchors:missing,
        dimension:missing.length,rank:plan.size-plan.anchors.length,tolerance};
}
function torus(size,dx,dy) {
    if(!Number.isInteger(size)||size<1||size>256||![dx,dy].every(Number.isSafeInteger))throw Error('invalid torus');
    const mod=x=>(x%size+size)%size;
    return Array.from({length:size*size},(_,i)=>mod(Math.floor(i/size)+mod(dy))*size+mod(i%size+mod(dx)));
}
module.exports={fieldPlan,capture,invert,torus};
