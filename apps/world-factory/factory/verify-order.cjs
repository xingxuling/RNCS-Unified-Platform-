'use strict';
// Enumerate forward transitions through the shipped simulation. This checker does not import the inverse planner.
const {createHash}=require('node:crypto');
const {initial,advance,transfer}=require('../resonance/machine.cjs');
const assert=require('node:assert/strict');
function verifyOrder(manifest) {
    const g=manifest.order,p=manifest.dynamics.program,caps=p.stocks.map(s=>s.capacity),size=caps.reduce((v,c)=>v*(c+1),1);
    const index=xs=>xs.reduce((v,x,i)=>v*(caps[i]+1)+x,0);
    const points=[];
    function visit(prefix, sum) {
        if(prefix.length===caps.length){if(sum===g.total)points.push({x:prefix,i:index(prefix)});return;}
        for(let v=0;v<=caps[prefix.length]&&sum+v<=g.total;v++)visit([...prefix,v],sum+v);
    }
    visit([],0);
    const choices=[null];
    for(let a=0;a<caps.length;a++)for(let b=0;b<caps.length;b++)if(a!==b&&
        (!g.actionLinks||g.actionLinks.some(([u,v])=>(a===u&&b===v)||(a===v&&b===u))))
        for(let u=1;u<=g.unitLimit;u++)choices.push([a,b,u]);
    let transitions=0;
    for(const state of points) {
        state.out=[];
        for(let c=0;c<choices.length;c++) {
            const edge=choices[c],s=initial(p);s.stock=state.x.slice();
            if(edge){
                const [a,b,u]=edge;if(s.stock[a]<u||caps[b]-s.stock[b]<u)continue;
                assert.equal(transfer(p,s,a,b,u),u);
            }
            advance(p,s,false);
            assert.equal(s.stock.reduce((n,x)=>n+x),g.total);
            state.out.push({choice:c,dest:index(s.stock),paid:edge?1:0});transitions++;
        }
    }
    const match=(s,r)=>!r||s.every((x,i)=>r[i][0]<=x&&x<=r[i][1]);
    const stages=new Map(g.milestones.map(m=>[m.at,m.stock]));
    const layers=Array.from({length:g.horizon+1},()=>new Uint8Array(size).fill(255));
    for(let t=g.horizon;t>=0;t--)for(const state of points) {
        if(!match(state.x,stages.get(t)))continue;
        if(t===g.horizon){layers[t][state.i]=0;continue;}
        let best=255;
        for(const child of state.out)best=Math.min(best,child.paid+layers[t+1][child.dest]);
        layers[t][state.i]=best;
    }
    const hash=x=>createHash('sha256').update(x).digest('hex');
    const hashes=layers.map(hash),counts=layers.map(x=>points.filter(s=>x[s.i]<255).length);
    assert.deepEqual(hashes,g.proof.costSHA256);assert.deepEqual(counts,g.proof.layerCounts);
    const origin=points.filter(s=>match(s.x,g.origin)&&layers[0][s.i]<255);
    assert.equal(origin.length,g.proof.compatibleStarts);
    assert.deepEqual(p.stocks.map(s=>s.initial),g.initial);
    const min=layers[0][index(g.initial)];assert.equal(g.proof.minInterventions,min);
    const hardest=Math.max(...origin.map(s=>layers[0][s.i]));
    const ties=origin.filter(s=>layers[0][s.i]===hardest);
    assert.deepEqual(ties[manifest.seed%ties.length].x,g.initial);
    let cur=index(g.initial);const witness=[],byId=new Map(points.map(s=>[s.i,s]));
    for(let t=0;t<g.horizon;t++) {
        const node=byId.get(cur),child=node.out.find(v=>v.paid+layers[t+1][v.dest]===layers[t][cur]);
        assert.ok(child);cur=child.dest;const actual=byId.get(cur).x;
        assert.ok(match(actual,stages.get(t+1)));
        witness.push({round:t+1,choice:child.choice,edge:choices[child.choice],after:actual});
    }
    return {schema:'rncs.world-order-acceptance/1',world:manifest.id,
        criterion:'Every exact forward minimum-cost layer agrees with the inverse image; every milestone is met on the witness.',
        fullProduct:size,conservedStates:points.length,legalStateActionPairs:transitions,
        layers:layers.length,layerCounts:counts,checkedCostEntries:size*layers.length,costSHA256:hashes,minimumInterventions:min,witness};
}
module.exports={verifyOrder};
