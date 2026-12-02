import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {
  RealityNetworkRuntime, ServerAuthoritativeWorld, issuePlayerDelegation, FORMATS, SnapshotInterpolator,
  createTwoPlayerWorldConfig, hash, NETWORK_PROTOCOL, OBSERVER_RELEVANCE_FORMAT, verifyNetworkWorldCompilationEnvelope, verifyNetworkSessionCheckpoint, verifyRsrDeltaEnvelope
} from '../src/index.mjs';
import {NetworkSessionCheckpointStore, verifyNetworkCheckpointStoreReceipt} from '../src/node.mjs';
import {HttpAuthorityClient} from '../src/http-client.mjs';
import {authoritySnapshotEtag} from '../src/authority-snapshot.mjs';
import {RealityOneGateway} from '../../../control/reality-one-gateway/src/index.mjs';
import {createStudioNetworkWorld} from '../../../../examples/studio-authored-network-world-v03/project.mjs';

const CLOCK=()=> '2026-07-03T12:00:00.000Z';
async function setup({id='session:test',network={seed:1},historyTicks,joinB=true}={}){
  const runtime=new RealityNetworkRuntime();
  await runtime.createSession({sessionId:id,worldConfig:createTwoPlayerWorldConfig({worldId:`world:${id}`}),network,historyTicks,clock:CLOCK});
  await runtime.joinSession({sessionId:id,subjectId:'subject:a',playerId:'a',characterId:'character:blue',bodyId:'player-blue'});
  if(joinB)await runtime.joinSession({sessionId:id,subjectId:'subject:b',playerId:'b',characterId:'character:red',bodyId:'player-red'});
  return {runtime,ctx:runtime.require(id),id};
}
function drain(runtime,id,ticks=12){for(let i=0;i<ticks;i++)runtime.advanceServerTick({sessionId:id});}

test('invalid command numbers leave prediction and the authoritative input queue retryable', async () => {
  const {ctx} = await setup({id:'session:finite-input',joinB:false});
  const client = ctx.clients.get('a'), server = ctx.server;
  const before = client.currentSnapshot();
  assert.throws(() => client.createInput({type:'move', x:'unavailable'}), {code:'INPUT_COMMAND_COMPONENT_INVALID',field:'x'});
  assert.deepEqual(client.currentSnapshot(), before);
  assert.equal(client.nextSequence, 1);
  assert.equal(client.unacknowledged.length, 0);

  // Retain the previous rounding of numeric strings and fractional inputs.
  const valid = client.createInput({type:'move', x:'999999.6', z:-.6});
  const invalid = {...valid, command:{...valid.command, speedQ:'unavailable'}};
  const rejected = server.submitInput(invalid);
  assert.equal(rejected.rejection.code,'INPUT_COMMAND_COMPONENT_INVALID');
  assert.deepEqual(rejected.rejection.details,{field:'speedQ'});
  assert.equal(server.pendingByTick.size,0);
  assert.equal(server.accepted.length,0);
  assert.equal(server.rateByTick.size,0);
  assert.equal(server.submitInput(valid).accepted,true);
  const pending = server.createCheckpoint();
  const invalidCheckpoint = structuredClone(pending);
  invalidCheckpoint.pendingInputs[0].inputs[0].command = invalid.command;
  delete invalidCheckpoint.checkpointRoot;
  invalidCheckpoint.checkpointRoot = hash(invalidCheckpoint);
  await assert.rejects(ServerAuthoritativeWorld.fromCheckpoint({checkpoint:invalidCheckpoint}),
    /NETWORK_CHECKPOINT_PENDING_INPUT_INVALID:INPUT_COMMAND_COMPONENT_INVALID:speedQ/);
  const restored = await ServerAuthoritativeWorld.fromCheckpoint({checkpoint:pending});
  const authority = server.advanceTick();
  const recovered = restored.advanceTick();
  assert.equal(authority.acks[0].inputSequence, 1);
  assert.deepEqual(authority.receipt, recovered.receipt);
  assert.equal(authority.snapshot.stateRoot, client.currentSnapshot().stateRoot);
});

test('the next authority tick seals queued rejections through checkpoint recovery', async () => {
  const {ctx} = await setup({id:'session:rejection-receipt',joinB:false});
  const {server} = ctx;
  const preceding = server.advanceTick();
  const first = server.submitInput({format:'unsupported'}).rejection;
  const second = server.submitInput({format:FORMATS.input}).rejection;
  assert.equal(first.serverTick, preceding.tick);
  assert.equal(second.serverTick, preceding.tick);
  const expectedRoot = hash([first, second]);
  first.code = 'LOCAL_COPY_MUTATED';

  const restored = await ServerAuthoritativeWorld.fromCheckpoint({checkpoint:server.createCheckpoint()});
  const committed = server.advanceTick();
  assert.equal(committed.receipt.rejectedInputRoot, expectedRoot);
  assert.equal(committed.receipt.acceptedInputRoot, hash([]));
  assert.equal(committed.receipt.previousTickRoot, preceding.receipt.networkReceiptRoot);
  assert.deepEqual(restored.advanceTick().receipt, committed.receipt);

  const idle = restored.advanceTick();
  assert.equal(idle.receipt.rejectedInputRoot, hash([]));
  assert.equal(idle.receipt.previousTickRoot, committed.receipt.networkReceiptRoot);
  const subsequent = restored.submitInput({format:'unsupported'}).rejection;
  assert.equal(restored.advanceTick().receipt.rejectedInputRoot, hash([subsequent]));
});

