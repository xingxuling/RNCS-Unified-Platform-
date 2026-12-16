// RNCS enterable inns. Local +Z faces the street. One active floor per viewer.
(function(root){
'use strict'
const TAU=Math.PI*2, floorHeight=4.6
const wood=[.61,.29,.16], oak=[1.05,.62,.33],dark=[.23,.15,.16],cream=[1.56,1.37,1.07],teal=[.09,.55,.56],roof=[.16,.32,.39],amber=[1,.69,.26],lamp=[1,.85,.54],paper=[1.05,.94,.72]
// Each program owns a front desk, two service bays and a clear central aisle.
// The same block extents drive furnishing, interaction anchors and walking tests.
const uses={
 home:{rooms:['客厅','卧室'],accent:[.82,.38,.21],items:['sofa','plant','bed','desk'],actors:['住户 · 乔','家人 · 夏'],tasks:['整理客厅','照料花草','收拾床铺','写信'],job:['收取家书','送到家人手中','家书已送达']},
 school:{rooms:['自然教室','信息教室'],accent:[.11,.49,.42],items:['pupil','pupil','computer','computer'],actors:['老师 · 澄','学生 · 星'],tasks:['温习笔记','完成课堂练习','查阅资料','编辑报告'],job:['领取作业','交给老师','作业已提交']},
 mall:{rooms:['果蔬市集','生活书店'],accent:[.86,.29,.23],items:['produce','shelf','shelf','shelf'],actors:['店员 · 青','顾客 · 岑'],tasks:['挑选商品','核对清单','翻阅新书','挑选画册'],job:['取一件商品','到柜台结账','结账完成']},
 hospital:{rooms:['接待大厅','住院部'],accent:[.06,.58,.68],items:['bench','bench','bed','bed'],actors:['接待员 · 沐','访客 · 宁'],tasks:['等候叫号','等候家人','探望家人','整理物品'],job:['领取访客卡','登记访客卡','访客登记完成']},
 office:{rooms:['联合办公区','会议室'],accent:[.18,.32,.63],items:['computer','computer','desk','desk'],actors:['主管 · 林','同事 · 川'],tasks:['整理报表','更新项目','准备会议','记录议程'],job:['取项目文件','提交文件','文件已归档']}
}
const supports=kind=>kind==='inn'||Object.hasOwn(uses,kind)
function configure(kind,q,floor){
 const use=uses[kind],upper=floor>0
 const blocks=[q.counter],rowCount=['school','office'].includes(kind)&&!upper?Math.max(2,Math.floor((q.z*2-5)/2.45)):1
 const bays=[]
 for(let side=0;side<2;side++){
   const k=Number(upper)*2+side,type=use.items[k],sign=side?1:-1
   const [w,d]=({bed:[2.44,2.6],plant:[1.45,1.45],shelf:[1.38,3.8],produce:[1.6,3.6],bench:[2.1,1.24],sofa:[2.65,1.36],computer:[2.1,1.78],desk:[2.3,1.48],pupil:[1.85,1.55]})[type]
   const colCount=q.x>=7&&['pupil','computer'].includes(type)?2:1
   for(let col=0;col<colCount;col++)for(let j=0;j<rowCount;j++){
     const x=sign*(2.95+col*(w+.44)),z=rowCount===1?.45:-q.z+4+j*2.45
     const block={type,x,z,w,d,sign}
     blocks.push(block)
     if(!col&&j===Math.floor(rowCount/2))bays.push({x:x-sign*(w/2+.58),z,task:use.tasks[k],block})
   }
 }
 const walk=(x,z)=>Math.abs(x)<q.x-.42&&Math.abs(z)<q.z-.42&&!blocks.some(b=>Math.abs(x-b.x)<b.w/2+.3&&Math.abs(z-b.z)<b.d/2+.3)
 return {...q,blocks,bays,walk,use}
}
function furniture(m,q,kind,floor){
 const {use:{accent},z,blocks}=q,white=[1.48,1.56,1.5],mint=[.32,1.16,.96]
 const box=(...a)=>m.box(...a),wall=.24-z
 const inks=[accent,amber,oak,cream,teal,[.92,.24,.17]]
 box(0,1.08,wall,5.5,2.9,.18,dark)
 box(0,1.18,wall+.1,5.3,2.7,.1,accent)
 const plane=wall+.175
 if(kind==='school'){
   for(let j=0;j<4;j++)for(let i=0;i<6-j;i++)box(-2.14+i*.39,3.47-j*.37,plane,.29,.052,.035,white)
   for(let i=0;i<3;i++)for(let j=0;j<32;j++){
     const a=TAU*j/32,b=TAU*(j+1)/32
     const orb=t=>[1.27+.91*Math.cos(t)*Math.cos(i*1.04)-.3*Math.sin(t)*Math.sin(i*1.04),2.55+.91*Math.cos(t)*Math.sin(i*1.04)+.3*Math.sin(t)*Math.cos(i*1.04),plane]
     m.rod(orb(a),orb(b),.017,cream,4,2)
   }
   m.ellipsoid(1.27,2.55,plane,.115,.115,.115,amber,10,6,2)
 }else if(kind==='hospital'){
   box(0,2.53,plane,1.62,.46,.045,white,2);box(0,2.53,plane,.46,1.62,.05,white,2)
   for(let s of [-1,1])for(let j=0;j<3;j++)box(s*1.78,2.84-j*.32,plane,1-j*.19,.06,.04,mint,2)
 }else if(kind==='office'){
   for(let i=0;i<12;i++)box(-2.23+i*.4,1.56,plane,.23,.45+i*.11+.26*Math.cos(i*1.3),.04,i%3?mint:lamp,2)
 }else{
   for(let j=0;j<3;j++)for(let i=0;i<26;i++){
     const p=t=>[t,2.52+.4*Math.sin(t*1.7+j*.69)+j*.22,plane]
     m.rod(p((i-13)*.19),p((i-12)*.19),.045,j===1?amber:paper,5,2)
   }
 }
 for(const [i,b] of blocks.entries()){
   const {x,z,w,d,type,sign}=b
   const B=(u,y,v,a,h,l,c,k=0)=>box(x+u,y,z+v,a,h,l,c,k)
   if(i===0){
     B(0,0,0,w-.16,1,d-.1,accent);B(0,1,0,w,.09,d,white);B(0,.14,0,w,.04,d,amber,2)
     for(let j=-8;j<=8;j++)B(j*.21,.22,d/2,.028,.7,.04,wood)
     B(1,1.1,0,.11,.34,.11,dark);B(1,1.29,0,.72,.41,.08,dark)
     continue
   }
   if(type==='plant'){
     m.cone(x,0,z,.34,.56,.84,9,cream)
     for(let j=0;j<7;j++){
       const a=j*2.4,p=[x+.44*Math.cos(a),1.42+j*.16,z+.44*Math.sin(a)]
       m.rod([x,.64,z],p,.04,wood)
       m.ellipsoid(...p,.29,.46,.31,j%2?teal:[.54,.96,.33],8,4)
     }
   }else if(type==='bed'){
     B(0,0,0,w,.4,d,wood);B(0,.4,0,w,.25,d,white)
     B(0,.65,.36,w,.11,d-.72,accent);B(0,.65,-.88,1.64,.22,.64,cream)
     B(0,0,-1.21,w,1.24,.15,oak)
   }else if(type==='bench'||type==='sofa'){
     B(0,.25,0,w,.32,d,accent);B(0,.55,-.48,w,.59,.25,accent)
     for(const s of [-1,1]){B(s*w*.42,0,0,.12,.25,.86,wood);B(s*w*.24,.56,.1,.43,.29,.5,cream)}
   }else if(type==='produce'||type==='shelf'){
     B(sign*(w/2-.1),0,0,.17,2.11,d,wood)
     for(let j=0;j<4;j++){
       B(0,.18+j*.54,0,w,.085,d,oak)
       B(-sign*w*.49,.21+j*.54,0,.03,.03,d,lamp,2)
       for(let k=0;k<12;k++){
         const c=inks[(k+2*j)%6]
         if(type==='produce')m.ellipsoid(x-sign*.42,.43+j*.54,z-1.5+.27*k,.13,.14,.13,c,6,4)
         else B(-sign*.42,.28+j*.54,-1.58+.28*k,.36,.29+.105*Math.sin(j+k),.21,c)
       }
     }
   }else{
     const top=type==='computer'
     for(const s of [-1,1])B(s*(w/2-.18),0,-.3,.12,.81,.69,roof)
     B(0,.78,-.31,w,.12,.84,top?white:oak)
     B(0,0,.48,.12,.48,.12,wood);B(0,.45,.48,.74,.115,.53,accent);B(0,.52,.71,.72,.58,.1,accent)
     if(top){
       B(0,.91,-.5,.1,.33,.16,dark);B(0,1.08,-.5,1.08,.65,.1,dark)
       B(0,1.12,-.439,1,.56,.018,accent,2)
       for(let j=0;j<4;j++)B(-.1,1.54-j*.095,-.42,.61-j*.05,.018,.01,mint,2)
     }
     B(0,.91,-.13,.63,.037,.32,top?dark:cream)
     B(.61,.9,-.5,.34,.11,.49,teal)
   }
 }
}
function routine(q,t){
 // Alternate between two service points by way of the clear centre aisle.
 const a=q.bays[0],b=q.bays[1],l=t%32
 const start=l<16?a:b,end=l<16?b:a,u=l%16
 let x=start.x,z=start.z,task=start.task
 if(u>=10){
   const f=(u-10)/6
   x=f<.5?start.x*(1-2*f):end.x*(2*f-1)
   z=start.z+(end.z-start.z)*f
   task='前往下一站'
 }
 return [{x:.37,z:-q.z+.78,name:q.use.actors[0],task:'值班'},{x,z,name:q.use.actors[1],task}]
}
function plan(o,floor=0){
 const x=(o.width??14)/2,z=(o.depth??12)/2
 const counter={x:0,z:1.7-z,w:4,d:1},lift={x:x-1.45,z:1.5-z,w:2.1,d:1.75}
 const tables=[-1,1].map(s=>({x:s*(x-2.15),z:1.15,w:2.25,d:1.35}))
 const blocks=[counter,...tables,...tables.flatMap(q=>[-1,1].map(s=>({...q,z:q.z+s*1.18,w:1.9,d:.53}))),
  {x:-x+.45,z:-z+2.1,w:.8,d:3.6}]
 const walk=(a,b)=>Math.abs(a)<x-.42&&Math.abs(b)<z-.42&&!blocks.some(q=>Math.abs(a-q.x)<q.w/2+.3&&Math.abs(b-q.z)<q.d/2+.3)
 const q={x,z,blocks,lift,counter,walk}
 return uses[o.kind]?configure(o.kind,q,floor):q
}
function lantern(m,x,y,z){
 m.rod([x,y,z],[x,4.44,z],.022,dark)
 m.cone(x,y-.42,z,.28,.28,.84,10,lamp,0,2)
 for(const d of [-.46,.4])m.cone(x,y+d,z,.31,.31,.06,10,wood)
 m.cone(x,y-.71,z,.045,.08,.24,6,amber,0,2)
}
function shell(m,o){
 const {x,z,use}=plan(o)
 for(let i=0;i<o.levels;i++){
   const y=i*floorHeight
   m.box(0,y-.35,0,x*2+.6,.35,z*2+.6,roof)
   m.box(0,y+4.14,0,2*x+1.68,.36,2*z+1.68,roof)
   m.box(0,y+4.12,0,2*x+1.78,.065,2*z+1.78,amber,2)
   for(const s of [-1,1]){
     m.box(s*x,y,0,.2,4.15,z*2,cream)
     m.box(0,y,-z,2*x,4.15,.2,cream)
     m.box(s*(x+1.35)/2,y,z,x-1.35,4.15,.22,cream)
     m.box(s*(x+1.35)/2,y+1,z+.13,x-1.7,2.12,.08,use?.accent||teal)
     for(let j=1.46;j<x;j+=.8)m.box(s*j,y+.8,z+.22,.12,2.54,.13,wood)
     for(const u of [x,1.33])m.box(s*u,y,z+.24,.26,4.18,.28,wood)
     m.box(s*(x+1.35)/2,y+2.96,z+.24,x-1.56,.08,.06,lamp,2)
   }
   m.box(0,y,z,2.7,4.15,.28,i?teal:dark)
   if(!i)for(const s of [-1,1]){
     m.box(s*.63,.18,z+.2,1.18,2.96,.13,wood)
     m.box(s*.63,1.58,z+.28,1.01,1.32,.055,teal)
     for(let n=-2;n<=2;n++)m.box(s*.63+n*.17,1.58,z+.33,.028,1.32,.02,amber,2)
     m.box(s*.13,1.1,z+.39,.065,.52,.08,lamp,2)
   }
   m.box(0,y+3.28,z+.19,2.75,.57,.21,wood)
   if(!i)for(const s of [-1,1])lantern(m,s*1.7,2.73,z+.72)
 }
 const h=o.levels*floorHeight
 m.box(0,h,0,x*2+1.1,.44,2*z+1.1,roof)
 for(let i=0;i<4;i++)m.box(0,h+.42+i*.22,0,2*x-i, .24,2*z-i,roof)
}
function room(m,o,floor){
 const q=plan(o,floor),{x,z,blocks,lift,use}=q,book=floor>0
 const box=(...args)=>m.box(...args)
 const accent=use?use.accent:book?[.16,.34,.52]:teal
 box(0,-.16,0,2*x,.16,2*z,oak)
 for(let i=-x;i<x;i+=.5)box(i,.003,0,.015,.006,2*z,wood)
 box(0,4.5,0,x*2,.2,z*2,wood)
 box(0,.01,.55,3.36,.017,z*1.47,accent)
 for(const s of [-1,1]){
   for(const a of [1.38,1.55])box(a*s,.03,.55,.037,.01,z*1.47,amber,2)
   box(0,0,s*z,2*x,4.5,.2,cream)
   box(s*x,0,0,.2,4.5,2*z,cream)
   box(0,.02,s*(z-.11),2*x,.68,.1,wood)
   box(s*(x-.11),0,0,.1,.72,2*z,wood)
   box(s*1.83,4.04,0,.34,.47,z*2,oak)
   box(s*1.83,4.02,0,.14,.06,z*2,lamp,2)
   for(let j=-z+1;j<z;j+=2.5){
     box(s*(x-.16),.89,j,.13,2.46,2.12,[.35,.66,.81],2)
     for(const k of [-1,0,1])box(s*(x-.26),.82,j+1.06*k,.16,2.75,.11,wood)
     for(const h of [.82,1.64,3.38])box(s*(x-.26),h,j,.16,.13,2.22,wood)
   }
   for(const u of [-z+.29,0,z-.29])box(s*(x-.33),0,u,.44,4.5,.44,wood)
   for(const u of [-z*.5,z*.5])lantern(m,s*2.22,3.21,u)
 }
 for(let j=-z+.45;j<z;j+=2.4)box(0,4.13,j,2*x,.32,.28,dark)
 if(use)furniture(m,q,o.kind,floor)
 else{
 // Inlaid circular screen behind the host.
 const wall=.26-z
 box(0,1.02,wall,5.7,2.99,.18,accent)
 for(let j=0;j<40;j++){
   const p=a=>[1.24*Math.cos(a),2.55+1.24*Math.sin(a),wall+.13]
   m.rod(p(j*TAU/40),p((j+1)*TAU/40),.047,amber,5,2)
 }
 for(let j=-10;j<=10;j++){
   const h=.66+.49*Math.cos(j*.63)
   box(j*.176,1.92,wall+.18,.148,h,.04,j%2?paper:oak,2)
 }
 for(const [i,q] of blocks.entries()){
   const {x:a,z:b,w,d}=q
   if(i===blocks.length-1){
     box(a,0,b,w,3.54,d,dark)
     for(let n=0;n<6;n++){
       box(a+.04,n*.55,b,w,.09,d,oak)
       for(let j=0;j<17;j++)box(a+.42,.1+n*.55,b-1.6+j*.2,.11,.31+.11*Math.sin(j*n),.166,[teal,cream,wood,amber][(j+n)%4])
     }
     continue
   }
   const h=i===0?1.09:i<3?.82:.48
   box(a,0,b,w*.89,h-.13,d*.8,i===0?accent:wood)
   box(a,h-.13,b,w,.13,d,i<3?oak:accent)
   if(book&&i<3){
     for(let j=0;j<4;j++)box(a+.42,h+.075*j,b,.65,.075,.39,j%2?teal:paper)
     box(a-.54,h+.012,b,.78,.025,.48,paper)
     continue
   }
   if(i<3){
     box(a,h-.18,b,w+.04,.04,d+.02,lamp,2)
     for(let j=0;j<3;j++)m.cone(a+.47+j*.19,h,b,.075,.085,.14,8,cream)
     m.cone(a-.71,h,b,.14,.11,.35,8,teal)
     for(let j=-2;j<=2;j++){
       const tip=[a-.71+j*.12,h+.86-.09*Math.abs(j),b+j*.06]
       m.rod([a-.71,h+.3,b],tip,.016,wood,3)
       m.cone(...tip,.13,.04,.13,5,[1,.45,.41],0,2)
     }
   }
 }
 if(book)for(const side of [-1,1]){
   const cx=side*(x+1.8)/2,w=x-2.55
   box(cx,.4,z-.2,w,3.35,.18,wood)
   for(let row=0;row<5;row++){
     box(cx,.43+row*.64,z-.32,w,.08,.26,oak)
     for(let i=0;i<Math.floor(w/.18);i++)box(cx-w/2+.1+i*.18,.49+row*.64,z-.34,.15,.38+.12*Math.sin(i+row),.18,[paper,teal,oak,roof][(row+i)%4])
   }
 }
 }
 box(0,0,z-.18,2.86,3.4,.19,wood)
 for(const s of [-1,1])box(.61*s,.12,z-.3,1.14,2.98,.06,teal)
 if(o.levels>1){
   box(lift.x,0,-z+.17,2.27,3.22,.17,dark)
   for(const s of [-1,1])box(lift.x+s*.48,.08,-z+.31,.92,2.8,.16,roof)
   box(lift.x,3,-z+.36,1.94,.09,.14,amber,2)
   m.cone(lift.x,.012,lift.z,1,1,.03,24,amber,0,2)
 }
}
function resident(m,x,z,time,color){
 const step=.14*Math.sin(time*6)
 for(const s of [-1,1]){
   m.rod([x+s*.12,.68,z],[x+s*.15,.09,z+s*step],.09,dark)
   m.rod([x+s*.24,1.26,z],[x+s*.35,.84,z-s*step],.085,paper)
 }
 m.cone(x,.55,z,.32,.22,.82,10,color)
 m.cone(x,.91,z,.3,.29,.09,10,amber)
 m.ellipsoid(x,1.61,z,.23,.28,.22,[1.6,1.19,.9],10,6)
 m.cone(x,1.71,z,.264,.17,.22,10,dark)
 for(const s of [-1,1])m.box(x+s*.084,1.59,z+.211,.038,.055,.02,dark)
}
function session(o){
 const q=plan(o),v={x:0,z:q.z-.99,yaw:0,pitch:-.072,floor:0}
 function move(dx,dz){
   const n=Math.ceil(Math.hypot(dx,dz)/.13)
   for(let j=0;j<n;j++){
     if(q.walk(v.x+dx/n,v.z))v.x+=dx/n
     if(q.walk(v.x,v.z+dz/n))v.z+=dz/n
   }
 }
 function residents(t){
   if(q.use)return routine(q,t+v.floor*7)
   const cycle=(t+v.floor*12)%60
   const route=cycle<10?0:cycle<24?(cycle-10)/14:cycle<46?1:(60-cycle)/14
   return [{x:.36*Math.sin(t*.38),z:-q.z+.82,name:v.floor?'馆员 · 澄':'掌柜 · 岚',task:v.floor?'整理藏书':'接待旅客'},
    {x:-Math.min(1.45,q.x-3.72),z:3+(3.2-q.z-3)*route,name:'旅人 · 青禾',task:cycle<10?'等候':cycle<24?'前往柜台':cycle<46?'查阅地图':'返回门口'}]
 }
 return {v,q,move,residents}
}
let current=null,display=null,renderer=null
const active=()=>!!current
function nearest(inns,cam){
 let best=null,min=Infinity
 for(const o of inns){
   const a=o.yaw*Math.PI/180,distance=(o.depth/2+.7)*o.scale
   const d=Math.hypot(cam.x-o.x-distance*Math.sin(a),cam.z-o.z-distance*Math.cos(a))
   if(d<min&&d<Math.min(3,2.5*o.scale)){best=o;min=d}
 }
 return best
}
function open(o,world,onClose=()=>{},atDoor=false){
 if(active())return
 const L=root.RNCSLandscape
 if(!display){
   display=document.createElement('dialog')
   display.id='rncs-inn'
   display.innerHTML=`<style>
   #rncs-inn{margin:0;position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;background:#081a29;color:white;font:14px system-ui;letter-spacing:.06em;overflow:hidden}
   #rncs-inn:not([open]){display:none}#rncs-inn[open]{display:block}
   #rncs-inn canvas{width:100%;height:100%;display:block;touch-action:none;cursor:grab}
   #rncs-inn .shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#061421a8,transparent 22%,transparent 65%,#071420da)}
   #rncs-inn .barInn{display:flex;align-items:center;gap:12px;position:absolute;top:4%;left:4%;right:4%}
   #rncs-inn strong{font:26px SimSun,serif;letter-spacing:.14em}#rncs-inn small{font-size:12px;color:#c2ece7}
   #rncs-inn button{cursor:pointer;color:white;border:1px solid #bee8ff48;border-radius:9px;background:#092335d9;height:40px;padding:0 18px;font-size:14px}
   #rncs-inn .footInn{position:absolute;bottom:5%;left:4%;max-width:87%}
   #rncs-inn .captionInn{font:23px/1.6 SimSun,serif;margin:6px 0 14px}
   #rncs-inn .mainInn{background:#f6d790;color:#132840;font-weight:600}
   #rncs-inn .hintInn{margin-top:12px;color:#fff;font-size:13px}
   #rncs-inn .ringInn{pointer-events:none;border:1px solid #fff;border-radius:50%;width:6px;height:6px;position:absolute;top:50%;left:50%}
   </style><canvas></canvas><div class="shade"></div><div class="ringInn"></div>
   <div class="barInn"><strong></strong><small style="flex:1"></small><button class="levelInn">换层</button><button class="closeInn">返回世界　Esc</button></div>
   <div class="footInn"><small></small><div class="captionInn"></div><button class="mainInn"></button><button class="talkInn" hidden>Q　交谈</button><div class="hintInn">WASD 行走　·　拖动环视　·　E 互动　·　L 换层</div></div>`
   document.body.append(display)
 }
 const el=k=>display.querySelector(k),canvas=el('canvas')
 display.showModal()
 if(document.pointerLockElement)document.exitPointerLock()
 renderer??=L.createRenderer(canvas)
 const land={interior:true,seed:world.engine.seed,orbital:false,appearance:{skyTint:[1.12,.99,.87],groundTint:[1,1,1],haze:0}}
 const sim=session(o),{q,v}=sim
 const keys=new Set(),start=0,record='inn-log-1/'+(world.manifest?.name||world.engine.id)+'/'+o.id
 let item=false,completed=0
 let borrowed=false
 const jobKey=record+':'+o.kind+':job'
 try{const previous=JSON.parse(localStorage.getItem(jobKey));item=previous?.item===true;completed=Number(previous?.completed)||0}catch{}
 let entered=false,frame=0,last=start,drag=null,visits=0,notice='',until=0,loads=0,unloads=0
 try{borrowed=localStorage.getItem(record+':book')==='1';visits=Number(localStorage.getItem(record))||0}catch{}
 el('strong').textContent=o.name
 const clock=()=>(performance.now()-start)/1000
 function say(text){notice=text;until=clock()+3.5}
 function load(inside,floor=0){
   if(entered)unloads++
   Object.assign(q,plan(o,floor))
   entered=inside
   const m=new L.Mesh()
   Object.assign(v,{floor,x:0,z:inside?q.z-1.18:q.z+6,yaw:0,pitch:inside?-.08:.15})
   if(inside){room(m,o,floor);loads++}
   else{
     shell(m,o)
     m.box(0,-.25,0,120,.23,120,[.37,.59,.46])
     m.box(0,-.025,q.z+6,5,.03,14,[.83,.89,.91])
     for(const s of [-1,1])for(let i=0;i<7;i++){
       const x=s*(3.4+i*.52),z=q.z+1+i*2
       m.cone(x,0,z,.13,.11,2,6,wood)
       m.cone(x,1,z,1.15,.06,3.15,8,i%2?teal:[1.22,.59,.57])
     }
   }
   renderer.upload(m)
   el('.levelInn').hidden=!inside||o.levels===1
   el('.barInn small').textContent=inside?' /  '+(floor+1)+' F　'+(q.use?q.use.rooms[Number(floor>0)]:(floor?'阅览室':'茶厅'))+'　·　共 '+o.levels+' 层':' /  街面　·　'+o.levels+' 层'
   until=0
   hud()
 }
 const near=(a,r)=>Math.hypot(a.x-v.x,a.z-v.z)<r
 function action(){
   if(!entered)return '入馆'
   if(o.levels>1&&near(q.lift,1.78))return '乘梯换层'
   if(q.use){
     if(near(q.counter,2.5))return item?q.use.job[1]:'询问值班员'
     if(!item&&near(q.bays[0],1.85))return q.use.job[0]
     if(near(sim.residents(clock())[1],1.32))return '与居民交谈'
     if(near({x:0,z:q.z},1.65))return v.floor?'回到一层':'出门'
     return '查看指引'
   }
   if(near(q.counter,2.5))return v.floor?(borrowed?'归还图志':'向馆员借阅'):'向掌柜问候'
   if(near(sim.residents(clock())[1],1.55))return '与青禾交谈'
   if(near({x:0,z:q.z},1.65))return v.floor?'回到一层':'出门'
   return '查看指引'
 }
 function level(){
   if(!entered||o.levels<2)return
   if(!near(q.lift,1.78))return say('走到柜台右边的金色升降台，再按 L')
   load(true,(v.floor+1)%o.levels)
   v.x=q.lift.x;v.z=q.lift.z;v.yaw=Math.PI
 }
 function talk(){
   if(!entered||!q.use)return
   const r=sim.residents(clock())[1]
   if(!near(r,2.25))return say('靠近'+r.name+'再交谈')
   const lines={
     school:['作业在左边，别拿成我的笔记啦。','交给讲台那边的老师就行。','交完啦？一起去楼上查资料吧。'],
     mall:['帮我看看左边还有什么好东西？','柜台在正前方，我先去看书了。','买好了？楼上还有本画册想给你看。'],
     home:['左边好像有封家书。','快送过去吧，乔等了一早上。','信收到了。今晚一起写回信吧。'],
     office:['项目文件放左边了。','林主管在柜台等这份文件。','归档了就好，我去准备会议。'],
     hospital:['我第一次来，访客卡在左边领吗？','记得在前台登记。','谢谢你带路，我去等家人了。']
   }
   say(r.name+'　'+lines[o.kind][item?1:completed?2:0])
   hud()
 }
 function interact(){
   const act=action()
   if(q.use){
     const [pickup,deliver,done]=q.use.job
     if(act===pickup||act===deliver){
       item=act===pickup
       if(!item)completed++
       try{localStorage.setItem(jobKey,JSON.stringify({item,completed}))}catch{}
       say(item?'已领取　·　前往入口对面的柜台':done)
       hud();return
     }
     if(act==='与居民交谈')return talk()
     if(act==='询问值班员'||act==='查看指引'){say(item?deliver:'面向柜台，去左侧标记处'+pickup);return}
   }
   switch(act){
     case '入馆':if(v.z>q.z+2.2||Math.abs(v.x)>1.6)return say('沿石路靠近正门，再按 E');load(true);break
     case '出门':if(atDoor){close();return}load(false);break
     case '回到一层':load(true);break
     case '乘梯换层':level();break
     case '向掌柜问候':case '向馆员借阅':case '归还图志':
       if(v.floor)borrowed=!borrowed
       visits++
       try{localStorage.setItem(record,String(visits));localStorage.setItem(record+':book',borrowed?'1':'0')}catch{}
       say(v.floor?(borrowed?'澄　·　《潮汐图志》归你了，记得回来还书。':'澄　·　图志已归架，欢迎下次来。'):visits===1?'岚　·　初次见面，来杯桂花茶吧。':'岚　·　你又来啦，还是桂花茶吗？')
       break
     case '与青禾交谈':say('青禾　·　我在等晚潮，顺便看看明天的航线。');break
     default:say('前方柜台可互动，返回入口可离开。')
   }
   hud()
 }
 function hud(){
   const t=clock(),a=action()
   el('.footInn small').textContent=entered?'青禾　/　'+sim.residents(t)[1].task+'　·　柜台互动 '+visits+' 次':'RNCS　/　建筑漫游'
   el('.captionInn').textContent=t<until?notice:entered?(a==='查看指引'?'走近柜台或旅人':a):'沿石路靠近正门'
   el('.talkInn').hidden=!(entered&&q.use&&near(sim.residents(t)[1],2.25))
   if(q.use&&entered){
     const r=sim.residents(t)[1]
     el('.footInn small').textContent=r.name+'　/　'+r.task+'　·　已完成 '+completed+' 次'
     if(t>=until&&a==='查看指引')el('.captionInn').textContent=item?'前往柜台 · '+q.use.job[1]:'左侧光标 · '+q.use.job[0]
   }
   el('.mainInn').textContent='E　'+a
 }
 function tick(now){
   if(!current)return
   const dt=Math.min(.1,(now-last)/1000);last=now
   const k=c=>Number(keys.has(c)),a=k('KeyW')-k('KeyS'),b=k('KeyD')-k('KeyA')
   v.yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*1.85
   const d=dt*4/Math.max(1,Math.hypot(a,b)),dx=d*(a*Math.sin(v.yaw)+b*Math.cos(v.yaw)),dz=d*(b*Math.sin(v.yaw)-a*Math.cos(v.yaw))
   if(entered)sim.move(dx,dz)
   else{v.z=L.clamp(v.z+dz,q.z+1,q.z+11);v.x=L.clamp(v.x+dx,-q.x,q.x)}
   const m=new L.Mesh(),t=clock()
   if(entered)sim.residents(t).forEach((r,i)=>resident(m,r.x,r.z,t,i?oak:teal))
   if(entered&&q.use){
     const goal=item?q.counter:q.bays[0],h=1.78+.09*Math.sin(t*3)
     m.cone(goal.x,h,goal.z,.01,.14,.26,5,amber,0,2)
     m.cone(goal.x,h+.26,goal.z,.14,0,.26,5,lamp,0,2)
   }
   renderer.draw({...v,y:1.73},land,world,t,m)
   hud();frame=requestAnimationFrame(tick)
 }
 function key(e){
   if(!active())return
   e.stopImmediatePropagation()
   if(e.type==='keyup'){keys.delete(e.code);return}
   if(e.code==='Escape'){e.preventDefault();close();return}
   if(!e.repeat&&e.code==='KeyQ')talk()
   if(!e.repeat&&e.code==='KeyE')interact()
   if(!e.repeat&&e.code==='KeyL')level()
   keys.add(e.code)
 }
 function blur(){keys.clear();drag=null}
 function close(){
   cancelAnimationFrame(frame)
   for(const name of ['keydown','keyup'])removeEventListener(name,key,true)
   removeEventListener('blur',blur)
   if(entered)unloads++
   renderer.upload(new L.Mesh())
   for(const b of display.querySelectorAll('button'))b.onclick=null
   canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null
   display.oncancel=null;display.close();current=null;onClose()
 }
 current={status:()=>({entered,loads,unloads,visits,borrowed,item,completed,kind:o.kind,action:action(),...v})}
 for(const name of ['keydown','keyup'])addEventListener(name,key,true)
 addEventListener('blur',blur)
 display.oncancel=e=>{e.preventDefault();close()}
 el('.talkInn').onclick=talk
 el('.mainInn').onclick=interact;el('.levelInn').onclick=level;el('.closeInn').onclick=close
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
 canvas.onpointermove=e=>{if(drag){v.yaw+=(e.clientX-drag.clientX)*.005;v.pitch=L.clamp(v.pitch-(e.clientY-drag.clientY)*.005,-1.28,1.26);drag=e}}
 canvas.onlostpointercapture=()=>drag=null
 load(atDoor);frame=requestAnimationFrame(tick)
}
root.RNCSInn={supports,nearest,plan,session,shell,room,active,open,status:()=>current?.status()}
})(globalThis)
