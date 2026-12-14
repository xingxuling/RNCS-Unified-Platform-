/* Select a sampled triangle mesh against independent, deterministic off-grid
   observations. Error is in the same vertical units as the requested surface. */
(function(scope) {
  "use strict";
  function select({height,extent=90,errorGoal=.28,triangleBudget=18000,probeCount=769}) {
    if(typeof height!=="function" || !Number.isFinite(extent) || extent<=0 ||
       !Number.isFinite(errorGoal) || errorGoal<0 || !Number.isInteger(triangleBudget) ||
       triangleBudget<2 || !Number.isInteger(probeCount) || probeCount<2) {
      throw new RangeError("Invalid terrain reconstruction budget or surface");
    }
    const coordinate = u => (u*2-1)*extent;
    const sample=(x,y)=>{
      const h=height(coordinate(x),coordinate(y));
      if(!Number.isFinite(h)) throw new RangeError("Nonfinite terrain observation");
      return h;
    };
    const probes=[];
    for(let i=0;i<probeCount;i++) {
      const x=((i+.37)*.7548776662466927)%1, y=((i+.69)*.5698402909980532)%1;
      probes.push([x,y,sample(x,y)]);
    }
    const cap=Math.min(112,Math.floor(Math.sqrt(triangleBudget/2)));
    const candidates=[...new Set([30,40,54,68,80,96,112,cap].filter(v=>v<=cap))].sort((a,b)=>a-b);
    const alternatives=[];
    for(const segments of candidates) {
      const cache=new Map(), stride=segments+1;
      function corner(x,y) {
        const key=y*stride+x;
        if(!cache.has(key)) cache.set(key,sample(x/segments,y/segments));
        return cache.get(key);
      }
      let mse=0,max=0;
      for(const [x,y,value] of probes) {
        const gx=x*segments,gy=y*segments,ix=Math.floor(gx),iy=Math.floor(gy),u=gx-ix,v=gy-iy;
        const b=corner(ix+1,iy),c=corner(ix,iy+1);
        const approx=u+v<=1 ? (1-u-v)*corner(ix,iy)+u*b+v*c :
          (u+v-1)*corner(ix+1,iy+1)+(1-v)*b+(1-u)*c;
        const d=Math.abs(value-approx); mse+=d*d;max=Math.max(max,d);
      }
      const rms=Math.sqrt(mse/probes.length);
      alternatives.push({segments,rms,max,triangles:2*segments**2,met:rms<=errorGoal,
        sampledCorners:cache.size});
    }
    const picked=alternatives.find(a=>a.met)||alternatives.reduce((a,b)=>a.rms<=b.rms?a:b);
    return {...picked,probes:probes.length,errorGoal,triangleBudget,alternatives};
  }
  const api={select};
  if(typeof module==="object" && module.exports) module.exports=api;
  scope.RNCSGeometry=api;
})(globalThis);
