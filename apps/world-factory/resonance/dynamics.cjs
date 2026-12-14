'use strict';
const crypto=require('node:crypto');
const {initial,advance,createDynamics}=require('./machine.cjs');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const numeric=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const label=x=>typeof x==='string'&&x.length>0&&x.length<=48&&x.trim()===x&&!/[\u0000-\u001f\u007f]/.test(x);
function demand(test,reason){if(!test)throw Error(reason);}
function shape(o,keys){demand(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k)),'invalid or unsupported dynamics field');}
function list(v,low,high){demand(Array.isArray(v)&&v.length>=low&&v.length<=high,'dynamics list size outside grammar');return v;}
function int(v,lo,hi){demand(numeric(v,lo,hi),'integer outside dynamics grammar');return v;}
function normalize(g,scheduleLimit=12){
    shape(g,['stocks','probes','schedules','agents','actions','maxResidual','observations']);
    const stocks=list(g.stocks,2,12).map(s=>{shape(s,['id','capacity','initial']);demand(label(s.id),'invalid stock label');
        return {id:s.id,capacity:int(s.capacity,1,4096),initial:int(s.initial,0,s.capacity)};});
    const names=stocks.map(s=>s.id);demand(new Set(names).size===names.length,'duplicate stock');
    const node=id=>{demand(names.includes(id),'unknown stock '+id);return id;};
    function ends(x){const from=node(x.from),to=node(x.to);demand(from!==to,'self transfer');return {from,to};}
    const probes=list(g.probes??[],g.observations===undefined?1:0,3).map(v=>{
        if(v.kind==='delivery'){shape(v,['kind','from','to','units','ticks']);return {kind:v.kind,...ends(v),units:int(v.units,1,4096),ticks:int(v.ticks,1,90)};}
        demand(v.kind==='cycle','unknown observable');shape(v,['kind','from','to','amplitude','period']);
        return {kind:v.kind,...ends(v),amplitude:int(v.amplitude,1,4096),period:int(v.period,4,60)};
    });
    const schedules=list(g.schedules??[],0,scheduleLimit).map(r=>{
        shape(r,['from','to','units','every','phase','start','end']);const every=int(r.every,1,4096),start=int(r.start??0,0,1000000000);
        return {...ends(r),units:int(r.units,1,4096),every,phase:int(r.phase??0,0,every-1),start,end:int(r.end??1000000000,start,1000000000)};});
    const agents=list(g.agents??[],0,6).map(a=>{shape(a,['id','home','need','every','sense']);demand(label(a.id),'invalid agent label');
        const home=node(a.home),sense=list(a.sense,1,names.length-1).map(node);
        demand(new Set(sense).size===sense.length&&!sense.includes(home),'duplicate or home observation');
        return {id:a.id,home,need:int(a.need,0,stocks[names.indexOf(home)].capacity),every:int(a.every??1,1,256),sense};});
    demand(new Set(agents.map(a=>a.id)).size===agents.length,'duplicate agent');
    const a=g.actions??{};shape(a,['maxUnits','maxRules']);
    const maxResidual=g.maxResidual??.15;demand(Number.isFinite(maxResidual)&&maxResidual>=0&&maxResidual<=1,'invalid dynamics error budget');
    const result={stocks,probes,schedules,agents,actions:{maxUnits:int(a.maxUnits??2,1,16),maxRules:int(a.maxRules??8,0,32)},maxResidual};
    if(g.observations!==undefined)result.observations=require('./observations.cjs').normalize(g.observations,stocks);
    return result;
}

