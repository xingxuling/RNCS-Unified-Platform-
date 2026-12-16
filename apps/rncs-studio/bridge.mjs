import assets from '../world-factory/web/studio-assets.js'
import {readFileSync} from 'node:fs'
import {ensureUIInputProject,sealUnifiedProject,validateUnifiedProject} from '../reality-studio/src/scene-studio.mjs'
import {compileStudioWorldBodyCandidate,verifyStudioWorldBodyCandidate} from '@taowind/world-body-studio-bridge'

// Keep the editable RSR sample and its behavior/UI intact. The extra bodies are
// conservative proxies in a local tangent plane, not mesh collision or an authority commit.
export function projectScene(manifest,base){
 const project=ensureUIInputProject(base??JSON.parse(readFileSync(new URL('../reality-studio/examples/冰境试炼.unified-project.json',import.meta.url))))
 const stage=project.spatial3d, world=stage.worlds[stage.active_world_id]
 const items=manifest.studio.objects.filter(o=>o.visible)
 project.identity.title=manifest.name
 project.identity.project_id='unified-project:'+manifest.id
 world.bodies=world.bodies.filter(b=>!b.id.startsWith('rncs-prop:'))
 for(const o of items){
   const size=assets.bounds(o)
   const id='rncs-prop:'+o.id, half=size?Math.ceil(size[0]*1000*o.scale):Math.round(500*o.scale*({hall:6,tower:6,bridge:3,lamp:.8,gate:5,station:6}[o.kind]??1))
   const height=size?Math.ceil(size[1]*500*o.scale):Math.round(500*o.scale*(['hall','tower'].includes(o.kind)?3.3*o.levels+2:o.kind==='bridge'?1.5:o.kind==='lamp'?3:5))
   world.bodies.push({id,kind:'static',position:{x:Math.round(o.x*1000),y:Math.round(o.y*1000)+height,z:Math.round(o.z*1000)},fixtures:[{id:id+':shape',shape:{type:'box',halfExtents:{x:half,y:height,z:half}},materialId:'material:object'}],tags:['environment',o.kind]})
 }
 const sealed=sealUnifiedProject(project)
 const checked=validateUnifiedProject(sealed)
 if(checked.valid===false||checked.ok===false)throw Error('Unified validation: '+JSON.stringify(checked).slice(0,480))
 const bundle=compileStudioWorldBodyCandidate(sealed)
 const receipt=verifyStudioWorldBodyCandidate(bundle)
 if(receipt===false||receipt.ok===false)throw Error('World Body verification failed')
 return {project:sealed,worldBody:bundle.manifest.worldBodyRoot,count:items.length,receipt}
}
