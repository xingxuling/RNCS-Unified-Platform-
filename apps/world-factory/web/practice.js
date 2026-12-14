/* World instruments and learning. All pulse response measurements use the same
   generated engine as play. Inventory and observation targets are game rules. */
(function (scope) {
  "use strict";
  const root = typeof module === "object" && module.exports ? require("./kernel.js") : scope.RNCSRoot;
  const matter = typeof module === "object" && module.exports ? require("./matter.js") : scope.RNCSMatter;
  const offsets = [[0,0],[1,0],[0,1],[-1,0],[0,-1]];
  const slots = [[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  const copy = value => JSON.parse(JSON.stringify(value));
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const square = x => x * x;
  const sum = values => values.reduce((a,b) => a+b, 0);
  const dot = (a,b) => sum(a.map((x,i) => x*b[i]));
  function create(world, previous) {
    const n = world.size;
    const wrap = x => ((Math.round(x) % n) + n) % n;
    const idx = (x,y) => wrap(y)*n+wrap(x);
    const orbital = world.engine.theme === "orbital";
    const instrument = orbital ? "脉冲序列" : "术式";
    const seed = Number(world.engine.seed)||1;
    function startingActors() {
      return Array.from({length:6}, (_,id) => ({id,x:wrap((seed%17)+id*7),y:wrap((seed%23)+id*11),
        known:null,study:0,observations:[],goal:"寻样",source:null,visits:0}));
    }
    const s = previous ? copy(previous) : {version:1,engine:world.engine.id,stock:0,samples:[],veins:{},known:[],
      crafts:0,batches:[],anchors:[],actors:startingActors(),casts:0,transmissions:0,experiments:0,last:"",lastTick:world.tick,serial:0};
    if (s.version!==1 || s.engine!==world.engine.id) throw new Error("观测记录与此世界不匹配");
    if (!s.batches) s.batches=[];
    const result = (ok,message,extra={}) => { s.last=message; return Object.assign({ok,message},extra); };
    function sampleAt(x,y) {
      const i=idx(x,y);
      return {x:wrap(x),y:wrap(y),type:world.material[i],height:world.height[i],density:world.field[i],at:world.tick};
    }
    // Two elapsed steps permit interference between neighboring injections.
    // The field is linear and translation invariant on the torus. Measure its
    // impulse once in an isolated world; validate the winning sum separately.
    let response;
    function lab() {
      if (response) return response;
      const w=root.createWorld(world.engine);
      w.field.fill(0);
      root.pulse(w,0,0,1); root.step(w,2);
      response=Float64Array.from(w.field);
      return response;
    }
    function fit(sample,focus) {
      const impulse=lab();
      // A player can request a different off-center share. Local material
      // changes the directional preference, allowing unfamiliar compositions.
      const phase=sample.height*9 + sample.x*.37 + sample.y*.19 + sample.type;
      const share=clamp(focus??(.17+.26*(1+Math.sin(phase))*.5),0,1);
      const mass=sum(impulse);
      const bias=offsets.slice(1).map(([dx,dy]) => Math.exp(dx*Math.cos(phase)+dy*Math.sin(phase)));
      const target=[mass*(1-share),...bias.map(b=>mass*share*b/sum(bias))];
      const columns=slots.map(([x,y]) => offsets.map(([dx,dy])=>impulse[idx(dx-x,dy-y)]));
      let best, second=Infinity;
      for(let a=0;a<slots.length;a++) for(let b=a+1;b<slots.length;b++) {
        const d=columns[a].map((v,i)=>v-columns[b][i]);
        const denom=dot(d,d);
        const t=denom ? clamp(dot(target.map((v,i)=>v-columns[b][i]),d)/denom,0,1) : .5;
        const predictions=d.map((v,i)=>columns[b][i]+t*v);
        const error=Math.sqrt(sum(predictions.map((v,i)=>square(v-target[i])))/target.length);
        if(!best || best.error>error) {
          if(best) second=Math.min(second,best.error);
          best={a,b,t,error};
        } else second=Math.min(second,error);
      }
      const emitters=[{dx:slots[best.a][0],dy:slots[best.a][1],weight:best.t},
        {dx:slots[best.b][0],dy:slots[best.b][1],weight:1-best.t}].filter(e=>e.weight>1e-8);
      const witness=root.createWorld(world.engine); witness.field.fill(0);
      for(const e of emitters) root.pulse(witness,wrap(e.dx),wrap(e.dy),e.weight);
      root.step(witness,2);
      const observed=offsets.map(([dx,dy])=>witness.field[idx(dx,dy)]);
      const residual=Math.sqrt(sum(observed.map((v,i)=>square(v-target[i])))/target.length);
      const fingerprint=emitters.map(e=>[e.dx,e.dy,Math.round(e.weight*1000)].join(".")).join("/");
      return {emitters,target,observed,residual,second,focus:share,fingerprint,measuredTicks:2,candidates:36,
        at:world.tick,engine:world.engine.id,source:{x:sample.x,y:sample.y,type:sample.type}};
    }
    function emit(rule,x,y,amount) {
      rule.emitters.forEach(e=>root.pulse(world,wrap(x+e.dx),wrap(y+e.dy),e.weight*amount));
    }
    function act(action,x,y,options={}) {
      if(!Number.isFinite(x)||!Number.isFinite(y)) return result(false,"坐标无效");
      x=wrap(x); y=wrap(y);
      if(action==="sample") {
        const sample=sampleAt(x,y), key=String(idx(x,y)), remaining=s.veins[key]??3;
        if(!remaining) return result(false,"此处可采样层已取尽，换个位置试试。");
        s.veins[key]=remaining-1; s.stock+=3; s.samples.push(sample);
        if(s.samples.length>32) s.samples.shift();
        return result(true,"已取样 · 材料 "+sample.type+"，储量 +3",{sample});
      }
      if(action==="experiment") {
        if(!s.samples.length) return result(false,"先采集一份样本，再决定研究的波形。");
        if(options.focus!==undefined && !Number.isFinite(options.focus)) return result(false,"目标扩散比例无效");
        const law=fit(s.samples[s.samples.length-1],options.focus);
        law.name=instrument+" "+String(++s.serial).padStart(2,"0");
        s.known=s.known.filter(l=>l.fingerprint!==law.fingerprint);
        s.known.push(law); if(s.known.length>24) s.known.shift();
        s.experiments++;
        return result(true,law.name+" 已得 · 五点实测误差 "+law.residual.toFixed(4),{law:copy(law)});
      }
      const law=s.known[s.known.length-1];
      if(!law) return result(false,"先用样本推演一条可执行的"+instrument+"。");
      if(action==="cast") {
        if(s.stock<1) return result(false,"储量不足，再采一份样本。");
        s.stock--; s.casts++; emit(law,x,y,1+sum(s.batches.map(batch=>batch.bound))*.25);
        return result(true,"已施放 "+law.name+" · 场已改变",{law:law.name});
      }
      if(action==="refine") {
        if(s.stock<2) return result(false,"精炼需要 2 份储量。");
        if(s.crafts>=4) return result(false,"当前器具已达到四阶。");
        const site=sampleAt(x,y);
        const materialLaw=matter.laws[world.engine.theme];
        const start=matter.fromTemperature(materialLaw,2,0,materialLaw.a.melt+.6+site.height);
        const end=matter.react(materialLaw,start,2);
        if(!end.ok) return result(false,"此处的热量不足以精炼。");
        const mix=.22+.1*site.type+.17*Math.tanh(site.density);
        const target=matter.inspect(materialLaw,start).temperature*(1-mix)+end.observation.temperature*mix;
        const choice=matter.inverseReaction(materialLaw,start,target);
        if(!choice.ok) return result(false,"该温度目标在当前材料约束下无解。");
        const reaction=matter.react(materialLaw,start,(choice.extent[0]+choice.extent[1])/2);
        if(!reaction.ok) return result(false,"候选反应超出材料储量。");
        const bound=reaction.state.b;
        const batch={x,y,bound,free:reaction.state.a,input:2,at:world.tick,initial:start,final:reaction.state,
          target,extent:choice.extent,temperature:reaction.observation.temperature,liquid:reaction.observation.liquidFraction};
        s.stock-=2; s.crafts++; s.batches.push(batch);
        return result(true,(orbital?"聚焦器 ":"引灵器 ")+s.crafts+" 阶 · 凝合 "+bound.toFixed(2)+"/2",{batch:copy(batch)});
      }
      if(action==="anchor") {
        if(s.stock<2) return result(false,"布设需要 2 份储量。");
        s.anchors=s.anchors.filter(a=>a.fuel>0);
        if(s.anchors.length>=16) return result(false,"已有 16 处活跃装置。");
        s.stock-=2; s.anchors.push({x,y,law:copy(law),fuel:8,period:4+law.emitters.length,last:world.tick});
        return result(true,(orbital?"中继器":"阵眼")+"已布设 · 可持续八次激发");
      }
      return result(false,"未知操作");
    }
    function updateActor(a,tick) {
      const sample=sampleAt(a.x,a.y);
      a.observations.push(sample);
      if(a.observations.length>4) a.observations.shift();
      const directions=offsets.slice(1);
      const peer=a.known ? s.actors.filter(b=>b.id!==a.id && !b.known)
        .sort((b,c)=>distance(a,b)-distance(a,c))[0] : null;
      const scored=directions.map(([dx,dy],i)=>{
        const site=sampleAt(a.x+dx,a.y+dy);
        const terrainDelta=Math.abs(site.height-sample.height);
        const novelty=Math.min(2,Math.abs(site.density-sample.density))+.04*(site.type!==sample.type);
        const approach=peer? .4*(distance(a,peer)-distance(site,peer)):0;
        return {dx,dy,score:novelty-.08*terrainDelta+.09*Math.sin(tick*.31+i*2.7+a.id)+approach};
      }).sort((a,b)=>b.score-a.score);
      a.x=wrap(a.x+scored[0].dx); a.y=wrap(a.y+scored[0].dy); a.visits++;
      if(!a.known && a.observations.length>=3 && (a.id%3===0 || a.visits>=32)) {
        a.known=fit(sample); a.source="own"; a.goal="验证"; a.study++; return;
      }
      if(a.known && a.visits%4===0) {
        emit(a.known,a.x,a.y,.23); a.goal="施测";
      } else a.goal=a.known?"交流":"寻样";
    }
    function distance(a,b) {
      const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y);
      return Math.min(dx,n-dx)+Math.min(dy,n-dy);
    }
    function advance() {
      if(world.tick===s.lastTick) return;
      s.lastTick=world.tick;
      for(const a of s.anchors) if(a.fuel && world.tick-a.last>=a.period) {
        emit(a.law,a.x,a.y,.25); a.last=world.tick; a.fuel--;
      }
      for(const a of s.actors) if((world.tick+a.id*3)%24===0) {
        updateActor(a,world.tick);
        if(a.known) for(const b of s.actors) if(!b.known && distance(a,b)<=Math.max(2,Math.floor(n/6))) {
          b.known=copy(a.known); b.source=a.id; b.goal="复验"; s.transmissions++;
        }
      }
    }
    function status() {
      return {stock:s.stock,samples:s.samples.length,known:s.known.length,crafts:s.crafts,anchors:s.anchors.length,
        actors:s.actors,formations:s.anchors,latest:s.known.at(-1)||null,last:s.last,casts:s.casts,
        transmissions:s.transmissions,experiments:s.experiments};
    }
    return {act,advance,status,save:()=>copy(s)};
  }
  const api={create};
  if(typeof module==="object" && module.exports) module.exports=api;
  scope.RNCSPractice=api;
})(globalThis);
