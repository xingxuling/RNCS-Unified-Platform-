import * as T from 'three'
import {makeAvatar} from './avatar'
import {read,key} from './profile'
const cache=new Map()
function normalCode(n){
 const m=Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z)||1
 let x=n.x/m,y=n.y/m
 if(n.z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)]
 return Math.round((x+1)*2047.5)*4096+Math.round((y+1)*2047.5)
}
// Transcode posed geometry into the RNCS twelve-float vertex and compact pose stream.
function bake(actor,t,clip,compact){
 actor.sample(t,clip)
 actor.root.updateMatrixWorld(true)
 const chunks=[],p=new T.Vector3(),n=new T.Vector3(),c=new T.Color(),uv=new T.Vector2()
 actor.root.traverseVisible(mesh=>{
  if(!mesh.isMesh)return
  const g=mesh.geometry,a=g.attributes,index=g.index?.array
  const count=index?.length??a.position.count,stride=compact?4:12
  const pixels=compact?null:mesh.material.map?.image
  if(pixels)actor.face=pixels
  const data=new Float32Array(a.position.count*stride)
  for(let i=0;i<a.position.count;i++){
   mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld)
   n.fromBufferAttribute(a.normal,i).transformDirection(mesh.matrixWorld)
   const k=i*stride
   p.toArray(data,k)
   if(compact){data[k+3]=normalCode(n);continue}
   n.toArray(data,k+3)
   c.fromBufferAttribute(a.color,i).convertLinearToSRGB()
   if(pixels&&a.uv){
    uv.fromBufferAttribute(a.uv,i)
    data[k+9]=10;data[k+10]=uv.x;data[k+11]=1-uv.y
   }
   c.toArray(data,k+6)
  }
  const out=new Float32Array(count*stride)
  for(let i=0;i<count;i++){
   const j=(index?index[i]:i)*stride
   for(let k=0;k<stride;k++)out[i*stride+k]=data[j+k]
  }
  chunks.push(out)
 })
 const result=new Float32Array(chunks.reduce((n,q)=>n+q.length,0))
 let i=0;for(const chunk of chunks){result.set(chunk,i);i+=chunk.length}
 if(!i||i%(compact?12:36)||!result.every(Number.isFinite))throw Error('Invalid character mesh')
 return result
}
import {roots} from '../../factory/character-roots.cjs'
function resolve(world,id,lod,manifest){
 const k=key(world,id)
 let entry=cache.get(k)
 if(!entry){
  if(cache.size>=8)cache.delete(cache.keys().next().value)
  entry={profile:read(world,id,roots(manifest,id)),models:[]};cache.set(k,entry)
 }
 if(!entry.models[lod]){
  const actor=makeAvatar(entry.profile.look,lod)
  try{
   const frame=bake(actor,0,'idle',false)
   const times=actor.rig.legs?Array.from({length:12},(_,i)=>i*.1):[.3,.9]
   const steps=times.map(t=>bake(actor,t,'walk',true))
   if(steps.some(s=>s.length*3!==frame.length))throw Error('Rig topology mismatch')
   entry.models[lod]={frame,steps,face:actor.face,name:entry.profile.name}
  }finally{actor.dispose()}
 }
 return entry.models[lod]
}
addEventListener('storage',e=>{if(!e.key)cache.clear();else cache.delete(e.key)})
function attach(resident,world,land){
 if(!world.manifest?.id||!land.habitat?.routes)return resident
 const a=resident.agent,lod=resident.lod===0?1:2
 const {frame,steps,face,name}=resolve(world.manifest.id,a.id,lod,world.manifest)
 const placement={x:resident.x,z:resident.z,y:land.floor(resident.x,resident.z)+.12,yaw:0}
 if(a.destination){
  const h=land.habitat,i=h.places.findIndex(p=>p.stock===a.home),j=h.places.findIndex(p=>p.stock===a.destination)
  const path=h.routes[i][j],idx=path.findIndex(q=>q.x===placement.x&&q.z===placement.z)
  const q=path[idx+(a.returning?-1:1)]||path.at(-2)
  placement.yaw=Math.atan2(q.x-placement.x,q.z-placement.z)
 }
 Object.assign(resident,placement,{name,face,frame,scale:1,amplitude:0,characterLOD:lod})
 if(a.destination&&steps.length>2)resident.poseAt=t=>{
  const cycle=((t%1.2+1.2)%1.2)*steps.length/1.2
  const i=Math.floor(cycle)%steps.length,j=(i+1)%steps.length
  return {frame,placement,streams:[steps[i],steps[i],steps[j]],weights:[0,cycle-Math.floor(cycle),1]}
 }
 else if(a.destination)resident.poseAt=t=>({frame,placement,streams:[steps[0],steps[1],steps[0]],weights:[0,(1+Math.sin(t*5.236))*.5,1]})
 return resident
}
window.RNCSCharacters={attach,resolve,profile:(w,id,m)=>read(w,id,roots(m,id))}
