'use strict';
const { randomBytes, randomUUID, createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

class RoomError extends Error {
  constructor(status, message, extra = {}) {
    super(message); this.status = status; this.extra = extra;
  }
}
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const tokenKey = token => createHash('sha256').update(token).digest('hex');
function loadRuntime(options) {
  const candidates = [options.kernel, options.web, path.join(__dirname, '../web'), path.join(__dirname, '../../phase_work/playable')];
  const base = candidates.find(dir => dir && fs.existsSync(path.join(dir, 'kernel.js')));
  if (!base) throw Error('RNCS kernel.js is missing from the web directory.');
  const kernel = require(path.resolve(base,'kernel.js'));
  const practice = require(path.resolve(base,'practice.js'));
  require(path.resolve(base,'legacy-ecology.js'));
  const regionFile = [options.web, path.join(__dirname,'../web')].filter(Boolean)
    .map(dir => path.resolve(dir,'regions.js')).find(file => fs.existsSync(file));
  if (!regionFile) throw Error('RNCS regions.js is missing.');
  const expedition = require('../gameplay/expedition.cjs');
  return { kernel, practice, ecology:globalThis.RNCSLegacyEcology, regions:require(regionFile), expedition };
}

class WorldRoom {
  constructor(options, saved) {
    this.options = options;
    this.runtime = loadRuntime(options);
    this.revision = saved?.revision ?? 0;
    this.eventNumber = saved?.eventNumber ?? 0;
    this.active = new Map();
    this.parked = new Map(Object.entries(saved?.regions ?? {}));
    this.players = new Map();
    this.tokens = new Map();
    this.cache = new Map();
    this.ticks = 0;
    for (const p of saved?.players ?? []) {
      const player = {...p,online:false,lastSeen:0,moveUntil:0,dx:0,dz:0,sprint:false};
      this.players.set(p.id, player); this.tokens.set(p.tokenHash,p.id);
    }
    if(options.manifest.order && saved && !saved.order)throw Error('世界存档缺少阶方程轨迹');
    this.order=options.manifest.order?require('./order-room.cjs').createOrderRoom(options.manifest,saved?.order,this.players):null;
    this.region(0,0);
  }
  changed() { this.revision++; this.cache.clear(); }
  region(rx,rz) {
    const {kernel, practice, ecology, regions, expedition} = this.runtime;
    const info = regions.describe(this.options.seed,this.options.theme,rx,rz,this.options.manifest), key=info.key;
    const ready=this.active.get(key);
    if (ready) return ready;
    const reference=this.parked.get(key);
    const saved=typeof reference==='string'?this.options.cold.get(reference):reference;
    if (!saved && this.parked.size+this.active.size>=this.options.regionLimit)
      throw new RoomError(409,'当前房间的区域存档额度已用完。');
    const occupants=new Set(this.online().map(p=>p.rx+','+p.rz));
    if(this.active.size>=Math.max(8,occupants.size+2)) {
      for(const [id,r] of this.active) {
        if(!occupants.has(id)) {this.parked.set(id,this.options.cold.put(this.packRegion(r)));this.active.delete(id);break;}
      }
    }
    const generated = saved ? null : kernel.generate({theme:this.options.theme,seed:info.seed,size:32,target:this.options.manifest.law,
      constraints:this.options.manifest.constraints});
    if(generated&&!generated.ok)throw Error('World inverse failed at requested target.');
    const world=saved ? kernel.restore(saved.world) : kernel.createWorld(generated.engine);
    const boundInfo=regions.bindLaw(info,world.engine,info.scene);
    const production=this.options.manifest.production
      ? require('../gameplay/production.cjs').createProduction(this.options.manifest.production,saved?.production)
      : null;
    const dynamics=this.order || (this.options.manifest.dynamics
      ? require('../resonance/dynamics.cjs').createDynamics({manifest:this.options.manifest,region:boundInfo,world},saved?.dynamics)
      : null);
    const area={info:boundInfo,world,atelier:practice.create(world,saved?.practice),eco:saved?ecology.restore(saved.ecology):ecology.create(world,info.seed,24),
      events:saved?.events||[],actionCount:saved?.actionCount||0,
      production,dynamics,productionReward:saved?.productionReward??null,
      objective:saved?.objective??{stage:'research',required:2,contributions:[],completed:false,completions:0,anchor:null},
      expedition:expedition.create({seed:info.seed,theme:this.options.theme,size:world.size,engine:world.engine,
        ruleset:this.options.manifest.ruleset,manifest:this.options.manifest},saved?.expedition)};
    this.parked.delete(key);this.active.set(key,area);
    return area;
  }
  online() { return Array.from(this.players.values()).filter(p=>p.online); }
  peers(area) {return this.online().filter(p=>p.rx===area.info.rx && p.rz===area.info.rz).map(p=>this.publicPlayer(p));}
  publicPlayer(p) {
    return {id:p.id,name:p.name,color:p.color,x:p.x,z:p.z,yaw:p.yaw,online:p.online,rx:p.rx,rz:p.rz,
      moving:p.online&&Boolean(p.dx||p.dz)&&p.moveUntil>performance.now()};
  }
  event(area,p,kind,action,message,ok=true) {
    area.events.push({id:++this.eventNumber,kind,action,ok,playerId:p.id,name:p.name,message,x:p.x,z:p.z,tick:area.world.tick});
    if(area.events.length>36)area.events.shift();
  }
  authorize(token) {
    if(typeof token!=='string'||token.length!==64)throw new RoomError(401,'会话无效，请重新加入。');
    const p=this.players.get(this.tokens.get(tokenKey(token)));
    if(!p)throw new RoomError(401,'无法恢复该会话。');
    return p;
  }
  touch(p) {
    if(!p.online)throw new RoomError(409,'会话已离线，请重新加入。',{rejoin:true,nextSeq:p.seq+1});
    p.lastSeen=performance.now();
  }
  join(body) {
    let token=body.resumeToken,p;
    if(token!==undefined && token!==null && token!=='')p=this.authorize(token);
    if(!p?.online&&this.online().length>=this.options.capacity)throw new RoomError(409,'房间已满。');
    if(!p) {
      if(this.players.size>=4096)throw new RoomError(409,'此世界的角色名额已满。');
      const name=String(body.name??'').trim().replace(/[\u0000-\u001f\u007f]/g,'').slice(0,24);
      token=randomBytes(32).toString('hex');
      const index=this.players.size;
      p={id:randomUUID(),tokenHash:tokenKey(token),name:name||('行者 '+(index+1)),
        x:39+(index%4)*1.55,z:43+Math.floor(index%16/4)*1.45,yaw:-.71,rx:0,rz:0,
        color:['#e8b75f','#67d2c5','#b7a6ec','#f5a288','#93c4ed','#e8cfad'][index%6],
        seq:0,acks:[],online:false,sprint:false,dx:0,dz:0,moveUntil:0};
      this.players.set(p.id,p);this.tokens.set(p.tokenHash,p.id);
    }
    const area=this.region(p.rx,p.rz);
    if(!p.online)this.event(area,p,'presence','join',p.name+' 加入世界');
    p.online=true;p.lastSeen=performance.now();p.dx=0;p.dz=0;p.moveUntil=0;
    this.changed();
    return {ok:true,playerId:p.id,token,nextSeq:p.seq+1,state:this.snapshot(p.id)};
  }
  leave(p) {
    if(p.online) {
      this.event(this.region(p.rx,p.rz),p,'presence','leave',p.name+' 暂离');
      p.online=false;p.dx=0;p.dz=0;p.moveUntil=0;this.changed();
    }
  }
  input(body) {
    const p=this.authorize(body.token); this.touch(p);
    const {seq,kind}=body;
    if(!Number.isSafeInteger(seq)||seq<1)throw new RoomError(400,'无效的序号。');
    if(seq<=p.seq) {
      const previous=p.acks.find(a=>a.seq===seq);
      if(!previous)throw new RoomError(409,'请求已处理且超过回执保留窗口。',{nextSeq:p.seq+1});
      return {...previous,duplicate:true};
    }
    if(seq!==p.seq+1)throw new RoomError(409,'输入顺序不连续。',{nextSeq:p.seq+1});
    const area=this.region(p.rx,p.rz);
    let outcome;
    if(kind==='move') {
      const {dx,dz,yaw}=body;
      if(![dx,dz,yaw].every(Number.isFinite))throw new RoomError(400,'移动输入无效。');
      const length=Math.max(1,Math.hypot(dx,dz));
      p.dx=dx/length;p.dz=dz/length;p.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
      p.sprint=body.sprint===true;p.moveUntil=performance.now()+550;
      outcome={ok:true,message:''};
    }else if(kind==='travel'||kind==='passage') {
      const gate=this.options.manifest.order?.passage;
      if(kind==='passage'&&!this.order?.open)throw new RoomError(409,'世界目标尚未达成，通道未打开。');
      if(kind==='travel'&&!['east','west','north','south'].includes(body.direction))throw new RoomError(400,'未知的方位。');
      const next=kind==='passage'?{...gate,entry:{x:38,z:39}}:this.runtime.regions.neighbor(p.rx,p.rz,body.direction);
      if(gate&&next.rx===gate.rx&&next.rz===gate.rz&&!this.order.open)throw new RoomError(409,'目的地尚未与世界连通。');
      if(kind==='passage'&&p.rx===next.rx&&p.rz===next.rz)throw new RoomError(409,'你已在通道目的地。');
      const dest=this.region(next.rx,next.rz);
      const dx=next.rx-p.rx,dz=next.rz-p.rz;
      const heading=kind==='travel'?body.direction:Math.abs(dx)>=Math.abs(dz)?(dx>0?'east':'west'):(dz>0?'north':'south');
      const transfer=this.runtime.regions.transfer(area.world,dest.world,p.x,p.z,next.entry,heading);
      this.event(area,p,'travel','depart',p.name+' 前往 '+dest.info.name);
      p.rx=next.rx;p.rz=next.rz;p.x=next.entry.x;p.z=next.entry.z;p.dx=0;p.dz=0;p.moveUntil=0;
      this.event(dest,p,'travel','arrive',p.name+' 抵达 '+dest.info.name);
      outcome={ok:true,message:'已抵达 '+dest.info.name,region:dest.info,transfer};
    }else if(kind==='order'){
      if(!this.order)throw new RoomError(409,'此世界未声明阶方程目标。');
      outcome=this.order.act(p.id,body);
      if(outcome.ok)area.actionCount++;
      this.event(area,p,'order',body.op,outcome.message,Boolean(outcome.ok));
    }else if(kind==='dynamics') {
      if(!area.dynamics)throw new RoomError(409,'当前世界未生成这类规律。');
      if(body.expectedRevision!==undefined&&!Number.isSafeInteger(body.expectedRevision))
        throw new RoomError(400,'预期版本必须为整数。');
      if((body.expectedRevision!==undefined&&body.expectedRevision!==this.revision)||
          (body.expectedRegion!==undefined&&body.expectedRegion!==area.info.key))
        throw new RoomError(409,'世界已变化，请从最新状态重新确认。',{
          currentRevision:this.revision,currentRegion:area.info.key,nextSeq:p.seq+1});
      const {op}=body;
      if(!['observe','take','give','transfer','author','endorse'].includes(op))
        throw new RoomError(400,'未知的世界操作。');
      // Actor identity, area, simulation time and ledger are always supplied by this host.
      const action={op};
      for(const key of ['stock','from','to','units','every','phase','quorum','guard','rule'])
        if(Object.hasOwn(body,key))action[key]=body[key];
      const habitat=this.options.manifest.habitat;
      const physical=habitat&&['take','give','transfer','observe'].includes(op);
      const place=physical&&habitat.places.find(s=>s.stock===(op==='transfer'?body.from:body.stock));
      if(physical&&(!place||Math.hypot(place.x-p.x,place.z-p.z)>habitat.interactionRadius)){
        outcome={ok:false,changed:false,message:'请先走到该处，再操作这里的物资。'};
      }else if(this.order)outcome=op==='observe'?this.order.observe(this.publicPlayer(p),action):
        {ok:false,changed:false,message:'此世界的公共库存随共同签署的操作推进。请打开世界目标。'};
      else outcome=area.dynamics.act(this.publicPlayer(p),action,area.world,this.peers(area));
      if(outcome.ok&&outcome.changed)area.actionCount++;
      this.event(area,p,'dynamics',op,outcome.message??op,Boolean(outcome.ok));
    }else if(kind==='produce') {
      if(typeof body.action!=='string'||!area.production ||
        !this.options.manifest.production.links.some(link=>link.action===body.action))
        throw new RoomError(400,'此世界没有定义这种材料转换。');
      const reaction=this.produce(area,p,body.action);
      outcome={ok:reaction.ok,changed:reaction.changed,message:reaction.message||'当前材料不足。',action:body.action};
      if(reaction.ok)area.actionCount++;
      this.event(area,p,'produce',body.action,outcome.message,outcome.ok);
    }else if(kind==='act') {
      const {action,focus}=body;
      if(!['sample','experiment','cast','refine','anchor','attune'].includes(action))
        throw new RoomError(400,'未知的操作。');
      if(focus!==undefined&&(!Number.isFinite(focus)||focus<0||focus>1))throw new RoomError(400,'响应比例必须介于 0 与 1。');
      const pos=v=>clamp(Math.floor((v/180+.5)*area.world.size),0,area.world.size-1);
      if(action==='attune'){
        const stage=area.expedition.act(this.publicPlayer(p),action,area.world,this.peers(area));
        const anchor=area.objective.anchor;
        if(anchor&&Math.hypot(anchor.x-p.x,anchor.z-p.z)<=18&&!area.objective.completed) {
          const legacy=this.attune(area,p);
          outcome=stage?.ok?stage:legacy;
        }else outcome=stage??{ok:false,message:'此处没有可共鸣的目标。'};
      }else outcome=area.atelier.act(action,pos(p.x),pos(p.z),focus===undefined?{}:{focus});
      if(outcome.ok) {
        area.actionCount++;
        if(action==='anchor'&&area.objective.stage==='research') {
          Object.assign(area.objective,{stage:'attune',anchor:{x:p.x,z:p.z}});
        }
        if(action!=='attune')area.expedition.act(this.publicPlayer(p),action,area.world,this.peers(area));
        if(area.production) {
          const reaction=this.produce(area,p,action);
          if(reaction.changed && reaction.message)outcome={...outcome,message:outcome.message+' · '+reaction.message};
        }
      }
      this.event(area,p,'act',action,outcome.message,outcome.ok);
      outcome={ok:outcome.ok,message:outcome.message,action};
    }else throw new RoomError(400,'未知的输入类型。');
    p.seq=seq;this.changed();
    const ack={...outcome,seq,kind,nextSeq:seq+1,revision:this.revision};
    p.acks.push(ack);if(p.acks.length>32)p.acks.shift();
    return ack;
  }
  produce(area,p,action) {
    const result=area.production.act(action);
    if(result.justCompleted&&!area.productionReward) {
      const quantity=1+Math.log1p(area.production.publicState().minimumSteps);
      const grid=v=>clamp(Math.floor((v/180+.5)*area.world.size),0,area.world.size-1);
      const cell=[grid(p.x),grid(p.z)];
      this.runtime.kernel.pulse(area.world,...cell,quantity);
      area.productionReward={quantity,playerId:p.id,cell,tick:area.world.tick};
    }
    return result;
  }
  attune(area,p) {
    const o=area.objective;
    // The training altar remains an instrument after the formation fuel is spent.
    if(!o.anchor)return {ok:false,message:'先采样、推演并放置阵眼。'};
    if(o.completed)return {ok:true,message:'共鸣已开启。'};
    if(Math.hypot(o.anchor.x-p.x,o.anchor.z-p.z)>18)return {ok:false,message:'请靠近已放置的阵眼。'};
    o.contributions=o.contributions.filter(id=>this.peers(area).some(peer=>peer.id===id));
    if(o.contributions.includes(p.id))return {ok:false,message:'等待另一位伙伴在阵眼共鸣。'};
    o.contributions.push(p.id);
    if(o.contributions.length>=o.required) {
      o.completed=true;o.completions++;o.stage='complete';
      this.runtime.kernel.pulse(area.world,Math.floor((o.anchor.x/180+.5)*32),Math.floor((o.anchor.z/180+.5)*32),3);
      return {ok:true,message:'双人共鸣成功，阵眼向场中注入共同脉冲。'};
    }
    return {ok:true,message:'已共鸣，等待第二位伙伴。'};
  }
  tick(dt,worldStep) {
    const now=performance.now(), changedAreas=new Set();
    let dirty=false;
    for(const p of this.online()) {
      if(now-p.lastSeen>20000) {this.leave(p);continue;}
      const area=this.region(p.rx,p.rz);changedAreas.add(area);
      if(now>=p.moveUntil){p.dx=0;p.dz=0;continue;}
      if(p.dx||p.dz) {
        const speed=p.sprint?24:12;
        p.x=clamp(p.x+p.dx*dt*speed,-88,88);p.z=clamp(p.z+p.dz*dt*speed,-88,88);dirty=true;
      }
    }
    if(worldStep) {
      for(const r of changedAreas) {
        this.runtime.kernel.step(r.world);r.atelier.advance();
        if(r.world.tick%24===0)this.runtime.ecology.advance(r.eco,r.world);
        const localPlayers=this.peers(r);
        r.expedition.tick(r.world,localPlayers);
        if(!this.order)r.dynamics?.tick(r.world,localPlayers);dirty=true;
      }
      this.ticks++;
    }
    if(dirty)this.changed();
  }
  areaFor(id) {const p=this.players.get(id);return this.region(p?.rx??0,p?.rz??0);}
  snapshot(id) {
    const area=this.areaFor(id);
    const cached=this.cache.get(area.info.key);if(cached)return cached;
    const s=area.atelier.status(),players=this.peers(area);
    // Projection omits each actor's lengthy private learning history and each full
    // formation fit. Full coefficients, Float64 state and observations are exported separately.
    const state={protocol:1,revision:this.revision,tick:area.world.tick,baseSeed:this.options.seed,
      theme:this.options.theme,size:area.world.size,seed:area.info.seed,region:area.info,
      engineId:area.world.engine.id,engine:area.world.engine,manifest:this.options.manifest,
      field:Array.from(area.world.field,v=>Math.round(v*1e6)/1e6),
      players,population:{online:this.online().length,here:players.length,capacity:this.options.capacity},
      practice:{...s,actors:s.actors.map(a=>({id:a.id,x:a.x,y:a.y,known:Boolean(a.known),goal:a.goal,study:a.study,visits:a.visits})),
        formations:s.formations.map(a=>({x:a.x,y:a.y,fuel:a.fuel,period:a.period,last:a.last}))},
      ecology:{day:area.eco.state.day,organisms:area.eco.state.organisms.map(a=>({id:a.id,x:a.x,y:a.y,lastAction:a.lastAction}))},
      events:area.events.slice(),objective:structuredClone(area.objective),expedition:area.expedition.publicState(),
      production:area.production?.publicState()??null,productionReward:area.productionReward,dynamics:area.dynamics?.publicState()??null};
    if(this.order)state.order=this.order.view();
    this.cache.set(area.info.key,state);return state;
  }
  packRegion(area) {
    return {world:this.runtime.kernel.save(area.world),practice:area.atelier.save(),
      ecology:this.runtime.ecology.snapshot(area.eco),events:area.events.slice(),actionCount:area.actionCount,
      objective:structuredClone(area.objective),expedition:area.expedition.save(),
      production:area.production?.save()??null,productionReward:area.productionReward,dynamics:this.order?null:area.dynamics?.save()??null};
  }
  export(p) {
    const area=this.region(p.rx,p.rz),r=this.packRegion(area);
    return {format:3,world:r.world,practice:r.practice,ecology:r.ecology,camera:{x:p.x,z:p.z,yaw:p.yaw,y:0,pitch:-.095},
      theme:this.options.theme,seed:area.info.seed,spread:'',log:r.events.map(e=>({tick:e.tick,message:e.message})),actionCount:r.actionCount,
      focus:.5,multiplayer:{revision:this.revision,region:area.info,players:this.peers(area),objective:r.objective,
        expedition:r.expedition,production:r.production,productionReward:r.productionReward,
        dynamics:area.dynamics?.publicState()??null,...(this.order?{order:this.order.view()}:{})}};
  }
  pack() {
    const regions=Object.fromEntries(this.parked);
    for(const [key,area] of this.active)regions[key]=this.packRegion(area);
    return {format:'rncs.coop-room.v1',manifest:this.options.manifest.id,seed:this.options.seed,theme:this.options.theme,revision:this.revision,eventNumber:this.eventNumber,
      ...(this.order?{order:this.order.save()}:{}),regions,players:[...this.players.values()].map(({lastSeen,online,dx,dz,sprint,moveUntil,...rest})=>structuredClone(rest))};
  }
}
module.exports={WorldRoom,RoomError};
