'use strict';
// Conserved integer production. Single-unit conversions use a transport solver;
// transitions requiring simultaneous inputs use bounded inventory graph search.
const {createHash}=require('node:crypto');
const SCHEMA='rncs.production/1';
const LIMITS=Object.freeze({resources:32,links:256,total:65535,unitCost:1000000,label:64,
  coupledStates:30000,coupledActionChecks:1000000});
const fail=(reason,witness)=>({ok:false,reason,witness});
const sum=a=>a.reduce((s,x)=>s+x,0);
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const validLabel=s=>typeof s==='string'&&s.length>0&&s.length<=LIMITS.label&&s===s.trim()&&!/[\u0000-\u001f\u007f]/.test(s);
const fingerprint=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
function parseBasket(value,ids) {
  if(!value||typeof value!=='object'||Array.isArray(value))return null;
  const entries=Object.entries(value);
  if(!entries.length||entries.some(([r,q])=>!ids.has(r)||!Number.isSafeInteger(q)||q<1||q>LIMITS.total))return null;
  entries.sort(([a],[b])=>ids.get(a)-ids.get(b));
  if(sum(entries.map(x=>x[1]))>LIMITS.total)return null;
  return Object.fromEntries(entries);
}
const basketName=b=>Object.entries(b).map(([name,q])=>q===1?name:q+'×'+name).join(' + ');

function normalize(spec) {
  if(!spec||typeof spec!=='object'||Array.isArray(spec)) return fail('invalid-spec',{required:['resources','initial','target','links']});
  const {resources,initial,target,links}=spec;
  if(!Array.isArray(resources)||resources.length<1||resources.length>LIMITS.resources ||
    !resources.every(validLabel)||new Set(resources).size!==resources.length)
    return fail('invalid-resources',{max:LIMITS.resources,unique:true,labelLength:LIMITS.label});
  const n=resources.length;
  for(const [field,array] of [['initial',initial],['target',target]]) {
    if(!Array.isArray(array)||array.length!==n||!array.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=LIMITS.total)||
       sum(array)>LIMITS.total) return fail('invalid-inventory',{field,expectedLength:n,maxTotal:LIMITS.total});
  }
  if(sum(initial)!==sum(target))return fail('total-mass-mismatch',{initial:sum(initial),target:sum(target)});
  if(!Array.isArray(links)||links.length>LIMITS.links)return fail('invalid-links',{max:LIMITS.links});
  const ids=new Map(resources.map((v,i)=>[v,i])),normalized=[];
  for(const [i,l] of links.entries()) {
    if(!l||!validLabel(l.action)||
       !Number.isSafeInteger(l.cost)||l.cost<0||l.cost>LIMITS.unitCost)
      return fail('invalid-link',{link:i,unitCostLimit:LIMITS.unitCost});
    if(Object.hasOwn(l,'inputs')||Object.hasOwn(l,'outputs')){
      const inputs=parseBasket(l.inputs,ids),outputs=parseBasket(l.outputs,ids);
      if(!inputs||!outputs||Object.hasOwn(l,'from')||Object.hasOwn(l,'to'))return fail('invalid-recipe-basket',{link:i});
      const left=sum(Object.values(inputs)),right=sum(Object.values(outputs));
      if(left!==right)return fail('recipe-does-not-conserve-units',{link:i,inputs:left,outputs:right});
      const from=basketName(inputs),to=basketName(outputs);
      normalized.push(left===1?{from,to,cost:l.cost,action:l.action}:{from,to,cost:l.cost,action:l.action,inputs,outputs});
      continue;
    }
    if(!ids.has(l.from)||!ids.has(l.to))return fail('invalid-link',{link:i,required:'named resource endpoints'});
    normalized.push({from:l.from,to:l.to,cost:l.cost,action:l.action});
  }
  return {ok:true,resources:resources.slice(),initial:initial.slice(),target:target.slice(),links:normalized};
}

