import assert from 'node:assert/strict'
import '../../world-factory/web/interiors.js'
import '../../world-factory/web/landscape.js'
const {session,room,nearest}=RNCSInn
let layouts=0
for(let width=10;width<=18;width+=.5)for(let depth=10;depth<=18;depth+=.5){
 const o={width,depth,levels:2,x:43,z:2,yaw:90,scale:1.5}
 const {move,v,q,residents}=session(o)
 assert.equal(nearest([o],{x:o.x+(depth/2+.7)*o.scale,z:o.z}),o)
 assert.equal(nearest([o],{x:o.x,z:o.z}),null)
 move(0,-50)
 assert.ok(v.z>q.counter.z+.79&&v.z<q.counter.z+1.1)
 move(0,1)
 move(q.lift.x,0)
 move(0,q.lift.z-v.z)
 assert.ok(Math.hypot(v.x-q.lift.x,v.z-q.lift.z)<.1)
 move(0,-q.z+3.4-v.z)
 move(-v.x,0)
 move(0,2*q.z)
 assert.ok(Math.abs(v.x)<.1&&v.z>q.z-.65)
 for(let i=0;i<60;i++){
   const a=residents(i)[1]
   assert.ok(q.walk(a.x,a.z),JSON.stringify({o,a}))
 }
 if(width%2===0&&depth%2===0)for(const f of [0,1]){
   const m=new RNCSLandscape.Mesh
   room(m,o,f)
   assert.ok(m.data.length&&m.data.every(Number.isFinite))
 }
 layouts++
}
console.log(JSON.stringify({layouts,doorTransforms:layouts,routeSamples:layouts*60}))
