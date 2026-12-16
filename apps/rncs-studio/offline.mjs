// Build a local-file edition of the Studio UI for a fixed, precompiled world.
import {prepare} from './prepare.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=path.dirname(fileURLToPath(import.meta.url))
const read=file=>readFileSync(path.join(dir,file),'utf8')
const target=process.argv[2]
const specs=[65,256].map(n=>JSON.parse(readFileSync(path.join(target,'scene-'+n+'.rncs.json'),'utf8')))
const data=prepare(specs[0])
const embed=s=>'<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>'
const offline=embed('(()=>{const module={};\n'+read('../world-factory/factory/studio-scene.cjs').replace("require('../web/studio-assets.js')",'RNCSAssets')+
 '\nconst check=module.exports, config='+JSON.stringify({data,specs}).replaceAll('<','\\u003c')+'\n'+read('web/offline.js')+'\n})();')
let html=read('web/index.html')
 .replace('<link rel="stylesheet" href="/studio.css">',()=>'<style>'+read('web/studio.css')+'[data-act="more"],[data-act="people"]{display:none!important}</style>')
 .replace(/<section class="run">.*?<\/section>/,'<section class="run"><button data-act="tour">入馆</button><button data-act="sample">切换示例</button><button data-act="export">导出工程</button></section>')
 .replace('RNCS <span>Studio</span>','RNCS <span>Studio · 离线</span>')
 .replace(/<script src="\/([^"]+)"><\/script>/g,(_,f)=>(f==='studio.js'?offline:'')+embed(read(f.startsWith('wf/')?'../world-factory/web/'+f.slice(3):'web/'+f)))
writeFileSync(path.join(target,'RNCS-Studio-Assets.html'),html)
