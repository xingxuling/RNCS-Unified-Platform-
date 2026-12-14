'use strict';
const {pulse}=require('../web/kernel.js');
const {defaults}=require('../factory/compiler.cjs');
const copy=value=>JSON.parse(JSON.stringify(value));
const alphabet='甲乙丙丁戊己';
function layout(seed,count) {
  let s=seed>>>0;
  const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const rotation=random()*2*Math.PI, ox=12+random()*8,oz=16+random()*7;
  return Array.from({length:count},(_,id)=>{
    const angle=rotation+id*Math.PI*2/count;
    const radius=10+random()*6;
    return {id,x:Math.round(ox+Math.cos(angle)*radius),z:Math.round(oz+Math.sin(angle)*radius),label:'节点 '+alphabet[id]};
  });
}
function create(options,saved) {
  const rules=options.ruleset||options.manifest?.ruleset||defaults({seed:options.seed,theme:options.theme}).ruleset;
  const ordered=rules.groups.flatMap(g=>g.sites);
  const sites=layout(options.seed,ordered.length);
  const title=options.manifest?.name||'场耦合实验';
  const state=saved?copy(saved):{version:1,done:{},touch:{},lastTick:0,claimed:false,chargeLeft:0,
    completions:0,lastRelease:0,contributors:[],attempts:0};
  if(state.version!==1)throw new Error('未知协作记录版本');
  const used=()=>Object.values(state.done).flatMap(d=>d.actors);
  const active=g=>!state.done[g.id]&&g.needs.every(id=>!!state.done[id]);
  const spatialDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function affect(world,site,amount) {
    const x=Math.max(0,Math.min(world.size-1,Math.floor((site.x/180+.5)*world.size)));
    const y=Math.max(0,Math.min(world.size-1,Math.floor((site.z/180+.5)*world.size)));
    pulse(world,x,y,amount);
  }
  function expire(time,online) {
    for(const [id,t] of Object.entries(state.touch)) {
      const actor=online.find(p=>p.id===t.id&&p.online!==false);
      if(!actor || time-t.tick>rules.windowTicks || spatialDistance(actor,sites[id])>rules.holdRadius)delete state.touch[id];
    }
    // Forget expired partial episodes. Descendants cannot outlast a lost prerequisite.
    if(!state.claimed)for(const g of rules.groups) {
      const d=state.done[g.id];
      if(d&&(time-d.tick>rules.memoryTicks||g.needs.some(n=>!state.done[n])))delete state.done[g.id];
    }
  }
  function act(player,action,world,online=[]) {
    if(action!=='attune')return {ok:false,changed:false,message:''};
    if(state.claimed)return {ok:true,changed:false,message:'协作结构已稳定。'};
    expire(world.tick,online);state.lastTick=world.tick;
    const target=sites.reduce((best,s)=>spatialDistance(player,s)<spatialDistance(player,best)?s:best);
    if(spatialDistance(player,target)>rules.holdRadius)return {ok:false,changed:false,message:'靠近标记节点，再调谐。'};
    const g=rules.groups.find(g=>g.sites.includes(target.id));
    if(!active(g))return {ok:false,changed:false,message:state.done[g.id]?'此处已经闭合。':'先完成前序节点。'};
    state.attempts++;
    for(const [k,w] of Object.entries(state.touch))if(w.id===player.id)delete state.touch[k];
    state.touch[target.id]={id:player.id,tick:world.tick};
    const contacts=g.sites.map(id=>state.touch[id]).filter(Boolean);
    if(contacts.length<g.sites.length)return {ok:true,changed:true,message:target.label+' 已响应 · 其余节点需要同伴。'};
    const actors=[...new Set(contacts.map(a=>a.id))];
    const contributors=[...new Set([...used(),...actors])];
    const final=Object.keys(state.done).length+1===rules.groups.length;
    if(final && contributors.length<rules.participants)
      return {ok:false,changed:true,message:'已观测到 '+contributors.length+' 位独立参与者，需要 '+rules.participants+' 位。请同伴调谐。'};
    state.done[g.id]={tick:world.tick,actors};for(const s of g.sites)delete state.touch[s];
    for(const id of g.sites)affect(world,sites[id],rules.energy/g.sites.length);
    if(final) {
      state.claimed=true;state.chargeLeft=rules.releaseTicks;state.lastRelease=world.tick;
      state.contributors=contributors;state.completions++;
    }
    return {ok:true,changed:true,message:final?'协作规律已闭合，场将在后续模拟步持续响应。':'耦合成立，后继节点已解锁。'};
  }
  function tick(world,online=[]) {
    state.lastTick=world.tick;expire(world.tick,online);
    if(state.claimed&&state.chargeLeft>0&&world.tick>state.lastRelease){
      const dt=Math.min(state.chargeLeft,world.tick-state.lastRelease);
      const finalGroups=rules.groups.filter(g=>!rules.groups.some(next=>next.needs.includes(g.id)));
      const sinks=finalGroups.flatMap(g=>g.sites);
      for(const id of sinks)affect(world,sites[id],dt*rules.energy/(12*sinks.length));
      state.chargeLeft-=dt;state.lastRelease=world.tick;
    }
  }
  function publicState(){
    const exposed=sites.map(s=>{
      const g=rules.groups.find(g=>g.sites.includes(s.id));
      return {...s,role:'signal',group:g.id,needs:g.needs,active:active(g),done:!!state.done[g.id],
        touched:!!state.touch[s.id],radius:rules.holdRadius};
    });
    const g=rules.groups.find(active);
    let hint='本区结构已稳定。';
    if(g)hint=(g.sites.length===1?'调谐 ':'不同队员同时调谐 ')+g.sites.map(i=>sites[i].label).join('、')+'。';
    return {title,phase:state.claimed?'complete':'active',hint,claimed:state.claimed,sites:exposed,
      groups:rules.groups.map(r=>({id:r.id,sites:r.sites,needs:r.needs,done:!!state.done[r.id]})),
      completed:Object.keys(state.done).length,total:rules.groups.length,participants:rules.participants,
      contributors:state.claimed?state.contributors.slice():[...new Set(used())],chargeLeft:state.chargeLeft,
      rewards:state.claimed?1:0,windowTicks:rules.windowTicks,memoryTicks:rules.memoryTicks};
  }
  return {act,tick,publicState,save:()=>copy(state)};
}
module.exports={create};
