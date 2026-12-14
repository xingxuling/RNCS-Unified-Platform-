/* RNCS bounded spatial coupling family. Runs in a browser and in Node without dependencies. */
(function (host, build) {
  'use strict';
  const api = build();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (host) host.RNCSRoot = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 'rncs.spatial-coupling/1';
  const EPS = 1e-11;
  const DIRECTIONS = [];
  for (let y = -1; y <= 1; y++) {
    for (let x = -1; x <= 1; x++) if (x || y) DIRECTIONS.push([x, y]);
  }
  // These are observable experience targets. The inverse searches the same law family for both.
  const EXPERIENCES = {
    cultivation: { spread: .375, retention: .99, driftX: 0, driftY: 0 },
    orbital: { spread: .75, retention: .985, driftX: 1, driftY: .5 }
  };
  const METRICS = ['spread', 'retention', 'driftX', 'driftY'];
  const mod = (v, n) => ((v % n) + n) % n;
  const finite = Number.isFinite;
  const location = (x, y) => x + ',' + y;
  const failed = (reason, extra) => ({ ok: false, engine: null, inverse: Object.assign({status:'failed', reason}, extra) });

  function footprint(taps) {
    return taps.filter(t => t.dx || t.dy).map(t => location(t.dx,t.dy)).join(';');
  }
  function tapOrder(a, b) {
    return a.dy - b.dy || a.dx - b.dx;
  }
  function normalize(taps) {
    const sums = new Map();
    for (const t of taps) {
      const key = location(t.dx, t.dy);
      sums.set(key, (sums.get(key) || 0) + t.weight);
    }
    const result = [];
    for (const [key, weight] of sums) {
      if (weight === 0) continue;
      const [dx,dy] = key.split(',').map(Number);
      result.push({dx,dy,weight});
    }
    return result.sort(tapOrder);
  }
  function response(taps) {
    let retention = 0, moved = 0, firstX = 0, firstY = 0;
    for (const {dx,dy,weight} of taps) {
      retention += weight;
      if (dx || dy) {
        moved += weight;
        firstX += dx * weight;
        firstY += dy * weight;
      }
    }
    return { spread: retention ? moved/retention : 0, retention,
      driftX: moved ? firstX/moved : 0, driftY: moved ? firstY/moved : 0,
      driftIdentifiable: moved > 0, spreadIdentifiable: retention > 0 };
  }
  function digest(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i),16777619);
    return (h >>> 0).toString(16).padStart(8, '0');
  }
  function engineFrom(taps, parameters, target, provenance) {
    const {size, seed, theme} = parameters;
    const canonical = normalize(taps);
    const id = digest(JSON.stringify([VERSION,size,seed,theme,canonical]));
    return {schema:VERSION,id:'RC-'+id, size,seed,theme, boundary:'torus',
      target:{...target}, response:response(canonical), taps:canonical,
      topology:footprint(canonical), provenance,
      cost:{taps:canonical.length, readsPerTick:canonical.length*size*size,
        multiplicationsPerTick:canonical.filter(t=>t.weight!==1).length*size*size,
        additionsPerTick:Math.max(0,canonical.length-1)*size*size,
        lawDescriptionBytes:JSON.stringify(canonical).length} };
  }
  function validateEngine(e) {
    if (!e || e.schema !== VERSION || e.boundary !== 'torus' || !Number.isInteger(e.seed)
        || !Number.isInteger(e.size) || e.size < 4 || e.size > 256
        || !Object.hasOwn(EXPERIENCES,e.theme) || !Array.isArray(e.taps) || e.taps.length>e.size**2)
      throw new TypeError('Invalid RNCS engine descriptor');
    const support = new Set();
    let mass=0;
    for (const t of e.taps) {
      if (!t || !Number.isInteger(t.dx) || !Number.isInteger(t.dy)
          || Math.abs(t.dx)>e.size || Math.abs(t.dy)>e.size || !finite(t.weight) || t.weight<=0)
        throw new TypeError('Invalid coupling weight/displacement');
      const k=location(mod(t.dx,e.size),mod(t.dy,e.size));
      if (support.has(k)) throw new TypeError('Aliased torus support must be normalized');
      support.add(k);
      mass+=t.weight;
    }
    if (!finite(mass) || mass>1+EPS) throw new RangeError('Passive coupling requires total weight <= 1');
    return e;
  }

  function generate(input = {}) {
    const theme = input.theme ?? 'cultivation', size = input.size ?? 32, seed = input.seed ?? 1;
    if (!Object.hasOwn(EXPERIENCES,theme) || !Number.isInteger(size) || size<4 || size>256
        || !Number.isSafeInteger(seed)) return failed('unsupported-theme-size-or-seed');
    const request = input.target ?? {};
    if (!request || typeof request !== 'object' || Array.isArray(request)
        || Object.keys(request).some(k=>!METRICS.includes(k))) return failed('unknown-target-observable');
    const target = {...EXPERIENCES[theme], ...request};
    const c = input.constraints ?? {};
    if (typeof c!=='object' || Array.isArray(c) || Object.keys(c).some(k=>!['denominator','maxNeighbors','minRank','maxError','maxReads','allowedDirections'].includes(k)))
      return failed('unknown-constraint');
    const denominator = c.denominator ?? 4, maxNeighbors = c.maxNeighbors ?? 4;
    const minRank = c.minRank ?? ((target.spread === 0 || target.retention === 0) ? 0 : 2);
    const maxError = c.maxError ?? .05;
    const maxReads = c.maxReads ?? Infinity;
    if (!Number.isInteger(denominator) || denominator<1 || denominator>8 ||
        !Number.isInteger(maxNeighbors) || maxNeighbors<0 || maxNeighbors>8 ||
        !Number.isInteger(minRank) || minRank<0 || minRank>2 ||
        !finite(maxError) || maxError<0 || !(maxReads===Infinity || (Number.isSafeInteger(maxReads) && maxReads>=0)))
      return failed('invalid-search-budget');
    if (METRICS.some(k=>!finite(target[k]))) return failed('nonfinite-target');
    if (target.retention<0 || target.retention>1 || target.spread<0 || target.spread>1)
      return failed('passive-weight-bound',{requested:target, valid:{retention:[0,1],spread:[0,1]}});
    const directions = c.allowedDirections ?? DIRECTIONS;
    if (!Array.isArray(directions) || directions.length>8 || directions.some(d=>
        !Array.isArray(d) || d.length!==2 || !DIRECTIONS.some(([x,y])=>x===d[0] && y===d[1])) ||
        new Set(directions.map(d=>d.join(','))).size!==directions.length) return failed('invalid-directions');
    const selected=[], best=[];
    let visited=0, admissible=0, exactCount=0, acceptedCount=0;
    const p={theme,size,seed};
    function consider() {
      visited++;
      const move=target.spread*target.retention;
      const self=target.retention-move;
      let rank=selected.length && move>0 ? 1 : 0;
      if (rank && selected.some(({dx,dy})=>dx*selected[0].dy!==dy*selected[0].dx)) rank=2;
      const degree=move>0 ? selected.length : 0;
      if (rank<minRank || (degree+(self>0))*size*size>maxReads) return;
      admissible++;
      const taps=move ? selected.map(t=>({dx:t.dx,dy:t.dy,weight:move*t.units/denominator})) : [];
      if (self>0) taps.push({dx:0,dy:0,weight:self});
      const observable=response(taps);
      const metrics=METRICS.filter(k=>k==='retention' || (k==='spread' ? observable.spreadIdentifiable : observable.driftIdentifiable));
      const residual=Math.max(...metrics.map(k=>Math.abs(observable[k]-target[k])));
      if (residual<=EPS) exactCount++;
      if (residual<=maxError+EPS) acceptedCount++;
      const travel=selected.reduce((a,t)=>a+(t.dx*t.dx+t.dy*t.dy)*t.units,0);
      const rec={taps:normalize(taps),observable,residual,rank,travel};
      best.push(rec);
      best.sort((a,b)=>{
        const delta=a.residual-b.residual;
        return (Math.abs(delta)>EPS ? delta : 0) || a.taps.length-b.taps.length ||
          a.travel-b.travel || footprint(a.taps).localeCompare(footprint(b.taps),'en');
      });
      if (best.length>8) best.pop();
    }
    function search(i, remaining) {
      if (remaining===0) {consider();return;}
      if (i>=directions.length || selected.length===maxNeighbors) return;
      search(i+1,remaining);
      const [dx,dy]=directions[i];
      for (let units=1;units<=remaining;units++) {
        selected.push({dx,dy,units});
        search(i+1,remaining-units);
        selected.pop();
      }
    }
    if (target.spread*target.retention===0) consider();
    else search(0,denominator);
    const report={basis:'positive one-cell translations, toroidal boundary',target,denominator,
      maxNeighbors,minRank,maxReads:finite(maxReads)?maxReads:null,maxError,
      visited,admissible,exactCount,acceptedCount,
      candidates:best.map(b=>({taps:b.taps,response:b.observable,residual:b.residual,rank:b.rank})),
      order:'max identifiable observable residual; tap count; weighted squared travel; footprint'};
    if (!best.length) return failed('no-topology-within-constraints',report);
    if (!acceptedCount) return failed('best-residual-exceeds-tolerance',report);
    const winner=best[0];
    const unidentifiable=METRICS.filter(k=>(k==='spread' && !winner.observable.spreadIdentifiable) ||
      (k.startsWith('drift') && !winner.observable.driftIdentifiable));
    const incompatible=unidentifiable.filter(k=>Object.hasOwn(request,k) && Math.abs(request[k])>EPS);
    if (incompatible.length) return failed('requested-observable-unidentifiable',{...report,unidentifiable});
    const engine=engineFrom(winner.taps,p,target,'bounded-observable-inverse');
    return {ok:true,engine,inverse:{...report,status:winner.residual<=EPS?'exact':'approximate',
      unidentifiable,residual:winner.residual}};
  }

  // Emit the complete specialized recurrence. The source contains coefficients and grid dimensions;
  // it can be executed in a fresh JS realm with no RNCS runtime or helper functions.
  function emitSource(engine) {
    validateEngine(engine);
    const n=engine.size, ys=[...new Set(engine.taps.map(t=>t.dy))];
    const rowBindings=ys.map((dy,i)=>'const r'+i+'=((y+'+mod(-dy,n)+')%'+n+')*'+n+';');
    const terms=engine.taps.map(t=>{
      const col=t.dx===0?'x':'((x+'+mod(-t.dx,n)+')%'+n+')';
      const read='src[r'+ys.indexOf(t.dy)+'+'+col+']';
      return t.weight===1 ? read : t.weight+'*'+read;
    });
    return 'function stepField(src,out){\n"use strict";\nfor(let y=0;y<'+n+';y++){\n'+
      rowBindings.join('\n')+'\nfor(let x=0;x<'+n+';x++){out[y*'+n+'+x]='+
      (terms.join('+')||'0')+';}\n}\nreturn out;\n}';
  }
  function stepReference(engine, src, out) {
    const n=engine.size;
    out.fill(0);
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      const mass=src[y*n+x];
      for (const t of engine.taps) out[mod(y+t.dy,n)*n+mod(x+t.dx,n)]+=mass*t.weight;
    }
    return out;
  }
  function compile(engine) {
    const source=emitSource(engine);
    try { return {mode:'generated-js',step:Function('return ('+source+')')()}; }
    catch (e) {
      if (!(e instanceof EvalError)) throw e;
      return {mode:'reference-csp',step:(src,out)=>stepReference(engine,src,out)};
    }
  }
  function rng(seed) {
    let s=seed>>>0;
    return function () {
      s=(s+0x6d2b79f5)>>>0;
      let t=Math.imul(s^(s>>>15),1|s);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function createWorld(spec) {
    validateEngine(spec);
    // Copy by value so a caller cannot mutate compiled code and its serialized manifest apart.
    const engine=JSON.parse(JSON.stringify(spec));
    for (const t of engine.taps) Object.freeze(t);
    Object.freeze(engine.taps);Object.freeze(engine);
    const n=engine.size, length=n*n, random=rng(engine.seed);
    const height=new Float64Array(length), field=new Float64Array(length);
    const material=new Uint8Array(length);
    const waves=Array.from({length:6},(_,i)=>({x:1+(random()*(1+i)|0),
      y:(random()*(3+i)|0)-1, phase:random()*Math.PI*2, gain:1/(2+i)}));
    const waveWeight=waves.reduce((v,w)=>v+w.gain,0);
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      const index=y*n+x;
      let h=0;
      for (const w of waves) h+=w.gain*Math.sin((w.x*x+w.y*y)*2*Math.PI/n+w.phase);
      height[index]=.5+.5*h/waveWeight;
      material[index]=Math.min(3,Math.floor(height[index]*4));
      field[index]=.08+.7*height[index]*height[index]+.02*random();
    }
    const plan=compile(engine);
    return {engine,size:n,tick:0,height,material,field,backend:plan.mode,
      _next:new Float64Array(length),_step:plan.step};
  }
  function pulse(w,x,y,amount) {
    if (![x,y,amount].every(finite) || !Number.isSafeInteger(Math.trunc(x)) ||
        !Number.isSafeInteger(Math.trunc(y)) || amount<0) throw new RangeError('Invalid pulse');
    const i=mod(Math.floor(y),w.size)*w.size+mod(Math.floor(x),w.size);
    if (!finite(w.field[i]+amount)) throw new RangeError('Pulse overflow');
    w.field[i]+=amount;
    return w.field[i];
  }
  function step(w,count=1) {
    if (!Number.isSafeInteger(count) || count<0 || !Number.isSafeInteger(w.tick+count))
      throw new RangeError('Invalid step count');
    for (let i=0;i<count;i++) {
      w._step(w.field,w._next);
      const previous=w.field;
      w.field=w._next;w._next=previous;w.tick++;
    }
    return w;
  }
  function observe(w) {
    let mass=0,min=Infinity,peak=0,squares=0;
    for (const v of w.field) {mass+=v;squares+=v*v;peak=Math.max(peak,v);min=Math.min(min,v);}
    const mean=mass/w.field.length;
    return {tick:w.tick,mass,mean,min,peak,variance:Math.max(0,squares/w.field.length-mean*mean)};
  }
  function save(w) {
    return {schema:'rncs.spatial-state/1',engine:w.engine,tick:w.tick,
      height:Array.from(w.height),field:Array.from(w.field),material:Array.from(w.material)};
  }
  function restore(s) {
    if (!s || s.schema!=='rncs.spatial-state/1' || !Number.isSafeInteger(s.tick) || s.tick<0)
      throw new TypeError('Invalid state snapshot');
    validateEngine(s.engine);
    const length=s.engine.size**2;
    for (const [key,predicate] of [['height',v=>finite(v)&&v>=0&&v<=1],
      ['field',v=>finite(v)&&v>=0],['material',v=>Number.isInteger(v)&&v>=0&&v<=3]]) {
      if (!Array.isArray(s[key]) || s[key].length!==length || !s[key].every(predicate))
        throw new TypeError('Invalid snapshot '+key);
    }
    const w=createWorld(s.engine);
    w.height.set(s.height);w.field.set(s.field);w.material.set(s.material);w.tick=s.tick;
    return w;
  }
  function migrate(w,engine) {
    if (w.size!==engine.size) throw new RangeError('Migration requires matching grid size');
    const out=createWorld(engine);
    out.field.set(w.field);out.height.set(w.height);out.material.set(w.material);out.tick=w.tick;
    return out;
  }
  function revise(w,target,options={}) {
    return generate({seed:w.engine.seed,size:w.size,theme:w.engine.theme,
      target:{...w.engine.target,...target},constraints:options.constraints ?? options});
  }
  const signedOffset=(v,n)=>mod(v+Math.floor(n/2),n)-Math.floor(n/2);
  function compose(first,second,{maxProducts=1048576}={}) {
    validateEngine(first);validateEngine(second);
    if (first.size!==second.size) throw new RangeError('Composition requires matching grids');
    if (!Number.isSafeInteger(maxProducts) || maxProducts<0 ||
        first.taps.length*second.taps.length>maxProducts) throw new RangeError('Composition product budget exceeded');
    const n=first.size, weights=new Map();
    for (const a of first.taps) for (const b of second.taps) {
      const dx=signedOffset(a.dx+b.dx,n),dy=signedOffset(a.dy+b.dy,n);
      const k=mod(dy,n)*n+mod(dx,n);
      let entry=weights.get(k);
      if (!entry) {
        entry={dx,dy,weight:0};
        weights.set(k,entry);
      }
      entry.weight+=a.weight*b.weight;
    }
    const taps=normalize([...weights.values()]);
    const obs=response(taps);
    return engineFrom(taps,first,Object.fromEntries(METRICS.map(k=>[k,obs[k]])),'composition:'+first.id+'+'+second.id);
  }
  // Partition a measured sequence into contiguous fused segments. The objective is estimated
  // field reads, then intermediate full-grid writes. No claim is made about hardware-optimal time.
  function planSequence(engines,{maxProducts=65536,maxSpan=8}={}) {
    if (!Array.isArray(engines) || !engines.length || engines.length>64 ||
        !Number.isSafeInteger(maxProducts) || maxProducts<0 ||
        !Number.isSafeInteger(maxSpan) || maxSpan<1 || maxSpan>64) throw new RangeError('Invalid planning horizon or budget');
    for (const e of engines) validateEngine(e);
    if (engines.some(e=>e.size!==engines[0].size)) throw new RangeError('Planning requires matching grids');
    const n=engines.length, best=Array(n+1).fill(null);
    best[0]={readsPerCell:0,stageCount:0};
    let considered=0,prunedByBudget=0;
    for (let start=0;start<n;start++) {
      let group=engines[start];
      for (let end=start+1;end<=n && end-start<=maxSpan;end++) {
        if (end>start+1) {
          const next=engines[end-1];
          if (group.taps.length*next.taps.length>maxProducts) {prunedByBudget++;break;}
          group=compose(group,next,{maxProducts});
        }
        considered++;
        const readsPerCell=best[start].readsPerCell+group.taps.length;
        const stageCount=best[start].stageCount+1;
        const old=best[end];
        if (!old || readsPerCell<old.readsPerCell || (readsPerCell===old.readsPerCell && stageCount<old.stageCount))
          best[end]={readsPerCell,stageCount,start,group};
      }
    }
    const stages=[];
    for(let at=n;at>0;at=best[at].start) stages.unshift({from:best[at].start,to:at,engine:best[at].group});
    return {schema:'rncs.coupling-plan/1',size:engines[0].size,sourceCount:n,stages,considered,prunedByBudget,
      readsPerCell:best[n].readsPerCell,originalReadsPerCell:engines.reduce((v,e)=>v+e.taps.length,0),
      costModel:'tap reads per cell then stage count. Finite contiguous partitions subject to maxSpan and product budget.'};
  }
  function emitSequenceSource(plan) {
    if (!plan || plan.schema!=='rncs.coupling-plan/1' || !Array.isArray(plan.stages) ||
        !plan.stages.length || plan.stages.length>64) throw new TypeError('Invalid coupling plan');
    const kernels=plan.stages.map(({engine},i)=>{
      if (engine.size!==plan.size) throw new RangeError('Stage shape mismatch');
      return emitSource(engine).replace('function stepField(', 'function s'+i+'(');
    });
    const calls=[];
    let previous='src';
    for (let i=0;i<kernels.length;i++) {
      const next=(kernels.length-i)%2 ? 'out' : 'scratch';
      calls.push('s'+i+'('+previous+','+next+');');
      previous=next;
    }
    return 'function stepSequence(src,out,scratch){\n"use strict";\n'+
      'if(src===out || src===scratch || out===scratch) throw new TypeError("buffers must be distinct");\n'+
      kernels.join('\n')+'\n'+calls.join('\n')+'\nreturn out;\n}';
  }
  // Recover an unknown translation-invariant passive field law from one *measured* impulse response.
  // Its prediction must still be tested on shifted impulses and independent superpositions.
  function inferImpulse(template,trace,options={}) {
    validateEngine(template);
    const n=template.size;
    const {x=0,y=0,amplitude=1,noise=1e-10,radius=n}=options;
    if (!trace || trace.length!==n*n || !Number.isInteger(x)||!Number.isInteger(y) ||
        !finite(amplitude)||amplitude<=0 || !finite(noise)||noise<0 ||
        !Number.isInteger(radius)||radius<0) return failed('invalid-measurement');
    const taps=[];let discarded=0;
    for (let j=0;j<trace.length;j++) {
      const weight=trace[j]/amplitude;
      if (!finite(weight) || weight < -noise) return failed('negative-or-nonfinite-observed-gain',{index:j,weight});
      if (Math.abs(weight)<=noise) {discarded+=Math.abs(weight);continue;}
      const dx=signedOffset(j%n-x,n),dy=signedOffset(Math.floor(j/n)-y,n);
      if (Math.max(Math.abs(dx),Math.abs(dy))>radius) return failed('support-outside-constrained-radius',{dx,dy,weight,radius});
      taps.push({dx,dy,weight});
    }
    const obs=response(taps);
    if (obs.retention>1+EPS) return failed('measured-gain-exceeds-passive-family',{retention:obs.retention});
    const engine=engineFrom(taps,template,Object.fromEntries(METRICS.map(k=>[k,obs[k]])),'measured-impulse');
    return {ok:true,engine,inverse:{status:'identified-with-translation-invariance-assumption',
      samples:trace.length,discardedL1:discarded,noise,radius}};
  }
  // Invert a measured transition under the explicit source constraint "one pulse, unknown location
  // and gain". Observations are after-minus-before/control. Unobserved sites impose no constraint.
  function inversePulse(engine,observations,options={}) {
    validateEngine(engine);
    const n=engine.size;
    const {minimum=0,maximum=1,tolerance=1e-9,limit=32}=options;
    if (!Array.isArray(observations) || !observations.length || observations.length>n*n ||
        !finite(minimum) || !finite(maximum) || minimum<0 || maximum<minimum ||
        !finite(tolerance) || tolerance<0 || !Number.isSafeInteger(limit) || limit<1)
      return {ok:false,reason:'invalid-inverse-domain'};
    const values=new Map();
    let sumSquares=0;
    for (const o of observations) {
      if (!o || !Number.isInteger(o.x) || !Number.isInteger(o.y) || o.x<0 || o.y<0 ||
          o.x>=n || o.y>=n || !finite(o.value)) return {ok:false,reason:'invalid-observation'};
      const key=o.y*n+o.x;
      if (values.has(key)) return {ok:false,reason:'duplicate-observation',key};
      values.set(key,o.value);sumSquares+=o.value**2;
    }
    const candidates=[];
    let count=0,nearest=null;
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      let dot=0, norm=0, hitEnergy=0;
      const hits=[];
      for (const t of engine.taps) {
        const key=mod(y+t.dy,n)*n+mod(x+t.dx,n);
        if (!values.has(key)) continue;
        const value=values.get(key);
        hits.push([t.weight,value]);
        norm+=t.weight*t.weight;dot+=t.weight*value;hitEnergy+=value*value;
      }
      const amplitude=norm ? Math.min(maximum,Math.max(minimum,dot/norm)) : null;
      // Most observations are outside the finite support. Re-evaluate the missing contribution
      // near cancellation to avoid claiming a spurious positive residual on sparse exact data.
      let missing=sumSquares-hitEnergy;
      if (hitEnergy && Math.abs(missing)<=Number.EPSILON*16*sumSquares) {
        missing=0;
        for (const o of observations) {
          const hit=engine.taps.some(t=>mod(x+t.dx,n)===o.x && mod(y+t.dy,n)===o.y);
          if (!hit) missing+=o.value**2;
        }
      }
      let loss=Math.max(0,missing);
      if (norm) for (const [weight,value] of hits) loss+=(weight*amplitude-value)**2;
      const residual=Math.sqrt(loss/values.size);
      const candidate={x,y,amplitude,amplitudeRange:norm?null:[minimum,maximum],rmsResidual:residual};
      if (!nearest || residual<nearest.rmsResidual) nearest=candidate;
      if (residual<=tolerance) {
        count++;
        if (candidates.length<limit) candidates.push(candidate);
      }
    }
    return {ok:count>0,reason:count?'within-tolerance':'no-single-pulse-satisfies-measurements',count,
      tested:n*n,returned:candidates.length,candidates,nearest,tolerance,
      domain:'one nonnegative pulse on the torus; least-squares amplitude per location'};
  }
  return {version:VERSION,generate,createWorld,pulse,step,observe,save,restore,migrate,revise,
    response,compose,planSequence,emitSequenceSource,emitSource,stepReference,inferImpulse,inversePulse,validateEngine};
});
