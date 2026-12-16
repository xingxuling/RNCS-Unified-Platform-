/* Shared inverse for the visible form of a stock-flow resident. No asset lookup. */
(function(root,factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.RNCSMorphology=api;
}(globalThis,function(){
    'use strict';
    const tau=2*Math.PI, cache=new Map();
    const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
    function hash(text){
        let h=2166136261;
        for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
        return h>>>0;
    }
    function target(seed,a,stock){
        const fill=bound(a.need/stock.capacity,0,1);
        const hue=(hash(seed+'/'+a.id)/4294967296+.35*fill)%1;
        const senses=a.sense?.length??a.memory?.length??1;
        return {span:1.7+1.6*fill+.25*Math.min(4,senses),area:.53+.84*fill+.14*senses,
            pairs:Math.min(4,Math.max(1,senses)),length:1.45+1.1*fill,hue};
    }
    function shape(goal,lod=0){
        const {span,area,pairs,length,hue}=goal;
        if(![span,area,length,hue].every(Number.isFinite)||span<=.6||area<=0||length<=0||
            !Number.isInteger(pairs)||pairs<1||pairs>4)throw Error('Unsupported resident geometry constraints');
        const rows=[14,7,3][lod],columns=[8,4,2][lod],rootX=.14,reach=span/2-rootX;
        const profile=u=>.065+Math.pow(Math.sin(Math.PI*u),.72)*(.98-.48*u);
        let integral=0;
        for(let i=0;i<rows;i++)integral+=(profile(i/rows)+profile((i+1)/rows))/(2*rows);
        const reachFor=i=>reach*(1-.13*i/pairs);
        const reachSum=Array.from({length:pairs},(_,i)=>reachFor(i)).reduce((a,b)=>a+b,0);
        const chord=area/(2*integral*reachSum);
        const frame=[],pigment=(h,value)=>[0,2,4].map(k=>value*(.62+.38*Math.cos(tau*h+k*Math.PI/3)));
        function sheet(nu,nv,sample,reverse=false){
            const grid=[];
            for(let i=0;i<=nu;i++){const row=[];grid.push(row);
                for(let j=0;j<=nv;j++){
                    const u=i/nu,v=j/nv,s=sample(u,v),du=.0001;
                    const a=sample(bound(u+du,0,1),v),b=sample(bound(u-du,0,1),v);
                    const c=sample(u,bound(v+du,0,1)),d=sample(u,bound(v-du,0,1));
                    const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2];
                    const dx=c[0]-d[0],dy=c[1]-d[1],dz=c[2]-d[2];
                    const normal=[y*dz-z*dy,z*dx-x*dz,x*dy-y*dx];
                    const l=Math.hypot(...normal)*(reverse?-1:1)||1;
                    row.push([...s.slice(0,3),...normal.map(k=>k/l),...s.slice(3)]);
                }
            }
            for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
                let a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
                for(const v of reverse?[a,c,b,a,d,c]:[a,b,c,a,c,d])frame.push(...v);
            }
        }
        function ellipsoid(x,y,z,rx,ry,rz,tint,detail){
            sheet(Math.max(4,detail>>lod),[16,8,4][lod],(u,v)=>{
                const lat=Math.PI*(u*.998+.001),lon=tau*v;
                const dx=Math.sin(lat)*Math.cos(lon),dy=Math.sin(lat)*Math.sin(lon),dz=Math.cos(lat);
                const shade=.79+.21*Math.cos(2*lon+8*lat);
                return [x+rx*dx,y+ry*dy,z+rz*dz,...tint.map(q=>q*shade),-2,0,u];
            });
        }
        ellipsoid(0,0,0,.245,.21,length/2,pigment(hue,.85),24);
        ellipsoid(0,.04,-length*.36,.21,.19,.23,pigment(hue+.07,.94),12);
        for(const side of [-1,1]){
            ellipsoid(side*.142,.115,-length*.425,.072,.069,.078,[.96,.78,.29],8);
            ellipsoid(side*.17,.125,-length*.448,.044,.046,.046,[.064,.08,.104],8);
        }
        for(let k=0;k<pairs;k++)for(const side of [-1,1]){
            const anchorZ=length*((k+.52)/pairs-.5)*.76,wing=reachFor(k);
            sheet(rows,columns,(u,v)=>{
                const rib=Math.max(0,Math.cos(tau*(5*u+.53*v)))**8;
                const x=side*(rootX+wing*u);
                const z=anchorZ+.25*u*u*length+(v-.5)*chord*profile(u);
                const y=.03+.28*Math.sin(Math.PI*u)-.12*u+.075*Math.sin(Math.PI*v)*Math.sin(Math.PI*u);
                const ink=1-.42*rib-.34*Math.abs(2*v-1)**5;
                return [x,y,z,...pigment(hue+.09*u+.13*v,ink),-3,u*u,k*.42+2*u+.32*v];
            },side>0);
        }
        return {frame:new Float32Array(frame),goal:{...goal},chord,triangles:frame.length/36};
    }
    function specimen(seed,a,stock,lod=0){
        const goal=target(seed,a,stock),key=lod+JSON.stringify(goal);
        let result=cache.get(key);
        if(!result){result=shape(goal,lod);if(cache.size>=28)cache.delete(cache.keys().next().value);cache.set(key,result);}
        return result;
    }
    function residents(land,world,time,eye=null){
        const dynamics=world.dynamics;if(!dynamics)return [];
        return dynamics.agents.map((a,i)=>{
            const home=dynamics.stocks.find(s=>s.id===a.home);
            const sp=land.spawn,theta=sp.yaw,distance=8+i*2.25,side=(i%2?1:-1)*(1.7+Math.floor(i/2)*1.1);
            let x=sp.x+Math.sin(theta)*distance+Math.cos(theta)*side,z=sp.z-Math.cos(theta)*distance+Math.sin(theta)*side;
            const homeSite=land.habitat?.places.find(p=>p.stock===a.home);
            const workSite=land.habitat?.places.find(p=>p.stock===a.lastChoice);
            if(a.position&&land.habitat?.gates){
                x=a.position.x;z=a.position.z;
            }else if(homeSite){
                const progress=workSite?.stock && workSite!==homeSite?
                    .48*(1-Math.cos(dynamics.tick*Math.PI/8)):0;
                const site=workSite||homeSite;
                x=homeSite.x+(site.x-homeSite.x)*progress+2.7*Math.cos(i*2.4);
                z=homeSite.z+(site.z-homeSite.z)*progress+2.7*Math.sin(i*2.4);
            }
            const lod=eye?RNCSWorldPages.residentTier(land,'agent/'+a.id,x,z,eye):0;
            const stress=Math.abs(a.need-home.quantity)/home.capacity;
            const phase=(hash(a.id)%557)/97+time*(1.9+2.2*stress)+.12*dynamics.tick;
            return {agent:a,home,lod,frame:eye?specimen(land.seed,a,home,lod).frame:null,x,z,y:land.floor(x,z)+1.9+.16*Math.sin(phase*.57),
                yaw:-theta+.57+.22*Math.sin(phase*.31),scale:1,phase,amplitude:.22+.48*stress+.17*dynamics.signals.activity};
        });
    }
    return {target,shape,specimen,residents};
}));