function solve(model) {
  const {resources,initial,target,links}=model;
  const n=resources.length,source=n,sink=n+1,graph=Array.from({length:n+2},()=>[]);
  const ids=new Map(resources.map((r,i)=>[r,i]));
  function edge(a,b,capacity,cost,hops) {
    const f={to:b,capacity,cost,hops,original:capacity};
    const r={to:a,capacity:0,cost:-cost,hops:-hops};
    f.reverse=r;r.reverse=f;graph[a].push(f);graph[b].push(r);return f;
  }
  const supplies=[],demands=[];
  for(let i=0;i<n;i++) {
    if(initial[i]>target[i])supplies.push([i,edge(source,i,initial[i]-target[i],0,0)]);
    if(initial[i]<target[i])demands.push([i,edge(i,sink,target[i]-initial[i],0,0)]);
  }
  const amount=sum(supplies.map(pair=>pair[1].capacity));
  // A self edge can be part of the declared vocabulary but cannot help any
  // net transshipment under nonnegative costs and the secondary minimum hops.
  const real=links.map(l=>l.from===l.to?null:edge(ids.get(l.from),ids.get(l.to),amount,l.cost,1));
  let delivered=0,augmentations=0;
  while(delivered<amount) {
    const price=Array(n+2).fill(Infinity),steps=Array(n+2).fill(Infinity),parent=Array(n+2).fill(null);
    price[source]=0;steps[source]=0;
    // Reverse residual arcs can have negative price; shortest paths compare
    // (price,steps) lexicographically and may reroute a previous assignment.
    for(let pass=0;pass<n+1;pass++) {
      let changed=false;
      for(let a=0;a<graph.length;a++)if(price[a]!==Infinity)for(const e of graph[a]) {
        if(!e.capacity)continue;
        const p=price[a]+e.cost,h=steps[a]+e.hops;
        if(p<price[e.to]||(p===price[e.to]&&h<steps[e.to])) {
          price[e.to]=p;steps[e.to]=h;parent[e.to]={a,e};changed=true;
        }
      }
      if(!changed)break;
    }
    if(!parent[sink])return fail('unreachable-allocation',{
      maxDelivered:delivered,required:amount,
      remainingSupply:supplies.filter(([,e])=>e.capacity).map(([i,e])=>({resource:resources[i],units:e.capacity})),
      unmetDemand:demands.filter(([,e])=>e.capacity).map(([i,e])=>({resource:resources[i],units:e.capacity})),
      sourceSideOfResidualCut:resources.filter((r,i)=>price[i]!==Infinity)});
    let volume=Infinity;
    for(let v=sink;v!==source;v=parent[v].a)volume=Math.min(volume,parent[v].e.capacity);
    for(let v=sink;v!==source;v=parent[v].a) {const e=parent[v].e;e.capacity-=volume;e.reverse.capacity+=volume;}
    delivered+=volume;augmentations++;
  }
  const required=real.map(e=>e?e.original-e.capacity:0);
  const remaining=required.slice(),stock=initial.slice(),plan=[];
  // Emit an executable witness even when links were declared downstream first.
  // Every pass consumes at least one positive edge or exhausts a supply.
  while(remaining.some(v=>v>0)) {
    let progress=false;
    for(let i=0;i<links.length;i++) {
      const l=links[i],from=ids.get(l.from),to=ids.get(l.to);
      const units=Math.min(remaining[i],stock[from]);if(!units)continue;
      stock[from]-=units;stock[to]+=units;remaining[i]-=units;
      plan.push({link:i,...l,units});progress=true;
    }
    if(!progress)throw Error('Internal inconsistency in conserved production plan');
  }
  if(!same(stock,target))throw Error('Terminal allocation did not match target');
  return {ok:true,plan,required,minimumCost:sum(required.map((u,i)=>u*links[i].cost)),
    minimumSteps:sum(required),augmentations};
}

