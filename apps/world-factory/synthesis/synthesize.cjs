'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {compileProduction}=require('../gameplay/production.cjs');

const LIMITS={resources:6,mass:10,depth:7,maxSearch:3000000};
const defaults={participants:1,minSteps:1,maxSteps:4,minJointSteps:0,maxArity:2,synchrony:.75,propagation:.5,persistence:.6};
const fail=(reason,witness)=>({ok:false,reason,witness});
const sum=values=>values.reduce((a,b)=>a+b,0);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const same=(a,b)=>a.every((v,i)=>v===b[i]);
const digest=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');

function prepare(goal){
    if(!goal||typeof goal!=='object'||Array.isArray(goal))return fail('invalid-goal',{});
    const {resources,initial,target}=goal;
    if(!Array.isArray(resources)||!integer(resources.length,1,LIMITS.resources)||new Set(resources).size!==resources.length||
        resources.some(s=>typeof s!=='string'||!s.trim()||s!==s.trim()||s.length>64||/[\u0000-\u001f\u007f]/.test(s)))return fail('invalid-resource-alphabet',{maximum:LIMITS.resources});
    if([initial,target].some(a=>!Array.isArray(a)||a.length!==resources.length||a.some(v=>!integer(v,0,LIMITS.mass))))return fail('invalid-stock-vector',{maximum:LIMITS.mass});
    if(sum(initial)!==sum(target))return fail('mass-mismatch',{supplied:sum(initial),requested:sum(target)});
    if(sum(initial)>LIMITS.mass)return fail('stock-outside-grammar',{total:sum(initial),maximum:LIMITS.mass});
    const raw=goal.experience??{};
    if(typeof raw!=='object'||Array.isArray(raw))return fail('invalid-experience',{});
    if(Object.keys(raw).some(k=>!Object.hasOwn(defaults,k)))return fail('unsupported-experience',{accepted:Object.keys(defaults)});
    if(Object.keys(goal).some(k=>!['resources','initial','target','experience','maxCost','maxSearch','blockedTransfers'].includes(k)))return fail('unsupported-goal-field',{accepted:['resources','initial','target','experience','maxCost','maxSearch','blockedTransfers']});
    const e={...defaults,...raw};
    if(!integer(e.participants,1,4)||!integer(e.minSteps,0,LIMITS.depth)||!integer(e.maxSteps,0,LIMITS.depth)||e.minSteps>e.maxSteps||
        !integer(e.minJointSteps,0,LIMITS.depth)||!integer(e.maxArity,1,2)||[e.synchrony,e.propagation,e.persistence].some(v=>!Number.isFinite(v)||v<0||v>1))return fail('invalid-experience',{limits:LIMITS});
    if(e.minJointSteps>e.maxSteps||e.minJointSteps>0&&(e.maxArity<2||resources.length<3||sum(initial)<2))return fail('joint-input-infeasible',{minJointSteps:e.minJointSteps,maxSteps:e.maxSteps,maxArity:e.maxArity,mass:sum(initial),resourceCount:resources.length});
    const blocked=goal.blockedTransfers??[];
    if(!Array.isArray(blocked)||blocked.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(s=>!resources.includes(s))))return fail('invalid-transfer-exclusion',{});
    const maxCost=goal.maxCost??e.maxSteps*e.maxArity,maxSearch=goal.maxSearch??300000;
    if(!Number.isSafeInteger(maxCost)||maxCost<0)return fail('invalid-cost-limit',{});
    if(!integer(maxSearch,1,LIMITS.maxSearch))return fail('invalid-search-limit',{maximum:LIMITS.maxSearch});
    return {ok:true,resources,initial,target,e,blocked,maxCost,maxSearch};
}

