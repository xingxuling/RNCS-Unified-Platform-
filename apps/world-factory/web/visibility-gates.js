// Generated from PMC scalar reckons.
(()=>{
const choose=(c,a,b)=>c?a:b;
function support(p0,p1,p2){return choose((p0 > 0), p1, p2);}
function reject(p0){return (p0 < 0);}
globalThis.RNCSGates={support,reject};
})();
