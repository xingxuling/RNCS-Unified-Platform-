from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
root=Path(sys.argv[1]).resolve()
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 ctx=b.new_context(offline=True,viewport={'width':1160,'height':720})
 p=ctx.new_page()
 p.set_default_timeout(90000)
 errors=[]
 p.on('pageerror',lambda err:(errors.append(str(err)),print(str(err)[:180],flush=True)))
 p.on('console',lambda x:print(x.text[:130],flush=True) if x.type=='error' else None)
 p.goto((root/'RNCS-Studio-Assets.html').as_uri())
 def state():return p.evaluate('RNCSInn.status()')
 def walk(k,cond):
    p.keyboard.down(k)
    try:p.wait_for_function("()=>"+cond)
    finally:p.keyboard.up(k)
 def shot(n):
    print(n,state(),flush=True)
    p.screenshot(path=root/('RNCS-'+n+'.png'))
 p.click('[data-act=tour]')
 p.wait_for_function('()=>RNCSInn.active()')
 shot('Street')
 walk('w','RNCSInn.status().z<8')
 p.keyboard.press('e')
 assert state()['entered']
 walk('w','RNCSInn.status().z<3.6')
 shot('Inn')
 walk('w','RNCSInn.status().z< -2.1')
 p.keyboard.press('e')
 assert state()['visits']==1
 walk('d','RNCSInn.status().x>5')
 walk('w','RNCSInn.status().z< -4.2')
 p.keyboard.press('l')
 assert state()['floor']==1
 shot('Library')
 p.set_viewport_size({'width':820,'height':480})
 walk('w','RNCSInn.status().z> -3.1')
 walk('d','RNCSInn.status().x<.6')
 p.keyboard.press('e')
 assert state()['borrowed']
 p.keyboard.press('e')
 assert not state()['borrowed']
 walk('a','RNCSInn.status().x>5')
 walk('s','RNCSInn.status().z< -4.2')
 p.keyboard.press('l')
 assert state()['floor']==0
 walk('w','RNCSInn.status().z> -2.1')
 walk('d','RNCSInn.status().x<.6')
 walk('w','RNCSInn.status().z>4.65')
 p.keyboard.press('e')
 r=state()
 print(r,flush=True)
 assert not r['entered'] and r['loads']==r['unloads']==3
 p.keyboard.press('Escape')
 assert p.evaluate("!RNCSInn.active()") and not errors
 (root/'walk.json').write_text(json.dumps(r,ensure_ascii=False),encoding='utf8')
 b.close()
