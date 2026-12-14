// Lossless transport for the six-decimal public RNCS field and its regional projection.
(function (global, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./kernel.js'));
  else global.RNCSStateCodec = factory(global.RNCSRoot);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (kernel) {
  'use strict';
  const scale = 1000000;
  const plain = value => value !== null && typeof value === 'object';
  const identity = state => [state.manifest.id, state.region.key, state.engineId].join('/');
  const sameJSON = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  function base64(bytes) {
    if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
    let text='';
    for(let i=0;i<bytes.length;i+=4096) text+=String.fromCharCode(...bytes.slice(i,i+4096));
    return btoa(text);
  }
  function unbase64(text) {
    if(typeof Buffer !== 'undefined') return Buffer.from(text,'base64');
    return Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  }
  function writeInt(bytes,value) {
    if(!Number.isSafeInteger(value)||value<0)throw Error('Unrepresentable field residual');
    while(value>=128){bytes.push(value%128+128);value=Math.floor(value/128);}
    bytes.push(value);
  }
  function readInt(bytes,ptr) {
    let value=0,weight=1;
    for(let i=0;i<8 && ptr.offset<bytes.length;i++){
      const b=bytes[ptr.offset++];value+=(b%128)*weight;
      if(b<128 && Number.isSafeInteger(value))return value;
      weight*=128;
    }
    throw Error('Invalid residual integer');
  }
  function prediction(state,steps) {
    if(!Number.isSafeInteger(steps)||steps<0||steps>4)throw Error('Unsupported kernel prediction span');
    let src=Float64Array.from(state.field),out=new Float64Array(src.length);
    for(let i=0;i<steps;i++) {kernel.stepReference(state.engine,src,out);[src,out]=[out,src];}
    return src;
  }
  function fieldCheck(values) {
    let h=2166136261;
    for(const v of values) {
      const n=Math.round(v*scale);
      h=Math.imul(h^(n>>>0),16777619);
      h=Math.imul(h^Math.floor(n/4294967296),16777619);
    }
    return h>>>0;
  }
  function encodeField(before,after,steps) {
    const predicted=prediction(before,steps),bytes=[];
    let zeros=0;
    for(let i=0;i<predicted.length;i++){
      const expected=Math.round(predicted[i]*scale),actual=Math.round(after.field[i]*scale);
      if(!Number.isSafeInteger(actual)||actual/scale!==after.field[i])throw Error('Unrepresentable public field');
      const d=actual-expected;
      if(d===0){zeros++;continue;}
      if(zeros){bytes.push(0);writeInt(bytes,zeros);zeros=0;}
      writeInt(bytes,d>0?2*d-1:-2*d);
    }
    // Trailing zeros are implicit, even for a mostly exact whole-field prediction.
    return [steps,base64(bytes),fieldCheck(after.field)];
  }
  function decodeField(before,[steps,encoded,expectedHash]) {
    const data=unbase64(encoded),ptr={offset:0},p=prediction(before,steps);
    const cells=Array.from(p,x=>Math.round(x*scale));
    let i=0;
    while(ptr.offset<data.length) {
      const value=readInt(data,ptr);
      if(!value){const run=readInt(data,ptr);if(!run)throw Error('Empty field skip');i+=run;}
      else {if(i>=cells.length)throw Error('Field delta out of bounds');cells[i++]+=value%2?(value+1)/2:-value/2;}
      if(i>cells.length)throw Error('Field delta out of bounds');
    }
    const result=cells.map(v=>v/scale);
    if(fieldCheck(result)!==expectedHash)throw Error('Field reconstruction mismatch');
    return result;
  }
  function edit(before,after,path,ops) {
    if(before===after)return;
    if(!plain(before)||!plain(after)||Array.isArray(before)!==Array.isArray(after)||path.length>=14||
        (Array.isArray(after)&&before.length!==after.length)) {ops.push([path,after]);return;}
    const start=ops.length;
    for(const k of Object.keys(before))if(!own(after,k))ops.push([path.concat(k)]);
    for(const k of Object.keys(after)) {
      const next=path.concat(Array.isArray(after)?Number(k):k);
      if(!own(before,k))ops.push([next,after[k]]);
      else edit(before[k],after[k],next,ops);
    }
    if(ops.length-start>2 && JSON.stringify(ops.slice(start)).length>JSON.stringify([path,after]).length)
      ops.splice(start,ops.length-start,[path,after]);
  }
  function eventTail(previous,next) {
    if(!previous.length||!next.length)return [previous.length,next];
    const first=previous.findIndex(e=>e.id===next[0].id);
    if(first<0)return [previous.length,next];
    const keep=previous.length-first;
    if(keep>next.length || !sameJSON(previous.slice(first),next.slice(0,keep)))return [previous.length,next];
    return [first,next.slice(keep)];
  }
  function make(before,after) {
    if(!before||identity(before)!==identity(after)||before.revision>=after.revision||
       before.field.length!==after.field.length)return null;
    const patch={v:1,key:identity(before),from:before.revision,to:after.revision,ops:[]};
    for(const k of Object.keys(after)){
      if(['field','events','revision'].includes(k))continue;
      edit(before[k],after[k],[k],patch.ops);
    }
    for(const k of Object.keys(before))if(!own(after,k))patch.ops.push([[k]]);
    const history=eventTail(before.events,after.events);
    if(history[0]||history[1].length)patch.events=history;
    try{
      const steps=after.tick-before.tick;
      if(steps||!sameJSON(before.field,after.field))patch.field=encodeField(before,after,steps);
    }catch {return null;}
    return patch;
  }
  function apply(before,patch) {
    if(!before||patch.v!==1||identity(before)!==patch.key||before.revision!==patch.from||
        !Number.isSafeInteger(patch.to)||patch.to<=patch.from)throw Error('Missing regional baseline');
    // Preserve the supplied previous projection for simultaneous interpolation and recovery.
    const result={...before};
    const copied=new Set([result]);
    for(const [path,...value] of patch.ops) {
      if(!Array.isArray(path)||!path.length||path.length>15||path.some(k=>k==='__proto__'||k==='prototype'||k==='constructor'))
        throw Error('Invalid projection path');
      let target=result;
      for(const key of path.slice(0,-1)) {
        if(!own(target,key)||!plain(target[key]))throw Error('Missing projection branch');
        if(!copied.has(target[key])) {
          target[key]=Array.isArray(target[key])?target[key].slice():{...target[key]};copied.add(target[key]);
        }
        target=target[key];
      }
      const key=path[path.length-1];
      if(value.length)target[key]=value[0];else delete target[key];
    }
    if(patch.events)result.events=before.events.slice(patch.events[0]).concat(patch.events[1]);
    if(patch.field)result.field=decodeField(before,patch.field);
    result.revision=patch.to;return result;
  }
  return {version:1,make,apply};
});
