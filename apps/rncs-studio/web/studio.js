'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 down:'M6 9l6 6 6-6',arrow:'M5 3l15 10-7 1-4 7z',move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 rotate:'M4 10a8 8 0 1 1 1 7M4 4v6h6',resize:'M13 3h8v8M21 3L10 14M10 7H4v13h13v-6',focus:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6M9 9h6v6H9z',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-8 8-8t8 8',
 net:'M2 9h6v6H2zM16 3h6v6h-6zM16 15h6v6h-6zM8 12h4V6h4M12 12v6h4',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 play:'M6 3v18l15-9z',box:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 list:'M4 3v14h5M4 7h5M10 4h10v6H10zM10 14h10v6H10z',plus:'M5 12h14M12 5v14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',camera:'M3 6h5l2-3h4l2 3h5v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
 copy:'M8 8h12v13H8zM4 16V3h12',trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7',
 folder:'M2 5h8l3 3h9v12H2zM2 10h20',console:'M2 4h20v16H2zM6 9l3 3-3 3M12 15h5',
 undo:'M9 5l-6 6 6 6M3 11h11q6 0 6 7',redo:'M15 5l6 6-6 6M21 11H10q-6 0-6 7',
 save:'M3 3h14l4 4v14H3zM8 3v6h8V3M7 21v-8h10v8',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.5',
 back:'M10 4l-8 8 8 8M2 12h20',external:'M12 4h8v8M20 4L9 15M8 5H4v15h15v-4',eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hide:'M3 3l18 18M5 9l-3 3q5 8 13 7M9 5q8-1 13 7l-3 3',
 tree:'M12 2l8 10h-4l5 6H3l5-6H4zM12 18v4',house:'M2 10L12 3l10 7M5 8v12h14V8M10 20v-7h4v7',
 land:'M1 19L9 4l5 9 3-6 6 12zM6 10l3 2 3-2',add:'M5 12h14M12 5v14',right:'M9 6l6 6-6 6'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i))