function recipes(resources,links) {
  const ids=new Map(resources.map((r,i)=>[r,i]));
  const toSlots=obj=>Object.entries(obj).map(([r,units])=>[ids.get(r),units]);
  return links.map(l=>l.inputs?{input:toSlots(l.inputs),output:toSlots(l.outputs)}:
    {input:[[ids.get(l.from),1]],output:[[ids.get(l.to),1]]});
}
function missing(stock,rule) {return rule.input.filter(([i,q])=>stock[i]<q);}
function applyRule(stock,r,count=1) {
  for(const [i,q] of r.input)stock[i]-=q*count;
  for(const [i,q] of r.output)stock[i]+=q*count;
}
// Heap order includes insertion order only to make equal-optimum witnesses stable.
const less=(a,b)=>a.price<b.price||(a.price===b.price&&(a.steps<b.steps||(a.steps===b.steps&&a.seq<b.seq)));
function push(heap,v) {
  let i=heap.length;heap.push(v);
  while(i){const p=(i-1)>>1;if(!less(v,heap[p]))break;heap[i]=heap[p];i=p;}
  heap[i]=v;
}
function pop(heap) {
  const top=heap[0],last=heap.pop();
  if(heap.length) {
    let i=0;
    for(let j=1;j<heap.length;j=i*2+1) {
      if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;
      if(!less(heap[j],last))break;
      heap[i]=heap[j];i=j;
    }
    heap[i]=last;
  }
  return top;
}
function distributionCount(total,count) {
  // Stars and bars. Domain limits keep the BigInt calculation bounded in size.
  let r=1n;
  for(let i=1;i<count;i++)r=r*BigInt(total+i)/BigInt(i);
  return r;
}
function solveCoupled(model) {
  const {resources,links,initial,target}=model,rule=recipes(resources,links);
  if(same(initial,target))return {ok:true,required:links.map(()=>0),plan:[],minimumCost:0,
    minimumSteps:0,search:{solver:'bounded-stock-graph',settled:1,actionChecks:0}};
  const theoretical=distributionCount(sum(initial),resources.length),budget=theoretical*BigInt(links.length);
  if(theoretical>BigInt(LIMITS.coupledStates)||budget>BigInt(LIMITS.coupledActionChecks))return fail('coupled-search-budget',{
    inventoryVectorUpperBound:theoretical.toString(),actionChecksUpperBound:budget.toString(),
    maximumStates:LIMITS.coupledStates,maximumChecks:LIMITS.coupledActionChecks,reachability:'undetermined'});
  const goal=target.join(','),open=[],best=new Map(),key=initial.join(',');
  const start={key,stock:initial,price:0,steps:0,previous:null,via:-1,seq:0};
  const distance=stock=>sum(stock.map((v,i)=>Math.abs(v-target[i])));
  let nearest=start,nearestDistance=distance(initial),settled=0,actionChecks=0,serial=0;
  best.set(key,start);push(open,start);
  while(open.length) {
    const u=pop(open);
    if(best.get(u.key)!==u)continue;
    settled++;
    if(u.key===goal) {
      const path=[];
      for(let p=u;p.previous;p=p.previous)path.push(p.via);
      path.reverse();
      const required=links.map(()=>0),plan=[];
      for(const i of path) {
        required[i]++;
        if(plan.length && plan.at(-1).link===i)plan.at(-1).units++;
        else plan.push({link:i,...links[i],units:1});
      }
      return {ok:true,plan,required,minimumCost:u.price,minimumSteps:u.steps,
        search:{solver:'bounded-stock-graph',settled,actionChecks,inventoryVectorUpperBound:Number(theoretical)}};
    }
    const d=distance(u.stock);
    if(d<nearestDistance){nearestDistance=d;nearest=u;}
    for(let i=0;i<rule.length;i++) {
      actionChecks++;
      if(missing(u.stock,rule[i]).length)continue;
      const stock=u.stock.slice();applyRule(stock,rule[i]);const key=stock.join(',');
      const price=u.price+links[i].cost,steps=u.steps+1,old=best.get(key);
      if(old&&(old.price<price||(old.price===price&&old.steps<=steps)))continue;
      const v={key,stock,price,steps,previous:u,via:i,seq:++serial};best.set(key,v);push(open,v);
    }
  }
  return fail('unreachable-coupled-allocation',{reachableStates:settled,actionChecks,closestInventory:nearest.stock,
    signedTargetMinusInventory:target.map((v,i)=>v-nearest.stock[i]),
    inputDeficits:rule.map((r,i)=>({action:links[i].action,link:i,requiredTogether:
      missing(nearest.stock,r).map(([j,q])=>({resource:resources[j],available:nearest.stock[j],required:q,missing:q-nearest.stock[j]}))})),
    inventoryVectorUpperBound:Number(theoretical)});
}
function compileProduction(spec) {
  const norm=normalize(spec);if(!norm.ok)return norm;
  const coupled=norm.links.some(l=>l.inputs);
  const solved=coupled?solveCoupled(norm):solve(norm);if(!solved.ok)return solved;
  const {resources,initial,target,links}=norm;
  const id='PL-'+fingerprint([SCHEMA,resources,initial,target,links]).slice(0,24);
  return {ok:true,schema:SCHEMA,id,resources,initial,target,links,...solved};
}

