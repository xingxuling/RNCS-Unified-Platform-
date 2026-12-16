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
 print(p.evaluate("""()=>{
 let samples=0,error=0,min=1,max=-1
 for(const value of [0,50,100]){
  const look={...kit.presets[12].look,femur:value,arms:value,shoulder:value,stature:value,breadth:value,hip:value,muscle:value,tissue:value}
  let models=[0,1,2,3].map(L=>kit.makeAvatar(look,0,L))
  for(const clip of kit.motionClips)for(let i=0;i<8;i++){
   const positions=models.map(m=>{
    m.sample(i*clip.duration/8,clip.id);m.root.updateMatrixWorld(true)
    const {head,bones}=m.rig
    for(const bone of bones)if(clip.id==='idle'||clip.id==='walk'){
      if(clip.id==='walk'&&(i/8+(bone.s>0?0:.5))%1>=.5)continue
      const y=bone.ankle.matrixWorld.elements[13]-.09*(1+(value-50)*.002)
      {min=Math.min(min,y);max=Math.max(max,y)}
    }
    return [head,...bones.flatMap(b=>[b.a,b.e,b.wrist,b.l,b.k,b.ankle])].flatMap(j=>j.matrixWorld.elements.slice(12,15))
   })
   for(const row of positions)row.forEach((v,j)=>{if(!Number.isFinite(v))throw Error(clip.id);error=Math.max(error,Math.abs(v-positions[0][j]))})
   samples++
  }
  models.forEach(m=>m.dispose())
 }
 if(error>1e-6||Math.max(Math.abs(min),Math.abs(max))>.001)throw Error(JSON.stringify({min,max,error}))
 return {samples,error,min,max}
}"""))
 print('PASS')
 b.close()
