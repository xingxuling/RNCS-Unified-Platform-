import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {join, sep} from 'node:path';
import {tmpdir} from 'node:os';
import {AtomicJsonStore} from '../src/index.mjs';

const verify=value=>({valid:value?.format==='test.bundle.v0.1'&&typeof value?.root==='string',errors:['TEST_BUNDLE_INVALID']});
const bundle=(root,version)=>({format:'test.bundle.v0.1',root,version});

test('atomic JSON store syncs, promotes valid temp data and rejects corruption',async()=>{
  const directory=await mkdtemp(join(tmpdir(),'rncs-durable-store-')),store=new AtomicJsonStore({filePath:join(directory,'state.json'),verify,valueRoot:value=>value.root,codePrefix:'TEST_DURABLE_STORE'});
  try{
    const first=bundle('root:first',1),second=bundle('root:second',2);
    const saved=await store.save(first);assert.equal(saved.atomicRename,true);assert.equal((await store.load()).root,'root:first');
    await assert.rejects(store.save(second,{faultAt:'after-temp-sync'}),/TEST_DURABLE_STORE_FAULT:after-temp-sync/);
    const primary=await store.recover();assert.equal(primary.source,'primary');assert.equal(primary.value.root,'root:first');
    await rm(store.filePath,{force:true});const promoted=await store.recover();assert.equal(promoted.source,'temporary_promoted');assert.equal(promoted.value.root,'root:second');
    await assert.rejects(store.save(first,{faultAt:'after-rename'}),/TEST_DURABLE_STORE_FAULT:after-rename/);assert.equal((await store.recover()).source,'primary');
    await (await import('node:fs/promises')).writeFile(store.filePath,'tampered','utf8');const corrupt=await store.recover();assert.equal(corrupt.status,'CORRUPT');assert.equal(corrupt.source,null);
  }finally{await rm(directory,{recursive:true,force:true});}
});

test('store instances serialize writes and recovery for the same path', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'rncs-durable-concurrency-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const options = {verify, valueRoot: value => value.root, codePrefix: 'TEST_DURABLE_STORE'};
  const first = new AtomicJsonStore({...options, filePath: join(directory, 'state.json')});
  const second = new AtomicJsonStore({...options, filePath: `${directory}${sep}.${sep}state.json`});
  const values = Array.from({length: 12}, (_, index) => ({...bundle(`root:${index}`, index), payload: String(index).repeat(32_000)}));
  const writes = values.map((value, index) => (index % 2 ? second : first).save(value));
  const recovery = second.recover();
  assert.deepEqual((await Promise.all(writes)).map(receipt => receipt.valueRoot), values.map(value => value.root));
  assert.deepEqual((await recovery).value, values.at(-1));
  assert.deepEqual(await first.load(), values.at(-1));

  const failed = first.save(bundle('root:broken-write', 12), {faultAt: 'after-temp-sync'});
  const checked = second.load();
  const committed = second.save(bundle('root:next', 13));
  await assert.rejects(failed, /TEST_DURABLE_STORE_FAULT:after-temp-sync/);
  assert.deepEqual(await checked, values.at(-1));
  assert.equal((await committed).valueRoot, 'root:next');
  assert.equal((await first.recover()).value.root, 'root:next');
});

test('validators and readers receive isolated values during save, load and recovery', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'rncs-durable-isolated-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  const value = {...bundle('root:read', 1), payload: {counter: 1}};
  const store = new AtomicJsonStore({
    filePath: join(directory, 'state.json'),
    verify(candidate) {
      candidate.payload.counter += 10;
      return verify(candidate);
    },
    valueRoot(candidate) {
      candidate.payload.counter += 20;
      return candidate.root;
    },
  });
  await store.save(value);
  const loaded = await store.load();
  assert.deepEqual(loaded, value);
  loaded.payload.counter = 8;
  const recovered = await store.recover();
  assert.deepEqual(recovered.value, value);
  recovered.value.payload.counter = 9;
  assert.deepEqual(await store.load(), value);
});
