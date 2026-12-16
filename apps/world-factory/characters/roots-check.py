from pathlib import Path
import sys,json,struct
from playwright.sync_api import sync_playwright
web,out=map(lambda x:Path(x).resolve(),sys.argv[1:3])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1440,'height':960})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((web/'characters.html').as_uri())
 p.wait_for_function('window.RNCSAtelier?.state().stats.length>0')
 state=lambda:p.evaluate('RNCSAtelier.state().look')
 click=lambda key:p.locator('[data-at="'+key+'"]').click()
 rows=[]
 for i,kind in enumerate(['TideFin','GroveAntler','Original']):
    if i==0:p.locator('[data-do="tab:0"]').click()
    lineage=[1,2,0][i]
    click('set:lineage:'+str(lineage))
    click('set:culture:'+str(i))
    click('set:vocation:'+str(i))
    target=360 if not state()['body'] else 404
    p.locator('#rfHeight').fill('1720')
    p.locator('#rfSpan').fill(str(target))
    click('solve')
    look=state()
    assert look['lineage']==lineage and len(look)==58
    p.wait_for_timeout(4200)
    p.screenshot(path=out/(kind+'.png'))
    click('album')
    with p.expect_download(timeout=45000) as event:click('glb')
    path=out/(kind+'.glb')
    event.value.save_as(path)
    data=path.read_bytes()
    gltf=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    nodes=gltf['nodes']
    names={n.get('name'):k for k,n in enumerate(nodes)}
    skin=gltf['skins'][0]['joints']
    assert len(skin)==(16 if lineage else 14)
    assert len(gltf['animations'])==10
    if lineage:
        for suffix in ['_R','_L']:
            j=names[kind+suffix]
            assert j in skin
            for anim in gltf['animations']:
                channel=next(c for c in anim['channels'] if c['target']=={'node':j,'path':'rotation'})
                acc=gltf['accessors'][anim['samplers'][channel['sampler']]['output']]
                view=gltf['bufferViews'][acc['bufferView']]
                start=28+struct.unpack_from('<I',data,12)[0]+view.get('byteOffset',0)+acc.get('byteOffset',0)
                assert len(set(struct.iter_unpack('<4f',data[start:start+16*acc['count']])))>1
    scale=nodes[names['Hips']]['scale']
    span=abs(nodes[names['Arm_L']]['translation'][0]-nodes[names['Arm_R']]['translation'][0])*scale[0]*1000
    height=nodes[names['Head']]['translation'][1]*scale[1]*1000
    assert abs(height-1720)<1.64 and abs(span-target)<.4
    click('album')
    click('set:lineage:'+str((lineage+1)%3))
    p.locator('#asFile').set_input_files(path)
    p.wait_for_function('n=>RNCSAtelier.state().look.lineage===n',arg=lineage,timeout=8000)
    assert state()==look
    rows.append(dict(kind=kind,bones=len(skin),clips=10,spanTarget=target,span=span,height=height,look=look))
    print(kind,len(skin),height,span,flush=True)
    p.locator('[data-do="tab:0"]').click()
 assert not errors,errors
 (out/'character-roots.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
 b.close()