function baskets(n,mass){
    const out=[];
    function visit(slots,remaining,minimum){
        if(!remaining){out.push(slots);return;}
        for(let i=minimum;i<n;i++)visit([...slots,i],remaining-1,i);
    }
    visit([],mass,0);return out;
}
function enumerate(c){
    const n=c.resources.length,rules=[];
    const forbidden=new Set(c.blocked.map(([a,b])=>c.resources.indexOf(a)*n+c.resources.indexOf(b)));
    for(let mass=1;mass<=c.e.maxArity;mass++){
        const pool=baskets(n,mass);
        for(const input of pool)for(const output of pool){
            if(input.some(i=>output.some(j=>j===i||forbidden.has(i*n+j))))continue;
            const left=Array(n).fill(0),right=Array(n).fill(0);
            for(const i of input)left[i]++;
            for(const j of output)right[j]++;
            const basket=a=>Object.fromEntries(c.resources.flatMap((label,i)=>a[i]?[[label,a[i]]]:[]));
            const id=rules.length,action='r'+id;
            const link=mass===1?{from:c.resources[input[0]],to:c.resources[output[0]],cost:mass,action}:
                {inputs:basket(left),outputs:basket(right),cost:mass,action};
            rules.push({id,left,delta:right.map((q,i)=>q-left[i]),cost:mass,joint:new Set(input).size>1,link});
        }
    }
    return rules;
}
function before(a,b){return a.bound<b.bound||a.bound===b.bound&&(a.depth>b.depth||a.depth===b.depth&&a.order<b.order);}
function insert(h,v){
    let i=h.length;h.push(v);
    while(i>0){const j=(i-1)>>1;if(!before(v,h[j]))break;h[i]=h[j];i=j;}
    h[i]=v;
}
function take(h){
    const first=h[0],last=h.pop();
    if(h.length){let i=0;for(let j=1;j<h.length;j=i*2+1){if(j+1<h.length&&before(h[j+1],h[j]))j++;
        if(!before(h[j],last))break;h[i]=h[j];i=j;}h[i]=last;}
    return first;
}
function remainder(c,stock,depth,joint){
    const missing=sum(stock.map((q,i)=>Math.max(c.target[i]-q,0)));
    const needSteps=Math.max(0,c.e.minSteps-depth),needJoint=Math.max(0,c.e.minJointSteps-joint);
    return {cost:Math.max(missing,needSteps+needJoint,2*needJoint),steps:Math.max(needSteps,needJoint,Math.ceil(missing/c.e.maxArity))};
}

function synthesize(goal){
    const c=prepare(goal);if(!c.ok)return c;
    const rules=enumerate(c),queue=[],tried=new Set();
    const metrics={candidateRules:rules.length,entriesExpanded:0,recipeChecks:0,networksCompiled:0,peakFrontier:1};
    const remaining=remainder(c,c.initial,0,0);
    if(remaining.cost>c.maxCost||remaining.steps>c.e.maxSteps)return fail('lower-bound-exceeds-limit',{...remaining,maxCost:c.maxCost,maxSteps:c.e.maxSteps,...metrics});
    let serial=0;
    insert(queue,{stock:c.initial,states:[c.initial.join(',')],path:[],spent:0,joint:0,depth:0,bound:remaining.cost,order:serial++});
    while(queue.length){
        const u=take(queue);metrics.entriesExpanded++;
        if(same(u.stock,c.target)){
            if(u.depth<c.e.minSteps||u.joint<c.e.minJointSteps)continue;
            const ids=[...new Set(u.path)].sort((a,b)=>a-b),key=ids.join(',');
            if(tried.has(key))continue;
            tried.add(key);metrics.networksCompiled++;
            const spec={resources:c.resources.slice(),initial:c.initial.slice(),target:c.target.slice(),links:ids.map(id=>rules[id].link)};
            let compiled=compileProduction(spec);
            if(!compiled.ok)continue;
            if(compiled.required.some(v=>v===0)){
                spec.links=spec.links.filter((_,i)=>compiled.required[i]>0);
                compiled=compileProduction(spec);
                if(!compiled.ok)continue;
            }
            const jointCount=sum(compiled.plan.map(p=>p.inputs&&Object.keys(p.inputs).length>1?p.units:0));
            if(compiled.minimumSteps<c.e.minSteps||compiled.minimumSteps>c.e.maxSteps||jointCount<c.e.minJointSteps||compiled.minimumCost>c.maxCost)continue;
            const worldCooperation=c.e.participants===1?null:{participants:c.e.participants,synchrony:c.e.synchrony,propagation:c.e.propagation,persistence:c.e.persistence};
            return {ok:true,production:spec,worldCooperation,certificate:{inputSHA256:digest(goal),minimumRuntimeCost:compiled.minimumCost,
                runtimeSteps:compiled.minimumSteps,jointInputSteps:jointCount,links:spec.links.length,compiledPlan:compiled.plan,
                searchPath:u.path.map(id=>rules[id].link.action),fitness:{minSteps:c.e.minSteps,maxSteps:c.e.maxSteps,minJointSteps:c.e.minJointSteps},
                lowerBoundAtAcceptance:u.bound,optimality:'minimum executable material-unit cost in the declared simple-trajectory grammar',...metrics}};
        }
        if(u.depth>=c.e.maxSteps)continue;
        for(const rule of rules){
            if(metrics.recipeChecks>=c.maxSearch)return fail('search-budget',{reachability:'undetermined',frontier:queue.length+1,lowerBound:u.bound,...metrics});
            metrics.recipeChecks++;
            if(u.spent+rule.cost>c.maxCost||rule.left.some((q,i)=>q>u.stock[i]))continue;
            const stock=u.stock.map((v,i)=>v+rule.delta[i]),key=stock.join(',');
            if(u.states.includes(key))continue;
            const spent=u.spent+rule.cost,joint=u.joint+Number(rule.joint),depth=u.depth+1;
            const h=remainder(c,stock,depth,joint),bound=spent+h.cost;
            if(bound>c.maxCost||depth+h.steps>c.e.maxSteps)continue;
            insert(queue,{stock,states:[...u.states,key],path:[...u.path,rule.id],spent,joint,depth,bound,order:serial++});
        }
        metrics.peakFrontier=Math.max(metrics.peakFrontier,queue.length);
    }
    return fail('unreachable-in-bounded-grammar',{...metrics,maxDepth:c.e.maxSteps,maxCost:c.maxCost,queueExhausted:true});
}

