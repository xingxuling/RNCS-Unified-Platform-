"""Local test adapter. Arguments: Blender 4.3 topology source, Three root, PMC compiler.py, RCL root."""
from pathlib import Path
import importlib.util, sys, subprocess, tempfile, re, hashlib, json, os
source,three,compiler,rt=map(Path,sys.argv[1:])
here=Path(__file__).resolve().parent
web=here.parents[1]/'web'
text=source.read_text(encoding='utf8')
fragment=('static void fill_mesh_topology'+text.split('static void fill_mesh_topology',1)[1].split('/** Set the sharp status',1)[0]).strip()
curve=(three/'src/extras/curves/CatmullRomCurve3.js').read_text(encoding='utf8')
assert 'tension * ( x2 - x0 )' in curve and 'intPoint = l - 2' in curve
assert 'i_profile == profile_point_num - 1' in fragment
# Independently translate the donor loop body into a temporary C# oracle for open paths.
cs=fragment.replace('const int ','int ').replace('const bool ','bool ').replace('int2 &edge','int[] edge')
cs=cs.replace('MutableSpan<int2>','int[][]').replace('MutableSpan<int>','int[]')
cs=re.sub(r'for \(int (\w+) : IndexRange\(([^)]+)\)\)',r'for(int \1=0;\1<\2;\1++)',cs)
cs=cs.replace('curves::segments_num','segments').replace('segments_num_no_duplicate_edge','segments')
wrapper="""using System;
class Oracle {
 static int segments(int n,bool closed){return closed?n:n-1;}
 """+cs+"""
 static void Main(){
 foreach(int n in new int[]{3,7,13,25,49,97})
 foreach(int p in new int[]{3,4,5,6,8,12,16})
 foreach(bool cap in new bool[]{false,true}){
 int count=(n-1)*p*4+(cap?2*p:0);
 var edges=new int[n*p*2][];
 for(int i=0;i<edges.Length;i++)edges[i]=new int[2];
 var corners=new int[count];
 fill_mesh_topology(0,0,0,0,n,p,false,true,cap,edges,corners,new int[n*p+3],new int[n*p+3]);
 Console.WriteLine(n+" "+p+" "+(cap?1:0)+" "+String.Join(",",corners));
 }
 }
}"""
wrapper=wrapper.replace('corners,new int[n*p+3]','corners,new int[count]')
loader=importlib.util.spec_from_file_location('pmc_core',compiler)
pmc=importlib.util.module_from_spec(loader)
sys.modules[loader.name]=pmc
loader.loader.exec_module(pmc)
# Bounded scalar abstraction. Continuous interpolation stays with the receiver.
model="""def wrap(index, size):
    if index == size - 1:
        return 0
    return index + 1
def span(index, size):
    if index == size - 1:
        return size - 2
    return index
def delta(a, b):
    return b - a
"""
reckons=[]
js=[]
tests=[]
for name in ['wrap','span','delta']:
    result=pmc.lower(pmc.function(pmc.parse(model),name),['Number','Number'])
    row=result['reckons'][0].replace('pmc_result0',name)
    expr=row.split(' = ')[1]
    assert re.fullmatch(r'[p0-9 (),=+choes\-]+',expr),expr
    reckons.append(row)
    js.append('function '+name+'(p0,p1){return '+expr+';}')
    for n in [3,6,9]:
        for i in range(n):
            tests.append((name,i,n,{'wrap':(i+1)%n,'span':min(i,n-2),'delta':n-i}[name]))
facets=[f'facet gate.n{i} : Number = {fn}({a}, {b})' for i,(fn,a,b,v) in enumerate(tests)]
rcl='\n'.join(['reality Curve {',*reckons,*facets,'}',''])
with tempfile.TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    (tmp/'oracle.cs').write_text(wrapper)
    subprocess.run([csc,'/nologo','oracle.cs'],cwd=tmp,check=True)
    rows=subprocess.check_output([tmp/'oracle.exe'],text=True)
    assert len(rows.splitlines())==84
    (here/'topology.json').write_text(json.dumps([dict(n=int(n),p=int(p),cap=int(c),hash=hashlib.sha256(nums.encode()).hexdigest()) for n,p,c,nums in (row.split() for row in rows.splitlines())]))
    file=tmp/'curve.rcl'
    file.write_bytes(rcl.encode())
    image=file.with_suffix('.rbc')
    subprocess.run([rt/'native/rclc.exe',rt/'selfhost/compiler.rbc',file,image],check=True,stdout=subprocess.PIPE)
    run=json.loads(subprocess.check_output([rt/'native/rclvm.exe',image]))
    assert all(run['state'][f'gate.n{i}']==v for i,(_,_,_,v) in enumerate(tests))
(here/'curve.rcl').write_bytes(rcl.encode())
(web/'curve-gates.js').write_bytes(('// Generated from PMC reckons\n(()=>{\nconst choose=(ok,a,b)=>ok?a:b;\n'+'\n'.join(js)+'\nglobalThis.CurveGates={wrap,span,delta};\n})();\n').encode())
receipt=dict(blender='v4.3.0 fill_mesh_topology, C# test adapter',fragmentSHA256=hashlib.sha256(fragment.encode()).hexdigest(),threeSHA256=hashlib.sha256(curve.encode()).hexdigest(),nativeCases=len(tests),reckons=reckons)
(here/'curve-receipt.json').write_text(json.dumps(receipt,indent=2))
print(receipt)
