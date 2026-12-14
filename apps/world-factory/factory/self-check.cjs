'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {compile,validate,goalSpec}=require('./compiler.cjs'),{behavior}=require('./sweep.cjs');
const {create}=require('../gameplay/expedition.cjs'),{createProduction}=require('../gameplay/production.cjs');
const kernel=require('../web/kernel.js');
const base=path.resolve(__dirname,'..'),input=n=>JSON.parse(fs.readFileSync(path.join(base,'examples',n)));
const cases=fs.readdirSync(path.join(base,'examples')).filter(f=>f.endsWith('.json')).map(input);
const completed=[];
for(const spec of cases){
  const m=compile(spec);assert.deepEqual(validate(m),m);
  const world=kernel.createWorld(kernel.generate({seed:m.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine);
  const event=create({seed:m.seed,manifest:m,theme:m.theme});let actorIndex=0;
  const crew=Array.from({length:m.ruleset.participants},(_,i)=>({id:'actor'+i,x:0,z:0,online:true}));
  for(const group of m.ruleset.groups){
    const exposed=event.publicState();
    const party=group.sites.map(id=>{
      const p=crew[actorIndex++%crew.length],s=exposed.sites.find(x=>x.id===id);p.x=s.x;p.z=s.z;return p;
    });
    for(const p of party)assert.ok(event.act(p,'attune',world,crew).ok);
  }
  assert.ok(event.publicState().claimed);
  const replay=create({seed:m.seed,manifest:m,theme:m.theme},event.save());assert.deepEqual(replay.publicState(),event.publicState());
  if(m.production){
    const runner=createProduction(m.production);
    for(const step of m.production.plan)for(let i=0;i<step.units;i++)assert.ok(runner.act(step.action).ok);
    assert.deepEqual(runner.publicState().inventory,m.production.target);
  }
  completed.push({id:m.id,groups:m.evidence.groupWidths,production:m.production?.minimumCost??null});
}
const original=goalSpec(),renamed={...original,name:'new title'},styled={...original,appearance:{skyTint:[.5,1,1.5],groundTint:[1,1,1],haze:.1,structureMix:.9}};
assert.deepEqual(behavior(compile(original)),behavior(compile(renamed)));
assert.deepEqual(behavior(compile(original)),behavior(compile(styled)));
const tight=goalSpec();tight.goals.cooperation.synchrony=.37;tight.limits={maxCooperationError:0};
assert.throws(()=>compile(tight),/残差/);
console.log(JSON.stringify({ok:true,completed,presentationDecoupled:true,strictInverseRefused:true}));
