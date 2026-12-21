import {bodyColliders} from '../src/contact/cloth-contact.js'
import {preparePosedContact} from '../src/contact/index.js'
import {project} from '../src/contact/reference.js'
import assert from 'node:assert/strict'
// Independently check signed distances to a closed convex elliptical prism via a 2-D segment oracle.
const N=64, indices=[],positions=new Float32Array(6*N+6)
for(let i=0;i<N;i++){
 let j=(i+1)%N
 indices.push(i,i+N,j,j,i+N,j+N,2*N,i,j,2*N+1,j+N,i+N)}
const body={triangles:Uint32Array.from(indices)},frame={positions}
function pose(a,b){
 for(let i=0;i<N;i++)for(let h=0;h<2;h++)positions.set([a*Math.cos(i*2*Math.PI/N),h-.5,b*Math.sin(i*2*Math.PI/N)],3*(i+h*N))
 positions.set([0,-.5,0,0,.5,0],6*N)
 return bodyColliders(body,frame)[0].tree}
function signed(x,z){
 let min=Infinity,inside=true
 for(let i=0;i<N;i++){
 let k=i*3,j=((i+1)%N)*3
 const dx=positions[j]-positions[k],dz=positions[j+2]-positions[k+2],u=x-positions[k],v=z-positions[k+2]
 let t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz)))
 min=Math.min(min,(u-dx*t)**2+(v-dz*t)**2)
 if(dx*v-dz*u<0)inside=false}
 return Math.sqrt(min)*(inside?-1:1)}
function stats(p){
 let inside=0,under=0,min=Infinity
 for(let i=0;i<p.length;i+=3){let gap=signed(p[i],p[i+2]);min=Math.min(min,gap);inside+=gap<0;under+=gap<.00199}
 return {inside,under,minMM:min*1000}}
let metrics=[],prev
for(let t=0;t<12;t++){
 const a=.165+.019*Math.sin(t*.7),b=.131+.014*Math.cos(t*.7),tree=pose(a,b)
 if(prev)assert.equal(tree,prev);prev=tree
 const p=new Float32Array(3*512)
 for(let i=0;i<512;i++){
 let u=(i%64+.32)*Math.PI/32,h=Math.floor(i/64),d=.013*Math.sin(3*u+h)+.006
 p.set([(.165+d)*Math.cos(u),-.35+.1*h,(.131+d)*Math.sin(u)],3*i)}
 let cp=p.slice(),before=stats(p),contacts=new Float32Array(p.length),co=contacts.slice()
 const preserved=positions.slice();project(tree,p,contacts);preparePosedContact(body,frame).project(cp,co);assert.deepEqual(positions,preserved)
 assert.deepEqual(cp,p);assert.deepEqual(co,contacts)
 let after=stats(p);const fresh=bodyColliders({triangles:body.triangles},{positions:positions.slice()})[0].tree
 for(let i=0;i<p.length;i+=3){let args=[p[i],p[i+1],p[i+2],Infinity,null];assert(tree.closest(...args)&&fresh.closest(...args));assert(Math.abs(Math.hypot(tree.dx,tree.dy,tree.dz)-Math.hypot(fresh.dx,fresh.dy,fresh.dz))<1e-7)}
 const far=new Float32Array([.6,0,0]);preparePosedContact(body,frame).project(far);assert.equal(far[0],Math.fround(.6))
 metrics.push({t,before,after})
}
const totals=side=>['inside','under'].map(k=>metrics.reduce((s,v)=>s+v[side][k],0))
console.log(totals('before'),totals('after'),Math.min(...metrics.map(v=>v.after.minMM)))
assert.deepEqual(totals('before'),[2353,2685]);assert.deepEqual(totals('after'),[0,0]);
assert.throws(()=>preparePosedContact(body,frame).project(positions));
assert.throws(()=>preparePosedContact(body,frame).project(new Float32Array([NaN,0,0])));
assert.throws(()=>preparePosedContact(body,frame).project(new Float32Array([0,0,0]),null,1));
console.log(JSON.stringify({count:6144,before:totals('before'),after:totals('after'),minMM:Math.min(...metrics.map(v=>v.after.minMM)),checkedPoses:metrics.length,bodyUnchanged:true}));
