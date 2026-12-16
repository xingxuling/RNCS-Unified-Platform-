'use strict';
const {compile}=require('./compiler.cjs');
const {verifyOrder}=require('./verify-order.cjs');

// Passive transport may oscillate. Never assume feasibility is monotone in time.
function repair(source){
    const rows=source.goals?.order?.milestones;
    if(!Array.isArray(rows)||!rows.length)throw Error('Expected world order milestones');
    const rejected=[];
    for(let shift=0;shift<=24;shift++){
        const spec=structuredClone(source);
        for(const row of spec.goals.order.milestones)row.at+=shift;
        try{
            const m=compile(spec);
            verifyOrder(m);
            return {spec,shift,rejected};
        }catch(error){
            if(error.code!=='empty-origin-preimage')throw error;
            rejected.push({shift,states:error.detail.originStates,counts:error.detail.layerCounts});
            if(rows.at(-1).at+shift>=24)break;
        }
    }
    throw Error('No feasible uniform deadline shift within 24 rounds '+JSON.stringify(rejected));
}
module.exports={repair};
