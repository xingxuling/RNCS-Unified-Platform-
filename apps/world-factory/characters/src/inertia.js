// 5 radial zones per layer, then head and torso anchors. Local millimetres.
export function secondary(o,bones,axis,body,head){
 const mass=1+.17*(o.muscle-50)/50,fat=(o.tissue-50)/50
 const loose=[.77,.59,.92,.65,.51,.83][o.style]??.75
 const transfer=i=>i===4?.91-.06*fat:.84-.12*fat
 function targets(breath,wind){
   const a=[]
   for(const {e,k} of bones)for(const j of [e,k]){
     const angle=2*Math.acos(Math.min(1,Math.abs(j.quaternion.w)))
     const effort=Math.max(0,Math.min(1,(angle-.07)/(j===k?1.55:1.65)))
     a.push((j===k?62:40)*mass*(1/Math.sqrt(1-(j===k?.24:.36)*effort)-1))
   }
   const turn=body.rotation.y*70+axis.position.x*260+body.rotation.z*93
   a.push((breath+1)*3.8,turn+head.rotation.y*108+head.rotation.z*74+wind*.5,turn)
   return a
 }
 function rest(a){
   const x=new Float64Array(34)
   for(let i=0;i<5;i++){
     x[i]=a[i];x[i+5]=a[i]*transfer(i);x[i+10]=x[i+5]*loose
   }
   x[15]=a[5];x[16]=a[6]
   return x
 }
 function step(x,a,h){
   function spring(i,to,w,z){
     const v=x[i+17]+h*(w*w*(to-x[i])-2*z*w*x[i+17])
     x[i+17]=v;x[i]+=v*h
   }
   for(let i=0;i<5;i++){
     spring(i,a[i],43/Math.sqrt(mass),.55)
     spring(i+5,x[i]*transfer(i),30-3*fat,.46)
     spring(i+10,x[i+5]*loose,17+6*loose,.32)
   }
   spring(15,a[5],14,.26);spring(16,a[6],17,.31)
 }
 let live,last,cache
 function solve(a,t,frame){
   let x,dt
   if(frame){
     const {id,duration,f,probe,release}=frame
     if(cache?.id!==id){
       const n=Math.ceil(duration*120),h=duration/n,inputs=Array.from({length:n},(_,i)=>probe(i/n))
       const y=rest(inputs[0]),states=[]
       for(let j=0;j<Math.ceil(3/duration);j++)for(const v of inputs)step(y,v,h)
       for(const v of inputs){step(y,v,h);states.push(y.slice())}
       cache={id,n,states}
     }
     const {n,states}=cache,u=f*n,k=Math.floor(u),b=states[(k+1)%n]
     x=states[k%n].map((v,i)=>v+(b[i]-v)*(u-k))
     dt=Math.min(2.5,release||0)
   }else{
     if(!live||t<last||t-last>.4)live=rest(a)
     dt=Math.min(.15,Math.max(0,t-last||0));last=t;x=live
   }
   for(let i=0,n=Math.ceil(dt*120);i<n;i++)step(x,a,dt/n)
   const base=rest(a),offset=(i,m)=>Math.max(-m,Math.min(m,x[i]-base[i]))
   const peak=k=>Math.max(...Array.from({length:5},(_,i)=>Math.abs(offset(k+i,100))))
   const hair=offset(15,36),swing=offset(16,26)
   return {muscle:x.slice(0,5),skin:x.slice(5,10),fabric:x.slice(10,15),hair,swing,
     readings:[peak(0),peak(5),Math.abs(hair),Math.max(peak(10),Math.abs(swing))]}
 }
 return {targets,solve}
}
