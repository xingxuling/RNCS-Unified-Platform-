"""Read a locally installed engine. No engine source or binary in the output."""
import sys,json,hashlib,importlib.util,tempfile,subprocess
from pathlib import Path
engine,compiler,runtime=map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
build=json.loads((engine/'Build/Build.version').read_text(encoding='utf-8-sig'))
assert (build['MajorVersion'],build['MinorVersion'])==(5,9)
src=(engine/'Source/Runtime/Engine/Private/SceneManagement.cpp').read_text(encoding='utf8')
def block(sig):
    start=src.index(sig)
    return src[start:src.index('\n}',start)+2]
project=block('float ComputeBoundsScreenRadiusSquared(const FVector4& BoundsOrigin')
select=block('int8 ComputeStaticMeshLOD(')
assert all(s in project for s in ('ProjMatrix.M[2][3]','ScreenMultiple','DistSqr','SphereRadius'))
assert ' > ScreenRadiusSquared' in select and 'MinLOD' in select
loader=importlib.util.spec_from_file_location('core',compiler)
pmc=importlib.util.module_from_spec(loader)
sys.modules['core']=pmc
loader.loader.exec_module(pmc)
# Projection is continuous. PMC receives squared values and only chooses a tier.
model="""def coarse(area, enter, leave, prior):
    if prior:
        return area < leave
    return area < enter
"""
row=pmc.lower(pmc.function(pmc.parse(model),'coarse'),['Number']*3+['Truth'])['reckons'][0]
expr=row.split(' = ')[1]
assert expr=='choose(p3, (p0 < p2), (p0 < p1))',expr
cases=[(i,b) for i in range(41) for b in (False,True)]
lines=[f'facet check.n{j} : Truth = pmc_result0({i}, 16, 25, {str(b).lower()})' for j,(i,b) in enumerate(cases)]
code='\n'.join(['reality Level {',row,*lines,'}',''])
with tempfile.TemporaryDirectory() as tmp:
    file=Path(tmp)/'level.rcl'
    file.write_bytes(code.encode())
    image=file.with_suffix('.rbc')
    subprocess.run([runtime/'native/rclc.exe',runtime/'selfhost/compiler.rbc',file,image],stdout=subprocess.PIPE,check=True)
    run=json.loads(subprocess.check_output([runtime/'native/rclvm.exe',image]))
    assert all(run['state'][f'check.n{j}']==(i<(25 if b else 16)) for j,(i,b) in enumerate(cases))
(here/'level.rcl').write_bytes(code.encode())
(here.parents[1]/'web/level-gate.js').write_bytes(('// Generated from PMC level.rcl\n(()=>{const choose=(c,a,b)=>c?a:b;\nglobalThis.RNCSCoarse=(p0,p1,p2,p3)=>'+expr+';})();\n').encode())
report=dict(build=build['Changelist'],nativeCases=len(cases),sourceHashes=[hashlib.sha256(x.encode()).hexdigest() for x in (project,select)],rule=row)
(here/'level-source.json').write_text(json.dumps(report,indent=2))
print(report)
