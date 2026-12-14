'use strict';
const {initial,advance,transfer}=require('./machine.cjs');
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const demand=(v,message)=>{if(!v)throw Error(message);};
function exactKeys(obj,keys){demand(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>keys.includes(k)),'Unknown observation field');}
function normalize(o,stocks){
    exactKeys(o,['rows','maxTransfers','maxUnits','budget','maxAbsoluteError']);
    demand(stocks.length<=6,'At most six measured stocks per inverse');
    const {rows,maxTransfers=3,maxUnits=2,budget=18000,maxAbsoluteError=0}=o;
    demand(int(maxTransfers,0,4)&&int(maxUnits,1,4)&&int(budget,1,200000)&&int(maxAbsoluteError,0,4096),'Invalid search limits');
    demand(Array.isArray(rows)&&int(rows.length,1,64),'An inverse needs 1 to 64 measurement rows');
    const source=rows.map(r=>{
        exactKeys(r,['before','after','steps']);const steps=r.steps??1;
        demand(int(steps,1,8)&&Array.isArray(r.before)&&Array.isArray(r.after)&&r.before.length===stocks.length&&r.after.length===stocks.length,'Invalid observation dimensions');
        demand(r.before.every((v,i)=>int(v,0,stocks[i].capacity))&&r.after.every((v,i)=>v===null||int(v,0,stocks[i].capacity))&&r.after.some(v=>v!==null),'An observation is outside capacity or has no measured output');
        return {before:[...r.before],after:[...r.after],steps};
    });
    return {rows:source,maxTransfers,maxUnits,budget,maxAbsoluteError};
}
function candidates(program,spec){
    const options=[];
    for(let from=0;from<program.stocks.length;from++)for(let to=0;to<program.stocks.length;to++){
        if(to===from)continue;
        for(let units=1;units<=spec.maxUnits;units++)options.push({from,to,units,every:1,phase:0,start:0,end:1000000000});
    }
    return options;
}
function runTrace(base,edges,before,steps){
    if(!base.rules.length&&!base.schedules.length&&!base.agents.length){
        const s={stock:before.slice(),activity:0};
        for(let t=0;t<steps;t++)for(const e of edges)transfer(base,s,e.from,e.to,e.units);
        return s.stock;
    }
    const p={...base,schedules:[...base.schedules,...edges]},s=initial(p);
    s.stock=before.slice();
    for(let i=0;i<steps;i++)advance(p,s,false);
    return s.stock;
}
function disagreement(base,a,b){
    const capacities=base.stocks.map(s=>s.capacity),states=capacities.reduce((p,c)=>p*BigInt(c+1),1n);
    const limit=Number(states<2048n?states:2048n);
    for(let code=0;code<limit;code++){
        // Spread a bounded set over the product if full enumeration is too expensive.
        let x=BigInt(code)*states/BigInt(limit);
        const before=capacities.map(cap=>{const radix=BigInt(cap+1),v=Number(x%radix);x/=radix;return v;});
        const first=runTrace(base,a,before,1),second=runTrace(base,b,before,1);
        if(first.some((v,i)=>v!==second[i]))return {before,first,second,statesTested:code+1};
    }
    return {statesTested:limit,wholeProduct:states===BigInt(limit),oneStepScope:true};
}
function solve(base,spec,acceptExtra=()=>true){
    const alphabet=candidates(base,spec),limits={maxTransfers:spec.maxTransfers,maxUnits:spec.maxUnits,budget:spec.budget};
    const inputBytes=Buffer.byteLength(JSON.stringify(spec.rows));
    let examined=0,exhausted=false,best=null,count=0,ties=[],depthComplete=-1;
    const byDepth=[];
    function evaluate(edges){
        if(examined===spec.budget){exhausted=true;return;}
        examined++;let peak=0,total=0;
        for(const row of spec.rows){
            const after=runTrace(base,edges,row.before,row.steps);
            for(let i=0;i<after.length;i++)if(row.after[i]!==null){
                const d=Math.abs(after[i]-row.after[i]);peak=Math.max(peak,d);total+=d;
            }
            if(best&&(peak>best.peak||peak===best.peak&&total>best.total))return;
        }
        if(!acceptExtra(edges))return;
        const better=!best||peak<best.peak||peak===best.peak&&(total<best.total||total===best.total&&edges.length<best.length);
        if(better){best={peak,total,length:edges.length};ties=[];count=0;}
        if(peak===best.peak&&total===best.total&&edges.length===best.length){
            count++;if(ties.length<8)ties.push(edges.slice());
        }
    }
    function visit(length,edges){
        if(edges.length===length){evaluate(edges);return;}
        for(const e of alphabet){if(exhausted)return;edges.push(e);visit(length,edges);edges.pop();}
    }
    for(let depth=0;depth<=spec.maxTransfers;depth++){
        const start=examined;visit(depth,[]);byDepth.push({depth,examined:examined-start,complete:!exhausted});
        if(exhausted)break;depthComplete=depth;if(best?.peak===0)break;
    }
    const edgeNames=edges=>edges.map(e=>({from:base.stocks[e.from].id,to:base.stocks[e.to].id,units:e.units}));
    const evidence={inverse:'ordered conservative transfers fitted to independent, optionally masked stock observations',
        rows:spec.rows.length,inputBytes,limits,alphabet:alphabet.length,byDepth,examined,depthComplete,budgetExhausted:exhausted,
        error:best,matchingBestProgramsScanned:count,examples:ties.map(edgeNames),
        scope:'Minimum instruction length only for exact solutions after exhausting every shorter word. Equivalence outside supplied observations is separate.'};
    if(!best||best.peak>spec.maxAbsoluteError)return {ok:false,reason:exhausted?'observation-search-budget':'observation-residual',witness:evidence};
    evidence.minLengthCertified=best.peak===0&&depthComplete>=best.length-1;
    evidence.alternativesCompleteAtChosenDepth=depthComplete>=best.length;
    evidence.counterfactuals=ties.slice(1).map(other=>disagreement(base,ties[0],other));
    evidence.compiledScheduleBytes=Buffer.byteLength(JSON.stringify(ties[0]));
    return {ok:true,edges:ties[0],evidence};
}
module.exports={normalize,solve,runTrace,disagreement};