function build(base,goal,output,options={}){
    const result=synthesize(goal);if(!result.ok)return result;
    const goals={...base.goals,production:result.production};
    if(result.worldCooperation)goals.cooperation=result.worldCooperation;
    const {compileTo}=require('../factory/cli.cjs');
    const finalPath=path.resolve(output),parent=path.dirname(finalPath);
    const requireFresh=()=>{if(fs.lstatSync(finalPath,{throwIfNoEntry:false}))throw Error('Output path already exists: '+finalPath);};
    requireFresh();fs.mkdirSync(parent,{recursive:true});
    const privateDir=fs.mkdtempSync(path.join(parent,'.rncs-synthesis-'));
    try{
        const stage=path.join(privateDir,'world');
        const generated=compileTo({...base,goals},stage,options);
        const compiled=path.join(stage,'compiled');
        const read=name=>JSON.parse(fs.readFileSync(path.join(compiled,name),'utf8'));
        const write=(name,obj)=>fs.writeFileSync(path.join(compiled,name),JSON.stringify(obj,null,2)+'\n',{flag:'wx'});
        const hashFile=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
        const backend=read('build-receipt.json'),production=read('world.json').production;
        const tool=path.join(stage,'synthesis','synthesize.cjs');
        fs.mkdirSync(path.dirname(tool));fs.copyFileSync(__filename,tool,fs.constants.COPYFILE_EXCL);
        write('synthesis-request.json',{world:base,goal});
        write('synthesis-receipt.json',{
            schema:'rncs.inventory-synthesis-receipt/1',world:generated.world,production:production.id,
            hashes:{requestSHA256:hashFile(path.join(compiled,'synthesis-request.json')),solverSHA256:hashFile(tool),
                originalBuildReceiptSHA256:hashFile(path.join(compiled,'build-receipt.json')),
                factorySHA256:backend.commonSHA256['factory/cli.cjs'],compilerSHA256:backend.compilerSHA256,
                sourceGoalsSHA256:hashFile(path.join(compiled,'source-goals.json')),worldManifestSHA256:hashFile(path.join(compiled,'world.json')),
                fieldProgramSHA256:backend.programSHA256},
            certificate:result.certificate,worldCooperation:result.worldCooperation,
            linkMapping:production.links.map((link,index)=>({action:link.action,index,requiredUnits:production.required[index],
                generated:result.production.links[index],compiled:link}))
        });
        // The staged directory is complete and nonempty before its single public rename.
        // A competing writer which has already published a package wins the race.
        requireFresh();fs.renameSync(stage,finalPath);
        return {...result,generated:{...generated,directory:finalPath}};
    }finally{
        // Only the private directory created by this invocation can be cleaned here.
        fs.rmSync(privateDir,{recursive:true,force:true});
    }
}
if(require.main===module){
    try{
        const [command,...args]=process.argv.slice(2);
        const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
        let result;
        if(command==='solve'&&args.length===1)result=synthesize(read(args[0]));
        else if(command==='build'&&args.length===3)result=build(read(args[0]),read(args[1]),args[2]);
        else if(args.length===1&&command){const request=read(command);result=build(request.world,request.goal,args[0]);}
        else throw Error('Usage: node synthesis/synthesize.cjs <request.json> <new-output-dir> | solve <goal.json> | build <world.json> <goal.json> <new-output-dir>');
        console.log(JSON.stringify(result,null,2));if(!result.ok)process.exitCode=1;
    }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={synthesize,build,LIMITS};
