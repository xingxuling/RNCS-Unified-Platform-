import compiler from '../world-factory/factory/compiler.cjs'
import roots from '../world-factory/factory/character-roots.cjs'
import machine from '../world-factory/resonance/machine.cjs'

export function prepare(spec){
 const manifest=compiler.compile(spec)
 if(!manifest.studio)throw Error('请选择 Studio 场景工程')
 const clock=manifest.dynamics&&machine.createDynamics({manifest})
 const trace=[]
 let dynamics=null
 if(clock)for(let i=0;i<=192;i++){
  if(i)clock.tick()
  if(i===97)dynamics=clock.publicState()
  if(i%4===0){
   const {stocks,agents,tick}=clock.publicState()
   trace.push({tick,stock:stocks.map(s=>s.quantity),routes:agents.map(a=>[a.id,a.home,a.destination])})
  }
 }
 return {manifest,dynamics,trace,roster:roots.roster(manifest)}
}
