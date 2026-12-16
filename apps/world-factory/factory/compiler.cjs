'use strict';
const crypto = require('node:crypto');
const root = require('../web/kernel.js');
const type = 'rncs.multiplayer-world/1';
const MAX_SITES = 6;
const MAX_GROUPS = 4;
const finiteUnit = x => Number.isFinite(x) && x>=0 && x<=1;
function check(value, message) { if (!value) throw new Error(message); }
function keys(record, allowed, level) {
  check(record && typeof record==='object' && !Array.isArray(record),level+' 必须是对象');
  for(const k of Object.keys(record)) check(allowed.includes(k),'未定义的'+level+'字段 '+k);
}
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function goalSpec({seed=4717,theme='cultivation'}={}) {
  const orbital = theme==='orbital';
  return {name:orbital?'星潮观测站':'镜澜共鸣谷',seed,palette:theme,goals:{
    transport:orbital?[.75,.985,1,.5]:[.375,.99,0,0],
    cooperation:{participants:2,synchrony:orbital?0:1,propagation:orbital?1:0,persistence:.6},
    landscape:{relief:.54,vegetation:orbital?.24:.72,settlement:.52}}};
}
function settings(spec) {
  keys(spec,['name','seed','palette','goals','appearance','limits','studio'],'规格');
  const {name,seed,palette,goals}=spec;
  check(typeof name==='string'&&name.trim().length>0&&name.length<=72,'世界名长度须为 1–72');
  check(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff,'种子超出 32 位无符号范围');
  check(palette==='cultivation'||palette==='orbital','没有此美术供体');
  keys(goals,['transport','cooperation','landscape','production','dynamics','order','routing','bank','settlement'],'目标');
  const {cooperation:c,transport:t,landscape:s}=goals;
  keys(c,['participants','synchrony','propagation','persistence'],'协作');
  keys(s,['relief','vegetation','settlement'],'景观');
  check(Number.isInteger(c.participants)&&c.participants>=2&&c.participants<=4,'独立参与者支持 2–4');
  check([c.synchrony,c.propagation,c.persistence,s.relief,s.vegetation,s.settlement].every(finiteUnit),'强度须介于 0–1');
  check(Array.isArray(t)&&t.length===4&&t.every(Number.isFinite)&&finiteUnit(t[0])&&finiteUnit(t[1])&&t.slice(2).every(x=>Math.abs(x)<=1),'传输目标超出支持域');
  let appearance;
  if(spec.appearance!==undefined) {
    const a=spec.appearance;
    keys(a,['skyTint','groundTint','haze','structureMix'],'表现');
    for(const rgb of [a.skyTint,a.groundTint])check(Array.isArray(rgb)&&rgb.length===3&&rgb.every(x=>Number.isFinite(x)&&x>=0&&x<=2),'色彩乘数各通道须为 0–2');
    check(finiteUnit(a.haze)&&finiteUnit(a.structureMix),'雾与构形比例须为 0–1');
    appearance={skyTint:a.skyTint.slice(),groundTint:a.groundTint.slice(),haze:a.haze,structureMix:a.structureMix};
  }
  return {name:name.trim(),seed,theme:palette,appearance,scene:{relief:s.relief,vegetation:s.vegetation,settlement:s.settlement},
    goals:{transport:t.slice(),cooperation:{participants:c.participants,synchrony:c.synchrony,propagation:c.propagation,persistence:c.persistence}}};
}
const {solve:synthesize}=require('./topology.cjs');
function compile(spec) {
  const v=settings(spec),c=v.goals.cooperation;
  const [spread,retention,driftX,driftY]=v.goals.transport;
  const law={spread,retention,driftX,driftY};
  const limits=spec.limits??{};
  keys(limits,['maxCooperationError','maxTransportError'],'误差预算');
  for(const val of Object.values(limits))check(finiteUnit(val),'误差预算须介于 0–1');
  const constraints={denominator:4,maxError:limits.maxTransportError??.051};
  const out=root.generate({seed:v.seed,theme:v.theme,size:32,target:law,constraints});
  if(!out.ok)throw Error('给定传输约束无解：'+out.inverse.reason);
  const plan=synthesize(c);
  check(Math.sqrt(plan.loss)<=(limits.maxCooperationError??Infinity)+1e-12,
    '协作目标超出指定误差预算；此语法下最佳残差为 '+Math.sqrt(plan.loss));
  let cursor=0;
  const groups=plan.widths.map((w,id)=>({id,needs:plan.before[id],sites:Array.from({length:w},()=>cursor++)}));
  const ruleset={schema:'rncs.cooperative-coupling/1',participants:c.participants,groups,
    windowTicks:Math.round(8+(1-c.synchrony)*52),memoryTicks:Math.round(48+c.persistence*480),
    releaseTicks:Math.round(12+c.persistence*180),holdRadius:5,energy: .4+.6*retention};
  const manifest={schema:type,name:v.name,seed:v.seed,theme:v.theme,law,constraints,scene:v.scene,ruleset,
    evidence:{transportStatus:out.inverse.status,transportResidual:out.inverse.residual,lawId:out.engine.id,
      scopedCandidates:plan.examined,scope:{maxSites:MAX_SITES,maxGroups:MAX_GROUPS},groupWidths:plan.widths,
      edges:plan.edges,depth:plan.depth,measuredSynchrony:plan.concurrency,measuredPropagation:plan.propagation,
      goalResidual:Math.sqrt(plan.loss),descriptionCost:plan.cost},
    source:{name:v.name,seed:v.seed,palette:v.theme,goals:{...v.goals,landscape:v.scene}}};
  if(v.appearance){manifest.appearance=v.appearance;manifest.source.appearance=v.appearance;}
  if(spec.limits)manifest.source.limits={...spec.limits};
  if(spec.goals.production!==undefined){
    const result=require('../gameplay/production.cjs').compileProduction(spec.goals.production);
    check(result.ok,'物质守恒目标不可生成：'+result.reason+' '+JSON.stringify(result.witness??{}));
    manifest.production=result;
    manifest.source.goals.production=JSON.parse(JSON.stringify(spec.goals.production));
  }
  const routed=spec.goals.routing!==undefined;
  if(routed)check(spec.goals.order!==undefined&&spec.goals.dynamics===undefined,'Routing requires an order and synthesizes its own dynamics.');
  const routing=routed?require('./cycle.cjs').compileRouting(spec.goals.routing):null;
  const order=spec.goals.order===undefined?null:require('./order.cjs').compileOrder(spec,routing);
  if(spec.goals.dynamics!==undefined||routing){
    const solved=require('../resonance/dynamics.cjs').compileDynamics(order?order.input:spec.goals.dynamics,routing?Math.max(12,routing.result.word.length):12);
    check(solved.ok,'World dynamics: '+solved.reason+' '+JSON.stringify(solved.witness??{}));
    manifest.dynamics=solved.compiled;
    if(routing){manifest.routing=routing.result;manifest.source.goals.routing=structuredClone(spec.goals.routing);}
    else manifest.source.goals.dynamics=order?structuredClone(spec.goals.dynamics):solved.source;
    if(solved.source.observations)manifest.habitat=require('../web/habitat.js').plan(solved.compiled.program,v.seed);
  }
  if(order){manifest.order=order.planned;manifest.source.goals.order=structuredClone(spec.goals.order);}
  if(spec.goals.bank!==undefined){
    const bank=spec.goals.bank;
    keys(bank,['closed'],'河岸');
    check(manifest.habitat && !order && !routing && v.theme==='cultivation','河岸需四站库存系统');
    manifest.source.goals.bank={closed:bank.closed??-1};
    manifest.habitat=require('./watershed.cjs').plan(manifest.habitat,root.createWorld(out.engine),manifest.source.goals.bank.closed);
    manifest.dynamics.id='DY-'+hash([manifest.dynamics.id,manifest.habitat]).slice(0,24);
  }
  if(spec.goals.settlement!==undefined){
    const input=spec.goals.settlement;
    keys(input,['resources'],'聚落');
    check(!manifest.dynamics && v.theme==='cultivation','自主聚落需地表世界，自动生成库存和居民');
    const {habitat,program}=require('./settlement.cjs').solve(root.createWorld(out.engine),input.resources);
    manifest.source.goals.settlement={resources:input.resources};
    manifest.habitat=habitat;
    manifest.dynamics={schema:'rncs.stock-flow/1',id:'DY-'+hash([program,habitat]).slice(0,24),program,
      evidence:{sites:habitat.places.length,roads:habitat.roads.length,residents:program.agents.length}};
  }
  if(spec.studio!==undefined)manifest.studio=manifest.source.studio=require('./studio-scene.cjs')(spec.studio,manifest);
  manifest.id='MW-'+hash(manifest).slice(0,24);
  return manifest;
}
function validate(desc) {
  check(desc&&desc.schema===type&&desc.source,'世界工件缺少可复验规格');
  const expected=compile(desc.source);
  // Canonicalize key order; accept equivalent JSON serializations.
  const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?
    Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
  check(hash(canonical(expected))===hash(canonical(desc)),'生成工件与原始规格不一致');
  return expected;
}
function defaults(options){return compile(goalSpec(options));}
module.exports={type,goalSpec,compile,validate,defaults};