test('bounded history keeps recent state while retaining old input acknowledgements', async () => {
  const {ctx} = await setup({id:'session:bounded-history',historyTicks:3,joinB:false});
  const {server} = ctx;
  const initial = server.pullSnapshot();
  const input = ctx.clients.get('a').createInput({type:'move',x:1_000_000,z:0});
  assert.equal(server.submitInput(input).accepted, true);
  for (let tick = 1; tick <= 6; tick += 1) server.advanceTick();
  const checkpoint = server.createCheckpoint();
  assert.equal(verifyNetworkSessionCheckpoint(checkpoint).valid, true);
  assert.equal(checkpoint.limits.historyTicks, 3);
  assert.deepEqual(checkpoint.snapshots.map(item => item.tick), [4,5,6]);
  assert.deepEqual(checkpoint.deltas.map(item => item.tick), [4,5,6]);
  assert.deepEqual(checkpoint.authorityHistory.snapshots.map(item => item.tick), [4,5,6]);
  assert.equal(checkpoint.receipts.length, 6);
  assert.equal(server.pullDeltaFrom(initial.tick, initial.stateRoot), null);
  assert.equal(server.pullDelta(1).fullSnapshot, true);
  assert.equal(server.pullDeltaFrom(4, checkpoint.snapshots[0].snapshot.stateRoot).rsrDelta.toTick, 6);

  const resumed = await ServerAuthoritativeWorld.fromCheckpoint({checkpoint,clock:CLOCK});
  assert.equal(resumed.health().historyTicks, 3);
  const retry = resumed.submitInput(input);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.ack.status, 'accepted');
  assert.equal(retry.snapshot.stateRoot, checkpoint.stateRoot);
  assert.deepEqual(resumed.advanceTick().receipt, server.advanceTick().receipt);
  const smaller = await ServerAuthoritativeWorld.fromCheckpoint({checkpoint,historyTicks:2});
  const trimmed = smaller.createCheckpoint();
  assert.equal(trimmed.limits.historyTicks, 2);
  assert.deepEqual(trimmed.snapshots.map(item => item.tick), [5,6]);
  assert.deepEqual(trimmed.authorityHistory.snapshots.map(item => item.tick), [5,6]);
  assert.equal(trimmed.stateRoot, checkpoint.stateRoot);
  assert.deepEqual(trimmed.receipts, checkpoint.receipts);
  await assert.rejects(ServerAuthoritativeWorld.create({worldConfig:server.rsrWorld.config,historyTicks:1}),
    /NETWORK_AUTHORITY_HISTORY_TICKS_INVALID/);
});

// 1
test('two players keep one authoritative State Root after 60 ticks',async()=>{
  const {runtime,id}=await setup({id:'session:t1'});
  for(let i=0;i<60;i++){
    runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:i%2?1000000:0,z:i%2?0:1000000}});
    runtime.submitInput({sessionId:id,playerId:'b',command:{type:'move',x:i%3?-1000000:0,z:i%3?0:-1000000}});
    runtime.advanceServerTick({sessionId:id});
  }
  drain(runtime,id,8);
  const h=runtime.getSessionHealth({sessionId:id});
  assert.equal(h.server.tick,68);assert.equal(h.clients.a.clientStateRoot,h.server.stateRoot);assert.equal(h.clients.b.clientStateRoot,h.server.stateRoot);
});

// 2
test('client prediction converges after server acknowledgement',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t2',joinB:false});
  runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:1000000,z:0}});
  assert.equal(ctx.clients.get('a').unacknowledged.length,1);
  drain(runtime,id,3);
  const h=runtime.getSessionHealth({sessionId:id});assert.equal(h.clients.a.unacknowledgedInputs,0);assert.equal(h.clients.a.clientStateRoot,h.server.stateRoot);
});

// 3
test('20% packet loss eventually converges',async()=>{
  const {runtime,id}=await setup({id:'session:t3',network:{seed:77,lossRate:.2,fixedLatencyTicks:1,jitterTicks:1}});
  for(let i=0;i<35;i++){runtime.submitInput({sessionId:id,playerId:i%2?'a':'b',command:{type:'move',x:i%2?1000000:-1000000,z:0}});runtime.advanceServerTick({sessionId:id});}
  drain(runtime,id,120);
  const h=runtime.getSessionHealth({sessionId:id});assert.equal(h.clients.a.unacknowledgedInputs,0);assert.equal(h.clients.b.unacknowledgedInputs,0);assert.equal(h.clients.a.clientStateRoot,h.server.stateRoot);assert.equal(h.clients.b.clientStateRoot,h.server.stateRoot);
});

// 4
test('out-of-order packets never roll back authoritative tick',async()=>{
  const {ctx,id}=await setup({id:'session:t4',joinB:false});const client=ctx.clients.get('a');
  const late=client.createInput({type:'move',x:1000000,z:0},{targetServerTick:5});
  const early=client.createInput({type:'move',x:0,z:1000000},{targetServerTick:2});
  assert.equal(ctx.server.submitInput(late).accepted,true);assert.equal(ctx.server.submitInput(early).accepted,true);
  let prev=ctx.server.rsrWorld.tick;for(let i=0;i<6;i++){ctx.server.advanceTick();assert.ok(ctx.server.rsrWorld.tick>prev);prev=ctx.server.rsrWorld.tick;}assert.equal(prev,6);
});

// 5
test('duplicate input sequence executes once',async()=>{
  const {ctx}=await setup({id:'session:t5',joinB:false});const input=ctx.clients.get('a').createInput({type:'move',x:1000000,z:0});
  assert.equal(ctx.server.submitInput(input).accepted,true);const d=ctx.server.submitInput(input);assert.equal(d.duplicate,true);ctx.server.advanceTick();assert.equal(ctx.server.seenSequences.get('a').size,1);assert.equal(ctx.server.accepted.length,1);
});

test('retry recovers a lost acknowledgement while an earlier sequence remains scheduled', async () => {
  const {ctx, id, runtime} = await setup({id: 'session:ack-retry', joinB: false});
  const client = ctx.clients.get('a');
  const moves = {type: 'move', x: 1_000_000, z: 0};
  const scheduled = client.createInput(moves, {targetServerTick: 4});
  const immediate = client.createInput(moves, {targetServerTick: 1});
  assert.equal(ctx.server.submitInput(scheduled).accepted, true);
  assert.equal(ctx.server.submitInput(immediate).accepted, true);
  const pendingDuplicate = ctx.server.submitInput(scheduled);
  assert.equal(pendingDuplicate.ack.status, 'duplicate');
  assert.equal(pendingDuplicate.snapshot, undefined);
  assert.equal(ctx.server.advanceTick().acks[0].inputSequence, immediate.inputSequence);

  runtime.advanceServerTick({sessionId: id});
  assert.deepEqual(client.unacknowledged.map(entry => entry.input.inputSequence), [scheduled.inputSequence]);
  assert.equal(client.lastConfirmed.tick, 2);
  runtime.advanceServerTick({sessionId: id, ticks: 2});
  assert.equal(ctx.server.accepted.length, 2);
  assert.equal(client.unacknowledged.length, 0);
  assert.equal(client.currentSnapshot().stateRoot, ctx.server.lastSnapshot.stateRoot);
});

