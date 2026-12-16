"""Isolated source comparison. Only run on a trusted local installation."""
import ctypes as c,random,subprocess,json,tempfile,sys,hashlib
from pathlib import Path
engine,zig=map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
src=(engine/'Source/Runtime/Engine/Private/SceneManagement.cpp').read_text(encoding='utf8')
def block(sig):
    start=src.index(sig)
    return src[start:src.index('\n}',start)+2]
project=block('float ComputeBoundsScreenRadiusSquared(const FVector4& BoundsOrigin')
select=block('int8 ComputeStaticMeshLOD(')
assert [hashlib.sha256(x.encode()).hexdigest() for x in [project,select]]==json.loads((here/'level-source.json').read_text())['sourceHashes']
# Compile original function bodies with minimal value types, not the full UE runtime.
code="""
extern "C" int _fltused=0;
using int8=signed char; using int32=int;
struct FVector4 { double x,y,z; };
struct FVector { static double DistSquared(FVector4 a,FVector4 b) {
 double x=a.x-b.x,y=a.y-b.y,z=a.z-b.z; return x*x+y*y+z*z;
}};
struct FMatrix { double M[4][4]; };
struct FMath {
 template<class T> static T Square(T a){return a*a;}
 template<class T> static T Max(T a,T b){return a>b?a:b;}
};
struct FSceneView { float LODDistanceFactor; FMatrix matrix; };
static const FSceneView& GetLODView(const FSceneView& v){return v;}
struct Threshold {float value; float GetValue() const {return value;}};
constexpr int MAX_STATIC_MESH_LODS=2;
struct FStaticMeshRenderData {Threshold ScreenSize[2];};
"""+project+"""
static float ComputeBoundsScreenRadiusSquared(FVector4 origin,float radius,const FSceneView& v){
 return ComputeBoundsScreenRadiusSquared(origin,radius,{0,0,0},v.matrix);
}
"""+select+"""
extern "C" __declspec(dllexport) int test(double x,double y,double z,float r,double px,double py,int perspective,float limit,float *out){
 FSceneView view{};
 view.LODDistanceFactor=1;
 view.matrix.M[0][0]=px;view.matrix.M[1][1]=py;view.matrix.M[2][3]=perspective;
 FStaticMeshRenderData data{{{1},{limit}}};
 *out=ComputeBoundsScreenRadiusSquared({x,y,z},r,view);
 return ComputeStaticMeshLOD(&data,{x,y,z},r,view,0,1);
}
"""
with tempfile.TemporaryDirectory(dir=Path.cwd()) as tmp:
    tmp=Path(tmp)
    (tmp/'compare.cpp').write_bytes(code.encode())
    subprocess.run([zig,'-cc1','-triple','x86_64-pc-windows-msvc','-emit-obj','-O2','-fms-extensions','-o','compare.obj','compare.cpp'],cwd=tmp,check=True)
    subprocess.run([zig,'lld-link','/dll','/noentry','/nodefaultlib','/out:reference.dll','compare.obj'],cwd=tmp,check=True)
    lib=c.CDLL(str(tmp/'reference.dll'))
    f=lib.test
    f.argtypes=[c.c_double]*3+[c.c_float,c.c_double,c.c_double,c.c_int,c.c_float,c.POINTER(c.c_float)]
    rng=random.Random(61469031)
    rows=[]
    for i in range(8192):
        x,y,z=[rng.uniform(-150,150) for _ in range(3)] if i%8 else [0.,0.,0.]
        r=c.c_float(rng.uniform(.01,12)).value
        px,py=rng.uniform(.3,3),rng.uniform(.3,3)
        flag=int(i%7!=0)
        threshold=c.c_float(rng.choice([.11,.132,.16,.192])).value
        out=c.c_float()
        lod=f(x,y,z,r,px,py,flag,threshold,c.byref(out))
        rows.append([x*x+y*y+z*z,r,px,py,flag,threshold,out.value,lod])
    import _ctypes
    _ctypes.FreeLibrary(lib._handle)
    script="""require('./web/level-gate.js');require('./web/levels.js');
    let mismatch=0,error=0,low=0;
    for(const [dist,r,px,py,flag,d,ref,index] of JSON.parse(require('fs').readFileSync(0,'utf8'))){
      const radius=RNCSLevels.radius2(dist,r,px,py,flag);
      error=Math.max(error,Math.abs(ref-radius)/ref);
      const result=+RNCSCoarse(radius,(d/2)**2,(d*.6)**2,false);
      low+=result;mismatch+=Number(index!==result);
    }
    console.log(JSON.stringify({samples:8192,mismatch,error,low}));
    if(mismatch||error>1e-6)process.exit(1);"""
    result=subprocess.check_output(['node','-e',script],input=json.dumps(rows).encode(),cwd=here.parents[1])
    (here/'ue-check.json').write_bytes(result)
    print(result)