function measure(p,probes){
    const s=initial(p),horizon=Math.max(...probes.map(g=>g.kind==='delivery'?g.ticks*2:g.period*4));
    const columns=probes.map(g=>[s.stock[g.to]]);
    for(let i=0;i<horizon;i++){advance(p,s,false);probes.forEach((g,j)=>columns[j].push(s.stock[g.to]));}
    const observed=probes.map((g,i)=>{
        const q=columns[i],origin=q[0];
        if(g.kind==='delivery'){
            const cutoff=g.ticks*2,goal=origin+g.units;
            let hit=-1,backflow=0;
            for(let j=1;j<=cutoff;j++){if(hit<0&&q[j]>=goal)hit=j;backflow+=Math.max(0,q[j-1]-q[j]);}
            const residual=Math.max(Math.abs(q[g.ticks]-goal)/g.units,Math.abs(q[cutoff]-goal)/g.units,hit<0?1:Math.abs(hit-g.ticks)/g.ticks,backflow/g.units);
            return {kind:g.kind,atDeadline:q[g.ticks]-origin,atEnd:q[cutoff]-origin,firstReached:hit,backflow,residual};
        }
        const end=g.period*4,stream=q.slice(0,end+1),peaks=[],troughs=[];let sign=0,lastChange=0;
        for(let j=1;j<=end;j++){const now=Math.sign(q[j]-q[j-1]);if(!now)continue;
            if(sign>0&&now<0)peaks.push(lastChange);if(sign<0&&now>0)troughs.push(lastChange);
            sign=now;lastChange=j;}
        const amplitude=Math.max(...stream)-Math.min(...stream),intervals=peaks.slice(1).map((v,i)=>v-peaks[i]);
        const periodError=intervals.length<2||troughs.length<2?1:Math.max(...intervals.map(t=>Math.abs(t-g.period)/g.period));
        return {kind:g.kind,amplitude,peakIntervals:intervals,peakCount:peaks.length,troughCount:troughs.length,
            residual:Math.max(periodError,Math.abs(amplitude-g.amplitude)/g.amplitude)};
    });
    return {horizon,observed,residual:Math.max(...observed.map(r=>r.residual)),totalResidual:observed.reduce((a,r)=>a+r.residual,0)};
}
function candidates(p,g){
    const amount=g.kind==='cycle'?g.amplitude:g.units,lo=p.stocks[g.to].initial,hi=Math.min(p.stocks[g.to].capacity,lo+amount);
    const targetDuration=g.kind==='cycle'?g.period/2:g.ticks,options=[null];
    for(let units=1;units<=Math.min(4,amount);units++){
        const rate=targetDuration/Math.ceil(amount/units);
        const timing=[...new Set([1,2,3,4,5,6,7,8,Math.floor(rate),Math.ceil(rate)].filter(t=>t>=1&&t<=64))].sort((a,b)=>a-b);
        for(const every of timing)for(const feedback of [false,true])options.push({from:g.from,to:g.to,units,every,phase:0,start:0,end:Number.MAX_SAFE_INTEGER,lo,hi,feedback});
    }
    return options;
}
function compileDynamics(goal,scheduleLimit=12){
    let source;try{source=normalize(goal,scheduleLimit);}catch(e){return {ok:false,reason:'invalid-dynamics',witness:{message:e.message}};}
    const names=source.stocks.map(s=>s.id),idx=id=>names.indexOf(id);
    const indexed=r=>({...r,from:idx(r.from),to:idx(r.to)});
    const probes=source.probes.map(indexed);
    const program={stocks:source.stocks,focus:probes[0]?.to??source.observations.rows[0].after.findIndex(v=>v!==null),total:source.stocks.reduce((t,s)=>t+s.initial,0),rules:[],schedules:source.schedules.map(indexed),
        agents:source.agents.map(a=>({...a,home:idx(a.home),sense:a.sense.map(idx)})),actions:source.actions};
    if(source.observations){
        let knownEvidence=null;
        if(probes.length){
            const known={...source};delete known.observations;
            const solved=compileDynamics(known,scheduleLimit);if(!solved.ok)return solved;
            program.rules=solved.compiled.program.rules;knownEvidence=solved.compiled.evidence;
        }
        const fit=require('./observations.cjs').solve(program,source.observations,edges=>
            !probes.length||measure({...program,schedules:[...program.schedules,...edges]},probes).residual<=source.maxResidual);
        if(!fit.ok)return fit;
        program.schedules.push(...fit.edges);
        const evidence={observations:fit.evidence,priorLaw:knownEvidence,compiledObservables:probes.length?measure(program,probes):null};
        return {ok:true,source,compiled:{schema:'rncs.stock-flow/1',id:'DY-'+hash(program).slice(0,24),program,evidence}};
    }
    for(const g of probes){const cap=program.stocks[g.to].capacity,initialStock=program.stocks[g.to].initial;
        const upper=g.kind==='delivery'?Math.min(cap,program.total)-initialStock:Math.min(cap,program.total);
        const target=g.kind==='cycle'?g.amplitude:g.units;
        if(target-upper>source.maxResidual*target)return {ok:false,reason:'stock-capacity-bound',witness:{target,upper,stock:names[g.to]}};
    }
    const options=probes.map(g=>candidates(program,g)),chosen=probes.map(()=>null);
    let frontier=[],bestMax=Infinity,bestSum=Infinity;
    const score=rules=>{program.rules=rules.filter(Boolean);const m=measure(program,probes);
        const cost=program.rules.reduce((a,r)=>a+1+Number(r.feedback),0);
        if(m.residual<bestMax||m.residual===bestMax&&m.totalResidual<bestSum){bestMax=m.residual;bestSum=m.totalResidual;frontier=[];}
        if(m.residual===bestMax&&m.totalResidual===bestSum&&(frontier.length<4||cost<frontier.at(-1).cost)){
            const id=hash(program.rules).slice(0,16);if(!frontier.some(v=>v.id===id)){
                frontier.push({id,cost,rules:program.rules.map(r=>({...r}))});frontier.sort((a,b)=>a.cost-b.cost);frontier=frontier.slice(0,4);}}
        return {...m,descriptionCost:cost};};
    const better=(a,b)=>a.residual<b.residual||a.residual===b.residual&&(a.totalResidual<b.totalResidual||a.totalResidual===b.totalResidual&&a.descriptionCost<b.descriptionCost);
    let best=score(chosen),examined=1,passes=0;
    for(;passes<3;passes++){
        let changed=false;
        for(let index=0;index<options.length;index++){
            const original=chosen[index];let winner=original;
            for(const r of options[index]){
                if(r===original)continue;
                chosen[index]=r;const test=score(chosen);examined++;
                if(better(test,best)){best=test;winner=r;}
            }
            chosen[index]=winner;if(winner!==original)changed=true;
        }
        if(!changed){passes++;break;}
    }
    program.rules=chosen.filter(Boolean);
    const evidence={...best,examined,passes,candidatesPerProbe:options.map(a=>a.length),matchingCandidates:frontier,
        inputCosts:{stocks:program.stocks.length,schedules:program.schedules.length,agents:program.agents.length,
            perceptionEdges:program.agents.reduce((n,a)=>n+a.sense.length,0),compiledRuleBytes:Buffer.byteLength(JSON.stringify(program.rules))},
        inverse:'bounded coordinate search; best observed candidate; ties prefer fewer transfer rules and feedback bits'};
    if(best.residual>source.maxResidual)return {ok:false,reason:'observations-outside-error-budget',witness:{...evidence,maxResidual:source.maxResidual,reachability:'not established'}};
    return {ok:true,source,compiled:{schema:'rncs.stock-flow/1',id:'DY-'+hash(program).slice(0,24),program,evidence}};
}
module.exports={compileDynamics,createDynamics,measure};
