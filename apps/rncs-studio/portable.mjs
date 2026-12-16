// Resolve local workspaces only inside this unpacked distribution. Network and npm are optional.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {spawn} from 'node:child_process'
const root=fileURLToPath(new URL('./',import.meta.url))
const scope=path.join(root,'node_modules','@taowind')
fs.mkdirSync(scope,{recursive:true})
const packages=JSON.parse(fs.readFileSync(path.join(root,'workspaces.json')))
for(const [name,rel] of Object.entries(packages)){
 const from=path.resolve(root,rel),to=path.join(scope,name)
 if(!from.startsWith(root)||!/^[a-z0-9_-]+$/.test(name))throw Error('Invalid workspace')
 if(fs.existsSync(to)){
  if(fs.realpathSync(to)===fs.realpathSync(from))continue
  if(!fs.lstatSync(to).isSymbolicLink())throw Error('Unexpected local package: '+name)
 }
 if(fs.readdirSync(scope).includes(name))fs.unlinkSync(to)
 fs.symlinkSync(from,to,'junction')
}
const {start}=await import('./apps/rncs-studio/server.mjs')
const app=await start({desktop:true,home:path.join(root,'RNCS-Projects')})
console.log(app.url)
if(process.argv.includes('--probe')){
 const response=await fetch(app.url+'/api/open')
 if(!response.ok)throw Error('Failed to open sample')
 console.log((await response.json()).manifest.id)
 await app.close()
}else{
 if(!process.argv.includes('--tray'))spawn('explorer.exe',[app.url],{windowsHide:true,stdio:'ignore'}).unref()
 process.stdin.on('data',async()=>{await app.close();process.exit(0)})
 process.stdin.on('end',async()=>{await app.close();process.exit(0)})
}
