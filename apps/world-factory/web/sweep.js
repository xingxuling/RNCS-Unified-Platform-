// Open Catmull-Rom paths and closed convex cross-sections, in world units.
(()=>{
    'use strict';
    const {wrap,span,delta}=globalThis.CurveGates;
    const diff=(x,y)=>x.map((a,k)=>a-y[k]);
    const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
    const unit=v=>{
        const m=Math.hypot(...v);
        if(!(m>1e-10))throw Error('Degenerate path or sweep frame');
        return v.map(x=>x/m);
    };
    function sample(path,t,tension=.5){
        const n=path.length;
        if(n<3||!(t>=0&&t<=1))throw Error('Expected at least three knots and a normalized parameter');
        const x=t*(n-1),i=span(Math.floor(x),n),s=x-i;
        const a=path[i],b=path[i+1];
        return a.map((y,k)=>{
            const z=b[k],pre=path[i-1]?.[k]??(2*y-z),post=path[i+2]?.[k]??(2*z-y);
            const u=tension*delta(pre,z),v=tension*delta(y,post);
            return y+s*(u+s*(3*(z-y)-2*u-v+s*(2*(y-z)+u+v)));
        });
    }
    function topology(n,p,cap){
        const out=[];
        for(let row=0;row<n-1;row++){
            for(let j=0;j<p;j++){
                const a=row*p+j,b=row*p+wrap(j,p);
                out.push(a,b,b+p,a+p);
            }
        }
        if(cap){
            for(let j=p;j>0;j--)out.push(j-1);
            for(let j=0;j<p;j++)out.push((n-1)*p+j);
        }
        return out;
    }
    function build(mesh,path,radius,color,{sides=6,steps=2,cap=true,mode=0,tension=.5}={}){
        if(!Number.isInteger(sides)||sides<3||sides>32||!Number.isInteger(steps)||steps<1||
            steps>32||!(radius>0)||path.length<3||path.length>512)throw Error('Sweep outside mesh limits');
        const n=(path.length-1)*steps+1,p=sides;
        const centers=Array.from({length:n},(_,i)=>sample(path,i/(n-1),tension));
        const vertices=[],normals=[],axes=[];
        let normal;
        for(let i=0;i<n;i++){
            const incoming=i?unit(diff(centers[i],centers[i-1])):null;
            const outgoing=i<n-1?unit(diff(centers[i+1],centers[i])):null;
            const tangent=incoming&&outgoing?unit(incoming.map((x,k)=>x+outgoing[k])):incoming||outgoing;
            if(i===0)normal=Math.abs(tangent[1])<.95?[0,1,0]:[1,0,0];
            else{
                // Minimal rotation between consecutive tangent bisectors.
                const prev=axes.at(-1),axis=cross(prev,tangent);
                const divisor=1+prev.reduce((s,x,k)=>s+x*tangent[k],0);
                if(divisor<1e-8)throw Error('Reversing tangent');
                const bend=cross(axis,normal),second=cross(axis,bend);
                normal=normal.map((x,k)=>x+bend[k]+second[k]/divisor);
            }
            axes.push(tangent);
            const binormal=unit(cross(tangent,normal));
            normal=unit(cross(binormal,tangent));
            for(let j=0;j<p;j++){
                const angle=j*2*Math.PI/p;
                const radial=normal.map((u,k)=>u*Math.cos(angle)+binormal[k]*Math.sin(angle));
                vertices.push(centers[i].map((x,k)=>x+radius*radial[k]));
                normals.push(radial);
            }
        }
        const corners=topology(n,p,cap);
        const emit=(i,norm=normals[i])=>mesh.data.push(...vertices[i],...norm,...color,mode,0,0);
        const end=4*p*(n-1);
        for(let j=0;j<end;j+=4){
            for(const k of [0,1,2,0,2,3])emit(corners[j+k]);
        }
        if(cap)for(const side of [0,1]){
            const base=end+side*p,axis=side?axes.at(-1):axes[0].map(x=>-x);
            for(let j=1;j<p-1;j++)for(const k of [0,j,j+1])emit(corners[base+k],axis);
        }
    }
    function sweep(mesh,path,radius,color,options={}){
        const start=mesh.data.length/12;
        build(mesh,path,radius,color,options);
        if(!globalThis.RNCSLevels)return;
        const proxy={data:[]};
        build(proxy,path,radius,color,{...options,sides:4,steps:Math.max(1,Math.floor((options.steps??2)/2))});
        RNCSLevels.register(mesh,start,proxy.data,.16);
    }
    globalThis.RNCSCurve={sample,topology,sweep};
})();
