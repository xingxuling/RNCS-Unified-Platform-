/* Optional forward evaluators of the existing RNCS periodic linear field. */
(function (root, create) {
  const api = create();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.RNCSFieldCompute = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const mod = (i, n) => ((i % n) + n) % n;
  const unsigned = v => {
    const out = [];
    do { const b = v & 127; v >>>= 7; out.push(b | (v ? 128 : 0)); } while (v);
    return out;
  };
  // Positive i32.const is signed LEB128, so an extra sign byte can be needed.
  function constant(value) {
    const bytes = unsigned(value);
    if (bytes[bytes.length-1] & 64) { bytes[bytes.length-1] |= 128; bytes.push(0); }
    return [0x41, ...bytes];
  }
  function floatConstant(value) {
    const bytes = new Uint8Array(8);
    new DataView(bytes.buffer).setFloat64(0,value,true);
    return [0x44,...bytes];
  }
  function checked(e) {
    if (!e || !Number.isInteger(e.size) || e.size < 4 || e.size > 256 || e.boundary !== 'torus' ||
        !Array.isArray(e.taps) || e.taps.length > 128 ||
        e.taps.some(t => !Number.isInteger(t.dx) || !Number.isInteger(t.dy) ||
          Math.abs(t.dx)>e.size || Math.abs(t.dy)>e.size || !Number.isFinite(t.weight) || t.weight<0)) {
      throw Error('Unsupported field for local forecast');
    }
    return e;
  }
  const section = (id,bytes) => [id,...unsigned(bytes.length),...bytes];
  function emitWasm(e) {
    const {size:n,taps} = checked(e);
    const cells=n*n;
    // Function signature step(srcBaseBytes, dstBaseBytes); local 2 is the cell index.
    const body=[1,1,0x7f, 0x03,0x40];
    body.push(0x20,1, 0x20,2, ...constant(3),0x74,0x6a);
    for (const [i,t] of taps.entries()) {
      body.push(0x20,0);
      // y=(i/n-dy) mod n; x=(i mod n-dx) mod n.
      body.push(0x20,2,...constant(n),0x6e,...constant(mod(-t.dy,n)),0x6a,...constant(n),0x70,...constant(n),0x6c);
      body.push(0x20,2,...constant(n),0x70,...constant(mod(-t.dx,n)),0x6a,...constant(n),0x70,0x6a);
      body.push(...constant(3),0x74,0x6a,0x2b,3,0);
      if(t.weight!==1)body.push(...floatConstant(t.weight),0xa2);
      if(i)body.push(0xa0);
    }
    if(!taps.length)body.push(...floatConstant(0));
    body.push(0x39,3,0,0x20,2,...constant(1),0x6a,0x22,2,...constant(cells),0x49,0x0d,0,0x0b,0x0b);
    const pages=Math.ceil(16*cells/65536);
    return new Uint8Array([0,97,115,109,1,0,0,0,
      ...section(1,[1,0x60,2,0x7f,0x7f,0]),
      ...section(3,[1,0]),
      ...section(5,[1,1,...unsigned(pages),...unsigned(pages)]),
      ...section(7,[2,6,109,101,109,111,114,121,2,0,4,115,116,101,112,0,0]),
      ...section(10,[1,...unsigned(body.length),...body])]);
  }
  function wasmRunner(e) {
    const compiled=new WebAssembly.Module(emitWasm(e));
    const {memory,step}=new WebAssembly.Instance(compiled).exports;
    const cells=e.size*e.size, stride=cells*8, views=[new Float64Array(memory.buffer,0,cells),new Float64Array(memory.buffer,stride,cells)];
    return (field,count) => {
      checkInput(e,field,count);
      views[0].set(field);
      for(let i=0;i<count;i++) step((i&1)*stride,((i+1)&1)*stride);
      return views[count&1].slice();
    };
  }
  function checkInput(e,field,count) {
    if(field.length!==e.size*e.size || !Number.isSafeInteger(count) || count<0 || count>256)
      throw RangeError('Forecast input or tick budget outside the supported range');
  }
  function emitWGSL(e) {
    const {size:n,taps}=checked(e);
    const terms=taps.map(t=>{
      const row='((gid.y+'+mod(-t.dy,n)+'u)%'+n+'u)';
      const col='((gid.x+'+mod(-t.dx,n)+'u)%'+n+'u)';
      return 'src['+row+'*'+n+'u+'+col+'] * '+Number(t.weight).toExponential(12)+'f';
    });
    return '@group(0) @binding(0) var<storage,read> src: array<f32>;\n'+
      '@group(0) @binding(1) var<storage,read_write> dst: array<f32>;\n'+
      '@compute @workgroup_size(8,8) fn advance(@builtin(global_invocation_id) gid: vec3<u32>) {\n'+
      'if(gid.x >= '+n+'u || gid.y >= '+n+'u){return;}\n'+
      'dst[gid.y*'+n+'u+gid.x] = '+(terms.join(' + ') || '0.0')+';\n}\n';
  }
  async function gpuRunner(e,device) {
    const module=device.createShaderModule({code:emitWGSL(e)});
    const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'advance'}});
    const size=e.size*e.size*4, usage=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST;
    const buffers=[];
    try {
      for(let i=0;i<2;i++)buffers.push(device.createBuffer({size,usage}));
      const output=device.createBuffer({size,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      buffers.push(output);
      const groups=[0,1].map(i=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
        {binding:0,resource:{buffer:buffers[i]}},{binding:1,resource:{buffer:buffers[1-i]}}
      ]}));
      let busy=false;
      return {async run(field,count) {
        checkInput(e,field,count);
        if(busy)throw Error('Forecast is already running');
        busy=true;
        try {
          device.queue.writeBuffer(buffers[0],0,Float32Array.from(field));
          const cmd=device.createCommandEncoder();
          for(let i=0;i<count;i++){
            const pass=cmd.beginComputePass();
            pass.setPipeline(pipeline);pass.setBindGroup(0,groups[i&1]);
            pass.dispatchWorkgroups(Math.ceil(e.size/8),Math.ceil(e.size/8));pass.end();
          }
          cmd.copyBufferToBuffer(buffers[count&1],0,output,0,size);
          device.queue.submit([cmd.finish()]);await output.mapAsync(GPUMapMode.READ);
          try {return new Float32Array(output.getMappedRange()).slice();} finally {output.unmap();}
        } finally {busy=false;}
      },destroy(){for(const b of buffers)b.destroy();}};
    } catch(error){for(const b of buffers)b.destroy();throw error;}
  }
  // The cell witness executes the same weighted observations as the two spatial backends.
  // Coordinates are selected from the periodic world here; only the scalar program enters RCL.
  function rclCell(e,field,x,y) {
    const {size:n,taps}=checked(e);checkInput(e,field,1);
    const samples=taps.map(t=>Number(field[mod(y-t.dy,n)*n+mod(x-t.dx,n)]));
    // RCL's surface grammar accepts decimal literals. Convert the input double to fixed point notation.
    const dec=v=>{
      if(!Number.isFinite(v)||Math.abs(v)>1e12)throw Error('RCL scalar witness outside decimal range');
      const s=String(v); if(!/e/i.test(s))return s;
      const [m,p]=s.toLowerCase().split('e'), sign=m.startsWith('-')?'-':'', digits=m.replace(/[-.]/g,'');
      const at=m.replace('-','').split('.')[0].length+Number(p);
      return sign+(at<=0?'0.'+'0'.repeat(-at)+digits:at>=digits.length?digits+'0'.repeat(at-digits.length):digits.slice(0,at)+'.'+digits.slice(at));
    };
    const lines=['reality GeneratedFieldCell {',' facet field.ready : Truth = true',' facet field.value : Number = 0'];
    samples.forEach((v,i)=>lines.push(' facet field.s'+i+' : Number = '+dec(v)));
    const formula=taps.map((t,i)=>'field.s'+i+' * '+dec(t.weight)).join(' + ')||'0';
    lines.push(' subject observer { warrant field.write on field }',' emergence evaluate {',' cause observer',
      ' when field.ready == true',' needs field.write on field',' alter field.value <- '+formula,
      ' alter field.ready <- false',' preserve field.ready == false',' witness "rncs:generated-cell"',
      ' }',' realize evaluate','}');
    return {source:lines.join('\n')+'\n',expected:samples.reduce((v,s,i)=>v+s*taps[i].weight,0),x,y};
  }
  return {emitWasm,wasmRunner,emitWGSL,gpuRunner,rclCell};
});
