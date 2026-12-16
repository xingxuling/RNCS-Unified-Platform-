import json,sys,struct
from pathlib import Path
from playwright.sync_api import sync_playwright
web=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':900})
 page.set_default_timeout(10000)
 errors=[]
 page.on('pageerror',lambda e: (print(str(e)[:260]),errors.append(str(e))))
 page.goto((web/'characters.html').as_uri())
 page.wait_for_function('window.RNCSAtelier?.state().stats.length>0')
 state=lambda:page.evaluate('RNCSAtelier.state()')
 first=state()
 print(first['id'],first['stats'])
 page.screenshot(path=out/'RNCS-Character-Factory.png')
 print(page.locator('#asTools').inner_text(),page.locator('#asTabs').inner_text())
 page.locator('[data-do="look:1"]').click()
 page.locator('#name').fill('川原·青岚')
 page.locator('[data-do="apply"]').click()
 saved=state()
 assert saved['look']!=first['look']
 page.reload()
 page.wait_for_function('window.RNCSAtelier?.state().stats.length>0')
 assert state()['look']==saved['look'] and page.locator('#name').input_value()=='川原·青岚'
 page.locator('.roster').select_option('1')
 assert state()['id']!=first['id'] and state()['look']!=saved['look']
 page.locator('.roster').select_option('0')
 assert state()['look']==saved['look']
 page.locator('[data-at="album"]').click()
 print(page.locator('#asBody').inner_text()[:260])
 for code,suffix in [('json:1','json'),('glb','glb')]:
    with page.expect_download(timeout=45000) as event:
        page.locator('[data-at="'+code+'"]').click()
    event.value.save_as(out/('RNCS-Character.'+suffix))
 data=json.loads((out/'RNCS-Character.json').read_bytes())
 assert data['look']==saved['look'] and data['name']=='川原·青岚'
 glb=(out/'RNCS-Character.glb').read_bytes()
 assert glb[:4]==b'glTF'
 g=json.loads(glb[20:20+struct.unpack_from('<I',glb,12)[0]])
 assert len(g['animations'])==10 and len(g['skins'][0]['joints'])==14
 page.locator('[data-at="album"]').click()
 page.locator('[data-do="look:2"]').click()
 page.locator('#asFile').set_input_files(out/'RNCS-Character.json')
 page.wait_for_function("document.querySelector('#name').value==='川原·青岚' && !document.querySelector('[data-at=glb]')")
 page.wait_for_timeout(350)
 assert state()['look']==saved['look']
 print('GLB',len(glb),'clips',len(g['animations']),'JSON fields',len(data['look']))
 assert not errors
 b.close()
