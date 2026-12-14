'use strict';
const http=require('node:http'), net=require('node:net'), fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {WorldRoom,RoomError}=require('./room.cjs');
const {createColdStore}=require('./cold-store.cjs');
const sse=require('./sse.cjs');
const projection=require('./projection.cjs');
const factory=require('../factory/compiler.cjs');

function parse(argv) {
  const out={};
  for(let i=0;i<argv.length;i++) {
    const k=argv[i];
    if(k==='--lan'){out.host='0.0.0.0';continue;}
    if(!['--host','--port','--web','--data','--seed','--theme','--capacity','--kernel','--spec','--region-limit','--pipe'].includes(k)||i+1===argv.length)
      throw Error('Unsupported option: '+k);
    out[k==='--region-limit'?'regionLimit':k.slice(2)]=argv[++i];
  }
  return out;
}
const int=(value,min,max,name)=>{
  const n=Number(value);
  if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('Invalid '+name);
  return n;
};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp',
  '.svg':'image/svg+xml','.wav':'audio/wav','.ogg':'audio/ogg','.mp3':'audio/mpeg','.woff2':'font/woff2','.wasm':'application/wasm',
  '.glb':'model/gltf-binary','.ico':'image/x-icon'};
function send(res,status,body) {
  const payload=JSON.stringify(body);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'Content-Length':Buffer.byteLength(payload),'X-Content-Type-Options':'nosniff'});
  res.end(payload);
}
async function readBody(req) {
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))
    throw new RoomError(415,'请使用 JSON 请求。');
  if(Number(req.headers['content-length'])>4096)throw new RoomError(413,'请求过大。');
  const parts=[];let count=0;
  for await(const b of req) {
    count+=b.length;if(count>4096)throw new RoomError(413,'请求过大。');parts.push(b);
  }
  let body;try {body=JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{throw new RoomError(400,'无效的 JSON。');}
  if(!body||typeof body!=='object'||Array.isArray(body))throw new RoomError(400,'需要 JSON 对象。');
  return body;
}
function acquireRoomLock(file) {
  // OS owns the listening handle; normal exit and abrupt process termination both release it.
  const id=sha(process.platform==='win32'?file.toLowerCase():file).slice(0,32);
  const address=process.platform==='win32'?'\\\\.\\pipe\\rncs-world-'+id:path.join(os.tmpdir(),'rncs-'+id+'.sock');
  const guard=net.createServer(s=>s.end());
  return new Promise((resolve,reject)=>{
    guard.once('error',e=>reject(Error('World save is already in use or lock unavailable ('+e.code+').')));
    guard.listen(address,()=>resolve(guard));
  });
}
function durable(room,store,initialRevision) {
  let persisted=initialRevision,ongoing=null,wanted=initialRevision;
  async function drain(){
    while(persisted<wanted){
      const value=room.pack(),revision=value.revision;
      await store.save({digest:sha(JSON.stringify(value)),value});
      persisted=revision;
    }
  }
  async function flush(revision=room.revision) {
    wanted=Math.max(wanted,revision);
    while(persisted<revision){
      if(!ongoing)ongoing=drain().finally(()=>{ongoing=null;});
      await ongoing;
    }
    return persisted;
  }
  return {flush,get revision(){return persisted;}};
}

