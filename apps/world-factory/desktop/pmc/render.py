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
    if len(sys.argv)>2:
        import base64
        url=page.evaluate('''()=>{
            const {renderer,land,w}=ctx,canvas=renderer.gl.canvas;
            canvas.style.width='1280px';canvas.style.height='720px';
            const {a,b,z,walk}=land.bridge;
            const cam={x:b+3,y:walk(1)+2.35,z:z+2.2,yaw:-1.39,pitch:-.085};
            do{renderer.draw(cam,land,w,8,null);}while(renderer.visibility.streaming.pending||renderer.visibility.surfaces.pending);
            const png=canvas.toDataURL();
            canvas.style.width='480px';canvas.style.height='270px';
            return png;
        }''')
        Path(sys.argv[2]).write_bytes(base64.b64decode(url.split(',')[1]))
    rows=page.evaluate("""()=>{
        const {renderer,land,w}=ctx, gl=renderer.gl, rows=[];
        for(let i=0;i<8;i++){
            const cam={...land.spawn,yaw:i*Math.PI/4,pitch:-.1,y:land.floor(land.spawn.x,land.spawn.z)+2.95};
            function sample(enabled){
                renderer.visibility.enabled=enabled;
                renderer.visibility.lod=false;
                renderer.upload(land.mesh);
                renderer.draw(cam,land,w,5+i,null);
                const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
                gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);
                if(gl.getError()||gl.isContextLost()||new Set(a).size<20)throw Error('invalid framebuffer');
                return a;
            }
            const full=sample(false),cut=sample(true);
            let changed=0;
            for(let j=0;j<full.length;j+=4)if(full[j]!==cut[j]||full[j+1]!==cut[j+1]||full[j+2]!==cut[j+2])changed++;
            rows.push({i,changed,...renderer.visibility.main,mirror:renderer.visibility.mirror});
        }
        return rows;
    }""")
    b.close()
    print(rows)
    assert not any(r['changed'] for r in rows)
    (here/'render.json').write_text(json.dumps(dict(world=m['id'],backend='Chrome SwiftShader',width=480,height=270,rows=rows),indent=2))
