import * as T from 'three'
import {scaleOf,widthOf} from './algebra.js'
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
export const beastClips=[
 {id:'idle',name:'呼吸',duration:4},{id:'walk',name:'行走',duration:1.2},
 {id:'run',name:'奔跑',duration:.8},{id:'bow',name:'低首',duration:2},
 {id:'pose',name:'警觉',duration:3},{id:'dance',name:'摆尾',duration:4}
]
// Coordinates in metres. Model-space bind positions keep the skin independent of pose.
export function generateBeast(o,lod){
 const pairs=o.form+1,half=pairs===2?.39:.55,h=.61*scaleOf(o),span=.208*widthOf(o)
 const length=h*.568,sole=.063,root=new T.Group(),nodes=[],edges=[],bind=[],legs=[]
 const P=[],C=[],I=[],W=[],F=[],n=[24,13,7][lod]
 function bone(parent,name,x,y,z){
  const b=new T.Bone(),p=new T.Vector3(x,y,z)
  b.name=name;b.slot=nodes.length;b.position.copy(p)
  if(parent){b.position.sub(bind[parent.slot]);edges.push([parent,b])}
  ;(parent||root).add(b);nodes.push(b);bind.push(p);return b
 }
 function surface(j,m,l,point){
  const offset=P.length/3
  for(let b=0;b<=l;b++)for(let a=0;a<m;a++){
   const [x,y,z,color,other=j,mix=0]=point(tau*a/m,b/l,b)
   P.push(x,y,z);const c=new T.Color(color);C.push(c.r,c.g,c.b)
   I.push(j.slot,other.slot,0,0);W.push(1-mix,mix,0,0)
   if(b){const u=offset+(b-1)*m+a,r=offset+(b-1)*m+(a+1)%m;F.push(u,r,u+m,u+m,r,r+m)}
  }
 }
 function oval(j,x,y,z,w,r,d,c,count=n){
  surface(j,count,Math.max(4,count>>1),(a,t)=>[x+w*sin(pi*t)*sin(a),y-r*cos(pi*t),z+d*sin(pi*t)*cos(a),c])
 }
 function tube(j,rows,count=n){
  surface(j,count,rows.length-1,(a,t,i)=>{
   const [x,y,z,w,r,c,other,mix]=rows[i]
   return [x+w*sin(a),y,z+r*cos(a),c,other,mix]
  })
 }
 const pale='#fff0d5',dark='#182841',gold=o.trim,main=o.accent
 const coat=new T.Color(o.hair).lerp(new T.Color(main),.42)
 const axis=bone(null,'Thorax',0,h,0),neck=bone(axis,'Neck',0,h+.06,half)
 const head=bone(neck,'Head',0,h+.36,half+.18),Y=h+.36,Z=half+.18
 oval(axis,0,h,0,span+.014,.205,half+.225,coat)
 oval(axis,0,h-.09,0,span*.87,.137,half+.12,pale)
 oval(neck,0,h+.177,half+.078,.174,.255,.18,coat)
 oval(neck,0,h+.1,half+.192,.139,.192,.096,pale)
 for(let i=0;i<3;i++)oval(neck,0,h+.165+i*.024,half+.11,.187,.033,.177,i===1?main:gold)
 oval(neck,0,h+.115,half+.31,.044,.063,.024,gold)
 oval(neck,0,h+.116,half+.33,.026,.04,.012,o.iris)
 // Layered saddle plates follow the same stations that support the legs.
 for(let i=0;i<pairs;i++){
  const z=half-2*half*i/(pairs-1)
  oval(axis,0,h+.135,z,span*1.04,.115,.196,main)
  oval(axis,0,h+.165,z,span*.98,.09,.178,gold)
  oval(axis,0,h+.188,z,span*.91,.076,.157,coat)
  for(const s of [-1,1]){
   const x=span*s,id=(s<0?'R':'L')+i
   const hip=bone(axis,'Hip_'+id,x,h,z),knee=bone(hip,'Knee_'+id,x,h-length,z)
   const foot=bone(knee,'Paw_'+id,x,h-length*2,z),fy=h-length*2
   legs.push({hip,knee,foot,s,z,i,phase:((i+(s<0?1:0))%2)*.5})
   oval(hip,x,h-.066,z,.099,.15,.126,coat)
   tube(hip,[[x,h-length,z,.052,.057,dark,knee,.5],[x,h-.19,z,.071,.074,coat],[x,h-.056,z,.09,.095,main]])
   oval(knee,x,h-length,z,.061,.061,.061,dark)
   oval(knee,x+s*.053,h-length,z,.014,.044,.044,gold,Math.max(6,n>>1))
   tube(knee,[[x,fy,z,.043,.047,dark,foot,.3],[x,fy+.085,z,.047,.05,main],[x,fy+.105,z,.049,.053,gold],[x,fy+.129,z,.048,.051,dark],[x,h-length,z,.053,.057,dark,hip,.5]])
   oval(foot,x,fy,z+.027,.072,sole,.115,dark)
   if(lod!==2)for(const d of [-1,0,1])oval(foot,x+d*.035,fy-.016,z+.104,.02,.028,.038,pale,9)
  }
 }
 // Head, ears, paired cheek markings and a contrasting muzzle.
 oval(head,0,Y,Z,.202,.18,.193,coat)
 oval(head,0,Y-.06,Z+.095,.177,.104,.135,pale)
 oval(head,0,Y-.046,Z+.187,.095,.061,.096,pale)
 oval(head,0,Y-.018,Z+.275,.045,.026,.023,dark)
 for(const s of [-1,1]){
  const x=s*.119
  const ear=bone(head,s<0?'Ear_R':'Ear_L',x,Y+.087,Z)
  const rise=.23+.001*o.crest
  tube(ear,[[x,Y+.078,Z,.091,.075,coat],[s*.148,Y+.185,Z-.026,.068,.049,main],[s*.188,Y+rise,Z-.045,.005,.005,gold]])
  tube(ear,[[x,Y+.117,Z+.059,.053,.018,pale],[s*.15,Y+.18,Z+.023,.033,.014,o.streak],[s*.177,Y+rise-.039,Z-.022,.002,.004,gold]])
  const eye=.039+o.eyes*.00019
  oval(head,s*.096,Y+.006,Z+.165,eye,.054,.023,dark)
  oval(head,s*.096,Y+.002,Z+.181,eye*.75,.042,.014,s<0?o.iris:o.iris2)
  oval(head,s*.096,Y+.007,Z+.194,.014,.031,.006,dark,12)
  oval(head,s*.089,Y+.026,Z+.2,.01,.01,.005,'#ffffff',9)
  oval(head,s*.116,Y+.073,Z+.139,.039,.011,.011,gold,10)
  if(o.lineage===2)tube(ear,[[x,Y+.108,Z-.048,.029,.031,gold],[s*.218,Y+.189,Z-.12,.024,.023,gold],[s*.24,Y+.31,Z-.19,.003,.003,pale]])
  if(o.lineage===1)for(let i=0;i<3;i++)oval(head,s*(.183+.018*i),Y-.07+i*.042,Z-.03,.079,.019,.107,i===1?gold:main,12)
 }
 oval(head,0,Y+.104,Z+.154,.021,.044,.015,gold)
 let last=axis
 for(let i=0;i<5;i++){
  const z=-half-.06-i*.135,y=h+i*.063
  const tail=bone(last,'Tail_'+i,0,y,z)
  const r=[.078,.112,.125,.095,.057][i]
  oval(tail,0,y+.031,z-.07,r,r,.139,i>2?pale:i===2?gold:coat)
  last=tail
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(F)
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide})
 const mesh=new T.SkinnedMesh(geo,mat);mesh.name='Guardian';root.add(mesh)
 root.updateMatrixWorld(true);mesh.bind(new T.Skeleton(nodes));mesh.frustumCulled=false
 function sample(time,id){
  const clip=beastClips.find(c=>c.id===id)||beastClips[0]
  const f=((time/clip.duration)%1+1)%1,a=tau*f,moving=id==='walk'||id==='run'
  const A=moving?(id==='run'?.166:.116)*(.8+.004*o.stride):0
  const bow=id==='bow'?.5-.5*cos(a):0
  axis.position.y=h+.013*sin(a*(moving?2:1))-.045*bow
  neck.rotation.x=.038*sin(a)+.52*bow
  head.rotation.set(.03*sin(2*a)+.24*bow,(id==='pose'?.62:.115)*sin(a),.055*cos(a))
  for(const joint of nodes){
   if(joint.name.startsWith('Tail_'))joint.rotation.y=(id==='dance'?.29:.095)*sin(a-Number(joint.name.at(-1))*.43)
   if(joint.name.startsWith('Ear_'))joint.rotation.z=(joint.name==='Ear_R'?1:-1)*(.1+.085*cos(2*a))
  }
  for(const leg of legs){
   const u=(f+leg.phase)%1,t=2*u-1
   const dz=u<.5?A*(1-4*u):A*(2*t-1-2*sin(tau*t)/pi)
   const lift=moving&&u>=.5?(id==='run'?.142:.091)*sin(pi*t)**2:0
   const drop=axis.position.y-sole-lift
   const bend=(leg.i===0?-1:1)*Math.acos(Math.min(1,Math.hypot(drop,dz)/(2*length)))
   leg.hip.rotation.x=-Math.atan2(dz,drop)-bend
   leg.knee.rotation.x=2*bend
   leg.foot.rotation.x=-leg.hip.rotation.x-leg.knee.rotation.x
  }
  root.updateMatrixWorld(true)
 }
 sample(0,'idle')
 return {root,sample,rig:{axis,head,edges,nodes,legs,sole,half},dispose(){mesh.skeleton.dispose();geo.dispose();mat.dispose();root.removeFromParent()}}
}
