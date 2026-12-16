'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const dir=path.resolve(process.argv[2]);
const {startHost}=require(path.join(dir,'server/host.cjs'));
const options={spec:path.join(dir,'compiled/world.json'),port:0,data:fs.mkdtempSync(path.join(require('node:os').tmpdir(),'storm-'))};
(async()=>{
 let h=await startHost(options);
 async function api(endpoint,body){
   const r=await fetch(h.url+'/api/'+endpoint,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});
   const v=await r.json();assert.ok(r.ok&&v.ok!==false,v.message||r.statusText);return v;
 }
 try{
   const team=[await api('join',{name:'east'}),await api('join',{name:'west'})];
   for(let round=0;round<10;round++){
     const {order}=await api('state?playerId='+team[0].playerId);
     assert.equal(order.round,round);
     const choice=order.choices.find(c=>c.recommended).id;
     for(const player of team){
       await api('input',{token:player.token,seq:player.nextSeq++,kind:'order',op:'vote',round,choice,attempt:1});
       if(round===3&&player===team[0]){
         await h.close();h=await startHost(options);
         for(const p of team){
           const q=await api('join',{resumeToken:p.token});
           assert.equal(q.playerId,p.playerId);assert.equal(q.nextSeq,p.nextSeq);
           assert.deepEqual(q.state.order.pending.actors,[team[0].playerId]);
         }
       }
     }
   }
   const {order}=await api('state?playerId='+team[0].playerId);
   assert.equal(order.status,'fulfilled');
   assert.deepEqual(order.history.filter(x=>x.failed).map(x=>x.round),[3,9]);
   for(const p of team)await api('input',{token:p.token,seq:p.nextSeq++,kind:'passage'});
   console.log({rounds:order.round,status:order.status,failed:[3,9],passed:team.length});
 }finally{await h.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
