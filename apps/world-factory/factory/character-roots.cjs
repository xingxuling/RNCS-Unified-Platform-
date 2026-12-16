'use strict';
// One field sampler for the offline editor, compiled roster and in-world renderer.
function roots(m,id){
 const program=m?.dynamics?.program,agent=program?.agents.find(a=>a.id===id);
 if(!agent)return null;
 const i=agent.home,h=m.habitat,p=h?.places[i],s=program.stocks[i];
 const degree=h?.roads.filter(r=>!r.closed&&(r.a===i||r.b===i)).length??0;
 const near=p&&h.channel?Math.abs(p.x-h.channel[Math.max(0,Math.min(44,Math.round((p.z+88)/4)))])<26:false;
 const culture=near?1:degree>=3?2:0;
 const vocation=s.initial>=agent.need?2:degree>=3?1:0;
 const lineage=near?1:p?.quality>=.7?2:0;
 // Designate one guardian per non-storage duty in the settlement template.
 const form=h?.schema==='rncs.settlement/1'&&s.initial<agent.need?(degree>=3?1:2):0;
 return {form,lineage,culture,vocation,degree,near,home:s.id};
}
function roster(m){
 return {world:m.id,agents:(m.dynamics?.program.agents||[]).map(a=>{
  const root=roots(m,a.id);
  return {id:a.id,home:root.home,root};
 })};
}
module.exports={roots,roster};
