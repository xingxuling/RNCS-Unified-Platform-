'use strict';
// Min-cost connected valley across the RNCS height field, one row per 4 m.
function trace({height,size}){
    const sample=(x,z)=>height[Math.round((z/180+.5)*(size-1))*size+Math.round((x/180+.5)*(size-1))];
    let row=[];
    for(let z=-88;z<=88;z+=4){
        row=Array.from({length:15},(_,i)=>{
            const x=6+i, ground=sample(x,z), cost=ground+.001*(x-13)**2;
            if(!row.length)return {cost,path:[x]};
            const parents=row.slice(Math.max(0,i-1),i+2).map(p=>({
                cost:p.cost+cost+.035*Math.abs(x-p.path.at(-1)),path:p.path.concat(x)
            }));
            return parents.sort((a,b)=>a.cost-b.cost)[0];
        });
    }
    return row.sort((a,b)=>a.cost-b.cost)[0].path;
}
function plan(h,field,closure=-1){
    if(h.places.length!==4||!Number.isInteger(closure)||closure< -1||closure>2)throw Error('Expected four river sites and a valid closure');
    const channel=trace(field);
    const places=h.places.map((p,i)=>{
        const z=42-i*8, j=(z+86)/4;
        return {...p,z,x:22+(channel[j]+channel[j+1])/2};
    });
    const gates=places.map(p=>({x:p.x-4,z:p.z}));
    const roads=gates.slice(1).map((g,i)=>{
        const length=Math.hypot(g.x-gates[i].x,g.z-gates[i].z);
        return {a:i,b:i+1,length,closed:i===closure,forward:1,reverse:1};
    });
    const routes=places.map((_,i)=>places.map((_,j)=>{
        const points=[gates[i]];
        for(let k=i;k!==j;k+=Math.sign(j-i)){
            const dir=Math.sign(j-i),edge=roads[Math.min(k,k+dir)];
            if(edge.closed)return null;
            const a=gates[k],b=gates[k+dir],n=Math.ceil(edge.length/2);
            for(let t=1;t<=n;t++)points.push({x:a.x+(b.x-a.x)*t/n,z:a.z+(b.z-a.z)*t/n});
        }
        return points;
    }));
    return {schema:'rncs.bank/1',channel,places,gates,roads,routes,interactionRadius:4.8,source:h.source};
}
module.exports={plan,trace};
