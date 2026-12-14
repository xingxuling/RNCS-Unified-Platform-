/* Compiled pose atlas. Colors are artist-controlled. Original mesh and animations credited in the asset notice. */
(() => {
    "use strict";
    const models = /*__MODELS__*/[];
    const decoded = new Map();
    function bytes(encoded) {
        const value=atob(encoded);
        const array=new Uint8Array(value.length);
        for(let i=0;i<value.length;i++)array[i]=value.charCodeAt(i);
        return array;
    }
    const selectModel=profile=>typeof profile==="string"?models.find(m=>m.name===profile)||models[0]:models[profile?1:0];
    function frameAtIndex(model,motion,i) {
        const frames=model.positions[motion];
        const key=model.name+"/"+motion+"/"+i;
        if(decoded.has(key))return decoded.get(key);
        if(!model.topology) {
            model.topology=new Uint16Array(bytes(model.indices).buffer);
            model.rgb=bytes(model.colors);
        }
        const pos=new Int16Array(bytes(frames[i]).buffer),indices=model.topology;
        const out=new Float32Array(indices.length*12);
        for(let f=0;f<indices.length;f+=3){
            const p=indices[f]*3,q=indices[f+1]*3,r=indices[f+2]*3;
            const ax=pos[q]-pos[p],ay=pos[q+1]-pos[p+1],az=pos[q+2]-pos[p+2];
            const bx=pos[r]-pos[p],by=pos[r+1]-pos[p+1],bz=pos[r+2]-pos[p+2];
            const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
            const inv=1/(Math.hypot(nx,ny,nz)||1);
            for(let j=0;j<3;j++){
                const v=indices[f+j]*3,off=(f+j)*12;
                out[off]=pos[v]/8192;out[off+1]=pos[v+1]/8192;out[off+2]=pos[v+2]/8192;
                out[off+3]=nx*inv;out[off+4]=ny*inv;out[off+5]=nz*inv;
                out[off+6]=model.rgb[f]/255;out[off+7]=model.rgb[f+1]/255;out[off+8]=model.rgb[f+2]/255;
                out[off+9]=10;
            }
        }
        decoded.set(key,out);
        return out;
    }
    const compact = new WeakMap();
    function packedPose(frame) {
        let result=compact.get(frame);
        if(result)return result;
        result=new Float32Array(frame.length/3);
        for(let i=0,j=0;i<frame.length;i+=12,j+=4){
            result[j]=frame[i];result[j+1]=frame[i+1];result[j+2]=frame[i+2];
            const x=frame[i+3],y=frame[i+4],z=frame[i+5],l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;
            let u=x/l,v=y/l;
            if(z<0){const old=u;u=(1-Math.abs(v))*(old<0?-1:1);v=(1-Math.abs(old))*(v<0?-1:1);}
            // Two 12-bit coordinates fit exactly in a highp float.
            result[j+3]=Math.round((u+1)*2047.5)*4096+Math.round((v+1)*2047.5);
        }
        compact.set(frame,result);
        return result;
    }
    function bracket(model,motion,phase){
        const count=model.positions[motion].length,knots=model.knots?.[motion],u=phase-Math.floor(phase);
        if(!knots){const i=Math.floor(u*count);return [i,(i+1)%count,u*count-i];}
        let i=0,limit=knots.length;
        while(i+1<limit){
            const mid=(i+limit)>>>1;
            if(knots[mid]<=u)i=mid;else limit=mid;
        }
        return [i,(i+1)%count,(u-knots[i])/((knots[i+1]??1)-knots[i])];
    }
    function getFrame(profile,moving,phase=0){
        const model=selectModel(profile),motion=moving?'walk':'idle';
        return frameAtIndex(model,motion,bracket(model,motion,phase)[0]);
    }
    function pair(profile,moving,phase){
        const model=selectModel(profile),motion=moving?'walk':'idle';
        const [a,b,weight]=bracket(model,motion,phase);
        return {a:frameAtIndex(model,motion,a),b:frameAtIndex(model,motion,b),weight};
    }
    function sample(profile,idle,walk,weight){
        if(weight<.001||weight>.999){
            const p=weight>.999?pair(profile,true,walk):pair(profile,false,idle),n=packedPose(p.b);
            return {frame:p.a,streams:[n,n,n],weights:[p.weight,0,0]};
        }
        const rest=pair(profile,false,idle),stride=pair(profile,true,walk);
        return {frame:rest.a,streams:[packedPose(rest.b),packedPose(stride.a),packedPose(stride.b)],weights:[rest.weight,stride.weight,weight]};
    }
    function createGait(){
        let last=null,walk=0,weight=0;
        return function track(x,z,seconds,scale){
            if(last){
                const dt=seconds-last.seconds,travel=Math.hypot(x-last.x,z-last.z);
                if(dt>0 && dt<=.55 && travel<6*scale){
                    walk+=travel/(1.42*scale);
                    const target=Math.min(1,travel/(dt*1.2*scale));
                    weight+=(target-weight)*(-Math.expm1(-dt/(target>weight?.085:.17)));
                }else if(dt<0||dt>.55||travel>=6*scale){weight=0;walk=0;}
            }
            last={x,z,seconds};
            return {idle:seconds/4.1666665,walk,weight};
        };
    }
    globalThis.RNCSActorAssets=Object.freeze({getFrame,sample,packedPose,createGait,profiles:models.map(model=>model.name)});
})();
