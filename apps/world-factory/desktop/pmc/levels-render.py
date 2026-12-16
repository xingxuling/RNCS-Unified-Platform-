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
    for name in ['kernel','geometry_inverse','regions','art/atlas','visibility-gates','visibility','curve-gates','level-gate','levels','sweep','stream-gates','stream','world-pages','landscape','habitat','morphology']:
        page.add_script_tag(path=web/(name+'.js'))
    page.evaluate("""m=>{
        const area=RNCSRegions.describe(m.seed,m.theme,0,0,m);
        const w=RNCSRoot.createWorld(RNCSRoot.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine);
        w.manifest=m;w.habitat=m.habitat;
        const land=RNCSLandscape.build(w,area.seed,m.theme,area,m.scene,m.appearance);
        if(m.habitat){land.habitat=m.habitat;RNCSHabitat.build(m.habitat,land);}
        const renderer=RNCSLandscape.createRenderer(document.querySelector('canvas'));
        renderer.upload(land.mesh);
        window.ctx={renderer,land,w};
    }""",m)
    page.wait_for_function('ctx.renderer.materialAtlasesReady===3')
    rows=page.evaluate("""()=>{
        const {renderer,land,w}=ctx,gl=renderer.gl;
        const rows=[];
        for(let i=0;i<9;i++){
            const br=land.bridge;
            const cam=i===8?{x:br.b+3,y:br.walk(1)+2.35,z:br.z+2.2,yaw:-1.39,pitch:-.085}:
                {...land.spawn,yaw:i*Math.PI/4,pitch:-.1,y:land.floor(land.spawn.x,land.spawn.z)+2.95};
            function sample(lod){
                renderer.visibility.lod=lod;
                renderer.upload(land.mesh);
                renderer.draw(cam,land,w,5+i,null);
                const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
                gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);
                if(gl.getError()||gl.isContextLost()||new Set(a).size<20)throw Error('invalid framebuffer');
                return {pixels:a,main:renderer.visibility.main,mirror:renderer.visibility.mirror};
            }
            const full=sample(false),cut=sample(true);
            let changed=0,absolute=0,big=0;
            for(let j=0;j<full.pixels.length;j+=4){
                let peak=0;
                for(let k=0;k<3;k++){
                    const diff=Math.abs(full.pixels[j+k]-cut.pixels[j+k]);
                    peak=Math.max(peak,diff);absolute+=diff;
                }
                if(peak)changed++;
                if(peak>25)big++;
            }
            rows.push({i,changed,big,mae:absolute/(full.pixels.length*.75),before:full.main,after:cut.main,mirror:cut.mirror});
        }
        const {bytes,extraBytes,objects}=renderer.visibility;
        return {bytes,extraBytes,objects,rows,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight};
    }""")
    b.close()
    views=rows['rows']
    for row in views:
        assert row['after']['submitted']<=row['before']['submitted']
        assert row['after']['calls']==1
        assert row['mae']<.15
    before=sum(r['before']['submitted'] for r in views)
    after=sum(r['after']['submitted'] for r in views)
    assert after<before
    print(rows['bytes'],rows['extraBytes'],rows['objects'],before,after,1-after/before)
    print([(r['changed'],r['big'],round(r['mae'],4),r['after']['coarse'],r['after']['ranges']) for r in views])
    (here/'levels-render.json').write_text(json.dumps(dict(world=m['id'],backend='Chrome SwiftShader',**rows),indent=2))
