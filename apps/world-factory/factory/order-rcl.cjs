'use strict';
// Optional, separate lowering of compiled passive stock programs into native RCL transactions.
const fs=require('node:fs');
const integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
function emit(manifest,{stock=manifest.dynamics.program.stocks.map(s=>s.initial),ticks=4,interventions=[]}={}){
    const p=manifest.dynamics?.program;
    if(!p||p.agents.length)throw Error('Native stock target currently covers compiled passive worlds with no autonomous agents');
    if(!Array.isArray(stock)||stock.length!==p.stocks.length||!stock.every((n,i)=>integer(n,0,p.stocks[i].capacity))||!integer(ticks,1,64))
        throw Error('Unsupported initial stock or unroll horizon');
    if(!Array.isArray(interventions)||interventions.length>24)throw Error('Unsupported intervention list');
    for(const k of interventions)if(!integer(k.beforeTick,1,ticks)||!integer(k.from,0,stock.length-1)||!integer(k.to,0,stock.length-1)||k.from===k.to||!integer(k.units,1,p.actions.maxUnits))throw Error('Unsupported intervention');
    const q=i=>'pool.q'+i,bit=i=>'pool.sign'+i,cap=i=>p.stocks[i].capacity;
    const total=stock.reduce((n,x)=>n+x,0);
    const invariant=stock.map((_,i)=>q(i)).join(' + ')+' == '+total;
    const text=['reality GeneratedStockProgram {',...stock.map((v,i)=>' facet '+q(i)+' : Number = '+v),
        ...p.rules.map((_,i)=>' facet '+bit(i)+' : Number = 1'),' facet pool.clock : Number = 0'];
    for(let t=1;t<=ticks;t++)for(let i=0;i<stock.length;i++)text.push(' facet pool.t'+t+'s'+i+' : Number = 0');
    text.push(' subject archivist { warrant pool.write on pool }');
    function emergence(name,condition,changes,guard=invariant){
        text.push(' emergence '+name+' {','  cause archivist','  when '+condition,'  needs pool.write on pool',
            ...changes.map(x=>'  alter '+x),'  preserve '+guard,'  witness "rncs:'+name+'"',' }');
    }
    function move(name,from,to,units,extra=[]){
        emergence(name,[q(from)+' >= '+units,q(to)+' <= '+(cap(to)-units),...extra].join(' and '),
            [q(from)+' <- '+q(from)+' - '+units,q(to)+' <- '+q(to)+' + '+units]);
    }
    p.rules.forEach((r,i)=>{
        if(r.feedback){
            emergence('upper'+i,q(r.to)+' >= '+r.hi,[bit(i)+' <- 0']);
            emergence('lower'+i,q(r.to)+' <= '+r.lo,[bit(i)+' <- 1']);
            move('reverse'+i,r.to,r.from,1,[bit(i)+' == 0',q(r.to)+' > '+r.lo]);
        }
        move('forward'+i,r.from,r.to,1,[q(r.to)+' < '+r.hi,...r.feedback?[bit(i)+' == 1']:[]]);
    });
    p.schedules.forEach((s,i)=>move('scheduled'+i,s.from,s.to,1));
    interventions.forEach((s,i)=>move('intervene'+i,s.from,s.to,s.units));
    for(let t=1;t<=ticks;t++)emergence('sample'+t,'pool.clock == '+(t-1),
        [...stock.map((_,i)=>'pool.t'+t+'s'+i+' <- '+q(i)),'pool.clock <- '+t]);
    const due=(r,t)=>t>=r.start&&t<=r.end&&t%r.every===r.phase;
    function realize(name,count=1){
        if(count>128)throw Error('Native unroll limit of 128 unit transactions per edge and tick');
        for(let i=0;i<count;i++)text.push(' realize '+name);
        if(text.length>16000)throw Error('Native source description budget reached');
    }
    for(let t=1;t<=ticks;t++){
        interventions.forEach((s,i)=>{if(s.beforeTick===t)realize('intervene'+i);});
        p.rules.forEach((r,i)=>{if(!due(r,t))return;
            if(r.feedback){realize('upper'+i);realize('lower'+i);}
            realize('forward'+i,r.units);if(r.feedback)realize('reverse'+i,r.units);
        });
        p.schedules.forEach((s,i)=>{if(due(s,t))realize('scheduled'+i,s.units);});
        realize('sample'+t);
    }
    return text.join('\n')+'\n}\n';
}
if(require.main===module){
    const [manifest,scenario,out]=process.argv.slice(2);
    if(!out)throw Error('node emit.cjs world.json scenario.json generated.rcl');
    fs.writeFileSync(out,emit(JSON.parse(fs.readFileSync(manifest)),JSON.parse(fs.readFileSync(scenario))),{flag:'wx'});
}
module.exports={emit};
