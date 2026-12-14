/* Fictional passive two-component calorimetry and stoichiometric extent. Units are game units.
 * Persistent sufficient statistics are component amounts (a,b) and total enthalpy H.
 * Equal-unit-mass A <-> B conserves a+b. H includes formation, sensible and latent terms.
 */
(function(host,build) {
  'use strict';
  const api=build();
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  if(host) host.RNCSMatter=api;
})(typeof globalThis!=='undefined'?globalThis:this,function() {
  'use strict';
  const finite=Number.isFinite;
  function member(formation,solidHeat,liquidHeat,melt,latent) {
    return Object.freeze({formation,solidHeat,liquidHeat,melt,latent});
  }
  function define(a,b) {
    for (const p of [a,b]) {
      if (!p || !Object.values(p).every(finite) || !finite(p.formation) ||
          ![p.solidHeat,p.liquidHeat,p.melt,p.latent].every(v=>finite(v)&&v>0))
        throw new TypeError('Invalid passive constitutive coefficients');
    }
    return Object.freeze({a:member(a.formation,a.solidHeat,a.liquidHeat,a.melt,a.latent),
      b:member(b.formation,b.solidHeat,b.liquidHeat,b.melt,b.latent)});
  }
  const laws=Object.freeze({
    cultivation:define(member(1,1.5,1.1,3,4),member(3,1.3,2.1,7,5)),
    orbital:define(member(3,2.2,1.7,5,7),member(.6,2.5,1.4,10,3.5))
  });
  function components(a,b) {
    if (!finite(a)||!finite(b)||a<0||b<0||!(a+b>0)||!finite(a+b)) throw new RangeError('Invalid component amounts');
  }
  const ground=(law,a,b)=>a*law.a.formation+b*law.b.formation;
  function check(law,s) {
    if (!s) throw new TypeError('Missing material state');
    components(s.a,s.b);
    if (!finite(s.H)||s.H<ground(law,s.a,s.b)-roundoff(s.H))
      throw new RangeError('Enthalpy below attainable ground state');
  }
  const roundoff=x=>Number.EPSILON*64*Math.max(1,Math.abs(x));
  // Per unit amount, enthalpy has a closed interval at its melt temperature.
  function unit(p,T) {
    const sensible=p.solidHeat*Math.min(T,p.melt)+p.liquidHeat*Math.max(0,T-p.melt);
    const low=p.formation+sensible+(T>p.melt?p.latent:0);
    return [low,low+(T===p.melt?p.latent:0)];
  }
  function inverseTemperature(law,a,b,T) {
    components(a,b);
    if (!finite(T)||T<0) return {ok:false,reason:'temperature-outside-domain'};
    const A=unit(law.a,T),B=unit(law.b,T);
    const minH=a*A[0]+b*B[0],maxH=a*A[1]+b*B[1];
    return {ok:true,minH,maxH,ambiguous:maxH>minH};
  }
  function fromTemperature(law,a,b,T,f=0) {
    const range=inverseTemperature(law,a,b,T);
    if (!range.ok || !finite(f) || f<0 || f>1) throw new RangeError('Invalid thermal initialization');
    return {a,b,H:range.minH+(range.maxH-range.minH)*f};
  }
  function inspect(law,s) {
    check(law,s);
    const entries=[[s.a,law.a],[s.b,law.b]].filter(([amount])=>amount>0);
    const thresholds=[...new Set(entries.map(([,p])=>p.melt))].sort((x,y)=>x-y);
    let T=0,H=ground(law,s.a,s.b),plateauFraction=0;
    let slope=entries.reduce((sum,[amount,p])=>sum+amount*p.solidHeat,0);
    let resolved=false;
    for (const next of thresholds) {
      const lower=H+slope*(next-T);
      if(s.H<lower-roundoff(lower)) {T+=(s.H-H)/slope;resolved=true;break;}
      const changing=entries.filter(([,p])=>p.melt===next);
      const capacity=changing.reduce((sum,[amount,p])=>sum+amount*p.latent,0);
      T=next;
      if(s.H<=lower+capacity+roundoff(lower+capacity)) {
        plateauFraction=Math.min(1,Math.max(0,(s.H-lower)/capacity));resolved=true;break;
      }
      H=lower+capacity;
      slope+=changing.reduce((sum,[amount,p])=>sum+amount*(p.liquidHeat-p.solidHeat),0);
    }
    if (!resolved) T+=(s.H-H)/slope;
    T=Math.max(T,0);
    const phase=p=>T>p.melt?1:T<p.melt?0:plateauFraction;
    const phaseA=s.a?phase(law.a):0,phaseB=s.b?phase(law.b):0;
    const chemical=ground(law,s.a,s.b);
    const sensible=entries.reduce((sum,[amount,p])=>sum+amount*(p.solidHeat*Math.min(T,p.melt)+p.liquidHeat*Math.max(0,T-p.melt)),0);
    const latent=s.a*phaseA*law.a.latent+s.b*phaseB*law.b.latent;
    return {temperature:T,phaseA,phaseB,liquidFraction:(s.a*phaseA+s.b*phaseB)/(s.a+s.b),
      chemical,sensible,latent,allocation:law.a.melt===law.b.melt?'equal melt fraction at coincident plateaus':'distinct component plateaus'};
  }
  // Intersect [lo,hi] with offset+slope*extent <= 0.
  function restrict(interval,offset,slope) {
    if (slope>0) interval[1]=Math.min(interval[1],-offset/slope);
    else if (slope<0) interval[0]=Math.max(interval[0],-offset/slope);
    else if (offset>roundoff(offset)) interval[0]=Infinity;
  }
  function reactionInterval(law,s) {
    check(law,s);
    const interval=[-s.b,s.a];
    restrict(interval,ground(law,s.a,s.b)-s.H,law.b.formation-law.a.formation);
    return interval;
  }
  function react(law,s,extent) {
    const feasible=reactionInterval(law,s);
    if (!finite(extent) || extent<feasible[0]-roundoff(feasible[0]) || extent>feasible[1]+roundoff(feasible[1]))
      return {ok:false,reason:'extent-outside-material-or-energy-budget',feasible};
    const used=Math.max(feasible[0],Math.min(feasible[1],extent));
    const state={a:s.a-used,b:s.b+used,H:s.H};
    return {ok:true,state,extent:used,feasible,observation:inspect(law,state)};
  }
  function inverseReaction(law,s,T) {
    const range=reactionInterval(law,s);
    if (!finite(T)||T<0) return {ok:false,reason:'temperature-outside-domain'};
    const A=unit(law.a,T),B=unit(law.b,T);
    // phi_low(T,a-x,b+x) <= H <= phi_high(T,a-x,b+x).
    restrict(range,s.a*A[0]+s.b*B[0]-s.H,B[0]-A[0]);
    restrict(range,s.H-s.a*A[1]-s.b*B[1],A[1]-B[1]);
    if (!finite(range[0]) || !finite(range[1]) || range[0]>range[1]+roundoff(range[0])+roundoff(range[1]))
      return {ok:false,reason:'no-extent-attains-requested-temperature',target:T};
    if (range[0]>range[1]) range[0]=range[1]=(range[0]+range[1])/2;
    return {ok:true,extent:range,ambiguous:range[1]-range[0]>roundoff(range[1]),target:T};
  }
  function addHeat(law,s,Q) {
    check(law,s);
    if (!finite(Q)||!finite(s.H+Q)||s.H+Q<ground(law,s.a,s.b))
      return {ok:false,reason:'unavailable-enthalpy',minimumQ:ground(law,s.a,s.b)-s.H};
    const state={a:s.a,b:s.b,H:s.H+Q};
    return {ok:true,state,observation:inspect(law,state),externalHeat:Q};
  }
  // Invert the aggregate state to its equilibrium T. Split total enthalpy while preserving
  // species at each site. At a plateau several partitions can satisfy the equilibrium condition;
  // retain the one requiring the least transfer from the original left site.
  function exchange(law,left,right,fraction=1) {
    check(law,left);check(law,right);
    if (!finite(fraction)||fraction<0||fraction>1) return {ok:false,reason:'invalid-contact-fraction'};
    const combined={a:left.a+right.a,b:left.b+right.b,H:left.H+right.H};
    const T=inspect(law,combined).temperature;
    const l=inverseTemperature(law,left.a,left.b,T),r=inverseTemperature(law,right.a,right.b,T);
    let lo=Math.max(l.minH,combined.H-r.maxH),hi=Math.min(l.maxH,combined.H-r.minH);
    if (lo>hi) {
      if (lo-hi>roundoff(combined.H)) return {ok:false,reason:'inconsistent-contact-interval'};
      lo=hi=(lo+hi)*.5;
    }
    const target=Math.max(lo,Math.min(hi,left.H));
    const transfer=(target-left.H)*fraction;
    return {ok:true,left:{...left,H:left.H+transfer},right:{...right,H:right.H-transfer},
      transferToLeft:transfer,equilibriumTemperature:T,equilibriumLeftH:[lo,hi]};
  }
  return {laws,define,fromTemperature,inspect,react,addHeat,reactionInterval,inverseTemperature,inverseReaction,exchange};
});
