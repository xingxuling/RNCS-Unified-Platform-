'use strict';
const assert=require('node:assert/strict');
const {compile,validate}=require('./compiler.cjs'),{crosses,clearance}=require('./settlement.cjs');
const {createDynamics}=require('../resonance/machine.cjs');
const spec=require('../examples/00-auto.json');
function build(seed,resources){
    return compile({...spec,seed,goals:{...spec.goals,settlement:{resources}}});
}
for(const bad of [7,49,12.3,null,'24'])assert.throws(()=>build(1,bad));
const rows=[];
for(const seed of [4719,0,1,7,42,101,933,4294967295]){
    let channel,previous=0;
    for(const resources of [8,16,24,32,40,48]){
        const manifest=build(seed,resources),{places,gates,roads,routes}=manifest.habitat;
        assert.deepEqual(validate(JSON.parse(JSON.stringify(manifest))),manifest);
        channel??=manifest.habitat.channel;
        assert.deepEqual(channel,manifest.habitat.channel);
        assert(places.length>=previous&&places.length>=2&&places.length<=8);
        previous=places.length;
        for(const e of roads){
            const a=gates[e.a],b=gates[e.b];
            assert(places.every(p=>clearance(a,b,p)>=3.5));
            assert(!roads.some(r=>crosses(a,b,gates[r.a],gates[r.b])));
        }
        let multi=0;
        for(const [i,col] of routes.entries())for(const [j,line] of col.entries()){
            assert.deepEqual(line[0],gates[i]);assert.deepEqual(line.at(-1),gates[j]);
            for(let k=1;k<line.length;k++){
                const p=line[k],q=line[k-1];
                assert(Math.hypot(p.x-q.x,p.z-q.z)<=2.000001);
                assert(roads.some(r=>[p,q].every(v=>clearance(gates[r.a],gates[r.b],v)<1e-6)));
                if(k<line.length-1&&gates.some(g=>p.x===g.x&&p.z===g.z))multi++;
            }
        }
        const ref=createDynamics({manifest});
        let run=createDynamics({manifest}),reload=false;
        for(let t=0;t<180;t++){
            ref.tick();run.tick();
            const state=run.publicState();
            if(!reload&&state.agents.some(a=>a.destination)){
                const save=run.save();
                if(save.state.agents.some(a=>a.trip?.step>0)){
                    run=createDynamics({manifest},JSON.parse(JSON.stringify(save)));reload=true;
                }
            }
            assert.deepEqual(run.publicState(),ref.publicState());
            assert.equal(state.stocks.reduce((sum,p)=>sum+p.quantity,0),resources);
        }
        assert(reload);
        rows.push({seed,resources,...manifest.dynamics.evidence,multi,homes:run.publicState().agents.map(a=>a.home),
            capacities:places.map(p=>p.capacity),traffic:run.publicState().traffic});
    }
}
assert(rows.some(r=>r.multi)&&rows.some(r=>r.roads>=r.sites));
assert(new Set(rows.filter(r=>r.resources===32).map(r=>JSON.stringify(r.homes))).size>1);
console.log(JSON.stringify(rows));
