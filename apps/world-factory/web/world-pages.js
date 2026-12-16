// Stream opaque surfaces separately from simulation and interaction geometry.
(()=>{
    'use strict';
    const stride=48,kinds=['terrain','building','road','river'];
    const {fits,visit,tier}=StreamGates;
    function add(mesh,kind,base,detail,error){
        if(!base.length)return;
        const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
        for(const array of [base,detail]){
            if(array.length%36)throw Error('Incomplete surface triangle');
            for(let i=0;i<array.length;i+=12)for(let k=0;k<3;k++){
                low[k]=Math.min(low[k],array[i+k]);high[k]=Math.max(high[k],array[i+k]);
            }
        }
        const center=low.map((v,i)=>(v+high[i])/2),radius=Math.hypot(...high.map((v,i)=>v-center[i]));
        const id=mesh.pages.length;
        mesh.pages.push({kind,id,low,high,center,radius,error,cell:[RNCSStream.cell(center[0]),RNCSStream.cell(center[2])],
            base:new Float32Array(base),detail:new Float32Array(detail)});
    }
    function terrain(mesh,res,seed){
        const tiles=new Map();
        for(let j=0;j<res;j++)for(let i=0;i<res;i++){
            const key=(j>>2)*128+(i>>2);
            if(!tiles.has(key))tiles.set(key,{base:[],fine:[]});
            const {base,fine}=tiles.get(key),rand=RNCSStream.sequence(seed,i,j);
            for(let t=0;t<2;t++){
                const at=((j*res+i)*2+t)*36;
                const v=[0,12,24].map(k=>mesh.data.slice(at+k,at+k+12));
                const center=v[0].map((_,k)=>(v[0][k]+v[1][k]+v[2][k])/3);
                // Interior points stay coplanar with collision triangles. Boundary vertices are immutable.
                const tint=.83+.26*rand();
                center[3]+=(rand()-.5)*.16;center[5]+=(rand()-.5)*.16;
                for(let k=6;k<=8;k++)center[k]*=tint;
                for(let k=0;k<3;k++){base.push(...v[k]);fine.push(...v[k],...v[(k+1)%3],...center);}
            }
        }
        mesh.data.length=0;
        for(const tile of tiles.values())add(mesh,'terrain',tile.base,tile.fine,.24);
    }
    function water(mesh,h,river){
        const color=[.27,.47,.47];
        for(let j=0;j<12;j++)for(let i=0;i<12;i++){
            const x=i*15-90,z=j*15-90;
            const base=new mesh.constructor(),fine=new mesh.constructor();
            const minX=x-(i===0?1:0),maxX=x+15+(i===11?1:0);
            const minZ=z-(j===0?1:0),maxZ=z+15+(j===11?1:0);
            function fill(m,n){
                const p=(u,v)=>[minX+(maxX-minX)*u/n,0,minZ+(maxZ-minZ)*v/n];
                for(let a=0;a<n;a++)for(let b=0;b<n;b++)
                    m.quad(p(a,b),p(a+1,b),p(a+1,b+1),p(a,b+1),color,1,true);
                if(n===1)return;
                for(let k=0;k<m.data.length;k+=12){
                    const u=m.data[k],v=m.data[k+2];
                    const bank=Math.max(0,1-Math.abs(h(u,v))/.9);
                    const flow=(river(v+.5)-river(v-.5));
                    m.data[k+10]=bank;m.data[k+11]=flow;
                }
            }
            fill(base,1);fill(fine,6);
            add(mesh,'river',base.data,fine.data,.34);
        }
    }
    function road(mesh,a,b,c,d,color,mode){
        const base=new mesh.constructor(),fine=new mesh.constructor();
        base.quad(a,b,c,d,color,mode,true);
        fine.data.push(...base.data);
        for(const [p,q,r,s] of [[a,d,b,c],[b,c,a,d]]){
            const edge=(u,v,k)=>u.map((x,i)=>x+(v[i]-x)*k+(i===1?.016:0));
            fine.quad(edge(p,r,.025),edge(q,s,.025),edge(q,s,.082),edge(p,r,.082),[.73,.65,.46],mode,true);
        }
        add(mesh,'road',base.data,fine.data,.15);
    }
    function building(mesh,begin){
        const full=mesh.data.splice(begin),base=[];
        // Retain silhouette, walls and roofs. Drop only sub-scale triangles on the proxy.
        for(let j=0;j<full.length;j+=36){
            let longest=0;
            for(let k=0;k<3;k++){
                const a=j+12*k,b=j+12*((k+1)%3);
                longest=Math.max(longest,Math.hypot(full[a]-full[b],full[a+1]-full[b+1],full[a+2]-full[b+2]));
            }
            if(longest>.66||[7,8,9].includes(full[j+9]))base.push(...full.slice(j,j+36));
        }
        if(mesh.levels)mesh.levels=mesh.levels.filter(l=>l.start*12<begin);
        add(mesh,'building',base.length?base:full,full,.65);
    }
    function plan(pages,budget=8*1024*1024,transfer=768*1024){
        const root=pages.reduce((n,p)=>n+p.base.byteLength,0);
        const pools=kinds.map(kind=>{
            const list=pages.filter(p=>p.kind===kind);
            const size=Math.max(0,...list.map(p=>p.detail.byteLength));
            return {kind,size,count:list.length,slots:0};
        });
        if(root>budget||pools.some(p=>p.size>transfer))throw Error('World page cannot fit root or upload budget');
        let bytes=root;
        // Reserve one slot per represented layer, then distribute the rest in rounds.
        const targets={terrain:36,building:42,road:4,river:18};
        let changed=true;
        while(changed){
            changed=false;
            const candidates=pools.filter(p=>p.slots<p.count&&fits(bytes,p.size,budget));
            candidates.sort((a,b)=>a.slots*a.size/targets[a.kind]-b.slots*b.size/targets[b.kind]);
            for(const pool of candidates){
                if(pool.slots===pool.count||!fits(bytes,pool.size,budget))continue;
                pool.slots++;bytes+=pool.size;changed=true;break;
            }
        }
        if(pools.some(p=>p.count&&!p.slots))throw Error('Missing layer capacity');
        return {root,bytes,budget,transfer,pools};
    }
    function create(pages,write){
        const layout=plan(pages),base=new Float32Array(layout.root/4);
        let cursor=0;
        const nodes=pages.map(p=>{
            base.set(p.base,cursor/4);
            const start=cursor/stride;cursor+=p.base.byteLength;
            return {...p,start,end:cursor/stride,slot:null};
        });
        write(0,base,layout.bytes);
        const pools=layout.pools.map(pool=>{
            const free=Array.from({length:pool.slots},(_,i)=>cursor+i*pool.size);
            cursor+=pool.slots*pool.size;
            return {...pool,free,nodes:nodes.filter(p=>p.kind===pool.kind)};
        });
        const stats={layout,loads:0,evictions:0,rootVertices:base.length/12};
        function update(eye,pixels,jump=false){
            let bytes=0,pending=0,loads=0;
            const queue=[];
            for(const pool of pools){
                const candidates=[];
                for(const p of pool.nodes){
                    const dist=Math.max(.22,Math.hypot(...p.center.map((v,i)=>v-eye[i]))-p.radius);
                    const limit=p.slot!==null&&!jump?3.5:4;
                    p.priority=p.error*pixels/dist;
                    if(Math.abs(p.cell[0]-RNCSStream.cell(eye[0]))<=3&&Math.abs(p.cell[1]-RNCSStream.cell(eye[2]))<=3&&
                        visit(dist,dist+2*p.radius,p.error*pixels/limit,0))candidates.push(p);
                }
                candidates.sort((a,b)=>b.priority-a.priority||a.id-b.id);
                const wanted=new Set(candidates.slice(0,pool.slots));
                for(const p of pool.nodes)if(p.slot!==null&&!wanted.has(p)){
                    pool.free.push(p.slot);p.slot=null;stats.evictions++;
                }
                for(const p of wanted)if(p.slot===null)queue.push({p,pool});
                stats[pool.kind]={wanted:wanted.size,capacity:pool.slots,limited:candidates.length-wanted.size};
            }
            queue.sort((a,b)=>b.p.priority-a.p.priority||a.p.id-b.p.id);
            for(const {p,pool} of queue){
                if(!fits(bytes,p.detail.byteLength,layout.transfer)){pending++;continue;}
                p.slot=pool.free.pop();
                write(p.slot,p.detail);bytes+=p.detail.byteLength;loads++;
            }
            for(const pool of pools)stats[pool.kind].resident=pool.slots-pool.free.length;
            stats.loads+=loads;Object.assign(stats,{pending,uploaded:loads,uploadedBytes:bytes});
        }
        function select(clip,mirror){
            const ranges=[],summary={};
            for(const kind of kinds)summary[kind]={root:0,fine:0};
            for(const p of nodes){
                if((mirror&&p.kind==='river')||(clip&&!RNCSVisibility.intersects(p,clip)))continue;
                const fine=p.slot!==null;
                summary[p.kind][fine?'fine':'root']++;
                const start=fine?p.slot/stride:p.start,end=fine?start+p.detail.length/12:p.end;
                if(ranges.at(-1)?.end===start)ranges.at(-1).end=end;
                else ranges.push({start,end});
            }
            stats[mirror?'mirror':'main']=summary;
            return ranges;
        }
        return {stats,update,select};
    }
    function residentTier(land,id,x,z,eye){
        if(!eye)return 0;
        const d=(x-eye.x)**2+(z-eye.z)**2;
        const history=land.residentHistory??=new Map();
        const level=tier(d,24**2,60**2,history.get(id)??-1,56.4**2);
        history.set(id,level);
        return level;
    }
    globalThis.RNCSWorldPages={terrain,water,road,building,create,plan,residentTier};
})();
