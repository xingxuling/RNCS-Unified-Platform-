'use strict';
const {trace}=require('./watershed.cjs');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function at(a,b,t){return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};}
function clearance(a,b,p){
    const t=((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/dist(a,b)**2;
    return dist(p,at(a,b,Math.max(0,Math.min(1,t))));
}
function paths(n,roads){
    const cost=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));
    const next=cost.map(row=>row.map(()=>-1));
    for(const {a,b,weight} of roads){
        cost[a][b]=cost[b][a]=weight;next[a][b]=b;next[b][a]=a;
    }
    for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        if(cost[i][k]+cost[k][j]<cost[i][j]){
            cost[i][j]=cost[i][k]+cost[k][j];next[i][j]=next[i][k];
        }
    }
    return {cost,next};
}
function crosses(a,b,c,d){
    const turn=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
    return turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0;
}
function network(sites,height,river,budget){
    const n=sites.length,edges=[],roads=[];
    for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
        const u=sites[a].gate,v=sites[b].gate,length=dist(u,v);
        if(sites.some((s,i)=>clearance(u,v,s)<3.5||
            (i!==a&&i!==b&&clearance(u,v,s.gate)<1.8)))continue;
        let variation=0,prev=height(u),dry=true;
        for(let i=1;i<=Math.ceil(length);i++){
            const q=at(u,v,i/Math.ceil(length)),y=height(q);
            if(q.x-river(q.z)<18)dry=false;
            variation+=Math.abs(y-prev);prev=y;
        }
        if(dry)edges.push({a,b,length,weight:length+8*variation,forward:1,reverse:1});
    }
    edges.sort((a,b)=>a.weight-b.weight||a.a-b.a||a.b-b.b);
    const blocked=e=>roads.some(r=>crosses(sites[e.a].gate,sites[e.b].gate,sites[r.a].gate,sites[r.b].gate));
    for(const edge of edges){
        if(!blocked(edge)&&!Number.isFinite(paths(n,roads).cost[edge.a][edge.b]))roads.push(edge);
    }
    if(roads.length!==n-1)return null;
    // Buy shortcuts only if they remove a substantial detour.
    for(const edge of edges){
        if(!blocked(edge)&&edge.weight<=budget && paths(n,roads).cost[edge.a][edge.b]>1.45*edge.weight){
            roads.push(edge);budget-=edge.weight;
        }
    }
    const {next}=paths(n,roads);
    const routes=sites.map((s,start)=>sites.map((_,j)=>{
        let i=start;
        const line=[s.gate];
        while(i!==j){
            const k=next[i][j],u=sites[i].gate,v=sites[k].gate,steps=Math.ceil(dist(u,v)/2);
            for(let t=1;t<=steps;t++)line.push(at(u,v,t/steps));
            i=k;
        }
        return line;
    }));
    return {roads,routes};
}
function solve(field,resources){
    if(!Number.isInteger(resources)||resources<8||resources>48)throw Error('资源须为 8–48 的整数');
    const channel=trace(field);
    const river=z=>{const u=(z+88)/4,i=Math.floor(u);return channel[i]+(channel[i+1]-channel[i])*(u-i);};
    const index=x=>Math.round((x/180+.5)*(field.size-1));
    const height=p=>field.height[index(p.z)*field.size+index(p.x)];
    const candidates=[];
    for(let z=18;z<=60;z+=2)for(const offset of [23,35]){
        const gate={x:river(z)+offset,z},x=gate.x+(offset===23?-4.4:4.4);
        const samples=[height({x,z}),height(gate),height({x,z:z-4}),height({x,z:z+4})];
        const slope=Math.max(...samples)-Math.min(...samples);
        const quality=1/(1+2.4*slope+.35*Math.abs(samples[0]-.5)+(offset-23)*.009);
        candidates.push({x,z,gate,quality,cost:Math.ceil(3+3*(1-quality))});
    }
    const sites=[];
    let remaining=resources;
    while(sites.length<8){
        const ranked=candidates.map(s=>{
            const gap=sites.length?Math.min(...sites.map(p=>dist(s.gate,p.gate))):12;
            return {s,gap,value:s.quality+.012*Math.min(19,gap)-.005*gap};
        }).filter(q=>q.gap>=9).sort((a,b)=>b.value-a.value);
        const pick=ranked.find(({s})=>(sites.length<2||s.cost<=remaining)&&network([...sites,s],height,river,0));
        if(!pick)break;
        sites.push(pick.s);remaining-=pick.s.cost;
    }
    if(sites.length<2)throw Error('无法形成可达聚落');
    sites.sort((a,b)=>b.z-a.z||a.x-b.x);
    const {roads,routes}=network(sites,height,river,resources*1.5);
    const gates=sites.map(s=>s.gate);
    const places=sites.map(({gate,...s},i)=>{
        const degree=roads.filter(e=>e.a===i||e.b===i).length;
        return {...s,stock:'岸站'+(i+1),degree,capacity:Math.ceil(4+5*s.quality+degree+resources/sites.length)};
    });
    const rank=places.map((p,i)=>({i,score:p.quality+.14*p.degree})).sort((a,b)=>b.score-a.score);
    const stocks=places.map(p=>({id:p.stock,capacity:p.capacity,initial:0}));
    let units=resources;
    for(const {i} of rank){stocks[i].initial=Math.min(units,stocks[i].capacity);units-=stocks[i].initial;}
    if(units)throw Error('库存溢出');
    const population=Math.min(6,sites.length,Math.max(2,Math.floor(resources/6)));
    const agents=rank.slice(0,population).map(({i},j)=>({
        id:'行者'+(j+1),home:i,need:Math.ceil(resources/sites.length),every:2+j%3,
        sense:stocks.map((_,k)=>k).filter(k=>k!==i)
    }));
    const source=rank[0].i;
    const habitat={schema:'rncs.settlement/1',places,gates,channel,roads,routes,interactionRadius:4.8,source};
    const program={stocks,focus:source,total:resources,rules:[],schedules:[],agents,actions:{maxUnits:2,maxRules:8}};
    return {habitat,program};
}
module.exports={solve,clearance,crosses};
