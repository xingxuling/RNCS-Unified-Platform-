// The skin generator and local cloth contact use the same cross sections (mm).
export const armProfile=[[-303,5],[-280,34],[-204,42],[-164,46],[-134,49],[-58,54],[0,59],[23,53],[38,38],[48,21],[51,0]]
export const legProfile=[[-462,0],[-437,44],[-395,51],[-300,62],[-202,70],[-145,74],[-85,79],[0,78],[51,49],[63,0]]
function radius(profile,y){
 let i=1
 while(i<profile.length-1&&profile[i][0]<y)i++
 const [a,u]=profile[i-1],[b,v]=profile[i]
 return u+(v-u)*Math.max(0,Math.min(1,(y-a)/(b-a)))
}
const sat=v=>Math.min(1,Math.max(0,v))
const bell=(x,c,h)=>Math.max(0,1-((x-c)/h)**2)**2
const region=()=>({angle:0,muscle:0,skin:0,cloth:0,contacts:0})
// Capture rest coordinates once. No integration from the previous frame.
export function attachCoupling(mesh,parts,bones,o,layer,lod){
 const geometry=mesh.geometry,P=geometry.attributes.position,A=P.array
 const mass=1+.17*(o.muscle-50)/50,fat=(o.tissue-50)/50,bulk=mass+.12*fat
 const zones=[region(),region(),region(),region(),region()]
 const state={active:true,zones,peak:0,contacts:0,vertices:0}
 const links=new Map()
 bones.forEach(({a,e,l,k},i)=>{
  links.set(a,[i*2,-e.position.y,279,armProfile])
  links.set(l,[i*2+1,-k.position.y,433,legProfile])
 })
 const weights=[]
 let offset=0
 for(const [part,joint] of parts){
  const ref=links.get(joint),trunk=offset===0
  if(trunk||ref)for(let i=0;i<part.p.length;i+=3){
    const x=part.p[i],y=part.p[i+1],z=part.p[i+2],r=Math.hypot(x,z)
    if(r<1)continue
    const idx=offset+i
    if(trunk){
      if(y<=1090||y>=1420)continue
      const w=bell(y,1267,177)
      weights.push([idx,4,A[idx],A[idx+1],A[idx+2],x/176,z/112,w,0,0,0])
    }else if(layer!==1){
      const [k,len,base,curve]=ref,u=-y/len
      if(u<.06||u>.93)continue
      const arm=k%2===0,nx=x/r,nz=z/r
      const w=bell(u,arm?.54:.48,.46)*(.27+.73*sat(.52+nz*.64))
      const skinR=radius(curve,-base*u)*bulk/Math.hypot(nx,nz/1.1)
      const gap=r-skinR
      const constraint=layer===0&&r>skinR*.54&&u>.16&&u<.83
      // Tangential tissue sliding peaks away from both joint cuffs.
      weights.push([idx,k,A[idx],A[idx+1],A[idx+2],nx,nz,w,gap,constraint?1:0,w*(u-.54)*1.1])
    }
  }
  offset+=part.p.length
 }
 state.vertices=weights.length
 const table=new Float32Array(weights.flat())
 let enabled=true,changed=true
 function drive(breath,sim){
   state.inertia=sim?.readings||[0,0,0,0]
   state.signed=sim?[sim.muscle[0],sim.skin[0],sim.hair,sim.swing]:null
   state.active=enabled;state.contacts=0;state.peak=0
   for(const q of zones){q.contacts=0;q.cloth=0}
   for(let i=0;i<2;i++){
     const {e,k,flex}=bones[i]
     for(let h=0;h<2;h++){
       const joint=h?k:e,q=zones[2*i+h]
       const angle=2*Math.acos(sat(Math.abs(joint.quaternion.w)))
       const effort=enabled?sat((angle-.07)/(h?1.55:1.65)):0
       // Approximate constant-volume contraction of a spindle.
       const length=1-(h?.24:.36)*effort
       const expansion=1/Math.sqrt(length)
       q.angle=angle*180/Math.PI
       q.muscle=(h?62:40)*mass*(expansion-1)
       q.skin=q.muscle*(.84-.12*fat)
       if(!h&&flex)flex.scale.set(expansion,length,expansion)
     }
   }
   const chest=zones[4]
   chest.muscle=enabled?(breath+1)*3.8:0
   chest.skin=chest.muscle*(.91-.06*fat)
   if(sim&&layer!==1){
     zones.forEach((q,i)=>{
       q.muscle=sim.muscle[i];q.skin=sim.skin[i]
       if(i===0||i===2){
         const r=1+q.muscle/(40*mass)
         bones[i/2].flex?.scale.set(r,1/(r*r),r)
       }
     })
   }
   if(!changed&&!enabled)return
   for(let i=0;i<table.length;i+=11){
     const j=table[i],index=table[i+1],q=zones[index],w=table[i+7]
     let radial=0,slide=0
     if(enabled){
       if(layer===1)radial=q.muscle*w*.72
       else if(layer===2)radial=q.muscle*w*(index===4?1:index%2===0?.33:1)
       else {
         const skin=q.skin*w
         slide=table[i+10]*q.skin
         radial=skin
         if(layer===0){
           const loose=[.77,.59,.92,.65,.51,.83][o.style]??.75
           const follow=sim?sim.fabric[index]*w:skin*loose
           // Project covered sleeve and trouser samples outside the local skin envelope.
           const required=table[i+9]?skin+1.5-table[i+8]:0
           radial=Math.max(follow,required)
           if(required>follow){q.contacts++;state.contacts++}
           slide*=loose*.46
           if(sim)slide+=sim.swing*w*(index%2?.23:.45)
           q.cloth=Math.max(q.cloth,radial)
         }
       }
     }
     state.peak=Math.max(state.peak,radial)
     A[j]=table[i+2]+radial*table[i+5]
     A[j+1]=table[i+3]+slide
     A[j+2]=table[i+4]+radial*table[i+6]
   }
   P.needsUpdate=true
   if(lod===0)geometry.computeVertexNormals()
   changed=false
 }
 return {state,drive,get enabled(){return enabled},set(on){if(enabled!==on){enabled=on;changed=true}}}
}
