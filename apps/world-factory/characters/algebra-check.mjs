import assert from 'node:assert/strict'
import {inverse,dimensions,express} from './src/algebra.js'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {roots,roster}=require('../factory/character-roots.cjs')
const {compile}=require('../factory/compiler.cjs')
const m=compile(require('../examples/00-auto.json'))
const copy=structuredClone(m)
assert.deepEqual(roster(m),roster(copy))
const a=m.dynamics.program.agents[0],stock=copy.dynamics.program.stocks[a.home]
const base=roots(copy,a.id)
stock.initial=0
assert.notEqual(roots(copy,a.id).vocation,base.vocation)
assert.equal(roots(copy,a.id).lineage,base.lineage)
copy.habitat.places[a.home].x+=32
assert.notEqual(roots(copy,a.id).lineage,base.lineage)
assert.deepEqual(roots(m,a.id),base)
let samples=0
for(let body=0;body<=1;body++){
 for(const stature of [0,1,25,50,76,99,100])for(const breadth of [0,1,50,68,100]){
  const input={body,stature,breadth}
  const {height,span}=dimensions(input)
  const result=inverse(input,height,span)
  assert.equal(result.loss,0)
  assert.equal(result.stature,stature)
  assert.equal(result.breadth,breadth)
  samples++
 }
 assert.equal(inverse({body},2000,200).stature,100)
 assert.equal(inverse({body},2000,200).breadth,0)
}
assert.throws(()=>inverse({body:0},NaN,340))
for(let lineage=0;lineage<3;lineage++)for(let culture=0;culture<3;culture++)for(let vocation=0;vocation<3;vocation++){
 const result=express({face:42},{lineage,culture,vocation})
 assert.equal(result.face,42)
 assert.equal(result.style,[5,4,1][vocation])
 assert.equal(result.tilt,[50,64,43][lineage])
 assert.equal(result.accent,['#496d60','#118e90','#7551a0'][culture])
}
console.log({samples,combinations:27})
