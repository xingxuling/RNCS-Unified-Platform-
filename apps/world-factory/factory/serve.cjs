'use strict';
// Child of the desktop creator. A closed creator pipe also closes the save-backed host.
const readline=require('node:readline');
const {startHost,parse}=require('../server/host.cjs');
(async()=>{
  const server=await startHost(parse(process.argv.slice(2)));
  console.log(JSON.stringify({...server.health(),url:server.url,addresses:server.addresses}));
  const commands=readline.createInterface({input:process.stdin});
  let stopping=false;
  async function stop(){
    if(stopping)return;stopping=true;
    await server.close();process.exit(0);
  }
  commands.on('line',line=>{if(line==='stop')stop().catch(e=>{console.error(e.message);process.exit(1);});});
  commands.on('close',()=>stop().catch(e=>{console.error(e.message);process.exit(1);}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
