// Screen-space LOD for optional static detail. Keep the canonical mesh intact.
(()=>{
    'use strict';
    function radius2(dist2,radius,px,py,perspective=1){
        const scale=Math.max(px,py)/2;
        return (radius*scale)**2/Math.max(1,dist2*perspective);
    }
    function register(mesh,start,proxy,diameter,trim=start){
        const end=mesh.data.length/12;
        if(proxy.length>=12*(end-start))return;
        const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
        for(let j=start*12;j<end*12;j+=12)for(let k=0;k<3;k++){
            lo[k]=Math.min(lo[k],mesh.data[j+k]);
            hi[k]=Math.max(hi[k],mesh.data[j+k]);
        }
        const center=lo.map((x,i)=>(x+hi[i])/2);
        const radius=Math.hypot(...hi.map((x,i)=>x-center[i]));
        (mesh.levels??=[]).push({start:trim,end,proxy,center,radius,diameter});
    }
    function pack(mesh,full){
        const list=mesh.levels||[];
        const buffer=new Float32Array(full.length+list.reduce((n,l)=>n+l.proxy.length,0));
        buffer.set(full);
        let cursor=full.length;
        const items=list.map(({proxy,...l})=>{
            const start=cursor/12;
            buffer.set(proxy,cursor);
            cursor+=proxy.length;
            return {...l,low:start,high:cursor/12,state:[false,false]};
        });
        return {buffer,items};
    }
    function ranges(items,source,eye,lens,pass,limit){
        if(!items.length)return {ranges:source,coarse:0};
        let index=0,coarse=0;
        const out=[];
        const put=(start,end)=>{if(end>start)out.push({start,end});};
        for(const range of source){
            let pos=range.start;
            while(index<items.length&&items[index].end<=pos)index++;
            for(;index<items.length;index++){
                const entry=items[index];
                // A clipped original may already be cheaper. Never replace partial objects.
                if(entry.end>range.end)break;
                if(entry.start<pos)continue;
                const {center:c,radius:r,diameter:d,state}=entry;
                const dist=(c[0]-eye[0])**2+(c[1]-eye[1])**2+(c[2]-eye[2])**2;
                const area=radius2(dist,r,1/lens[0],1/lens[1]);
                state[pass]=globalThis.RNCSCoarse(area,(d*.5)**2,(d*.60)**2,state[pass]);
                if(!state[pass])continue;
                put(pos,entry.start);
                put(entry.low,entry.high);
                pos=entry.end;
                coarse++;
            }
            put(pos,range.end);
        }
        if(out.length>limit)return {ranges:source,coarse:0};
        return {ranges:out,coarse};
    }
    globalThis.RNCSLevels={register,pack,ranges,radius2};
})();
