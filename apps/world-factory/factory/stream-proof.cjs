'use strict';
const crypto=require('node:crypto');
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
function proof(manifest,center,world){
    for(const name of ['geometry_inverse','regions','visibility-gates','visibility','curve-gates','level-gate','levels','sweep','stream-gates','stream','world-pages','landscape'])require('../web/'+name+'.js');
    const w={...world,manifest,habitat:manifest.habitat||null};
    const land=RNCSLandscape.build(w,center.seed,manifest.theme,center,manifest.scene,manifest.appearance);
    if(manifest.habitat){
        land.habitat=manifest.habitat;
        require('../web/habitat.js').build(manifest.habitat,land);
    }
    const surfaces=land.mesh.pages;
    const layout=RNCSWorldPages.plan(surfaces);
    const geometry=surfaces.map(p=>({kind:p.kind,cell:p.cell,root:digest(p.base),detail:digest(p.detail)}));
    const {root,detail}=RNCSStream;
    const base=root(land,RNCSLandscape.Mesh);
    const plan=base.plan;
    const pages=base.cells.filter(c=>c.groups.length).map(c=>{
        const geometry=detail(c,land.orbital,RNCSLandscape.Mesh).vertices;
        if(!geometry.every(Number.isFinite)||geometry.byteLength>plan.pageBytes)throw Error('Invalid streamed geometry');
        return {cell:c.key,bytes:geometry.byteLength,sha256:digest(geometry)};
    });
    return {schema:'rncs.stream/2',layout,geometry,world:manifest.id,sector:center.key,
        scope:'center sector surface and decorative layers, not total renderer memory',
        plan,points:base.points,clusters:base.groups.length,rootSHA256:digest(base.vertices),pages,
        fullDetailBytes:pages.reduce((sum,p)=>sum+p.bytes,0)};
}
module.exports={proof};
