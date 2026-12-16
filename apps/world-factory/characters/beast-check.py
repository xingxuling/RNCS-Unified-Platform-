import sys,struct,json
from pathlib import Path
from playwright.sync_api import sync_playwright
web,out=map(lambda s:Path(s).resolve(),sys.argv[1:3])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1440,'height':960})
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(str(e)[:200],flush=True)))
 p.goto((web/'characters.html').as_uri())
 p.wait_for_function('window.RNCSAtelier?.state().stats.length>0')
 click=lambda key:p.locator('[data-at="'+key+'"]').first.click(timeout=12000)
 state=lambda:p.evaluate('RNCSAtelier.state().look')
 for i,title in [(1,'Quadruped'),(2,'Hexapod')]:
    p.locator('[data-do="tab:1"]').click()
    click('set:form:'+str(i))
    click('set:lineage:'+str(i))
    p.wait_for_timeout(1200)
    p.screenshot(path=out/(title+'.png'))
    look=state()
    click('mode:1')
    assert p.locator('.as-clip button').count()==6
    click('clip:2')
    click('mode:2')
    click('rig')
    click('angle:1')
    p.wait_for_timeout(800)
    p.screenshot(path=out/(title+'-Rig.png'))
    click('mode:0')
    click('album')
    with p.expect_download(timeout=25000) as dl:click('glb')
    path=out/(title+'.glb')
    dl.value.save_as(path)
    data=path.read_bytes()
    g=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    assert len(g['skins'][0]['joints'])==16+6*i
    assert len(g['animations'])==6
    print(title,len(data),len(g['skins'][0]['joints']),flush=True)
    click('album')
    click('set:form:0')
    p.locator('#asFile').set_input_files(path)
    p.wait_for_function('i=>RNCSAtelier.state().look.form===i',arg=i)
    assert state()==look
 assert not errors,errors
 b.close()
