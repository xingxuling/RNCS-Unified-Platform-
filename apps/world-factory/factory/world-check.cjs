'use strict';
const assert=require('node:assert/strict');
const compile=require('./compiler.cjs').compile,make=require('../resonance/machine.cjs').createDynamics;
const k=require('../web/kernel.js'),regions=require('../web/regions.js');
for(const file of require('node:fs').readdirSync('examples').filter(x=>x.endsWith('.json'))){
    const m=compile(require('../examples/'+file)),area=regions.describe(m.seed,m.theme,0,0,m);
    const w=k.createWorld(k.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine);
    const {layout,geometry}=require('./stream-proof.cjs').proof(m,area,w);
    assert(layout.bytes<=layout.budget && layout.budget<=8388608);
    assert.equal(geometry.length,layout.pools.reduce((n,p)=>n+p.count,0));
    assert(layout.pools.find(p=>p.kind==='terrain').count>0);
    if(file==='00-living-valley.json')assert(layout.pools.every(p=>p.count && p.slots));
    console.log(file,geometry.length,layout.bytes);
}
const m=compile(require('../examples/00-living-valley.json')),control=make({manifest:m});
const land={seed:m.seed,spawn:{x:39,z:43,yaw:-.71},habitat:m.habitat,floor:()=>0};
const {residents}=require('../web/morphology.js');
let run=make({manifest:m});
for(let i=1;i<=60;i++){
    control.tick();run.tick();
    const state=run.publicState(),far=i>5&&i<55;
    const view=residents(land,{dynamics:state},i,far?{x:-120,z:-120}:land.spawn);
    assert.equal(view.length,3);
    if(far)assert(view.every(v=>v.lod===2));
    if(i===30)run=make({manifest:m},JSON.parse(JSON.stringify(run.save())));
    assert.deepEqual(run.publicState(),control.publicState());
}
const state=run.publicState();
assert(state.agents.some(a=>a.actions>0));
console.log('60 ticks including reload',state.agents.map(a=>a.actions),state.stocks.map(s=>s.quantity));
