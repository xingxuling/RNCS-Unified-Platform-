import fs from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const registry=JSON.parse(fs.readFileSync(path.join(root,'rncs.modules.json'),'utf8'));
const results=[];
const skip=new Set(['autorag','aetherfusion']);
const seenCommands=new Set();
const timeoutOverride=process.env.RNCS_TEST_COMMAND_TIMEOUT_MS;
const defaultTimeoutMs=240000;
const only=new Set((process.env.RNCS_TEST_ONLY??'').split(',').map(x=>x.trim()).filter(Boolean));
const npmCli=process.env.npm_execpath;
const childEnv=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.toLowerCase().startsWith('npm_')&&!['init_cwd','node_channel_fd','tmpdir','tmp','temp'].includes(key.toLowerCase())));

function tokenize(command){
  const tokens=[];let current='';let quote=null;
  for(const char of command){
    if(quote){if(char===quote)quote=null;else current+=char;continue;}
    if(char==='"'||char==="'"){quote=char;continue;}
    if(/\s/.test(char)){if(current){tokens.push(current);current='';}}else current+=char;
  }
  if(current)tokens.push(current);
  return tokens;
}
function terminateTestProcess(child,signal){
  if(!child.pid)return;
  if(process.platform==='win32'){
    const killer=spawn('taskkill.exe',['/pid',String(child.pid),'/t','/f'],{stdio:'ignore',windowsHide:true});
    killer.once('error',()=>child.kill(signal));
    killer.once('exit',code=>{if(code!==0)child.kill(signal);});
    return;
  }
  try{process.kill(-child.pid,signal);}catch(error){if(error.code!=='ESRCH')child.kill(signal);}
}

async function run(id,command,configuredTimeout=defaultTimeoutMs){
  const timeoutMs=Number(timeoutOverride??configuredTimeout);
  if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>2_147_483_647)throw new Error(`Invalid test timeout for ${id}`);
  const [rawExecutable,...args]=tokenize(command);
  const useNpmCli=rawExecutable==='npm'&&npmCli;
  const executable=useNpmCli?process.execPath:(process.platform==='win32'&&rawExecutable==='npm'?'npm.cmd':rawExecutable);
  const spawnArgs=useNpmCli?[npmCli,...args]:args;
  const testScratchDir=fs.mkdtempSync(path.resolve(tmpdir(),'rncs-test-'));
  const env={...childEnv,TMPDIR:testScratchDir,TMP:testScratchDir,TEMP:testScratchDir};
  const started=performance.now();
  console.log(`\n===== ${id} =====\n$ ${command}`);
  const result=await new Promise(resolve=>{
    const child=spawn(executable,spawnArgs,{cwd:root,stdio:'inherit',env,windowsHide:true,detached:process.platform!=='win32'});
    let timedOut=false;
    let forceTimer;
    const timer=setTimeout(()=>{
      timedOut=true;
      terminateTestProcess(child,'SIGTERM');
      forceTimer=setTimeout(()=>terminateTestProcess(child,'SIGKILL'),5000).unref();
    },timeoutMs);
    child.once('error',error=>{clearTimeout(timer);clearTimeout(forceTimer);resolve({status:1,signal:null,timedOut,error:error.message});});
    child.once('close',(code,signal)=>{
      clearTimeout(timer);
      clearTimeout(forceTimer);
      if(timedOut&&process.platform!=='win32')terminateTestProcess(child,'SIGKILL');
      resolve({status:timedOut?124:(code??1),signal:signal??null,timedOut,error:null});
    });
  }).catch(error=>({status:1,signal:null,timedOut:false,error:error.message}));
  const elapsedMs=Math.round((performance.now()-started)*1000)/1000;
  let temporaryDirectory;
  if(result.status===0){
    try{await fs.promises.rm(testScratchDir,{recursive:true,force:true,maxRetries:3});}
    catch(error){temporaryDirectory=testScratchDir;console.warn(`Could not remove temporary files for ${id}. ${error.message}`);}
  }else{
    temporaryDirectory=testScratchDir;
    console.warn(`Temporary files for ${id} are in ${testScratchDir}`);
  }
  const record={id,command,timeoutMs,elapsedMs,...result,...(temporaryDirectory?{temporaryDirectory}:{})};results.push(record);return record;
}
for(const module of registry.modules.filter(item=>!skip.has(item.id)&&(!only.size||only.has(item.id)))){
  if(seenCommands.has(module.test))continue;
  seenCommands.add(module.test);
  if((await run(module.id,module.test,module.testTimeoutMs)).status!==0)break;
}
if(!only.size&&results.every(item=>item.status===0)){
  for(const command of ['npm run test:integration','npm run test:e2e']) if((await run(command,command)).status!==0)break;
}
const report={format:'rncs.test-orchestration-report.v0.6',suiteVersion:registry.suiteVersion,commandTimeoutMs:Number(timeoutOverride??defaultTimeoutMs),results,passed:results.filter(item=>item.status===0).length,total:results.length,elapsedMs:Math.round(results.reduce((sum,item)=>sum+item.elapsedMs,0)*1000)/1000};
fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});
fs.writeFileSync(path.join(root,'artifacts/test-results.json'),JSON.stringify(report,null,2)+'\n');
if(results.some(item=>item.status!==0))process.exitCode=1;