// 6
test('player A cannot control player B',async()=>{
  const {ctx}=await setup({id:'session:t6'});const a=ctx.clients.get('a'),input=a.createInput({type:'move',x:1,z:0});input.playerId='b';input.targetServerTick=1;
  const result=ctx.server.submitInput(input);assert.equal(result.accepted,false);assert.match(result.rejection.code,/SUBJECT|PLAYER|CHARACTER|AUTHORIZATION/);
});

// 7
test('expired authorization is rejected',async()=>{
  const runtime=new RealityNetworkRuntime(),id='session:t7';await runtime.createSession({sessionId:id,worldConfig:createTwoPlayerWorldConfig(),clock:CLOCK});
  const delegation=issuePlayerDelegation({sessionId:id,subjectId:'subject:a',playerId:'a',characterId:'character:blue',issuedAt:'2020-01-01T00:00:00Z',expiresAt:'2021-01-01T00:00:00Z'});
  await runtime.joinSession({sessionId:id,subjectId:'subject:a',playerId:'a',characterId:'character:blue',bodyId:'player-blue',delegation});
  const input=runtime.require(id).clients.get('a').createInput({type:'move',x:1,z:0});const r=runtime.require(id).server.submitInput(input);assert.equal(r.rejection.code,'AUTHORIZATION_EXPIRED');
});

// 8
test('late join receives a complete snapshot',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t8',joinB:false});drain(runtime,id,10);const joined=await runtime.joinSession({sessionId:id,subjectId:'subject:b',playerId:'b',characterId:'character:red',bodyId:'player-red'});assert.equal(joined.snapshot.tick,10);assert.ok(joined.snapshot.rsrSnapshot.bodies.length>=6);assert.equal(joined.snapshot.stateRoot,ctx.server.lastSnapshot.stateRoot);
});

// 9
test('disconnect and reconnect preserves unacknowledged inputs',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t9',joinB:false});runtime.disconnect({sessionId:id,playerId:'a'});runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:1000000,z:0}});drain(runtime,id,4);assert.equal(ctx.clients.get('a').unacknowledged.length,1);runtime.reconnect({sessionId:id,playerId:'a'});drain(runtime,id,12);assert.equal(ctx.clients.get('a').unacknowledged.length,0);assert.equal(ctx.clients.get('a').world.snapshot().stateRoot,ctx.server.lastSnapshot.stateRoot);
});

// 10
test('wrong prediction triggers snapshot restore and input replay',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t10',joinB:false});runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:1000000,z:0}});const client=ctx.clients.get('a');client.forcePredictionError(5000);const receipt=client.reconcile(ctx.server.pullSnapshot('test-correction'));assert.ok(receipt);assert.equal(receipt.format,FORMATS.correction);assert.ok(client.rollbackCount>=1);
});

// 11
test('interpolation never modifies authoritative state',async()=>{
  const {ctx}=await setup({id:'session:t11'});const root=ctx.server.lastSnapshot.stateRoot;const i=new SnapshotInterpolator();i.push(ctx.server.pullSnapshot());i.sample('player-blue',ctx.server.rsrWorld.tick+10);assert.equal(ctx.server.lastSnapshot.stateRoot,root);
});

test('interpolation uses the authoritative tick frequency and respects despawn boundaries', () => {
  const interpolator = new SnapshotInterpolator({interpolationDelay: 2, maximumPredictionWindow: 4});
  const moving = x => ({objectId: 'body:one', position: {x, y: 0, z: 0}, velocity: {x: 1200, y: 0, z: 0}});
  interpolator.push({tick: 0, stepHz: 120, fullSnapshot: true, objects: [moving(0)]});
  interpolator.push({tick: 1, stepHz: 120, fullSnapshot: true, objects: [moving(10)]});
  assert.equal(interpolator.sample('body:one', 4).position.x, 20);
  assert.equal(interpolator.sample('body:one', 40).position.x, 50);
  interpolator.push({tick: 2, stepHz: 120, fullSnapshot: true, objects: []});
  assert.equal(interpolator.sample('body:one', 3).position.x, 10);
  assert.equal(interpolator.sample('body:one', 4), null);
  interpolator.push({tick: 3, stepHz: 120, objects: [moving(30)]});
  assert.equal(interpolator.sample('body:one', 4), null);
  assert.equal(interpolator.sample('body:one', 5).position.x, 30);
  const newcomer = {...moving(40), objectId: 'body:new'};
  interpolator.push({tick: 4, stepHz: 120, fullSnapshot: true, objects: [moving(40), newcomer]});
  assert.equal(interpolator.sample('body:new', 5), null);
  assert.equal(interpolator.sample('body:new', 6).position.x, 40);
});

// 12
test('severe desync creates isolated RBF recovery candidate',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t12'});drain(runtime,id,3);const c=runtime.createRecovery({sessionId:id,playerId:'a',reportedRoot:'fnv1a64:badbadbadbadbadb'});assert.equal(c.status,'candidate');assert.equal(c.workspace.branches[0].tags.includes('network-recovery'),true);assert.equal(ctx.server.lastSnapshot.stateRoot,c.trustedStateRoot);
});

