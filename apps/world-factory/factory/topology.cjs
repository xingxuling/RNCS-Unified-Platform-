'use strict';

// The declared goals observe maximum simultaneous width and the longest causal
// chain. A chain of length L uses the least possible L-1 edges. Other nodes
// may be isolated. This solves the given objective; it does not classify DAGs.
const standardCatalogs=new Map();

function compareWidths(a,b) {
    for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];
    return a.length-b.length;
}

function catalog(participants,maxSites,maxGroups) {
    const standard=maxSites===6&&maxGroups===4&&participants>=2&&participants<=4;
    if(standard&&standardCatalogs.has(participants))return standardCatalogs.get(participants);
    const rows=[];
    for(let n=participants;n<=maxSites;n++){
        for(let m=1;m<=Math.min(n,maxGroups);m++){
            for(let w=1;w<=participants;w++){
                if(n<w+m-1||n>m*w)continue;
                const widths=Array(m).fill(1);
                let rest=n-m;
                // The earliest width vector in the reference depth-first search.
                for(let i=m-1;i>=0&&rest>0;i--){
                    const take=Math.min(w-1,rest);widths[i]+=take;rest-=take;
                }
                Object.freeze(widths);
                const concurrency=(w-1)/(participants-1);
                for(let depth=1;depth<=m;depth++){
                    const edges=depth-1,propagation=edges/Math.max(1,n-1);
                    const before=Object.freeze(Array.from({length:m},(_,i)=>
                        Object.freeze(i>0&&i<depth?[i-1]:[])));
                    rows.push(Object.freeze({widths,before,cost:n+edges*.5+m*.125,
                        concurrency,propagation,edges,depth}));
                }
            }
        }
    }
    rows.sort((a,b)=>compareWidths(a.widths,b.widths)||a.depth-b.depth);
    Object.freeze(rows);
    if(standard)standardCatalogs.set(participants,rows);
    return rows;
}

function solve(c,{maxSites=6,maxGroups=4}={}) {
    if(!Number.isInteger(c.participants)||c.participants<2||!Number.isFinite(c.synchrony)||
       !Number.isFinite(c.propagation))throw Error('Invalid cooperative goals');
    const rows=catalog(c.participants,maxSites,maxGroups);
    let best=null,loss=Infinity;
    for(const row of rows) {
        const candidate=(row.concurrency-c.synchrony)**2+(row.propagation-c.propagation)**2;
        if(!best||candidate<loss-1e-12||(Math.abs(candidate-loss)<=1e-12&&row.cost<best.cost)){
            best=row;loss=candidate;
        }
    }
    if(!best)throw Error('No graph satisfies the participants and size bounds');
    // Game and compiler consumers own their mutable arrays.
    return {...best,widths:best.widths.slice(),before:best.before.map(a=>a.slice()),loss,examined:rows.length};
}
module.exports={solve};
