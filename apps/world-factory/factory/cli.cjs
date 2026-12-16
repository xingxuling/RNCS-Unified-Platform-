'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {compile,validate,goalSpec}=require('./compiler.cjs');
const kernel=require('../web/kernel.js'),regions=require('../web/regions.js');
const project=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const json=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
function files(base) {
  let paths=[];
  for(const entry of fs.readdirSync(base,{withFileTypes:true})) {
    const full=path.join(base,entry.name);
    if(entry.isDirectory())paths.push(...files(full));
    else if(entry.isFile())paths.push(full);
  }
  return paths.sort();
}
function digest(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
function copyFamily(stage,src,filter=()=>true) {
  const base=path.join(project,src);
  for(const p of files(base).filter(filter)){
    const dest=path.join(stage,path.relative(project,p));
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(p,dest);
  }
}
function compileTo(spec,output,{includeRuntime=true}={}) {
  const m=compile(spec),out=path.resolve(output);
  const orderProof=m.order?require('./verify-order.cjs').verifyOrder(m):null;
  const routeProof=m.routing?require('./cycle.cjs').verifyRouting(m):null;
  if(fs.existsSync(out))throw Error('输出目录已存在；请选择一个新目录。');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const stage=fs.mkdtempSync(path.join(path.dirname(out),'.rncs-build-'));
  try {
    // Keep UMD web modules require()-able when deployed under an ESM parent.
    fs.writeFileSync(path.join(stage,'package.json'),JSON.stringify({private:true,type:'commonjs'})+'\n');
    for(const folder of ['web','server','gameplay'])copyFamily(stage,folder,file=>!path.basename(file).startsWith('verify-'));
    copyFamily(stage,'resonance',file=>['dynamics.cjs','machine.cjs','resident-policy.cjs','observations.cjs'].includes(path.basename(file)));
    copyFamily(stage,'factory',file=>/\.cjs$/.test(file)&&path.basename(file)!=='self-check.cjs');
    copyFamily(stage,'vendor');
    const editor=path.join(stage,'web','characters.html');
    const roster=require('./character-roots.cjs').roster(m)
    const safeRoster=JSON.stringify(roster).replaceAll('<','\\u003c');
    fs.writeFileSync(editor,fs.readFileSync(editor,'utf8').replace(/(<script type="application\/json" id="roster">).*?(<\/script>)/,(_,a,b)=>a+safeRoster+b));
    if(m.studio?.cast.length){
      const defaults=JSON.stringify({world:m.id,cast:m.studio.cast}).replaceAll('<','\\u003c');
      const script='<script>(()=>{const {world,cast}='+defaults+';for(const p of cast)try{const k="rncs.character.1/"+encodeURIComponent(world)+"/"+encodeURIComponent(p.id);if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify({...p,world}))}catch{}})()</script>';
      for(const page of [editor,path.join(stage,'web','index.html')]){
        fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace(/<head[^>]*>/i,h=>h+script));
      }
    }
    const common={};
    for(const p of files(stage))common[path.relative(stage,p).split(path.sep).join('/')]=digest(p);
    const runtime=path.join(project,'runtime','node.exe');
    if(includeRuntime&&fs.existsSync(runtime)){
      fs.mkdirSync(path.join(stage,'runtime'));fs.copyFileSync(runtime,path.join(stage,'runtime','node.exe'));
    }
    const bin=path.join(stage,'compiled');fs.mkdirSync(bin);
    const center=regions.describe(m.seed,m.theme,0,0,m);
    const field=kernel.generate({seed:center.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints});
    if(!field.ok)throw Error('中心区缺少可编译物理规律');
    fs.writeFileSync(path.join(bin,'center-field.cjs'),kernel.emitSource(field.engine)+'\nmodule.exports=stepField;\n');
    const forecast=require('../web/field-compute.js');
    const initial=kernel.createWorld(field.engine);
    json(path.join(bin,'stream-acceptance.json'),require('./stream-proof.cjs').proof(m,center,initial));
    fs.writeFileSync(path.join(bin,'center-field.wasm'),forecast.emitWasm(field.engine));
    fs.writeFileSync(path.join(bin,'center-field.wgsl'),forecast.emitWGSL(field.engine));
    const cell=forecast.rclCell(field.engine,initial.field,0,0);
    fs.writeFileSync(path.join(bin,'center-cell.rcl'),cell.source);
    json(path.join(bin,'field-backends.json'),{scope:'Periodic forward transport. RCL evaluates one observed output cell.',
      wasmType:'f64',webgpuType:'f32',cellX:cell.x,cellY:cell.y,expectedCell:cell.expected,
      wasmSHA256:digest(path.join(bin,'center-field.wasm')),wgslSHA256:digest(path.join(bin,'center-field.wgsl')),
      rclSHA256:digest(path.join(bin,'center-cell.rcl'))});
    json(path.join(bin,'world.json'),m);json(path.join(bin,'source-goals.json'),spec);
    if(routeProof)json(path.join(bin,'cycle-acceptance.json'),routeProof);
    if(orderProof){
      json(path.join(bin,'order-acceptance.json'),orderProof);
      const scenario={stock:m.order.initial,ticks:m.order.horizon,
        interventions:orderProof.witness.filter(w=>w.edge).map(w=>({beforeTick:w.round,from:w.edge[0],to:w.edge[1],units:w.edge[2]}))};
      fs.writeFileSync(path.join(bin,'order-witness.rcl'),require('./order-rcl.cjs').emit(m,scenario));
    }
    if(m.dynamics){
      const resident=require('./resident-asset.cjs'),program=m.dynamics.program;
      for(const [index,a] of program.agents.entries()){
        fs.writeFileSync(path.join(bin,'resident-'+(index+1)+'.glb'),resident.encode(center.seed,a,program.stocks[a.home]));
      }
    }
    const launch='@echo off\r\ncd /d "%~dp0"\r\nset "RNCS_NODE=node"\r\nif exist "runtime\\node.exe" set "RNCS_NODE=%~dp0runtime\\node.exe"\r\n';
    fs.writeFileSync(path.join(stage,'Host.cmd'),launch+'"%RNCS_NODE%" server\\host.cjs --spec compiled\\world.json --data saves --web web --port 4317\r\npause\r\n');
    fs.writeFileSync(path.join(stage,'Host-LAN.cmd'),launch+'"%RNCS_NODE%" server\\host.cjs --lan --spec compiled\\world.json --data saves --web web --port 4317\r\npause\r\n');
    fs.writeFileSync(path.join(stage,'README.txt'),m.name+'\r\n\r\n本机运行 Host.cmd，同一局域网运行 Host-LAN.cmd。打开终端所示地址加入。\r\n独立目录保存此世界进度。按 Ctrl+C 正常保存退出。\r\n未附 Windows 运行时时需 Node.js 24。\r\n');
    const atlas=[];
    for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){
      const descriptor=regions.describe(m.seed,m.theme,x,z,m);
      atlas.push({x,z,seed:descriptor.seed,key:descriptor.key});
    }
    json(path.join(bin,'sector-index.json'),atlas);
    const witness={world:m.id,field:field.engine.id,commonSHA256:common,rules:m.ruleset,
      programSHA256:digest(path.join(bin,'center-field.cjs')),atlasSHA256:digest(path.join(bin,'sector-index.json')),
      compilerSHA256:digest(path.join(stage,'factory','compiler.cjs')),includedRuntime:fs.existsSync(path.join(stage,'runtime','node.exe'))};
    json(path.join(bin,'build-receipt.json'),witness);
    fs.renameSync(stage,out);return {world:m.id,directory:out,sharedFiles:Object.keys(common).length,...m.evidence};
  } catch(e) {
    // stage is this invocation's private sibling created by mkdtempSync.
    fs.rmSync(stage,{recursive:true,force:true});throw e;
  }
}
function cli(args) {
  const [op,src,out]=args;
  if(op==='repair-order'&&src&&out){
    const result=require('./repair-order.cjs').repair(read(src));
    return {...compileTo(result.spec,out,{includeRuntime:!args.includes('--no-runtime')}),
      shift:result.shift,rejected:result.rejected};
  }
  if(op==='generate'&&src&&out)return compileTo(read(src),out,{includeRuntime:!args.includes('--no-runtime')});
  if(op==='verify-stream'&&src){
    const m=validate(read(src)),area=regions.describe(m.seed,m.theme,0,0,m);
    const field=kernel.generate({seed:area.seed,theme:m.theme,size:32,target:m.law,constraints:m.constraints});
    const actual=require('./stream-proof.cjs').proof(m,area,kernel.createWorld(field.engine));
    require('node:assert/strict').deepEqual(actual,read(path.join(path.dirname(src),'stream-acceptance.json')));
    return {world:m.id,verifiedPages:actual.pages.length,points:actual.points,bytes:actual.plan.bytes};
  }
  if(op==='verify'&&src)return {valid:true,id:validate(read(src)).id};
  if(op==='solve-cycle'&&src)return require('./cycle.cjs').solveRouting(read(src));
  if(op==='verify-cycle'&&src)return require('./cycle.cjs').verifyRouting(validate(read(src)));
  if(op==='solve-field'&&src){
    const f=require('./field-fiber.cjs'),q=read(src),p=f.fieldPlan(q.next);
    return f.invert(p,q.after,q.anchors,q.tolerance);
  }
  if(op==='verify-order'&&src){
    const m=validate(read(src));if(!m.order)throw Error('世界没有阶方程目标');
    return require('./verify-order.cjs').verifyOrder(m);
  }
  if(op==='template'&&src){fs.writeFileSync(src,JSON.stringify(goalSpec({theme:out||'cultivation'}),null,2),'utf8');return {file:src};}
  throw Error('node factory/cli.cjs generate <goals.json> <new-folder> [--no-runtime] | repair-order <goals.json> <new-folder> | verify <world.json> | template <goals.json> [palette]');
}
if(require.main===module)try{console.log(JSON.stringify(cli(process.argv.slice(2))));}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={compileTo,cli};
