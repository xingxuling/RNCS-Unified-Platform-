"""Trusted local source test only. HLSL checks cover scalar selection, not GPU codegen."""
from pathlib import Path
import sys,ctypes as c,random,subprocess,json,tempfile,hashlib,_ctypes
engine,zig=map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
digest=json.loads((here/'stream-source.json').read_text())['files']
sources=[]
for path,expected in digest.items():
    text=(engine/path).read_text(encoding='utf-8-sig')
    assert hashlib.sha256(text.encode()).hexdigest()==expected
    sources.append(text)
def block(index,start):
    text=sources[index]
    i=text.index(start)
    return text[i:text.index('}',i)+1]
seed=block(0,'int ComputeSeed(int A, int B, int C)')
frac=block(2,'float GetFraction() const')
step=block(2,'void MutateSeed() const')
coords=block(3,'inline bool GetCellCoords(const FVector2D& InPos')
shader=sources[4].split('bool ShouldVisitChildInternal(',1)[1].split('float UniformScale =',1)[1]
shader=shader[shader.index('float Threshold ='):].split('\n}',1)[0]
code="""
extern "C" int _fltused=0;
using uint32=unsigned;
struct Rng {mutable uint32 Seed;
"""+step+frac+"""
};
struct FVector2D {double X,Y;};
struct FGridCellCoord2 {int X,Y;FGridCellCoord2(int x,int y):X(x),Y(y){}};
struct FMath {static int FloorToInt(double v){int i=int(v);return i-(v<i);}};
struct Grid {
 int GridSize=12,CellSize=15;
 FVector2D Origin{0,0};
 bool IsValidCoords(FGridCellCoord2 a)const{return a.X>=0&&a.Y>=0&&a.X<GridSize&&a.Y<GridSize;}
"""+coords+"""
};
"""+seed+"""
bool visit(float a,float b,float c,float d){
 struct {float x,y;} ProjectedEdgeScales{a,b};
 struct {float MaxParentLODError,MinLODError;bool bLeaf;} HierarchyNodeSlice{c,d,true};
 struct {float LODScale;} NaniteView{1};
 float UniformScale=1,Priority=0;
"""+shader+"""
}
extern "C" __declspec(dllexport) int run(int s,int x,int y,double u,double v,float a,float b,float c,float d,float* out){
 Rng rng{unsigned(ComputeSeed(s,x,y))};
 for(int i=0;i<3;i++)out[i]=rng.GetFraction();
 FGridCellCoord2 t(0,0);
 bool ok=Grid{}.GetCellCoords({u,v},t);
 out[3]=t.X;out[4]=t.Y;out[5]=ok;
 return visit(a,b,c,d);
}
"""
with tempfile.TemporaryDirectory(dir=here) as tmp:
    tmp=Path(tmp)
    (tmp/'compare.cpp').write_bytes(code.encode())
    subprocess.run([zig,'-cc1','-triple','x86_64-pc-windows-msvc','-emit-obj','-O2','-fms-extensions','-o','compare.obj','compare.cpp'],cwd=tmp,check=True)
    subprocess.run([zig,'lld-link','/dll','/noentry','/nodefaultlib','/out:reference.dll','compare.obj'],cwd=tmp,check=True)
    lib=c.CDLL(str(tmp/'reference.dll'))
    f=lib.run
    f.argtypes=[c.c_int]*3+[c.c_double]*2+[c.c_float]*4+[c.POINTER(c.c_float)]
    rng=random.Random(61469031)
    rows=[]
    for i in range(8192):
        s,x,y=[rng.randrange(-2**31,2**31) for j in range(3)]
        u,v=[rng.uniform(-120,120) if i%4 else rng.randint(-7,7)*15 for j in range(2)]
        a,b=sorted([rng.randrange(0,40) for j in range(2)])
        parent,child=rng.randrange(16,40),rng.randrange(0,16)
        buf=(c.c_float*6)()
        args=[s,x,y,u,v,a,b,parent,child]
        result=f(*args,buf)
        rows.append([args,list(buf)+[result]])
    _ctypes.FreeLibrary(lib._handle)
    script="""require('./web/stream-gates.js');require('./web/stream.js');
    const {sequence,valid,cell}=RNCSStream;
    let samples=0;
    for(const [[s,x,y,u,v,a,b,parent,child],expected] of JSON.parse(require('fs').readFileSync(0,'utf8'))){
        const rand=sequence(s,x,y);
        const got=[rand(),rand(),rand(),cell(u),cell(v),+(valid(cell(u))&&valid(cell(v))),+StreamGates.visit(a,b,parent,child)];
        require('assert').deepStrictEqual(got,expected);samples++;
    }
    console.log(JSON.stringify({samples,pcgFractions:samples*3,gridPairs:samples,leafDecisions:samples,mismatch:0}));"""
    report=subprocess.check_output(['node','-e',script],input=json.dumps(rows).encode(),cwd=here.parents[1])
    (here/'stream-oracle.json').write_bytes(report)
    print(report)
