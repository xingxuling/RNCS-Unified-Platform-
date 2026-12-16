// One 180 m sector. Root geometry stays resident, detail pages are replaceable.
(()=>{
    'use strict';
    const {accept,inside,visit}=globalThis.StreamGates;
    const N=12,CELL=180/N,STRIDE=48;
    // Root: invert byte, per-frame and convergence limits before allocating a page pool.
    function solve(rootBytes,bytes=2*1024*1024,perFrame=166000,frames=9,pageBytes=PAGE*STRIDE){
        if(![rootBytes,bytes,perFrame,frames,pageBytes].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('invalid stream budget');
        if(pageBytes===0||pageBytes%STRIDE!==0)throw Error('invalid vertex page');
        const load=Math.min(3,Math.floor(perFrame/pageBytes));
        const max=Math.min(Math.floor((bytes-rootBytes)/pageBytes),frames*load,N*N);
        if(max<1)throw Error('stream budget cannot fit one page');
        const radius=Math.floor((Math.sqrt(max)-1)/2),slots=(2*radius+1)**2;
        return {radius,slots,load,pageBytes,bytes:rootBytes+slots*pageBytes,
            settle:Math.ceil(slots/load),rootBytes,budget:bytes,perFrame,frames};
    }
    // 16 points per cell, no more than 24 triangles per point.
    const PAGE=16*24*3;
    const cell=x=>Math.floor(x/CELL+N/2);
    const valid=i=>inside(i,N);
    function sequence(seed,x,z){
        let s=(Math.imul(seed,196314165)+907633515)^(Math.imul(x,73148459)+453816763)^(Math.imul(z,34731343)+453816743);
        return ()=>((s=(Math.imul(s,196314165)+907633515)>>>0)>>>9)/8388608;
    }
    function sample(land,ix,iz){
        const rand=sequence(land.seed,ix,iz);
        if(!accept(rand(),land.orbital?.46:land.composition.vegetation))return null;
        const x=(ix+.12+.76*rand())*CELL/4-90,z=(iz+.12+.76*rand())*CELL/4-90;
        const y=land.h(x,z);
        if(!Number.isFinite(y)||(!land.orbital&&y<.45)||Math.abs(land.floor(x,z)-y)>.12)return null;
        if(land.protectedSites.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.5))return null;
        if(land.bridge&&Math.abs(z-land.bridge.z)<2&&x>=land.bridge.a-1&&x<=land.bridge.b+1)return null;
        if(Math.abs(land.h(x+.4,z)-land.h(x-.4,z))+Math.abs(land.h(x,z+.4)-land.h(x,z-.4))>.62)return null;
        return {x,y:y-.1,z,s:.5+.65*rand(),angle:rand()*6.2831853,color:rand(),id:iz*48+ix};
    }
    function plant(m,p,orb,detail){
        const {x,y,z,s,angle,color}=p;
        const leaf=orb?[.22,.51,.63]:[.21,.38,.12];
        const warm=orb?[.45,.88,1]:color<.5?[1,.66,.18]:[.96,.78,.84];
        const tip=[x,y+.58*s,z];
        for(let i=0;i<3;i++){
            const a=angle+i*2.0943951,u=Math.cos(a)*s,v=Math.sin(a)*s;
            const pt=(k,h,w)=>[x+k*u-w*v,y+h*s,z+k*v+w*u];
            m.tri(pt(0,0,-.07),pt(0,0,.07),pt(.13,.48,0),leaf,0,true);
            if(!detail)continue;
            m.tri(pt(0,.12,-.05),pt(.31,.35,0),pt(0,.23,.08),leaf,0,true);
            if(orb)m.cone(x+.13*u,y,z+.13*v,.08*s,.018*s,(.3+i*.09)*s,3,warm,a,0,false);
            else m.quad(tip,pt(.085,.61,-.075),pt(.15,.68,0),pt(.085,.61,.075),warm,0,true);
        }
        if(detail&&!orb)m.cone(x,y,z,.025*s,.013*s,.6*s,3,leaf,angle,0,false);
    }
    function root(land,Mesh){
        const m=new Mesh(),cells=[],groups=[];
        let points=0;
        for(let z=0;z<N;z++)for(let x=0;x<N;x++){
            const c={x,z,key:z*N+x,groups:[]};
            cells.push(c);
            for(let q=0;q<4;q++){
                const list=[];
                for(let j=0;j<4;j++){
                    const p=sample(land,4*x+2*(q%2)+j%2,4*z+2*(q>>1)+(j>>1));
                    if(p)list.push(p);
                }
                if(!list.length)continue;
                const start=m.data.length/12;
                const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
                let error=0;
                for(const p of list){
                    plant(m,p,land.orbital,false);
                    const anchor=[p.x,p.y,p.z];
                    for(let k=0;k<3;k++){
                        low[k]=Math.min(low[k],anchor[k]-.4*p.s);
                        high[k]=Math.max(high[k],anchor[k]+(k===1?.75:.4)*p.s);
                    }
                    error=Math.max(error,.36*p.s);
                }
                const center=low.map((v,i)=>(v+high[i])*.5);
                const radius=Math.hypot(...center.map((v,i)=>high[i]-v));
                const g={key:c.key,list,low,high,center,radius,error,start,end:m.data.length/12};
                points+=list.length;c.groups.push(g);groups.push(g);
            }
        }
        const vertices=new Float32Array(m.data);
        // Same triangle accounting as plant(). Size the pool to the densest occupied cell.
        const densest=Math.max(1,...cells.map(c=>c.groups.reduce((sum,g)=>sum+g.list.length,0)));
        const pageBytes=densest*(land.orbital?24:18)*3*STRIDE;
        const plan=solve(vertices.byteLength,undefined,undefined,undefined,pageBytes);
        return {cells,groups,points,vertices,plan};
    }
    function detail(c,orb,Mesh){
        const m=new Mesh(),offsets=[];
        for(const g of c.groups){
            offsets.push(m.data.length/12);
            for(const p of g.list)plant(m,p,orb,true);
        }
        offsets.push(m.data.length/12);
        if(offsets.at(-1)>PAGE)throw Error('geometry page overflow');
        return {offsets,vertices:new Float32Array(m.data)};
    }
    function create(land,Mesh,upload){
        const base=root(land,Mesh),plan=base.plan;
        const resident=new Map(),free=Array.from({length:plan.slots},(_,i)=>i);
        const first=base.vertices.length/12;
        const stats={points:base.points,clusters:base.groups.length,plan,bytes:plan.bytes,loads:0,evictions:0};
        upload(0,base.vertices,stats.bytes);
        function update(eye,jumped=false){
            if(jumped)for(const g of base.groups)g.main=g.mirror=false;
            const x=cell(eye[0]),z=cell(eye[2]),wanted=[];
            for(let j=z-plan.radius;j<=z+plan.radius;j++)for(let i=x-plan.radius;i<=x+plan.radius;i++){
                if(!valid(i)||!valid(j))continue;
                const c=base.cells[j*N+i];
                if(c.groups.length)wanted.push(c);
            }
            const dist=c=>((c.x+.5)*CELL-90-eye[0])**2+((c.z+.5)*CELL-90-eye[2])**2;
            wanted.sort((a,b)=>dist(a)-dist(b)||a.key-b.key);
            const keep=new Set(wanted.map(c=>c.key));
            for(const [key,item] of resident)if(!keep.has(key)){
                free.push(item.slot);resident.delete(key);stats.evictions++;
            }
            let count=0;
            for(const c of wanted){
                if(resident.has(c.key))continue;
                if(count===plan.load)break;
                const slot=free.pop(),start=first+plan.pageBytes/STRIDE*slot;
                const page=detail(c,land.orbital,Mesh);
                if(page.vertices.byteLength>plan.pageBytes)throw Error('page accounting mismatch');
                upload(start*STRIDE,page.vertices);
                const spans=new Map();
                c.groups.forEach((g,i)=>spans.set(g,{start:start+page.offsets[i],end:start+page.offsets[i+1]}));
                resident.set(c.key,{slot,spans});count++;
            }
            stats.loads+=count;
            Object.assign(stats,{cell:[x,z],uploaded:count,resident:resident.size,pending:wanted.length-resident.size});
        }
        function select(eye,clip,pixels,pass){
            const ranges=[];
            let fine=0,coarse=0,waiting=0,vertices=0;
            for(const g of base.groups){
                if(clip&&!RNCSVisibility.intersects(g,clip))continue;
                const distance=Math.hypot(...g.center.map((v,i)=>v-eye[i]));
                // Conservative distance interval, unit transform, leaf error zero.
                const limit=g[pass]?4:4.6;
                const wants=visit(Math.max(.22,distance-g.radius),distance+g.radius,pixels*g.error/limit,0);
                g[pass]=wants;
                const hit=wants&&resident.get(g.key)?.spans.get(g);
                if(hit)fine++;
                else {coarse++;if(wants)waiting++;}
                const {start,end}=hit||g;
                vertices+=end-start;
                if(ranges.at(-1)?.end===start)ranges.at(-1).end=end;
                else ranges.push({start,end});
            }
            stats[pass]={fine,coarse,waiting,triangles:vertices/3,ranges:ranges.length};
            return ranges;
        }
        return {update,select,stats};
    }
    globalThis.RNCSStream={create,sequence,cell,valid,root,detail,PAGE,solve};
})();
