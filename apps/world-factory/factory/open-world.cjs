'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||'.');
const file=path.join(root,'compiled','world.json');
if(!fs.existsSync(file))throw Error('请选择含 compiled/world.json 的世界目录');
const {startHost}=require(path.join(root,'server','host.cjs'));
(async()=>{
    const server=await startHost({host:'127.0.0.1',port:0,spec:file,web:path.join(root,'web'),data:path.join(root,'saves')});
    console.log('世界已开启。打开两个浏览器配置文件可由两位身份加入。\n'+server.url+'\n按 Ctrl+C 保存并退出。');
    if(process.platform==='win32'&&!process.argv.includes('--no-open')){
        const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',server.url],{detached:true,windowsHide:true,stdio:'ignore'});
        browser.on('error',e=>console.error(e.message));browser.unref();
    }
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close().then(()=>process.exit(0)));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
