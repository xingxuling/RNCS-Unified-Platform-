'use strict';
// Resumable materialization of distinct measured structures from a design space.
// A change of seed, display name, texture or color alone never counts as a new signature.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {compile}=require('./compiler.cjs'),{compileTo}=require('./cli.cjs'),kernel=require('../web/kernel.js');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const primes=[2,3,5,7,11,13,17,19];
function radical(n,base){let x=0,scale=1;while(n>0){scale/=base;x+=n%base*scale;n=Math.floor(n/base);}return x;}
const clone=x=>JSON.parse(JSON.stringify(x));
function at(spec,row,index) {
  const v=clone(spec.template);
  spec.dimensions.forEach((d,i)=>{
    if(!Array.isArray(d.values)||!d.values.length||!d.path.match(/^(goals\.(?:transport\.[0-3]|cooperation\.(?:participants|synchrony|propagation|persistence)|landscape\.(?:relief|settlement|vegetation)|production|dynamics)|palette)$/))
      throw Error('无效的设计空间坐标');
    const parts=d.path.split('.');let obj=v;for(const part of parts.slice(0,-1))obj=obj[part];
    obj[parts.at(-1)]=clone(d.values[Math.floor(radical(row,primes[i])*d.values.length)]);
  });
  v.name=spec.template.name+' '+index;v.seed=(spec.template.seed+Math.imul(row,2654435761))>>>0;return v;
}
function behavior(m) {
  const w=kernel.createWorld(kernel.generate({theme:m.theme,seed:m.seed,size:32,target:m.law,constraints:m.constraints}).engine);
  w.field.fill(0);kernel.pulse(w,16,16,1);kernel.step(w,2);
  const trace=[];for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)trace.push(Math.round(w.field[(16+dz)*32+16+dx]*1000));
  const dynamics={};
  if(m.dynamics){
    const simulation=require('../resonance/machine.cjs').createDynamics({manifest:m});
    dynamics.stockTrajectory=[];
    for(let tick=0;tick<=32;tick++){
      if(tick%2===0)dynamics.stockTrajectory.push(simulation.publicState().stocks.map(stock=>stock.quantity));
      if(tick<32)simulation.tick();
    }
  }
  return {...dynamics,trace,cooperation:m.ruleset.groups.map(g=>[g.sites.length,g.needs]),participants:m.ruleset.participants,
    production:m.production?{initial:m.production.initial,target:m.production.target,minimumCost:m.production.minimumCost,
      minimumSteps:m.production.minimumSteps}:null};
}
function sweep(specFile,catalog,additional) {
  if(!Number.isInteger(additional)||additional<1||additional>128)throw Error('每轮支持 1 至 128 个工件');
  const design=read(specFile),sig=hash(design);
  if(!Array.isArray(design.dimensions)||design.dimensions.length>primes.length)throw Error('最多 8 个变化坐标');
  fs.mkdirSync(catalog,{recursive:true});
  const entries=fs.readdirSync(catalog).filter(n=>/^world-[0-9]{6}$/.test(n)).sort()
    .map(n=>read(path.join(catalog,n,'compiled','catalog-entry.json')));
  if(entries.some(e=>e.design!==sig))throw Error('此目录属于另一个设计空间');
  const seen=new Set(entries.map(e=>e.behaviorId)),fresh=[];
  let row=entries.length?entries.at(-1).row+1:1,attempts=0,duplicates=0;
  const invalid={};
  for(;attempts<additional*128&&fresh.length<additional;row++,attempts++){
    const id=entries.length+fresh.length+1,src=at(design,row,id);
    let m;try{m=compile(src);}catch(e){invalid[e.message]=(invalid[e.message]||0)+1;continue;}
    const observed=behavior(m),key=hash(observed);if(seen.has(key)){duplicates++;continue;}
    const name='world-'+String(id).padStart(6,'0'),dest=path.join(catalog,name);
    const staging=fs.mkdtempSync(path.join(catalog,'.sweep-'));const staged=path.join(staging,'world');
    try{
      compileTo(src,staged,{includeRuntime:false});
      const record={design:sig,row,id,manifest:m.id,behaviorId:key,observed};
      fs.writeFileSync(path.join(staged,'compiled','catalog-entry.json'),JSON.stringify(record,null,2));
      fs.renameSync(staged,dest);fresh.push(record);seen.add(key);
    }finally{fs.rmSync(staging,{recursive:true,force:true});}
  }
  return {prior:entries.length,generated:fresh.length,attempts,duplicates,invalid,exhaustedBudget:fresh.length<additional,
    worlds:fresh.map(w=>({id:w.id,manifest:w.manifest,behaviorId:w.behaviorId,row:w.row}))};
}
if(require.main===module)try{
  if(process.argv.length!==5)throw Error('node factory/sweep.cjs design-space.json catalog additional');
  console.log(JSON.stringify(sweep(process.argv[2],path.resolve(process.argv[3]),Number(process.argv[4])),null,2));
}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={sweep,behavior};
