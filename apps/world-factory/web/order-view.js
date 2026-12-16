(() => {
    'use strict';
    const element=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
    const hud=element('button',null,'order-hud');hud.id='order-open';hud.hidden=true;
    const hudLabel=element('small'),hudTitle=element('strong'),hudNext=element('span');
    hud.append(hudLabel,hudTitle,hudNext);
    const modal=element('dialog');modal.id='order-panel';modal.setAttribute('aria-labelledby','order-title');
    modal.innerHTML='<header><div><small id="order-round"></small><h2 id="order-title"></h2></div><button id="order-close" aria-label="关闭世界目标">关闭</button></header><div class="order-layout"><section><h3>共享库存</h3><div id="order-stocks"></div><h3>目标时刻</h3><ol id="order-stages"></ol></section><section><h3 id="order-action-title">商定下一轮</h3><p id="order-instruction"></p><label id="order-label">本轮操作<select id="order-choice"></select></label><details id="order-forecast"><summary>推演这个选择</summary><p id="order-forecast-result"></p></details><button class="order-primary" id="order-vote"></button><button id="order-withdraw">撤回我的签名</button><button class="order-primary" id="order-enter">穿过通道</button><p id="order-feedback" role="status"></p><p id="order-previous"></p></section></div>';
    document.body.append(hud,modal);
    const routing=element('details'),flow=element('p'),links=element('p');
    routing.id='order-routes';routing.hidden=true;
    routing.append(element('summary','查看流转规律'),flow,links);
    modal.querySelector('#order-forecast').after(routing);
    const $=id=>document.getElementById(id),sel=$('order-choice'),vote=$('order-vote'),withdraw=$('order-withdraw'),enter=$('order-enter');
    let state=null,signature='',busy=false;
    const edgeName=(c,names)=>c.id===-1?'从初态重新开始':!c.edge?'让世界自行演化':names[c.edge[0]]+' → '+names[c.edge[1]]+'　'+c.edge[2]+' 单位';
    function forecast(){
        if(!state?.order)return;
        const c=state.order.choices.find(v=>v.id===Number(sel.value));
        if(c&&c.worst!==undefined){
            const miss=c.cancelled?' 中断后 '+c.cancelled.join(' / ')+'。':'';
            $('order-forecast-result').textContent='正常推进后 '+c.after.join(' / ')+'。'+miss+
                (c.worst===null?' 此选择无法保证按期达标。':' 若后续按最优方案，含本轮最多需调配 '+c.worst+' 次。');
            return;
        }
        $('order-forecast-result').textContent=c?'下一轮库存　'+c.after.join(' / ')+'。'+(c.remaining===null?'沿此分支无法达成全部目标。':'此后最少还需 '+c.remaining+' 次调配。'):'';
    }
    function display(view,force=false){
        state=view;const o=view?.order;hud.hidden=!o;document.body.classList.toggle('order-session',!!o);
        if(!o){signature='';if(modal.open)modal.close();return;}
        const next=o.milestones.find(m=>m.at>o.round);
        hudLabel.textContent='世界目标　'+o.round+' / '+o.horizon;
        hudTitle.textContent=o.title;
        hudNext.textContent=o.status==='fulfilled'?'通道已开 · 查看目的地':o.status==='stranded'?'轨迹中断 · 查看原因':(next?.title||'')+'　›';
        if(!modal.open&&!force)return;
        const ids=view.dynamics.stocks.map(s=>s.id),me=window.RNCSNet.self?.id;
        const route=view.manifest?.source?.goals?.routing;
        routing.hidden=!route;
        if(route){
            flow.textContent='自然流转　'+route.destination.map((d,i)=>ids[i]+' → '+ids[d]).join('，')+'。';
            links.textContent='可共同调配　'+view.manifest.routing.selected.links.filter(([a,b])=>b<route.ports.length)
                .map(([a,b])=>ids[a]+' ↔ '+ids[b]).join('，')+'。';
        }
        const key=JSON.stringify([view.manifest.id,o.attempt,o.round,o.status,o.pending,me,view.region.key,busy]);
        if(!force&&key===signature)return;signature=key;
        $('order-title').textContent=o.title;
        $('order-round').textContent='第 '+o.attempt+' 次演化　·　第 '+o.round+' / '+o.horizon+' 轮';
        const box=$('order-stocks');box.replaceChildren();
        view.dynamics.stocks.forEach(s=>{const item=element('div'),line=element('div'),track=element('progress');
            line.append(element('span',s.id),element('b',s.quantity+' / '+s.capacity));track.max=s.capacity;track.value=s.quantity;
            item.append(line,track);box.append(item);});
        const stages=$('order-stages');stages.replaceChildren();
        for(const m of o.milestones) {
            const observed=o.history.find(h=>h.round===m.at);
            const ok=observed&&observed.after.every((v,i)=>v>=m.stock[i][0]&&v<=m.stock[i][1]);
            const li=element('li',null,observed?(ok?'achieved':'missed'):'');
            const constraint=m.stock.flatMap(([a,b],i)=>a===0&&b===view.dynamics.stocks[i].capacity?[]:
                [ids[i]+' '+(a===b?a:a+'–'+b)]).join('，');
            li.append(element('strong','第 '+m.at+' 轮 · '+m.title),element('span',constraint||'守恒范围内任意状态'));
            if(observed)li.append(element('small',ok?'已满足':'未满足'));
            stages.append(li);
        }
        const active=o.status==='playing',failed=o.status==='stranded',resolved=o.status==='fulfilled',pending=o.pending;
        $('order-action-title').textContent=resolved?'世界通道已开启':failed?'这条轨迹无法完成目标':'商定下一轮';
        $('order-instruction').textContent=resolved?'目标已在每个规定时刻达到。目的地区域为 ('+o.passage.rx+', '+o.passage.rz+')。':
            failed?'当前状态已离开后续目标的逆像。同行者可以共同开启下一次尝试。':
            pending?'已签名 '+pending.actors.length+' / '+o.quorum+'。其他玩家可核对本轮提案并签署。':
            '选择如何调配，或让世界自行演化。每轮需要 '+o.quorum+' 位不同玩家共同签署。';
        const resilient=o.outagesLeft!==undefined;
        if(resilient&&active){
            $('order-instruction').textContent=(o.history.at(-1)?.failed?'上轮调配中断，已重新推演。':'')+
                '还可能中断 '+o.outagesLeft+' 次。'+(o.remaining===null?'当前已无法保证达标，仍可尝试。':'推荐方案最多还需调配 '+o.remaining+' 次。')+
                $('order-instruction').textContent;
            $('order-forecast').open=true;
        }
        const turnKey=JSON.stringify([view.manifest.id,o.attempt,o.round]);
        const selection=resilient&&sel.dataset.turn!==turnKey?String(o.choices.find(c=>c.recommended)?.id??0):sel.value;
        sel.dataset.turn=turnKey;
        sel.replaceChildren(...o.choices.map(c=>{const opt=element('option',(c.recommended?'推荐 · ':'')+edgeName(c,ids));opt.value=String(c.id);return opt;}));
        if(pending)sel.value=String(pending.choice);
        else if(o.choices.some(c=>String(c.id)===selection))sel.value=selection;
        sel.disabled=!!pending||busy;
        $('order-label').hidden=!active;$('order-forecast').hidden=!active;
        const signed=pending?.actors.includes(me);
        vote.hidden=resolved;vote.disabled=busy||!!signed;
        vote.textContent=signed?'你已签名':pending?'共同签署':failed?'提议重新开始':'提议本轮操作';
        withdraw.hidden=!signed;withdraw.disabled=busy;
        enter.hidden=!resolved;enter.disabled=busy||(view.region.rx===o.passage.rx&&view.region.rz===o.passage.rz);
        enter.textContent=enter.disabled&&!busy?'已抵达目的地':'穿过通道';
        $('order-previous').textContent=o.previous?'上次演化在第 '+o.previous.round+' 轮中断。':'';
        forecast();
    }
    async function send(op){
        if(busy||!state?.order)return;
        const o=state.order,choice=o.pending?.choice??Number(sel.value);
        busy=true;display(state,true);
        try{const ack=await window.RNCSNet.command(op==='enter'?{kind:'passage'}:{kind:'order',op,choice,attempt:o.attempt,round:o.round});
            $('order-feedback').textContent=ack.message||'';if(op==='enter'&&ack.ok)modal.close();
        }catch(err){$('order-feedback').textContent=err.message;}finally{busy=false;display(state,true);}
    }
    hud.onclick=()=>{window.RNCSNet.pauseInput();modal.showModal();display(state,true);};
    $('order-close').onclick=()=>modal.close();
    sel.onchange=forecast;vote.onclick=()=>send('vote');withdraw.onclick=()=>send('withdraw');enter.onclick=()=>send('enter');
    function openAt(stock){
        if(!state?.order)return;
        if(!modal.open)hud.click();
        const i=state.dynamics.stocks.findIndex(s=>s.id===stock);
        const candidate=state.order.choices.find(c=>c.edge?.[0]===i);
        if(candidate&&!state.order.pending){sel.value=String(candidate.id);forecast();}
    }
    window.RNCSOrderView={display,openAt,get open(){return modal.open;}};
})();
