'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
for(const name of ['kernel','geometry_inverse','regions','visibility-gates','visibility','curve-gates','level-gate','levels','sweep','stream-gates','stream','world-pages','landscape'])require('../web/'+name+'.js');
const api=RNCSStream,Mesh=RNCSLandscape.Mesh;
function build(file,rx,rz){
    const m=require('./compiler.cjs').compile(require('../examples/'+file+'.json'));
    const area=RNCSRegions.describe(m.seed,m.theme,rx,rz,m);
    const w=RNCSRoot.createWorld(RNCSRoot.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints}).engine);
    w.manifest=m;w.habitat=m.habitat;
    return RNCSLandscape.build(w,area.seed,m.theme,area,m.scene,m.appearance);
}
assert.throws(()=>api.solve(2097152),/cannot fit/);
assert.equal(api.solve(0,2097152,166000,3).radius,1);
assert.equal(api.solve(0,2097152,166000,2).radius,0);
const results=[];
for(const [file,rx,rz] of [['00-storm',0,0],['00-storm',-1,0],['06-phase-orbit',0,0]]){
    const land=build(file,rx,rz),root=api.root(land,Mesh);
    const ids=root.groups.flatMap(g=>g.list.map(p=>p.id));
    assert.ok(ids.length>0);assert.equal(new Set(ids).size,ids.length);
    for(const g of root.groups)for(const p of g.list)assert.equal(api.cell(p.z)*12+api.cell(p.x),g.key);
    const reference=new Map();
    for(const c of root.cells.filter(c=>c.groups.length).reverse()){
        const page=api.detail(c,land.orbital,Mesh);
        assert.ok(page.vertices.every(Number.isFinite));
        reference.set(c.key,hash(page.vertices));
    }
    const route=[[0,0],[82,82],[-89,-89],[-15.01,0],[-15,0],[0,0]];
    let buffer;
    const stream=api.create(land,Mesh,(off,data,size)=>{
        if(size)buffer=new Uint8Array(size);
        assert.ok(off+data.byteLength<=buffer.length);
        buffer.set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength),off);
    });
    const view=(eye)=>{
        const ranges=stream.select(eye,null,1300,'main');
        assert.equal(stream.stats.main.fine+stream.stats.main.coarse,root.groups.length);
        const h=crypto.createHash('sha256');
        for(const {start,end} of ranges){
            assert.ok(start>=0&&end*48<=buffer.length&&start<end);
            h.update(buffer.subarray(start*48,end*48));
        }
        return h.digest('hex');
    };
    let initial,final,max=0,fallback=0;
    for(const [x,z] of route){
        const eye=[x,2,z];
        for(let i=0;i<10;i++){
            stream.update(eye);
            assert.ok(stream.stats.bytes<=2097152);
            assert.ok(stream.stats.resident<=25&&stream.stats.uploaded<=3);
            max=Math.max(max,stream.stats.resident);
            final=view(eye);
            fallback=Math.max(fallback,stream.stats.main.waiting);
        }
        assert.equal(stream.stats.pending,0);
        initial??=final;
    }
    assert.equal(initial,final);
    assert.ok(stream.stats.evictions>0&&fallback>0);
    assert.equal(hash(api.root(land,Mesh).vertices),hash(root.vertices));
    for(const c of root.cells)if(reference.has(c.key))assert.equal(hash(api.detail(c,land.orbital,Mesh).vertices),reference.get(c.key));
    results.push({file,rx,rz,orbital:land.orbital,max,fallback,replay:final,...stream.stats});
}
assert.equal(results[2].orbital,true);
console.log(JSON.stringify(results));
