import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projectScene} from '../bridge.mjs'
import {startStudioServer} from '../../reality-studio/src/server.mjs'
import compiler from '../../world-factory/factory/compiler.cjs'
const spec=JSON.parse(readFileSync(new URL('../river.rncs.json',import.meta.url)))
const m=compiler.compile(spec)
const projected=projectScene(m)
console.log('projected',projected.count,projected.worldBody,JSON.stringify(projected.receipt).slice(0,200))
assert.ok(projected.worldBody)
const {server,url}=await startStudioServer({port:0,sampleProject:()=>projected.project})
try{
 const p=await (await fetch(url+'/api/unified/sample')).json()
 assert.equal(p.identity.title,m.name)
 const r=await fetch(url+'/api/unified/session/new',{method:'POST',body:JSON.stringify({project:p})})
 if(!r.ok)throw Error((await r.text()).slice(0,720))
 for(const view of ['character-genome','asset-forge','anime-forge','reality-graph','index'])assert.ok((await fetch(url+'/'+view+'.html')).ok)
}finally{server.close()}
