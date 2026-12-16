import {presets} from './avatar'
import * as T from 'three'
import {openWorkshop} from './studio/workshop'
import {read,save,checked} from './profile'
const $=id=>document.getElementById(id)
const roster=JSON.parse($('roster').textContent)
const world=roster.world,agents=roster.agents
if(!agents.length)agents.push({id:'旅人',home:'自由创作'})
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05
let active,host=$('overlay'),previous=0,timer,profiles=[]
try{
 const stored=JSON.parse(localStorage.getItem('rncs.atelier.slots')||'[]')
 profiles=stored.slice(0,6).map(slot=>slot&&typeof slot.name==='string'?{name:slot.name.slice(0,12),look:checked(slot.look)}:null)
}catch{}
function toast(t){$('notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('notice').textContent='',3700)}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);active?.resize()}
resize();addEventListener('resize',resize)
function open(i){
 active?.dispose()
 const cast=agents.map((a,j)=>({...read(world,a.id,a.root),id:j,role:a.home}))
 const id=agents[i].id,db={...read(world,id,agents[i].root),origin:agents[i].root,profiles}
 if(i===0&&window.parent===window&&db.name===id&&!localStorage.getItem('rncs.character.1/'+encodeURIComponent(world)+'/'+encodeURIComponent(id)))Object.assign(db,{name:'星港·青岚',look:{...presets[1].look}})
 if(i===1&&window.parent===window&&db.name===id&&!localStorage.getItem('rncs.character.1/'+encodeURIComponent(world)+'/'+encodeURIComponent(id)))Object.assign(db,{name:'杜衡界',look:{...presets.find(p=>p.name==='杜衡界').look}})
 active=openWorkshop({host,db,renderer,toast,cast,
  close:()=>host.querySelector('select.roster').focus(),
  save:()=>{try{localStorage.setItem('rncs.atelier.slots',JSON.stringify(profiles));return true}catch{return false}},
  apply:p=>{try{
   Object.assign(db,save(world,id,p))
   active.resize()
   toast('已保存至本机 · '+id+'  /  '+p.name)
  }catch{toast('未保存，请检查外观或导出 JSON')}}
 })
 const select=document.createElement('select');select.className='roster'
 select.setAttribute('aria-label','切换居民')
 agents.forEach((v,j)=>select.add(new Option(v.id+' · '+v.home,j)))
 select.value=i;select.onchange=()=>{
  const changed=Object.keys(db.look).some(k=>active.state.look[k]!==db.look[k])||$('name').value!==db.name
  if(changed&&!confirm('切换将放弃未保存的修改，继续吗？')){select.value=i;return}
  open(+select.value)
 }
 const brand=host.querySelector('.as-brand'),bar=host.querySelector('.as-identity')
 brand.innerHTML='<em>✦</em><b>RNCS　角色工坊</b><button id="homeBtn">←　'+(parent===window?'切换居民':'返回世界')+'</button>'
 $('homeBtn').onclick=()=>{if(parent===window)select.focus();else parent.document.querySelector('[data-act="back"]').click()}
 const identity=document.createElement('div');identity.className='who';identity.append($('name'),select);$('asView').append(identity)
 bar.insertAdjacentHTML('afterbegin','<button data-at="undo" title="撤销">↶</button><button data-at="redo" title="重做">↷</button>')
 active.action('focus:0')
 if(db.look.form)active.action('focus:2')

}
open(0)
function frame(t){active.render(Math.min(.08,(t-previous)/1000));previous=t;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
window.RNCSAtelier={state:()=>({...active.state,world,id:agents[+document.querySelector('.roster').value].id})}