// 13
test('network session checkpoint restores through a new Node process',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:checkpoint',joinB:false});
  const pending=ctx.clients.get('a').createInput({type:'move',x:1000000,z:0});assert.equal(ctx.server.submitInput(pending).accepted,true);
  const checkpoint=runtime.createCheckpoint({sessionId:id});
  assert.equal(checkpoint.format,FORMATS.checkpoint);assert.equal(verifyNetworkSessionCheckpoint(checkpoint).valid,true);assert.equal(checkpoint.pendingInputs.length,1);
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'rncs-network-checkpoint-')),file=path.join(directory,'session-checkpoint.json');
  fs.writeFileSync(file,`${JSON.stringify(checkpoint)}\n`);
  const importPath=pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../src/index.mjs')).href;
  const script=`import fs from 'node:fs';import {RealityNetworkRuntime} from ${JSON.stringify(importPath)};const checkpoint=JSON.parse(fs.readFileSync(${JSON.stringify(file)},'utf8'));const runtime=new RealityNetworkRuntime();await runtime.createSessionFromCheckpoint({checkpoint});const result=runtime.advanceServerTick({sessionId:checkpoint.sessionId});const health=runtime.getSessionHealth({sessionId:checkpoint.sessionId});process.stdout.write(JSON.stringify({tick:result.tick,stateRoot:health.server.stateRoot,accepted:result.inputs.length}));`;
  const child=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8'});
  try{assert.equal(child.status,0,child.stderr);const restored=JSON.parse(child.stdout);const expected=ctx.server.advanceTick().snapshot.stateRoot;assert.equal(restored.tick,1);assert.equal(restored.accepted,1);assert.equal(restored.stateRoot,expected);}finally{fs.rmSync(directory,{recursive:true,force:true});}
  const tampered=structuredClone(checkpoint);tampered.worldSnapshot.bodies[0].position.x+=1;assert.equal(verifyNetworkSessionCheckpoint(tampered).valid,false);await assert.rejects(()=>runtime.createSessionFromCheckpoint({checkpoint:tampered}),/NETWORK_CHECKPOINT_INVALID/);
});

// 14
test('compiled checkpoint requires source roots and supports authority resume',async()=>{
  const {compilation}=createStudioNetworkWorld({transport:{seed:137,fixedLatencyTicks:4,jitterTicks:2,lossRatePpm:200000,duplicateRatePpm:100000,reorderRatePpm:50000}});
  const id='session:compiled-checkpoint',runtime=new RealityNetworkRuntime();
  await runtime.createSessionFromCompilation({sessionId:id,compilation});
  const joined=await runtime.joinCompiledSlotAuthority({sessionId:id,slotId:'slot:blue',subjectId:'subject:blue'});
  assert.equal(joined.playerId,'blue');
  const checkpoint=runtime.createCheckpoint({sessionId:id});
  assert.equal(checkpoint.source.compilationRoot,compilation.compilation_root);
  const restored=new RealityNetworkRuntime();
  await assert.rejects(()=>restored.createSessionFromCheckpoint({checkpoint}),/NETWORK_CHECKPOINT_SOURCE_COMPILATION_REQUIRED/);
  await restored.createSessionFromCheckpoint({checkpoint,compilation});
  const conditions=runtime.require(id).transport.condition.options;
  assert.equal(conditions.fixedLatencyTicks,4);
  assert.deepEqual(restored.require(id).transport.condition.options,conditions);
  const resumed=await restored.joinCompiledSlotAuthority({sessionId:id,slotId:'slot:blue',subjectId:'subject:blue'});
  assert.equal(resumed.resumed,true);assert.equal(resumed.snapshot.stateRoot,checkpoint.stateRoot);assert.equal(restored.getSessionHealth({sessionId:id}).server.players,1);
  const overridden=new RealityNetworkRuntime();
  await overridden.createSessionFromCheckpoint({checkpoint,compilation,network:{fixedLatencyTicks:7}});
  assert.deepEqual(overridden.require(id).transport.condition.options,{...conditions,fixedLatencyTicks:7});
});

// 15
test('network checkpoint store recovers primary and valid temporary files',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:checkpoint-store',joinB:false});
  const receiptSchema=JSON.parse(fs.readFileSync(new URL('../schemas/network.checkpoint-store-receipt.v0.1.schema.json',import.meta.url),'utf8'));
  assert.equal(receiptSchema.properties.format.const,'rncs.network-checkpoint-store-receipt.v0.1');
  assert.ok(receiptSchema.required.includes('canonicalStateMutated'));assert.ok(receiptSchema.required.includes('commitStatus'));
  const pending=ctx.clients.get('a').createInput({type:'move',x:1000000,z:0});assert.equal(ctx.server.submitInput(pending).accepted,true);
  const first=runtime.createCheckpoint({sessionId:id});
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'rncs-network-checkpoint-store-')),store=new NetworkSessionCheckpointStore({filePath:path.join(directory,'session.json')});
  try{
    const saved=await store.save(first);assert.equal(verifyNetworkCheckpointStoreReceipt(saved).valid,true);assert.equal((await store.load()).checkpointRoot,first.checkpointRoot);
    ctx.server.advanceTick();const second=runtime.createCheckpoint({sessionId:id});
    await assert.rejects(store.save(second,{faultAt:'after-temp-sync'}),/NETWORK_CHECKPOINT_STORE_FAULT:after-temp-sync/);
    const primary=await store.recover();assert.equal(primary.source,'primary');assert.equal(primary.checkpoint.checkpointRoot,first.checkpointRoot);assert.equal(verifyNetworkCheckpointStoreReceipt(primary.receipt).valid,true);
    fs.rmSync(store.filePath,{force:true});const promoted=await store.recover();assert.equal(promoted.source,'temporary_promoted');assert.equal(promoted.checkpoint.checkpointRoot,second.checkpointRoot);assert.equal(verifyNetworkCheckpointStoreReceipt(promoted.receipt).valid,true);
    await assert.rejects(store.save(second,{faultAt:'after-rename'}),/NETWORK_CHECKPOINT_STORE_FAULT:after-rename/);const renameRecovery=await store.recover();assert.equal(renameRecovery.source,'primary');
  }finally{fs.rmSync(directory,{recursive:true,force:true});}
});

