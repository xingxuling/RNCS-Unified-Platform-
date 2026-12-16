"""Rebuild bounded decision gates from a trusted local UE installation and PMC."""
from pathlib import Path
import sys,importlib.util,tempfile,hashlib,json,subprocess,re
engine,compiler,rt=map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
build=json.loads((engine/'Build/Build.version').read_text(encoding='utf-8-sig'))
assert (build['MajorVersion'],build['MinorVersion'])==(5,9)
paths=['Plugins/PCG/Source/PCG/Private/Helpers/PCGHelpers.cpp',
       'Plugins/PCG/Source/PCG/Private/Elements/PCGSurfaceSampler.cpp',
       'Source/Runtime/Core/Public/Math/RandomStream.h',
       'Source/Runtime/Engine/Public/WorldPartition/RuntimeSpatialHash/RuntimeSpatialHashGridHelper.h',
       'Shaders/Private/Nanite/NaniteClusterCulling.usf']
files=[(engine/p).read_text(encoding='utf-8-sig') for p in paths]
assert 'Chance >= Ratio' in files[1] and 'Seed >> 9' in files[2]
assert 'FloorToInt' in files[3] and 'ProjectedEdgeScales.x <= Threshold' in files[4] and 'ProjectedEdgeScales.y >=' in files[4]
mass=(engine/'Plugins/Runtime/MassGameplay/Source/MassLOD/Public/MassLODCalculator.h').read_text(encoding='utf-8-sig')
assert 'DistanceToViewerSq >= AdjustedLODDistanceSq' in mass and 'DistanceToViewerSq >= FMath::Square(HysteresisDistance)' in mass
spec=importlib.util.spec_from_file_location('pmc',compiler)
pmc=importlib.util.module_from_spec(spec)
sys.modules['pmc']=pmc
spec.loader.exec_module(pmc)
model="""def tier(distance, middle, far, previous, buffer):
    if distance >= far:
        return 2
    if distance >= middle:
        if previous == 2:
            if distance >= buffer:
                return 2
        return 1
    return 0
def fits(used, amount, limit):
    return used + amount <= limit
def accept(chance, density):
    return chance < density
def inside(index, size):
    if index < 0:
        return False
    return index < size
def visit(near, far, parent, child):
    if near <= parent:
        return far >= child
    return False
"""
js=[];rules=[];results=[]
for name,count in [('accept',2),('inside',2),('visit',4),('tier',5),('fits',3)]:
    rule=pmc.lower(pmc.function(pmc.parse(model),name),['Number']*count)['reckons'][0].replace('pmc_result0',name)
    rules.append(rule)
    expr=rule.split(' = ')[1]
    assert re.fullmatch(r'[p0-9 (),+<>=choosefals]+',expr),expr
    js.append('const '+name+'=('+','.join('p'+str(i) for i in range(count))+')=>'+expr+';')
    for x in range(-2,20):
        a,b=x,12
        args=[a,b] if count==2 else [x,x+4,12,8]
        expected={'accept':x<12,'inside':0<=x<12,'visit':4<=x<=12}.get(name)
        if name=='tier':
            args=[x,4,16,2,13]
            expected=0 if x<4 else 1 if x<13 else 2
        if name=='fits':
            args=[x,4,16]
            expected=x<=12
        results.append((name+'('+', '.join(map(str,args))+')',expected))
facets=[f'facet case.n{i} : {"Number" if expr.startswith("tier") else "Truth"} = {expr}' for i,(expr,_) in enumerate(results)]
code='\n'.join(['reality Stream {',*rules,*facets,'}',''])
with tempfile.TemporaryDirectory(dir=here) as tmp:
    file=Path(tmp)/'stream.rcl'
    file.write_bytes(code.encode())
    image=file.with_suffix('.rbc')
    subprocess.run([rt/'native/rclc.exe',rt/'selfhost/compiler.rbc',file,image],check=True,stdout=subprocess.PIPE)
    run=json.loads(subprocess.check_output([rt/'native/rclvm.exe',image]))
    assert all(run['state'][f'case.n{i}']==v for i,(_,v) in enumerate(results))
(here/'stream.rcl').write_bytes(code.encode())
(here.parents[1]/'web/stream-gates.js').write_bytes(('// Generated from PMC stream.rcl\n(()=>{const choose=(c,a,b)=>c?a:b;\n'+'\n'.join(js)+'\nglobalThis.StreamGates={accept,inside,visit,tier,fits};})();\n').encode())
report=dict(massSHA256=hashlib.sha256(mass.encode()).hexdigest(),build=build['Changelist'],nativeCases=len(results),files={p:hashlib.sha256(s.encode()).hexdigest() for p,s in zip(paths,files)},rules=rules)
(here/'stream-source.json').write_text(json.dumps(report,indent=2))
print(rules)
