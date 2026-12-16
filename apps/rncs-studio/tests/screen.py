from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,tempfile,sys,json,base64,os,time
root=Path(__file__).resolve().parents[3]
if len(sys.argv)>1: root=Path(sys.argv[1]).resolve()
shots=Path('captures').resolve()
shots.mkdir(exist_ok=True)
node=root/'runtime/node.exe'
if not node.exists():node='node'
with tempfile.TemporaryDirectory() as temp:
  src=root/'apps/rncs-studio'
  from_uri=(src/'server.mjs').as_uri()
  script='import {start} from '+json.dumps(from_uri)+';const app=await start({home:process.argv[1]});console.log(app.url);process.stdin.once("data",async()=>{await app.close();process.exit(0)})'
  proc=subprocess.Popen([node,'--input-type=module','-e',script,temp],stdout=subprocess.PIPE,stdin=subprocess.PIPE,text=True,cwd=root)
  try:
    url=proc.stdout.readline().strip()
    print('Studio URL',url,flush=True)
    assert url.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
      b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
      p=b.new_page(viewport={'width':1600,'height':960},accept_downloads=True)
      errors=[]
      p.on('pageerror',lambda e:errors.append(str(e)))
      p.on('console',lambda m: print('Browser:',m.text[:350],flush=True) if m.type=='error' else None)
      p.set_default_timeout(50000)
      def click(k):
        p.wait_for_function('!busy')
        p.locator('[data-act="'+k+'"]:visible').first.click()
        p.wait_for_function('!busy')
      def shot(id):
        p.mouse.move(1,1)
        p.screenshot(path=shots/(id+'.png'))
        if id in ('RNCS-Studio','RNCS-Cast','RNCS-Classic','RNCS-Logic'):
          data=base64.b64encode(p.screenshot(type='jpeg',quality=75)).decode()
          for i in range(0,len(data),4800):print('PREVIEW'+id+' '+data[i:i+4800],flush=True)
      try:
        p.goto(url)
        p.wait_for_function('!!window.RNCSLandscape && document.querySelector("#stat").innerText.length>0 && !document.querySelector("dialog").open')
        p.wait_for_function('renderer.materialAtlasesReady===3 && !renderer.visibility.surfaces.pending')
        p.wait_for_timeout(1400)
        shot('RNCS-Studio')
        print('scene ready',p.locator('#stat').inner_text(),flush=True)
        click('graph')
        assert p.locator('[data-node]').count()==8
        shot('RNCS-Logic')
        p.locator('#rewind').click()
        assert p.locator('#scrub output').inner_text().startswith('T + 0')
        click('world')
        p.locator('[data-item="item0"]').click()
        click('clone')
        assert p.locator('[data-item]').count()==11
        click('undo')
        p.wait_for_function('document.querySelectorAll("[data-item]").length===10')
        p.locator('[data-item="item0"]').click()
        p.locator('input[data-field=x]').fill('25.5')
        p.locator('input[data-field=x]').press('Enter')
        click('save')
        p.wait_for_function('!dirty')
        p.reload()
        p.wait_for_function('document.querySelector("#stat").innerText.length>0')
        assert p.locator('input[data-field=x]').input_value()=='25.5'
        click('people')
        view=p.frame_locator('iframe')
        view.locator('.roster').wait_for()
        view.locator('.roster').select_option('4')
        p.wait_for_timeout(1800)
        shot('RNCS-Cast')
        view.locator('#name').fill('晚风')
        view.locator('[data-do=apply]').first.click()
        p.on('dialog',lambda d:d.accept())
        click('back')
        p.wait_for_function('!busy && (spec.studio.cast.length===1 || document.querySelector("dialog").open)')
        assert p.evaluate('spec.studio.cast.length')==1
        click('more')
        click('scene')
        view.locator('#sceneCanvas').wait_for(state='attached')
        p.wait_for_timeout(1600)
        shot('RNCS-Classic')
        click('back')
        click('play')
        view.locator('canvas').first.wait_for(state='attached')
        play=p.frames[-1]
        play.wait_for_function('window.RNCSNet?.active && window.RNCSPlay?.world?.manifest?.studio?.objects?.length===10')
        assert play.evaluate('RNCSPlay.world.manifest.studio.objects[0].x')==25.5
        assert play.evaluate('RNCSPlay.world.manifest.studio.cast[0].name')=='晚风'
        assert play.evaluate("RNCSPlay.ready")
        print('Playable host loaded with saved world',flush=True)
        click('back')
        click('build')
        p.locator('dialog[open]').wait_for()
        print(p.locator('article').inner_text(),flush=True)
        assert '构建完成' in p.locator('dialog h2').inner_text()
        built=next(Path(temp).glob('Builds/*/compiled/world.json'))
        assert json.loads(built.read_bytes())['studio']['objects'][0]['x']==25.5
        assert json.loads(built.read_bytes())['studio']['cast'][0]['name']=='晚风'
        assert not errors,errors
      except:
        print('Errors:',errors,'busy:',p.evaluate('typeof busy!=="undefined"&&busy'),'body:',p.locator('body').inner_text()[-450:],flush=True)
        p.screenshot(path=shots/'failure.png')
        raise
      finally:b.close()
  finally:
    if proc.poll() is None:
      proc.stdin.write('stop\n');proc.stdin.flush()
      proc.wait(timeout=15)