async function deterministicRun(id,seed){const {runtime,ctx}=await setup({id,network:{seed,lossRate:.1,duplicateRate:.15,reorderRate:.2,jitterTicks:2}});for(let i=0;i<25;i++){runtime.submitInput({sessionId:id,playerId:i%2?'a':'b',command:{type:'move',x:(i%3-1)*1000000,z:(i%2)*1000000}});runtime.advanceServerTick({sessionId:id});}drain(runtime,id,80);return {root:ctx.server.lastSnapshot.stateRoot,receipts:ctx.server.receipts.map(x=>x.networkReceiptRoot),seen:[...ctx.server.seenSequences.values()].reduce((n,s)=>n+s.size,0)};}

// 14
test('network receipts replay deterministically',async()=>{const a=await deterministicRun('session:t13',123),b=await deterministicRun('session:t13',123);assert.deepEqual(a.receipts.map((x,i)=>x&&i>=0?x:null).length,b.receipts.length);assert.equal(a.receipts.at(-1),b.receipts.at(-1));});

// 15
test('same inputs and network seed produce same final root',async()=>{const a=await deterministicRun('session:t14',456),b=await deterministicRun('session:t14',456);assert.equal(a.root,b.root);assert.equal(a.seen,b.seen);});

// 15
test('Gateway discovers and invokes network runtime',async()=>{
  const here=path.dirname(fileURLToPath(import.meta.url));const manifestDir=path.resolve(here,'../../../control/reality-one-gateway/runtimes');const gateway=new RealityOneGateway({manifestDirs:[manifestDir],dataDir:fs.mkdtempSync(path.join(os.tmpdir(),'rncs-network-gateway-'))});const registry=await gateway.discover();assert.ok(registry.runtime_order.includes('rncs.network'));const health=await gateway.invoke('rncs.network','health',{});assert.equal(health.runtime_id,'rncs.network');
});

// 16
test('server rejects direct client position submission',async()=>{
  const {ctx}=await setup({id:'session:t16',joinB:false});const input=ctx.clients.get('a').createInput({type:'move',x:1,z:0});input.position={x:999,y:999,z:999};const r=ctx.server.submitInput(input);assert.equal(r.rejection.code,'CLIENT_STATE_WRITE_FORBIDDEN');
});

// 17
test('input beyond tick window is rejected',async()=>{
  const {ctx}=await setup({id:'session:t17',joinB:false});const input=ctx.clients.get('a').createInput({type:'move',x:1,z:0},{targetServerTick:999});const r=ctx.server.submitInput(input);assert.equal(r.rejection.code,'INPUT_TOO_FAR_FUTURE');
});

// 18
test('burst loss recovery does not double execute inputs',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t18',network:{seed:18,burstLossEvery:7,burstLossLength:3,duplicateRate:.5}});for(let i=0;i<20;i++){runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:1000000,z:0}});runtime.advanceServerTick({sessionId:id});}drain(runtime,id,100);assert.equal(ctx.server.accepted.length,ctx.server.seenSequences.get('a').size);assert.equal(ctx.clients.get('a').unacknowledged.length,0);
});

// 19
test('closed session invalidates old authorization',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t19',joinB:false});const input=ctx.clients.get('a').createInput({type:'move',x:1,z:0});runtime.closeSession({sessionId:id});const r=ctx.server.submitInput(input);assert.equal(r.rejection.code,'SESSION_NOT_OPEN');
});

// 20
test('network module never creates a second authoritative RSR state',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t20'});drain(runtime,id,2);const h=runtime.getSessionHealth({sessionId:id});assert.equal(h.server.authoritativeWorldInstances,1);assert.equal(ctx.server.rsrWorld===ctx.clients.get('a').world,false);assert.equal(ctx.server.rsrWorld===ctx.clients.get('b').world,false);assert.equal(h.clients.a.clientStateRoot,h.server.stateRoot);
});


// 21
test('network v0.2 packets carry RSR v0.7 authority proofs',async()=>{
  const {ctx}=await setup({id:'session:t21',joinB:false});
  const snapshot=ctx.server.pullSnapshot('authority-proof');
  assert.equal(snapshot.protocol,NETWORK_PROTOCOL);
  assert.equal(snapshot.rsrAuthorityProtocol,'rsr.authoritative-state.v0.7');
  assert.equal(snapshot.rsrFrame.sourceStateRoot,snapshot.stateRoot);
  const result=ctx.server.advanceTick();
  assert.equal(result.delta.rsrAuthorityProtocol,'rsr.authoritative-state.v0.7');
  assert.equal(result.delta.rsrDelta.targetStateRoot,result.snapshot.stateRoot);
  const changed = new Set(result.delta.rsrDelta.changedBodies.map(body => body.id));
  assert.deepEqual(result.delta.objects, result.snapshot.objects.filter(object => changed.has(object.objectId)));
});

// 22
test('delta with unavailable base is isolated until a full snapshot arrives',async()=>{
  const {ctx}=await setup({id:'session:t22',joinB:false});
  const client=ctx.clients.get('a');
  ctx.server.advanceTick();
  const second=ctx.server.advanceTick();
  const before=client.world.snapshot().stateRoot;
  const receipt=client.receiveDelta(second.delta);
  assert.equal(receipt,null);
  assert.equal(client.world.snapshot().stateRoot,before);
  assert.equal(client.deltaBaseMismatchCount,1);
  client.reconcile(second.snapshot);
  assert.equal(client.world.snapshot().stateRoot,second.snapshot.stateRoot);
});

test('late authority packets acknowledge input without rewinding the confirmed client state', async () => {
  const {ctx, id} = await setup({id: 'session:late-authority', joinB: false});
  const client = ctx.clients.get('a');
  const input = client.createInput({type: 'move', x: 1000000, z: 0});
  assert.equal(ctx.server.submitInput(input).accepted, true);
  const first = ctx.server.advanceTick();
  const second = ctx.server.advanceTick();
  client.reconcile(second.snapshot);
  assert.equal(client.lastConfirmed.tick, 2);

  ctx.transport.send(`server:${id}`, 'client:a', 'snapshot', first.snapshot);
  ctx.transport.send(`server:${id}`, 'client:a', 'delta', first.delta);
  ctx.transport.advance(1);
  assert.equal(client.lastConfirmed.tick, 2);
  assert.equal(client.unacknowledged.length, 1);
  const applied = client.receiveAck(first.acks[0], first.snapshot);
  assert.equal(applied.converged, true);
  assert.equal(client.unacknowledged.length, 0);
  assert.equal(client.lastConfirmed.tick, 2);
  assert.equal(client.currentSnapshot().stateRoot, second.snapshot.stateRoot);
  assert.equal(client.receiveDelta(first.delta), null);
  assert.equal(client.reconcile(first.snapshot), null);
  assert.equal(ctx.server.lastSnapshot.stateRoot, second.snapshot.stateRoot);
});

