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
 const result=[]
 for(const L of [0,2,3]){
 const m=kit.makeAvatar(kit.presets[12].look,0,L)
 const pos=m.rig.axis.children.find(n=>n.isSkinnedMesh).geometry.attributes.position.array
 const diff=a=>{let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.abs(pos[i]-a[i]));return d}
 const t=4/30
 const sample=r=>{m.sample(t,'run',r);return m.coupling.state.signed.slice()}
 const end=sample(2.5),rest=pos.slice(),start=sample(0),initial=pos.slice()
 const pose=()=>JSON.stringify(m.rig.bones.map(({e,k})=>[e.quaternion,k.quaternion]))
 const fixed=pose(),delta=diff(rest),track=[]
 for(let i=0;i<=60;i++){
  const v=sample(i/60)
  if(fixed!==pose())throw Error('joint moved')
  track.push(v.map((a,j)=>a-end[j]))
 }
 const crosses=start.map((_,i)=>Math.max(...track.map(v=>v[i]))>0&&Math.min(...track.map(v=>v[i]))<0)
 const settled=sample(2.5)&&Math.max(...m.coupling.state.inertia)
 m.sample(.08,'dance');m.sample(.5,'run');sample(0)
 const drift=diff(initial)
 result.push({L,delta,drift,settled,crosses,offset80:track[5]})
 if(!(delta>.001&&drift===0&&settled<.01&&crosses.every(Boolean)))throw Error(JSON.stringify(result))
 for(let i=0;i<120;i++){m.update(i/60,i<60?1:0,'idle');if(!m.coupling.state.inertia.every(Number.isFinite))throw Error('live')}
 m.dispose()
 }
 return result
}'''))
 print('PASS')
 b.close()
