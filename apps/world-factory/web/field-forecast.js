(function () {
  'use strict';
  const button=document.getElementById('field-forecast-open');
  if(!button)return;
  let current=null;
  function element(tag,text) {
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function reference(engine,field,ticks) {
    let a=Float64Array.from(field),b=new Float64Array(field.length);
    for(let i=0;i<ticks;i++){RNCSRoot.stepReference(engine,a,b);[a,b]=[b,a];}
    return a;
  }
  function chart(canvas,values,max,mark) {
    const n=Math.sqrt(values.length),ctx=canvas.getContext('2d');
    canvas.width=canvas.height=n;
    const data=ctx.createImageData(n,n);
    for(let i=0;i<values.length;i++){
      const t=Math.min(1,Math.max(0,values[i]/(max || 1)));
      const bright=Math.sqrt(t);
      data.data[i*4]=14+220*t*t;
      data.data[i*4+1]=27+189*bright;
      data.data[i*4+2]=40+106*bright;
      data.data[i*4+3]=255;
    }
    if(mark!==null){data.data.set([253,132,94,255],4*mark);}
    ctx.putImageData(data,0,0);
  }
  async function open(){
    if(current){current.focus();return;}
    const world=globalThis.RNCSPlay?.world;
    if(!world?.field)return;
    const engine=world.engine, tick=world.tick, measured=Float64Array.from(world.field);
    const dialog=element('dialog');current=dialog;dialog.id='rncs-forecast';
    dialog.setAttribute('aria-labelledby','rncs-forecast-title');
    const style=element('style');
    style.textContent='#rncs-forecast{position:fixed;inset:0;margin:auto;width:min(560px,86vw);max-height:82vh;overflow:auto;border:1px solid #6e958e;border-radius:12px;background:#122424;color:#e8f2e8;padding:20px;font:15px/1.5 system-ui;z-index:100}#rncs-forecast::backdrop{background:#051014b8}#rncs-forecast h2{margin:0;font-size:22px}#rncs-forecast .maps{display:grid;grid-template-columns:1fr 1fr;gap:14px}#rncs-forecast canvas{display:block;width:100%;height:auto;image-rendering:pixelated;margin-top:5px;border:1px solid #587772}#rncs-forecast p{margin:9px 0}#rncs-forecast button,#rncs-forecast select{margin:5px 9px 4px 0;background:#284745;color:#eef4eb;border:1px solid #638980;border-radius:5px;padding:6px 10px;font:inherit}#rncs-forecast output{display:block;min-height:34px;color:#c8dbd4}';
    document.head.append(style);
    const title=element('h2','场走势推演');title.id='rncs-forecast-title';dialog.append(title);
    dialog.append(element('p','取样于第 '+tick+' 刻。点击左图放置一单位试验脉冲，观察它怎样扩散。'));
    const plots=element('div');plots.className='maps';const canvases=[];
    for(const label of ['当前取样','预计分布']){
      const box=element('div',label),canvas=element('canvas');canvas.setAttribute('aria-label',label);box.append(canvas);plots.append(box);canvases.push(canvas);
    }
    dialog.append(plots);
    const steps=element('select');steps.setAttribute('aria-label','推演步数');
    for(const n of [1,8,24,64]){const opt=element('option',n+' 刻');opt.value=String(n);steps.append(opt);}
    steps.value='24';
    const center=element('button','脉冲置于中心'),clear=element('button','移除脉冲'),close=element('button','返回世界');
    const output=element('output');output.setAttribute('aria-live','polite');
    dialog.append(steps,center,clear,close,output);
    document.body.append(dialog);dialog.showModal();close.focus();
    let pending=false,dirty=false,ended=false,probe=null,wasm=null,gpu=null,device=null;
    let route='JS f64',backend=(field,steps)=>reference(engine,field,steps);
    const hint=()=>{dialog.dataset.backend=route;};
    try{wasm=RNCSFieldCompute.wasmRunner(engine);backend=wasm;route='WASM f64';}catch{}
    hint();
    async function render(){
      if(ended)return;
      if(pending){dirty=true;return;}
      pending=true;
      try {
        do {
          dirty=false;
          const data=measured.slice(),count=Number(steps.value);
          if(probe!==null)data[probe]+=1;
          const start=performance.now();
          let prediction;
          try{prediction=await backend(data,count);}catch{
            backend=wasm || ((f,s)=>reference(engine,f,s));route=wasm?'WASM f64':'JS f64';hint();prediction=backend(data,count);
          }
          if(ended)return;
          let peak=0,peakIndex=0,max=0;
          for(let i=0;i<data.length;i++){max=Math.max(max,data[i],prediction[i]);if(prediction[i]>peak){peak=prediction[i];peakIndex=i;}}
          chart(canvases[0],data,max,probe);chart(canvases[1],prediction,max,null);
          output.textContent='峰值 '+peak.toFixed(3)+'，格点 ('+(peakIndex%engine.size)+', '+Math.floor(peakIndex/engine.size)+') · '+route+' · '+(performance.now()-start).toFixed(1)+' ms';
        }while(dirty&&!ended);
      }finally{pending=false;}
    }
    const pick=event=>{const b=canvases[0].getBoundingClientRect(),n=engine.size;
      const at=(pos,k)=>Math.max(0,Math.min(n-1,Math.floor(pos*n/k)));
      probe=at(event.clientY-b.top,b.height)*n+at(event.clientX-b.left,b.width);render();};
    canvases[0].addEventListener('click',pick);
    steps.onchange=render;center.onclick=()=>{probe=Math.floor(engine.size/2)*(engine.size+1);render();};
    clear.onclick=()=>{probe=null;render();};close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{ended=true;current=null;dialog.remove();style.remove();button.focus();
      if(gpu)gpu.destroy();if(device)device.destroy();},{once:true});
    await render();
    // Compare readback-inclusive costs at this grid size and reject f32 results beyond tolerance.
    if(ended||!navigator.gpu||!wasm)return;
    try {
      const adapter=await navigator.gpu.requestAdapter();
      if(!adapter||ended)return;
      device=await adapter.requestDevice();if(ended){device.destroy();return;}
      gpu=await RNCSFieldCompute.gpuRunner(engine,device);if(ended){gpu.destroy();device.destroy();return;}
      const n=Number(steps.value);
      const t0=performance.now(),cpu=wasm(measured,n),t1=performance.now();
      const fast=await gpu.run(measured,n),t2=performance.now();
      if(ended)return;
      let error=0;for(let i=0;i<cpu.length;i++)error=Math.max(error,Math.abs(cpu[i]-fast[i]));
      dialog.dataset.gpuCalibration=JSON.stringify({ticks:n,cpuMs:t1-t0,gpuMs:t2-t1,maxError:error});
      if(error<=1e-5 && t2-t1<t1-t0){route='WebGPU f32';backend=gpu.run;hint();await render();}
    }catch{/* Current CPU route stays valid when WebGPU is unavailable or a device is lost. */}
  }
  button.addEventListener('click',open);
})();
