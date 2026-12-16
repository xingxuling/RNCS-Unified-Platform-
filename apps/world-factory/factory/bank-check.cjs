'use strict';
const assert=require('node:assert/strict'),{compile,validate}=require('./compiler.cjs');
const make=require('../resonance/machine.cjs').createDynamics;
const spec=require('../examples/00-bank.json'),base=compile(spec);
validate(base);
const field=x=>({size:181,height:Array.from({length:181**2},(_,i)=>Math.abs(i%181-90-x)/20)});
const plan=x=>require('./watershed.cjs').plan(base.habitat,field(x));
const left=plan(7),right=plan(18);
assert(left.channel.every(x=>x===7)&&right.channel.every(x=>x===18));
assert(right.gates.every((p,i)=>p.x-left.gates[i].x===11&&right.places[i].x-left.places[i].x===11));
const report=[];
for(const closed of [-1,0,1,2]){
    const manifest=compile({...spec,goals:{...spec.goals,bank:{closed}}}),h=manifest.habitat;
    const ref=make({manifest});
    let d=make({manifest}),before=d.publicState(),restored=false,moves=0;
    for(let t=1;t<=240;t++){
        d.tick();ref.tick();
        const state=d.publicState();
        assert.equal(state.stocks.reduce((s,p)=>s+p.quantity,0),4);
        state.agents.forEach((a,i)=>{
            const {x,z}=a.position,old=before.agents[i].position;
            const step=Math.hypot(x-old.x,z-old.z);
            assert(step<=2.000001);
            if(step>0)moves++;
            assert(h.places.every(p=>Math.hypot(x-p.x,z-p.z)>3));
            const home=h.places.findIndex(p=>p.stock===a.home);
            if(a.destination)assert(h.routes[home][h.places.findIndex(p=>p.stock===a.destination)]);
            if(closed>=0)assert(home<=closed?z>=h.gates[closed].z:z<=h.gates[closed+1].z);
        });
        if(!restored&&state.agents.some(a=>a.destination)&&moves){
            const snapshot=JSON.parse(JSON.stringify(d.save()));
            d=make({manifest},snapshot);restored=true;
            snapshot.state.agents.find(a=>a.trip).trip.step=9999;
            assert.throws(()=>make({manifest},snapshot));
        }
        assert.deepEqual(d.publicState(),ref.publicState());
        before=state;
    }
    assert(restored&&moves);
    assert.equal(before.traffic.reduce((x,y)=>x+y),before.agents.reduce((n,a)=>n+a.actions,0));
    report.push({closed,moves,traffic:before.traffic,actions:before.agents.map(a=>a.actions)});
}
assert(report[0].actions[0]>0&&report[1].actions[0]===0);
assert(report[3].traffic[3]===0);
console.log(JSON.stringify(report));
