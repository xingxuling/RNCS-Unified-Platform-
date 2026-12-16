import {beastClips} from '../beast'
import {performer} from './performer'
import {stage} from './stage'
import {paintFace,motionClips,controls,defaultLook,presets,randomLook} from '../avatar'
import {$,ico,safe,two} from '../ui'
import thumbs from './thumbs.json'
import style from './theme.txt'

const modes=['角色定制','动作排练','精度检视'], L=['特写','街景','远景'], groups=[...new Set(controls.map(c=>c.group))]
const byKey=Object.fromEntries(controls.map(c=>[c.key,c]))
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const B=(code,name,active=false,cls='',title='')=>'<button data-at="'+code+'" class="'+cls+(active?' chosen':'')+'"'+(title?' title="'+title+'" aria-label="'+title+'"':'')+'>'+name+'</button>'
const seg=(items,code,value,cls='')=>'<div class="as-seg '+cls+'">'+items.map((q,i)=>B(code+':'+i,q,i===value)).join('')+'</div>'
const sub=(title,note='')=>'<div class="as-sub"><b>'+title+'</b><span>'+note+'</span></div>'
const nfmt=n=>n.toLocaleString('en-US')
import {checked} from '../profile'
import {express,inverse,dimensions,families,cultures,jobs} from '../algebra'
export function openWorkshop({host,db,renderer,toast,apply,close,save,cast,initial=0}){
 const view=stage(renderer)
 let look={...db.look},mode=initial,page=look.form?2:4,tab=look.form?1:3,undo=[],redo=[],slots=db.profiles??=[],active=true
 db.profiles=slots
 const s={linked:true,release:null,inertia:true,settling:false,layer:0,anatomy:0,pms:0,reference:db.look.frameType===2?1:12,gaze:0,gx:0,gy:0,compare:0,light:0,expression:0,focus:0,clip:'idle',playing:true,speed:1,time:0,yaw:.105,pitch:.025,panY:0,zoom:1,spin:false,lod:0,second:1,guide:false,wire:false,rig:false}
 let exporting=false,stats=[],dirty=true,drag=null,mark=null,remember=-1,cached='',slotPage=false
 const clips=()=>look.form?beastClips:motionClips
 const clip=()=>clips().find(c=>c.id===s.clip),frames=()=>Math.round(clip().duration*30)
 const capture=()=>({name:$('name').value.trim().slice(0,12)||'旅人',look:{...look}})
 const record=(last)=>{undo.push(last||{...look});if(undo.length>65)undo.shift();redo=[]}
 const commit=(newLook)=>{record();look={...newLook};dirty=true;refresh(true)}
 function focus(i){s.focus=i;s.zoom=1;s.panY=0;s.pitch=i===2?.055:.025}
 function setMode(i){
   mode=i;slotPage=false;s.wire=false;s.rig=false;s.guide=false;s.compare=i===2?2:0;s.lod=0;s.second=1
   if(i===0){s.clip='idle';s.release=null;s.time=0;focus(look.form?2:0);if(look.form){tab=1;page=2;s.yaw=-.88}}
   if(i===1){if(s.clip==='idle')s.clip='walk';s.release=null;s.time=0;focus(2);s.playing=true}
   if(i===2){s.playing=false;focus(s.focus===2?2:0);s.yaw=0}
   refresh()
 }
 const countLabel=()=>look.form?'<span>'+((look.form+1)*2)+' 足 · '+(16+6*look.form)+' 骨骼</span>':'<span>'+controls.length+' 项参数</span>'
 host.innerHTML='<style>'+style+'</style><div class="atelier2" id="ws"><header><div class="as-brand">'+B('exit',ico('back'),false,'as-icon','更换角色')+'<div><b>角色工坊</b><small>RNCS &nbsp;/&nbsp; ATELIER</small></div></div><nav id="asModes"></nav><div class="as-identity"><input id="name" autocomplete="off" aria-label="角色名" maxlength="12" value="'+safe(db.name)+'"><button data-do="apply" class="as-enter">保存角色 '+ico('star')+'</button></div></header><div class="as-space" id="asView"><div id="asFocus"></div><div id="asAngle"></div><div id="asMeter"></div><div id="asDirection"></div><div id="asKey"></div><div class="as-tips">拖动旋转  ·  滚轮缩放</div></div><div class="as-play" id="asPlayer"></div><aside class="as-panel"><div id="asTitle"></div><div id="asTabs" class="as-tabs tabs"></div><div id="asBody"></div><div id="asTools"></div></aside><input id="asFile" type="file" hidden accept=".json,.glb,application/json,model/gltf-binary"></div>'
 const root=$('ws'),canvas=$('asView'),body=$('asBody')
 const shapes=[{eyeOpen:18,canthus:76,tilt:32},{eyeOpen:52,canthus:62,tilt:62},{eyeOpen:76,canthus:19,tilt:44},{eyeOpen:43,canthus:88,tilt:77}]
 const numbers={eyes:'眼睛大小',gap:'眼距',tilt:'眼角倾斜',irisSize:'虹膜大小'}
 const scaleValue=(key,n)=>((n+(key==='tilt'?-50:50))/100).toFixed(2)
 function eyePage(){
  const tint=(key,label)=>'<label class="iris"><i style="--h:'+look[key]+'"></i><span>'+label+'<select aria-label="'+label+'" data-iris="'+key+'">'+byKey[key].options.map(hex=>'<option '+(hex===look[key]?'selected':'')+' value="'+hex+'">'+hex.toUpperCase()+'</option>').join('')+'</select></span></label>'
  return '<div class="gazeBar"><span>视线</span>'+['直视','向画面左','向画面右','跟随指针'].map((title,i)=>B('gaze:'+i,title,i===s.gaze)).join('')+'</div><details open class="fold"><summary>眼睛</summary><div class="eyes4">'+shapes.map((shape,i)=>B('shape:'+i,'<canvas width="220" height="170"></canvas>',Object.keys(shape).every(k=>shape[k]===look[k]),'','眼型 '+(i+1))).join('')+'</div><button data-do="hetero" class="hetero" role="switch" aria-checked="'+(look.iris!==look.iris2)+'">异色瞳<i></i></button><div class="irises">'+tint('iris','右眼')+tint('iris2','左眼')+'</div>'+
  Object.entries(numbers).map(([k,n])=>'<section class="fine"><label for="at-'+k+'">'+n+'</label><input type="range" min="0" max="100" step="1" id="at-'+k+'" data-param="'+k+'" value="'+look[k]+'" style="--value:'+look[k]+'%"><output hidden></output><input data-precise="'+k+'" aria-label="'+n+'数值" type="number" step=".01" min="'+scaleValue(k,0)+'" max="'+scaleValue(k,100)+'" value="'+scaleValue(k,look[k])+'"></section>').join('')+'</details>'+
  '<details class="fold"><summary>眉形</summary>'+['brow','browShape','browWeight'].map(k=>range(byKey[k])).join('')+'</details><details class="fold"><summary>眼部细节</summary>'+controls.filter(c=>c.group==='五官'&&!numbers[c.key]&&!c.key.startsWith('brow')).map(range).join('')+'</details>'
 }
 function miniatures(){
   body.querySelectorAll('.eyes4 canvas').forEach((el,i)=>{
     const tex=paintFace({...look,...shapes[i]},1),ctx=el.getContext('2d')
     ctx.fillStyle=look.skin;ctx.fillRect(0,0,220,170)
     ctx.drawImage(tex.image,194,160,99,80,0,0,220,170)
     const g=ctx.createLinearGradient(0,0,0,170);g.addColorStop(0,'#1c112e80');g.addColorStop(.68,'#31131b00');g.addColorStop(1,'#cd623a25');ctx.fillStyle=g;ctx.fillRect(0,0,220,170)
     tex.dispose()
   })
 }
 root.addEventListener('change',e=>{
   const el=e.target,k=el.dataset.precise,h=el.dataset.iris
   if(k){
    if(!el.value||!Number.isFinite(+el.value)){el.value=scaleValue(k,look[k]);return}
    commit({...look,[k]:clamp(Math.round(+el.value*100)+(k==='tilt'?50:-50),0,100)})
   }
   if(h)commit({...look,...(look.iris===look.iris2?{iris:el.value,iris2:el.value}:{[h]:el.value})})
 })

 let keyBefore
 function range(c){
   let v=look[c.key]
   return '<section class="as-field"><label for="at-'+c.key+'">'+c.label+(c.type==='range'?'<output>'+v+'</output>':'')+'</label>'+
   (c.type==='range'?'<div class="as-range">'+B('minus:'+c.key,'−')+'<input id="at-'+c.key+'" type="range" min="0" max="100" step="1" data-param="'+c.key+'" value="'+v+'" style="--value:'+v+'%">'+B('plus:'+c.key,'+')+'</div>':
   '<div class="as-options">'+c.options.map((x,k)=>c.type==='color'?'<button title="'+x+'" aria-label="'+c.label+' '+(k+1)+'" class="as-tint'+(v===x?' chosen':'')+'" style="background:'+x+'" data-at="set:'+c.key+':'+k+'"></button>':B('set:'+c.key+':'+k,x,k===v)).join('')+'</div>')+'</section>'
 }
 function refName(i){return i===1?'青岚 · 星遥':presets[i].name}
 function looks(){
   if(page===0)return sub('初始样貌','实时三维预览')+'<div class="as-looks">'+presets.map(({name,look:p},i)=>{
    const match=controls.every(c=>p[c.key]===look[c.key])
    return '<button data-do="look:'+i+'" class="'+(match?'chosen':'')+'" style="--hair:'+p.hair+';--coat:'+p.accent+'">'+(thumbs[i]?'<img draggable="false" src="'+thumbs[i]+'" alt="">':'<em>'+two(i+1)+'</em>')+'<span>'+name+'</span></button>'
   }).join('')+'</div>'+sub('外观取样','读取居民外形')+'<div class="as-read"><select id="asResident" aria-label="选择居民">'+cast.map(n=>'<option value="'+n.id+'">'+safe(n.name)+' · '+safe(n.role)+'</option>').join('')+'</select>'+B('copy','试用')+'</div>'
   let g=groups[tab],items=controls.filter(c=>c.group===g)
   if(g==='脸型'){
     const names=presets.map((p,i)=>'<option value="'+i+'" '+(s.reference===i?'selected':'')+'>'+refName(i)+'</option>').join('')
     return '<div class="as-read"><select id="refFace" aria-label="参照预设">'+names+'</select>'+B('faces',s.compare===3?'退出对照':'同造型对照',s.compare===3)+'</div>'+
     (s.compare===3?'<p>左 · '+refName(s.reference)+'　右 · 当前角色<br>共用发型、肤色、瞳色、服饰和镜头，仅供预览。</p>':'')+
     '<div class="xpNav">'+['眉眼鼻唇','三庭五眼','骨相'].map((label,i)=>B('pms:'+i,label,s.pms===i)).join('')+'</div>'+
     (s.pms===0?'<div class="xpParts">'+['eyeKind','browShape','noseKind','lipKind','featureMix'].map(k=>range(byKey[k])).join('')+'</div>':
      s.pms===1?'<p>三庭按相对权重调整眉眼、鼻底和嘴唇的位置。五眼联动眼宽与眼距。</p><div class="xpParts">'+['upperThird','midThird','lowerThird','fiveEyes'].map(k=>range(byKey[k])).join('')+sub('五岳起伏')+['foreheadZ','peakZ','bridge','chinZ'].map(k=>range(byKey[k])).join('')+'</div>':
     range(byKey.frameType)+range(byKey.frameMix)+sub('脸型微调',B('subrand','随机此组')+B('resetGroup','还原此组'))+items.filter(c=>!c.key.startsWith('frame')&&!['eyeKind','lipKind','noseKind','featureMix','upperThird','midThird','lowerThird','fiveEyes','foreheadZ','peakZ'].includes(c.key)).map(range).join(''))
   }
   if(g==='五官')return eyePage()
   if(g==='形态'&&!look.form){
     const fields=keys=>keys.split(' ').map(k=>range(byKey[k])).join('')
     return '<div class="xpNav">'+['体型','神态气色','动作检视'].map((v,i)=>B('anatomy:'+i,v,s.anatomy===i)).join('')+'</div>'+
     '<div class="xpNav layers">'+['成装','骨骼','肌肉','皮肤'].map((v,i)=>B('layer:'+i,v,s.layer===i)).join('')+'</div>'+
     '<div class="xpParts bio">'+(s.anatomy===0?sub('全身比例',B('resetGroup','还原此组'))+fields('stature breadth cranium shoulder thorax waist hip arms femur muscle tissue bearing form'):
     s.anatomy===1?sub('日常神态')+fields('demeanor warmth vitality blushAmt')+'<p>冷暖和血色改变肤色，神态联动眉眼、嘴角和头部姿态。</p>':
     '<div class="xpNav linkTabs">'+B('linkage:0','仅骨架',!s.linked)+B('linkage:1','分层联动',s.linked)+'</div>'+
     '<div class="xpNav">'+B('inertia:0','即时',s.linked&&!s.inertia)+B('inertia:1','惯性',s.linked&&s.inertia)+B('brake','急停回弹',s.release!==null)+'</div>'+
     '<div class="forceNote" id="rebounds"></div><div class="xpNav">'+[0,80,200,500].map(n=>B('freeze:'+n,n+' ms',s.release===n/1000&&!s.settling)).join('')+'</div>'+
     '<div class="forcePanel"><div>局部外扩 · mm</div><div>肌肉</div><div>皮肤</div><div>服饰</div>'+['上臂','大腿','胸廓'].map((v,i)=>'<span>'+v+'</span>'+['muscle','skin','cloth'].map(k=>'<output id="c'+i+k+'">—</output>').join('')).join('')+'</div>'+
     '<div class="forceNote" id="contacts"></div>'+sub('动作片段')+'<div class="as-options">'+clips().map((c,i)=>B('clip:'+i,c.name,c.id===s.clip)).join('')+'</div>'+sub('镜头')+'<div class="as-options">'+['面部','半身','全身'].map((v,i)=>B('focus:'+i,v,s.focus===i)).join('')+'</div><p>拖动底部时间轴定格动作，切换各层查看同一帧。分层仅用于造型检视。</p>')+'</div>'
   }
   if(g==='形态'){
    const pick=(k,label)=>range({...byKey[k],label:label||byKey[k].label})
    return sub('关节与步态',look.form===1?'对角步 · 22 关节':look.form===2?'交替三脚步 · 28 关节':'人形骨架')+
     pick('form')+(look.form?pick('lineage')+pick('stature','腿长')+pick('breadth','站距')+pick('stride')+pick('crest','耳长')+pick('hair','毛色')+pick('accent')+pick('trim')+pick('iris')+pick('iris2')+pick('eyes')+pick('streak','耳内侧'):'<p>切换为灵兽后，可直接调节腿长、步幅和毛色。原人形参数仍会保留。</p>')
   }
   if(look.form&&g==='根系')return sub('地域与配色',db.origin?B('origin','按环境重建'):'')+range(byKey.culture)+range(byKey.vocation)+'<p>职业影响步幅，地域影响甲片颜色。人形尺寸反求请切回人形。</p>'
   if(g==='根系'){
    const d=dimensions(look),r=db.origin
    const source=r?safe(r.home)+' · '+families[r.lineage]+' / '+cultures[r.culture]+' / '+jobs[r.vocation]:'自由定制'
    return sub('出生环境',r?B('origin','按环境重建'):'')+'<div class="rf-origin">'+source+'</div>'+
     items.slice(0,3).map(range).join('')+sub('静止骨架反求','毫米')+
     '<div class="rf-inverse"><label>头关节高度<input id="rfHeight" type="number" min="1" value="'+d.height.toFixed(1)+'"></label><label>肩关节间距<input id="rfSpan" type="number" min="1" value="'+d.span.toFixed(1)+'"></label>'+B('solve','反求')+'</div>'+
     '<p>锁定当前体型，取误差最小的纵横比例。高度从足底基准面算到头关节，不含头顶。</p>'+items.slice(3).map(range).join('')
   }
   return sub(g+'微调',B('subrand','随机此组')+B('resetGroup','还原此组'))+items.map(range).join('')+'<p>双击滑杆还原本项，已保存的外观可在精度检视页对照。</p>'
 }
 function album(){
  return sub('本地形象库','6 个位置')+Array.from({length:6},(_,i)=>{
    const v=slots[i]
    return '<div class="as-slot"><small>'+two(i+1)+'</small><strong>'+safe(v?.name||'空位')+'</strong>'+(v?B('load:'+i,'试用'):'')+B('stash:'+i,v?(remember===i?'确定覆盖':'覆盖'):'存入')+'</div>'
  }).join('')+sub('三维资产','可用于 Blender')+'<div class="as-seg">'+B('glb','导出带 '+clips().length+' 个动作的 GLB')+'</div>'+sub('外观文件','仅造型和名字')+seg(['导入 JSON / GLB','导出 JSON'],'json',-1)+'<p>存入的外观保留在当前浏览器。导出的文件可以在另一台设备上重新导入。</p>'
 }
 function motions(){
   return sub('动作片段','共 '+clips().length+' 个')+'<div class="as-clip">'+clips().map((c,i)=>B('clip:'+i,'<span>'+two(i+1)+'</span>'+c.name+'<small>'+c.duration.toFixed(1)+' s</small>',c.id===s.clip)).join('')+'</div>'+sub('播放速度')+seg(['¼×','½×','1×','1.5×','2×'],'speed',[.25,.5,1,1.5,2].indexOf(s.speed))+(look.form?'':sub('表情')+seg(['自然','微笑','专注','惊喜','眨眼'],'emote',s.expression))+sub('摄影棚灯光')+seg(['海风','晚霞','月夜'],'light',s.light)
 }
 function inspect(){
   return sub('对照对象')+seg(['单人','修改前后','模型精度'],'compare',s.compare)+sub(s.compare===2?'左侧模型':'显示精度')+seg(L,'lod',s.lod)+(s.compare===2?sub('右侧模型')+seg(L,'second',s.second):'')+sub('可视化','可叠加')+'<div class="as-seg">'+['wire','rig','guide'].map((v,i)=>B(v,['三角线框','骨骼关节','参照网格'][i],s[v])).join('')+'</div>'+sub('摄影棚灯光')+seg(['海风','晚霞','月夜'],'light',s.light)+sub('模型统计','实际可见几何')+'<div id="asStats"></div><p>双侧共用镜头、时刻与表情。统计仅含角色和随身道具，排除舞台与辅助线。</p>'
 }
 function controlsView(){
   $('asFocus').innerHTML=seg(['面部','半身','全身','足部','细节'],'focus',s.focus)
   $('asDirection').innerHTML='<div class="as-seg">'+['正面','¾','侧面','背面'].map((q,i)=>B('angle:'+i,q)).join('')+B('spin','环绕',s.spin)+B('resetView','归位')+'</div>'
   $('asKey').innerHTML=B('photo',ico('photo'),false,'as-icon','保存检视画面')+B('light:'+((s.light+1)%3),['☼','◐','☽'][s.light],false,'as-icon','切换灯光')
   $('asKey').insertAdjacentHTML('beforeend',B('compare:'+(s.compare?0:1),'◫',!!s.compare,'as-icon','修改前后对照'))
   $('asMeter').className=s.compare?'split':''
   $('asMeter').innerHTML=(s.compare?[0,1]:[0]).map(i=>'<div><b>'+(s.compare?(i?'B':'A')+'  ·  ':'')+(s.compare===3?(i?'当前角色':refName(s.reference)):s.compare===1?(i?'当前编辑':'上次保存'):L[i?s.second:s.lod])+'</b><span id="asTri'+i+'"></span></div>').join('')
 }
 function tools(){
  $('asTools').innerHTML=mode===0?'<div class="as-history">'+B('restore','重置')+B('random',ico('rand')+' 随机')+B('album','形象库',slotPage)+'</div>':'<div class="as-history">'+B('mode:0','继续捏脸')+B('mode:'+(mode===1?2:1),mode===1?'精度对照':'切换动作')+B('photo',ico('photo')+' 留影')+'</div>'
  for(let [name,value] of [['undo',undo],['redo',redo]]){let b=root.querySelector('[data-at="'+name+'"]');if(b)b.disabled=!value.length}
 }
 function playbar(){
  $('asPlayer').innerHTML=B('step:-1','Ⅰ◀',false,'as-step','上一帧')+B('play',s.playing?'❙❙':'▶',false,'as-toggle','播放 / 暂停')+B('step:1','▶Ⅰ',false,'as-step','下一帧')+'<span>'+clip().name+'</span><input id="asTime" type="range" min="0" max="'+(frames()-1)+'" step="1" value="0" aria-label="动作帧"><output id="asFrame"></output>'
 }
 function refresh(keep=false){
   if(look.form||slotPage||mode!==0||page!==2){s.layer=0;s.linked=true}
   if(s.compare===3&&(mode!==0||slotPage||page!==3||look.form))s.compare=0
   if(!clips().some(c=>c.id===s.clip)){s.clip='idle';s.release=null;s.time=0}
   if(look.form&&page>2){tab=1;page=2}
   const old=body.scrollTop
   root.dataset.mode=mode
   $('asModes').innerHTML=modes.map((m,i)=>B('mode:'+i,m,mode===i)).join('')
   $('asTitle').innerHTML='<span>0'+(mode+1)+' / '+['STYLE','MOTION','INSPECT'][mode]+'</span><h2>'+(slotPage?'形象库':['外观塑造','动作排练','精度检视'][mode])+'</h2>'+(mode===0?countLabel():'')
   $('asTabs').innerHTML=mode===0&&!slotPage?['预设',...(look.form?groups.slice(0,2):groups)].map((g,i)=>i?'<button data-do="tab:'+(i-1)+'" class="'+(page===i?'chosen':'')+'">'+(g==='脸型'?'人相':g==='形态'?'体相':g)+'</button>':B('presets',g,!page)).join(''):''
   body.innerHTML=slotPage?album():[looks,motions,inspect][mode]()
   miniatures();body.scrollTop=keep?old:0
   controlsView();tools();playbar();meter();dirty=true;cached=''
 }
 function meter(){
   let f=clamp(Math.floor(s.time*30+.0001),0,frames()-1)
   $('asTime').value=f;$('asFrame').textContent=String(f+1).padStart(3,'0')+' / '+String(frames()).padStart(3,'0')
   $('asAngle').textContent=Math.round(((s.yaw*180/Math.PI)%360+360)%360)+'°'
 }
 function download(url,name){
   const a=document.createElement('a');a.href=url;a.download=name;a.click()
 }
 function setClip(index){
   s.clip=clips()[index].id;s.release=null;s.time=0;s.playing=true;focus(2)
 }
 function scrub(v){s.release=null;s.time=((v%frames()+frames())%frames())/30;s.playing=false;root.querySelector('[data-at=play]').textContent='▶';dirty=true;meter()}
 body.addEventListener('change',e=>{if(e.target.id==='refFace'){s.reference=+e.target.value;dirty=true;refresh(true)}})
 function action(code){
  const [key,v,w]=code.split(':'),i=+v
  switch(key){
   case 'anatomy':s.anatomy=i;focus(i===1?0:2);if(i===1){s.layer=0;s.clip='idle';s.release=null;s.time=0};refresh(false);return
   case 'brake':s.playing=false;s.release=0;s.settling=true;s.linked=true;s.inertia=true;break
   case 'freeze':s.settling=false;s.release=i/1000;s.playing=false;s.linked=true;s.inertia=true;break
   case 'inertia':s.release=null;s.linked=true;s.inertia=!!i;break
   case 'linkage':s.release=null;s.linked=!!i;break
   case 'layer':s.layer=i;if(i===1||i===2)focus(2);break
   case 'pms':s.pms=i;refresh(false);return
   case 'faces':s.compare=s.compare===3?0:3;s.spin=false;focus(0);break
   case 'gaze':s.gaze=i;s.gx=s.gy=0;dirty=true;break
   case 'shape':return commit({...look,...shapes[i]})
   case 'hetero':return commit({...look,iris2:look.iris===look.iris2?(look.iris==='#2b7fe8'?'#d3973b':'#2b7fe8'):look.iris})
   case 'exit':return close()
   case 'apply':return apply(capture())
   case 'mode':return setMode(i)
   case 'presets':page=0;break
   case 'tab':if(i===1)s.anatomy=0;page=i+1;tab=i;focus(groups[i]==='服饰'||groups[i]==='形态'||look.form?2:0);s.spin=false;break
   case 'look':return commit(presets[i].look)
   case 'random':slotPage=false;return commit({...randomLook(),form:look.form})
   case 'restore':return commit(db.look)
   case 'album':slotPage=!slotPage;remember=-1;break
   case 'copy':return commit(cast[+$('asResident').value].look)
   case 'stash':if(slots[i]&&remember!==i){remember=i;return refresh(true)}slots[i]=capture();remember=-1;toast(save()?'形象已存入 '+two(i+1)+' 号位':'浏览器限制存档，可导出文件');return refresh(true)
   case 'load':$('name').value=slots[i].name;return commit(slots[i].look)
   case 'glb':{
    if(exporting)return
    const profile=capture();exporting=true;toast('正在打包网格、骨骼和动作…')
    return performer(profile.look,0,profile.name).then(bytes=>{
     const u=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))
     download(u,'RNCS-'+profile.name+'.glb');setTimeout(()=>URL.revokeObjectURL(u),60000)
     toast('GLB 已生成 · '+(profile.look.form?6:10)+' 个动作')
    }).catch(err=>{console.error(err);toast('模型导出失败，请尝试更换浏览器')}).finally(()=>exporting=false)
   }
   case 'json':if(!i){$('asFile').click();return}
    return download('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({format:'rncs.look.v3',...capture()},null,2)),'角色外观-'+capture().name+'.json')
   case 'undo':if(undo.length){redo.push(look);look=undo.pop()}return refresh(true)
   case 'redo':if(redo.length){undo.push(look);look=redo.pop()}return refresh(true)
   case 'subrand':case 'resetGroup':{
    let next={...look},r=key==='subrand'?randomLook():db.look
    if(tab===1&&!look.form&&key==='resetGroup'){
     for(const k of ['stature','breadth','cranium','shoulder','thorax','waist','hip','arms','femur','muscle','tissue','bearing'])next[k]=r[k]
     return commit(next)
    }
    for(const c of controls)if(c.group===groups[tab])next[c.key]=r[c.key]
    return commit(next)
   }
   case 'origin':return commit(express(look,db.origin))
   case 'solve':{
    const h=+$('rfHeight').value,x=+$('rfSpan').value
    if(!(h>0&&x>0&&h<10000&&x<10000))return toast('请输入有效的毫米数值')
    const a=inverse(look,h,x)
    toast('高度误差 '+Math.abs(a.actual.height-h).toFixed(2)+' mm  ·  肩宽误差 '+Math.abs(a.actual.span-x).toFixed(2)+' mm')
    return commit({...look,stature:a.stature,breadth:a.breadth})
   }
   case 'set':if(v==='form'){
    focus(2);s.spin=false;s.yaw=+w?-.88:.15;s.pitch=.14;return commit({...look,form:+w})
   }
   if(['lineage','culture','vocation'].includes(v)){
    const next={...look,[v]:+w},applied=express(next,next)
    const fields={lineage:['irisGem','tilt','crest'],culture:['accent','trim'],vocation:['style','jewel','stride']}
    for(const f of fields[v])next[f]=applied[f]
    return commit(next)
   }
   return commit({...look,[v]:byKey[v].type==='color'?byKey[v].options[+w]:+w})
   case 'minus':case 'plus':return commit({...look,[v]:clamp(look[v]+(key==='plus'?1:-1),0,100)})
   case 'clip':setClip(i);break
   case 'play':s.release=null;s.playing=!s.playing;root.querySelector('[data-at=play]').textContent=s.playing?'❙❙':'▶';return
   case 'step':return scrub(Math.floor(s.time*30+.0001)+i)
   case 'speed':s.speed=[.25,.5,1,1.5,2][i];break
   case 'emote':s.expression=i;break
   case 'light':case 'compare':case 'lod':case 'second':s[key]=i;break
   case 'wire':case 'rig':case 'guide':case 'spin':s[key]=!s[key];break
   case 'focus':focus(i);break
   case 'resetView':s.yaw=0;s.spin=false;focus(s.focus);break
   case 'angle':s.yaw=[0,.785398,1.570796,Math.PI][i];s.spin=false;s.pitch=0;break
   case 'photo':{
    render(0,true)
    const src=renderer.domElement,rect=canvas.getBoundingClientRect(),out=document.createElement('canvas'),k=src.width/innerWidth
    out.width=rect.width*k;out.height=rect.height*k
    out.getContext('2d').drawImage(src,rect.x*k,rect.y*k,out.width,out.height,0,0,out.width,out.height)
    download(out.toDataURL(),'角色检视-'+capture().name+'-'+s.clip+'.png');toast('已导出当前检视画面');return
   }
  }
  refresh(!['tab','presets','album'].includes(key))
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-at],[data-do]');if(!b)return;e.stopPropagation();action(b.dataset.at||b.dataset.do)})
 root.addEventListener('input',e=>{
  const el=e.target,k=el.dataset.param
  if(el.id==='asTime')return scrub(+el.value)
  if(!k)return
  if(!mark)mark={...look}
  look[k]=Number(el.value);
  const precise=body.querySelector('[data-precise="'+k+'"]');if(precise)precise.value=scaleValue(k,look[k])

  if($('rfSpan')&&['breadth','stature'].includes(k)){
   const d=dimensions(look);$('rfSpan').value=d.span.toFixed(1);$('rfHeight').value=d.height.toFixed(1)
  }
  el.style.setProperty('--value',el.value+'%')
  el.closest('section').querySelector('output').textContent=el.value;dirty=true
 })
 root.addEventListener('change',e=>{if(e.target.dataset.param&&mark){record(mark);mark=null;miniatures();tools()}})
 root.addEventListener('dblclick',e=>{let k=e.target.dataset.param;if(k)commit({...look,[k]:db.look[k]})})
 $('asFile').onchange=async e=>{
   const f=e.target.files[0];e.target.value=''
   if(!f)return
   const binary=f.name.toLowerCase().endsWith('.glb')
   if(f.size>(binary?16777216:65536))return toast('外观文件过大')
   try{
    let a
    if(binary){
     // Read only RNCS metadata. Never load referenced buffers or textures.
     const buf=await f.arrayBuffer(),v=new DataView(buf),n=v.getUint32(12,true)
     if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buf.byteLength||
       v.getUint32(16,true)!==0x4e4f534a||n>1048576||n+20>buf.byteLength)throw Error()
     const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n)))
     const info=g.nodes.find(n=>n.extras?.rncs?.schema==='rncs.character/1')?.extras.rncs
     if(!info)return toast('未找到 RNCS 角色参数，请导入本版导出的 GLB')
     a={format:'rncs.look.v3',name:info.name,look:info.look}
    }else a=JSON.parse(await f.text())
    if(!active)return
    if(!a.look||Object.keys(a.look).length===0||!['rncs.look.v3','dreamsea.look.v2'].includes(a.format)||typeof a.name!=='string'||typeof a.look!=='object')throw Error()
    let v=checked(a.look);$('name').value=a.name.slice(0,12);slotPage=false;page=0;commit(v);toast('已读取外观，保存后生效')
   }catch{toast('文件无法识别，请检查外观版本与参数')}
 }
 canvas.onpointerdown=e=>{if(e.target.closest('button,input,select,.who'))return;canvas.setPointerCapture(e.pointerId);s.spin=false;drag=[e.clientX,e.clientY,e.pointerId];controlsView()}
 canvas.onpointerleave=()=>{s.gx=s.gy=0;dirty=true}
 canvas.onpointermove=e=>{
   if(s.gaze===3&&!drag){
     const r=canvas.getBoundingClientRect()
     s.gx=clamp(((e.clientX-r.left)/r.width-.5)*13,-6,6)
     s.gy=clamp((.42-(e.clientY-r.top)/r.height)*9,-3,3)
     dirty=true
   }
   if(drag?.[2]!==e.pointerId)return
   s.yaw+=(e.clientX-drag[0])*.011
   if(e.shiftKey)s.panY=clamp(s.panY+(e.clientY-drag[1])*.0015,-1.7,1.7);else s.pitch=clamp(s.pitch+(e.clientY-drag[1])*.006,-1.21,1.21)
   drag=[e.clientX,e.clientY,e.pointerId];dirty=true
 }
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();s.zoom=clamp(s.zoom*Math.exp(.001*e.deltaY),.48,2.4);dirty=true}
 function keyEvent(e){
   if(e.target.type==='number'||e.target.id==='name'||e.target.tagName==='SELECT')return
   let code={Space:'play',Comma:'step:-1',Period:'step:1',KeyZ:e.shiftKey?'redo':'undo',KeyY:'redo'}[e.code]
   if(code){e.preventDefault();action(code)}
 }
 window.addEventListener('keydown',keyEvent)
 function render(dt,force=false){
   if(!active)return
   if(s.release!==null&&s.settling&&s.release<2.5){s.release=Math.min(2.5,s.release+dt);dirty=true}
   if(s.playing)s.time=(s.time+dt*s.speed)%clip().duration
   if(s.spin)s.yaw+=dt*.55
   if(!dirty&&!force&&!s.playing&&!s.spin)return
   if(!canvas.offsetWidth)return
   dirty=false
   if(s.compare===3){
     const baseline=presets[12].look
     const same=face=>{
       const q={...face}
       for(const k of 'cut hair fringe streak curl ombre skin iris iris2 irisGem pupil accent trim style jewel mark lipTint shadow shadowAmt blush blushAmt stature breadth lineage culture vocation'.split(' '))q[k]=baseline[k]
       return q
     }
     stats=view.render(canvas.getBoundingClientRect(),{...s,compare:1,zoom:s.zoom*.605,panY:s.panY+.051},same(look),same(presets[s.reference].look))
   } else stats=view.render(canvas.getBoundingClientRect(),s,look,db.look)
   meter()
   const feedback=view.feedback()
   if(feedback&&$('contacts')){
     const Z=feedback.zones
     $('rebounds').textContent=(s.release===null?'惯性偏移':('停后 '+Math.round(s.release*1000)+' ms'))+' · mm　'+feedback.inertia.map((v,i)=>['肌','肤','发','衣'][i]+v.toFixed(2)).join('  ')
     for(const [i,ids] of [[0,[0,2]],[1,[1,3]],[2,[4]]])for(const k of ['muscle','skin','cloth']){
       const out=$('c'+i+k),val=k==='cloth'&&s.layer?'—':Math.max(...ids.map(j=>Z[j][k])).toFixed(1)
       if(out.textContent!==val)out.textContent=val
     }
     $('contacts').textContent=s.layer?'肌肉与皮肤显示估算峰值，切回成装查看衣料。':'袖管与裤腿 · '+feedback.contacts+' 个顶点触发间距约束'
   }
   const key=JSON.stringify(stats)
   if(cached!==key){
    cached=key;stats.forEach((a,i)=>{if($('asTri'+i))$('asTri'+i).textContent=nfmt(a.tris)+' 面'})
    if($('asStats'))$('asStats').innerHTML=stats.map((a,i)=>'<article><b>'+['A','B'][i]+' · '+L[a.lod]+'</b><span>'+nfmt(a.tris)+' 三角面</span><span>'+nfmt(a.verts)+' 顶点</span><span>'+a.draws+' 网格</span></article>').join('')
   }
 }
 setMode(initial)
 return {render,action,get state(){return {...s,stats,look,mode,coupling:view.feedback()}},resize(){dirty=true},dispose(){active=false;view.dispose();window.removeEventListener('keydown',keyEvent)}}
}