const esc=x=>String(x).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
const C=structuredClone,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), round=v=>Math.round(v*100)/100
const assets=globalThis.RNCSAssets
const kinds=Object.fromEntries(Object.entries(assets.types).map(([key,[label]])=>[key,label]))
const groups=[...new Set(Object.values(assets.types).map(t=>t[1]))].map(group=>[group,Object.keys(kinds).filter(k=>assets.types[k][1]===group)])
const animated=o=>o.kind==='wheel'&&o.visible&&o.speed!==0
const type=k=>['pine','sakura'].includes(k)?'tree':k==='lamp'?'sun':k==='station'?'box':'house'
const L=RNCSLandscape,canvas=$('#world'),hud=$('#hud'),frame=$('iframe')
let spec,demo,tools,desktop,renderer,land,world,cam,roster,baseLen,mode='move',selected='',view='world',tab=0,pick='hall',points=[],lastSaved,drag,timer,activePane,dirty=false,busy=false,changed=false
let fly={x:25,z:45,y:3.6,d:24,yaw:.32,tilt:.29}
const stack=[],future=[],collapsed=new Set(['灯具']),layers={场景物件:true,聚落路网:false,编辑辅助:true}
const list=()=>spec.studio.objects, current=()=>list().find(x=>x.id===selected)
const log=t=>$('#log').textContent=new Date().toLocaleTimeString()+'   '+t+'\n'+$('#log').textContent
function toast(t){log(t);clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3200)}
function dialog(title,body,buttons={}){
 const d=$('dialog');$('dialog h2').textContent=title;$('article').textContent=body;$('.buttons').replaceChildren()
 for(const [label,fn] of Object.entries({...buttons,关闭:null})){
  const b=document.createElement('button');b.textContent=label
  if(fn)b.className='primary'
  b.onclick=()=>{d.close();if(fn)guard(fn)};$('.buttons').append(b)
 }
 if(!d.open)d.showModal()
}
async function guard(f){try{await f()}catch(e){console.error(e);log(e.message);dialog('操作未完成',e.message)}}
async function api(route,data={spec}){
 if(globalThis.RNCSOffline)return RNCSOffline(route,data)
 const r=await fetch('/api/'+route,route==='open'?{}:{method:'POST',headers:{'Content-Type':'application/json','X-RNCS':'studio'},body:JSON.stringify(data)})
 const value=await r.json();if(!r.ok)throw Error(value.error);return value
}
function status(){
 dirty=JSON.stringify(spec)!==lastSaved;document.body.classList.toggle('dirty',dirty)
 $('#status').textContent=dirty?'未保存':'已就绪'
 $('#title').innerHTML=icon('folder')+esc(spec.name)+(dirty?' *':'')+icon('down')
 $('[data-act="undo"]').disabled=!stack.length;$('[data-act="redo"]').disabled=!future.length
 $('#id').textContent=changed?'待编译':world.manifest.id.slice(0,15)
}
function record(){stack.push(C(spec));if(stack.length>70)stack.shift();future.length=0;changed=true}
function rebuild(){
 land.mesh.data.length=baseLen
 if(layers.场景物件)for(const o of list())if(!animated(o))L.authored(land.mesh,o,land.floor(o.x,o.z))
 renderer.upload(land.mesh)
 $('#stat').textContent=list().filter(o=>o.visible).length+' 个可见物件　·　'+roster.agents.length+' 位居民　·　'+Math.floor(land.mesh.data.length/36).toLocaleString()+' 静态三角面'
 draw();status()
}
function install(data){
 const m=data.manifest
 roster=data.roster;trace=data.trace
 const area=RNCSRegions.describe(m.seed,m.theme,0,0,m)
 world=RNCSRoot.createWorld(RNCSRoot.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine)
 Object.assign(world,{manifest:m,habitat:m.habitat,dynamics:data.dynamics})
 for(const p of spec.studio.cast)localStorage.setItem(key(m.id,p.id),JSON.stringify({...p,world:m.id}))
 land=L.build(world,area.seed,m.theme,area,m.scene,m.appearance)
 if(m.habitat){land.habitat=m.habitat;RNCSHabitat.build(m.habitat,land)}
 baseLen=land.mesh.data.length
 renderer??=L.createRenderer(canvas)
 changed=false;rebuild();panels()
}
const key=(w,id)=>'rncs.character.1/'+encodeURIComponent(w)+'/'+encodeURIComponent(id)
async function recompile(next){
 const data=await api('check',{spec:next})
 if(next!==spec){record();spec=next}
 install(data)
}
let pending=false,attempts=0
function draw(){
 if(RNCSInn.active()||!land||pending||view!=='world')return
 pending=true;requestAnimationFrame(()=>{
  pending=false
  const {x,y,z,d,yaw,tilt}=fly,h=d*Math.cos(tilt)
  cam={x:x-h*Math.sin(yaw),y:land.floor(x,z)+y+d*Math.sin(tilt),z:z+h*Math.cos(yaw),yaw,pitch:-tilt}
  const dyn=new L.Mesh()
  if(world.dynamics){
   dyn.instances.push(...RNCSMorphology.residents(land,world,5,cam).map(r=>RNCSCharacters.attach(r,world,land)))
   RNCSHabitat.activity(dyn,land,world.dynamics)
  }
  let moving=false
  if(layers.场景物件)for(const item of list())if(animated(item)){
    L.authored(dyn,item,land.floor(item.x,item.z),performance.now()/1000)
    moving=true
  }
  renderer.draw(cam,land,world,5,dyn)
  if(moving)draw()
  overlay()
  if(renderer.visibility.streaming?.pending||renderer.visibility.surfaces?.pending||renderer.materialAtlasesReady<3){
   if(attempts++<70)draw()
  }else attempts=0
 })
}
function project(x,y,z){
 const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),b=Math.cos(cam.pitch),a=Math.sin(cam.pitch)
 const f=dx*s-dz*c,dep=f*b+dy*a,px=canvas.clientHeight/1.12/Math.max(.01,dep)
 return [canvas.clientWidth/2+px*(dx*c+dz*s),canvas.clientHeight/2-px*(dy*b-f*a),dep]
}
function position(o){return [o.x,land.floor(o.x,o.z)+o.y,o.z]}
function ray(x,y){
 const u=(x-canvas.clientWidth/2)*1.12/canvas.clientHeight,v=(canvas.clientHeight/2-y)*1.12/canvas.clientHeight
 const a=Math.sin(cam.pitch),b=Math.cos(cam.pitch),s=Math.sin(cam.yaw),c=Math.cos(cam.yaw)
 const dx=(b-a*v)*s+u*c,dz=-(b-a*v)*c+u*s,dy=a+b*v
 for(let i=.25;i<210;i+=.15){
  const X=cam.x+dx*i,Z=cam.z+dz*i
  if(Math.abs(X)>86||Math.abs(Z)>86)continue
  if(cam.y+dy*i<=land.floor(X,Z))return {x:round(X),z:round(Z)}
 }
}
function overlay(){
 let html='';points=[];$('#needle').setAttribute('transform','rotate('+(-cam.yaw*180/Math.PI)+' 32 32)')
 if(layers.聚落路网&&land.habitat?.gates){
  const gates=land.habitat.gates.map(o=>project(o.x,land.floor(o.x,o.z)+.35,o.z))
  for(const {a,b,closed} of land.habitat.roads)if(!closed&&gates[a][2]>0&&gates[b][2]>0)html+='<path d="M'+gates[a].slice(0,2)+'L'+gates[b].slice(0,2)+'" stroke="#6dfff5" stroke-width="2" stroke-dasharray="6 4"/>'
 }
 if(layers.场景物件)for(const o of list())if(o.visible){
  const [x,y,z]=position(o),[u,v,d]=project(x,y+o.scale*2,z)
  if(d<.2)continue
  points.push({id:o.id,x:u,y:v,d,r:clamp(1.4*o.scale*canvas.clientHeight/d,14,95)})
  if(!layers.编辑辅助)continue
  if(o.id!==selected){html+='<circle data-dot="'+o.id+'" cx="'+u+'" cy="'+v+'" r="3.4" fill="#f5ffffbb" stroke="#112b3f99" stroke-width="1.1"/>';continue}
  const radius=({hall:4,tower:4,gate:3,bridge:5.6,lamp:1}[o.kind]||2.1)*o.scale
  const ring=Array.from({length:65},(_,i)=>project(x+radius*Math.cos(i*Math.PI/32),y+.25,z+radius*Math.sin(i*Math.PI/32)))
  if(ring.every(q=>q[2]>.1))html+='<polyline points="'+ring.map(q=>q.slice(0,2)).join(' ')+'" stroke="#ffd171" stroke-width="2" fill="#ffc2451c"/>'
  if(drag?.started)html+='<circle cx="'+u+'" cy="'+v+'" r="26" fill="#4ae7cd20" stroke="#97fff2" stroke-dasharray="4 3"/><text x="'+u+'" y="'+(v+47)+'" font-size="13" text-anchor="middle" paint-order="stroke" stroke="#0a2138" stroke-width="4" fill="#fff">'+(mode==='rotate'?o.yaw+'°':mode==='resize'?o.scale+'×':o.x+'  /  '+o.y+'  /  '+o.z)+'</text>'
  const center=project(x,y+2*o.scale,z)
  if(mode==='move')for(const [axis,col,pos] of [['x','#ff665e',[x+1,y+2*o.scale,z]],['y','#8ff49a',[x,y+2*o.scale+1,z]],['z','#64adff',[x,y+2*o.scale,z+1]]]){
   const q=project(...pos),angle=Math.atan2(q[1]-center[1],q[0]-center[0])*180/Math.PI
   html+='<g data-axis="'+axis+'" transform="translate('+u+' '+v+') rotate('+angle+')"><path stroke="#14243766" stroke-width="9" d="M0 0H67"/><path stroke="'+col+'" stroke-width="4" d="M0 0H58"/><path d="M56 -6L72 0 56 6Z" fill="'+col+'"/></g>'
  }
  html+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="white" stroke="#182538"/>'
 }
 hud.innerHTML=html
}

