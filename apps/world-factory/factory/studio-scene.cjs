'use strict';
// Authored decorations and cast are part of world identity. No changes to stock or route authority.
const assets=require('../web/studio-assets.js');
module.exports=function scene(s,m){
 const requireThat=(ok,field)=>{if(!ok)throw Error('Studio 数据无效 · '+field)};
 const text=(v,len)=>typeof v==='string' && v.trim().length>0 && v.length<=len;
 const number=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
 requireThat(s?.version===1&&Array.isArray(s.objects)&&s.objects.length<=assets.limit,'场景');
 const ids=new Set();
 const objects=s.objects.map(item=>{
  const {id,name,kind,x,y,z,yaw,scale,levels,style,visible}=item;
  requireThat(text(id,36)&&/^[A-Za-z0-9_-]+$/.test(id)&&!ids.has(id)&&text(name,32),'物件标识');
  ids.add(id);
  requireThat(typeof kind==='string'&&Object.hasOwn(assets.types,kind),'资产');
  requireThat(number(x,-86,86)&&number(z,-86,86)&&number(y,-5,25)&&number(yaw,-180,180)&&number(scale,.25,3),'变换');
  requireThat(Number.isInteger(levels)&&number(levels,1,5)&&[0,1,2].includes(style)&&typeof visible==='boolean','形态');
  return {id,name,kind,x,y,z,yaw,scale,levels,style,visible,...assets.normalize(kind,item)};
 });
 const people=m.dynamics?.program.agents||[],seen=new Set();
 requireThat(Array.isArray(s.cast)&&s.cast.length<=people.length,'居民数');
 const cast=s.cast.map(({id,name,look})=>{
  requireThat(people.some(p=>p.id===id)&&!seen.has(id)&&text(name,24),'居民');
  seen.add(id);
  requireThat(look&&typeof look==='object'&&!Array.isArray(look)&&Object.keys(look).length<=96,'造型');
  for(const [k,v] of Object.entries(look))requireThat(/^[a-z][a-zA-Z0-9]{0,29}$/.test(k)&&((Number.isInteger(v)&&number(v,0,100))||(typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v))),'造型参数');
  return {id,name,look};
 });
  const links=s.links??[]
 requireThat(Array.isArray(links)&&links.length<=people.length&&JSON.stringify(links).length<=2400000,'绑定大小')
 const bound=new Set()
 for(const row of links){
  requireThat(people.some(p=>p.id===row.id)&&!bound.has(row.id),'绑定目标')
  bound.add(row.id)
  if(row.forge){
   const a=row.forge,{p,i}=a
   requireThat(Array.isArray(p)&&Array.isArray(i)&&p.length>=9&&i.length>=3&&p.length%3===0&&i.length%3===0&&p.length<=90000&&i.length<=90000&&p.every(n=>number(n,-1e5,1e5))&&i.every(n=>Number.isInteger(n)&&number(n,0,p.length/3-1)),'绑定网格')
   requireThat(Array.isArray(a.rgb)&&a.rgb.length===3&&a.rgb.every(n=>number(n,0,1))&&text(a.intent?.description,4096)&&text(a.variant,160),'资产参数')
  }
  if(row.genome)requireThat(text(row.genome.root,160)&&text(row.genome.family,160)&&row.genome.params&&Object.values(row.genome.params).every(Number.isFinite),'角色基因')
  if(row.anime)requireThat(text(row.anime.source,120000)&&text(row.anime.cut,512)&&number(row.anime.frames,1,1000000)&&number(row.anime.fps,1,240)&&Array.isArray(row.anime.samples)&&row.anime.samples.length===row.anime.frames&&row.anime.samples.every(a=>Array.isArray(a)&&a.length===3&&a.every(n=>number(n,-100,100))),'镜头')
 }
 return {version:1,objects,cast,...(links.length?{links}:{} )};

};
