(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const room=window.RNCSNet;
  const openButton=document.createElement('button');
  openButton.id='dynamics-open';openButton.hidden=true;openButton.setAttribute('aria-haspopup','dialog');
  openButton.innerHTML='因果手记 <kbd>J</kbd>';
  $('panel-open').before(openButton);
  document.body.insertAdjacentHTML('beforeend',`<dialog id="dyn-dialog" aria-labelledby="dyn-title">
  <header class="dyn-heading"><div><p id="dyn-region"></p><h2 id="dyn-title">因果手记</h2></div><button id="dyn-close" aria-label="关闭因果手记">关闭 ×</button></header>
  <div class="dyn-grid"><section class="dyn-live"><h3>区域观测</h3><p id="dyn-signals"></p>
  <table id="dyn-stocks"><thead><tr><th scope="col">资源</th><th scope="col">现存 / 容量</th><th scope="col">上次观测</th></tr></thead><tbody></tbody></table><p id="dyn-carried"></p>
  <h3>资源操作</h3><div class="dyn-selects"><label>来源<select id="dyn-source"></select></label><label class="order-legacy">目的地<select id="dyn-target"></select></label><label class="order-legacy">数量<input id="dyn-units" type="number" value="1" min="1" step="1"></label></div>
  <div class="dyn-commands"><button data-dyn-op="observe">观察来源</button><button data-dyn-op="take">取出</button><button data-dyn-op="give">投入来源</button><button data-dyn-op="transfer">转移</button></div>
  <h3>制定周期规则</h3><div class="dyn-selects"><label>间隔 / 步<input id="dyn-every" type="number" min="1" max="32" value="4"></label><label>在第几步触发<input id="dyn-phase" type="number" min="0" max="3" value="0"></label><label>需几人认可<select id="dyn-quorum"><option value="1">1 人</option><option value="2" selected>2 人联署</option></select></label></div>
  <details id="dyn-guard"><summary>附加库存条件</summary><div class="dyn-selects"><label>资源<select id="dyn-condition"></select></label><label>至少<input id="dyn-least" type="number" min="0" value="1"></label></div></details>
  <button data-dyn-op="author" class="dyn-primary">登记转移规则</button><p id="dyn-feedback" role="status" aria-live="polite"></p></section>
  <section class="dyn-record"><h3>区域规则</h3><ul id="dyn-rules"></ul><h3>主体决策</h3><ul id="dyn-agents"></ul><h3>事件记录</h3><ol id="dyn-ledger"></ol><p id="dyn-proof"></p></section></div></dialog>`);
  const dialog=$('dyn-dialog');
  const methods={observe:'观察',take:'取出',give:'投入',transfer:'转移',author:'登记',endorse:'联署'};
  const kinds={...methods,policy:'周期执行',fire:'周期执行',move:'移动',learn:'学习',trade:'交换',decide:'决策'};
  const cell=(tag,value)=>{const node=document.createElement(tag);node.textContent=value;return node;};
  const records={};let latest=null,currentKey='',busy=false,restoring=null;
  const memoryText=value=>value==null?'':typeof value==='object'?Object.entries(value).map(([k,v])=>k+' '+(typeof v==='object'?JSON.stringify(v):v)).join(' · '):String(value);
  function replace(id,items,make){
    const key=JSON.stringify(items);
    if(records[id]===key)return;
    records[id]=key;$(id).replaceChildren(...items.map(make));
  }
  function inputNumber(id,minimum,maximum){
    const el=$(id),n=el.valueAsNumber;
    if(!Number.isSafeInteger(n)||n<minimum||n>maximum){el.focus();throw Error('请输入 '+minimum+' 至 '+maximum+' 之间的整数。');}return n;
  }
  function selectedStock(options){
    for(const [id,initial] of [['dyn-source',0],['dyn-target',Math.min(1,options.length-1)],['dyn-condition',0]]){
      const el=$(id),previous=el.value;el.replaceChildren(...options.map(s=>{const opt=cell('option',s.label||s.name||s.id);opt.value=s.id;return opt;}));
      el.value=options.some(s=>s.id===previous)?previous:options[initial]?.id||'';
    }
  }
  function display(view,force=false){
    const d=view?.dynamics;latest=view;openButton.hidden=!d;
    if(!d){if(dialog.open)dialog.close();currentKey='';return;}
    if(!dialog.open&&!force)return;
    const me=d.players?.find(p=>p.id===room.self?.id),stocks=d.stocks||[],names=new Map(stocks.map(s=>[s.id,s.label||s.name||s.id]));
    const name=id=>names.get(id)||id||'—';
    const sources=JSON.stringify([d.id,view.region?.key,stocks.map(s=>[s.id,name(s.id)])]);
    if(sources!==currentKey){selectedStock(stocks);$('dyn-feedback').textContent='';currentKey=sources;}
    const party=new Map((view.players||[]).map(p=>[p.id,p.name]));
    const actor=id=>party.get(id)||id||'区域';
    const signals=d.signals||{},percent=n=>Math.round((Number(n)||0)*100)+'%';
    $('dyn-region').textContent=[view.manifest?.name,view.region?.name].filter(Boolean).join(' / ');
    $('dyn-signals').textContent='活跃 '+percent(signals.activity)+'　短缺 '+percent(signals.scarcity)+'　张力 '+percent(signals.tension);
    $('dyn-units').max=d.actions?.maxUnits||99;
    const rows=stocks.map(s=>{const seen=me?.observed?.find(o=>o.stock===s.id);
      return [name(s.id),s.quantity+' / '+s.capacity,seen?seen.quantity+' · T'+seen.tick:'尚未观测'];});
    $('dyn-carried').textContent='我携带的数量　'+(me?.inventory||0);
    const body=$('dyn-stocks').tBodies[0];if(body.dataset.key!==JSON.stringify(rows)){
      body.dataset.key=JSON.stringify(rows);body.replaceChildren(...rows.map(row=>{const tr=document.createElement('tr');row.forEach(v=>tr.append(cell('td',v)));return tr;}));
      if(view.manifest?.habitat)for(const [i,tr] of Array.from(body.rows).entries()){
        const id=stocks[i].id,b=cell('button','前往');b.dataset.route=id;b.setAttribute('aria-label','前往 '+id);
        b.onclick=()=>{window.RNCSStockPlaces.guide(id);dialog.close();};tr.cells[0].append(' ',b);
      }
    }
    const rules=(d.authored||[]).map(r=>({...r,canEndorse:!r.active&&!r.approvals?.includes(room.self?.id)}));
    replace('dyn-rules',rules.length?rules:[null],r=>{
      const li=document.createElement('li');if(!r){li.textContent='尚无玩家登记规则。';return li;}
      const approvals=r.approvals||[];
      li.append(cell('b',name(r.from)+' → '+name(r.to)+' × '+r.units),
        cell('span','每 '+r.every+' 步 · 相位 '+r.phase+' · '+(r.active?'执行中':'待联署')+' '+approvals.length+'/'+r.quorum+
          (r.guard?' · '+name(r.guard.stock)+' ≥ '+r.guard.atLeast:'')));
      if(r.canEndorse){const b=cell('button','联署此规则');b.dataset.endorse=r.id;b.onclick=()=>submit('endorse',r.id);li.append(b);}return li;
    });
    replace('dyn-agents',d.agents?.length?d.agents:[null],a=>{
      const li=document.createElement('li');if(!a){li.textContent='此区域没有决策主体。';return li;}
      li.append(cell('b',actor(a.id)+' · '+name(a.home)),cell('span',a.lastChoice?'最近选择 '+memoryText(a.lastChoice):'尚未作出选择'));
      const mem=(a.memory||[]).filter(m=>m.visits>0).sort((l,r)=>r.visits-l.visits);
      const relation=a.relations?.find(r=>r.actor===room.self?.id);
      if(relation){
        const trend=relation.lastImpact>0?'接近':'偏离';
        li.append(cell('small','T'+relation.first+' 起，你们共同经历了 '+relation.encounters+' 次物资变化。最近一次在 T'+relation.last+'，你的行动让这里'+trend+'目标 '+Math.abs(relation.lastImpact)+' 单位。'));
      }
      if(mem.length)li.append(cell('small','经验 '+mem.slice(0,3).map(m=>name(m.stock)+' '+m.visits+' 次 · 估值 '+Number(m.estimate).toFixed(2)).join(' / ')));return li;
    });
    const events=(d.events||[]).slice(-14).reverse();
    replace('dyn-ledger',events.length?events:[null],e=>{
      const li=document.createElement('li');if(!e){li.textContent='等待区域记录首个事件。';return li;}
      const flow=[e.from&&name(e.from),e.to&&'→ '+name(e.to),e.units>0&&'× '+e.units].filter(Boolean).join(' ');
      li.append(cell('time','T'+e.tick),cell('b',actor(e.actor)+' · '+(kinds[e.kind]||e.kind)),
        cell('span',[flow,e.message].filter(Boolean).join(' · ')));return li;
    });
    $('dyn-proof').textContent='区域 '+(view.region?.key||'0,0')+'　种子 '+view.seed+'　机制 '+d.id+'　演算步 '+d.tick;
  }
  async function submit(op,rule){
    if(busy||!latest?.dynamics)return;
    const feedback=$('dyn-feedback');
    try{
      let payload={kind:'dynamics',op};
      const a=$('dyn-source').value,b=$('dyn-target').value;
      if(op==='endorse')payload.rule=rule;
      else if(op==='observe')payload.stock=a;
      else {
        payload.units=inputNumber('dyn-units',1,Number($('dyn-units').max));
        if(op==='take'||op==='give')payload.stock=a;
        else{
          if(a===b)throw Error('来源与目的地须为不同资源。');
          Object.assign(payload,{from:a,to:b});
          if(op==='author'){
            payload.every=inputNumber('dyn-every',1,32);payload.phase=inputNumber('dyn-phase',0,payload.every-1);
            payload.quorum=Number($('dyn-quorum').value);
            if($('dyn-guard').open)payload.guard={stock:$('dyn-condition').value,atLeast:inputNumber('dyn-least',0,65535)};
          }
        }
      }
      busy=true;dialog.setAttribute('aria-busy','true');feedback.textContent='等待房主确认…';
      const result=await room.command(payload);feedback.textContent=(result.ok?'已确认 · ':'未执行 · ')+(result.message||methods[op]);
    }catch(error){feedback.textContent=error.message;}finally{busy=false;dialog.removeAttribute('aria-busy');}
  }
  openButton.onclick=()=>{if(!latest?.dynamics||dialog.open)return;restoring=document.activeElement;
    room.pauseInput();display(latest,true);dialog.showModal();};
  $('dyn-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{if(restoring?.isConnected)restoring.focus();else $('scene').focus();});
  $('dyn-every').oninput=()=>{$('dyn-phase').max=Math.max(0,Number($('dyn-every').value)-1);};
  for(const button of dialog.querySelectorAll('[data-dyn-op]'))button.onclick=()=>submit(button.dataset.dynOp);
  window.addEventListener('keydown',event=>{
    if(event.code!=='KeyJ'||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.target.matches('input,select,textarea')||!latest?.dynamics)return;
    if(dialog.open){event.preventDefault();dialog.close();}else if(!document.querySelector('dialog[open]')){event.preventDefault();openButton.click();}
  });
  window.RNCSDynamicsView={display,get open(){return dialog.open;}};
})();
