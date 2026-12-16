import * as T from 'three'
import * as Kit from '../avatar'
import {lights} from '../scene'

const clamp=T.MathUtils.clamp
function environment(){
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{tone:{value:0},size:{value:new T.Vector2()},guide:{value:0}},
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.999,1.);}',
 fragmentShader:`
 varying vec2 v;uniform float tone,guide;uniform vec2 size;
 float noise(vec2 p){return fract(sin(dot(p,vec2(41.67,97.35)))*47246.1);}
 void main(){
  float a=size.x/size.y;
  vec2 u=(v-.5)*vec2(a,1.0);
  vec3 deep=tone<.5?vec3(.014,.068,.125):tone<1.5?vec3(.255,.136,.20):vec3(.076,.095,.226);
  vec3 sky=tone<.5?vec3(.31,.63,.715):tone<1.5?vec3(.96,.72,.53):vec3(.42,.455,.73);
  float d=length(u+vec2(.05,.037));
  float l=exp(-d*d*4.6);
  vec3 c=mix(deep,sky,l*.92)+.045*(v.y+.25);
  c+=vec3(.045,.047,.04)*sin(u.x*9.-u.y*4.)*l;
  float r=length(u);
  c+=.087*(1.-smoothstep(.0001,.0017,abs(r-.403)))+.049*(1.-smoothstep(.0001,.0015,abs(r-.456)));
  c+=.05*(1.-smoothstep(.00012,.0014,abs(r-.495)))*step(.75,sin(atan(u.x,u.y)*40.));
  vec2 g=u*vec2(17.);
  vec2 cell=floor(g);float val=noise(cell);
  c+=.47*step(.896,val)*(1.-smoothstep(0.,.029,length(fract(g)-vec2(.1+.8*noise(cell+1.),.1+.8*noise(cell-7.)))));
  c+=.017*(noise(gl_FragCoord.xy)-.5);
  if(guide>.5){
   vec2 line=abs(fract(u*10.+.5)-.5)/max(fwidth(u)*10.,vec2(.0001));
   c+=.075*(1.-smoothstep(0.,1.,min(line.x,line.y)));
  }
  gl_FragColor=vec4(c,1.);
 }`,depthTest:false,depthWrite:false,toneMapped:false}))
 bg.frustumCulled=false;bg.renderOrder=-1000;return bg
}
function dispose(o){o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});o.removeFromParent()}
function bones(rig){
 if(!rig)return null
 const lines=[],joints=[]
 const segment=(a,b,offset)=>{lines.push([a,b,offset]);joints.push(a)}
 const {body,head,bones}=rig
 let pelvis={localToWorld:v=>body.localToWorld(v.set(0,889,0))}
 const thorax={localToWorld:v=>body.localToWorld(v.set(0,1360,0))}
 if(rig.edges){for(const [a,b] of rig.edges)segment(a,b)}else{
 segment(pelvis,thorax);segment(thorax,head)
 for(const {base,side,length} of rig.extensions){
  segment(head,base);segment(base,base,new T.Vector3(side*length*.55,length*.6,-length*.15))
 }
 for(const {a,e,k,l,ankle,wrist} of bones){
  segment(thorax,a);segment(a,e);segment(e,wrist);segment(wrist,wrist,new T.Vector3(0,-125,0));segment(pelvis,l);segment(l,k);segment(k,ankle);segment(ankle,ankle,new T.Vector3(0,-65,125))
 }
 }
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(lines.length*6),3)
 g.setAttribute('position',pos)
 const wire=new T.LineSegments(g,new T.LineBasicMaterial({color:0x67faff,depthTest:false,transparent:true,depthWrite:false,toneMapped:false}))
 const dots=new T.Points(g,new T.PointsMaterial({color:0xffcf6e,size:5,sizeAttenuation:false,depthTest:false,transparent:true,depthWrite:false,toneMapped:false}))
 wire.frustumCulled=dots.frustumCulled=false;wire.renderOrder=21;dots.renderOrder=22;wire.add(dots)
 const tmp=new T.Vector3()
 wire.update=()=>{
  let i=0
  for(const [a,b,d] of lines){
   a.localToWorld(tmp.set(0,0,0));pos.setXYZ(i++,tmp.x,tmp.y,tmp.z)
   if(d)tmp.copy(d);else tmp.set(0,0,0)
   b.localToWorld(tmp);pos.setXYZ(i++,tmp.x,tmp.y,tmp.z)
  }
  pos.needsUpdate=true
 }
 return wire
}
export function stage(renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(25,1,.01,25)
 const bg=environment();scene.add(bg);lights(scene)
 const pad=new T.Group();scene.add(pad)
 for(const [r,w,c,opacity] of [[.69,.004,0xfeefbf,.73],[.72,.0017,0xeaffff,.65],[0,.686,0x123855,.16],[0,.232,0x01182e,.27]]){
  const g=new T.RingGeometry(r,r+w,96).rotateX(-1.5707963),mat=new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
  const m=new T.Mesh(g,mat);m.position.y=.002;pad.add(m)
 }
 const seat=new T.Group()
 const m=new T.Mesh(new T.CylinderGeometry(.247,.225,.43,40),new T.MeshStandardMaterial({color:0x234657,roughness:.5,metalness:.2}))
 m.position.set(0,.215,-.05);seat.add(m);scene.add(seat)
 const actors=[null,null]
 function kill(index){
  let prev=actors[index]
  if(!prev)return
  if(prev.bones)dispose(prev.bones)
  prev.model.dispose();actors[index]=null
 }
 function updateActor(i,look,lod,emote,layer){
  const key=JSON.stringify(look)+'|'+lod+'|'+layer
  if(actors[i]?.key!==key){
    kill(i)
    const model=Kit.makeAvatar(look,lod,layer)
    scene.add(model.root)
    const rig=bones(model.rig)
    if(rig)scene.add(rig)
    actors[i]={key,model,bones:rig,emote:-1}
  }
  const a=actors[i]
  if(a.emote!==emote){Kit.setExpression?.(a.model,emote);a.emote=emote}
  return a
 }
 function render(rect,s,look,other,sampling=false){
  const count=s.compare?2:1
  const w=rect.width/count,h=rect.height
  if(w<2||h<2)return []
  const stats=[]
  const auto=renderer.autoClear
  renderer.autoClear=false
  renderer.setScissorTest(true)
  const tone=s.light
  Kit.setPortraitLight?.(tone)
  const uniforms=bg.material.uniforms
  uniforms.size.value.set(w,h);uniforms.tone.value=tone;uniforms.guide.value=+s.guide
  if(count===1)kill(1)
  const active=Array.from({length:count},(_,i)=>{
   const prev=i===0&&s.compare===1
   const lod=i===1&&s.compare===2?s.second:s.lod
   return {actor:updateActor(i,prev?other:look,lod,s.expression,s.layer||0),lod}
  })
  for(let i=0;i<count;i++){
   const {actor:a,lod}=active[i]
   for(let b of actors)if(b){b.model.root.visible=b===a;if(b.bones)b.bones.visible=b===a&&s.rig}
   let {model}=a
   model.coupling?.set(s.linked!==false)
   model.sample(s.time,s.clip,s.release,s.inertia)
   const eye=model.root.userData.gaze
   if(eye)eye.set(s.gaze===1?-5:s.gaze===2?5:s.gaze===3?s.gx:0,s.gaze===3?s.gy:0)
   model.root.rotation.y=s.yaw
   seat.visible=!model.rig.edges&&s.clip==='sit';seat.rotation.y=s.yaw
   pad.visible=true
   model.root.updateMatrixWorld(true)
   const cranium=new T.Vector3(0,1.635,0)
   if(model.rig)model.rig.head.getWorldPosition(cranium)
   const beast=!!model.rig.edges
   const [y,vertical,horizontal]=beast?[[cranium.y+.05,.92,.96],[.84,1.46,2.1],[.66,2.36,3.58],[.25,.94,2.4],[cranium.y,.56,.63]][s.focus]:[[cranium.y-.071,.533,.60],[cranium.y-.237,.955,.77],[s.clip==='sit'?.71:.94,s.clip==='sit'?1.92:2.49,1.68],[.23,.625,.58],[cranium.y-.004,.254,.253]][s.focus]
   const tall=s.focus===2&&!beast&&s.clip!=="sit"?1+(look.stature-50)*.002:1; const scale= Math.max(vertical*tall,horizontal/(w/h))*s.zoom
   const dist=scale/(2*Math.tan(cam.fov*Math.PI/360))
   const target=new T.Vector3(0,y*tall+s.panY,0)
   if(s.focus===0||s.focus===4){target.x=cranium.x;target.z=cranium.z}
   cam.aspect=w/h;cam.updateProjectionMatrix()
   cam.position.set(target.x,target.y+dist*Math.sin(s.pitch),target.z+dist*Math.cos(s.pitch))
   cam.lookAt(target)
   let tris=0,verts=0,draws=0
   model.root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    mesh.material.wireframe=!!s.wire
    const g=mesh.geometry;draws++;verts+=g.attributes.position.count;tris+=(g.index?.count||g.attributes.position.count)/3
   })
   if(a.bones&&s.rig)a.bones.update()
   let x=rect.left+i*w,bottom=innerHeight-rect.bottom
   renderer.setScissor(x,bottom,w+.25,h+.25);renderer.setViewport(x,bottom,w,h)
   renderer.setClearColor(0x142b3d,1);renderer.clear();renderer.render(scene,cam)
   stats.push({lod,tris,verts,draws})
  }
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
  renderer.autoClear=auto
  return stats
 }
 return {render,feedback:()=>actors[0]?.model?.coupling?.state,dispose(){kill(0);kill(1);dispose(pad);dispose(seat);dispose(bg);Kit.setPortraitLight?.(0)}}
}
