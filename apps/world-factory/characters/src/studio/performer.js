// Self-contained interchange copy. The active preview is never sampled or modified.
import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {makeAvatar,motionClips} from '../avatar'
import {beastClips} from '../beast'
async function exportBeast(actor,look,name){
 const {root,rig:{nodes}}=actor
 root.name='RNCSGuardian'
 root.userData.rncs={schema:'rncs.character/1',name,look:{...look}}
 const animations=beastClips.map(({id,duration})=>{
  const count=Math.round(duration*30)
  const times=Array.from({length:count+1},(_,i)=>duration*i/count)
  const rotation=nodes.map(()=>[]),position=[]
  for(const t of times){
   actor.sample(t,id)
   nodes.forEach((joint,i)=>rotation[i].push(...joint.quaternion.toArray()))
   position.push(...nodes[0].position.toArray())
  }
  const tracks=nodes.map((j,i)=>new T.QuaternionKeyframeTrack(j.name+'.quaternion',times,rotation[i]))
  tracks.push(new T.VectorKeyframeTrack(nodes[0].name+'.position',times,position))
  return new T.AnimationClip(id,duration,tracks)
 })
 actor.sample(0,'idle')
 return new GLTFExporter().parseAsync(root,{binary:true,animations,trs:true})
}
export async function performer(look,lod=0,name="旅人"){
 const actor=makeAvatar(look,lod),{root,rig:{axis,body,head,bones}}=actor
 try{
  if(look.form)return await exportBeast(actor,look,name)
  root.name='RNCSCharacter';axis.name='Hips';body.name='Spine';head.name='Head'
  const skin=axis.children.find(c=>c.isSkinnedMesh)
  skin.name='Costume'
  head.children.filter(c=>c.isMesh).forEach((c,i)=>c.name=i?'Hair':'Face')
  const joints=[axis,body,head,...actor.rig.extensions.map(e=>e.base)]
  root.userData.rncs={schema:'rncs.character/1',name,look:{...look}}
  for(const {s,a,e,wrist,l,k,ankle} of bones){
   const side=s<0?'R':'L'
   for(const [mesh,key] of [[a,'Arm'],[e,'Elbow'],[wrist,'Wrist'],[l,'Thigh'],[k,'Knee'],[ankle,'Ankle']]){
    mesh.name=key+'_'+side;joints.push(mesh)
   }
  }
  // glTF needs a common root above the two legs. The game keeps its
  // pelvis as the last palette entry for blending the hem.
  const exporter=new GLTFExporter().register(writer=>({afterParse(){
   for(const sk of writer.json.skins||[])sk.skeleton=writer.nodeMap.get(axis)
  }}))
  const before=body.children.slice()
  actor.sample(0,'play')
  const guitar=body.children.find(c=>!before.includes(c))
  guitar.name='Acoustic';guitar.visible=true
  const g=skin.geometry
  const rest=g.getAttribute('position').array.slice()
  actor.sample(0,'sit')
  const delta=g.getAttribute('position').array.map((v,i)=>v-rest[i])
  const hem=delta.some(v=>Math.abs(v)>.001)
  actor.sample(0,'idle')
  if(hem){
    g.morphAttributes.position=[new T.Float32BufferAttribute(delta,3)]
    g.morphTargetsRelative=true;skin.updateMorphTargets()
    skin.morphTargetDictionary={Seated:0}
  }
  const clips=motionClips.map(({id,duration})=>{
   const n=Math.round(duration*30)
   const frames=Array.from({length:n+1},(_,i)=>i*duration/n)
   const data=joints.map(()=>({p:[],q:[]}))
   for(let i=0;i<=n;i++){
    actor.sample(frames[i],id)
    for(const [j,m] of joints.entries()){
     const d=data[j],q=m.quaternion.toArray()
     if(i>0&&q.reduce((sum,c,a)=>sum+c*d.q[i*4-4+a],0)<0)for(let a=0;a<4;a++)q[a]*=-1
     d.q.push(...q);d.p.push(...m.position.toArray())
    }
   }
   const tracks=[]
   for(const [j,m] of joints.entries()){
    tracks.push(new T.QuaternionKeyframeTrack(m.name+'.quaternion',frames,data[j].q))
    if(j<2)tracks.push(new T.VectorKeyframeTrack(m.name+'.position',frames,data[j].p))
   }
   const on=id==='play'?1:1e-5
   tracks.push(new T.VectorKeyframeTrack('Acoustic.scale',[0,duration],Array(6).fill(on)))
   if(hem)tracks.push(new T.NumberKeyframeTrack('Costume.morphTargetInfluences',[0,duration],Array(2).fill(+(id==='sit'))))
   return new T.AnimationClip(id,duration,tracks)
  })
  actor.sample(0,'idle')
  guitar.visible=true;guitar.scale.setScalar(1e-5)
  root.updateMatrixWorld(true)
  // Face colour and millimetre-space strand data are distinct. Only the face
  // needs texture coordinates in the portable mesh.
  root.traverse(m=>{
   if(!m.isMesh)return
   if(!m.material.map)m.geometry.deleteAttribute('uv')
   const color=m.geometry.getAttribute('color')
   if(color)for(let i=0;i<color.array.length;i++)color.array[i]=Math.min(1,Math.max(0,color.array[i]))
   const normal=m.geometry.getAttribute('normal')
   if(normal)for(let i=0;i<normal.count;i++){
     if(!(normal.getX(i)**2+normal.getY(i)**2+normal.getZ(i)**2>.01))normal.setXYZ(i,0,1,0)
   }
  })
  return await exporter.parseAsync(root,{binary:true,animations:clips,trs:true})
 }finally{actor.dispose()}
}
