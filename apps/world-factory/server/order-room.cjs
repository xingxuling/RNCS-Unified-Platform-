'use strict';
const {createDynamics}=require('../resonance/machine.cjs');
const {planner,infinity}=require('../factory/order.cjs');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const deny=message=>({ok:false,changed:false,message});
const validId=x=>typeof x==='string' && x.length>0 && x.length<=128;

function createOrderRoom(manifest, saved, knownPlayers) {
    const contract=manifest.order, stocks=manifest.dynamics.program.stocks;
    const model=planner(stocks.map(s=>s.capacity),contract.word,contract);
    let sim=createDynamics({manifest}), attempt=1, round=0, status='playing', pending=null, history=[],previous=null;
    const quantities=()=>sim.publicState().stocks.map(s=>s.quantity);
    const risk=contract.resilience;
    const left=()=> (risk?.budget??0)-history.filter(turn=>turn.failed).length;
    const choices=()=>model.choices(quantities(),round,left());
    const nextActions=()=>status==='playing'?choices():status==='stranded'?[{id:-1,edge:null,after:contract.initial,remaining:contract.proof.minInterventions}]:[];
    const corrupt=()=>{throw Error('阶方程世界存档与实际轨迹不一致');};
    const votersOk=ids=>Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>validId(id)&&knownPlayers.has(id));
    function commit(choice,actors) {
        if (choice.id===-1) {
            previous={attempt,status,round,stock:quantities()}; attempt++; round=0; history=[];
            sim=createDynamics({manifest}); status='playing'; pending=null; return;
        }
        const before=quantities();
        const candidate=createDynamics({manifest},sim.save());
        const ordinal=1+history.filter(turn=>turn.choice!==0).length;
        const failed=!!(choice.edge&&risk?.failAttempts.includes(ordinal));
        candidate.advanceOrder(failed?null:choice.edge,actors[0]);
        const after=candidate.publicState().stocks.map(x=>x.quantity);
        if(!equal(after,failed?choice.cancelled:choice.after)) throw Error('权威世界转移与阶方程不一致');
        sim=candidate;round++;
        const cost=model.costs[0][round][model.d.encode(after)];
        status=cost===infinity?'stranded':round===contract.horizon?'fulfilled':'playing';
        const required=contract.milestones.find(m=>m.at===round);
        const residual=required?Math.max(...after.map((q,i)=>Math.max(0,required.stock[i][0]-q,q-required.stock[i][1]))):null;
        if(residual>0&&status!=='stranded')throw Error('正向实测与阶方程验收冲突');
        history.push({round,choice:choice.id,actors:[...actors],before,after,residual,status,...(risk?{failed}:{})}); pending=null;
    }
    if(saved!==undefined && saved!==null) {
        if(saved.schema!=='rncs.world-order-save/1'||!Number.isSafeInteger(saved.attempt)||saved.attempt<1||
            !Array.isArray(saved.history)||saved.history.length>contract.horizon)corrupt();
        attempt=saved.attempt;previous=saved.previous;
        if(attempt===1 ? previous!==null : !previous||previous.attempt!==attempt-1||
            previous.status!=='stranded'||!Number.isInteger(previous.round)||previous.round<1||
            previous.round>contract.horizon||!Array.isArray(previous.stock)||
            !model.domain.includes(model.d.encode(previous.stock)))corrupt();
        for(const turn of saved.history) {
            if(status!=='playing'||!votersOk(turn.actors)||turn.actors.length!==contract.quorum)corrupt();
            const choice=choices().find(c=>c.id===turn.choice);if(!choice)corrupt();
            commit(choice,turn.actors);
            if(!equal(history.at(-1),turn))corrupt();
        }
        const restored=createDynamics({manifest},saved.dynamics);
        const actual=restored.publicState();
        if(!equal(actual.stocks.map(x=>x.quantity),quantities())||actual.tick!==round||
            actual.authored.length||actual.players.some(p=>p.inventory!==0||!knownPlayers.has(p.id)))corrupt();
        sim=restored;
        if(saved.pending!==null) {
            const item=saved.pending;
            if(!item||!nextActions().some(c=>c.id===item.choice)||!votersOk(item.actors)||
                item.actors.length<1||item.actors.length>=contract.quorum)corrupt();
            pending=structuredClone(item);
        }
    }
    function act(actor,cmd) {
        if(cmd.attempt!==attempt||cmd.round!==round)return deny('这一轮已经变化，请查看当前世界状态。');
        if(cmd.op==='withdraw') {
            if(!pending||!pending.actors.includes(actor))return deny('你没有待撤回的签名。');
            pending.actors=pending.actors.filter(x=>x!==actor);if(!pending.actors.length)pending=null;
            return {ok:true,changed:true,message:'已撤回签名。'};
        }
        if(cmd.op!=='vote')return deny('未知世界操作。');
        const choice=nextActions().find(c=>c.id===cmd.choice);
        if(!choice)return deny('当前世界库存无法执行这项操作。');
        if(pending&&pending.choice!==choice.id)return deny('本轮已有另一项提案。');
        if(pending?.actors.includes(actor))return deny('同一位玩家只能签名一次。');
        const voters=[...(pending?.actors??[]),actor];
        if(voters.length<contract.quorum){pending={choice:choice.id,actors:voters};return {ok:true,changed:true,message:'提案已登记，等待其他玩家签名。'};}
        commit(choice,voters);
        return {ok:true,changed:true,message:choice.id===-1?'已开启新一轮世界目标。':
            history.at(-1)?.failed?'调配中断，世界已自然演化。请按新库存重新规划。':
            status==='fulfilled'?'所有时刻的世界目标已达成。':status==='stranded'?'本次演化已无法达到目标。':'世界规律已推进一轮。'};
    }
    function view() {
        const stock=quantities(), cost=model.costs[left()][round][model.d.encode(stock)];
        return {...(risk?{outagesLeft:left()}:{}),attempt,round,status,title:contract.title,horizon:contract.horizon,quorum:contract.quorum,
            remaining:cost===infinity?null:cost,milestones:contract.milestones,stock,pending:structuredClone(pending),
            previous:structuredClone(previous),history:structuredClone(history),choices:nextActions(),passage:{...contract.passage,open:status==='fulfilled'}};
    }
    return {act,view,get open(){return status==='fulfilled';},publicState:()=>sim.publicState(),observe:(p,c)=>sim.act(p,c),
        save:()=>({schema:'rncs.world-order-save/1',attempt,previous:structuredClone(previous),
            history:structuredClone(history),pending:structuredClone(pending),dynamics:sim.save()})};
}
module.exports={createOrderRoom};
