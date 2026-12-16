"""Local UE distance loop vs generated JS. Engine source stays in the temporary build."""
from pathlib import Path
import sys,ctypes as c,_ctypes,subprocess,tempfile,json,hashlib,re
here=Path(__file__).resolve().parent
ue,zig=sys.argv[1:]
source=(Path(ue)/'Plugins/Runtime/MassGameplay/Source/MassLOD/Public/MassLODCalculator.h').read_text(encoding='utf8')
start=source.index('int32 LODDistIdx = EMassLOD::Max - 1;',source.index('::ComputeLODFromSettings('))
body=source[start:source.index('EMassLOD::Type NewLOD',start)]
loop,n=re.subn(r'const TStaticArray<float, EMassLOD::Max>& AdjustedLODDistance = [^;]+;', 'const float AdjustedLODDistance[]={0,24,60};',body)
assert n==1
code="""extern "C" int _fltused=0;
using int32=int;
namespace EMassLOD { using Type=int;constexpr int Max=3;}
namespace FMath {float Square(float v){return v*v;} float Lerp(float a,float b,float t){return a+(b-a)*t;}}
extern "C" __declspec(dllexport) int check(int PrevLOD,float DistanceToViewerSq){
const float AdjustedLODDistanceSq[]={0,576,3600};const float BufferHysteresisOnDistanceRatio=.1f;
"""+loop+"return LODDistIdx;}"
with tempfile.TemporaryDirectory() as tmp:
    (Path(tmp)/'compare.cpp').write_text(code)
    subprocess.run([zig,'-cc1','-triple','x86_64-pc-windows-msvc','-emit-obj','-O2','-fms-extensions','-o','compare.obj','compare.cpp'],cwd=tmp,check=True)
    subprocess.run([zig,'lld-link','/dll','/noentry','/nodefaultlib','/out:reference.dll','compare.obj'],cwd=tmp,check=True)
    lib=c.CDLL(str(Path(tmp)/'reference.dll'))
    lib.check.argtypes=[c.c_int,c.c_float]
    rows=[[p,d,lib.check(p,d)] for p in range(4) for d in range(4097)]
    _ctypes.FreeLibrary(lib._handle)
script="""require('./web/stream-gates.js');
for(const [p,d,l] of JSON.parse(require('fs').readFileSync(0,'utf8')))
require('assert').strictEqual(StreamGates.tier(d,576,3600,p===3?-1:p,56.4**2),l);"""
subprocess.run(['node','-e',script],input=json.dumps(rows).encode(),cwd=here.parents[1],check=True)
result=dict(loopSHA256=hashlib.sha256(body.encode()).hexdigest(),samples=len(rows),distanceSquared=[0,4096],previous=[0,1,2,3],mismatch=0)
print(result)
(here/'mass-oracle.json').write_text(json.dumps(result,indent=2))
