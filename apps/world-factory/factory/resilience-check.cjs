'use strict';
const assert=require('node:assert/strict');
const {compile}=require('./compiler.cjs');
const {verifyOrder}=require('./verify-order.cjs');
const {repair}=require('./repair-order.cjs');
const {createOrderRoom}=require('../server/order-room.cjs');
const source=require('../examples/00-storm.json');
const players=new Set(['east','west']);
const schedules=[[]];
for(let i=1;i<=10;i++){
    schedules.push([i]);
    for(let j=i+1;j<=10;j++)schedules.push([i,j]);
}
const traces=new Set();
let signatures=0;
for(const schedule of schedules){
    const spec=structuredClone(source);
    spec.goals.order.resilience.failAttempts=schedule;
    const m=compile(spec),proof=verifyOrder(m);
    assert.deepEqual(m.order.proof.resilience.attemptsByBudget,[2,3,4]);
    let room=createOrderRoom(m,null,players);
    for(const row of proof.witness){
        const view=room.view(),next=view.choices.find(c=>c.recommended);
        assert.equal(next.id,row.choice);
        const cmd={op:'vote',choice:next.id,round:view.round,attempt:view.attempt};
        assert.ok(room.act('east',cmd).ok);
        room=createOrderRoom(m,room.save(),players);
        assert.ok(!room.act('east',cmd).ok);
        assert.ok(room.act('west',cmd).ok);
        signatures+=2;
        assert.ok(!room.act('west',cmd).ok);
        assert.deepEqual(room.view().stock,row.after);
        assert.equal(room.view().history.at(-1).failed,row.failed);
    }
    assert.ok(room.open);
    const save=room.save();
    assert.ok(createOrderRoom(m,save,players).open);
    const attempts=save.history.filter(t=>t.choice);
    assert.ok(attempts.length<=4);
    traces.add(JSON.stringify(attempts.map(t=>t.failed)));
    save.history[0].failed=!save.history[0].failed;
    assert.throws(()=>createOrderRoom(m,save,players));
}
const tight=structuredClone(source);
tight.goals.order.milestones[0].at=1;
tight.goals.order.milestones[1].at=6;
assert.throws(()=>compile(tight),/empty-origin-preimage/);
const fixed=repair(tight);
assert.equal(traces.size,6);
assert.equal(fixed.shift,2);
assert.equal(fixed.rejected.length,fixed.shift);
assert.equal(tight.goals.order.milestones[0].at,1);
const invalid=structuredClone(source);
invalid.goals.order.resilience.failAttempts=[1,1];
assert.throws(()=>repair(invalid),/invalid-order/);
const original=compile(require('../examples/00-connected-world.json'));
assert.equal(original.id,'MW-2d35d4788a632258c6a612ed');
verifyOrder(original);
console.log({schedules:schedules.length,traces:traces.size,signatures,shift:fixed.shift});
