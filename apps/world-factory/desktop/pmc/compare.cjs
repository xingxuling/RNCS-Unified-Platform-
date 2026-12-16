const assert=require('node:assert/strict');
const T=require(require('node:path').resolve(process.argv[2]));
const hash=require('node:crypto').createHash;
require('../../web/curve-gates.js');
require('../../web/sweep.js');
const {sample,topology,sweep}=globalThis.RNCSCurve;
const cases=require('./topology.json');
assert.equal(cases.length,84);
for(const {n,p,cap,hash:ref} of cases){
    assert.equal(hash('sha256').update(topology(n,p,cap).join(',')).digest('hex'),ref);
}
let error=0,points=0,triangles=0;
for(let i=0;i<32;i++){
    const path=Array.from({length:i%9+3},(_,k)=>[k,Math.sin(k+i)*3,Math.cos(2*k+i)]);
    for(const tension of [.25,.5,.8]){
        const oracle=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'catmullrom',tension);
        for(let j=0;j<=128;j++){
            const pos=sample(path,j/128,tension);
            error=Math.max(error,oracle.getPoint(j/128).distanceTo(new T.Vector3(...pos)));
            points++;
        }
        const mesh={data:[]};
        sweep(mesh,path,.04,[1,1,1],{tension});
        const v=i=>new T.Vector3().fromArray(mesh.data,i);
        for(let j=0;j<mesh.data.length;j+=36){
            const face=v(j+12).sub(v(j)).cross(v(j+24).sub(v(j)));
            assert.ok(face.dot(v(j+3))>0);
            triangles++;
        }
    }
}
assert.ok(error<1e-10);
console.log(JSON.stringify({blenderTopologyCases:cases.length,threePoints:points,error,triangles}));
