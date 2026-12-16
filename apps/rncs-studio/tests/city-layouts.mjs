import assert from 'node:assert/strict'
import '../../world-factory/web/interiors.js'
import '../../world-factory/web/landscape.js'
let layouts=0,meshes=0
for(const kind of ['home','school','mall','hospital','office'])
for(let width=10;width<=18;width+=.5)for(let depth=10;depth<=18;depth+=.5)
for(const floor of [0,1]){
 const o={kind,width,depth,levels:2}
 const q=RNCSInn.plan(o,floor)
 for(const point of [...q.bays,q.lift,{x:0,z:q.z-1.18},{x:0,z:q.counter.z+1}]){
   assert.ok(q.walk(point.x,point.z),JSON.stringify({o,floor,point}))
 }
 for(let z=q.z-1.18;z>q.counter.z+.85;z-=.1)assert.ok(q.walk(0,z))
 if(width%4===2&&depth%4===2){
   const m=new RNCSLandscape.Mesh
   RNCSInn.room(m,o,floor)
   assert.ok(m.data.length&&m.data.every(Number.isFinite))
   meshes++
 }
 layouts++
}
console.log({layouts,meshes})