test('HTTP authority metrics retain the newest head when responses complete out of order', async () => {
  const {ctx} = await setup({id: 'session:late-http-authority', joinB: false});
  const player = ctx.clients.get('a');
  const joined = {player: player.player, delegation: player.delegation, snapshot: ctx.server.pullSnapshot()};
  const first = ctx.server.advanceTick();
  const second = ctx.server.advanceTick();
  const damaged = ctx.server.advanceTick().snapshot;
  damaged.rsrSnapshot.bodies[0].position.x += 1;
  let releaseFirst;
  const pending = new Promise(resolve => { releaseFirst = resolve; });
  let snapshotRequests = 0;
  const respond = payload => ({ok: true, json: async () => payload});
  const client = new HttpAuthorityClient({baseUrl: 'http://localhost', fetchImpl: async url => {
    if (url.endsWith('/join')) return respond(joined);
    const request = snapshotRequests++;
    if (request === 0) {
      await pending;
      return respond(first.snapshot);
    }
    return respond(request === 1 ? second.snapshot : damaged);
  }});
  await client.join({slotId: 'slot:a'});
  const late = client.snapshot();
  await client.snapshot();
  releaseFirst();
  await late;
  await client.snapshot();
  assert.equal(client.metrics().clientTick, 2);
  assert.equal(client.metrics().clientStateRoot, second.snapshot.stateRoot);
  assert.equal(client.metrics().syncStatus, 'synchronized');
});

test('a delayed HTTP join cannot replace the latest slot on the client', async () => {
  const {ctx} = await setup({id: 'session:overlapping-joins'});
  const joined = slot => {
    const {player, delegation} = ctx.clients.get(slot);
    return {player, delegation, snapshot: ctx.server.pullSnapshot()};
  };
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  const client = new HttpAuthorityClient({baseUrl: 'http://localhost', fetchImpl: async (_url, options) => {
    const {slot_id} = JSON.parse(options.body);
    if (slot_id === 'a') await delay;
    return {ok: true, json: async () => joined(slot_id)};
  }});
  const olderJoin = client.join({slotId: 'a'});
  await client.join({slotId: 'b'});
  release();
  assert.equal((await olderJoin).player.playerId, 'a');
  assert.equal(client.player.playerId, 'b');
  assert.equal(client.prediction.player.playerId, 'b');
});

test('late HTTP operations from a previous join cannot advance a replacement session', async () => {
  const {ctx: first} = await setup({id: 'session:http-before-join', joinB: false});
  const {ctx: replacement} = await setup({id: 'session:http-after-join', joinB: false});
  const results = new Map();
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  const client = new HttpAuthorityClient({baseUrl: 'http://localhost', fetchImpl: async (url, options) => {
    const route = new URL(url).pathname.split('/').at(-1);
    if (route === 'join') {
      const context = JSON.parse(options.body).slot_id === 'before' ? first : replacement;
      const {player, delegation} = context.clients.get('a');
      return {ok: true, json: async () => ({player, delegation, snapshot: context.server.pullSnapshot()})};
    }
    const response = results.get(route);
    await delay;
    return {ok: true, json: async () => response};
  }});
  await client.join({slotId: 'before'});
  const earlier = first.server.advanceTick();
  results.set('tick', earlier);
  results.set('snapshot', earlier.snapshot);
  results.set('delta', earlier.delta);
  results.set('health', {server: {tick: earlier.tick, stateRoot: earlier.snapshot.stateRoot}});
  const pending = [client.tick(), client.snapshot(), client.delta(), client.health()];
  await client.join({slotId: 'after'});
  const expected = client.lastServerStateRoot;
  release();
  const [tick, snapshot, delta] = await Promise.all(pending);
  assert.equal(tick.reconciliation, null);
  assert.equal(snapshot.correction, null);
  assert.equal(delta.applied, null);
  assert.equal(client.lastServerTick, 0);
  assert.equal(client.transportTick, 0);
  assert.equal(client.lastServerStateRoot, expected);
  assert.equal(client.metrics().syncStatus, 'synchronized');
});

