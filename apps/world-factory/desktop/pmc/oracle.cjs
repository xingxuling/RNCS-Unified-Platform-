'use strict';
const assert=require('node:assert/strict');
const T=require(require('node:path').resolve(process.argv[2]));
require('../../web/visibility-gates.js');
require('../../web/visibility.js');
const api=globalThis.RNCSVisibility;
let seed=44271;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let seen=0;
for(let i=0;i<64;i++){
    const cam=new T.PerspectiveCamera(Math.atan(.56)*360/Math.PI,16/9,.44/2.001,440);
    cam.position.set(random()*120-60,random()*30,random()*120-60);
    cam.rotation.set(random()-.5,random()*6,0,'YXZ');
    cam.updateMatrixWorld();
    const oracle=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const vec=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(cam.quaternion).toArray();
    const planes=api.planes(cam.position.toArray(),vec(0,0,-1),vec(1,0,0),vec(0,1,0),[.56*16/9,.56]);
    for(let j=0;j<512;j++){
        const low=[random()*200-100,random()*50-10,random()*200-100];
        const high=low.map(x=>x+random()*16);
        const ref=oracle.intersectsBox(new T.Box3(new T.Vector3(...low),new T.Vector3(...high)));
        assert.equal(api.intersects({low,high},planes),ref);
        seen+=Number(ref);
    }
}
console.log(JSON.stringify({revision:T.REVISION,boxes:32768,seen,disagreements:0}));
