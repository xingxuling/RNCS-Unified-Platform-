'use strict';
// Exact finite Moore quotient for one observer of the shipped production ledger.
const fs=require('node:fs'),path=require('node:path');
const {compileProduction,createProduction}=require('../gameplay/production.cjs');
const factory=require('../factory/compiler.cjs');
const LIMITS=Object.freeze({states:2048,edges:32768,refineCells:8000000});
function resolveInput(input) {
  let w;
  if(input?.schema===factory.type)w=factory.validate(input);
  else if(input?.goals)w=factory.compile(input);
  if(w){
    if(!w.production)return {ok:false,status:'not-applicable',reason:'world-has-no-production-ledger',manifest:w.id};
    return {ok:true,compiled:w.production,manifest:w.id};
  }
  const c=compileProduction(input);return c.ok?{ok:true,compiled:c,manifest:null}:
    {ok:false,status:'invalid-production',reason:c.reason,witness:c.witness};
}
function budget(n,fallback,max) {
  if(n==null)return fallback;
  if(!Number.isSafeInteger(n)||n<0||n>max)throw RangeError('Cap outside supported range');
  return n;
}
function explore(compiled,options={}) {
  const cap=budget(options.states,LIMITS.states,LIMITS.states),edgeCap=budget(options.edges,LIMITS.edges,LIMITS.edges);
  const actions=[...new Set(compiled.links.map(l=>l.action))];
  const records=[],transitions=[],seen=new Map();let tested=0,disabled=0;
  function admit(rt,source,action) {
    const saved=rt.save(),key=saved.used.join(',');
    if(seen.has(key))return seen.get(key);
    if(records.length>=cap)return -1;
    const i=records.length,st=rt.publicState();
    records.push({used:saved.used,completed:st.completed,inventory:st.inventory,source,action});
    seen.set(key,i);return i;
  }
  function limited(reason,source,next) {
    return {status:'prelimit',reason,complete:false,admitted:records.length,closedRows:transitions.length,
      testedEdges:tested,cap,edgeCap,pending:{source,action:next},claim:'no exact quotient certified'};
  }
  if(admit(createProduction(compiled),null,null)<0)return limited('state-cap',null,null);
  for(let i=0;i<records.length;i++){
    const row=[];
    for(const action of actions){
      if(tested>=edgeCap)return limited('edge-cap',i,action);
      const rt=createProduction(compiled,{schema:compiled.schema,id:compiled.id,used:records[i].used});
      const receipt=rt.act(action);tested++;
      if(!receipt.changed)disabled++;
      const next=admit(rt,i,action);
      if(next<0)return limited('state-cap',i,action);
      row.push(next);
    }
    transitions.push(row);
  }
  return {status:'closed',actions,records,transitions,testedEdges:tested,disabledAttempts:disabled};
}
function refine(graph) {
  const labels=graph.actions,n=graph.records.length;
  function group(signatures){
    const keys=new Map();const g=Uint32Array.from(signatures,s=>{if(!keys.has(s))keys.set(s,keys.size);return keys.get(s);});
    return {g,size:keys.size};
  }
  let part=group(graph.records.map(s=>s.completed?'1':'0')),work=0;
  const history=[part.g],counts=[part.size];
  while(true){
    work+=n*(1+labels.length);
    if(work>LIMITS.refineCells)return {status:'prelimit',complete:false,reason:'refinement-work-cap',work,cap:LIMITS.refineCells,
      closedSourceStates:n,knownPartitionClasses:part.size,claim:'no minimal quotient certified'};
    const next=group(graph.transitions.map((r,i)=>[part.g[i],...r.map(j=>part.g[j])].join(',')));
    if(next.size===part.size)break; // signatures include each state's previous class
    history.push(next.g);counts.push(next.size);part=next;
  }
  const map=Array.from(part.g),reps=new Array(part.size),classSizes=new Array(part.size).fill(0);
  for(let i=0;i<n;i++){reps[map[i]]??=i;classSizes[map[i]]++;}
  const transitions=reps.map(i=>graph.transitions[i].map(j=>map[j])),outputs=reps.map(i=>graph.records[i].completed);
  for(let i=0;i<n;i++) {
    if(outputs[map[i]]!==graph.records[i].completed||graph.transitions[i].some((j,a)=>transitions[map[i]][a]!==map[j]))
      throw Error('Projection fails output/transition factorization');
  }
  let pair=null;
  if(history.length>1){
    const prev=history.at(-2),first=new Map();
    for(let i=0;i<n&&!pair;i++){
      if(first.has(prev[i])&&map[first.get(prev[i])]!==map[i])pair=[first.get(prev[i]),i];
      else if(!first.has(prev[i]))first.set(prev[i],i);
    }
  } else if(part.size>1)pair=[reps[0],reps[1]];
  let witness=null;
  if(pair){
    let [p,q]=pair;const depth=history.findIndex(a=>a[p]!==a[q]),word=[];
    for(let k=depth;k>0;k--){
      const a=graph.transitions[p].findIndex((u,i)=>history[k-1][u]!==history[k-1][graph.transitions[q][i]]);
      if(a<0)throw Error('Missing separating transition');
      word.push(labels[a]);p=graph.transitions[p][a];q=graph.transitions[q][a];
    }
    const end=[graph.records[p].completed,graph.records[q].completed];
    if(end[0]===end[1])throw Error('Invalid separating word');
    witness={pair,word,length:depth,allShorterWordsAgreeThrough:depth-1,endObservations:end};
  }
  return {status:'exact',complete:true,initial:map[0],map,reps,classSizes,transitions,outputs,
    refinementClassCounts:counts,refinementWorkCells:work,witness,actions:labels};
}
function inspect(input,options={}) {
  const r=resolveInput(input);if(!r.ok)return r;
  const graph=explore(r.compiled,options);
  if(graph.status!=='closed')return {...graph,manifest:r.manifest,productionId:r.compiled.id};
  const quotient=refine(graph);
  return {...quotient,productionId:r.compiled.id,manifest:r.manifest,
    sourceStates:graph.records.length,sourceEdges:graph.testedEdges,disabledAttempts:graph.disabledAttempts,
    observer:'completion boolean after each action, including the empty word; acceptance, reward, costs and inventories unobserved',
    stateIdentity:'used-count vector under one fixed compiled production id, reachable from initial stock',
    ...(quotient.complete?{source:graph.records,sourceTransitions:graph.transitions}: {})};
}
function code(q) {
  if(!q.complete)throw Error('Exact closure required before emission');
  const spec=JSON.stringify({initial:q.initial,actions:q.actions,output:q.outputs,transitions:q.transitions});
  return "'use strict';\nconst d="+spec+";\n"+
   "const names=new Map(d.actions.map((s,i)=>[s,i]));\n"+
   "function check(i){if(!Number.isInteger(i)||i<0||i>=d.output.length)throw RangeError('Unknown class');}\n"+
   "function observe(i=d.initial){check(i);return d.output[i];}\n"+
   "function step(i,a){check(i);if(!names.has(a))throw RangeError('Action outside declared alphabet');return d.transitions[i][names.get(a)];}\n"+
   "function run(word,i=d.initial){for(const a of word)i=step(i,a);return {state:i,completed:observe(i)};}\n"+
   "module.exports={initial:d.initial,actions:d.actions.slice(),observe,step,run};\n";
}
function publish(output,q) {
  const destination=path.resolve(output),parent=path.dirname(destination);
  fs.mkdirSync(parent,{recursive:true});
  function requireNew() {
    try {fs.lstatSync(destination);}
    catch(error){if(error.code==='ENOENT')return;throw error;}
    throw new Error('Select a new output directory: '+destination);
  }
  requireNew();
  // The two public files become reachable together. Concurrent CLI publishers
  // either move their complete, nonempty directory or see an existing result.
  const stage=fs.mkdtempSync(path.join(parent,'.rncs-quotient-'));
  let moved=false;
  try {
    fs.writeFileSync(path.join(stage,'receipt.json'),JSON.stringify(q,null,2),{flag:'wx'});
    if(q.complete)fs.writeFileSync(path.join(stage,'machine.cjs'),code(q),{flag:'wx'});
    requireNew();
    fs.renameSync(stage,destination);moved=true;
  }finally{
    if(!moved){
      for(const name of ['machine.cjs','receipt.json']){
        try{fs.unlinkSync(path.join(stage,name));}catch(error){if(error.code!=='ENOENT')throw error;}
      }
      fs.rmdirSync(stage);
    }
  }
}
if(require.main===module){
  const [input,output,maxStates,maxEdges]=process.argv.slice(2);
  if(!input||!output)throw Error('Usage: node quotient/inspect.cjs <input.json> <new-directory> [maxStates] [maxEdges]');
  const raw=fs.readFileSync(input,'utf8').replace(/^\uFEFF/,'');
  const q=inspect(JSON.parse(raw),{states:maxStates===undefined?undefined:Number(maxStates),edges:maxEdges===undefined?undefined:Number(maxEdges)});
  publish(output,q);
  console.log(JSON.stringify({status:q.status,source:q.sourceStates,classes:q.outputs?.length,reason:q.reason}));
}
module.exports={LIMITS,inspect,code,resolveInput,explore,refine,publish};
