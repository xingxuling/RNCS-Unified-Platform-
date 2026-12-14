(() => {
    'use strict';
    const panel=document.createElement('aside');panel.id='stock-place';panel.hidden=true;
    const title=document.createElement('strong'),info=document.createElement('span'),button=document.createElement('button');
    const announcement=document.createElement('span');announcement.setAttribute('role','status');
    panel.append(title,info,button,announcement);document.body.append(panel);
    let current=null,pending=false,destination=null;
    function guide(stock){destination=stock;announcement.textContent='已标记目的地';}
    async function exchange(){
        if(pending||!current||current.room.modal||button.disabled)return;
        if(current.room.current?.order){window.RNCSOrderView.openAt(current.place.stock);return;}
        const {room,area,place,op}=current;pending=true;button.disabled=true;
        try{
            const ack=await room.command({kind:'dynamics',op,stock:place.stock,units:1,expectedRegion:area});
            announcement.textContent=ack.ok?(op==='take'?'已取出 1 单位':'已交付 1 单位'):ack.message;
        }catch(e){announcement.textContent=e.message;}finally{pending=false;}
    }
    button.onclick=exchange;
    window.addEventListener('keydown',e=>{
        if(e.code==='KeyG'&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.target.closest('input,textarea,select,dialog')&&!panel.hidden){e.preventDefault();exchange();}
    });
    function refresh(land,world,room){
        const h=land.habitat,me=room.self,d=world.dynamics;
        if(!h||!me||!d||room.modal){panel.hidden=true;current=null;return;}
        const target=h.places.find(p=>p.stock===destination);
        const nearest=target?{place:target,distance:Math.hypot(target.x-me.x,target.z-me.z)}:RNCSHabitat.nearest(h,me.x,me.z);
        const s=d.stocks.find(v=>v.id===nearest.place.stock);
        const inventory=d.players.find(p=>p.id===me.id)?.inventory||0,op=inventory>0?'give':'take';
        const near=nearest.distance<=h.interactionRadius;
        if(near&&target)destination=null;
        if(current?.place.stock!==s.id)announcement.textContent='';
        current={room,place:nearest.place,op,area:room.current.region.key};panel.hidden=false;
        const bearing=Math.atan2(nearest.place.x-me.x,me.z-nearest.place.z)-(me.yaw||0);
        const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing/(Math.PI/4))%8+8)%8];
        const heading=(target?'目的地 ':'')+arrow+' '+s.id+' · '+Math.round(nearest.distance)+' 米';
        if(title.textContent!==heading)title.textContent=heading;
        const ordered=!!room.current?.order;
        const status='库存 '+s.quantity+' / '+s.capacity+(ordered?'':'　随身 '+inventory);
        if(info.textContent!==status)info.textContent=status;
        const action=ordered?(near?'G 商议此处调配':'走近此处可商议调配'):near?(op==='take'?'G 取出 1 单位':'G 交付 1 单位'):'走近后可交接';
        if(button.textContent!==action)button.textContent=action;
        button.disabled=pending||!near||!ordered&&(op==='take'?s.quantity===0:s.quantity===s.capacity);
    }
    window.RNCSStockPlaces={refresh,guide};
})();
