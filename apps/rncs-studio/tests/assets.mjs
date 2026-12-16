import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import path from 'node:path'
import {projectScene} from '../bridge.mjs'
import compiler from '../../world-factory/factory/compiler.cjs'
import assets from '../../world-factory/web/studio-assets.js'
import '../../world-factory/web/interiors.js'
import '../../world-factory/web/landscape.js'
const river=JSON.parse(readFileSync(new URL('../river.rncs.json',import.meta.url)))
const legacy=compiler.compile(river)
assert.deepEqual(legacy.studio,river.studio)
const make=(kind,i,x,z,extra={})=>({id:'asset'+i,name:assets.types[kind][0]+' '+i,kind,x,z,y:0,scale:1,yaw:0,levels:1,visible:true,style:0,...assets.normalize(kind,{}),...extra})
function scene(count,name,offset){
 const spec=structuredClone(river);spec.name=name
 const list=Array.from({length:count},(_,i)=>make(i%7===0?'beacon':i%3?'lamp':'pine',i,-76+10*(i%16),-78+7*Math.floor(i/16),{scale:.68}))
 if(count>=65){
   list[0]=make('island',0,25,45,{radius:10,rise:1.6})
   list[1]=make('highrise',1,18,43,{y:1.4,rise:9,radius:1.25})
   list[2]=make('beacon',2,31,43,{y:1.5,rise:6})
   list[3]=make('inn',3,39,40,{name:'听潮驿馆',levels:offset?4:2,width:offset?11:14,depth:offset?16:12,yaw:20})
   for(const [j,kind] of ['home','school','mall','hospital','office'].entries()){
     list[4+j]=make(kind,4+j,-52+23*j,22,{levels:j%3+2,width:offset?11:14,depth:offset?16:12,name:['白帆公寓','潮汐学院','星湾商场','明珠医院','天穹事务所'][j]})
   }
   list[64]=make('wheel',64,25,46,{name:'星港之眼',radius:4.6,speed:.24,y:1.65,yaw:20})
   if(offset)for(const o of list){o.x*=-1;o.z*=-1;o.style=1}
 }
 spec.studio.objects=list
 return spec
}
const dir=process.argv[2]
if(dir)mkdirSync(dir,{recursive:true})
const report=[]
for(const [n,name,offset] of [[65,'星港观景台',false],[256,'北岸灯会',true]]){
 const spec=scene(n,name,offset),m=compiler.compile(spec)
 const proj=projectScene(m)
 assert.equal(proj.count,n)
 assert.equal(compiler.compile(JSON.parse(JSON.stringify(spec))).id,m.id)
 const wheel=spec.studio.objects[64],L=globalThis.RNCSLandscape
 const draw=t=>{const mesh=new L.Mesh;L.authored(mesh,wheel,0,t);return mesh.data}
 const frame=draw(0)
 assert.ok(frame.length>0&&frame.every(Number.isFinite))
 assert.notDeepEqual(frame,draw(1))
 wheel.speed=0
 assert.deepEqual(draw(0),draw(1))
 assert.notEqual(compiler.compile(spec).id,m.id)
 wheel.speed=.24
 for(const o of spec.studio.objects){const mesh=new L.Mesh;L.authored(mesh,o);assert.ok(mesh.data.length&&mesh.data.every(Number.isFinite))}
 if(dir)writeFileSync(path.join(dir,'scene-'+n+'.rncs.json'),JSON.stringify(spec,null,2))
 report.push({name,count:n,world:m.id,body:proj.worldBody})
 console.log(report.at(-1))
}
for(const patch of [{width:0},{depth:19},{levels:6}]){
 const s=scene(65,'invalid',false);Object.assign(s.studio.objects[3],patch)
 assert.throws(()=>compiler.compile(s))
}
assert.throws(()=>compiler.compile(scene(257,'overflow',false)),/场景/)
for(const bad of [{kind:'unknown'},{radius:-1},{speed:1},{speed:null},{radius:NaN},{id:'asset1'}]){
 const s=scene(65,'invalid',false);Object.assign(s.studio.objects[64],bad)
 assert.throws(()=>compiler.compile(s))
}
if(dir)writeFileSync(path.join(dir,'results.json'),JSON.stringify(report,null,2))
console.log('assets OK')
