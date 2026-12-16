'use strict';
const assert=require('node:assert/strict');
require('../web/level-gate.js');
require('../web/levels.js');
const {ranges,radius2}=globalThis.RNCSLevels;
const object={start:6,end:54,low:60,high:72,center:[0,0,0],radius:1,diameter:.1,state:[false,false]};
const view=(d,pass=0,limit=20,source=[{start:0,end:60}])=>ranges([object],source,[d,0,0],[1,1],pass,limit);
assert.equal(view(5).coarse,0);
assert.equal(view(11).coarse,1);
for(let i=0;i<120;i++){
    const d=9.2+Math.sin(i)*.4;
    assert.equal(view(d).coarse,1);
    assert.equal(view(d,1).coarse,0);
}
assert.equal(view(8).coarse,0);
assert.equal(view(25,0,1).coarse,0);
assert.deepEqual(view(25).ranges,[{start:0,end:6},{start:60,end:72},{start:54,end:60}]);
const partial=[{start:0,end:18},{start:27,end:60}];
assert.deepEqual(view(25,0,20,partial).ranges,partial);
assert.deepEqual(view(25,0,20,[]).ranges,[]);
assert.equal(radius2(0,2,1,1),1);
assert.equal(radius2(10000,2,1,1,0),1);
console.log('main and mirror histories independent; 120 boundary samples stable; partial and fallback ranges preserved');
