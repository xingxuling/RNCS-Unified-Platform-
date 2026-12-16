'use strict';
const clone=value=>JSON.parse(JSON.stringify(value));
const {createResidentPolicy,estimateSite,recordSiteOutcome}=require('./resident-policy.cjs');
const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const sum=a=>a.reduce((x,y)=>x+y,0);
const refused=message=>({ok:false,changed:false,message});
const accepted=(message,extra={})=>({ok:true,changed:true,message,...extra});

function initial(p){return {tick:0,stock:p.stocks.map(s=>s.initial),sign:p.rules.map(()=>1),players:[],authored:[],nextRule:1,
    agents:p.agents.map(()=>({policy:createResidentPolicy(),lastChoice:null,actions:0,relations:[]})),
    activity:0,polarity:0,events:[]};}
function transfer(p,s,a,b,requested){
    const units=Math.min(requested,s.stock[a],p.stocks[b].capacity-s.stock[b]);
    if(units){s.stock[a]-=units;s.stock[b]+=units;s.activity+=units;}
    return units;
}
function journal(s,kind,actor,from,to,units,message){
    s.events.push({tick:s.tick,kind,actor,from,to,units,message});
    if(s.events.length>32)s.events.shift();
}
// Credit the change in a resident's distance from its own goal. Co-authors share credit.
// Keep eight recent relationships per resident, independently of the rolling event list.
function experience(p,s,authors,from,to,units){
    if(!units||!authors.length)return;
    for(let i=0;i<p.agents.length;i++){
        const model=p.agents[i],home=model.home;
        if(from!==home&&to!==home)continue;
        const after=s.stock[home],before=after+(from===home?units:-units);
        const impact=Math.abs(before-model.need)-Math.abs(after-model.need);
        if(!impact)continue;
        const opposite=from===home?to:from,site=model.sense.includes(opposite)?opposite:null;
        const relations=s.agents[i].relations;
        for(const actor of authors){
            const index=relations.findIndex(r=>r.actor===actor);
            const r=index<0?{actor,balance:0,first:s.tick,visits:0,sites:{}}:relations.splice(index,1)[0];
            const share=impact/authors.length;
            r.last=s.tick;r.visits=Math.min(2147483647,r.visits+1);
            r.balance=clamp(r.balance+share,-256,256);r.lastImpact=share;
            if(site!==null)r.sites[site]=clamp((r.sites[site]||0)+share,-32,32);
            relations.push(r);if(relations.length>8)relations.shift();
        }
    }
}
function due(r,t){return t>=r.start&&t<=r.end&&t%r.every===r.phase;}
function pulse(p,s,r,dir){
    let sign=dir;
    if(r.feedback){if(s.stock[r.to]>=r.hi)sign=-1;else if(s.stock[r.to]<=r.lo)sign=1;}
    const a=sign>0?r.from:r.to,b=sign>0?r.to:r.from;
    const border=sign>0?r.hi-s.stock[r.to]:s.stock[r.to]-r.lo;
    return {sign,units:transfer(p,s,a,b,Math.min(r.units,Math.max(0,border))),a,b};
}
function traffic(p,s){
    return p.stocks.map((_,k)=>s.agents.reduce((n,a)=>n+(a.policy.outcomes['site:'+k]?.attempts||0),0));
}
function walk(p,s,model,agent,record){
    const trip=agent.trip, path=p.bank.routes[model.home][trip.k];
    if(++trip.step<2*(path.length-1))return;
    delete agent.trip;
    complete(p,s,model,agent,record,trip.k,trip.inward);
}
function location(p,model,agent){
    const t=agent.trip;
    if(!t)return p.bank.gates[model.home];
    const path=p.bank.routes[model.home][t.k];
    return path[Math.min(t.step,2*(path.length-1)-t.step)];
}
function runAgent(p,s,model,agent,record){
    const deficit=model.need-s.stock[model.home];
    if(deficit===0)return;
    const inward=deficit>0;
    let selected=-1,best=-Infinity;
    for(let i=0;i<model.sense.length;i++){
        const k=model.sense[i],room=p.stocks[k].capacity-s.stock[k],accessible=inward?s.stock[k]:room;
        // Perception is intentionally coarse. Learned success and deterministic
        // exploration distinguish sources with the same visible fullness bin.
        const max=p.stocks[k].capacity;
        const bin=Math.min(3,Math.floor(4*accessible/max));
        const type='site:'+k,visits=agent.policy.outcomes[type]?.attempts??0;
        const experienceAtSite=agent.relations.reduce((total,r)=>total+(r.sites[k]||0),0);
        const route=p.bank?.routes[model.home][k];
        if(p.bank&&(!route||k===model.home))continue;
        const cost=p.bank?(route.length-1)*2/(1+.1*Math.min(8,traffic(p,s)[k])):0;
        const score=bin*24-cost+32*estimateSite(agent.policy,k)+14/(1+visits)+6*Math.tanh(experienceAtSite/3);
        if(score>best){best=score;selected=i;}
    }
    if(selected<0)return;
    const k=model.sense[selected];
    if(p.bank){agent.trip={k,step:0,inward};return;}
    complete(p,s,model,agent,record,k,inward);
}
function complete(p,s,model,agent,record,k,inward){
    const a=inward?k:model.home,b=inward?model.home:k;
    const units=transfer(p,s,a,b,1);
    recordSiteOutcome(agent.policy,k,units>0);
    agent.lastChoice=p.stocks[k].id;agent.actions++;
    if(record)journal(s,units?'agent-transfer':'agent-empty',model.id,p.stocks[a].id,p.stocks[b].id,units,
        units?`${model.id} 调整库存`:`${model.id} 修正对来源的记忆`);
}
function advance(p,s,record=true){
    const focus=p.focus,previous=s.stock[focus];s.tick++;s.activity=0;
    for(let i=0;i<p.rules.length;i++){
        const r=p.rules[i];if(!due(r,s.tick))continue;
        const moved=pulse(p,s,r,s.sign[i]);s.sign[i]=moved.sign;
        if(record&&moved.units)journal(s,'flow',`edge-${i}`,p.stocks[moved.a].id,p.stocks[moved.b].id,moved.units,'世界规则改变了库存');
    }
    for(let i=0;i<p.schedules.length;i++){
        const r=p.schedules[i];if(!due(r,s.tick))continue;
        const units=transfer(p,s,r.from,r.to,r.units);
        if(record&&units)journal(s,'scheduled',`schedule-${i}`,p.stocks[r.from].id,p.stocks[r.to].id,units,'预定耦合已生效');
    }
    for(const r of s.authored){
        if(r.approvals.length<r.quorum||s.tick%r.every!==r.phase||r.guard&&s.stock[r.guard.stock]<r.guard.atLeast)continue;
        const units=transfer(p,s,r.from,r.to,r.units);
        if(units){r.firings++;r.transferred+=units;experience(p,s,r.approvals,r.from,r.to,units);
            if(record)journal(s,'authored-flow',r.id,p.stocks[r.from].id,p.stocks[r.to].id,units,'玩家编写的世界规则已生效');}
    }
    for(let i=0;i<p.agents.length;i++)if(p.bank&&s.agents[i].trip)walk(p,s,p.agents[i],s.agents[i],record);
    else if(s.tick%p.agents[i].every===0)runAgent(p,s,p.agents[i],s.agents[i],record);
    s.polarity=Math.sign(s.stock[focus]-previous);
}

