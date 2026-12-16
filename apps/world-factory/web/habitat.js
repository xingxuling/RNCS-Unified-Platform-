(function (root,factory) {
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;else root.RNCSHabitat=api;
}(globalThis,function(){
    'use strict';
    const tau=2*Math.PI;
    function plan(program,seed){
        const n=program.stocks.length,weights=Array.from({length:n},()=>Array(n).fill(0));
        for(const r of [...program.rules,...program.schedules]){
            weights[r.from][r.to]+=r.units/r.every;
            if(r.feedback)weights[r.to][r.from]+=r.units/r.every;
        }
        for(const a of program.agents)for(const site of a.sense)weights[site][a.home]+=1/a.every;
        const degree=weights.map((row,i)=>row.reduce((sum,w,j)=>sum+w+weights[j][i],0));
        const source=program.stocks.reduce((best,s,i)=>s.initial*(1+degree[i])>program.stocks[best].initial*(1+degree[best])?i:best,0);
        // Fit an assignment of facilities to walkable spacings. The entrance once placed stays fixed.
        const heading=-.71+((seed>>>0)%101-50)*.004;
        const entry={x:39+6.6*Math.sin(heading+1.12),z:43-6.6*Math.cos(heading+1.12)};
        const sites=program.stocks.map((s,i)=>{
            if(!i)return entry;
            const t=heading+((i-1)/(Math.max(2,n-1)-1)-.5)*1.63,reach=11+Math.sqrt(n)*2.6;
            return {x:entry.x+Math.sin(t)*reach,z:entry.z-Math.cos(t)*reach};
        });
        let best=Infinity,bestOrder,examined=0;
        const order=Array(n).fill(-1),used=new Set([0]);order[source]=0;
        function visit(i,cost){
            if(i===n){examined++;if(cost<best){best=cost;bestOrder=order.slice();}return;}
            if(i===source){visit(i+1,cost);return;}
            for(let slot=1;slot<n;slot++){
                if(used.has(slot))continue;
                let increase=0;const p=sites[slot];
                for(let j=0;j<n;j++)if(j!==i&&order[j]>=0){
                    const q=sites[order[j]];increase+=(weights[i][j]+weights[j][i])*Math.hypot(p.x-q.x,p.z-q.z);
                }
                if(cost+increase>best)continue;
                used.add(slot);order[i]=slot;visit(i+1,cost+increase);order[i]=-1;used.delete(slot);
            }
        }
        visit(0,0);
        const places=program.stocks.map((s,i)=>({stock:s.id,capacity:s.capacity,degree:degree[i],...sites[bestOrder[i]]}));
        const roads=[];
        for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(weights[i][j]+weights[j][i]>0)
            roads.push({a:i,b:j,forward:weights[i][j],reverse:weights[j][i]});
        return {schema:'rncs.stock-settlement/1',places,roads,interactionRadius:4.8,source,weightedPlanarWalk:best,completeAssignmentsVisited:examined};
    }
    function nearest(h,x,z){
        let selected=null;
        for(const p of h?.places??[]){
            const distance=Math.hypot(x-p.x,z-p.z);
            if(!selected||distance<selected.distance)selected={place:p,distance};
        }
        return selected;
    }
    function build(h,land){
        const m=land.mesh,ground=(x,z)=>Math.max(.18,land.floor(x,z)),rgb=globalThis.RNCSLandscape.rgb;
        const paving=rgb('#a3a99d'),beam=rgb('#806552'),rim=rgb('#cfb67c'),roof=rgb('#506f71');
        for(const edge of h.roads){
            if(edge.closed)continue;
            const stops=h.gates||h.places;
            const a=stops[edge.a],b=stops[edge.b],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
            const px=-dz/len,pz=dx/len,count=Math.ceil(len/2);
            function point(i,side){const t=i/count,offset=side*(.64+.12*Math.log1p(edge.forward+edge.reverse));
                const x=a.x+dx*t+px*offset,z=a.z+dz*t+pz*offset;return [x,ground(x,z)+.11,z];}
            for(let i=0;i<count;i++)RNCSWorldPages.road(m,point(i,-1),point(i,1),point(i+1,1),point(i+1,-1),paving,7);
        }
        const auto=h.schema==='rncs.settlement/1';
        for(let i=0;i<h.places.length;i++){
            const p=h.places[i],exits=h.roads.filter(e=>e.a===i||e.b===i).length;
            if(auto){
                const gate=h.gates[i];
                const point=(t,w)=>{
                    const x=gate.x+(p.x-gate.x)*t,z=p.z+w;
                    return [x,ground(x,z)+.12,z];
                };
                RNCSWorldPages.road(m,point(0,-.56),point(0,.56),point(.72,.56),point(.72,-.56),paving,7);
                m.cone(gate.x,ground(gate.x,p.z)-.08,p.z,1.15,1.08,.22,10,rim,0,7);
            }
            const begin=m.data.length;
            const radius=1.38+.16*Math.log2(1+p.capacity),height=3.65+.26*exits;
            const sides=Math.max(5,exits+3),y=ground(p.x,p.z);
            const polar=(a,r,dy)=>[p.x+Math.cos(a)*r,y+dy,p.z+Math.sin(a)*r];
            m.cone(p.x,y-.11,p.z,radius*1.18,radius*1.13,.30,sides,paving,.3,7);
            if(auto){
                m.cone(p.x,y-1.45,p.z,radius*1.21,radius*1.18,1.35,sides,beam,.3,7);
                if(exits>=3){
                    m.cone(p.x,y+height-.75,p.z,radius*1.45,radius*.92,.55,sides,roof,.3,9);
                    m.cone(p.x,y+height-.81,p.z,radius*1.46,radius*1.46,.07,sides,rim,.3,7);
                }
            }
            for(let j=0;j<sides;j++){
                const a=tau*j/sides+.3,b=tau*(j+1)/sides+.3,mid=(a+b)/2;
                const foot=polar(a,radius,.19),tip=polar(a,radius*.90,height);
                m.rod(foot,tip,.085,beam,6,6);m.rod(tip,polar(b,radius*.90,height),.06,rim,5,6);
                const arch=t=>{const p0=polar(a,radius*.90,height-.63),p1=polar(b,radius*.90,height-.63);
                    return [p0[0]+(p1[0]-p0[0])*t,p0[1]+.54*Math.sin(Math.PI*t),p0[2]+(p1[2]-p0[2])*t];};
                for(let k=0;k<8;k++)m.rod(arch(k/8),arch((k+1)/8),.043,beam,5,6);
                const e0=polar(a,radius*1.29,height+.15),e1=polar(b,radius*1.29,height+.15);
                const trough=polar(mid,radius*1.29,height-.14);
                const crown=polar(a,radius*.23,height+.78),next=polar(b,radius*.23,height+.78);
                m.quad(e0,trough,polar(mid,radius*.23,height+.72),crown,roof,9,true);
                m.quad(trough,e1,next,polar(mid,radius*.23,height+.72),roof,9,true);
                m.rod(e0,trough,.043,rim,5);m.rod(trough,e1,.043,rim,5);
                m.rod(crown,e0,.037,beam,5);
            }
            RNCSWorldPages.building(m,begin);
        }
    }
    function activity(m,land,dynamics){
            const rgb=globalThis.RNCSLandscape.rgb;
            for(const [i,p] of land.habitat.places.entries()){
                const visits=dynamics.traffic?.[i]||0;
                for(let j=0;j<Math.min(4,Math.floor(visits/2));j++){
                    const x=p.x+(land.habitat.gates[i].x>p.x?-2.9:2.9),z=p.z-1.5+j,y=land.floor(x,z);
                    m.cone(x,y,z,.41,.36,.55,6,rgb('#9c6740'),0,7);
                    m.cone(x,y+.55,z,.48,.06,.45,6,rgb('#70ad59'),0,7);
                    m.cone(p.x,Math.max(.18,land.floor(p.x,p.z))+4.36+.26*land.habitat.roads.filter(r=>r.a===i||r.b===i).length+j*.18,p.z,.65,.50,.18,8,rgb('#d7ab52'),0,7);
                }
                const stock=dynamics.stocks[i],height=1.45*stock.quantity/stock.capacity;
                if(height>.005)m.cone(p.x,Math.max(.18,land.floor(p.x,p.z))+.2,p.z,.63,.61,height,12,rgb('#6c9e9d'),0,2);
            }

    }
    return {plan,nearest,build,activity};
}));
