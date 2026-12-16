// Generated from PMC reckons
(()=>{
const choose=(ok,a,b)=>ok?a:b;
function wrap(p0,p1){return choose((p0 == (p1 - 1)), 0, (p0 + 1));}
function span(p0,p1){return choose((p0 == (p1 - 1)), (p1 - 2), p0);}
function delta(p0,p1){return (p1 - p0);}
globalThis.CurveGates={wrap,span,delta};
})();
