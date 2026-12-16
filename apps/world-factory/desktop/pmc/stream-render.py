from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
here=Path(__file__).resolve().parent
web=here.parents[1]/'web'
m=json.loads(Path(sys.argv[1]).read_bytes())
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=b.new_page()
    page.set_content('<canvas style="width:480px;height:270px"></canvas>')
    for name in ['kernel','geometry_inverse','regions','art/atlas','visibility-gates','visibility','curve-gates','level-gate','levels','sweep','stream-gates','stream','world-pages','landscape','habitat','morphology','characters']:
        page.add_script_tag(path=web/(name+'.js'))
    import subprocess
    state=subprocess.check_output(['node','-e',"const m=require(process.argv[1]);const d=require('./resonance/machine.cjs').createDynamics({manifest:m});for(let i=0;i<(m.habitat?.routes?97:5);i++)d.tick();console.log(JSON.stringify(d.publicState()))",str(Path(sys.argv[1]).resolve())],cwd=web.parent)
    m['testState']=json.loads(state)
    page.evaluate("""m=>{
        const area=RNCSRegions.describe(m.seed,m.theme,0,0,m);
        const w=RNCSRoot.createWorld(RNCSRoot.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine);
        w.manifest=m;w.habitat=m.habitat;
        const land=RNCSLandscape.build(w,area.seed,m.theme,area,m.scene,m.appearance);
        if(m.habitat){land.habitat=m.habitat;RNCSHabitat.build(m.habitat,land);}
        const renderer=RNCSLandscape.createRenderer(document.querySelector('canvas'));
        renderer.upload(land.mesh);
        w.dynamics=m.testState;window.ctx={renderer,land,w};
    }""",m)
    page.wait_for_function('ctx.renderer.materialAtlasesReady===3')
    rows=page.evaluate("""()=>{
        const {renderer,land,w}=ctx,gl=renderer.gl,rows=[];
        const spawn=land.spawn;let original;
        for(const [x,z] of [[spawn.x,spawn.z],[-65,-52],[66,54],[spawn.x,spawn.z]]){
            const cam={x,y:land.floor(x,z)+2.95,z,yaw:spawn.yaw,pitch:-.23};
            const dyn=new RNCSLandscape.Mesh();
            dyn.instances.push(...RNCSMorphology.residents(land,w,5,cam).map(r=>RNCSCharacters.attach(r,w,land)));
            if(land.habitat)RNCSHabitat.activity(dyn,land,w.dynamics);
            let frames=0;
            do {
                renderer.draw(cam,land,w,5,dyn);
                if(gl.getError()||gl.isContextLost())throw Error('WebGL error');
                frames++;
            }while((renderer.visibility.streaming.pending||renderer.visibility.surfaces.pending)&&frames<24);
            const buf=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
            gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,buf);
            if(new Set(buf).size<20)throw Error('empty output');
            let hash=0;
            for(const v of buf)hash=Math.imul(hash^v,16777619);
            original??=buf;
            let changed=0;
            for(let i=0;i<buf.length;i+=4)if(buf[i]!==original[i]||buf[i+1]!==original[i+1]||buf[i+2]!==original[i+2])changed++;
            rows.push({frames,hash,changed,lods:dyn.instances.map(r=>r.lod),surfaces:structuredClone(renderer.visibility.surfaces),...structuredClone(renderer.visibility.streaming)});
        }
        return rows;
    }""")
    print([(r['frames'],r['hash'],r['main']) for r in rows])
    print('return pixels',rows[-1]['changed'])
    assert rows[-1]['changed']==0
    assert all(r['frames']<=24 and not r['surfaces']['pending'] and not r['pending'] for r in rows)
    assert rows[-1]['evictions']>0
    if m.get('habitat',{}).get('routes'):
        assert any(r['main']['fine']>0 for r in rows)
        assert rows[-1]['surfaces']['evictions']>0
        if m['habitat']['schema']=='rncs.settlement/1':
            assert all(len(r['lods'])==len(m['testState']['agents']) for r in rows)
            assert all(lod==2 for lod in rows[1]['lods'])
            assert rows[0]['lods']==rows[-1]['lods']
        else:
            assert rows[0]['lods']==[0,0,0]
    else:
        assert rows[-1]['main']['fine']>0
    (here/'stream-render.json').write_text(json.dumps(rows,indent=2))
    if len(sys.argv)>2:
        import base64
        url=page.evaluate("""()=>{
            const {land,w,renderer}=ctx,{x,z,yaw}=land.spawn;
            const canvas=document.querySelector('canvas');
            canvas.style.cssText='width:1280px;height:720px';
            const cam=land.habitat?.schema==='rncs.settlement/1'?
                {x:x+6,z:z+6,yaw:-.44,y:land.floor(x,z)+12,pitch:-.42}:
                {x,z,yaw,y:land.floor(x,z)+3.5,pitch:-.16};
            const dyn=new RNCSLandscape.Mesh();
            dyn.instances.push(...RNCSMorphology.residents(land,w,5,cam).map(r=>RNCSCharacters.attach(r,w,land)));
            if(land.habitat)RNCSHabitat.activity(dyn,land,w.dynamics);
            for(let i=0;i<30;i++){
                renderer.draw(cam,land,w,5,dyn);
                if(renderer.gl.getError())throw Error('WebGL');
                if(!renderer.visibility.surfaces.pending&&!renderer.visibility.streaming.pending)return canvas.toDataURL();
            }
            throw Error('stream did not settle');
        }""")
        Path(sys.argv[2]).write_bytes(base64.b64decode(url.split(',')[1]))
    if len(sys.argv)>3:
        url=page.evaluate("""()=>{
            const {land,w,renderer}=ctx;
            const p=w.dynamics.agents[2]||w.dynamics.agents[0];
            const {x,z}=p.position
            const cam={x:x-1.85,z:z+2.6,yaw:.618,y:land.floor(x,z)+1.28,pitch:-.17};
            const dyn=new RNCSLandscape.Mesh()
            dyn.instances.push(...RNCSMorphology.residents(land,w,5,cam).map(r=>RNCSCharacters.attach(r,w,land)));
            RNCSHabitat.activity(dyn,land,w.dynamics);
            for(let i=0;i<30;i++){
                renderer.draw(cam,land,w,5,dyn);
                if(renderer.gl.getError())throw Error('WebGL');
                if(!renderer.visibility.surfaces.pending&&!renderer.visibility.streaming.pending)return renderer.gl.canvas.toDataURL();
            }
        }""")
        Path(sys.argv[3]).write_bytes(base64.b64decode(url.split(',')[1]))
    b.close()
