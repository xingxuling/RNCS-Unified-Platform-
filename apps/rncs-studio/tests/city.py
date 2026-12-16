from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
d=Path(sys.argv[1]).resolve()
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(offline=True,viewport={'width':1050,'height':670})
 p.set_default_timeout(45000)
 errors=[]
 p.on('pageerror',lambda err:(errors.append(str(err)),print(str(err)[:180],flush=True)))
 p.goto((d/'RNCS-Studio-Assets.html').as_uri())
 def state():return p.evaluate('RNCSInn.status()')
 def walk(k,cond):
    p.keyboard.down(k)
    try:p.wait_for_function("()=>"+cond)
    finally:p.keyboard.up(k)
 report={}
 for kind in ['school','mall','home','hospital','office','school']:
    p.select_option('#destination',kind)
    p.click('[data-act=tour]')
    assert state()['kind']==kind
    walk('w','RNCSInn.status().z<8')
    p.keyboard.press('e')
    assert state()['entered']
    assert state()['completed']==int(kind in report)
    if kind not in report:
       p.screenshot(path=d/('RNCS-'+kind+'.png'))
       walk('w','RNCSInn.status().z<.85')
       p.keyboard.press('q')
       assert '左边' in p.locator('.captionInn').inner_text(),state()
       walk('a','RNCSInn.status().x< -1.1')
       p.keyboard.press('e')
       assert state()['item'],state()
       walk('d','RNCSInn.status().x> -.35')
       walk('w','RNCSInn.status().z< -2.3')
       p.keyboard.press('e')
       assert state()['completed']==1 and not state()['item'],state()
       walk('s','RNCSInn.status().z>4.5')
    report[kind]=state()
    p.keyboard.press('e')
    assert not state()['entered'] and state()['unloads']==1
    p.keyboard.press('Escape')
    assert not p.evaluate('RNCSInn.active()') and not errors
    print(kind,'OK',flush=True)
 (d/'city.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
 b.close()