function createDynamics({manifest},saved){
    const bundle=manifest?.dynamics;
    if(bundle?.schema!=='rncs.stock-flow/1')throw Error('A compiled dynamics manifest is required');
    const p=manifest.habitat?.routes?{...bundle.program,bank:manifest.habitat}:bundle.program,ids=p.stocks.map(s=>s.id),find=id=>ids.indexOf(id),s=saved?clone(saved.state):initial(p);
    const validNode=i=>integer(i,0,ids.length-1),validActor=id=>typeof id==='string'&&id.trim().length>0&&id.length<=128;
    const validGuardian=g=>g===null||g&&validNode(g.stock)&&integer(g.atLeast,0,p.stocks[g.stock].capacity);
    if(saved){
        const invalid=()=>{throw Error('Incompatible world dynamics checkpoint');};
        if(saved.id!==bundle.id||!s||!integer(s.tick,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(s.stock)||s.stock.length!==ids.length||
            !s.stock.every((q,i)=>integer(q,0,p.stocks[i].capacity))||!Array.isArray(s.sign)||s.sign.length!==p.rules.length||s.sign.some(x=>x!==1&&x!==-1)||
            !Array.isArray(s.players)||s.players.length>256||!Array.isArray(s.authored)||s.authored.length>p.actions.maxRules||
            !integer(s.nextRule,1,1000000)||!Array.isArray(s.agents)||s.agents.length!==p.agents.length||
            !Array.isArray(s.events)||s.events.length>32||!integer(s.activity,0,Number.MAX_SAFE_INTEGER)||!integer(s.polarity,-1,1))invalid();
        if(s.players.some(v=>!validActor(v.id)||!integer(v.inventory,0,p.total)||!Array.isArray(v.observed)||v.observed.length>ids.length||
            v.observed.some(o=>!validNode(o.stock)||!integer(o.tick,0,s.tick)||!integer(o.quantity,0,p.stocks[o.stock].capacity)))||
            new Set(s.players.map(v=>v.id)).size!==s.players.length||sum(s.stock)+sum(s.players.map(x=>x.inventory))!==p.total)invalid();
        for(const r of s.authored){r.firings??=0;r.transferred??=0;}
        if(s.authored.some((r,i)=>r.id!=='rule-'+(i+1)||!validNode(r.from)||!validNode(r.to)||r.from===r.to||!integer(r.units,1,p.actions.maxUnits)||
            !integer(r.firings,0,s.tick)||!integer(r.transferred,r.firings,r.firings*r.units)||
            !integer(r.every,1,32)||!integer(r.phase,0,r.every-1)||!integer(r.quorum,1,2)||!validGuardian(r.guard)||!Array.isArray(r.approvals)||
            r.approvals.length<1||r.approvals.length>r.quorum||new Set(r.approvals).size!==r.approvals.length||
            r.approvals.some(id=>!s.players.some(v=>v.id===id))))invalid();
        for(let i=0;i<s.agents.length;i++){
            const a=s.agents[i];if(!a||typeof a!=='object')invalid();
            if(a.trip!==undefined){
                const t=a.trip,model=p.agents[i];
                if(!p.bank||!t||!model.sense.includes(t.k)||model.home===t.k||typeof t.inward!=='boolean')invalid();
                const path=p.bank.routes[model.home][t.k];
                if(!path||!integer(t.step,0,2*path.length-3)||t.step>s.tick)invalid();
            }
            a.relations??=[];
            if(!Array.isArray(a.relations)||a.relations.length>8||new Set(a.relations.map(r=>r?.actor)).size!==a.relations.length||
                a.relations.some(r=>!r||!s.players.some(v=>v.id===r.actor)||!integer(r.first,0,s.tick)||!integer(r.last,r.first,s.tick)||
                !integer(r.visits,1,2147483647)||!Number.isFinite(r.balance)||Math.abs(r.balance)>256||!Number.isFinite(r.lastImpact)||
                Math.abs(r.lastImpact)>p.actions.maxUnits||!r.sites||Array.isArray(r.sites)||typeof r.sites!=='object'||
                Object.entries(r.sites).some(([k,v])=>!p.agents[i].sense.some(idx=>String(idx)===k)||!Number.isFinite(v)||Math.abs(v)>32)))invalid();
        }
        if(s.nextRule!==s.authored.length+1||s.agents.some((a,i)=>{
            const q=a.policy,keys=p.agents[i].sense.map(k=>'site:'+k);
            return !q||q.format!=='gamebrain.few-data-policy.v1'||!Array.isArray(q.examples)||q.examples.length!==0||q.learningRate!==.15||
                !q.actionBias||!q.outcomes||!integer(a.actions,0,s.tick)||q.updates!==a.actions||Object.values(q.actionBias).some(v=>!Number.isFinite(v)||Math.abs(v)>1)||
                Object.entries(q.outcomes).some(([k,o])=>!keys.includes(k)||!integer(o.attempts,1,a.actions)||!integer(o.successes,0,o.attempts)||!Number.isFinite(o.reward)||Math.abs(o.reward)>o.attempts)||
                sum(Object.values(q.outcomes).map(o=>o.attempts))!==a.actions||a.lastChoice!==null&&!p.agents[i].sense.map(k=>ids[k]).includes(a.lastChoice);
        }))invalid();
    }
    function act(player,cmd){
        const who=player?.id;if(!validActor(who)||!cmd||typeof cmd!=='object')return refused('无效主体或操作');
        const prev=s.players.find(v=>v.id===who);
        if(!prev&&s.players.length>=256)return refused('区域内记名主体容量已满');
        const actor=prev??{id:who,inventory:0,observed:[]},remember=()=>{if(!prev)s.players.push(actor);};
        if(['observe','take','give'].includes(cmd.op)){
            const k=find(cmd.stock);if(k<0)return refused('库存不存在');
            if(cmd.op==='observe'){
                remember();const note={stock:k,quantity:s.stock[k],tick:s.tick};
                actor.observed=actor.observed.filter(x=>x.stock!==k);actor.observed.push(note);
                journal(s,'observe',who,ids[k],null,0,'观察了库存与时刻');return accepted('观察已记入个人记录');
            }
            const units=cmd.units??1;if(!integer(units,1,p.actions.maxUnits))return refused('数量超出操作预算');
            if(cmd.op==='take'&&s.stock[k]<units)return refused('公共库存不足');
            if(cmd.op==='give'&&(actor.inventory<units||s.stock[k]+units>p.stocks[k].capacity))return refused('携带量或库存空间不足');
            remember();const sign=cmd.op==='take'?-1:1;s.stock[k]+=units*sign;actor.inventory-=units*sign;s.activity+=units;
            experience(p,s,[who],sign<0?k:null,sign>0?k:null,units);
            if(k===p.focus)s.polarity=sign;journal(s,cmd.op,who,sign<0?ids[k]:null,sign>0?ids[k]:null,units,'公共库存与个人携带量发生转移');return accepted('库存已更新');
        }
        if(cmd.op==='endorse'){
            const r=s.authored.find(x=>x.id===cmd.rule);if(!r||r.approvals.length>=r.quorum||r.approvals.includes(who))return refused('需要另一名参与者批准待生效规则');
            remember();r.approvals.push(who);journal(s,'endorse',who,ids[r.from],ids[r.to],0,'共同规则已获得同伴批准');return accepted('共同规则已生效',{rule:r.id});
        }
        const a=find(cmd.from),b=find(cmd.to),units=cmd.units??1;
        if(a<0||b<0||a===b||!integer(units,1,p.actions.maxUnits))return refused('耦合端点或数量无效');
        if(cmd.op==='transfer'){
            if(s.stock[a]<units||p.stocks[b].capacity-s.stock[b]<units)return refused('现有库存无法满足完整转移');
            remember();transfer(p,s,a,b,units);if(a===p.focus||b===p.focus)s.polarity=b===p.focus?1:-1;
            experience(p,s,[who],a,b,units);
            journal(s,'transfer',who,ids[a],ids[b],units,'玩家转移库存');return accepted('转移完成');
        }
        if(cmd.op!=='author')return refused('未知操作');
        const every=cmd.every,phase=cmd.phase??0,quorum=cmd.quorum??1;
        const guard=cmd.guard===undefined||cmd.guard===null?null:{stock:find(cmd.guard.stock),atLeast:cmd.guard.atLeast};
        if(!integer(every,1,32)||!integer(phase,0,every-1)||!integer(quorum,1,2)||!validGuardian(guard)||s.authored.length>=p.actions.maxRules)return refused('新规则超出频率、阈值或容量界限');
        remember();const r={id:'rule-'+s.nextRule++,from:a,to:b,units,every,phase,guard,quorum,approvals:[who],firings:0,transferred:0};s.authored.push(r);
        journal(s,'author',who,ids[a],ids[b],0,'玩家编写了守恒耦合规则');return accepted(quorum===1?'规则已生效':'等待另一名玩家批准',{rule:r.id});
    }
    function publicState(){
        const fill=s.stock.map((v,i)=>v/p.stocks[i].capacity),density=sum(fill)/fill.length;
        const focus=fill[p.focus],scarcity=sum(fill.map(v=>1/(1+v*8)))/fill.length;
        const tension=clamp(2*Math.sqrt(sum(fill.map(v=>(v-density)**2))/fill.length),0,1);
        const signals={activity:clamp(s.activity/Math.max(1,p.total*.25),0,1),scarcity,tension,phase:focus,polarity:s.polarity};
        return {id:bundle.id,tick:s.tick,stocks:p.stocks.map((v,i)=>({id:v.id,quantity:s.stock[i],capacity:v.capacity})),
            ...(p.bank?{traffic:traffic(p,s)}:{}),
            agents:p.agents.map((a,i)=>({...(p.bank?{position:{...location(p,a,s.agents[i])},returning:!!s.agents[i].trip&&s.agents[i].trip.step>=p.bank.routes[a.home][s.agents[i].trip.k].length-1,destination:s.agents[i].trip?ids[s.agents[i].trip.k]:null}:{}),id:a.id,home:ids[a.home],need:a.need,lastChoice:s.agents[i].lastChoice,actions:s.agents[i].actions,
                relations:s.agents[i].relations.map(r=>({actor:r.actor,first:r.first,last:r.last,balance:r.balance,encounters:r.visits,lastImpact:r.lastImpact})),
                memory:a.sense.map(k=>({stock:ids[k],estimate:estimateSite(s.agents[i].policy,k),visits:s.agents[i].policy.outcomes['site:'+k]?.attempts??0}))})),
            players:s.players.map(v=>({...v,observed:v.observed.map(o=>({...o,stock:ids[o.stock]}))})),
            authored:s.authored.map(r=>({...r,from:ids[r.from],to:ids[r.to],guard:r.guard?{...r.guard,stock:ids[r.guard.stock]}:null,
                approvals:r.approvals.slice(),active:r.approvals.length>=r.quorum})),events:s.events.map(e=>({...e})),signals,actions:{...p.actions}};
    }
    function advanceOrder(edge,actor) {
        if(edge){
            const [a,b,u]=edge;
            if(!validNode(a)||!validNode(b)||a===b||!integer(u,1,p.actions.maxUnits)||s.stock[a]<u||p.stocks[b].capacity-s.stock[b]<u)
                throw Error('World order intervention is outside the current stock bounds');
            transfer(p,s,a,b,u);
            journal(s,'transfer',actor,ids[a],ids[b],u,'共同签署的转移已执行');
        }
        advance(p,s);
    }
    return {tick:()=>advance(p,s),act,advanceOrder,publicState,save:()=>({id:bundle.id,state:clone(s)})};
}
module.exports={initial,advance,transfer,createDynamics};
