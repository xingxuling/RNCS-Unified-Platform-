import http from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import compiler from '../world-factory/factory/compiler.cjs'
import factory from '../world-factory/factory/cli.cjs'
import roots from '../world-factory/factory/character-roots.cjs'
import machine from '../world-factory/resonance/machine.cjs'
import host from '../world-factory/server/host.cjs'
import {startStudioServer} from '../reality-studio/src/server.mjs'
import {projectScene} from './bridge.mjs'

const dir=path.dirname(fileURLToPath(import.meta.url)), assets=path.join(dir,'../world-factory/web')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'}
const demo=read(path.join(dir,'river.rncs.json'))
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n')
function prepare(spec){
 const manifest=compiler.compile(spec)
 if(!manifest.studio)throw Error('请选择 Studio 场景工程')
 const clock=manifest.dynamics&&machine.createDynamics({manifest})
 const trace=[]
 let dynamics=null
 if(clock)for(let i=0;i<=192;i++){
  if(i)clock.tick()
  if(i===97)dynamics=clock.publicState()
  if(i%4===0){
   const {stocks,agents,tick}=clock.publicState()
   trace.push({tick,stock:stocks.map(s=>s.quantity),routes:agents.map(a=>[a.id,a.home,a.destination])})
  }
 }
 return {manifest,dynamics,trace,roster:roots.roster(manifest)}
}
function launch(url){
 if(process.platform==='win32')spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'}).unref()
}
export async function start({port=0,home=path.join(dir,'../../RNCS-Projects'),desktop=false}={}){
 home=path.resolve(home)
 fs.mkdirSync(home,{recursive:true})
 const last=path.join(home,'Current.rncs.json')
 let current,preview=null,playing=false
 const legacy=await startStudioServer({port:0,dataDir:path.join(home,'Reality'),sampleProject:()=>current})
 const app=http.createServer(async (req,res)=>{
  const fail=(code,msg)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify({error:msg}))}
  const json=v=>{res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(v))}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  try{
   if(req.headers.host!==new URL(url).host || (req.headers.origin&&req.headers.origin!==url))return fail(403,'仅接受本机工作台请求')
   const route=decodeURIComponent(new URL(req.url,url).pathname)
   if(req.method==='GET'){
    if(route==='/api/open'){
     let spec=demo,warning=''
     if(fs.existsSync(last))try{const saved=read(last);prepare(saved);spec=saved}catch{warning='上次工程无法读取，已打开示例'}
     return json({spec,demo,warning,...prepare(spec),tools:legacy.url,desktop})
    }
    if(route==='/favicon.ico'){res.writeHead(204);return res.end()}
    const wf=route.startsWith('/wf/'),root=wf?assets:path.join(dir,'web')
    const file=path.resolve(root,route==='/'?'index.html':route.slice(wf?4:1))
    if(!file.startsWith(root+path.sep)||!mime[path.extname(file)]||!fs.existsSync(file))return fail(404,'找不到资源')
    res.setHeader('Content-Type',mime[path.extname(file)])
    return res.end(fs.readFileSync(file))
   }
   if(req.method!=='POST'||req.headers['x-rncs']!=='studio'||!req.headers['content-type']?.startsWith('application/json'))return fail(403,'需要工作台请求')
   const data=[];let len=0
   for await (const chunk of req){len+=chunk.length;if(len>512*1024)return fail(413,'工程过大');data.push(chunk)}
   const input=JSON.parse(Buffer.concat(data))
   if(route==='/api/stop'){if(preview){await preview.close();preview=null}return json({ok:true})}
   if(route==='/api/folder'&&desktop){launch(home);return json({ok:true})}
   if(route==='/api/quit'&&desktop){json({ok:true});return void close().then(()=>process.exit(0))}
   // Only the settlement template's bounded controls are accepted from imported files.
   const spec=input.spec
   if(!spec?.goals||Object.keys(spec.goals).some(k=>!Object.hasOwn(demo.goals,k))||
      JSON.stringify(spec.goals.production)!==JSON.stringify(demo.goals.production)||
      JSON.stringify(spec.goals.settlement)!==JSON.stringify(demo.goals.settlement))throw Error('此版本支持川原聚落工程')
   const state=prepare(spec),m=state.manifest
   if(route==='/api/check')return json(state)
   if(route==='/api/atelier'){
    const roster=JSON.stringify(state.roster).replaceAll('<','\\u003c')
    const html=fs.readFileSync(path.join(assets,'characters.html'),'utf8').replace(/(<script type="application\/json" id="roster">).*?(<\/script>)/,(_,a,b)=>a+roster+b)
    return json({html})
   }
   if(route==='/api/save'){
    const temp=last+'.'+randomUUID()
    write(temp,spec);fs.renameSync(temp,last)
    return json({file:last,id:m.id})
   }
   if(route==='/api/project'){
    const p=projectScene(m)
    current=p.project
    return json({worldBody:p.worldBody,count:p.count,project:current})
   }
   if(route==='/api/build'||route==='/api/run'){
    const run=route==='/api/run'
    if(playing)throw Error('请等待当前操作完成')
    playing=true
    try{
     const target=path.join(home,run?'Preview':'Builds',m.id+'-'+randomUUID().slice(0,8))
     factory.compileTo(spec,target,{includeRuntime:false})
     const file=path.join(target,'compiled/world.json')
     const proof=factory.cli(['verify-stream',file])
     if(run){
      if(preview)await preview.close()
      preview=await host.startHost({port:0,spec:file,data:path.join(target,'saves'),web:path.join(target,'web')})
      return json({url:preview.url+'/?join=1',id:m.id})
     }
     const projected=projectScene(m)
     write(path.join(target,'Studio.unified-project.json'),projected.project)
     const runtime=process.platform==='win32'
     if(runtime){
      fs.mkdirSync(path.join(target,'runtime'),{recursive:true})
      fs.copyFileSync(process.execPath,path.join(target,'runtime/node.exe'))
     }
     return json({file:target,proof,runtime,worldBody:projected.worldBody})
    }finally{playing=false}
   }
   fail(404,'未知接口')
  }catch(e){fail(400,String(e.message).slice(0,460))}
 })
 await new Promise((ok,bad)=>app.once('error',bad).listen(port,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+app.address().port
 async function close(){
  if(preview)await preview.close()
  for(const s of [app,legacy.server]){s.close();s.closeAllConnections()}
 }
 return {url,close}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {url,close}=await start({desktop:true})
 console.log('RNCS Studio  ·  '+url+'    Ctrl+C to stop')
 if(!process.argv.includes('--no-browser'))launch(url)
 process.once('SIGINT',async()=>{await close();process.exit(0)})
}
