/* Sound synthesis consumes the same authoritative stock/field state as the
   renderer and journal. No samples or soundtrack stems are loaded. */
(() => {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
  const norm=v=>clamp(v,0,1);
  function describe(world,listener) {
    const n=world.size,field=world.field;
    const x=clamp(Math.floor((listener.x/180+.5)*n),0,n-1);
    const z=clamp(Math.floor((listener.z/180+.5)*n),0,n-1);
    const at=(a,b)=>field[clamp(b,0,n-1)*n+clamp(a,0,n-1)]||0;
    const local=at(x,z),gx=at(x+1,z)-at(x-1,z),gz=at(x,z+1)-at(x,z-1);
    const yaw=listener.yaw||0,slope=Math.hypot(gx,gz);
    const pan=clamp((gx*Math.cos(yaw)+gz*Math.sin(yaw))/(.025+slope),-.94,.94);
    const law=world.engine?.response||{},d=world.dynamics,s=d?.signals||{};
    const amount=norm(Math.abs(local)/(.38+Math.abs(local)));
    const activity=norm(s.activity??amount),scarcity=norm(s.scarcity??law.spread);
    const tension=norm(s.tension??slope),phase=norm(s.phase??((world.tick%16)/16));
    const polarity=clamp(s.polarity??local,-1,1);
    const degree=5*Math.round(2*norm(law.spread))+Math.round(3*amount);
    const root=65.4064*Math.pow(2,degree/12);
    return {pan,root,activity,scarcity,tension,phase,polarity,amount,local,slope,
      overtone:root*(2+norm(law.retention)*.98), cutoff:260+1400*activity+620*tension,
      beat:.82-.43*activity+.12*scarcity, centerGain:.020+.020*amount, sideGain:.006+.013*tension};
  }
  function graph(context,destination=context.destination) {
    const output=context.createGain(),lowpass=context.createBiquadFilter(),voices=[];
    output.gain.value=0;output.connect(destination);lowpass.type='lowpass';lowpass.Q.value=.68;
    lowpass.connect(output);
    function voice(type,spatial){
      const voice=context.createOscillator(),gain=context.createGain(),pan=context.createStereoPanner();
      voice.type=type;gain.gain.value=0;voice.connect(gain);gain.connect(pan);pan.connect(lowpass);
      voice.start();return {voice,gain,pan,spatial};
    }
    voices.push(voice('sine',0),voice('triangle',1));
    let enabled=false,nextBeat=0,notes=0,last=null;
    function gate(value,t=context.currentTime){enabled=value;output.gain.setTargetAtTime(value ? .82 : 0,t,.04);if(!value)nextBeat=t;}
    function pluck(freq,t,length,panValue,volume,kind='sine'){
      const o=context.createOscillator(),g=context.createGain(),p=context.createStereoPanner();
      o.type=kind;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.00001,t);
      g.gain.exponentialRampToValueAtTime(Math.max(.00002,volume),t+.016);
      g.gain.exponentialRampToValueAtTime(.00001,t+length);p.pan.value=panValue;
      o.connect(g);g.connect(p);p.connect(lowpass);o.start(t);o.stop(t+length+.02);
      o.onended=()=>{o.disconnect();g.disconnect();p.disconnect();};
      notes++;
    }
    function update(p,t=context.currentTime){
      last=p;lowpass.frequency.setTargetAtTime(p.cutoff,t,.07);
      for(const v of voices){
        v.voice.frequency.setTargetAtTime(v.spatial?p.overtone:p.root,t,.11);
        v.gain.gain.setTargetAtTime(v.spatial?p.sideGain:p.centerGain,t,.12);
        v.pan.pan.setTargetAtTime(v.spatial?p.pan:-p.pan*.25,t,.12);
      }
      if(enabled && t+.001>=nextBeat){
        const harmonic=2+Math.round(p.phase*3+p.tension*2);
        pluck(p.root*harmonic,t,.22+.30*(1-p.scarcity),p.pan,.018+.024*p.activity);
        nextBeat=t+p.beat;
      }
    }
    function cue(p,loc,camera,units=1,t=context.currentTime){
      if(!enabled||!p)return;
      const dx=loc?loc.x-camera.x:0,dz=loc?loc.z-camera.z:0,d=Math.hypot(dx,dz);
      const pan=loc?clamp((dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw))/(d||1),-.94,.94):p.pan;
      const freq=p.root*(2+Math.min(6,Math.abs(units)||1))*(1+.16*p.polarity);
      pluck(freq,t,.24+.2*p.activity,pan,(.045+.01*p.tension)/(1+d/18),'triangle');
    }
    return {gate,update,cue,get state(){return {enabled,notes,parameters:last};}};
  }
  window.RNCSWorldScore={describe,graph};
})();