function createProduction(compiled,saved) {
  if(!compiled?.ok||compiled.schema!==SCHEMA)throw new TypeError('A valid compiled production plan is required');
  const {resources,initial,target,links,required}=compiled;
  const coupled=compiled.search?.solver==='bounded-stock-graph';
  const rules=recipes(resources,links);
  let used=Array(links.length).fill(0);
  if(saved!==undefined && saved!==null) {
    if(saved.schema!==SCHEMA||saved.id!==compiled.id||!Array.isArray(saved.used)||saved.used.length!==links.length||
       saved.used.some((v,i)=>!Number.isSafeInteger(v)||v<0||v>required[i]))throw new Error('Incompatible production ledger');
    used=saved.used.slice();
  }
  const inventory=initial.slice();
  for(let i=0;i<links.length;i++)applyRule(inventory,rules[i],used[i]);
  if(inventory.some(v=>v<0))throw Error('Production ledger spends an unavailable input');
  let steps=sum(used),spent=sum(used.map((v,i)=>v*links[i].cost));
  let runIndex=0,runEnd=0;
  if(coupled) {
    const pref=used.map(()=>0);let limit=steps;
    for(const run of compiled.plan) {
      const amount=Math.min(limit,run.units);pref[run.link]+=amount;limit-=amount;
      if(!limit)break;
    }
    if(limit||!same(pref,used))throw Error('Saved compound ledger is outside the certified execution path');
    while(runIndex<compiled.plan.length&&runEnd+compiled.plan[runIndex].units<=steps)
      runEnd+=compiled.plan[runIndex++].units;
  }
  const completed=()=>steps===compiled.minimumSteps;
  function enabled(i) {return required[i]>used[i]&&(!coupled||compiled.plan[runIndex]?.link===i)&&!missing(inventory,rules[i]).length;}
  function publicState() {
    const conversions=links.map((l,i)=>({link:i,...l,remaining:required[i]-used[i],enabled:enabled(i)}))
      .filter((e,i)=>required[i]>0);
    return {id:compiled.id,resources:resources.slice(),inventory:inventory.slice(),target:target.slice(),
      enabledActions:[...new Set(conversions.filter(e=>e.enabled).map(e=>e.action))],conversions,
      completed:completed(),spent,steps,minimumCost:compiled.minimumCost,minimumSteps:compiled.minimumSteps};
  }
  function act(action) {
    if(!validLabel(action))return {ok:false,changed:false,justCompleted:false,firstCompletion:false,message:'工序名称无效'};
    const i=links.findIndex((l,i)=>l.action===action&&enabled(i));
    if(i<0)return {ok:false,changed:false,justCompleted:false,firstCompletion:false,
      deficits:links.flatMap((l,j)=>l.action===action?missing(inventory,rules[j]).map(([k,q])=>
        ({resource:resources[k],available:inventory[k],required:q,missing:q-inventory[k]})):[]),
      message:completed()?'生产目标已达成':'当前库存或生产计划不支持这项工序'};
    const l=links[i];
    applyRule(inventory,rules[i]);used[i]++;steps++;spent+=l.cost;
    if(coupled&&steps===runEnd+compiled.plan[runIndex].units)runEnd+=compiled.plan[runIndex++].units;
    const done=completed();
    if(done&&!same(inventory,target))throw new Error('Production target invariant failed');
    return {ok:true,changed:true,justCompleted:done,firstCompletion:done,action,from:l.from,to:l.to,cost:l.cost,
      message:l.action+' · '+l.from+' → '+l.to+(done?' · 已达成生产目标':'')};
  }
  return {publicState,act,save:()=>({schema:SCHEMA,id:compiled.id,used:used.slice()})};
}
module.exports={SCHEMA,LIMITS,compileProduction,createProduction};