function tree(){
 let html='<div class="row '+(!current()?'on':'')+'"><button data-act="project">'+icon('world')+'<span>'+esc(spec.name)+'</span></button></div><div class="indent">'
 const q=$('#filter').value.toLowerCase().trim()
 if(!q)html+='<div class="row"><button data-act="project">'+icon('land')+'地形与环境</button></div><div class="row"><button data-act="graph">'+icon('net')+'道路与生产</button></div>'
 for(const [name,types] of groups){
  const group=list().filter(o=>types.includes(o.kind)&&(o.name+kinds[o.kind]).toLowerCase().includes(q))
  if(!group.length)continue
  const fold=!q&&collapsed.has(name)
  html+='<div class="row"><button data-fold="'+name+'">'+icon(fold?'right':'down')+name+'<small>'+group.length+'</small></button></div>'
  if(!fold)html+='<div class="indent">'+group.map(o=>'<div class="row '+(o.id===selected?'on':'')+(!o.visible?' off':'')+'"><button data-item="'+o.id+'">'+icon(type(o.kind))+'<span>'+esc(o.name)+'</span></button><button data-eye="'+o.id+'" title="切换生成">'+icon(o.visible?'eye':'hide')+'</button></div>').join('')+'</div>'
 }
 if(!q)html+='<div class="row"><button data-act="people">'+icon('person')+'居民与灵兽<small>'+roster.agents.length+'</small></button></div>'
 $('#tree').innerHTML=html+'</div>'
 $('#layerList').innerHTML=Object.entries(layers).map(([k,v],i)=>'<label><input type="checkbox" data-layer="'+k+'" '+(v?'checked':'')+'>'+icon(['box','net','focus'][i])+k+'</label>').join('')
}
const input=(k,v,min,max,step=1)=>'<input data-field="'+k+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'">'
const slider=(k,v,title,min=0,max=1,step=.01)=>'<div class="flex"><label>'+title+'</label>'+input(k,v,min,max,step).replace('number','range')+input(k,v,min,max,step)+'</div>'
const button=(k,i,label)=>'<button data-act="'+k+'" class="wide">'+icon(i)+label+'</button>'
function properties(){
 const o=current(),data=o||spec,landscape=spec.goals.landscape
 let html='<div class="identity">'+icon(o?type(o.kind):'world')+'<div><input data-field="name" aria-label="名称" maxlength="32" value="'+esc(data.name)+'"><small>'+(o?kinds[o.kind]+'　/　'+o.id:'世界规格　/　'+spec.seed)+'</small></div></div>'
 if(o){
  if(RNCSInn.supports(o.kind))html+=button('visit','house','进入'+kinds[o.kind]+'　·　第一人称')
  html+='<div class="group"><strong>'+icon('move')+'变换</strong><div class="flex"><label>位置</label><div class="axis">'+['x','y','z'].map((k,i)=>'<span class="xyz"><b style="color:'+['#f58d84','#8cdeab','#81b6ff'][i]+'">'+k.toUpperCase()+'</b>'+input(k,o[k],i===1?-5:-86,i===1?25:86,.1)+'</span>').join('')+'</div></div>'
  html+=slider('yaw',o.yaw,'旋转 °',-180,180,1)+slider('scale',o.scale,'缩放',.25,3,.01)+'</div>'
  html+='<div class="group"><strong>'+icon('layers')+'生成规则</strong><div class="switch">'+['根','元','阶'].map((v,i)=>'<button class="'+(tab===i?'on':'')+'" data-tab="'+i+'">'+v+'</button>').join('')+'</div>'
  if(tab===0){
   html+='<div class="flex"><label>类型</label><select data-field="kind">'+Object.entries(kinds).map(([k,n])=>'<option value="'+k+'" '+(o.kind===k?'selected':'')+'>'+n+'</option>').join('')+'</select></div>'
   for(const [key,f] of Object.entries(assets.fields(o.kind)))html+=slider(key,o[key]??f.value,f.label,f.min,f.max,f.step)
   if(['tower','hall'].includes(o.kind)||RNCSInn.supports(o.kind))html+=slider('levels',o.levels,'层数',1,5,1)
  }
  if(tab!==2)html+='<div class="flex"><label>色调</label><select data-field="style">'+['原生','青岚','秋暮'].map((k,i)=>'<option value="'+i+'" '+(o.style===i?'selected':'')+'>'+k+'</option>').join('')+'</select></div><div class="flex">'+['#b76c45','#50858b','#cb8e49'].map((v,i)=>'<button class="toggle '+(o.style===i?'on':'')+'" style="flex:1;flex-direction:column;font-size:11px" data-style="'+i+'"><span style="display:block;width:100%;height:34px;border-radius:4px;background:repeating-linear-gradient('+(i*45+15)+'deg,#13212833 0 2px,transparent 2px 5px),linear-gradient(130deg,'+v+',#26374a)"></span>'+['原生','青岚','秋暮'][i]+'</button>').join('')+'</div>'
  if(tab===1)html+='<small>当前网格　'+meshOf(o).data.length/36+' 三角面<br>本地尺寸按米计，色调作用于顶点色。</small>'
  if(tab===2)html+='<small>第 1 阶　地表采样 '+land.floor(o.x,o.z).toFixed(2)+' m<br>第 2 阶　偏移与绕 Y 轴旋转<br>第 3 阶　生成 '+meshOf(o).data.length/36+' 个三角面<br>第 4 阶　参与中心分区渲染</small>'+button('verify','net','验证世界体')
  html+=button('rebuild','rotate','重建场景')+'</div>'
 }else{
  html+='<div class="group"><strong>'+icon('land')+'环境生成</strong><div class="flex"><label>种子</label>'+input('seed',spec.seed,0,4294967295)+'</div>'
  for(const [k,name] of Object.entries({relief:'起伏',vegetation:'植被',settlement:'聚落'}))html+=slider(k,landscape[k],name)
  html+=slider('haze',spec.appearance.haze,'雾量')+'</div><div class="group"><strong>'+icon('net')+'协作目标</strong>'
  for(const [k,name] of Object.entries({synchrony:'同步',propagation:'传播',persistence:'持续'}))html+=slider(k,spec.goals.cooperation[k],name)
  html+=button('verify','box','验证世界体')+'</div>'
 }
 $('#properties').innerHTML=html
 for(const a of ['clone','delete'])$('[data-act="'+a+'"]').disabled=!o
}
function panels(){
 tree();properties();status()
 all('[data-kind]').forEach(b=>b.classList.toggle('on',b.dataset.kind===pick))
 if(view==='graph')graph()
}
function choose(id){
 selected=id;tab=0
 if(current())pick=current().kind
 panels();if(cam)overlay()
}
function meshOf(o){
 const m=new L.Mesh();L.authored(m,{...o,x:0,y:0,z:0,scale:1,visible:true});return m
}
const make=(kind,index)=>({id:'p'+crypto.randomUUID().slice(0,8),kind,...assets.normalize(kind,{}),name:kinds[kind]+' '+String(index).padStart(2,'0'),x:0,y:0,z:0,scale:1,levels:kind==='hall'?2:kind==='tower'?4:1,yaw:0,style:0,visible:true})
function thumbnail(c,kind){
 const ctx=c.getContext('2d'),verts=meshOf(make(kind,0)).data,faces=[]
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity
 for(let i=0;i<verts.length;i+=36){
  const p=[];let depth=0
  for(let j=i;j<i+36;j+=12){
   const x=verts[j]*.84-verts[j+2]*.54,z=verts[j]*.54+verts[j+2]*.84,y=z*.34-verts[j+1]*.94
   depth+=z*.94+verts[j+1]*.34
   minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);p.push([x,y])
  }
  const light=verts[i+9]===11?.62+.46*(.5+.5*Math.cos(Math.floor(i/72)*2.4)):.81+.55*Math.max(0,-.46*verts[i+3]+.77*verts[i+4]+.4*verts[i+5])
  const rgb=verts[i+9]===11?kind==='pine'?[.26,.57,.42]:[1,.61,.66]:verts.slice(i+6,i+9)
  faces.push({p,depth,color:'rgb('+rgb.map(v=>Math.min(255,v*light*276)).join(',')+')'})
 }
 const s=Math.min(242/(maxX-minX),171/(maxY-minY))
 ctx.translate(150,99);ctx.fillStyle='#08142455';ctx.beginPath();ctx.ellipse(0,(maxY-minY)*s*.44,Math.min(105,(maxX-minX)*s*.46),10,0,0,7);ctx.fill()
 ctx.scale(s,s);ctx.translate(-(minX+maxX)/2,-(minY+maxY)/2)
 for(const {p,color} of faces.sort((a,b)=>a.depth-b.depth)){
  ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=.62/s;ctx.beginPath()
  for(const v of p)ctx.lineTo(...v)
  ctx.closePath();ctx.fill();ctx.stroke()
 }
}
function library(){
 $('#shelf').innerHTML=Object.entries(kinds).map(([k,n])=>'<button data-kind="'+k+'" draggable="true" title="双击放入场景"><canvas width="300" height="200"></canvas>'+n+'</button>').join('')
 all('[data-kind]').forEach(b=>{
  const kind=b.dataset.kind
  thumbnail(b.firstChild,kind)
  b.onclick=()=>{pick=kind;panels()}
  b.ondblclick=()=>place(kind)
  b.ondragstart=e=>e.dataTransfer.setData('text/plain',kind)
 })
}
function place(kind,point,source){
 if(list().length>=assets.limit)return toast('每个场景最多 '+assets.limit+' 个物件')
 const o=source?{...source,id:make(kind,0).id,name:(source.name.slice(0,27)+' 副本')}:make(kind,list().length+1)
 const spot=point||{x:clamp(round(fly.x+4),-86,86),z:clamp(round(fly.z+2),-86,86)}
 record();Object.assign(o,spot);list().push(o);layers.场景物件=true;collapsed.clear();$('#filter').value=''
 setView('world');choose(o.id);rebuild()
}
let trace=[],cursor=24
function graph(){
 const h=world.manifest.habitat
 $('#diagram').innerHTML='<div class="flex"><h2>聚落运行图</h2><span class="grow"></span><small>库存节点　'+h.places.length+'　 /　道路　'+h.roads.length+'　 /　点击节点定位</small></div><div id="scrub" class="flex"><button id="rewind" title="回到初始时刻">'+icon('undo')+'</button><input aria-label="模拟时间" type="range" min="0" max="'+(trace.length-1)+'" value="'+cursor+'"><output></output></div><svg viewBox="0 0 650 488"></svg>'
 $('#scrub input').oninput=e=>{cursor=+e.target.value;updateGraph()}
 $('#rewind').onclick=()=>{cursor=0;$('#scrub input').value=0;updateGraph()}
 updateGraph()
}
function updateGraph(){
 const h=world.manifest.habitat,program=world.manifest.dynamics.program
 const {stock,tick,routes}=trace[cursor], nodes=h.places.map((o,i)=>({x:130+(i%2)*390,y:60+Math.floor(i/2)*122,title:program.stocks[i].id}))
 $('#scrub output').textContent='T + '+tick+'　 /　192'
 $('#diagram>svg').innerHTML=h.roads.map(r=>{
  const a=nodes[r.a],b=nodes[r.b],active=routes.some(([,s,t])=>s===a.title&&t===b.title||s===b.title&&t===a.title)
  return '<path stroke="'+(r.closed?'#845153':active?'#75eed2':'#495f76')+'" stroke-width="'+(active?3:2)+'" d="M'+a.x+' '+a.y+' L'+b.x+' '+b.y+'"/>'
 }).join('')+nodes.map(({x,y,title},i)=>{
  const qty=stock[i],cap=program.stocks[i].capacity,clr=qty?'#76e3ce':'#abc1d6'
  return '<g transform="translate('+x+','+y+')" data-node="'+i+'" style="cursor:pointer"><rect x="-100" y="-39" width="200" height="78" rx="9" fill="#1b2a3b" stroke="'+(qty?'#499784':'#3c516a')+'"/><text fill="'+clr+'" x="-81" y="-10" font-size="16">'+esc(title)+'</text><text fill="#b2cadb" text-anchor="end" x="81" y="-10" font-size="13">'+qty+' / '+cap+'</text><rect x="-81" y="11" width="162" height="6" rx="3" fill="#0e1825"/><rect x="-81" y="11" width="'+(qty*162/cap)+'" height="6" rx="3" fill="#50d9c2"/></g>'
 }).join('')
 $('#properties').innerHTML='<div class="identity">'+icon('net')+'<div><strong>居民行程</strong><br><small>离线推演　/　时刻 '+tick+'</small></div></div><div class="group">'+routes.map(([who,home,to])=>'<div class="flex">'+icon('person')+esc(who)+'<span class="grow"></span><small>'+esc(home)+(to?' → '+esc(to):'　停留')+'</small></div>').join('')+'</div><div class="group"><strong>物资分布</strong><small>站内库存　'+stock.reduce((a,b)=>a+b,0)+'<br>有库存站点　'+stock.filter(Boolean).length+' / '+stock.length+'</small><small>拖动时间轴观察道路与库存。绿色连线标记有居民在途的直连站点。推演不会修改游戏存档。</small>'+button('verify','box','验证世界体')+'</div>'
}
function setView(next){
 if(next==='world')$('#view').textContent=fly.tilt>1.22?'俯视':'透视'
 view=next;$('#diagram').hidden=view!=='graph'
 for(const v of ['world','graph'])$('[data-act="'+v+'"]').classList.toggle('on',v===view)
 if(view==='graph'){graph()}else{properties();draw()}
}

