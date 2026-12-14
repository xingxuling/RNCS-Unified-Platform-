/* Same-origin RNCS expedition. The host advances all gameplay; this view
   interpolates presentation and sends ordered, retryable player intents. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const http=/^https?:$/.test(location.protocol);
  const storageKey='rncs.expedition.session.1';
  const resume=()=>{try{return JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch{return null;}};
  function store(identity){try{if(identity)sessionStorage.setItem(storageKey,JSON.stringify(identity));else sessionStorage.removeItem(storageKey);}catch{}}
  document.querySelector('nav').insertAdjacentHTML('afterbegin','<button id="net-open" aria-haspopup="dialog"><i class="net-status-dot"></i><span>联机</span></button>');
  document.querySelector('.dock').insertAdjacentHTML('beforeend','<button id="net-attune" hidden><kbd>6</kbd><span>共鸣</span></button>');
  document.querySelector('.shell').insertAdjacentHTML('afterbegin','<div id="net-tags"></div><button id="net-mission" hidden><b></b><span></span></button>');
  document.body.insertAdjacentHTML('beforeend',`<dialog class="net-room" id="net-dialog">
    <div class="net-top"><div><h2>同行者</h2><p id="net-location">加入共享世界</p></div><button id="net-close" aria-label="关闭联机面板">×</button></div>
    <div class="net-body"><form id="net-entry"><label for="net-name">角色名</label><input id="net-name" maxlength="24" autocomplete="off" placeholder="输入你的角色名"><p id="net-guidance">同一房间的旅人共享材料、研究记录与阵眼。</p><button id="net-join" type="submit">进入世界</button></form>
    <section id="net-party" hidden><h3>此地同行者</h3><ul id="net-team"></ul><h3 id="net-quest"></h3><p id="net-hint"></p><div id="net-sites"></div><h3>界门</h3><div class="net-waygates"><button data-direction="north">向北 ↑</button><button data-direction="east">向东 →</button><button data-direction="south">向南 ↓</button><button data-direction="west">向西 ←</button></div><div id="net-room-actions"><button id="net-save">保存共享世界</button><button id="net-leave">返回个人世界</button></div></section>
    <p id="net-feedback" role="status" aria-live="polite"></p></div></dialog>`);
  $('net-room-actions').insertAdjacentHTML('beforebegin',`<section id="net-production" hidden><h3>共同生产</h3><p id="net-stock"></p><p id="net-production-goal"></p><div id="net-recipes"></div></section><div id="net-invite" hidden><h3>邀请同行者</h3><p id="net-addresses"></p></div>`);
  $('stats').insertAdjacentHTML('afterend',`<details id="net-codex" hidden><summary>此地法则与工序</summary><p id="codex-field"></p><ol id="codex-groups"></ol><div id="codex-goods"></div></details>`);
  const generatorHeading=$('seed').closest('section').querySelector('h3');
  const localControls=[generatorHeading,...['seed','theme','spread'].map(id=>$(id).closest('label')),$('generate'),$('generate').nextElementSibling];
  generatorHeading.insertAdjacentHTML('beforebegin','<section id="net-world-source" hidden><h3>共享世界</h3><p id="net-world-source-name"></p><p id="net-world-source-goal"></p></section>');
  let mode='offline', identity=null, state=null, nextSeq=1, stream=null, hooks=null, generation=0;
  let lastEvent=0, uncertainty=null, chain=Promise.resolve(), moveBusy=false, movement='',sentAt=0;
  let rendered=0,lastReceived=0,retryTimer=null,repairing=false;
  const transport={states:0,patches:0,resyncs:0};
  let joinAddresses=[];
  const peers=new Map(),tags=new Map();
  const dialog=$('net-dialog');
  const active=()=>mode==='online'||mode==='reconnecting';
  const feedback=text=>{$('net-feedback').textContent=text;};
  function message(error){return error?.message||'房主暂时没有回应';}
  async function request(route, body,timeout=4500){
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),timeout);
    try {
      const response=await fetch('/api/'+route,{method:body===undefined?'GET':'POST',
        headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),
        cache:'no-store',signal:stop.signal});
      let data;try{data=await response.json();}catch{throw Error('该地址未运行 RNCS 联机房主程序。');}
      if(!response.ok){const err=Error(data.message||data.error||'房间请求失败');err.status=response.status;err.data=data;throw err;}
      return data;
    } finally {clearTimeout(timer);}
  }
  function color(id){
    let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;
    return [[.40,.89,.78],[.98,.70,.38],[.70,.68,.98],[.86,.49,.68]][h%4];
  }
  const self=()=>state?.players?.find(p=>p.id===identity?.id);
  const zone=()=>state?.region;
  function localSites(){
    return state?.expedition?.sites||[];
  }
  function placeName(){return zone()?.name||'初始界域';}
  function expeditionTitle(){const e=state?.expedition;return (e?.title||'双人共鸣')+(e?.total?'　'+(e.completed||0)+' / '+e.total:'');}
  function expeditionHint(){return state?.expedition?.hint || (state?.objective?.completed?'阵已相合。':'采样、推演并布阵，与同行者分别共鸣。');}
  const actionLabels={sample:'采样',experiment:'推演',refine:'炼制',cast:'施术',anchor:'布阵',attune:'共鸣'};
  function codex(){
    const box=$('net-codex');
    box.hidden=!active()||!state;
    if(box.hidden||!box.open)return;
    const e=state.expedition,p=state.production,law=state.engine?.response;
    const sites=e?.sites||[],groups=e?.groups||[],key=JSON.stringify([zone()?.key,state.engineId,groups,
      sites.map(s=>[s.id,s.active,s.touched,s.done]),p?.inventory,p?.steps]);
    if(box.dataset.version===key)return;
    box.dataset.version=key;
    const fixed=v=>Number(v).toFixed(2);
    $('codex-field').textContent=law?'本区场每步留存 '+fixed(law.retention*100)+'%，其中 '+fixed(law.spread*100)+'% 扩散，迁移中心 ('+fixed(law.driftX)+', '+fixed(law.driftY)+')。':'';
    const byId=new Map(sites.map(s=>[s.id,s]));
    const groupName=g=>g.sites.map(id=>byId.get(id)?.label||String(id)).join('、');
    const names=new Map(groups.map(g=>[g.id,groupName(g)]));
    $('codex-groups').replaceChildren(...groups.map(g=>{
      const li=document.createElement('li'),title=document.createElement('b'),reason=document.createElement('span');
      const active=g.sites.some(id=>byId.get(id)?.active),touched=g.sites.filter(id=>byId.get(id)?.touched).length;
      title.textContent=groupName(g)+' · '+(g.done?'已完成':active?'可调谐':'待解锁');
      const pre=g.needs.map(dep=>names.get(dep)||String(dep));
      reason.textContent=(pre.length?'先完成 '+pre.join('；')+'。':'')+
        (g.sites.length>1?g.sites.length+' 位不同队员分别到场，':'到场后，')+
        '按 F 或 6 调谐。已触发 '+touched+'/'+g.sites.length+' 处。';
      li.append(title,reason);return li;
    }));
    const goods=$('codex-goods');goods.replaceChildren();
    if(!p)return;
    const title=document.createElement('h4'),table=document.createElement('table'),head=table.createTHead().insertRow();
    title.textContent=p.completed?'生产目标已达成':'生产目标';
    for(const text of ['材料','库存','目标']){const th=document.createElement('th');th.textContent=text;head.append(th);}
    const body=table.createTBody();
    p.resources.forEach((r,i)=>{const tr=body.insertRow();for(const text of [r,p.inventory[i],p.target[i]])tr.insertCell().textContent=text;});
    const usage=document.createElement('p');usage.textContent='已用代价 '+p.spent+' / 最低 '+p.minimumCost+'；执行 '+p.steps+' / '+p.minimumSteps+' 步。';
    const list=document.createElement('ul');
    for(const c of p.conversions){const li=document.createElement('li');li.textContent=(actionLabels[c.action]||c.action)+' · '+c.from+' → '+c.to+
      '，代价 '+c.cost+'，'+(!c.remaining?'已完工':c.enabled?'可执行，余 '+c.remaining+' 次':'等待投入材料');list.append(li);}
    goods.append(title,table,usage,list);
  }
  function presentProduction(p){
    $('net-production').hidden=!p;
    if(!p)return;
    const names=p.resources||[],stock=p.inventory||[],target=p.target||[];
    $('net-stock').textContent=names.map((n,i)=>n+' '+(stock[i]||0)+(target[i]?' / '+target[i]:'')).join('　');
    $('net-production-goal').textContent=p.completed?'生产目标已达成。':'已执行 '+(p.steps||0)+' 步　累计代价 '+(p.spent||0);
    const byAction=new Map();
    for(const c of p.conversions||[]){if(!byAction.has(c.action)||!byAction.get(c.action).enabled&&c.enabled)byAction.set(c.action,c);}
    const choices=[...byAction.values()],key=JSON.stringify(choices.map(c=>[c.action,c.enabled,c.remaining,c.from,c.to]));
    if($('net-recipes').dataset.choices===key)return;
    $('net-recipes').dataset.choices=key;
    const valueName=x=>typeof x==='number'?(names[x]||String(x)):String(x);
    $('net-recipes').replaceChildren(...choices.map(c=>{
      const b=document.createElement('button');b.type='button';b.disabled=!c.enabled;
      const label=actionLabels[c.action]||c.action;
      b.textContent=label+' · '+valueName(c.from)+' → '+valueName(c.to);
      b.title='代价 '+c.cost+'，余量 '+c.remaining;
      b.dataset.recipe=c.action;
      b.onclick=async()=>{try{const r=await command({kind:'produce',action:c.action});feedback(r.message);hooks.note(r.message,false);}
        catch(e){feedback(message(e));}};return b;
    }));
  }
  function present(){
    const inRoom=active();codex();
    window.RNCSDynamicsView?.display(inRoom?state:null);
    window.RNCSOrderView?.display(inRoom?state:null);
    for(const el of localControls)el.hidden=inRoom;
    $('net-world-source').hidden=!inRoom;
    document.body.classList.toggle('net-live',mode==='online');
    $('net-open').querySelector('span').textContent=inRoom?(mode==='reconnecting'?'重连中':'同行 '+(state?.population?.online??state?.players?.filter(p=>p.online).length??1)):'联机';
    $('net-entry').hidden=inRoom;$('net-party').hidden=!inRoom;
    $('net-mission').hidden=!inRoom||!!state?.order;$('net-attune').hidden=!inRoom;
    $('net-join').disabled=mode==='joining'||!http;
    if(!inRoom){
      $('net-location').textContent='加入共享世界';
      $('net-guidance').textContent=http?'同一房间的旅人共享材料、研究记录与阵眼。':'双击联机启动器开房，或在浏览器中打开房主给出的地址。';
      return;
    }
    $('net-location').textContent=[state.manifest?.name,placeName(),(zone()?.rx??0)+' / '+(zone()?.rz??0)].filter(Boolean).join('　');
    $('net-world-source-name').textContent=state.manifest?.name||placeName();
    $('net-world-source-goal').textContent='房主种子 '+(state.baseSeed??state.seed)+'　区域 '+(zone()?.rx??0)+' / '+(zone()?.rz??0)+'　'+(state.expedition?.participants||2)+' 人协作目标';
    $('net-quest').textContent=expeditionTitle();$('net-hint').textContent=expeditionHint();
    $('net-mission').querySelector('b').textContent=expeditionTitle();
    const me=self(),next=me&&localSites().filter(s=>s.active&&!s.done).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))[0];
    $('net-mission').querySelector('span').textContent=next?
      (next.label||'共鸣点')+' · '+Math.round(Math.hypot(next.x-me.x,next.z-me.z))+' m　'+
      (Math.hypot(next.x-me.x,next.z-me.z)<=next.radius?'按 F 共鸣':expeditionHint()):expeditionHint();
    presentProduction(state.production);
    $('net-invite').hidden=!joinAddresses.length;
    $('net-addresses').textContent=joinAddresses.join('　');
    const online=(state.players||[]).filter(p=>p.online);
    const group=online.map(p=>p.id+':'+p.name).join('|')+'@'+(zone()?.key||'');
    if($('net-team').dataset.group!==group){
      $('net-team').dataset.group=group;
      $('net-team').replaceChildren(...online.map(p=>{const li=document.createElement('li');li.textContent=p.name+(p.id===identity?.id?' · 我':'');return li;}));
    }
    const sites=localSites(),key=JSON.stringify(sites.map(s=>[s.x,s.z,s.label,s.active,s.done,s.touched]));
    if($('net-sites').dataset.sites!==key){
      $('net-sites').dataset.sites=key;
      $('net-sites').replaceChildren(...sites.map(s=>{
        const b=document.createElement('button');b.textContent=(s.done?'已完成 · ':s.active?'朝向 · ':'待解锁 · ')+(s.label||'共鸣点');
        b.onclick=()=>{hooks.face(s.x,s.z);dialog.close();};return b;
      }));
    }
  }
  function resetPeers(){peers.clear();for(const t of tags.values())t.remove();tags.clear();rendered=0;}
  function displayed(p,now){
    const t=Math.min(1,Math.max(0,(now-p.since)/155));
    return {...p.data,x:p.fromX+(p.data.x-p.fromX)*t,z:p.fromZ+(p.data.z-p.fromZ)*t};
  }
  function receive(data,first=false){
    if(!data||!Array.isArray(data.field)||!Array.isArray(data.players)||!Array.isArray(data.practice?.actors))return;
    if(identity&&!data.players.some(p=>p.id===identity.id&&p.online)){repairPresence();return;}
    const regionChanged=!state||zone()?.key!==data.region?.key||state.seed!==data.seed;
    if(!first && !regionChanged && state && data.revision<=state.revision)return;
    const now=performance.now();lastReceived=now;
    const before=state;state=data;
    if(first||regionChanged)resetPeers();
    if(mode!=='online'){mode='online';feedback('');}
    const seen=new Set();
    for(const player of data.players){
      if(!player.online||player.id===identity.id)continue;
      seen.add(player.id);const old=peers.get(player.id),start=old?displayed(old,now):player;
      peers.set(player.id,{since:now,fromX:start.x,fromZ:start.z,data:player,
        gait:old?.gait||globalThis.RNCSActorAssets?.createGait()});
    }
    for(const id of peers.keys())if(!seen.has(id)){peers.delete(id);tags.get(id)?.remove();tags.delete(id);}
    hooks.state(data,first,regionChanged);
    const events=data.events||[];
    if(first||!before||regionChanged)lastEvent=events.reduce((n,e)=>Math.max(n,e.id),0);
    else for(const e of events)if(e.id>lastEvent){lastEvent=e.id;hooks.event(e);}
    present();
  }
  function subscribe(){
    stream?.close();const epoch=generation;
    const params=new URLSearchParams({playerId:identity.id,token:identity.token,delta:'1'});
    const source=stream=new EventSource('/api/events?'+params);
    let opening=true,base=null;
    const current=()=>epoch===generation&&identity&&stream===source;
    source.onopen=()=>{opening=true;base=null;};
    source.addEventListener('state',ev=>{
      if(!current())return;
      try{
        const data=JSON.parse(ev.data);
        // A restarted host may have restored an earlier saved revision.
        const rewound=opening&&state&&data.revision<state.revision;
        opening=false;base=data;transport.states++;receive(data,rewound);
      }catch(e){feedback('状态载入失败 · '+message(e));}
    });
    source.addEventListener('patch',ev=>{
      if(!current())return;
      try{
        base=RNCSStateCodec.apply(base,JSON.parse(ev.data));transport.patches++;receive(base);
      }catch{
        transport.resyncs++;subscribe();
      }
    });
    source.onerror=()=>{if(current()){mode='reconnecting';present();feedback('正在等待房主恢复连接。');}};
  }
  async function join(name,token){
    if(!http||mode==='joining')return;
    if(!identity)hooks.beforeJoin();
    const epoch=++generation;mode='joining';present();feedback('正在连接房主…');
    try{
      const joined=await request('join',{name,resumeToken:token});
      if(epoch!==generation)return;
      identity={id:joined.playerId,token:joined.token,name:name||'旅人'};
      store(identity);nextSeq=joined.nextSeq;uncertainty=null;lastEvent=0;
      mode='online';receive(joined.state,true);subscribe();dialog.close();hooks.focus();
      request('health',undefined,1800).then(h=>{if(epoch===generation){
        joinAddresses=Array.isArray(h.joinAddresses)?h.joinAddresses:[];present();
      }}).catch(()=>{});
    }catch(e){
      if(epoch!==generation)return;
      mode='offline';identity=null;
      if(token&&[400,401,403,404].includes(e.status))store(null);
      else if(token){clearTimeout(retryTimer);retryTimer=setTimeout(()=>{if(mode==='offline'&&resume())join(name,token);},3000);}
      present();feedback(message(e));if(!dialog.open)dialog.showModal();
    }
  }
  async function repairPresence(){
    if(repairing||!identity)return;
    repairing=true;const epoch=generation,current=identity;mode='reconnecting';present();
    try{
      const joined=await request('join',{name:current.name,resumeToken:current.token});
      if(epoch!==generation)return;
      nextSeq=joined.nextSeq;
      // Pending commands are reconciled with their original sequence before any
      // new input. This covers acknowledged-before-restart and retry-after-save.
      if(uncertainty&&uncertainty.seq>nextSeq)uncertainty=null;
      receive(joined.state,true);subscribe();feedback('');
    }catch(e){
      if(epoch!==generation)return;
      if(e.status===401||e.status===403){await leave();open();feedback('房主已建立新世界，请重新加入。');}
      else feedback('正在恢复原来的角色…');
    }finally{repairing=false;}
  }
  async function leave(){
    const old=identity;++generation;clearTimeout(retryTimer);
    stream?.close();stream=null;store(null);identity=null;state=null;uncertainty=null;mode='offline';lastEvent=0;
    movement='';moveBusy=false;joinAddresses=[];chain=Promise.resolve();resetPeers();present();dialog.close();hooks.left();
    if(old)try{await request('leave',{token:old.token},1500);}catch{}
  }
  async function sendOne(entry,epoch){
    for(let attempt=0;attempt<2;attempt++){
      if(epoch!==generation||!identity)throw Error('已离开房间');
      try{
        const answer=await request('input',entry,2400);
        if(epoch!==generation)throw Error('已切换房间');
        uncertainty=null;nextSeq=answer.seq+1;return answer;
      }catch(e){
        if(epoch!==generation)throw e;
        if(e.status===409 && e.data?.rejoin){repairPresence();throw e;}
        if(e.status===409 && Number.isInteger(e.data?.nextSeq)){
          uncertainty=null;nextSeq=e.data.nextSeq;
          throw Error('房主已校准输入顺序，请重试。');
        }
        if(e.status){uncertainty=null;throw e;}
        if(attempt===1)throw e;
      }
    }
  }
  function command(input){
    const epoch=generation;
    const job=chain.then(async()=>{
      if(!identity||mode!=='online'||epoch!==generation)throw Error('等待房间连接');
      if(uncertainty)await sendOne(uncertainty,epoch);
      uncertainty={...input,seq:nextSeq,token:identity.token};
      return sendOne(uncertainty,epoch);
    });
    chain=job.catch(()=>{});return job;
  }
  function move(dx,dz,yaw,sprint=false){
    if(mode!=='online'||moveBusy)return;
    const now=performance.now(),moving=Math.abs(dx)+Math.abs(dz)>.001,
      key=[dx.toFixed(2),dz.toFixed(2),yaw.toFixed(2),sprint].join('/');
    if(now-sentAt<90 || key===movement&&(!moving||now-sentAt<175))return;
    moveBusy=true;sentAt=now;movement=key;
    command({kind:'move',dx,dz,yaw,sprint}).catch(()=>{movement='';}).finally(()=>{moveBusy=false;});
  }
  function action(name,opts={}){
    return command({kind:'act',action:name,focus:opts.focus}).then(answer=>{
      if(answer.message)hooks.note(answer.message,false);return answer;
    }).catch(e=>{hooks.note(message(e),false);return {ok:false,message:message(e)};});
  }
  function worldRead(route){
    const epoch=generation;
    const job=chain.then(async()=>{
      if(!identity||epoch!==generation)throw Error('已切换房间');
      if(uncertainty)await sendOne(uncertainty,epoch);
      return request(route,{token:identity.token});
    });
    chain=job.catch(()=>{});return job;
  }
  async function checkpoint(show=true){
    if(!show)return false;
    try{await worldRead('save');hooks.note('房主已保存共享世界。',false);feedback('共享世界已保存。');return true;}
    catch(e){hooks.note(message(e),false);feedback(message(e));return false;}
  }
  async function exportSnapshot(){
    const s=await worldRead('export');
    return {...s,camera:{...hooks.camera()},focus:hooks.focusValue()};
  }
  function draw(mesh,land,time){
    rendered=0;
    if(!active())return;
    for(const rec of peers.values()){
      const p=displayed(rec,performance.now()),tint=/^#[a-f0-9]{6}$/i.test(p.color)?RNCSLandscape.rgb(p.color):color(p.id),y=land.floor(p.x,p.z);
      const scale=1.65;
      const poseAt=rec.gait?seconds=>{
        const newer=peers.get(p.id);
        if(!newer)return null;
        const at=displayed(newer,performance.now()),gait=newer.gait(at.x,at.z,seconds,scale);
        const pose=RNCSActorAssets.sample(land.orbital,gait.idle,gait.walk,gait.weight);
        pose.placement={x:at.x,y:land.floor(at.x,at.z),z:at.z,yaw:-at.yaw};
        return pose;
      }:null;
      RNCSLandscape.entity(mesh,p.x,y,p.z,scale,time*(p.moving?4:1.25),land.orbital,false,1,{peer:true,moving:!!p.moving,yaw:p.yaw,color:tint,poseAt});
      RNCSLandscape.ring(mesh,p.x,y+.07,p.z,.73,.04,tint,0,0);rendered++;
    }
    const sites=localSites();
    for(const [i,site] of sites.entries()){
      const c=site.done?[.93,.73,.39]:site.active===false?[.44,.49,.50]:i%2?[.85,.65,.98]:[.52,.90,.78], y=land.floor(site.x,site.z);
      RNCSLandscape.ring(mesh,site.x,y+.23,site.z,1.85,.12,c,2,0);
      mesh.cone(site.x,y+.35,site.z,.44,.07,2.15,6,c,time*.25,2);
    }
  }
  function overlays(cam,land){
    if(!active())return;
    const now=performance.now(),cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
    const rows=Array.from(peers,([id,rec])=>[id,displayed(rec,now),3.7]);
    for(const s of localSites())if(s.active&&!s.done)rows.push(['site-'+s.id,{...s,name:s.label},3.1]);
    const present=new Set(rows.map(row=>row[0]));
    for(const [id,tag] of tags)if(!present.has(id)){tag.remove();tags.delete(id);}
    for(const [id,p,height] of rows){
      const dx=p.x-cam.x,dz=p.z-cam.z,dy=land.floor(p.x,p.z)+height-cam.y;
      const depth=dx*sy*cp+dy*sp-dz*cy*cp;
      let tag=tags.get(id);
      if(!tag){tag=document.createElement('span');tag.className='net-tag';$('net-tags').append(tag);tags.set(id,tag);}
      const u=(dx*cy+dz*sy)/(depth*.56*innerWidth/innerHeight);
      const v=(-dx*sy*sp+dy*cp+dz*cy*sp)/(depth*.56);
      tag.hidden=depth<1||depth>95||Math.abs(u)>1||Math.abs(v)>1;
      if(!tag.hidden){tag.textContent=p.name;tag.style.left=(50+u*50)+'%';tag.style.top=(50-v*50)+'%';}
    }
  }
  function minimap(ctx,n){
    if(!active())return;
    for(const p of [...localSites(),...Array.from(peers.values(),rec=>displayed(rec,performance.now()))]){
      ctx.beginPath();ctx.fillStyle=p.id?'#83ffdc':'#f4c57d';ctx.strokeStyle='#25483f';ctx.lineWidth=1;
      ctx.arc((p.x/180+.5)*n,(p.z/180+.5)*n,p.id?3.8:3,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
  }
  function open(){hooks.stop();present();feedback('');if(!dialog.open)dialog.showModal();}
  function nearSite(){const me=self();return me&&localSites().some(s=>s.active&&!s.done&&Math.hypot(me.x-s.x,me.z-s.z)<=s.radius);}
  function boot(callbacks){
    hooks=callbacks;$('net-name').value=resume()?.name||'';
    $('net-codex').addEventListener('toggle',codex);
    $('net-open').onclick=open;$('net-mission').onclick=open;$('net-close').onclick=()=>dialog.close();
    $('net-entry').onsubmit=e=>{e.preventDefault();join($('net-name').value.trim()||'旅人');};
    $('net-leave').onclick=leave;$('net-save').onclick=()=>checkpoint();
    $('net-attune').onclick=()=>action('attune');dialog.addEventListener('close',()=>hooks.focus());
    for(const b of document.querySelectorAll('[data-direction]'))b.onclick=async()=>{
      const dest=b.dataset.direction;b.disabled=true;
      try{const answer=await command({kind:'travel',direction:dest});feedback(answer.message||'已穿过界门。');if(answer.ok){dialog.close();hooks.focus();}}
      catch(e){feedback(message(e));}finally{b.disabled=false;}
    };
    setInterval(async()=>{
      if(!identity)return;
      const epoch=generation;
      try{await request('ping',{token:identity.token},2500);
        if(epoch===generation&&performance.now()-lastReceived>4000){
          if(epoch===generation)subscribe();
        }
      }catch(e){if(epoch===generation&&active()){mode='reconnecting';present();
        if(e.status===409&&e.data?.rejoin)repairPresence();
        else if(e.status===401||e.status===403){await leave();open();feedback('房间已重建，请重新加入。');}
      }}
    },6000);
    present();const params=new URLSearchParams(location.search),stored=resume();
    if(http&&stored?.token)join(stored.name,stored.token);
    else if(http&&params.get('join')==='1')join(params.get('name')||'旅人');
    else if(http&&!params.get('offline'))request('health',undefined,1500).then(()=>{if(!active()&&!dialog.open)open();}).catch(()=>{});
  }
  window.RNCSNet={boot,move,action,checkpoint,exportSnapshot,draw,overlays,minimap,nearSite,join,leave,get active(){return active();},
    pauseInput:()=>hooks?.stop(),get modal(){return dialog.open||!!window.RNCSDynamicsView?.open||!!window.RNCSOrderView?.open;},get current(){return state;},get self(){return self();},get mode(){return mode;},
    command, diagnostics:()=>({mode,id:identity?.id||null,revision:state?.revision||0,state,remoteRendered:rendered,serverSeed:state?.seed||null,transport:{...transport}})};
})();
