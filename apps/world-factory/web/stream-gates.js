// Generated from PMC stream.rcl
(()=>{const choose=(c,a,b)=>c?a:b;
const accept=(p0,p1)=>(p0 < p1);
const inside=(p0,p1)=>choose((p0 < 0), false, (p0 < p1));
const visit=(p0,p1,p2,p3)=>choose((p0 <= p2), (p1 >= p3), false);
const tier=(p0,p1,p2,p3,p4)=>choose((p0 >= p2), 2, choose((p0 >= p1), choose((p3 == 2), choose((p0 >= p4), 2, 1), 1), 0));
const fits=(p0,p1,p2)=>((p0 + p1) <= p2);
globalThis.StreamGates={accept,inside,visit,tier,fits};})();
