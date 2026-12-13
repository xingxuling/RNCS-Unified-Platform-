import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {normalizeBuildRequest,buildProject,readJson} from '../src/index.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const projectFile=path.join(root,'examples','冰境试炼.unified-project.json');

function makeFakeGradle(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rbf-gradle-'));
 const file=path.join(dir,'gradle');
 const python=process.platform==='win32'?'python':'python3';
 const script=[
  '#!/usr/bin/env sh',
  'if [ "$1" = "--version" ]; then printf "Welcome to Gradle 8.7!\\n\\nGradle 8.7\\n"; exit 0; fi',
  '[ "$ANDROID_HOME" = "$RBF_ANDROID_SDK_ROOT" ] && [ "$ANDROID_SDK_ROOT" = "$ANDROID_HOME" ] || exit 90',
  'mkdir -p app/build/outputs/apk/debug',
  python+" - <<'PY'",
  'import zipfile',
  "with zipfile.ZipFile('app/build/outputs/apk/debug/app-debug.apk','w') as z:",
  " z.writestr('AndroidManifest.xml',b'mock')",
  " z.writestr('classes.dex',b'dex')",
  'PY',
 ].join('\n');
 fs.writeFileSync(file,script,{mode:0o755});
 return file;
}

function fixture(t){
 const sdk=fs.mkdtempSync(path.join(os.tmpdir(),'rbf-sdk-'));
 const gradle=makeFakeGradle();
 const out=fs.mkdtempSync(path.join(os.tmpdir(),'rbf-apk-'));
 for(const [key,value] of Object.entries({RBF_ANDROID_SDK_ROOT:sdk,RBF_GRADLE_COMMAND:gradle})){
  const previous=process.env[key];
  process.env[key]=value;
  t.after(()=>{if(previous===undefined)delete process.env[key];else process.env[key]=previous;});
 }
 t.after(()=>{
  for(const dir of [sdk,path.dirname(gradle),out])fs.rmSync(dir,{recursive:true,force:true});
 });
 const app={app_id:'com.taowind.apk',title:'安卓验收',version_name:'0.2.0',version_code:2};
 const build=()=>buildProject(normalizeBuildRequest({project_file:projectFile,output_dir:out,targets:['android-apk'],app}));
 return {sdk,out,app,build,manifest:path.join(out,'android-apk','android-build-manifest.json')};
}

test('自动 APK 目标执行 Gradle，清单记录没有 SDK 工具的验证状态',t=>{
 const {out,build,manifest}=fixture(t);
 const result=build();
 const m=readJson(manifest);
 assert.equal(fs.readFileSync(path.join(out,'android-apk',m.artifact)).subarray(0,2).toString(),'PK');
 assert.equal(m.apk_built,true);
 assert.equal(m.signed,true);
 assert.equal(m.signing_identity,'android-debug-keystore');
 assert.equal(m.signature_verification.status,'not-run');
 assert.deepEqual(m.package_verification,{status:'not-run',reason:'aapt-unavailable'});
 assert.equal(readJson(path.join(out,'build-preflight.json')).checks.find(check=>check.capability==='toolchain.gradle').version,'Gradle 8.7');
 assert.equal(result.verification.valid,true);
});

test('APK metadata evidence comes from the SDK and a stale APK cannot replace the build',t=>{
 const {sdk,app,build,manifest}=fixture(t);
 const windows=process.platform==='win32';
 const tools=path.join(sdk,'build-tools','35.0.0');
 fs.mkdirSync(tools,{recursive:true});
 const aapt=path.join(tools,windows?'aapt.bat':'aapt');
 const setBadging=targetSdk=>{
  const lines=[
   `package: name='${app.app_id}' versionCode='${app.version_code}' versionName='${app.version_name}' compileSdkVersion='35'`,
   "sdkVersion:'24'",
   `targetSdkVersion:'${targetSdk}'`,
   'application-debuggable',
   `launchable-activity: name='${app.app_id}.MainActivity'  label='' icon=''`,
  ];
  const script=windows?['@echo off',...lines.map(line=>`echo ${line}`)].join('\r\n')+'\r\n'
   :['#!/usr/bin/env sh','cat <<\'BADGING\'',...lines,'BADGING'].join('\n')+'\n';
  fs.writeFileSync(aapt,script,{mode:0o755});
 };
 setBadging(35);
 assert.equal(build().verification.valid,true);
 const m=readJson(manifest);
 assert.deepEqual(m.package_verification,{status:'verified',app_id:app.app_id,version_code:2,version_name:'0.2.0',
  min_sdk:24,target_sdk:35,compile_sdk:35,launch_activity:`${app.app_id}.MainActivity`,debuggable:true});
 app.version_code=3;
 setBadging(34);
 assert.throws(build,{code:'ANDROID_APK_METADATA_MISMATCH',details:{mismatches:[{field:'target_sdk',expected:35,actual:34}]}});
 assert.deepEqual(readJson(manifest),m);
});