test('HTTP authority clients confirm gaps, recover expired history and retain unacknowledged input', async () => {
  const {ctx} = await setup({id:'session:http-history-catch-up',historyTicks:4,joinB:false});
  const {player,delegation} = ctx.clients.get('a');
  const requests = [];
  let corrupt = false;
  let wrongTag = false;
  const client = new HttpAuthorityClient({baseUrl:'http://localhost',fetchImpl:async (url, options) => {
    const route = new URL(url);
    const name = route.pathname.split('/').at(-1);
    const ok = value => ({ok:true,status:200,json:async()=>value});
    requests.push(route.pathname + route.search);
    if (name==='join') return ok({player,delegation,snapshot:ctx.server.pullSnapshot()});
    if (name==='input') return ok(ctx.server.submitInput(JSON.parse(options.body).input));
    if (name==='snapshot') return ok(ctx.server.pullSnapshot());
    assert.equal(name,'delta');
    const head = ctx.server.getSnapshotRevision();
    const etag = authoritySnapshotEtag(head);
    if (Number(route.searchParams.get('base_tick'))===head.tick
      && route.searchParams.get('base_state_root')===head.stateRoot && options.headers?.['if-none-match']===etag) {
      return {ok:false,status:304,headers:new Headers({etag:wrongTag?'invalid':etag})};
    }
    const packet = ctx.server.pullDeltaFrom(Number(route.searchParams.get('base_tick')),route.searchParams.get('base_state_root'),
      {compact:route.searchParams.get('representation')==='rsr'});
    if (!packet) return {ok:false,status:409,json:async()=>({error:'NETWORK_DELTA_BASE_UNAVAILABLE'})};
    if (corrupt) packet.rsrDelta.targetStateRoot = 'damaged';
    return ok(packet);
  }});
  await client.join({slotId:'a'});
  const initial = client.prediction.lastConfirmed;
  const queued = await client.submitInput({type:'move',x:1_000_000,z:0},{targetServerTick:4});
  assert.equal(queued.accepted,true);
  for (let i=0;i<3;i++) ctx.server.advanceTick();
  const gap = await client.delta({compact:true});
  assert.equal(gap.packet.format,FORMATS.rsrDelta);
  assert.equal(verifyRsrDeltaEnvelope(gap.packet),true);
  assert.equal(gap.packet.rsrDelta.fromTick,0);
  assert.equal(gap.packet.rsrDelta.toTick,3);
  assert.equal(gap.packet.previousRoot,initial.stateRoot);
  assert.equal(gap.applied.tick,4);
  assert.equal(client.prediction.lastConfirmed.tick,3);
  assert.equal(client.metrics().unacknowledgedInputs,1);
  assert.equal(requests.some(route=>route.endsWith('/snapshot')),false);
  assert.match(requests.at(-1),/representation=rsr/);
  const accepted = ctx.server.advanceTick();
  for (let i=0;i<4;i++) ctx.server.advanceTick();
  const recovered = await client.delta();
  assert.equal(recovered.packet.format,FORMATS.snapshot);
  assert.equal(recovered.packet.tick,8);
  assert.equal(recovered.applied.tick,9);
  assert.equal(client.metrics().unacknowledgedInputs,1);
  assert.match(requests.at(-2),/base_tick=3&base_state_root=/);
  assert.match(requests.at(-1),/\/snapshot$/);
  assert.equal(client.prediction.receiveAck(accepted.acks[0],accepted.snapshot).converged,true);
  assert.equal(client.metrics().clientStateRoot,recovered.packet.stateRoot);

  corrupt = true;
  ctx.server.advanceTick();
  const repaired = await client.delta({compact:true});
  assert.equal(repaired.packet.format,FORMATS.snapshot);
  assert.equal(repaired.applied.tick,9);
  assert.equal(client.metrics().syncStatus,'synchronized');
  const beforeIdle = requests.length;
  assert.deepEqual(await client.delta({compact:true}),{packet:null,applied:null});
  assert.equal(requests.length,beforeIdle+1);
  assert.match(requests.at(-1),/base_tick=9/);
  wrongTag = true;
  await assert.rejects(client.delta({compact:true}),/HTTP_AUTHORITY_NOT_MODIFIED_ETAG_INVALID/);
  assert.equal(client.prediction.lastConfirmed.tick,9);
});

test('client verifies received RSR state before adopting a snapshot or acknowledging input', async () => {
  const {ctx} = await setup({id: 'session:authority-state-integrity', joinB: false});
  const client = ctx.clients.get('a');
  const input = client.createInput({type: 'move', x: 1000000, z: 0});
  assert.equal(ctx.server.submitInput(input).accepted, true);
  const authority = ctx.server.advanceTick();
  const initialRoot = client.lastConfirmed.stateRoot;
  const damagedSnapshot = structuredClone(authority.snapshot);
  damagedSnapshot.rsrSnapshot.bodies[0].position.x += 1;
  const damagedDelta = structuredClone(authority.delta);
  damagedDelta.rsrDelta.targetStateRoot = initialRoot;

  assert.equal(client.reconcile(damagedSnapshot), null);
  assert.equal(client.receiveDelta(damagedDelta), null);
  assert.equal(client.receiveAck(authority.acks[0], damagedSnapshot), null);
  assert.equal(client.receiveAck({...authority.acks[0], ackRoot: '0'.repeat(64)}, authority.snapshot), null);
  assert.equal(client.lastConfirmed.stateRoot, initialRoot);
  assert.equal(client.unacknowledged.length, 1);
  assert.equal(client.receiveAck(authority.acks[0], authority.snapshot).converged, true);
  assert.equal(client.lastConfirmed.stateRoot, authority.snapshot.stateRoot);
});

test('confirmed acknowledgement and recovery snapshots refresh presentation from verified RSR state', async () => {
  const {ctx} = await setup({id: 'session:authority-presentation', joinB: false});
  const client = ctx.clients.get('a');
  const input = client.createInput({type: 'move', x: 1_000_000, z: 0});
  assert.equal(ctx.server.submitInput(input).accepted, true);
  const first = ctx.server.advanceTick();
  const altered = structuredClone(first.snapshot);
  altered.objects.find(item => item.objectId === 'player-blue').position.x += 2000;
  assert.equal(client.receiveAck(first.acks[0], altered).converged, true);
  const latestPosition = () => client.interpolator.sample('player-blue', client.lastConfirmed.tick + client.interpolator.interpolationDelay).position;
  const positionOf = packet => packet.rsrSnapshot.bodies.find(body => body.id === 'player-blue').position;
  assert.deepEqual(latestPosition(), positionOf(first.snapshot));
  assert.equal(client.interpolator.latestTick, first.tick);

  ctx.server.advanceTick();
  const recovered = ctx.server.advanceTick();
  client.reconcile(recovered.snapshot);
  assert.equal(client.interpolator.latestTick, recovered.tick);
  assert.deepEqual(latestPosition(), positionOf(recovered.snapshot));
  assert.equal(client.receiveAck(first.acks[0], first.snapshot).converged, true);
  assert.equal(client.interpolator.latestTick, recovered.tick);
  assert.deepEqual(latestPosition(), positionOf(recovered.snapshot));
});

