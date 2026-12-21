// PMC-lowered scalar gates from the TaoWind Triad experiment.
const choose=(c,a,b)=>c?a:b;
export function lift(p0,p1){return choose((p0 >= p1), 0, (p1 - p0))}
export function capture(p0,p1){return choose((p0 == 1), p1, 1)}
