// Order-preserving ranges. All distances are in the fixed mesh's world space.
(()=>{
    'use strict';
    const {support,reject}=globalThis.RNCSGates;
    function partition(vertices){
        const boxes=[],stride=36*96;
        for(let i=0;i<vertices.length;i+=stride){
            const end=Math.min(i+stride,vertices.length);
            const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
            let wind=false,animated=false;
            for(let j=i;j<end;j+=12){
                wind ||= vertices[j+9]>10.5;
                animated ||= vertices[j+9]<-2.5;
                for(let k=0;k<3;k++){
                    low[k]=Math.min(low[k],vertices[j+k]);
                    high[k]=Math.max(high[k],vertices[j+k]);
                }
            }
            boxes.push({low,high,wind,animated,start:i/12,end:end/12});
        }
        return boxes;
    }
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    function planes(eye,f,r,v,lens){
        // Clip inequalities from the actual shader, including zClip=1.001*z-.44.
        const result=[];
        function add(n,d){result.push({n,d:d-dot(n,eye)});}
        for(const sign of [-1,1]){
            add(f.map((x,i)=>x*lens[0]+sign*r[i]),0);
            add(f.map((x,i)=>x*lens[1]+sign*v[i]),0);
        }
        add(f,-.44/2.001);
        add(f.map(x=>-x),440);
        return result;
    }
    function intersects(box,clip,pad=0){
        if(box.animated)return true;
        const {low,high}=box;
        for(const {n,d} of clip){
            let distance=d+pad*(Math.abs(n[0])+Math.abs(n[2]));
            for(let k=0;k<3;k++)distance+=n[k]*support(n[k],high[k],low[k]);
            if(reject(distance))return false;
        }
        return true;
    }
    function plan(boxes,clip,air){
        const wind=1.35*(.045+.08*Math.abs(air[3]))*Math.max(Math.abs(air[0]),Math.abs(air[1]));
        const ranges=[];
        for(const b of boxes){
            if(!intersects(b,clip,b.wind?wind:0))continue;
            const last=ranges.at(-1);
            if(last&&last.end===b.start)last.end=b.end;
            else ranges.push({start:b.start,end:b.end});
        }
        // Retain the 23 largest gaps. Bridging a gap only adds geometry.
        if(ranges.length<=24)return ranges;
        const gaps=ranges.slice(1).map((x,i)=>({i,size:x.start-ranges[i].end}));
        const cuts=new Set(gaps.sort((a,b)=>b.size-a.size).slice(0,23).map(g=>g.i));
        const out=[ranges[0]];
        for(let i=1;i<ranges.length;i++){
            if(cuts.has(i-1))out.push(ranges[i]);
            else out.at(-1).end=ranges[i].end;
        }
        return out;
    }
    globalThis.RNCSVisibility={partition,planes,intersects,plan};
})();
