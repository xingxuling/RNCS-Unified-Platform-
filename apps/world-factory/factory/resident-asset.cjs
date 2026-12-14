'use strict';
// Export the same vertex fields and displacement used by the browser as a standard animated GLB.
const geometry=require('../web/morphology.js');
function encode(seed,agent,home){
    const {frame,goal}=geometry.specimen(seed,agent,home);
    const chunks=[],views=[],accessors=[];let length=0;
    function array(values,type,components,bounds=false){
        const bytes=Buffer.from(new Float32Array(values).buffer),view=views.length;
        views.push({buffer:0,byteOffset:length,byteLength:bytes.length});chunks.push(bytes);length+=bytes.length;
        const accessor={bufferView:view,componentType:5126,count:values.length/components,type};
        if(bounds){
            accessor.min=Array(components).fill(Infinity);accessor.max=Array(components).fill(-Infinity);
            for(let i=0;i<values.length;i++){const c=i%components;
                accessor.min[c]=Math.min(accessor.min[c],values[i]);accessor.max[c]=Math.max(accessor.max[c],values[i]);}
        }
        accessors.push(accessor);return accessors.length-1;
    }
    const positions=[],normals=[],colors=[],sin=[],cos=[];
    for(let i=0;i<frame.length;i+=12){
        positions.push(...frame.subarray(i,i+3));normals.push(...frame.subarray(i+3,i+6));colors.push(...frame.subarray(i+6,i+9));
        const amplitude=frame[i+9]===-3?.45*frame[i+10]:0,phase=frame[i+11];
        sin.push(0,Math.fround(amplitude*Math.cos(phase)),0);cos.push(0,Math.fround(amplitude*Math.sin(phase)),0);
    }
    const primitive={attributes:{POSITION:array(positions,'VEC3',3,true),NORMAL:array(normals,'VEC3',3),COLOR_0:array(colors,'VEC3',3)},material:0,
        targets:[{POSITION:array(sin,'VEC3',3,true)},{POSITION:array(cos,'VEC3',3,true)}]};
    const times=[],weights=[];
    for(let i=0;i<=24;i++){const ph=2*Math.PI*i/24;times.push(i/12);weights.push(Math.sin(ph),Math.cos(ph));}
    const animation={name:'Resting cycle',samplers:[{input:array(times,'SCALAR',1,true),output:array(weights,'SCALAR',1),interpolation:'LINEAR'}],
        channels:[{sampler:0,target:{node:0,path:'weights'}}]};
    const doc={asset:{version:'2.0',generator:'RNCS resident surface inverse'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:agent.id,mesh:0}],
        meshes:[{primitives:[primitive],weights:[0,1],extras:{target:goal}}],animations:[animation],
        materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:.22,roughnessFactor:.48}}],
        buffers:[{byteLength:length}],bufferViews:views,accessors};
    const json=Buffer.from(JSON.stringify(doc)),pad=(4-json.length%4)%4;
    const jsonSize=json.length+pad,head=Buffer.alloc(20),binHeader=Buffer.alloc(8);
    head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+jsonSize+length,8);head.writeUInt32LE(jsonSize,12);head.write('JSON',16);
    binHeader.writeUInt32LE(length);binHeader.write('BIN\0',4);
    return Buffer.concat([head,json,Buffer.alloc(pad,32),binHeader,...chunks]);
}
module.exports={encode};
