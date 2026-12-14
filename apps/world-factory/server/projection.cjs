'use strict';
const sse=require('./sse.cjs');
const codec=require('../web/state-codec.js');

async function profile(manifest) {
  const {makeHello}=await import('./tinp/protocol.mjs');
  const {toOppChpOffer,toOppChpAgreement}=await import('./tinp/opp-profile.mjs');
  const full='rncs.state.full/1',delta='rncs.state.predictive-delta/1';
  const offer=(nodeId,capabilities)=>toOppChpOffer(makeHello({nodeId,subjectId:nodeId,
    capabilities,securityProfiles:[],authorityScopes:[],payloadProfiles:['text/event-stream']}));
  const host=offer(manifest.id,[full,delta]);
  function agree(wantsDelta){
    // The HTTP query advertises a client implementation's decoding capability only.
    const client=offer('event-source-consumer',wantsDelta?[full,delta]:[full]);
    const agreement=toOppChpAgreement(host,client);
    return {delta:agreement.status==='accepted'&&agreement.sharedCapabilities.includes(delta),agreement};
  }
  return {offer:host,full:agree(false),predictive:agree(true)};
}

function frame(type,value,initial=false) {
  return sse.packet((initial?'retry: 700\n':'')+'event: '+type+'\ndata: '+JSON.stringify(value)+'\n\n');
}
function view(snapshot) {
  // Subsystems may reuse internal arrays. Detach once per published area/revision so
  // no future mutation can rewrite the causal baseline while a subscriber is stalled.
  const json=JSON.stringify(snapshot),state=JSON.parse(json);
  return {state,full:sse.packet('event: state\ndata: '+json+'\n\n'),deltas:new WeakMap()};
}
function next(prior,current,delta,compressed) {
  if(!delta||!prior)return {type:'full',packet:current.full};
  if(!current.deltas.has(prior)){
    const difference=codec.make(prior.state,current.state);
    current.deltas.set(prior,difference?frame('patch',difference):null);
  }
  const candidate=current.deltas.get(prior);
  if(candidate){
    const size=p=>compressed?p.compressed().length:p.plain.length;
    if(size(candidate)<size(current.full))return {type:'patch',packet:candidate};
  }
  return {type:'full',packet:current.full};
}
module.exports={profile,frame,view,next};
