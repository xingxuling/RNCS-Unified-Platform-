from pathlib import Path
from playwright.sync_api import sync_playwright
import os,subprocess
os.environ.setdefault('NODE_PATH',str(Path('node_modules').resolve()))
Path('tmp').mkdir(exist_ok=True)
subprocess.run(['node','apps/rncs-studio/tests/pose.cjs'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(offline=True)
 p.add_script_tag(path='tmp/atelier-rig.js')

 print(p.evaluate('''()=>{
 let checks=0,drift=0,peak=0,contacts=0,skin=0,muscle=0
 for(let style=0;style<6;style++)for(const L of [0,2,3]){
  const m=kit.makeAvatar({...kit.presets[12].look,style,muscle:78,tissue:67},0,L)
  const g=m.rig.axis.children.find(n=>n.isSkinnedMesh).geometry
  const pos=g.attributes.position.array
  const diff=a=>{let max=0;for(let i=0;i<pos.length;i++)max=Math.max(max,Math.abs(a[i]-pos[i]));if(!Number.isFinite(max))throw Error('NaN');return max}
  for(const [id,t] of [['idle',.5],['wave',1.2],['sit',2],['run',.3],['bow',1.3]]){
    m.coupling.set(false);m.sample(t,id)
    const raw=pos.slice()
    m.coupling.set(true);m.sample(t,id)
    const active=pos.slice(),delta=diff(raw)
    const stats=m.coupling.state
    if(!delta||!stats.peak)throw Error([style,L,id,'no response'])
    if(L===0){peak=Math.max(peak,delta);contacts+=stats.contacts}
    if(L===2)muscle=Math.max(muscle,delta)
    if(L===3)skin=Math.max(skin,delta)
    m.sample(t+.33,id);m.sample(1,id==='sit'?'idle':'sit');m.sample(t,id)
    drift=Math.max(drift,diff(active))
    m.coupling.set(false);m.sample(t,id)
    drift=Math.max(drift,diff(raw));checks++
  }
  m.dispose()
 }
 if(drift>.0001||!contacts)throw Error(JSON.stringify({drift,contacts}))
 return {checks,drift,peak,contacts,skin,muscle}
}'''))
 print('PASS')
 b.close()