const menu=$('#popup')
function popup(el,items){
 menu.innerHTML=items.map(([k,n,i])=>k?'<button data-act="'+k+'">'+icon(i)+esc(n)+'</button>':'<small>'+esc(n)+'</small>').join('')
 menu.hidden=false
 const r=el.getBoundingClientRect()
 menu.style.left=clamp(r.left,6,innerWidth-menu.offsetWidth-8)+'px';menu.style.top=Math.min(r.bottom+6,innerHeight-menu.offsetHeight-8)+'px'
}
function download(name,v){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
const classic={
 scene:['场景、行为与时间轴','index','layers'],reality:['运行图与多人会话','reality-graph','net'],forge:['资产创生','asset-forge','box'],genome:['角色基因','character-genome','person'],anime:['动画制作','anime-forge','play']
}
function showPane(id,title,src,html){
 $('#paneTitle').textContent=title;$('#pane').hidden=false;activePane=id
 $('[data-act="external"]').hidden=!!html
 if(html)frame.srcdoc=html
 else{frame.removeAttribute('srcdoc');frame.src=src}
}
async function back(){
 const id=activePane
 if(id==='people'){
  const a=frame.contentWindow.RNCSAtelier?.state(),saved=a&&localStorage.getItem(key(a.world,a.id))
  if(a&&(!saved||JSON.stringify(JSON.parse(saved).look)!==JSON.stringify(a.look))&&!confirm('离开只应用已点击「保存角色」的造型。继续？'))return
  const next=C(spec)
  const cast=roster.agents.map(p=>localStorage.getItem(key(roster.world,p.id))).filter(Boolean).map(s=>{const {id,name,look}=JSON.parse(s);return {id,name,look}})
  if(JSON.stringify(cast)!==JSON.stringify(spec.studio.cast)){
   next.studio.cast=cast;await recompile(next);toast('居民造型已应用到当前工程')
  }
 }
 frame.removeAttribute('srcdoc');frame.src='about:blank'
 try{
  if(id==='play'){
   $('#paneTitle').textContent='正在保存并关闭本机房间…'
   await api('stop',{})
  }
 }finally{activePane=null;$('#pane').hidden=true;draw()}
}
const jump=(x,z,d=19,y=2)=>{Object.assign(fly,{x,z,d,y,tilt:.31});setView('world')}
async function action(act,el){
 if(act==='tour'){const inn=list().find(o=>o.kind===($('#destination')?.value||'inn')&&o.visible);if(!inn)return toast('请先添加对应的可见建筑');choose(inn.id);await action('focus');return action('visit')}
 if(act==='visit'&&RNCSInn.supports(current()?.kind)){RNCSInn.open(current(),world,draw);return}
 const o=current()
 if(globalThis.RNCSOffline&&act==='sample'){
   if(dirty&&!confirm('切换示例将放弃未保存的更改，继续吗？'))return
   const next=globalThis.RNCSOffline.sample(list().length)
   await recompile(next);choose(list().find(animated)?.id);await action('focus');return
 }
 if(['select','move','rotate','resize'].includes(act)){
  mode=act;all('.tools button').forEach(b=>b.classList.toggle('on',b.dataset.act===act));overlay();return
 }
 if(Object.hasOwn(classic,act)){
  if(act==='scene')await api('project')
  const [name,path]=classic[act]
  return showPane(act,name+(act==='scene'?' · 空间投影副本，修改请在此工作台导出':' · 独立工作台'),tools+'/'+path+'.html')
 }
 switch(act){
  case 'file':return popup(el,[['new','重置为示例','plus'],['open','打开工程…','folder'],['save','保存到本机','save'],['export','导出工程文件','external'],...(globalThis.RNCSOffline?[]:[['unified','导出统一项目','layers']]),...(desktop?[['folder','打开输出目录','folder'],['quit','退出工作台','back']]:[])])
  case 'more':return popup(el,[['','创作'],['project','环境与协作参数','land'],['people','角色工坊','person'],['graph','聚落运行图','net'],['','Reality Studio 1.6'],...Object.entries(classic).map(([k,[t,,i]])=>[k,t,i]),['','工程'],['verify','World Body 验证','box'],['build','构建可运行世界','external']])
  case 'new':if(!dirty||confirm('替换当前修改？')){await recompile(C(demo));choose(list()[0]?.id);await action('reset')}break
  case 'open':$('#open').click();break
  case 'project':setView('world');choose('');break
  case 'world':setView('world');break
  case 'focus':if(o){const size=assets.bounds(o);jump(o.x,o.z,Math.min(100,Math.max(15,...(size||[]).map(n=>n*1.9))*o.scale),o.y+(size?size[1]/2:2.6)*o.scale)}break
  case 'camera':return popup(el,[['reset','默认透视','camera'],['above','聚落俯视','land'],['focus','聚焦选中物件','focus']])
  case 'reset':fly={x:25,z:45,y:3.6,d:24,yaw:.32,tilt:.29};$('#view').textContent='透视';setView('world');break
  case 'above':fly={x:38,z:42,y:0,d:62,yaw:0,tilt:1.43};$('#view').textContent='俯视';setView('world');break
  case 'light':canvas.style.filter=canvas.style.filter?'':'none';$('#lighting').textContent=canvas.style.filter?'原色':'日照';break
  case 'add':place(pick);break
  case 'clone':if(o)place(o.kind,{x:clamp(o.x+3,-86,86),z:clamp(o.z+3,-86,86)},o);break
  case 'delete':if(o){record();list().splice(list().indexOf(o),1);choose('');rebuild()}break
  case 'redo':case 'undo':{
   const [a,b]=act==='undo'?[stack,future]:[future,stack];if(!a.length)break
   const next=a.at(-1),data=await api('check',{spec:next})
   b.push(spec);spec=a.pop();install(data);break
  }
  case 'assets':case 'console':{
   const show=act==='assets'
   $('#shelf').hidden=!show;$('#libnote').hidden=!show;$('#log').hidden=show
   all('.bar button').forEach(b=>b.classList.toggle('on',b.dataset.act===act));break
  }
  case 'graph':if(changed)await recompile(spec);setView('graph');break
  case 'rebuild':await recompile(spec);toast('场景已重建　'+world.manifest.id.slice(0,14));break
  case 'save':{
   const snapshot=JSON.stringify(spec),r=await api('save');lastSaved=snapshot;status();toast(globalThis.RNCSOffline?'已保存至此浏览器':'已保存到 Current.rncs.json');log(r.file);break
  }
  case 'folder':await api('folder');break
  case 'quit':if(!dirty||confirm('未保存的修改将丢失。退出？')){await api('quit');dirty=false;document.body.textContent='RNCS Studio 已退出，可以关闭此窗口。'}break
  case 'export':download(spec.name+'.rncs.json',spec);break
  case 'help':dialog('编辑快捷键','Q 选择　 W 平移　 E 旋转　 R 缩放\nF 聚焦　 Delete 删除　 Ctrl+D 复制\nCtrl+Z 撤销　 Ctrl+Y 重做　 Ctrl+S 保存\n\n双击大纲中的物件聚焦，拖动三轴或物件中心调整变换。拖动空白处环绕视角，右键平移。\n\n「文件 → 导出工程」保存独立副本。视图图层仅影响编辑器，物件右侧的眼睛决定构建时是否出现。');break
  case 'people':{
   if(changed)await recompile(spec)
   const {html}=await api('atelier')
   showPane('people','角色工坊　/　保存角色后返回',null,html);break
  }
  case 'external':window.open(frame.src,'_blank','noopener');break
  case 'back':await back();break
  case 'play':{
   const r=await api('run');showPane('play','运行预览　/　'+spec.name,r.url);break
  }
  case 'verify':case 'unified':{
   const r=await api('project')
   if(act==='unified')download(spec.name+'.unified-project.json',r.project)
   else dialog('World Body 已验证','已为 '+r.count+' 个物件生成简化空间体。投影使用独立平面与轴对齐包围盒，保留基础项目的行为与界面。\n\nWorld Body Root\n'+r.worldBody,{'导出统一项目':()=>download(spec.name+'.unified-project.json',r.project)})
   break
  }
  case 'build':{
   const r=await api('build');log('已构建 '+r.file)
   dialog('世界构建完成','已验证 '+r.proof.verifiedPages+' 个流送页，附带统一工程副本。\n\n'+r.file+'\n\n'+(r.runtime?'双击 Host.cmd 在本机运行。':'需安装 Node.js 24。'),desktop?{'打开输出目录':()=>api('folder')}:{})
   break
  }
 }
}
async function run(f){
 if(busy)return
 busy=true
 for(const el of all('header,nav,main,#pane'))el.inert=true
 const pause=setTimeout(()=>{$('#wait').hidden=false},260)
 try{await guard(f)}finally{busy=false;for(const el of all('header,nav,main,#pane'))el.inert=false;clearTimeout(pause);$('#wait').hidden=true}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-node]')
 menu.hidden=true
 if(!b||busy)return
 const d=b.dataset
 if(d.act)return run(()=>action(d.act,b))
 if(d.item){setView('world');choose(d.item)}
 if(d.fold){if(collapsed.has(d.fold))collapsed.delete(d.fold);else collapsed.add(d.fold);tree()}
 if(d.node!=null){const p=world.manifest.habitat.places[+d.node];jump(p.x,p.z)}
 if(d.eye){const o=list().find(o=>o.id===d.eye);record();o.visible=!o.visible;rebuild();tree()}
 if(d.tab){tab=+d.tab;properties()}
 if(d.style&&current()){record();current().style=+d.style;properties();rebuild()}
})
$('#tree').ondblclick=e=>{if(e.target.closest('[data-item]'))action('focus')}
$('#filter').oninput=tree
$('#properties').oninput=e=>{
 const t=e.target;if(t.type==='range')t.nextElementSibling.value=t.value
}
$('#properties').onchange=e=>run(async()=>{
 const t=e.target,k=t.dataset.field,o=current()
 if(!k)return
 let v=k==='name'?t.value.trim():k==='kind'?t.value:Number(t.value)
 if(t.value===''||!Number.isFinite(v)&&typeof v!=='string'||v==='')return properties()
 if(t.min!==undefined&&t.min!=='')v=clamp(round(v),+t.min,+t.max)
 if(['seed','levels'].includes(k))v=Math.round(v)
 if(o){record();if(k==='kind'){for(const key of Object.keys(assets.fields(o.kind)))delete o[key];Object.assign(o,assets.normalize(v,{}));o.levels=v==='tower'?4:v==='hall'?2:1}o[k]=v;panels();rebuild()}
 else{
  const next=C(spec)
  if(k==='name'||k==='seed')next[k]=v
  else if(k==='haze')next.appearance.haze=v
  else if(k in next.goals.landscape)next.goals.landscape[k]=v
  else next.goals.cooperation[k]=v
  try{await recompile(next)}finally{properties()}
 }
})
$('#layerList').onchange=e=>{layers[e.target.dataset.layer]=e.target.checked;rebuild()}
$('#open').onchange=e=>run(async()=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 if(f.size>500000)throw Error('文件超过 500 KB')
 const parsed=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
 const data=await api('check',{spec:parsed})
 record();spec={...parsed,studio:data.manifest.studio};install(data);choose(list()[0]?.id);await action('reset')
})
function local(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
const pane=$('#scene')
pane.oncontextmenu=e=>e.preventDefault()
pane.ondragover=e=>e.preventDefault()
pane.ondrop=e=>{e.preventDefault();const k=e.dataTransfer.getData('text/plain'),p=ray(...local(e));if(Object.hasOwn(kinds,k)&&p)place(k,p);else toast('请拖至场景内的地面')}
pane.onpointerdown=e=>{
 if(e.target.closest('button')||busy||view!=='world'||!cam)return
 const [x,y]=local(e),axis=e.target.closest('[data-axis]')?.dataset.axis
 const hit=points.filter(p=>Math.hypot(p.x-x,p.y-y)<p.r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
 const id=axis?selected:e.target.dataset.dot||hit?.id
 const kind=e.button!==0||e.shiftKey?'pan':id?mode:'orbit'
 if(id&&kind!=='pan')choose(id)
 drag={x,y,kind,axis,fly:{...fly},initial:{...current()},spot:ray(x,y),started:false}
 pane.setPointerCapture(e.pointerId)
}
pane.onpointermove=e=>{
 if(!drag)return
 const [x,y]=local(e),{fly:f,kind,axis,initial:o,spot}=drag,dx=x-drag.x,dy=y-drag.y
 if(Math.abs(dx)+Math.abs(dy)<3||kind==='select')return
 if(kind==='orbit'){fly.yaw=f.yaw-dx*.007;fly.tilt=clamp(f.tilt+dy*.005,.03,1.51);$('#view').textContent='透视'}
 else if(kind==='pan'){
  const v=f.d*1.12/canvas.clientHeight
  fly.x=clamp(f.x-v*(dx*Math.cos(f.yaw)-dy*Math.sin(f.yaw)),-85,85)
  fly.z=clamp(f.z-v*(dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw)),-85,85)
 }else{
  const t=current();if(!t)return
  if(!drag.started){record();drag.started=true}
  if(kind==='rotate')t.yaw=clamp(round(o.yaw+dx),-180,180)
  if(kind==='resize')t.scale=clamp(round(o.scale+dx*.01),.25,3)
  if(kind==='move'&&axis){
   const p=position(o);p[1]+=2*o.scale
   const a=project(...p);p['xyz'.indexOf(axis)]++
   const b=project(...p),u=b[0]-a[0],v=b[1]-a[1]
   t[axis]=clamp(round(o[axis]+(dx*u+dy*v)/Math.max(1,u*u+v*v)),axis==='y'?-5:-86,axis==='y'?25:86)
  }else if(kind==='move'&&spot){
   const q=ray(x,y)
   if(q){t.x=clamp(round(o.x+q.x-spot.x),-86,86);t.z=clamp(round(o.z+q.z-spot.z),-86,86)}
  }
  overlay();properties();return
 }
 draw()
}
pane.onlostpointercapture=()=>{if(drag?.started)rebuild();drag=null}
pane.onwheel=e=>{if(view!=='world')return;e.preventDefault();fly.d=clamp(fly.d*Math.exp(e.deltaY*.0012),4,105);draw()}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu.hidden=true
 if(activePane||$('dialog').open||e.target.matches('input,select')||!spec||busy)return
 const key=e.key.toLowerCase()
 const a=e.ctrlKey?{z:'undo',y:'redo',s:'save',d:'clone'}[key]:{q:'select',w:'move',e:'rotate',r:'resize',f:'focus',delete:'delete'}[key]
 if(a){e.preventDefault();run(()=>action(a))}
})
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
window.onresize=draw
run(async()=>{
 const state=await api('open')
 ;({spec,demo,tools,desktop}=state)
 lastSaved=JSON.stringify(spec);selected=globalThis.RNCSOffline?(list().find(animated)||list()[0])?.id:list()[0]?.id
 library();install(state)
 if(state.warning)toast(state.warning)
 log('已载入 '+spec.name+'　·　'+world.manifest.id)
})