// 23
test('network boots only from a verified Studio-authored compilation and joins declared slots',async()=>{
  const {compilation}=createStudioNetworkWorld();
  const runtime=new RealityNetworkRuntime(),id='session:studio-compiled';
  const created=await runtime.createSessionFromCompilation({sessionId:id,compilation,clock:CLOCK});
  assert.equal(created.compilationRoot,compilation.compilation_root);
  await runtime.joinCompiledSlot({sessionId:id,slotId:'slot:blue',subjectId:'subject:blue'});
  await runtime.joinCompiledSlot({sessionId:id,slotId:'slot:red',subjectId:'subject:red'});
  runtime.submitInput({sessionId:id,playerId:'blue',command:{type:'move',x:1000000,z:0}});
  runtime.submitInput({sessionId:id,playerId:'red',command:{type:'move',x:-1000000,z:0}});
  drain(runtime,id,8);
  const health=runtime.getSessionHealth({sessionId:id});
  assert.equal(health.source.compilationRoot,compilation.compilation_root);
  assert.equal(health.source.projectRoot,compilation.project_root);
  assert.equal(health.source.worldConfigRoot,compilation.world_config_root);
  assert.equal(health.clients.blue.clientStateRoot,health.server.stateRoot);
  assert.equal(health.clients.red.clientStateRoot,health.server.stateRoot);
});

// 24
test('network independently rejects a tampered Studio compilation',async()=>{
  const {compilation}=createStudioNetworkWorld();
  const tampered=structuredClone(compilation);
  tampered.world_config.bodies.find(body=>body.id==='studio-player-blue').position.x+=10;
  const verification=verifyNetworkWorldCompilationEnvelope(tampered);
  assert.equal(verification.valid,false);
  assert.ok(verification.errors.includes('NETWORK_COMPILATION_ROOT_MISMATCH'));
  await assert.rejects(new RealityNetworkRuntime().createSessionFromCompilation({compilation:tampered}),/NETWORK_COMPILATION_ROOT_MISMATCH/);
});

// 25
test('server rejects nonexistent, mismatched, duplicate and occupied player bindings',async()=>{
  const runtime=new RealityNetworkRuntime(),id='session:join-binding-guards';
  await runtime.createSession({sessionId:id,worldConfig:createTwoPlayerWorldConfig(),clock:CLOCK});
  await assert.rejects(runtime.joinSession({sessionId:id,subjectId:'subject:x',playerId:'x',characterId:'character:blue',bodyId:'missing'}),/PLAYER_BODY_NOT_FOUND/);
  await assert.rejects(runtime.joinSession({sessionId:id,subjectId:'subject:x',playerId:'x',characterId:'character:blue',bodyId:'player-red'}),/PLAYER_CHARACTER_BODY_MISMATCH/);
  await runtime.joinSession({sessionId:id,subjectId:'subject:a',playerId:'a',characterId:'character:blue',bodyId:'player-blue'});
  await assert.rejects(runtime.joinSession({sessionId:id,subjectId:'subject:a',playerId:'a',characterId:'character:blue',bodyId:'player-blue'}),/PLAYER_ALREADY_JOINED/);
  await assert.rejects(runtime.joinSession({sessionId:id,subjectId:'subject:c',playerId:'c',characterId:'character:blue',bodyId:'player-blue'}),/PLAYER_SLOT_OCCUPIED/);
});

// 26
test('observer relevance selects deterministic bounded views without mutating authority',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t26'}),sourceRoot=ctx.server.lastSnapshot.stateRoot;
  const profile={observerId:'observer:blue',position:{x:-2500,y:900,z:-1200},radius:3000,focusBodyIds:['player-blue'],maxObjects:2};
  const first=runtime.pullObserverView({sessionId:id,...profile}),second=runtime.pullObserverView({sessionId:id,...profile});
  assert.equal(first.format,OBSERVER_RELEVANCE_FORMAT);assert.equal(first.sourceStateRoot,sourceRoot);assert.equal(first.viewRoot,second.viewRoot);assert.equal(first.selectedObjects.length,2);assert.equal(first.selectedObjects.some(object=>object.objectId==='player-blue'),true);assert.equal(first.omittedBodyIds.includes('player-red'),true);assert.equal(ctx.server.lastSnapshot.stateRoot,sourceRoot);assert.equal(first.authority.authorityOnly,true);assert.equal(first.summary.budget,2);
});

// 27
test('observer relevance preserves causal focus beyond the object budget',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:t27'}),sourceRoot=ctx.server.lastSnapshot.stateRoot;
  const view=runtime.pullObserverView({sessionId:id,observerId:'observer:causal',position:{x:0,y:0,z:0},radius:1,maxObjects:1,causalBodyIds:['player-blue','player-red']});
  assert.equal(view.selectedObjects.length,2);assert.deepEqual(view.selectedObjects.map(object=>object.objectId).sort(),['player-blue','player-red']);assert.equal(view.summary.budget,1);assert.deepEqual(view.missingRequiredBodyIds,[]);assert.equal(view.sourceStateRoot,sourceRoot);
});

// 28
test('network loopback binds messages to the candidate Reality Transport Fabric',async()=>{
  const {runtime,ctx,id}=await setup({id:'session:transport-fabric',joinB:false});
  const initial=ctx.transport.getTransportSnapshot();
  assert.equal(initial.packets.length,0);
  assert.equal(initial.candidate_only,true);
  assert.equal(initial.authoritative,false);
  assert.equal(initial.commit_status,'NOT_COMMITTED');
  const input=runtime.submitInput({sessionId:id,playerId:'a',command:{type:'move',x:1000000,z:0}});
  const queued=ctx.transport.queue.at(-1);
  assert.equal(queued.transport.packet_type,'CONTROL');
  const packet=ctx.transport.getTransportPacket(queued.transport.packet_root);
  assert.equal(packet.source_node,`node:network:${id}`);
  assert.equal(packet.target_node,`server:${id}`);
  assert.equal(packet.payload.payload.inputSequence,input.inputSequence);
  assert.equal(packet.authoritative,false);
  assert.equal(packet.commit_status,'NOT_COMMITTED');
  const afterSend=ctx.transport.getStats();
  assert.equal(afterSend.transport.packet_count,1);
  runtime.advanceServerTick({sessionId:id});
  const health=runtime.getSessionHealth({sessionId:id});
  const snapshot=ctx.transport.getTransportSnapshot();
  assert.ok(snapshot.packets.length>1);
  assert.equal(health.transport.transport.fabric_root,snapshot.fabric_root);
  assert.equal(health.transport.transport.packet_count,snapshot.packets.length);
});