async function startHost(opts={}) {
  const host=opts.host??'127.0.0.1',port=int(opts.port??4317,0,65535,'port');
  if(typeof host!=='string'||!host.length)throw Error('Invalid host');
  const manifest=opts.spec?factory.validate(JSON.parse(await fs.promises.readFile(path.resolve(opts.spec),'utf8'))):
    factory.defaults({seed:int(opts.seed??4717,0,0xffffffff,'seed'),theme:opts.theme??'cultivation'});
  const base=path.resolve(opts.data??'world-saves');
  const partition=sha(manifest.id).slice(0,24);
  const dir=path.join(base,partition),file=path.join(dir,'room.json');
  await fs.promises.mkdir(dir,{recursive:true});
  const lock=await acquireRoomLock(await fs.promises.realpath(dir));
  let webServer=null,ipcServer=null,pipePath=null;
  try{
    const {AtomicJsonStore}=await import(pathToFileURL(path.join(__dirname,'rncs-durable-store.mjs')).href);
    const store=new AtomicJsonStore({filePath:file,valueRoot:d=>d.digest,verify:d=>Boolean(d?.value&&
      d.value.format==='rncs.coop-room.v1'&&d.value.manifest===manifest.id&&d.digest===sha(JSON.stringify(d.value)))});
    const prior=await store.recover();
    if(prior.status==='CORRUPT')throw Error('World checkpoint integrity check failed; original files preserved.');
    const web=path.resolve(opts.web??path.join(__dirname,'../web'));
    const options={web,kernel:opts.kernel,manifest,seed:manifest.seed,theme:manifest.theme,
      regionLimit:int(opts.regionLimit??1024,1,16384,'region limit'),capacity:int(opts.capacity??64,2,512,'capacity'),
      cold:createColdStore(path.join(dir,'regions'))};
    const room=new WorldRoom(options,prior.value?.value);
    const negotiated=await projection.profile(manifest),frames={full:0,patch:0};
    const disk=durable(room,store,prior.value?.value.revision??-1);
    const subscribers=new Map();let ending=false,portActual,saveError=null,emittedBytes=0,uncompressedEventBytes=0;
    let addresses=[];
    const health=()=>({event:'ready',protocol:1,pid:process.pid,host,boundAddress:webServer?.address()?.address,
      port:portActual,pipe:pipePath,seed:manifest.seed,theme:manifest.theme,
      manifestId:manifest.id,name:manifest.name,revision:room.revision,durableRevision:disk.revision,
      online:room.online().length,capacity:options.capacity,visitors:room.players.size,
      loadedRegions:room.active.size,coldRegions:room.parked.size,subscriptions:subscribers.size,
      emittedBytes,uncompressedEventBytes,joinAddresses:addresses,saveError,frames,
      transport:{full:negotiated.full.agreement.agreementRoot,delta:negotiated.predictive.agreement.agreementRoot}});
    const onRequest=async(req,res)=>{
      try{
        const uri=new URL(req.url,'http://localhost');
        if(ending)throw new RoomError(503,'房间正在保存并关闭。');
        if(uri.pathname.startsWith('/api/')) {
          if(req.method==='POST' && req.headers.origin) {
            let same=false;try{same=new URL(req.headers.origin).host===req.headers.host;}catch{}
            if(!same)throw new RoomError(403,'请求来源与房间不一致。');
          }
          if(req.method==='GET'){
            if(uri.pathname==='/api/health')return send(res,200,health());
            if(uri.pathname==='/api/transport')return send(res,200,{
              offer:negotiated.offer,selected:(uri.searchParams.get('delta')==='1'?negotiated.predictive:negotiated.full).agreement});
            const token=uri.searchParams.get('token');
            const id=token===null?uri.searchParams.get('playerId'):room.authorize(token).id;
            if(id!==null&&!room.players.has(id))throw new RoomError(404,'未知玩家。');
            if(uri.pathname==='/api/state')return send(res,200,room.snapshot(id));
            if(uri.pathname==='/api/events'){
              if(subscribers.size>=options.capacity*3+16)throw new RoomError(429,'观察连接已满。');
              const zip=sse.acceptsGzip(req.headers['accept-encoding']);
              const choice=uri.searchParams.get('delta')==='1'?negotiated.predictive:negotiated.full;
              res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform',
                Vary:'Accept-Encoding',...(zip?{'Content-Encoding':'gzip'}:{}),
                'X-RNCS-Transport':choice.delta?'predictive-delta/1':'full/1',
                'X-RNCS-Agreement':choice.agreement.agreementRoot,
                Connection:'keep-alive','X-Accel-Buffering':'no'});
              const initial=projection.view(room.snapshot(id));
              const s={id,rev:room.revision,blocked:false,delta:choice.delta,zip,prior:choice.delta?initial:null,encoder:sse.stream(res,zip)};
              subscribers.set(res,s);
              const event=projection.frame('state',initial.state,true);frames.full++;
              const sent=s.encoder.write(event);
              s.blocked=!sent.ready;emittedBytes+=sent.wireBytes;uncompressedEventBytes+=sent.plainBytes;
              res.on('drain',()=>{s.blocked=false;});res.on('close',()=>subscribers.delete(res));return;
            }
            throw new RoomError(404,'未知接口。');
          }
          if(req.method!=='POST')throw new RoomError(405,'请求方法不适用。');
          const body=await readBody(req);
          if(uri.pathname==='/api/join'){
            const joined=room.join(body);await disk.flush(joined.state.revision);return send(res,200,joined);
          }
          if(uri.pathname==='/api/input'){
            const ack=room.input(body);
            if(ack.kind!=='move')await disk.flush(ack.revision);
            return send(res,200,ack);
          }
          const p=room.authorize(body.token);
          if(uri.pathname==='/api/leave'){
            room.leave(p);await disk.flush();return send(res,200,{ok:true,revision:room.revision});
          }
          room.touch(p);
          if(uri.pathname==='/api/ping')return send(res,200,{ok:true,revision:room.revision,nextSeq:p.seq+1});
          if(uri.pathname==='/api/save'){const revision=await disk.flush();return send(res,200,{ok:true,revision});}
          if(uri.pathname==='/api/export')return send(res,200,room.export(p));
          throw new RoomError(404,'未知接口。');
        }
        if(!['GET','HEAD'].includes(req.method))throw new RoomError(405,'请求方法不适用。');
        let route;try{route=decodeURIComponent(uri.pathname);}catch{throw new RoomError(400,'无效路径。');}
        const asset=path.resolve(web,'.'+(route==='/'?'/index.html':route));
        if(!asset.startsWith(web+path.sep)||!types[path.extname(asset).toLowerCase()])throw new RoomError(404,'页面不存在。');
        let stat;try{stat=await fs.promises.stat(asset);}catch{throw new RoomError(404,'页面不存在。');}
        if(!stat.isFile())throw new RoomError(404,'页面不存在。');
        res.writeHead(200,{'Content-Type':types[path.extname(asset).toLowerCase()],'Content-Length':stat.size,
          'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
        if(req.method==='HEAD')res.end();else fs.createReadStream(asset).on('error',()=>res.destroy()).pipe(res);
      }catch(e){
        if(!res.headersSent)send(res,e.status||500,{ok:false,message:e.status?e.message:'运行或保存失败。',...e.extra});
        else res.end();
        if(!e.status)console.error('[room]',e.message);
      }
    };
    const server=http.createServer(onRequest);
    webServer=server;
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
    portActual=server.address().port;
    if(opts.pipe!==undefined){
      if(typeof opts.pipe!=='string'||!/^[-a-zA-Z0-9_]{1,72}$/.test(opts.pipe))throw Error('Invalid local pipe name.');
      pipePath=process.platform==='win32'?'\\\\.\\pipe\\'+opts.pipe:path.join(os.tmpdir(),opts.pipe+'.sock');
      ipcServer=http.createServer(onRequest);
      await new Promise((resolve,reject)=>{ipcServer.once('error',reject);ipcServer.listen(pipePath,resolve);});
    }
    await disk.flush();
    let last=performance.now(),accumulator=0,savePending=false;
    let stopping;
    const loop=setInterval(()=>{
      if(ending)return;
      const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;accumulator+=dt;
      const step=accumulator>=1/6;if(step)accumulator-=1/6;
      room.tick(dt,step);
      if(!step)return;
      const packets=new Map();
      for(const [res,s] of subscribers) {
        if(s.blocked||s.rev===room.revision)continue;
        const key=room.areaFor(s.id).info.key;
        if(!packets.has(key))packets.set(key,projection.view(room.snapshot(s.id)));
        const current=packets.get(key),selected=projection.next(s.prior,current,s.delta,s.zip);
        const sent=s.encoder.write(selected.packet);frames[selected.type]++;
        s.prior=s.delta?current:null;
        s.blocked=!sent.ready;emittedBytes+=sent.wireBytes;uncompressedEventBytes+=sent.plainBytes;s.rev=room.revision;
      }
    },50);
    const auto=setInterval(()=>{
      if(savePending||disk.revision>=room.revision)return;
      savePending=true;disk.flush().then(()=>{saveError=null;}).catch(e=>{saveError=e.code||e.message;})
        .finally(()=>{savePending=false;});
    },2000);
    addresses=host==='0.0.0.0'?Object.values(os.networkInterfaces()).flat().filter(v=>v&&!v.internal&&v.family==='IPv4')
      .map(v=>'http://'+v.address+':'+portActual):[];
    const url='http://'+(host==='0.0.0.0'?'127.0.0.1':host.includes(':')?'['+host+']':host)+':'+portActual;
    function close(){
      if(stopping)return stopping;
      ending=true;clearInterval(loop);clearInterval(auto);
      for(const s of subscribers.values())s.encoder.end();subscribers.clear();
      stopping=(async()=>{
        try{
          await Promise.all([server,ipcServer].filter(Boolean).map(s=>new Promise(r=>{s.close(r);s.closeIdleConnections();})));
          for(const p of room.online())room.leave(p);
          await disk.flush();
        }finally{await new Promise(r=>lock.close(r));}
      })();
      return stopping;
    }
    return {url,port:portActual,pipe:pipePath,addresses,health,close};
  }catch(e){
    if(webServer?.listening)await new Promise(r=>webServer.close(r));
    if(ipcServer?.listening)await new Promise(r=>ipcServer.close(r));
    await new Promise(r=>lock.close(r));throw e;
  }
}

module.exports={startHost,parse};
if(require.main===module){
  startHost(parse(process.argv.slice(2))).then(server=>{
    console.log(JSON.stringify({...server.health(),url:server.url,addresses:server.addresses}));
    const exit=()=>server.close().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1);});
    process.on('SIGTERM',exit);process.on('SIGINT',exit);
    process.on('message',m=>{if(m?.type==='shutdown')exit();});
  }).catch(e=>{console.error(e.message);process.exitCode=1;});
}
