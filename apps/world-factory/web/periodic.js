/* Learn passive periodic couplings from impulse responses. RNCSRoot supplies
   the stationary inverse for each observed source cell. Wrapped coordinates
   identify a finite torus. Optional anchored seams retain the grid origin. */
(function (scope) {
  "use strict";
  const root = typeof module === "object" && module.exports ? require("./kernel.js") : scope.RNCSRoot;
  const schema = "rncs.periodic-passive/1";
  const wrap = (v, n) => ((v % n) + n) % n;
  const tapKey = (dx, dy) => dx + "," + dy;
  const byteCount = value => new TextEncoder().encode(JSON.stringify(value)).byteLength;
  const distance = (a,b) => {
    const d = new Map(a.map(t => [tapKey(t.dx,t.dy), t.weight]));
    for (const t of b) {
      const key = tapKey(t.dx,t.dy);
      d.set(key,(d.get(key) || 0) - t.weight);
    }
    let l1 = 0;
    for(const v of d.values()) l1 += Math.abs(v);
    return l1;
  };

  function materialize(template, samples, noise) {
    const seen = new Set();
    return samples.map(row => {
      const n = template.size;
      if (!row || !Number.isInteger(row.x) || !Number.isInteger(row.y) ||
          row.x<0 || row.x>=n || row.y<0 || row.y>=n ||
          !Number.isFinite(row.amplitude) || row.amplitude<=0) throw new RangeError("Invalid impulse position or amplitude");
      const key = tapKey(row.x,row.y);
      if (seen.has(key)) throw new RangeError("Impulse sites must be distinct within each partition");
      seen.add(key);
      const result = root.inferImpulse(template,row.trace,{x:row.x,y:row.y,amplitude:row.amplitude,noise});
      if (!result.ok) throw new RangeError(result.inverse.reason);
      return {x:row.x,y:row.y,taps:result.engine.taps,discardedL1:result.inverse.discardedL1,
        trace:row.trace,amplitude:row.amplitude};
    });
  }

  function makeCandidate(size,px,py,rows,tolerance) {
    const table = new Array(px*py);
    for (const row of rows) {
      const i = (row.y % py)*px + row.x % px;
      if (!table[i]) table[i] = row;
      const l1 = distance(row.taps,table[i].taps) + row.discardedL1;
      if(l1>tolerance) return {px,py,status:"contradiction",witness:{x:row.x,y:row.y,
        reference:[table[i].x,table[i].y],l1}};
    }
    for(let i=0;i<table.length;i++) if(!table[i]) return {px,py,status:"unobserved-class",unseen:i};
    // Only identical measured laws share storage. Near matches keep their own record.
    const motifs=[], motifOf=[];
    for(const row of table) {
      let index=motifs.findIndex(law => distance(law,row.taps)===0);
      if(index<0) { index=motifs.length; motifs.push(row.taps); }
      motifOf.push(index);
    }
    const boundaryPhase=(size%px || size%py)?"anchored-seam":"periodic";
    const engine={schema,size,px,py,boundaryPhase,motifOf,motifs};
    let termsPerTick=0;
    for(let y=0;y<py;y++) for(let x=0;x<px;x++)
      termsPerTick+=Math.ceil((size-x)/px)*Math.ceil((size-y)/py)*motifs[motifOf[y*px+x]].length;
    return {px,py,status:"candidate",engine,lawBytes:byteCount(engine),
      termsPerTick};
  }

  function check(engine) {
    if(!engine || engine.schema !== schema) throw new RangeError("Unknown periodic law");
    const {size:n,px,py,motifOf,motifs}=engine;
    if(!Number.isInteger(n)||n<4||n>256 || ![px,py].every(v=>Number.isInteger(v)&&v>=1&&v<=Math.min(8,n)) ||
       engine.boundaryPhase!==((n%px || n%py)?"anchored-seam":"periodic") ||
       !Array.isArray(motifOf)||motifOf.length!==px*py||!Array.isArray(motifs)||motifs.length<1||
       motifs.length>motifOf.length|| !motifOf.every(v=>Number.isInteger(v)&&v>=0&&v<motifs.length))
      throw new RangeError("Invalid periodic law dimensions or motifs");
    for(const law of motifs) {
      if(!Array.isArray(law)||law.length>n*n) throw new RangeError("Invalid periodic coupling motif");
      const occupied=new Set();
      let total=0;
      for(const t of law) {
        if(!t || !Number.isInteger(t.dx)|| !Number.isInteger(t.dy)||Math.abs(t.dx)>=n||Math.abs(t.dy)>=n||
           !Number.isFinite(t.weight)||t.weight<=0) throw new RangeError("Invalid periodic coupling tap");
        const key=tapKey(wrap(t.dx,n),wrap(t.dy,n));
        if(occupied.has(key)) throw new RangeError("Repeated periodic coupling tap");
        occupied.add(key); total+=t.weight;
      }
      if(total>1+1e-11) throw new RangeError("Passive motif exceeds unit mass");
    }
    return engine;
  }

  function emitSource(engine) {
    check(engine);
    const {size:n,px,py,motifs,motifOf}=engine;
    const lines = ["function generatedPeriodicStep(src,out) {",
      "  if(src.length !== "+n*n+" || out.length !== "+n*n+" || src === out) throw new RangeError('distinct field buffers required');",
      "  out.fill(0);", "  const table = "+JSON.stringify(motifOf)+";",
      "  for(let y=0;y<"+n+";y++) for(let x=0;x<"+n+";x++) {",
      "    const value=src[y*"+n+"+x];", "    switch(table[(y%"+py+")*"+px+"+x%"+px+"]) {"];
    motifs.forEach((law,index)=>{
      lines.push("      case "+index+":");
      for (const t of law) {
        const rx=wrap(t.dx,n),ry=wrap(t.dy,n);
        const position="((y+"+ry+")%"+n+")*"+n+"+(x+"+rx+")%"+n;
        lines.push("        out["+position+"] += value*"+String(t.weight)+";");
      }
      lines.push("        break;");
    });
    lines.push("    }","  }","  return out;","}");
    return lines.join("\n");
  }

  function project(engine, row) {
    const {size:n,px,py}=engine;
    const out = new Float64Array(n*n);
    for(const tap of engine.motifs[engine.motifOf[(row.y%py)*px+row.x%px]])
      out[wrap(row.y+tap.dy,n)*n+wrap(row.x+tap.dx,n)] += tap.weight;
    let l1=0;
    for(let i=0;i<out.length;i++) l1 += Math.abs(out[i]-row.trace[i]/row.amplitude);
    return l1;
  }

  function infer(template, calibration, holdout, opts={}) {
    root.validateEngine(template);
    const maxPeriod=opts.maxPeriod ?? 4, tolerance=opts.tolerance ?? 1e-8, noise=opts.noise ?? 1e-11;
    if (!Number.isInteger(maxPeriod)||maxPeriod<1||maxPeriod>8 ||
        !Number.isFinite(tolerance)||tolerance<0||!Number.isFinite(noise)||noise<0)
      throw new RangeError("Invalid periodic search constraints");
    if(!Array.isArray(calibration)||!Array.isArray(holdout)||!calibration.length||!holdout.length)
      return {ok:false,reason:"calibration-and-held-out-observations-required"};
    let training,sealed;
    try { training=materialize(template,calibration,noise); sealed=materialize(template,holdout,noise); }
    catch(e) { return {ok:false,reason:e.message}; }
    const trainSites = new Set(training.map(r=>tapKey(r.x,r.y)));
    if(sealed.some(r=>trainSites.has(tapKey(r.x,r.y)))) return {ok:false,reason:"held-out-sites-overlap-calibration"};
    const periods=Array.from({length:Math.min(template.size,maxPeriod)},(_,i)=>i+1)
      .filter(v=>template.size%v===0 || opts.allowAnchoredSeam===true);
    const candidates=[];
    for(const px of periods) for(const py of periods)
      candidates.push(makeCandidate(template.size,px,py,training,tolerance));
    const admissible=candidates.filter(c=>c.engine).sort((a,b)=>a.lawBytes-b.lawBytes || a.termsPerTick-b.termsPerTick || a.px*a.py-b.px*b.py || a.px-b.px);
    const reports=candidates.map(({engine,...evidence})=>evidence);
    if(!admissible.length) return {ok:false,reason:"no-covered-consistent-period",candidates:reports};
    const chosen=admissible[0], tested=sealed.map(row=>({x:row.x,y:row.y,l1:project(chosen.engine,row)}));
    const coverage = new Set(sealed.map(r=>(r.x%chosen.px)+","+r.y%chosen.py));
    if (coverage.size<chosen.px*chosen.py) return {ok:false,reason:"held-out-sites-miss-residue-classes",
      tested,selected:[chosen.px,chosen.py],candidates:reports};
    if(tested.some(r=>r.l1>tolerance)) return {ok:false,reason:"held-out-prediction-failed",tested,
      selected:[chosen.px,chosen.py],candidates:reports};
    return {ok:true,engine:chosen.engine,candidates:reports,calibrationSites:training.length,
      heldout:tested,termsPerTick:chosen.termsPerTick,descriptionBytes:chosen.lawBytes,
      scope:"Passive, linear, time-invariant transport with spatial coefficients indexed by residues on the stated grid. An anchored seam retains the coordinate origin. Equivalence checked at supplied held-out sites."};
  }

  const api={infer,emitSource,check};
  if(typeof module==="object" && module.exports) module.exports=api;
  scope.RNCSPeriodic=api;
})(globalThis);

