"""Build the scalar support-corner and rejection gates from a local Three.js donor."""
import sys, re, json, hashlib, subprocess, importlib.util, tempfile
from pathlib import Path
donor, compiler, runtime = map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
src=(donor/'src/math/Frustum.js').read_text(encoding='utf8')
body=src.split('intersectsBox( box ) {',1)[1].split('return true;',1)[0]
for axis in 'xyz':
    assert f'_vector.{axis} = plane.normal.{axis} > 0 ? box.max.{axis} : box.min.{axis};' in body
assert 'plane.distanceToPoint( _vector ) < 0' in body and 'return false;' in body
loader=importlib.util.spec_from_file_location('pmc_core',compiler)
pmc=importlib.util.module_from_spec(loader)
sys.modules[loader.name]=pmc
loader.loader.exec_module(pmc)
source="""def support(normal, high, low):
    if normal > 0:
        return high
    return low
def reject(distance):
    return distance < 0
"""
rcl=[]
js=[]
tests=[]
for name,n in [('support',3),('reject',1)]:
    result=pmc.lower(pmc.function(pmc.parse(source),name),['Number']*n)
    row=result['reckons'][0].replace('pmc_result0',name)
    rcl.append(row)
    expr=row.split(' = ')[1]
    assert re.fullmatch(r'[p0-9 (),<>choose]+',expr)
    js.append('function '+name+'('+','.join('p'+str(i) for i in range(n))+'){return '+expr+';}')
    for x in range(-8,9):
        tests.append((name,'Number' if n==3 else 'Truth',str(x)+(', 7, 2' if n==3 else ''),(7 if x>0 else 2) if n==3 else x<0))
facets=[f'facet gate.n{i} : {kind} = {name}({args})' for i,(name,kind,args,_) in enumerate(tests)]
code='\n'.join(['reality Visibility {',*rcl,*facets,'}',''])
with tempfile.TemporaryDirectory() as folder:
    file=Path(folder)/'visibility.rcl'
    file.write_text(code,encoding='utf8')
    image=file.with_suffix('.rbc')
    subprocess.run([runtime/'native/rclc.exe',runtime/'selfhost/compiler.rbc',file,image],check=True,stdout=subprocess.PIPE)
    run=json.loads(subprocess.check_output([runtime/'native/rclvm.exe',image]))
    assert all(run['state'][f'gate.n{i}']==t[-1] for i,t in enumerate(tests))
(here/'visibility.rcl').write_bytes(code.encode())
(here.parents[1]/'web/visibility-gates.js').write_bytes(('// Generated from PMC scalar reckons.\n(()=>{\nconst choose=(c,a,b)=>c?a:b;\n'+'\n'.join(js)+'\nglobalThis.RNCSGates={support,reject};\n})();\n').encode())
record=dict(three=json.loads((donor/'package.json').read_text())['version'],frustumSHA256=hashlib.sha256(src.encode()).hexdigest(),compilerSHA256=hashlib.sha256(compiler.read_bytes()).hexdigest(),nativeCases=len(tests),reckons=rcl)
(here/'receipt.json').write_text(json.dumps(record,indent=2),encoding='utf8')
print(record)
