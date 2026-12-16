import sys,tempfile,subprocess,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
 host=subprocess.Popen(['node','server/host.cjs','--spec','compiled/world.json','--web','web','--data',tmp,'--port','0'],cwd=root,stdout=subprocess.PIPE)
 try:
    url=json.loads(host.stdout.readline())['url']
    print(url)
    b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    ctx=b.new_context(viewport={'width':1440,'height':900})
    errors=[]
    ctx.on('weberror',lambda e:(print(str(e.error)[:180]),errors.append(str(e.error))))
    page=ctx.new_page()
    page.goto(url.split('?')[0]+'?join=1')
    page.wait_for_function('window.RNCSPlay?.diagnostics().residents?.length===5',timeout=45000)
    get=lambda:page.evaluate('RNCSPlay.diagnostics().residents[0]')
    before=get()
    print(before)
    with ctx.expect_page() as opened:
        page.locator('#characters').click(timeout=12000)
    editor=opened.value
    editor.wait_for_function('window.RNCSAtelier?.state().stats.length>0')
    assert editor.evaluate('RNCSAtelier.state().id')==before['id']
    editor.locator('[data-do="look:1"]').click()
    editor.locator('#name').fill('川原·青岚')
    editor.locator('[data-do="apply"]').click()
    page.bring_to_front()
    page.wait_for_function("RNCSPlay.diagnostics().residents[0].name==='川原·青岚'")
    after=get()
    assert before['id']==after['id'] and before['triangles']!=after['triangles']
    print(after)
    assert not errors
    b.close()
 finally:
    host.terminate();host.wait()
