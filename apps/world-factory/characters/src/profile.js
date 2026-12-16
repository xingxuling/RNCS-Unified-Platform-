import {controls,defaultLook,randomLook} from './avatar'
export const key=(world,id)=>'rncs.character.1/'+encodeURIComponent(world)+'/'+encodeURIComponent(id)
export function seeded(world,id){
 let seed=2166136261
 for(const c of key(world,id))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 return randomLook(()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
export function checked(look){
 if(!look||typeof look!=='object'||Array.isArray(look))throw Error('外观缺失')
 const copy={}
 for(const c of controls){
  const x=look[c.key]??defaultLook[c.key]
  if(c.type==='color'?!c.options.includes(x):!Number.isInteger(x)||x<0||x>(c.type==='range'?100:c.options.length-1))throw Error('invalid '+c.key)
  copy[c.key]=x
 }
 return copy
}
import {express} from './algebra'
export function read(world,id,root){
 try{
  const v=JSON.parse(localStorage.getItem(key(world,id)))
  if(v?.world===world&&v.id===id&&typeof v.name==='string')return {...v,look:checked(v.look)}
 }catch{}
 return {world,id,name:id,look:express(seeded(world,id),root)}
}
export function save(world,id,profile){
 const v={world,id,name:profile.name,look:checked(profile.look)}
 localStorage.setItem(key(world,id),JSON.stringify(v))
 return v
}
