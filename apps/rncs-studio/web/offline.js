// Bundled by offline.mjs with the official scene validator and one world snapshot.
const {specs,data}=config, storage='rncs.studio.offline.v1/'+data.manifest.id
const pack=spec=>{
 if(!spec||typeof spec.name!=='string'||!spec.name.trim()||spec.name.length>32)throw Error('请设置 1 至 32 字的工程名称')
 for(const k of ['seed','palette','goals','limits','appearance']){
   if(JSON.stringify(spec[k])!==JSON.stringify(specs[0][k]))throw Error('离线版固定地形和聚落。请使用桌面版重新编译世界。')
 }
 const studio=check(spec.studio,data.manifest)
 const manifest={...data.manifest,id:'LOCAL-PREVIEW',name:spec.name,studio}
 return {...data,manifest,spec:{...structuredClone(specs[0]),name:spec.name,studio},demo:structuredClone(specs[0])}
}
globalThis.RNCSOffline=async (route,{spec})=>{
 if(route==='open'){
   try{const raw=localStorage.getItem(storage);if(raw)return pack(JSON.parse(raw))}catch{}
   return pack(specs[0])
 }
 if(route==='check')return pack(spec)
 if(route==='save'){
    const out=pack(spec)
    localStorage.setItem(storage,JSON.stringify(out.spec))
    return {file:'本机浏览器 · '+spec.name}
 }
 throw Error('该功能需要桌面版 Studio')
}
globalThis.RNCSOffline.sample=count=>structuredClone(specs[count===256?0:1])
