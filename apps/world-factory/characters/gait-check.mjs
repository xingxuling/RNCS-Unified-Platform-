import {generateBeast,beastClips} from './src/beast.js'
import assert from 'node:assert/strict'
const report={configurations:0,frames:0,contacts:0,maxHeightErrorM:0,maxStanceDriftM:0}
for(const form of [1,2])for(const lod of [0,1,2])for(const size of [0,50,100])for(const stride of [0,50,100]){
 const o={form,stature:size,breadth:size,stride,accent:'#118e90',trim:'#ffcd78',hair:'#333344',iris:'#219988',iris2:'#335599',streak:'#ffffff',eyes:50,crest:60,lineage:lod}
 const actor=generateBeast(o,lod),{nodes,legs,sole}=actor.rig,pt=actor.root.position.clone()
 assert.equal(nodes.length,16+6*form)
 assert.equal(legs.length,2*(form+1))
 const mesh=actor.root.children.find(c=>c.isSkinnedMesh)
 const {skinIndex,skinWeight}=mesh.geometry.attributes
 for(let i=0;i<skinIndex.count;i++){
  let sum=0
  for(let j=0;j<4;j++){
   assert(skinIndex.array[4*i+j]<nodes.length)
   sum+=skinWeight.array[4*i+j]
  }
  assert(Math.abs(sum-1)<1e-6)
  assert(Number.isFinite(mesh.getVertexPosition(i,pt).length()))
 }
 for(const {id,duration} of beastClips){
  actor.sample(0,id)
  const start=nodes.map(n=>n.matrixWorld.clone())
  actor.sample(duration,id)
  assert(nodes.every((n,i)=>n.matrixWorld.equals(start[i])))
  if(!['walk','run'].includes(id))continue
  const A=(id==='run'?.166:.116)*(.8+.004*stride)
  for(let k=0;k<120;k++){
   const f=k/120
   actor.sample(duration*f,id)
   let contacts=0
   for(const leg of legs){
    const u=(f+leg.phase)%1
    leg.foot.getWorldPosition(pt)
    assert(pt.y>=sole-1e-7)
    if(u>=.5)continue
    contacts++
    report.maxHeightErrorM=Math.max(report.maxHeightErrorM,Math.abs(pt.y-sole))
    report.maxStanceDriftM=Math.max(report.maxStanceDriftM,Math.abs(pt.z+4*A*u-leg.z-A))
   }
   assert.equal(contacts,form+1)
   report.contacts+=contacts
   report.frames++
  }
 }
 report.configurations++
 actor.dispose()
}
assert(report.maxHeightErrorM<1e-7&&report.maxStanceDriftM<1e-7,JSON.stringify(report))
console.log(JSON.stringify(report))
