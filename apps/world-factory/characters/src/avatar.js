import {secondary} from './inertia'
import {attachCoupling,armProfile,legProfile} from './coupling'
import {features,neutral,styles} from './physiognomy'
// Dreamsea | A parametric, millimetre-scale character atelier.
// The same sculpt, colours and rig are used in the mirror, the city and photo mode.
import * as T from 'three';
import {generateBeast} from './beast'
import {families,cultures,jobs,scaleOf,widthOf} from './algebra'
const τ=Math.PI*2, {sin,cos,exp,sqrt,pow,abs}=Math;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,v){const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const ink='#152340', pearl='#ecf7ff', gold='#f4c784', light='#95f6ff', warm='#c99165';
const anatomyDefaults={shoulder:50,waist:50,hip:50,thorax:50,arms:50,femur:50,muscle:50,tissue:50,cranium:50,bearing:50,warmth:50,vitality:50,demeanor:0}
export const defaultLook={...anatomyDefaults,...neutral,
 frameType:0,frameMix:88,form:0,lineage:0,culture:0,vocation:0,stature:50,breadth:50,crest:50,stride:50,
 body:0,face:45,chin:49,jaw:46,cheek:46,skin:'#ffdec9',
 eyes:55,tilt:53,gap:51,brow:49,nose:48,smile:62,lips:58,
 iris:'#157fba',iris2:'#157fba',mark:1,
 eyeLevel:50,eyeOpen:43,irisSize:50,browShape:0,noseWidth:50,lipTint:'#c84758',
 cut:0,hair:'#c3dbee',fringe:48,accent:'#2978b4',style:0,jewel:6,
 point:52,chinZ:51,cheekbone:50,temple:50,bridge:49,noseY:49,lipY:46,lipHeight:46,
 irisGem:1,pupil:49,browWeight:48,lash:68,canthus:44,socket:52,
 shadow:'#bd6569',shadowAmt:51,blush:'#e96669',blushAmt:42,
 streak:'#87b6bf',ombre:42,curl:47,trim:'#ffcd78'
};
const hs=['#172943','#393654','#70494c','#a36755','#f4cf93','#c3dbee','#f7f5fc','#8a78b3','#87b6bf','#eaafbc','#466196','#b04d62','#171424','#393137','#726579','#ed8d6f','#9054a7','#47616b'];
const es=['#157fba','#4488c2','#39baa4','#607947','#a471ce','#523555','#da8d34','#7d4733','#af4166','#7798ae','#5d51bd','#29667c','#d3973b','#2b7fe8','#efcf83'];
const cs=['#2978b4','#1d385e','#118e90','#7551a0','#dd7781','#a64654','#d9893a','#496d60','#374764','#83bfdb','#3b2843','#595262'];
const trims=['#ffcd78','#ffefcd','#99eee6','#86bcf7','#f9aaca','#afefff','#e2d5fb','#fff5ef','#c3966c','#ef8b8e','#aad8bd','#de9c64'];
const ss=['#ffeadc','#ffdec9','#f5c9af','#eaae87','#d58f69','#b97555','#945639','#673e32'];
const lipColors=['#c84758','#ed766f','#c27259','#d15379','#962854','#a83035','#a75341','#804468','#62384d','#ee9c84'];
const pigment=['#e96669','#bd6569','#c84f6b','#b8808b','#cd563e','#b84b5e','#92547e','#743f50','#955764','#b47e57','#6e688e','#7d4a3b'];
const pick=(group,key,label,options)=>({group,key,label,options,type:options[0].startsWith('#')?'color':'choice'});
const slider=(group,key,label)=>({group,key,label,type:'range',min:0,max:100,step:1});
const face='脸型',eyes='五官',hair='发型',dress='服饰',mouth='唇鼻',paint='妆容',irisGroup='眼妆';
export const controls=[
 pick('根系','lineage','族群',families),pick('根系','culture','地域风格',cultures),pick('根系','vocation','职业',jobs),
 slider('根系','stature','纵向比例'),slider('根系','breadth','横向比例'),slider('根系','crest','附肢伸展'),slider('根系','stride','步幅'),
 pick('形态','form','身体结构',['人形','四足灵兽','六足灵兽']),
 pick(face,'body','体型',['纤秀','挺拔']),pick(face,'skin','肤色',ss),
 slider(face,'face','脸部宽度'),slider(face,'jaw','下颌宽度'),slider(face,'chin','下巴长度'),slider(face,'cheek','面颊饱满度'),
 slider(face,'cheekbone','颧骨高度'),slider(face,'temple','太阳穴宽度'),slider(face,'point','下巴圆润度'),slider(face,'chinZ','下巴前后'),
 slider(eyes,'eyes','眼睛大小'),slider(eyes,'gap','双眼间距'),slider(eyes,'tilt','眼尾倾角'),slider(eyes,'brow','眉峰高度'),
 slider(eyes,'eyeLevel','双眼高度'),slider(eyes,'eyeOpen','眼型圆润度'),slider(eyes,'canthus','眼型修长感'),slider(eyes,'socket','眼窝深度'),
 pick(irisGroup,'iris','右眼',es),pick(irisGroup,'iris2','左眼',es),
 pick(irisGroup,'irisGem','虹膜纹样',['澄光','四芒','星环','花瓣','竖瞳']),
 slider(irisGroup,'irisSize','虹膜大小'),slider(irisGroup,'pupil','瞳孔大小'),
 pick(irisGroup,'browShape','眉形',['自然','平眉','上扬','新月眉','剑眉','柳叶眉','八字眉']),
 slider(irisGroup,'browWeight','眉毛粗细'),slider(irisGroup,'lash','睫毛浓度'),
 slider(mouth,'nose','鼻尖高度'),slider(mouth,'noseWidth','鼻翼宽度'),slider(mouth,'noseY','鼻尖位置'),slider(mouth,'bridge','鼻梁高度'),
 slider(mouth,'lips','唇部宽度'),slider(mouth,'lipY','双唇位置'),slider(mouth,'lipHeight','丰唇程度'),slider(mouth,'smile','嘴角弧度'),
 pick(paint,'lipTint','唇色',lipColors),pick(paint,'blush','腮红',pigment),slider(paint,'blushAmt','腮红浓度'),
 pick(paint,'shadow','眼影',pigment),slider(paint,'shadowAmt','眼影浓度'),
 pick(paint,'mark','妆饰',['素颜','泪痣','雀斑','星砂','月牙','露珠','花钿']),
 pick(hair,'cut','发型',['海月长发','潮汐短发','星瀑高马尾','银杏短发','双星束发','海风碎发','珊瑚卷发','双月盘髻','逆风背梳','夜樱姬切']),
 pick(hair,'hair','发色',hs),slider(hair,'fringe','刘海长度'),slider(hair,'curl','发丝弯度'),
 pick(hair,'streak','发梢颜色',hs),slider(hair,'ombre','渐染浓度'),
 pick(dress,'style','套装',['白昼领航','午夜航线','海岸便装','潮汐礼裙','星弧风衣','逐浪运动']),
 pick(dress,'accent','配色',cs),pick(dress,'trim','镶边',trims),pick(dress,'jewel','配饰',['无','星坠耳饰','星轨发夹','圆框眼镜','光翼耳机','樱花簪','银羽星冠','日落镜框']),
 pick(face,'frameType','基础轮廓',['原版','清秀','方正','圆润','长脸','菱形','短方']),slider(face,'frameMix','骨相强度'),
 pick(face,'eyeKind','眼型',['原版','丹凤眼','桃花眼','杏眼','瑞凤眼','柳叶眼','细长眼','圆眼','下垂眼','猫眼']),
 pick(face,'noseKind','鼻型',['原版','直鼻','翘鼻','圆鼻','弧鼻']),
 pick(face,'lipKind','唇型',['原版','薄唇','弓唇','丰唇','微笑唇']),
 slider(face,'featureMix','形态融合'),slider(face,'upperThird','上庭'),slider(face,'midThird','中庭'),slider(face,'lowerThird','下庭'),
 slider(face,'fiveEyes','五眼间距'),slider(face,'foreheadZ','额部起伏'),slider(face,'peakZ','双颧起伏'),
 ...Object.entries({shoulder:'肩宽',thorax:'胸廓',waist:'腰围',hip:'骨盆宽度',arms:'臂长',femur:'大腿占比',muscle:'肌量',tissue:'软组织厚度',cranium:'头身比例',bearing:'躯干前倾',warmth:'冷暖',vitality:'血色'}).map(([key,label])=>slider('形态',key,label)),
 pick('形态','demeanor','神态',['自然','沉静','凌厉','温和','慵懒','灵动'])
];
export const presets=[
 ['澄澜',{}],
 ['星遥',{body:1,cut:5,hair:hs[0],iris:es[12],iris2:es[13],skin:ss[2],style:1,jewel:1,face:53,jaw:38,eyes:54,gap:48,eyeOpen:52,canthus:62,tilt:62,brow:49,mark:0,browShape:4,browWeight:27,irisSize:56,lipTint:lipColors[2],streak:hs[10],irisGem:2,lash:23,blushAmt:19}],
 ['藤音',{cut:2,hair:hs[2],iris:es[2],iris2:es[2],skin:ss[3],style:2,jewel:2,accent:cs[2],mark:2,gap:58,cheek:71,chin:39,smile:78,browShape:1,eyeOpen:63,lipTint:lipColors[1],streak:hs[15],irisGem:3}],
 ['临深',{body:1,cut:1,hair:hs[5],iris:es[4],iris2:es[4],style:0,jewel:4,accent:cs[3],mark:0,jaw:64,eyes:34,gap:45,brow:65,eyeLevel:44,noseWidth:61,lipTint:lipColors[6],lash:27,point:75,blushAmt:12,streak:hs[7]}],
 ['微曦',{cut:3,hair:hs[9],iris:es[4],iris2:es[4],skin:ss[0],style:1,jewel:3,accent:cs[4],mark:4,face:41,cheek:56,chin:65,tilt:41,irisSize:62,browShape:3,lipTint:lipColors[3],streak:hs[16],blushAmt:33}],
 ['星葵',{cut:4,hair:hs[7],iris:es[6],iris2:es[6],style:2,jewel:2,accent:cs[3],mark:3,eyes:65,tilt:64,brow:38,smile:80,browShape:2,eyeLevel:58,streak:hs[9],irisGem:2}],
 ['珑月',{cut:6,hair:hs[12],iris:es[8],iris2:es[8],style:3,accent:cs[5],skin:ss[1],jewel:5,mark:6,chin:62,jaw:44,eyes:56,eyeOpen:35,canthus:72,tilt:68,lipTint:lipColors[4],irisGem:3,streak:hs[11],ombre:76,curl:73,shadow: pigment[2],shadowAmt:84}],
 ['沧阳',{body:1,cut:8,hair:hs[4],iris:es[11],iris2:es[11],style:4,jewel:7,accent:cs[10],skin:ss[4],jaw:69,chin:63,point:74,eyes:49,eyeOpen:35,browWeight:85,canthus:70,irisGem:0,lash:24,streak:hs[3],bridge:70,lipTint:lipColors[7],blushAmt:10,shadowAmt:20}],
 ['绫汐',{cut:7,hair:hs[13],streak:hs[9],ombre:68,iris:es[7],iris2:es[7],jewel:5,accent:cs[4],style:3,trim:trims[1],irisGem:3,mark:2,chin:43,smile:69,eyeOpen:53,browWeight:27,skin:ss[2]}],
 ['逐青',{body:1,cut:5,hair:hs[17],iris:es[2],iris2:es[2],style:5,accent:cs[7],trim:trims[2],face:66,jewel:0,skin:ss[5],eyes:47,browShape:1,browWeight:73,bridge:57,lash:12,blushAmt:18,streak:hs[8],irisGem:2,lipTint:lipColors[7]}],
 ['冬鹭',{cut:9,hair:hs[0],iris:es[9],iris2:es[9],style:4,accent:cs[1],trim:trims[2],jewel:6,streak:hs[5],ombre:74,tilt:62,eyeOpen:32,mark:5,chin:53,canthus:75,shadow:pigment[10],irisGem:4,lipTint:lipColors[5]}],
 ['绯晖',{body:1,cut:2,hair:hs[11],iris:es[6],iris2:es[8],style:4,accent:cs[5],trim:trims[3],skin:ss[3],jewel:1,face:56,jaw:53,eyes:49,chin:61,lipTint:lipColors[7],irisGem:4,streak:hs[0],blushAmt:14,lash:26,browShape:4}]
,['杜衡界',{body:1,cut:1,hair:hs[12],streak:hs[8],ombre:37,fringe:34,curl:33,skin:ss[2],iris:es[14],iris2:es[13],irisGem:1,style:4,accent:cs[8],trim:trims[10],jewel:0,mark:0,face:52,jaw:54,chin:54,point:61,cheek:43,eyes:46,eyeOpen:43,canthus:68,tilt:60,irisSize:51,browShape:0,browWeight:47,brow:54,lash:18,lipTint:lipColors[6],smile:58,bridge:60,blushAmt:9,shadowAmt:14}]
].map(([name,patch],i)=>({name,look:{...defaultLook,...patch,eyeKind:styles[i][0],noseKind:styles[i][1],lipKind:styles[i][2],frameType:[3,1,6,4,5,1,4,6,3,2,5,3,2][i]}}));
const legacyOrder='body skin face jaw chin cheek eyes gap tilt brow nose lips smile iris iris2 mark cut hair fringe style accent jewel'.split(' ').map(k=>controls.find(c=>c.key===k));
export function randomLook(random=Math.random){
 const choose=a=>a[Math.floor(random()*a.length)],look={...defaultLook};
 // Legacy entropy budget includes a conditional skin roll. New choices use local entropy.
 for(const c of legacyOrder)look[c.key]=c.type==='range'?Math.round(13+74*random()):c.type==='color'?choose(c.options):Math.floor(random()*c.options.length);
 if(random()<.8)look.iris2=look.iris;
 look.cut=choose(look.body?[1,5,8,5,1,2,8,1]:[0,1,2,3,4,0,2,6,6,7,9]);
 if(random()<.6)look.skin=choose(ss.slice(0,5));
 if(random()<.4)look.mark=0;
 look.smile=Math.round(40+46*random());
 let state=(look.face<<24)+(look.eyes<<16)+(look.chin<<8)+look.jaw;
 const roll=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const one=a=>a[Math.floor(roll()*a.length)];
 for(const c of controls)if(!legacyOrder.includes(c)&&!(c.key in anatomyDefaults)&&!(c.key in neutral)&&c.key!=='form'&&!c.key.startsWith('frame'))
    look[c.key]=c.type==='range'?Math.round(19+62*roll()):c.type==='color'?one(c.options):Math.floor(roll()*c.options.length);
 if(look.body){
   look.eyes=32+Math.floor(roll()*27);look.blushAmt=Math.floor(31*roll());look.lash=Math.floor(43*roll());
   look.style=one([0,1,2,4,5,5,4]);look.browWeight=46+Math.floor(46*roll());
 }
 look.lipTint=one(look.body?[lipColors[2],lipColors[6],lipColors[7]]:lipColors);
 if(roll()<.4)look.ombre=0;
 if(roll()<.66)look.blush=one(pigment.slice(0,5));
 look.frameType=1+Math.floor(6*roll());look.frameMix=55+Math.floor(46*roll());for(const k of Object.keys(anatomyDefaults))look[k]=k==='demeanor'?Math.floor(6*roll()):Math.round(24+52*roll())
 look.eyeKind=1+Math.floor(roll()*9);look.noseKind=1+Math.floor(roll()*4);look.lipKind=1+Math.floor(roll()*4);return look
}
const portraitLight={value:0};
export function setPortraitLight(i=0){portraitLight.value=clamp(i|0,0,2)}
export function setExpression(avatar,id=0){
 const u=avatar?.root?.userData?.expression;
 if(u)u.value=clamp(id|0,0,4)
}
const rgb=c=>typeof c==='string'?new T.Color(c):c;
const tint=(a,b,k)=>rgb(a).clone().lerp(rgb(b),k), shade=(c,k)=>rgb(c).clone().multiplyScalar(k);
const css=c=>typeof c==='string'?c:'#'+c.getHexString();
const unit=a=>(a-50)/50;
const v=(x,y,z)=>new T.Vector3(x,y,z);
function joint(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
// One indexed buffer per articulated part. All decorative seams share its draw call.
class Part{
 constructor(n){this.n=n;this.p=[];this.c=[];this.f=[]}
 grid(w,h,fn,loop=false){
   const cnt=loop?w:w+1, a=this.p.length/3;
   for(let j=0;j<=h;j++)for(let i=0;i<cnt;i++){
     const [x,y,z,color]=fn(i/w,j/h,i,j),c=rgb(color);
     this.p.push(x,y,z);this.c.push(c.r,c.g,c.b);
     if(j&&i<w){const b=a+(j-1)*cnt+i,r=a+(j-1)*cnt+(i+1)%cnt;this.f.push(b,r,b+cnt,b+cnt,r,r+cnt)}
   }
 }
 rings(rows,color,segments=this.n,warp){
   this.grid(segments,rows.length-1,(x,t,i,j)=>{
     const [y,w,d,m=0,z=0,col]=rows[j], a=τ*x;
     const p=[m+w*sin(a),y,z+d*cos(a),col||color];
     return warp?warp(p,a,t,i,j):p;
   },true)
 }
 ball(x,y,z,w,h,d,col,seg=this.n,ht=Math.max(4,seg>>1)){
   this.grid(seg,ht,(u,t)=>[x+w*sin(t*Math.PI)*sin(u*τ),y-h*cos(t*Math.PI),z+d*sin(t*Math.PI)*cos(u*τ),col],true)
 }
 cable(points,radius,col,segments=6){
   let b1=v(1,0,0);
   const frames=points.map((p,i)=>{
     const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dir=v(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
     if(abs(dir.dot(b1))>.999)b1=v(0,0,1);
     const b2=new T.Vector3().crossVectors(dir,b1).normalize();
     b1=new T.Vector3().crossVectors(b2,dir).normalize();
     return [b1,b2]
   });
   this.grid(segments,points.length-1,(u,t,i,j)=>{
     const [x,y,z,r=radius,c=col]=points[j], [a,b]=frames[j],l=r*cos(u*τ),m=r*sin(u*τ);
     return [x+a.x*l+b.x*m,y+a.y*l+b.y*m,z+a.z*l+b.z*m,c]
   },true)
 }
 patch(ps,col){
   const base=this.p.length/3;
   ps.forEach(([x,y,z,c=col],i)=>{
     this.p.push(x,y,z);const a=rgb(c);this.c.push(a.r,a.g,a.b);
     if(i>=2)this.f.push(base,base+i-1,base+i);
   })
 }
 toGeometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
   if(this.uv)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
   g.setIndex(this.f);g.computeVertexNormals();return g
 }
 install(parent,mat){
   if(!this.f.length)return;
   const m=new T.Mesh(this.toGeometry(),mat);parent.add(m);return m
 }
}
function painter(map,blink,hair=false,cloth=null){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false, ...(map?{map}:{})});
 m.customProgramCacheKey=()=>map?'ds_porcelain_2':hair?'ds_silk_2':'ds_enamel_2';
 const expression={value:0};
 if(map)m.userData.expression=expression;
 m.onBeforeCompile=s=>{
   s.uniforms.lightRig=portraitLight;
   s.uniforms.expression=expression;
   s.uniforms.mouthBase={value:map?.userData.mouthBase??.50};
   s.vertexShader='varying vec3 viewN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nviewN=normalMatrix*normal;\n#ifdef USE_SKINNING\nviewN=normalMatrix*mat3(bindMatrixInverse*boneMatX*bindMatrix)*normal;\n#endif\n');
   s.fragmentShader='varying vec3 viewN; uniform float blink,lightRig,expression,mouthBase;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=viewN*inversesqrt(max(dot(viewN,viewN),1.e-10));
    n*=gl_FrontFacing?1.:-1.;
    bool sunset=lightRig>.5&&lightRig<1.5;
    bool moon=lightRig>1.5;
    vec3 sunDir=moon?vec3(.74,.42,.48):sunset?vec3(-.86,.25,.39):vec3(-.52,.54,.66);
    float key=dot(n,sunDir);
    float soft=.46*smoothstep(-.38,.63,key)+.54*smoothstep(-.07,.05,key);
    float fres=pow(1.-abs(n.z),3.);
    vec3 sunCol=moon?vec3(.73,.86,1.18):sunset?vec3(1.28,.89,.64):vec3(1.06,1.04,1.02);
    vec3 shadeCol=moon?vec3(.27,.27,.64):sunset?vec3(.60,.44,.63):vec3(.55,.6,.82);
    vec3 edgeCol=moon?vec3(.49,.83,1.):sunset?vec3(1.,.57,.27):vec3(.68,.78,1.);
    float edge=pow(max(0.,dot(n,normalize(vec3(-sunDir.x,.39,-.2)))),4.);
    #ifdef USE_MAP
    vec3 low=shadeCol*vec3(1.02,.63,.66);
    outgoingLight*=mix(low,sunCol,.38*soft+.42*smoothstep(-.44,.7,n.z)+.20*smoothstep(-.3,.1,key));
    float cheekShade=smoothstep(.09,.20,abs(vMapUv.x-.5))*(1.-smoothstep(-.22,.04,key));
    outgoingLight*=mix(vec3(1.),vec3(.96,.86,.90),cheekShade);
    outgoingLight+=fres*edgeCol*.045+edge*edgeCol*.10;
    #else
    outgoingLight*=mix(shadeCol*vec3(.65,.64,.62),sunCol,soft);
    outgoingLight+=edgeCol*(.079*fres*(.4+.6*soft)+edge*.15);
    #endif
    #include <opaque_fragment>
   `);
   if(cloth){
     s.vertexShader='varying vec3 loom;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloom=position;')
     s.fragmentShader='varying vec3 loom;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float thread=.045*sin((loom.x+loom.y)*2.3)*sin((loom.y-loom.x)*1.7);
      outgoingLight*=.94+thread+.03*sin(loom.x*.21+loom.y*.08);
      outgoingLight+=vec3(.036,.057,.092)*pow(max(0.,dot(n,normalize(vec3(-.64,.63,.43)))),7.);
      #include <opaque_fragment>`)

     s.uniforms.flare=cloth;
     s.vertexShader='uniform vec2 flare;\n'+s.vertexShader.replace('#include <skinning_vertex>',`
        #ifdef USE_SKINNING
        if(skinIndex.x<.5&&position.y<990.){
           float amount=mix(flare.x,flare.y,smoothstep(-34.,34.,position.x));
           float side=sign(position.z);
           float hem=(1.-smoothstep(741.,990.,position.y))*smoothstep(.0,123.,abs(position.z));
           transformed.z+=side*hem*max(0.,side*amount-.13)*178.;
        }
        #endif
        #include <skinning_vertex>
     `)
   }
   if(hair){
     s.uniforms.breeze=blink;
     s.vertexShader='varying vec2 strand; uniform float breeze;\n'+s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nstrand=uv;').replace('#include <project_vertex>',`
       float sweep=step(.85,uv.x)*smoothstep(1.14,2.,uv.x)*(.32+.68*smoothstep(12.,360.,-position.y));
       transformed.x+=sweep*breeze;
       transformed.z+=sweep*breeze*.34;
       #include <project_vertex>
     `);
     s.fragmentShader='varying vec2 strand;\n'+s.fragmentShader.replace('#include <opaque_fragment>',` 
       if(strand.x>.85){
          float u=strand.y,t=strand.x-1.;
          float lightness=clamp(dot(diffuseColor.rgb,vec3(.22,.67,.11)),0.,1.);
          float luster=t+.031*u*u+.017*sin(2.*u)+.008*sin(7.*u)-.006*sin(4.*u)+.045*n.x;
          float tip=smoothstep(.53,.98,t);
          float glint=(1.-smoothstep(.007,.024,abs(luster-.43)))*(.52+.32*sin(4.1*u)+.11*sin(12.*u));
          float secondary=.09*(1.-smoothstep(.001,.006,abs(luster-.462)));
          float streak=pow(max(0.,1.-abs(u+.46)),14.);
          float darkline=.55*smoothstep(.67,.995,abs(u));
          float fibers=.98+ .025*sin(27.*u+1.7*t)+.044*sin(17.*u+1.7*t)+.026*sin(33.*u+1.8*t)+.014*sin(50.*u+t*.7);
          outgoingLight*=vec3(.54,.73,1.21)*fibers*(1.-darkline)*(.74+.24*smoothstep(.04,.3,t));
          vec2 fiberDir=vec2(-dFdy(u),dFdx(u));
          fiberDir*=inversesqrt(max(1.e-8,dot(fiberDir,fiberDir)));
          vec3 axis=vec3(fiberDir,-dot(fiberDir,n.xy)/max(.16,abs(n.z)));
          axis*=inversesqrt(max(1.e-8,dot(axis,axis)));
          vec3 halfV=normalize(sunDir+vec3(0.,0.,1.));
          float longitudinal=dot(axis,halfV)+.09*sin(t*7.+u*.75);
          float silk=exp(-19.*longitudinal*longitudinal)*smoothstep(.04,.83,key);
          outgoingLight*=.83+.17*smoothstep(-.27,.19,key);
          float thin=pow(.5+.5*sin(19.*u+t*1.3),10.);
          outgoingLight+=edgeCol*(.26+.74*lightness)*(.39*glint+secondary*.35+.085*streak+.31*silk+thin*.045)*(.23+.77*soft);
          outgoingLight+=edgeCol*(.19+.135*tip)*(smoothstep(.46,.99,-n.x)*soft);
       }
       #include <opaque_fragment>
     `)
   }
   if(map){
     s.uniforms.blink=blink;
     s.uniforms.eyeBase={value:2/3+(blink.eyeBase-.6)*375/450};
     s.fragmentShader='uniform float eyeBase;\n'+s.fragmentShader;
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
     vec2 uv=vMapUv;
     vec2 mm=(uv-vec2(.5,eyeBase))*vec2(300.,450.);
     float eye=mm.y;
     float animate=(1.-smoothstep(18.,27.,abs(eye)))*smoothstep(0.,15.,abs(mm.x));
     float b=expression>3.5?(mm.x>0.?1.:0.):blink;
     bool joyful=expression>.5&&expression<1.5;
     bool focus=expression>1.5&&expression<2.5;
     bool wonder=expression>2.5&&expression<3.5;
     float brows=smoothstep(13.,25.,eye)*(1.-smoothstep(39.,57.,eye));
     float lift=joyful?2.5:focus?(abs(mm.x)-45.)*.21:wonder?6.:0.;
     uv.y-=brows*lift/450.;
     if(b>.56){
       vec4 lid=texture2D(map,uv-vec2(0.,182./450.));
       diffuseColor*=mix(texture2D(map,uv),lid,animate);
     }else{
       float eyelid=joyful?.21:focus?.27:wonder?-.17:0.;
       uv.y+=animate*(b*.87+eyelid)*sin(eye*.093)*12./450.;
       diffuseColor*=texture2D(map,uv);
     }
     if(expression>.5){
       vec2 mu=(vMapUv-vec2(.5,mouthBase))*vec2(300.,450.);
       float f=(1.-smoothstep(24.,33.,abs(mu.x)))*(1.-smoothstep(13.,22.,abs(mu.y)));
       vec4 mouth=texture2D(map,vec2(.5+((expression-2.5)*70.+mu.x)/300.,(38.+mu.y)/450.));
       diffuseColor=mix(diffuseColor,vec4(vColor.rgb,1.)*mouth,f);
     }
     `);
   }
 };
 return m
}
// Registration is in millimetres in the same frontal projection as the sculpt.
// Local shape offsets, evaluated once on a derived copy so edits never accumulate.
const frames=[
 [[],[]],
 [[0,-1,-3,-3,-1,1,0,-1,-1,-1,0,0,0,0,0,0],[-6,-1,1,0,-2,1,0],{eyes:12,eyeOpen:21,gap:11,canthus:-10,eyeLevel:-19,brow:17,browWeight:-8,tilt:-16,lips:-15,lipY:21,noseY:19,bridge:-14,smile:19}],
 [[0,4,7,12,10,2,1,2,2,1,0,0,0,0,0,0],[5,4,3,4,4,-1,2],{eyes:-6,eyeOpen:-17,gap:-16,canthus:17,eyeLevel:24,brow:-10,browWeight:25,tilt:11,lips:18,lipY:-30,noseY:-30,bridge:20,noseWidth:16,socket:24,smile:-8}],
 [[0,5,10,12,11,6,3,1,0,0,0,0,0,0,0,0],[-12,-3,4,0,-2,0,0],{eyes:15,eyeOpen:22,gap:14,eyeLevel:-22,brow:12,noseY:22,lipY:28,lips:-11,canthus:-22,smile:16}],
 [[0,2,3,1,-4,-6,-5,-3,-2,0,0,0,0,0,0,0],[12,2,-1,3,5,-1,0],{eyes:-10,gap:-12,brow:16,eyeLevel:16,noseY:-30,lipY:-38,lips:7,bridge:18,eyeOpen:-14}],
 [[0,-1,-2,-5,-3,5,6,-1,-3,-2,0,0,0,0,0,0],[4,2,4,1,2,-2,1],{eyes:-3,gap:16,eyeLevel:9,canthus:20,tilt:24,noseY:-7,lipY:-13,lips:12,eyeOpen:-12,browWeight:15}],
 [[0,8,15,16,9,1,0,2,2,1,0,0,0,0,0,0],[-8,4,0,2,1,0,4],{eyes:-6,eyeLevel:-4,canthus:14,gap:-9,lips:19,lipY:16,noseY:19,noseWidth:20,browWeight:21,brow:-14}]
]
function resolveFace(input){
 if(input._faceResolved)return input; if(!input.frameType||!input.frameMix)return features(input)
 const out={...input,_faceResolved:true},weight=input.frameMix*.01
 for(const [key,value] of Object.entries(frames[input.frameType][2])){
   const v=input[key],d=value*weight
   out[key]=v+d*Math.min(1,(d>0?100-v:v)/32)
 }
 return features(out)
}
export function paintFace(o,lod,separate=false){
 o=resolveFace(o)
 const cv=document.createElement('canvas'),s=lod===0?1280:lod===1?384:128;
 cv.width=s;cv.height=s*1.5;
 const layer=separate?document.createElement('canvas'):null;
 if(layer){layer.width=768;layer.height=288}
 let ctx=cv.getContext('2d');
 ctx.setTransform(s/300,0,0,s/300,s*.5,s*.5);
 const blend=(c,d,t)=>css(tint(c,d,t));
 function ellipse(x,y,w,h,c,angle=0){
   ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,τ);ctx.fillStyle=c;ctx.fill()
 }
 function draw(p,c,width=0){
   const path=typeof p==='string'?new Path2D(p):p;
   if(width>0){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke(path)}
   else{ctx.fillStyle=c;ctx.fill(path)}
 }
 const glow=(x,y,w,h,c)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(w,h);const g=ctx.createRadialGradient(0,0,.03,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');ellipse(0,0,1,1,g);ctx.restore()
 };
 const grad=(y,y1,...colors)=>{
   const g=ctx.createLinearGradient(0,y,0,y1);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
 };
 ctx.lineJoin=ctx.lineCap='round';ctx.fillStyle=o.skin;ctx.fillRect(-150,-150,300,450);
 const dark=o.body?'#201a2b':'#311d32',lash='#291a2c',soft='#ad4c50',hair=blend(o.hair,'#382236',.70);
 const xc=40.5+unit(o.gap)*5+unit(o.face)*2.6,size=1+.18*unit(o.eyes),
  yh=(o.body?.71:.955)*(1+.22*unit(o.eyeOpen)),xstretch=Math.min(1+.11*unit(o.canthus),(89+9*unit(o.face)-xc)/(28*size));
 const noseAt=49-unit(o.noseY)*8,lipAt=77-unit(o.lipY)*8;
 const pigment=(color,opacity)=>color+Math.round(clamp(opacity)*255).toString(16).padStart(2,'0');
 const eye=17-6*unit(o.eyeLevel);
 const aperture=unit(o.tilt)*.17+(o.body?-.047:0);
 function faceLayer(closed){
   for(const side of [-1,1]){
     ctx.save();ctx.scale(side,1);
     glow(xc+12,41,41,25,pigment(o.blush,o.blushAmt*.0063));
     glow(xc+3,39,30,11,pigment(o.blush,o.blushAmt*.0028));
     glow(xc+4,eye-13,37,20,pigment(o.shadow,o.shadowAmt*.0058));
     glow(xc+14,eye-7,23,12,pigment(o.shadow,o.shadowAmt*.0052));
     if(!o.body)for(let i=0;i<4;i++)draw('M'+(xc+3+i*3.55)+' '+(39-i*.7)+' l-2.9 4.6',pigment(o.blush,o.blushAmt*.009),.57);
     if(o.mark===5)for(let j=0;j<3;j++){
       const y=38+1.62*j,x=xc+11+j*4;
       ellipse(x,y,2.04-j*.32,2.21-j*.4,'#69a9d5');ellipse(x-.44,y-.44,1.3-j*.26,1.23-j*.28,'#e7ffff')
     }
     if(o.mark===6&&side===1){
       ctx.save();ctx.translate(xc+12,43);
       for(let i=0;i<5;i++){ctx.rotate(τ/5);draw('M0 0 Q-4 -5 -1 -6 L0 -5 L1 -6 Q4 -5 0 0','#c43562')}
       ellipse(0,0,1.3,1.3,'#ffdfb2');ctx.restore()
     }
     if(o.mark===2)for(const [x,y] of [[-9,36],[-14,41],[10,36],[15,41],[5,42],[17,35],[11,46],[-22,41],[-25,35]])ellipse(xc+x,y,1,.84,'#a34d3a81');
     if(o.mark===1&&side>0)ellipse(xc+19,35,1.55,1.43,'#4a2637');
     if(o.mark===3&&side<0){
       ctx.save();ctx.translate(xc+12,42);draw('M0 -6 Q0 0 5 0 Q0 0 0 6 Q0 0 -5 0 Q0 0 0 -6','#fff6db');
       ellipse(7,-3,1.7,1.7,'#e49344');ellipse(-6,3,1,1,'#fffdf7');ctx.restore();
     }
     if(o.mark===4&&side>0){
       ctx.save();ctx.translate(xc+13,42);draw('M 1 -6 C -9 -6 -7 9 4 5 C -1 5 -5 -2 1 -6','#bf5665');ctx.restore()
     }
     ctx.translate(xc,eye);ctx.rotate(-aperture);
     ctx.scale(size*.998*xstretch,size*yh*(o.body?.87:1));
     // Tailored brows and a soft crease above the lash.
     ctx.save();ctx.scale(1,1/yh);ctx.translate(0,-27-unit(o.brow)*6+(o.body?3:0)-Math.max(0,yh-.96)*8);
     ctx.scale(.975,1+unit(o.browWeight)*.52);
     const natural=o.body?'M-22 4 Q-13 5 8 -3 Q17 -4 25 0 Q17 -1 10 1 Q-22 11 -22 4':'M-19 2 Q6 -8 23 2 Q7 -4 -17 5 Q-20 5 -19 2';
     draw([natural,
       'M -19 0 Q -3 -3 17 -1 L 23 2 Q 10 1 -18 4 Q -21 3 -19 0',
       'M -19 5 Q 3 1 10 -5 Q 17 -7 23 -3 Q 13 -6 7 0 Q -9 8 -19 8 Z',
       'M -20 6 Q 4 -12 23 2 Q 5 -7 -18 8 Q -21 9 -20 6',
       'M -21 4 Q -14 6 10 -2 Q 18 -4 25 -2 Q 18 -3 10 1 Q -17 10 -21 7 Z'
       ,'M-22 6 Q-2 -8 10 -5 Q18 -4 25 1 Q14 -4 8 -2 Q-7 1 -22 8 Z'
       ,'M-22 -4 Q-6 -6 23 7 Q10 6 -4 2 Q-20 -1 -22 0 Z'
     ][o.browShape],hair);
     if(lod===0&&o.browShape===0&&!o.body)for(let j=0;j<11;j++){
       const x=-18+j*3.2;
       draw('M'+x+' '+(1+x*x*.007)+' l3 -2.5','#301c3824',.43);
     }
     ctx.restore();
     if(closed){
       draw('M-22 0 Q-4 17 27 1 L19 2 Q-5 12 -22 0',lash);
       draw('M18 5 Q25 4 29 -1 Q26 6 18 7',lash);
       ctx.restore();continue
     }
     const sclera=new Path2D(o.lid?o.lid.top+o.lid.base+' Z':'M-23 3 C-18 -15 8 -20 21 -8 Q25 1 17 8 Q-1 21 -20 7 Z');
     draw(sclera,grad(-14,9,'#99849d','#d5ccd8','#fffafa','#fffdf6'));
     const faceCtx=ctx;
     if(layer){
       ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(sclera);ctx.restore()
       const tr=ctx.getTransform(),r=3/s*300
       ctx=layer.getContext('2d');ctx.setTransform(tr.a*r,tr.b*r,tr.c*r,tr.d*r,384+(tr.e-s*.5)*r,144+(tr.f-s*.5)*r)
     }
     ctx.save();if(!layer)ctx.clip(sclera);
     const iris=side===1?o.iris2:o.iris, hi=blend(iris,'#d3fdff',.50),sh=blend(iris,'#13102a',.885),mid=blend(iris,'#301d40',.45);
     const diameter=1+.235*unit(o.irisSize);
     ctx.translate(-1.14,-1.67);ctx.scale(diameter,(o.body?1.15:1)*diameter);
     ellipse(0,0,13.8,16.1,sh);
     ellipse(0,.35,12.7,14.7,grad(-11,15,sh,mid,iris,hi));
     if(lod<2){
       for(let k=0;k<26;k++){
         const a=k*τ/26,r=6+(k%4)*.65,X=cos(a),Y=sin(a);
         draw('M'+r*X+' '+r*Y+' L'+11.7*X+' '+13.6*Y,k%3===0?'#270d3229':'#dbffff39',k%2?.43:.72);
       }
     }
     const pupilW=(1+unit(o.pupil)*.38)*(o.irisGem===4?.47:1),pupilH=1+unit(o.pupil)*.29;
     if(o.irisGem===3)for(let i=0;i<8;i++){
       ctx.save();ctx.rotate(τ*i/8);ellipse(0,7.2,2.4,5.8,hi+'77');ctx.restore()
     }
     ellipse(0,-1,6.9*pupilW,9.4*pupilH,mid);ellipse(0,-1.3,5.8*pupilW,8.3*pupilH,sh);
     ellipse(0,-1.82,4.4*pupilW,6.52*pupilH,'#130e24');
     if(o.irisGem===2){
       ctx.save();ctx.scale(1,1.16);draw('M-9 0 a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0',hi+'bd',.48);
       for(let i=0;i<8;i++){ctx.rotate(τ/8);ellipse(0,9,.67,.67,hi)}ctx.restore()
     }
     glow(0,12,11,4,hi+'9a');
     draw('M-10 7 C-6 13 4 13 9 8 Q1 15 -10 7',hi);
     draw('M-14 0 Q-3 -8 14 -2 L15 -17 L-15 -17 Z','#1c122e55');
     ctx.save();ctx.scale(side,1);
     glow(-6,-6,7,7,'#c2ffffad');ellipse(-6,-6,3.9,3.25,'#fff',-.49);
     ellipse(5,-9,1.62,1.84,'#e0f9ff');ellipse(7.1,6.25,2.09,1.46,'#fbfdff',-.8);
     if(o.irisGem===1)draw('M-1 6 Q-.5 9 2 9 Q-.5 9 -1 12 Q-1.5 9 -4 9 Q-1.5 9 -1 6','#fffed9');
     ctx.restore();ctx.restore();
     ctx=faceCtx;
     if(o.lid){
       const {top,base,x,y}=o.lid
       ctx.save();ctx.translate(0,-4);draw(top,'#9d525984',.9);ctx.restore()
       draw(top,lash,2.2+o.lash*.038)
       draw('M'+(x-7)+' '+(y-1)+' Q'+(x+1)+' '+y+' '+(x+6)+' '+(y-5)+' Q'+(x+3)+' '+(y+2)+' '+x+' '+(y+2)+' Z',lash)
       draw('M'+x+' '+y+base,'#71383dbe',.95)
     }else{
     draw('M-18 -9 Q-4 -22 16 -15','#904755a2',.96);
     draw('M-16 -10 Q-5 -18 12 -14','#fff8eb88',.76);
     if(o.lash>25)draw('M-22 -1 C-10 -20 6 -16 19 -12 Q26 -11 29 -13 Q22 -7 19 -9 Q4 -16 -22 -1',pigment(lash,o.lash*.011));
     draw('M-23 3 C-20 -15 5 -21 19 -12 Q23 -9 28 -13 Q26 -9 23 -8 Q26 -6 27 -8 Q26 -4 23 -4 L21 3 C20 -17 -14 -17 -23 3',lash);
     draw('M-23 3 C-20 -12 -6 -16 7 -15 Q-15 -13 -23 3',dark);
     if(o.lash>31){
       ctx.save();ctx.translate(17,-10);ctx.scale(.8+o.lash*.004,.6+o.lash*.007);ctx.translate(-17,10);
       draw('M9 -14 Q17 -15 20 -19 Q20 -15 17 -12 M15 -12 Q21 -12 25 -17 Q24 -12 20 -9',lash);
       draw('M16 9 Q21 6 24 7 M14 11 Q18 10 20 11',lash,.98);
       ctx.restore()
     }
     if(lod===0&&o.lash>8){
       const L=.28+o.lash*.011;
       for(let j=0;j<8;j++){
         const t=j/7,x=3+19*t,y=-14.6+5.7*t*t;
         draw('M'+x+' '+y+' q'+(2*t+2*L)+' '+(-1.45*L)+' '+(1+4*t*L)+' '+(-L*(3+2*sin(j*2))),pigment(lash,.74*L),.29+L*.24);
       }
       for(let j=0;j<6;j++){
          const x=7+j*2.67,y=13.1-(x-7)*(x-7)*.042;
          draw('M'+x+' '+y+' l'+(1.4*L)+' '+(1.9*L),pigment(lash,.57*L),.47)
       }
     }
     draw('M-20 7 Q-15 12 -10 12 M11 12 Q19 10 21 4',soft,1.04);
     draw('M-13 12 Q-3 17 8 13','#fff9eeaf',.87);
     }
     ctx.restore()
   }
 }
 faceLayer(false);
 ctx.save();ctx.translate(0,noseAt);ctx.scale(1+unit(o.noseWidth)*.28,1);ctx.globalAlpha=o.body?.61:.89;
 glow(0,0,14,16,'#ec816b54');
 glow(2,-9,8,18,'#ab61431d');
 draw('M 1 -3 L 2 0 L -.5 2','#9139499b',.76);
 ellipse(-.9,-5,1.68,.88,'#fffff3bb');
 ellipse(-5,2.3,1.17,.44,'#9c4c4939',.25);ellipse(5,2.3,1.17,.44,'#9c4c4939',-.25);
 ctx.restore();
 function lips(x,y,mood){
   ctx.save();ctx.translate(x,y);ctx.scale(1+.29*unit(o.lips)+(o.body?.09:0),1+.34*unit(o.lipHeight));
   const lip=o.lipTint,s=unit(o.smile)*5.9;
   const a=[s,6.8,-1,0,5][mood],open=[0,5.2,0,8,1.2][mood];
   const width=mood===3?.5:mood===1?1.21:1;
   ctx.scale(width,mood===3?1.09:1);
   const begin='M -15 '+(-a),centre=' Q -7 -1 0 -2 Q7 -1 15 '+(-a);
   glow(0,1,21,8,lip+(o.body?'40':'68'));
   draw(begin+centre+' Q0 '+(open*1.7+10+a)+' -15 '+(-a),lip+(o.body?'45':'6b'));
   draw(begin+' Q -7 -4 0 -2.7 Q7 -4 15 '+(-a)+' Q7 0 0 .3 Q -9 0 -15 '+(-a),lip+'6f');
   const line=o.cupid?' C-10 1 -5 '+(-o.cupid)+' 0 .3 C5 '+(-o.cupid)+' 10 1 15 '+(-a):' Q -9 1 0 -.3 Q 9 1 15 '+(-a);
   if(open){
     draw(begin+' Q0 '+(a-2-open*.62)+' 15 '+(-a)+' Q0 '+(open*1.65+a)+' -15 '+(-a),blend(lip,'#3f192c',.63));
     if(mood!==3)draw(begin+' Q0 '+(a-2-open*.62)+' 15 '+(-a)+' Q0 '+(a+open*.39)+' -15 '+(-a),'#fff5ec')
   }else draw(begin+line,blend(lip,'#3f192c',.66),o.body?.95:1.04);
   glow(0,open*.72+4,9,2,'#ffdacda6');ellipse(-1,open*.72+3.83,3.11,.74,'#ffefe6cf');
   ctx.restore()
 }
 lips(0,lipAt,0);
 ctx.save();ctx.translate(0,182);faceLayer(true);ctx.restore();
 for(let k=1;k<=4;k++)lips((k-2.5)*70,262,k);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;t.needsUpdate=true;
 if(layer){
   const irisMap=new T.CanvasTexture(layer);irisMap.colorSpace=T.SRGBColorSpace
   t.userData.irisMap=irisMap
 }
 t.userData.mouthBase=2/3-lipAt/450;
 return t
}
function sculpt(parent,o,lod,m,ornaments){
 const n=[168,48,16][lod],h=[118,36,11][lod], b=new Part(n),wide=unit(o.face),jaw=unit(o.jaw),chin=unit(o.chin),cheek=unit(o.cheek),male=o.body;
 const profiles=[
   [-124,0,0,67],[-121,13,15,59],[-112,28,36,43],[-95,50,61,20],[-72,70,83,3],
   [-49,87,103,-12],[-28,94,111,-16],[-8,96,115,-18],[12,100,117,-19],[35,100,116,-20],
   [60,94,109,-20],[84,83,94,-23],[104,66,76,-24],[120,44,53,-24],[131,23,28,-26],[135,0,0,-27]
 ];
 const [widths,depths]=frames[o.frameType||0],strength=(o.frameMix||0)*.01
 const shift=i=>(depths[i]||0)*strength
 profiles.forEach((row,i)=>{
   const delta=(widths[i]||0)*strength
   row[1]+=delta
   if(i<5)row[3]+=shift(1)*(1-i/5)
 })
 function sample(y,k){
   let j=0;while(j<profiles.length-2&&profiles[j+1][0]<y)j++;
   const p=profiles[j],q=profiles[j+1],a=profiles[Math.max(0,j-1)],d=profiles[Math.min(profiles.length-1,j+2)];
   const t=clamp((y-p[0])/(q[0]-p[0])),u=1-t;
   return mix(p[k],q[k],t*t*(3-2*t))+(q[0]-p[0])*(u*u*t*(q[k]-a[k])/(q[0]-a[0])-u*t*t*(d[k]-p[k])/(d[0]-p[0]))
 }
 const gauss=(x,y,w,d)=>exp(-(x*x/(w*w)+y*y/(d*d)));
 const noseWidth=unit(o.noseWidth),lipY=77-unit(o.lipY)*8, noseY=49-unit(o.noseY)*8,
  bone=unit(o.cheekbone)*11;
 let ancestor=parent;while(ancestor.parent)ancestor=ancestor.parent;
 ancestor.userData.expression=m.userData.expression;
 b.uv=[];
 b.grid(n,h,(u,t)=>{
   const y0=mix(-124,135,t),a=u*τ,c=cos(a), front=clamp(c),
     y=y0-(13*chin+2*male+shift(0))*smooth(-62,-121,y0),
     w=sample(y0,1)*(1+.105*wide*smooth(100,0,y0)+.183*jaw*gauss(0,y0+90,1,32)+.05*cheek*gauss(0,y0+44,1,20)+.044*male*smooth(-26,-91,y0)+.22*unit(o.point)*gauss(0,y0+116,1,16)+.06*unit(o.temple)*gauss(0,y0-7,1,25)),
     x=w*sin(a), xp=abs(x);
   let z=sample(y0,3)+sample(y0,2)*(c+front*(1-c)*(.68*smooth(-125,-35,y0)*smooth(90,42,y0)));
   if(c>0){
     const na=noseY+y,ly=lipY+y,dy=y+17-6*unit(o.eyeLevel),dx=xp-40.5-unit(o.gap)*5;
     z+=o.crestOffset*gauss(x,y-42,69,29)+o.zygoma*gauss(xp-57,y+44,20,17)
       +o.nasalCurve*gauss(x,na-13,9,10)+o.cupid*(gauss(xp-5,ly-3,4,3)-.6*gauss(x,ly-2,3,3))
     z+=shift(2)*gauss(xp-54,y+42,22,18)+shift(3)*gauss(xp-34,y-3,28,11)
       +shift(4)*gauss(x,na,12,14)+shift(5)*gauss(dx,dy,24,16)+shift(6)*gauss(x,ly,24,12)
     z+= (7.4+unit(o.nose)*5)*gauss(x,na,9+noseWidth*3,8)
       +(5+unit(o.bridge)*4)*gauss(x,y+32,10+noseWidth*2,24)
       +(2.6+noseWidth*1.1)*gauss(x,na+1,18+noseWidth*5,7)
       -(3.5+unit(o.socket)*4)*gauss(dx,dy,28,18)+3.15*gauss(dx,dy,18,11)
       +(4+cheek*3.8)*gauss(xp-47,y+42-bone,27,21)
       +3.3*gauss(xp-34,y-8,30,11)+unit(o.chinZ)*7*gauss(x,y+109,25,16)
       +(3.2+unit(o.lipHeight)*1.6)*gauss(x,ly,21,10)
       +1.1*gauss(x,ly-2.1,16,3.1)+1.35*gauss(x,ly+3.6,13,3.6)-1.1*gauss(x,ly,18,1.4);
   }
   b.uv.push(c>0?.5+x/300:x<0?.002:.998,c>0?2/3+y/450:.91);
   const tone=1-.12*smooth(58,95,xp)-.32*smooth(-13,50,y)-.18*smooth(-96,-124,y)-.072*gauss(xp-24,y-4,34,9);
   return [x,y,z,shade('#ffffff',tone)]
 },true);
 if(lod===0){
   // Partition the sculpt along existing triangles. Surface borders and normals stay coincident.
   const g=b.toGeometry(),p=g.attributes.position,ids=[[],[],[]],idx=g.index.array
   const cx=40.5+unit(o.gap)*5+unit(o.face)*2.6,cy=17-6*unit(o.eyeLevel)
   const scale=1+.18*unit(o.eyes),width=scale*(1+.11*unit(o.canthus)),height=(o.lid?.depth??1)*scale*(o.body?.71*.87:.955)*(1+.22*unit(o.eyeOpen))
   const dome=new Float32Array(p.count)
   for(let i=0;i<p.count;i++){
     const x=abs(p.getX(i))-cx,y=p.getY(i)+cy-x*(unit(o.tilt)*.17+(o.body?-.047:0))
     const r=(x/(22*width))**2+(y/(15*height))**2
     if(p.getZ(i)>45&&r<1)dome[i]=3.65*(1-r)**2
   }
   g.setAttribute('vault',new T.BufferAttribute(dome,1))
   for(let i=0;i<idx.length;i+=3){
     const j=idx[i],k=idx[i+1],l=idx[i+2],x=p.getX(j)
     const zone=(dome[j]+dome[k]+dome[l]>0)?(x<0?1:2):0
     ids[zone].push(j,k,l)
   }
   const gaze=ancestor.userData.gaze=new T.Vector2()
   const compile=m.onBeforeCompile
   m.customProgramCacheKey=()=>'rncs_portrait_cornea3'
   m.onBeforeCompile=s=>{
     compile(s)
     s.uniforms.gaze={value:gaze};s.uniforms.irisMap={value:m.map.userData.irisMap}
     s.fragmentShader='uniform sampler2D irisMap;uniform vec2 gaze;\n'+s.fragmentShader.replace('diffuseColor*=texture2D(map,uv);',`
        vec4 base=texture2D(map,uv);
        vec2 pos=(uv-vec2(.5,2./3.))*vec2(300.,450.);
        vec4 iris=texture2D(irisMap,vec2(.5)+(pos-gaze)/vec2(256.,96.));
        vec3 white=mix(vec3(1.,.975,.95),vec3(.44,.38,.49),smoothstep(-4.,10.,eye));
        diffuseColor.rgb*=mix(mix(white,iris.rgb,iris.a),base.rgb,base.a);
     `)
     s.vertexShader='attribute float vault;uniform float blink,expression;varying float convexity;\n'+s.vertexShader.replace('#include <project_vertex>',`
       float shut=expression>3.5?step(0.,position.x):blink;
       convexity=vault*(1.-smoothstep(.05,.56,shut));
       transformed.z+=convexity;
       #include <project_vertex>`)
     s.fragmentShader='varying float convexity;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float glass=smoothstep(.0,2.9,convexity);
       vec2 irisCoord=vec2((abs(mm.x)-${cx.toFixed(4)})/18.,mm.y/10.);
       vec2 offset=irisCoord-vec2(.31*sign(mm.x)+.22*n.x,-.42);
       outgoingLight+=glass*(diffuseColor.rgb*.19+edgeCol*.115*exp(-dot(offset,offset)*20.));
       #include <opaque_fragment>`)
   }
   for(let k=0;k<3;k++){
     const part=new T.BufferGeometry()
     for(const [name,attr] of Object.entries(g.attributes))part.setAttribute(name,attr)
     part.setIndex(ids[k])
     const piece=new T.Mesh(part,m)
     piece.name=['Face','Eye.R','Eye.L'][k];parent.add(piece)
   }
   const ink=new T.MeshBasicMaterial({color:0x512638,side:T.BackSide,toneMapped:false})
   ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normal*.74;')}
   const rim=new T.Mesh(g,ink);rim.name='Contour';parent.add(rim);m.addEventListener('dispose',()=>ink.dispose())
 }else b.install(parent,m);
 if(lod<2)for(const k of [-1,1]){
   const x=k*(95+9*wide);
   ornaments.ball(x,-31,-5,17,27,15,o.skin,10,6);
   ornaments.ball(x+k*5,-30,3,10,19,8,tint(o.skin,'#bd5b50',.53),10,6);
   ornaments.ball(x+k*4,-42,4,9,11,8,o.skin,8,4)
 }
}
function coiffure(b,o,lod){
 const c=rgb(o.hair), streak=rgb(o.streak), n=lod===0?24:9, m=lod===0?13:6,cut=o.cut;
 const curve=unit(o.curl)*.6+1;
 const wide=unit(o.face)*9, bang=unit(o.fringe)*18;
 const short=cut===1||cut===5||cut===8, long=cut===0||cut===6||cut===9, bob=cut===3,tied=cut===2||cut===4||cut===7;
 const under=tint(shade(c,.43),'#231732',.18),rim=tint(c,'#e1f8ff',.18);
 b.uv=new Array(b.p.length/3*2).fill(0);
 const wave=cut===5?-1:1;
 function glint(u,t,h){
   const f=.66+.27*cos(u*τ)+.184*sin(t*5.7);
   const strip=exp(-pow((t-.43-.018*sin(u*τ*2.4)-.02*h)*19,2));
   const gradient=(.9+.1*h)*smooth(.36,.93,t)*o.ombre*.0103;
   return tint(shade(tint(c,streak,gradient),f),rim,strip*.29)
 }
 b.grid(lod===0?64:38,n,(a,t)=>{
   const x=τ*a,front=cos(x), phi=(1-t)*(1.025+(.071*cos(9*x)+.022*sin(21*x))*smooth(.75,.98,front)+(cut===5||cut===1?1.22:1.59)*smooth(.93,-.70,front));
   b.uv.push(0,0);
   const taper=(short||tied)?smooth(1.72,2.58,phi):0;
   return [(1-.29*taper)*(109+wide)*sin(phi)*sin(x),6+140*cos(phi),-21+(1-.23*taper)*130*sin(phi)*front,tint(under,c,.25+t*.36)]
 },true);
 // Oval hair locks swept down a cubic centre line, with an edge, glints and a fine core.
 function lock(points,angle=0,hue=0,fine=false){
   const segments=fine?4:m,steps=lod===0?Math.max(n-4*fine,(points.length-1)*(fine?3:4)):n;
   function coord(t,k){
     const j=Math.min(points.length-2,Math.floor(t*(points.length-1))),f=t*(points.length-1)-j,g=1-f;
     const a=points[Math.max(0,j-1)][k],d=points[Math.min(points.length-1,j+2)][k],q=points[j][k],r=points[j+1][k];
     return mix(q,r,f*f*(3-2*f))+.5*(f*g*g*(r-a)-f*f*g*(d-q))
   }
   const frames=[];
   // Carry a frame along each curve. Rebuilding it from a fixed X axis
   // twists the ribbon when a curl goes through a horizontal tangent.
   for(let j=0;j<=steps;j++){
     const t=j/steps,pos=v(coord(t,0),coord(t,1),coord(t,2)),w=coord(t,3),d=Math.max(.7,Math.min(9,w*.36)),dt=.001;
     const tangent=v(...[0,1,2].map(k=>coord(Math.min(1,t+dt),k)-coord(Math.max(0,t-dt),k))).normalize();
     const target=v(cos(angle),0,-sin(angle));
     const bin=j?frames[j-1][3].clone():target.clone();
     if(j)bin.applyQuaternion(new T.Quaternion().setFromUnitVectors(frames[j-1][5],tangent));
     bin.lerp(target,(j?.13:0)*(1-abs(target.dot(tangent))));
     bin.addScaledVector(tangent,-tangent.dot(bin)).normalize();
     const normal=new T.Vector3().crossVectors(tangent,bin).normalize();
     frames.push([pos,w,d,bin,normal,tangent])
   }
   b.grid(segments,steps,(u,t,i,j)=>{
     const [p,w,d,bin,normal]=frames[j],x=sin(u*τ),z=cos(u*τ);
     const scale=t>.999?0.02:1;
     const a=w*x*scale,r=z*d*scale;
     let color=glint(u,t,hue);
     b.uv.push(fine?.75:1+t-.036*hue,x);
     if(fine)color=tint(tint(c,streak,smooth(.4,.97,t)*o.ombre*.01),rim,.16);
     else {
       color.lerp(under,clamp((1-z)*.69+.18*(1-smooth(0,.3,t))));
       if(i===1)color.lerp(rim,.037);
       color.multiplyScalar(1+hue*.23);
     }
     return [p.x+a*bin.x+r*normal.x+sin(6*t+hue)*curve*3.5*smooth(.33,.98,t),p.y+a*bin.y+r*normal.y,p.z+a*bin.z+r*normal.z+cos(4.5*t+hue)*curve*3.3*smooth(0.,1.,t),color]
   },true)
 }
 // Back curtain and crown are formed by overlapping, slightly offset locks.
 const num=lod===1?15:25;
 for(let i=0;i<num;i++){
   const f=i/(num-1),a=mix(1.07,τ-1.07,f), k=sin(i*13.7),side=sin(a),z=cos(a),A=side<0?-1:1,W=112+wide;
   const dur=cut===9?481+k*9:cut===6?364+49*k:long?470+62*k-94*abs(side):bob?158+16*k:short?76+19*k+38*Math.max(0,-z):73+18*k+42*Math.max(0,-z);
   const endD=long?118+k*24:bob?93+k*6:short?97+15*k:64;
   const s=lod===1?1.25:1;
   const points=[[k*6,144+k*3,-32+k*6,6],[side*71,115+k*5,-22+z*86,17*s],[side*(W-9+k*3),63,-17+z*129,23*s],
     [side*(W+2),-4,-16+z*139,23*s]];
   if(long||bob){
     points.push([side*W,-dur*.36,-38+z*132,24*s],[side*(W+(long?35:2)+12*k),-dur*.74,-(long?112:38)+z*(long?98:118),20*s]);
   }else points.push([side*W*.92,-dur*.54,-23+z*119,18*s]);
   points.push([side*(endD+(long?50:0))+A*12*k,-dur,(long?-135:-25)+z*endD+(short&&cut===5?-14:0),.05]);
   if(cut===6){
      points.splice(4,points.length-4);
      for(let j=1;j<=7;j++){
        const t=j/7,freq=t*9+.77*k,roll=curve*sin(freq),bend=curve*cos(freq);
        points.push([side*(W+41*t+roll*23)+k*6,-t*dur,-34+z*(120+roll*27)-77*t-bend*21,(j===7?.08:19+8*sin(Math.PI*t))*s])
      }
   }else if(cut===9){
      points.at(-1)[0]=side*157+A*6*k;
      points.at(-1)[3]=9;
   }else if(long){
      points[4][0]+=k*curve*16;points[5][0]-=k*curve*19;
   }
   if(cut===5||cut===1){
    points[2][2]+=-9*abs(side)+7*k
    points[3][2]-=12*abs(side)
    points[4][2]-=16*abs(side)
    points[5][2]-=14*abs(side)
    if(lod===0){
      for(let layer=0;layer<2;layer++){
        const p=points.map(([x,y,v,w],j)=>{
          const f=j/5, sweep=(13+10*k)*sin(f*3.8+layer*.6+1.15*k)*A
          const lift=[-12,2,9,12,12,17][j]+layer*5
          return [x+side*lift+z*sweep,y+(layer*23+12+k*19)*f,v+z*lift-side*sweep,w*(layer?.32:.56)]
        })
        p[5][2]+=3*abs(side)
        lock(p,a-.21*A,k*.65+layer*.28)
      }
    }
   }
   lock(points,a,k)
   if(lod===0&&(i%3!==2)){
     lock(points.map(([x,y,z,w],j)=>[x+side*(w*.54+1)+k*3*sin(j*.85),y+sin(j)*5,z+cos(a)*(5+w*.32),j?.69:.15]),a,k,true)
   }
 }
 if(cut===7){
   for(const s of [-1,1]){
     const h=82,x=(92+wide)*s,z=-68;
     b.ball(x,h,z,52,52,55,under,18);
     while(b.uv.length<b.p.length/3*2)b.uv.push(0,0);
     for(let i=0;i<(lod===0?15:8);i++){
        const f=τ*i/(lod===0?15:8),pts=[];
        for(let k=0;k<=7;k++){
          const a=k*.51-1.55,v=f+sin(k*.43)*1.1;
          pts.push([x+s*58*cos(v)*cos(a),h+sin(a)*57,z+60*sin(v)*cos(a),13+6*cos(a)])
        }
        lock(pts,s*f,sin(f))
     }
     b.cable([[x+s*30,44,z+14],[x+s*43,-13,z+19],[x+s*44,-58,z+16],[x+s*50,-150,z+19,.6]],5,o.trim);
     b.cable([[x+s*37,47,z-12],[x+s*49,-24,z-23],[x+s*53,-113,z-34,1]],9,o.accent);
     gem(b,x+s*45,-58,z+16,7,11,8,gold,o.accent);
     while(b.uv.length<b.p.length/3*2)b.uv.push(0,0);
   }
 }
 if(cut===2||cut===4){
   for(const a of cut===2?[0]:[-1,1]){
     const x0=a*(104+wide), y0=a?59:108,z0=a?-77:-114;
     b.ball(x0,y0,z0,43,42,44,o.accent,14);
     while(b.uv.length<b.p.length/3*2)b.uv.push(0,0);
     for(let k=0;k<(lod===1?6:11);k++){
       const p=τ*k/(lod===1?6:11), dx=cos(p),dz=sin(p),h=sin(p*2.1);
       lock([[x0,y0,z0,17],[x0+a*38+dx*35,y0+26+h*11,z0-32+dz*23,29],
         [x0+a*65+dx*59,y0-27+h*24,z0-86+dz*46,32],[x0+a*77+dx*58,-109,z0-111+dz*48,30],
         [x0+a*58+dx*41,-240+h*30,z0-94+dz*38,26],[x0+a*97+dx*22,-344+h*49,z0-122+dz*33,1]],Math.atan2(dx,dz),h)
     }
     b.ball(x0,y0,z0,42,44,43,gold,12);
     if(a){
        b.cable([[x0+a*26,y0+21,z0+32],[x0+a*37,y0,z0+28],[x0+a*36,y0-24,z0+30]],3,gold);
        gem(b,x0+a*33,y0,z0+32,10,15,7,pearl,o.accent)
     }
     b.cable([[x0-21,y0+3,z0],[x0,y0-14,z0-23],[x0+15,y0-47,z0-41],[x0+20,y0-73,z0-43,1]],7,o.accent)
     while(b.uv.length<b.p.length/3*2)b.uv.push(0,0);
   }
 }
 for(const k of [-1,1]){
   if(cut===5||cut===1){
    for(let j=0;j<7;j++){
      const u=j/6,q=sin(17*j),x=k*(40+57*u+wide*.7)
      lock([[x*.64,39,-101+58*u,9],[x,-17,-113+47*u,17],[x*.9,-62,-101+46*u,14],[x*.85,-92+14*u,-88+38*u,11],[x*.74+k*q*11,-128+26*u+q*10,-61+29*u,.05]],k*(2.7-.9*u),-.6)
    }
   }
   // Temple tendrils flare out from the face and tuck behind the ear.
   const R=wide+100,len=cut===9?100:short?62:bob?147:cut===6?208:tied?147:k<0?199:225;
   for(let i=0;i<3;i++){
     const q=i*10;
     const p=[[k*23,142,12,8],[k*(65+q*.46),102,60,19],[k*(82+q*.83+wide*.46),44,78-q,17],
       [k*(R-16+q*.94),-17,67-q*1.61,14],[k*(R-13+q*1.1+(long?4:0)),-len*.69,74-q*2.32,10],
       [k*(R-(short?14:28)+q*1.46),-len-i*12,short?48:92-q*2.14,0]];
     if(cut===9){p[5][3]=15;p[5][1]=-109;p.push([p[5][0],-112,p[5][2],.1])}
     if(cut===6){
       p.splice(4);
       for(let j=1;j<=9;j++){
          const t=j/9,roll=t*9.42+i*.27-.47,flow=sin(roll)*curve;
          p.push([k*(R-13+q+13*t+11*flow),-17-(212+6*i)*t,
            67-q*1.4+47*t+cos(roll)*13*curve,16*(1-pow(t,5))+.1])
       }
     }
     lock(p,k*.81,i*.5);
     if(lod===0&&i!==1)lock(p.map(([x,y,z,w],idx)=>[x+k*(idx>1?-w-1:0),y+4,z+10,.88]),k*.6,0,true)
   }
 }
 // A swept fringe frames the eyes; its low point stays in the gap between them.
 let fringe=[
   [-7,-13,-14,-29,13,0],[-17,-35,-47,-62,16,1],[-27,-56,-70,-78,16,2],
   [-12,-3,14,32,15,2],[1,30,52,63,22,1],[19,56,73,87,14,0]
 ];
 if(cut===1)fringe=[[-2,-16,-24,-18,19,1],[-14,-41,-53,-67,20,0],[-26,-61,-79,-91,16,1],[5,12,26,35,17,2],[12,34,48,63,19,2],[23,61,69,84,20,0]];
 if(cut===3)fringe=[[-16,-56,-72,-72,19,1],[-8,-32,-43,-41,18,1],[-3,-14,-17,-9,16,0],[1,11,16,23,16,0],[9,29,45,49,19,1],[20,58,64,72,19,0]];
 if(cut===5)fringe=[[-13,-44,-62,-77,22,1],[-1,-23,-30,-27,15,0],[10,6,0,7,16,0],[7,23,44,56,20,2],[16,44,65,74,17,1],[36,70,81,91,15,0]];
 if(cut===6||cut===7){
   fringe=[[-12,-35,-65,-88,22,2],[-33,-57,-79,-94,21,1],[-46,-64,-83,-106,18,1],
    [-8,7,58,83,21,2],[6,34,66,91,19,2],[17,59,86,99,18,0]]
 }
 if(cut===9)fringe=[[-7,-19,-21,-22,18,1],[-17,-44,-48,-46,18,1],[-27,-64,-68,-68,14,0],[4,3,8,8,17,2],[17,33,35,35,18,1],[19,55,61,61,16,0]];
 if(cut===8){
   fringe=[[-15,-13,24,52,13,2],[-18,-45,-53,-55,15,1],[0,19,53,78,16,1]];
   for(let i=-5;i<=5;i++){
     const x=i*15,k=sin(i*2.47);
     lock([[x*.45,113,41,14],[x,132,74-abs(i)*4,20],[x*1.29+13,114,93-abs(i)*6,17],[x*1.43+26,72,100-abs(i)*12,11],[x*1.33+46,42+k*17,94-abs(i)*16,1]],i*.2,k);
     lock([[x*.72,129,-62,11],[x+11,159-abs(i)*7,-14,19],[x+37,158-abs(i)*9,48,17],[x+63,124-abs(i)*10,63-abs(i)*11,1]],i*.25,k)
   }
   lock([[-6,146,-31,10],[-35,138,53,24],[-61,103,93,19],[-53,62,109,11],[-38,15-bang,112,.2]],-.2,-.4)
 }
 const offsets=cut===8?[33,8,21]:cut===6||cut===7?[6,4,-25,3,-11,-29]:cut===9?[7,6,5,7,6,5]:cut===0?[1,8,-15,-3,7,-25]:cut===3?[2,5,2,8,5,1]:cut===5?[-7,12,-16,9,5,-15]:[-13,9,0,11,4,-12];
 for(let i=0;i<fringe.length;i++){
   let [a,bx,x,e,r,h]=fringe[i];
   const end=offsets[i]-bang;
   function Z(u){return -27*pow(abs(u)/74,2)}
   const ps=[[a,141,17,r*.71],[bx*.65,121,73+Z(bx)*.5,r*1.20],[bx,85,104+Z(bx)+h*1.1,r*1.38],
    [x,46+end*.22,115+Z(x)+h*2,r*.96],[e*.49+x*.51,20+end*.56,116+Z(x)+h*1.2,r*.57],[e,end,106+Z(e),.05]].map(([x,y,z,w])=>[x*wave,y,z,w]);
   if(cut===9){
      ps[4][3]=r;ps[5][3]=r;ps[5][2]+=5;
   }
   if(cut===8){
       ps[1][2]+=10;ps[2][2]+=10;ps[3][2]+=6;ps[3][1]+=11;ps[4][1]+=12;
   }
   if(cut===6||cut===7){
       ps[3][1]+=12;ps[3][2]+=8;ps[4][0]+=Math.sign(e)*4;
       if(i===3){
         ps[2][0]-=18;ps[2][2]+=15;ps[3][0]-=18;ps[3][2]+=14;
         ps[3][1]-=10;ps[4][0]-=9;ps[4][2]+=5;
       }
   }
   if(cut===1){
     ps[0]=[-12+i,134,-26,4];ps[1][0]-=8;ps[1][1]+=8
     ps[2][0]-=6;ps[4][0]+=7;ps[5][0]+=10;ps[5][1]-=i===0?9:0
   }
   if(cut===5){
     ps[0]=[16+i,136,-31,5]
     ps[1][0]+=13;ps[1][1]+=6;ps[1][2]-=9
     ps[2][0]+=11;ps[3][0]-=3;ps[4][0]-=i===2?1:7
     ps[5][0]-=i===2?1:11;ps[5][1]-=i===1?6:0
   }
   if((cut===5||cut===1)&&lod===0){
     for(let k=0;k<3;k++){
       const side=i%2?1:-1,l=k-1
       lock(ps.map(([x,y,z,w],j)=>[x+side*(l*w*.54+Math.sin(j*.93+i)*6+j*(k-1)*1.4),y+3+k*3+Math.sin(i+k)*4,z+Math.min(j,1)*(6+Math.sin(j*.69)*4+k*.4),j===5?.025:w*(k===1?.24:.11)]),e/147*wave+.14*l,k*.53-.6)
     }
   }
   lock(ps,e/147*wave,h-1);
   if(lod===0){
     const sign=i%2?-1:1;
     if(cut!==9)lock(ps.map(([x,y,z,w],j)=>[x+(w*.82+2)*-sign,j===5?y+3:y,z+7,j===5?.04:.62]),e/147*wave,.8,true);
     lock(ps.map(([x,y,z,w],j)=>[x+(w*.88+2)*sign,j===5?y+5:y,z+6,j===5?.04:.96]),e/147*wave,-1,true)
   }
 }
 if(cut===5&&lod===0){
  for(const side of [-1,1])for(let i=0;i<7;i++){
   const d=i*11,k=sin(i*2+side)
   const ps=[[side*14,135,-12,2],[side*68,119-d*.35,42-d,11],[side*(103+d*.13),74-d*.57,43-d,14],[side*(116+k*4),38-d*.8,18-d,9],[side*(133+k*7),22-d*.91,-11-d,.02]]
   lock(ps,side*1.08,k*.72)
   lock(ps.map(([x,y,z,w],j)=>[x+side*j*2,y+j*2,z+j*2,w*.11]),side*1.08,k,true)
  }
 }
 if(lod===0){
   if(cut===0||cut===5)lock([[-11,136,36,1],[-3,89,112,7],[6,33,127,6],[4,7,124,4],[-3,-15,113,0]],-.06,.8)
   lock([[-21,133,14,1],[4,154,8,2],[22,163,7,1.6],[36,160,6,.07]],.5,0,true)
 }
}
function gem(b,x,y,z,w,h,d,metal,center){
 b.rings([[y-h,0,0,x,z],[y,w,d,x,z],[y+h,0,0,x,z]],metal,4);
 if(center)b.rings([[y-h*.73,0,0,x,z+.36*d],[y,w*.7,d,x,z+.36*d],[y+h*.73,0,0,x,z+.36*d]],center,4);
}
function adorn(b,o,lod){
 const wide=unit(o.face)*9,x0=unit(o.gap)*6+41;
 if([1,2,5,6].includes(o.jewel))for(const s of [-1,1]){
   const x=(108+wide)*s;
   b.ball(x,-49,9,5,5,5,gold,8,4);
   b.cable([[x,-49,9],[x+s*7,-79,48],[x+s*8,-103,56]],1.22,gold);
   gem(b,x+s*8,-107,56,8,17,5,gold,o.accent);
   b.ball(x+s*8,-129,56,3.2,3.8,3.2,light,8,5);
   if(lod===0){
      b.cable([[x+s*8,-117,56],[x+s*8,-129,56]],.77,gold);
      b.ball(x+s*8,-89,51,2.9,3.2,2.9,pearl,8,4);
      b.ball(x+s*8,-78,48,2.45,2.75,2.45,o.accent,8,4);
      b.cable(Array.from({length:17},(_,i)=>[x+s*8+9.3*sin(τ*i/16),-107+9.3*cos(τ*i/16),54]),.66,gold)
   }
 }
 if(o.jewel===2){
   for(let i=0;i<2;i++){
     const k=i?7:14;
     gem(b,90+wide+i*16,33-i*11,109-i*12,k*.78,k*1.2,5,gold,light);
     if(lod===0){
       b.cable([[73+wide,44,109],[91+wide,40,97],[108+wide,28,84]],1.8,gold);
       b.cable([[77+wide,25,109],[89+wide,31,100],[101+wide,44,89]],1.5,gold)
     }
     if(!i)b.cable([[72+wide,41,108],[95+wide,30,100],[109+wide,24,82]],2.2,o.accent)
   }
 }
 if(o.jewel===5){
   const cx=100+wide;
   for(const [x,y,z,size] of [[cx,27,108,1],[cx+16,13,91,.68],[cx-18,42,104,.53]]){
      for(let i=0;i<5;i++){
        const angle=τ*i/5+.6;
        b.grid(lod?6:10,lod?5:9,(u,t)=>{
          const r=sin(Math.PI*t),w=sin(u*τ)*8.8*r*size;
          const R=t*(20-4.3*pow(cos(u*τ),8)*t*t)*size;
          return [x+cos(angle)*R-sin(angle)*w,y+sin(angle)*R+cos(angle)*w,z+9*t+3*r*cos(u*τ)+w*w*.049,
            tint(o.accent,'#fff2ec',.08+.92*t)]
        },true)
        if(lod===0){
          const X=x+cos(angle)*7*size,Y=y+sin(angle)*7*size;
          b.cable([[x,y,z+7],[X,Y,z+10]],.58,gold);
          b.ball(X,Y,z+10,1.74,1.74,1.74,light,6)
        }
      }
      b.ball(x,y,z+8,5*size,5*size,5*size,gold,10);
   }
   for(const s of [-1,1]){
     const x=cx+23+s*5;
     b.cable([[cx,25,88],[x,-2,70],[x+8*s,-39+s*14,48]],1.1,gold);
     gem(b,x+8*s,-43+s*14,48,4,9,4,gold,o.accent)
   }
 }
 if(o.jewel===6){
   const x=94+wide;
   for(let j=0;j<3;j++){
     const X=x+45-j*4,Y=72-j*19;
     b.patch([[x,27-j*7,91],[x+14,46-j*11,90],[X,Y,70-j*5],[x+26,31-j*11,84],[x+9,24-j*7,94]],j===1?o.accent:pearl);
     b.cable([[x,26-j*7,94],[x+24,39-j*11,88],[X,Y,71-j*5,.3]],1.25,gold);
   }
   gem(b,x+5,28,97,11,17,6,gold,o.accent);
   gem(b,x+5,28,102,5,11,3,light,pearl);
   b.cable([[x,22,95],[x-11,15,101],[x-14,29,105],[x-10,41,102],[x+8,45,93]],1.34,gold)
 }
 if(o.jewel===3||o.jewel===7){
   for(const s of [-1,1]){
     const x=s*(x0+33);
     b.ball(x,-10,111,2.54,2.5,2,gold,8,4);
     if(lod===0){
       const xx=s*(x0+21),Y=-19+unit(o.eyeLevel)*6;
       b.cable([[xx,Y+19,116,.06],[xx+5*s,Y+14,116,.69],[xx+7*s,Y+9,116,.1]],1,pearl);
       b.cable([[xx-5*s,Y+13,115,.03],[xx,Y+8,116,.49],[xx+3*s,Y+5,116,.1]],1,pearl)
     }
     const ps=[];
     for(let i=0;i<=34;i++){const a=i*τ/34,xx=x0+33*cos(a);ps.push([s*xx, -19+unit(o.eyeLevel)*6+28*sin(a),121-xx*.14])}
     b.cable(ps,o.jewel===7?1.05:1.36,o.jewel===7?gold:ink);b.cable([[s*(x0+31),-10,108],[s*97,-7,58],[s*(102+wide),-8,-20]],1.9,warm)
   }
   b.cable([[-x0+31,-13,119],[0,-8,121],[x0-31,-13,119]],1.7,warm)
 }
 if(o.jewel===4){
   for(const s of [-1,1]){
     const x=s*(110+wide);
     for(const [r,m,c] of [[31,6,ink],[26,11,pearl],[19,15,o.accent],[14,19,ink],[10,21,light]])b.ball(x+s*m,-24,-2,11,r,r,c,12,8);
     b.cable([[x+s*22,-16,6,5],[x+s*25,2,-26,8],[x+s*24,26,-68,1]],3,pearl)
   }
 }
}
// Distance model. The silhouette, garment, head sculpt and both iris colours
// persist when decorative geometry would project to less than a pixel.
function distantHair(b,o){
 const wide=unit(o.face)*9,H=rgb(o.hair),len=[420,88,94,160,83,76,375,90,82,470][o.cut];
 b.grid(16,5,(u,t,i,j)=>{
   const a=u*τ, x=sin(a),z=cos(a),d=smooth(.76,.44,z);
   const f=[1.02,1,1,.87,.51,0][j];
   let y=[d*(-len)+(1-d)*(i%2?7:-13),4*d+48*(1-d),61,111,139,150][j];
   if(j===0&&d<.5)y-=unit(o.fringe)*12;
   const lift=len>200&&j===0?100:0;
   return [(115+wide+lift*.43)*x*f,y,-16+136*f*z-lift,shade(tint(H,o.streak,o.ombre*.007*(1-t)*d),.62+.28*t+(i%2?.06:0))]
 },true);
 if(o.cut===2||o.cut===4){
   for(const s of o.cut===2?[0]:[-1,1]){
     b.cable([[110*s,75,-117,44],[169*s,62,-147,69],[174*s,-137,-212,58],[168*s,-282,-190,43],[204*s,-350,-210,1]],49,H,7)
   }
 }
 if(o.cut===7)for(const x of [-1,1])b.ball(x*91,81,-65,49,55,56,H,6,4);
 b.uv=new Array(b.p.length/3*2).fill(0)
}
function distantOutfit(b,o){
 if(o.style>=3)return themeCoat(b,o,2)
 const gold=o.trim||'#ffcd78',C=o.accent,O=[pearl,ink,C][o.style],W=o.body*20,n=8,P=o.style===1?'#273450':'#22314c';
 b.rings([[816,109,66,0,0,P],[877,152,104,0,0,P],[976,149,108,0,0,P],[1022,138+W,95,0,0,C],[1070,126+W,93,0,0,O],[1241,157+W,119,0,0,O],[1348,177+W,111,0,0,O],[1395,165+W,97,0,0,O],[1447,75,75],[1476,60,60],[1536,48,51,0,0,o.skin]],ink,n);
 b.patch([[-47,1037,108],[47,1037,108],[66,1390,128],[-66,1390,128]],ink);
 gem(b,0,1361,124,28,42,9,gold,light);
 for(const s of [-1,1])b.patch([[s*47,1408,107],[s*139,1382,87],[s*49,1200,134]],C);
 if(!o.body&&o.style!==2){
   const start=b.p.length;b.rings([[754,228,195,0,0,C],[780,219,185],[970,153,111],[1005,142,102]],ink,12);return start
 }
}
function distantLimbs(u,d,t,f,foot,o){
 const {top:O,C,trouser:P}=wardrobeColors(o),pale=[0,3,5].includes(o.style);
 u.rings([[-301,49,50],[-153,59,60],[-114,62,65,0,0,C],[-60,63,64],[-4,61,61],[40,16,20]],O);
 d.rings([[-381,10,19,0,0,o.skin],[-306,28,41,0,0,o.skin],[-245,35,35,0,0,C],[-216,46,46,0,0,C],[-70,56,56],[34,45,46]],o.style===2?ink:O);
 t.rings([[-451,54,56],[-211,70,81],[-86,83,94],[54,78,78]],P);
 foot.rings([[-90,0,0,0,48,ink],[-86,57,112,0,45,ink],[-60,56,112,0,44,C],[-34,55,108,0,44],[27,42,52,0,-2]],pale?pearl:ink);
 f.rings([[-389,45,58,0,-2],[-170,62,70,0,-12],[-141,64,69,0,-13,C],[-107,56,62,0,-12,P],[28,54,56,0,0,P]],pale?pearl:ink)
}
// Rigid joint weights keep the tailoring crisp. The entire uniform, hands,
// feet and all decorative seams use one draw call and one bone palette.
function assemble(axis,parts,mat){
 axis.updateMatrixWorld(true);
 const b=new Part(1),joints=[],id=[],weight=[];
 for(const [part,j] of parts){
   const index=joints.length,offset=b.p.length/3;
   joints.push(j);
   let p=j,x=0,y=0,z=0;
   while(p!==axis){x+=p.position.x;y+=p.position.y;z+=p.position.z;p=p.parent}
   for(let i=0;i<part.p.length;i+=3){
      b.p.push(part.p[i]+x,part.p[i+1]+y,part.p[i+2]+z);
      b.c.push(part.c[i],part.c[i+1],part.c[i+2]);
      // Blend the fitted waist into a pelvis anchor. A bow can now
      // fold the upper torso without lifting the back hem through the thighs.
      const anchor=index===0?1-smooth(916,1121,part.p[i+1]):0;
      id.push(index,parts.length,0,0);weight.push(1-anchor,anchor,0,0)
   }
   for(const f of part.f)b.f.push(f+offset)
 }
 joints.push(axis);
 const g=b.toGeometry();
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(id,4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));
 const m=new T.SkinnedMesh(g,mat);
 axis.add(m);
 m.bind(new T.Skeleton(joints),axis.matrixWorld);
 m.boundingSphere=new T.Sphere(v(0,875,0),1230);
 return m
}
// Outfit palette lives above geometry LOD so the silhouette keeps the same
// value grouping when a character goes from portrait to street distance.
function wardrobeColors(o){
 const C=o.accent,G=o.trim||gold,night=shade(ink,.52),snow=tint(pearl,G,.105);
 const lace=tint(C,pearl,.40),deep=tint(ink,C,.26);
 const top=[pearl,ink,C,snow,deep,C][o.style];
 const trouser=['#22314c','#273450','#22314c',tint(C,ink,.71),night,tint(ink,C,.10)][o.style];
 return {C,G,night,snow,lace,deep,top,trouser}
}
function themeCoat(b,o,lod){
 const {C,G,night,snow,lace,deep,top,trouser}=wardrobeColors(o);
 const far=lod===2, fine=!lod,n=[36,20,8][lod],W=20*o.body;
 const dress=o.style===3,coat=o.style===4,active=o.style===5;
 const line=(points,r=2.7,c=G,k=5)=>b.cable(points,r,c,k);
 const pendant=(x,y,z,r,h)=>gem(b,x,y,z,r,h,r*.33,G,C);
 // Pelvis and the inside mock neck. Preserve the two body silhouettes under all layers.
 b.rings([[811,82,41],[828,129,91],[876,153,104],[939,155,107],[1021,128+W,90],[1118,111+W,86],[1253,151+W,115,0,7],[1330,161+W,108],[1393,137+W,85],[1438,61,64],[1443,0,0]],trouser,n);
 b.rings([[1370,64+W/2,58],[1448,49+W/2,51],[1496,41+W/2,43,0,-6,shade(o.skin,.84)],[1543,50+W/2,50,0,-10]],tint(o.skin,'#d6765f',.25),n);
 if(dress){
   // Corset, folding cape and a cut crystal suspended on twin cords.
   b.rings([[985,142+W,107],[1036,134+W,104],[1114,124+W,96],[1164,133+W,102,0,2,lace],[1248,159+W,125,0,6,snow],[1302,169+W,119,0,8,snow],[1364,174+W,109,0,0,snow],[1390,159+W,92,0,0,snow],[1434,59+W*.4,66,0,0,lace]],C,n,(p,a,t)=>{
     if(cos(a)>.22&&t<.51)p[3]=tint(p[3],G,.13);
     return p
   });
   b.rings([[1413,75+W*.4,84],[1431,66+W*.4,71,0,0,G],[1465,57+W*.4,56,0,0,C],[1472,60+W*.4,56,0,0,G],[1473,42+W*.4,48]],ink,n);
   b.rings([[1389,95,105],[1409,86,95,0,0,lace],[1420,85,90],[1436,70,72]],C,n);
   // Scalloped front opening with a longer nape behind the shoulders.
   b.grid(n,5,(u,t,i,j)=>{
     const a=mix(.24+.53*(1-t),τ-.24-.53*(1-t),u);
     const fold=sin(17*a+.68*t)*(1-t);
     let w=mix(234+W,71+W*.35,Math.pow(t,1.64)),h=mix(1340+35*cos(a)-117*Math.pow(Math.min(cos(a),0),2),1431,t),d=mix(151,86,t);
     w+=fold*2.8;h+=5*fold;
     return [w*sin(a),h,d*cos(a),j===0?G:j===1?C:snow]
   });
   b.rings([[972,149+W,115],[987,147+W,113,0,0,G],[1035,139+W,111,0,0,deep],[1040,138+W,111,0,0,G]],deep,n,(p,a,t)=>{p[1]-=(9+8*cos(4*a))*cos(a);return p});
   if(!far){
    for(const s of [-1,1]){
     line([[0,1304,137],[s*47,1341,119],[s*82,1370,101],[s*43,1421,83]],1.85,G);
     line([[0,1226,138],[s*53,1263,134],[s*105,1315,106],[s*147,1377,92]],3,G);
     line([[s*27,996,114],[s*30,1114,98],[s*51,1181,106],[s*88,1287,115],[s*136,1325,87]],2,G);
     line([[s*74,994,101],[s*76,1117,82],[s*90,1218,108],[s*130,1289,87]],1.88,deep);
     b.patch([[0,1372,125],[s*61,1402,95],[s*109,1390,102],[s*87,1348,116],[s*51,1343,127]],C);
     b.patch([[0,1368,122],[s*60,1337,132],[s*59,1254,152],[s*36,1271,154],[s*19,1244,150]],deep);
     line([[0,1368,126],[s*42,1352,137],[s*34,1280,158]],1.63,G);
     if(fine)for(let j=1;j<6;j++)b.ball(s*(38+j*13),1265+j*12,136-j*5,3.7,3.7,3.7,G,7,4);
    }
    for(let j=0;j<4;j++)pendant(0,1086+40*j,[105,102,112,134][j],5,9);
    line([[0,1361,138],[0,1334,146],[0,1302,152]],1.85,G);
    pendant(0,1290,153,12,24)
   }
   pendant(0,1371,134,21,29);pendant(0,985,117,29,35);
   const first=b.p.length;
   const pleats=[120,60,20][lod];
   // Meridian t goes from a rippled train to the sash. Extra edges at the
   // embroidered hem keep it crisp even when the knee lifts.
   const profile=far?[0,.06,.51,.84,1]:[0,.012,.021,.033,.048,.059,.11,.21,.36,.54,.72,.85,.95,1];
   b.grid(pleats,profile.length-1,(u,f,i,j)=>{
     let t=profile[j],a=u*τ,hem=1-t,φ=a+.15*hem*hem;
     const wave=cos(12*φ),fold=cos(24*φ),swell=hem*(.048*wave+.011*fold);
     const y=1010-hem*(596-107*cos(a)+18*cos(6*φ));
     const w=(139+W+128*hem+74*hem*hem)*(1+swell),d=(105+111*hem+96*hem*hem)*(1+swell);
     let c=tint(C,deep,.22+.65*hem**2);
     if(!far){
       if(j===0||j===2||j===5)c=G;
       else if(j===1||j===4)c=lace;
       else if(j===6)c=tint(C,snow,.12+.09*wave);
       else if(j>=7)c=tint(c,lace,Math.max(0,cos(5*φ+.1))*.20)
     }else if(j===1)c=G;
     return [w*sin(a),y,d*cos(a)-26*hem,shade(c,.81+.19*wave)]
   },true);
   if(!far){
     b.grid(pleats,6,(u,t,i,j)=>{
       const a=u*τ,hem=1-[0,.031,.075,.18,.52,.78,1][j],fold=cos(6*a),u0=hem*(.37+.16*(1-cos(a))+.038*fold);
       const φ=a+.15*u0*u0;
       const w=(148+W+139*u0+79*u0*u0)*(1+.06*u0*cos(12*φ));
       const d=(116+128*u0+102*u0*u0)*(1+.056*u0*cos(12*φ));
       return [w*sin(a),1016-u0*(596-107*cos(a)+18*cos(6*φ)),d*cos(a)-28*u0,j===0||j===1?G:j===2?C:tint(C,snow,(t*.77+.23)*(.78+.17*fold))]
     },true);
     if(fine){
      // Fine chains and glass drops track the folds across the front panel.
      for(const s of [-1,1]){
        line([[0,989,123],[s*46,911,141],[s*92,868,142],[s*151,881,114],[s*177,938,62]],2.1,G);
        for(const [x,y,z,h] of [[30,928,139,8],[72,883,144,10],[112,864,145,17],[153,880,112,10]])pendant(x*s,y,z,.45*h,h)
      }
      line([[0,986,127],[0,945,131],[0,873,149],[0,812,166]],2,G);
      pendant(0,808,166,15,32)
     }
     if(fine)for(const s of [-1,1]){
       line([[s*55,1000,112],[s*118,963,94],[s*160,940,69],[s*164,927,54]],2,G);
       pendant(s*163,918,65,11,29)
     }
   }
   return first
 }
 if(coat){
   b.rings([[1330,116+W,97,0,9],[1373,110+W,99,0,3],[1422,82+W*.4,82],[1485,70+W*.4,71],[1491,52+W*.4,54]],night,n);
   b.rings([[1438,78+W*.4,84],[1445,77+W*.4,82]],G,n);
   b.rings([[1033,124+W,96],[1128,117+W,92],[1247,151+W,117,0,7],[1311,160+W,111,0,8],[1403,116+W,85],[1420,90,71]],snow,n);
   b.patch([[0,1149,131],[-24,1192,132],[-12,1384,118],[12,1384,118],[24,1192,132]],night);
   pendant(0,1377,119,21,30);
   // Angular coat panels. The outer waist narrows before separating
   // into two sweeping tails with narrow lining and piping.
   const rows=[[944,174+W,131],[957,171+W,128],[1037,144+W,115],[1126,137+W,110],[1234,169+W,128,7],[1324,181+W,131],[1383,184+W,115],[1411,143+W,100],[1449,81+W*.4,89],[1468,77+W*.4,89]];
   for(const sign of [-1,1]){
     const sample=(u,t,j)=>{
       const [y,w,d,z=0]=rows[j],θ=mix(.078+.36*t*t,Math.PI,u);
       return [sign*w*sin(θ),y+sin(t*1.9)*3-26*cos(θ)*(1-t),z+d*cos(θ)]
     };
     const seg=n/2;
     b.grid(seg,rows.length-1,(u,t,i,j)=>[...sample(u,t,j),j===0||i===0?C:t<.3?deep:top]);
     if(!far){
       line(rows.map((_,j)=>sample(0,j/(rows.length-1),j)),2.6,G);
       const collar=[[sign*31,1468,88],[sign*(143+W),1393,101],[sign*105,1357,128],[sign*132,1342,118],[sign*19,1136,119],[sign*48,1337,137]];
       b.patch(collar,C);line(collar.slice(0,5),2.36,G);
       line([[sign*34,1453,91],[sign*89,1392,124],[sign*43,1243,143]],1.78,snow);
       line([[sign*84,1022,114],[sign*148,977,89],[sign*151,971,83]],3.3,night);
       for(let i=0;i<4;i++)b.ball(sign*(35+i*3),1085+41*i,[118,114,122,130][i],6,6,3,G,8,4);
       line([[sign*143,1363,-78],[sign*83,1291,-117],[0,1252,-137]],4,G);
       line([[sign*139,1365,-81],[sign*92,1308,-113],[0,1282,-137]],7,C);
       if(fine)pendant(sign*93,1376,128,8,15);
     }
   }
   b.rings([[1001,163+W,125,0,0,G],[1009,162+W,126],[1045,155+W,122],[1050,154+W,121,0,0,G]],night,n,(p,a)=>{p[1]+=23*sin(a);return p});
   if(!far){
     for(let j=0;j<2;j++)line([[46,1044,126],[103,970-j*41,124],[165+W,961-j*27,73],[177+W,1009,38]],2.25,G);
     pendant(-47,1019,126,19,24)
   }
   const first=b.p.length;
   for(const s of [-1,1]){
     const edge=(u,t)=>{
       const θ=mix(.62+.49*(1-t),Math.PI-.12*(1-t),u);
       const sweep=(1-t)**1.19;
       return [s*(162+W+120*sweep)*sin(θ),1012-sweep*(388+163*u-109*cos(τ*u)),(138+112*sweep)*cos(θ)-85*sweep]
     };
     b.grid(n/2,far?2:9,(u,t,i,j)=>[...edge(u,t),j===0||i===0||i===n/2?C:shade(deep,.78+.22*cos(τ*2*u))]);
     if(!far){
       line(Array.from({length:n/2+1},(_,i)=>edge(i/(n/2),.018)),3.2,G);
       line(Array.from({length:10},(_,j)=>edge(.021,j/9)),2.7,G)
     }
   }
   return first
 }
 // Athletic bomber with a broad fabric hood and a half-zip placket.
 const outer=[[944,154+W,118],[957,162+W,122],[1006,167+W,128],[1018,181+W,134],[1071,184+W,135],[1177,177+W,132],[1276,182+W,129,0,8],[1342,191+W,123],[1384,176+W,108],[1417,135+W,101],[1434,76+W*.5,72]];
 b.rings(outer,C,n,(p,a,t,i,j)=>{
   if(j<3||j===6)p[3]=night;
   if(j>=7){p[3]=snow;p[1]-=38*Math.max(0,cos(a))**3}
   if(j===8)p[3]=G;
   if(j===7)p[3]=lace;
   return p
 });
 b.rings([[1355,87,119,0,-22],[1380,148+W,143,0,-29],[1415,155+W,154,0,-30,C],[1451,139+W,142,0,-28,top],[1467,102,101,0,-29,snow],[1451,62,76]],night,n);
 b.rings([[1374,94,115,0,8],[1407,95,113,0,4],[1459,78+W*.4,91],[1469,63+W*.4,69,0,0,G],[1472,49,54]],deep,n,(p,a,t)=>{p[1]-=27*Math.max(0,cos(a))**3;return p});
 if(far)return;
 for(const s of [-1,1]){
   line([[s*11,1017,140],[s*12,1186,138],[s*13,1312,139],[s*11,1410,122],[s*11,1432,87]],3.98,night);
   line([[s*67,1402,118],[s*43,1364,139],[s*36,1242,163],[s*36,1217,162]],3.2,night);
   line([[s*36,1233,163],[s*36,1213,162]],5.65,G);
   line([[s*71,1131,133],[s*110,1100,116],[s*148,1059,88]],7,deep);
   line([[s*75,1133,134],[s*143,1077,100]],2.52,snow);
   line([[s*172,1310,-61],[s*88,1247,-125],[0,1232,-138]],10,night);
   line([[s*96,1190,-118],[s*51,1157,-136],[0,1145,-140]],4,G);
   for(let i=0;i<4;i++){
     const x=s*(12+i*11),H=36-i*6;
     line([[x,1187-H,-144],[x,1187+H,-144]],3.2,snow)
   }
 }
 line([[0,1021,138],[0,1278,142],[0,1389,134],[0,1433,95]],4.7,G);
 pendant(0,1336,142,10,27);
 gem(b,98,1311,122,22,34,6,night,light);
}

function wardrobe(b,o,lod){
 if(o.style>=3)return themeCoat(b,o,lod)
 const gold=o.trim||'#ffcd78';
 const male=o.body,W=male?22:0,C=o.accent, outer=[pearl,ink,C][o.style];
 const shadow=tint(ink,'#000819',.44), trim=o.style===1?gold:ink;
 const n=lod===0?30:18, cut=o.style===2, night=o.style===1;
 const cloth=o.style===1?'#273450':'#22314c';
 b.rings([[807,78,43,0,0,cloth],[825,130,91,0,0,cloth],[873,153,102,0,0,cloth],[948,156,106,0,0,cloth],[1042,124+W,89],[1112,116+W,86],[1186,131+W,97],[1251,153+W,112,0,7],[1330,166+W,102],[1393,137+W,81],[1419,87+W,67],[1437,58,58],[1445,0,0]],shadow,n);
 // Occlusion tint from the chin and high collar.
 b.rings([[1390,59+W/2,59],[1441,51+W/2,53],[1483,41+W/2,45,0,-4,shade(o.skin,.92)],[1519,43+W/2,46,0,-8,tint(shade(o.skin,.67),'#d1645d',.27)],[1562,54+W/2,54,0,-12]],shade(o.skin,.81),n);
 const jacket=[[cut?907:1045,cut?178+W:150+W,120],[1089,135+W,105],[1165,145+W,109],[1232,162+W,116,0,9],[1286,173+W,119,0,7],[1347,181+W,114],[1386,177+W,102],[1404,143+W,90],[1437,67+W/3,74],[1438,0,0]];
 const gap=t=>cut?.08:.26+.34*t;
 b.grid(n,jacket.length-1,(u,t,i,j)=>{
   const [y,w,d,x=0,z=0]=jacket[j],a=mix(gap(t),τ-gap(t),u);
   const p=[w*sin(a),y,z+d*cos(a),j===0?night?ink:C:outer];
   if(j===0&&!cut){
      const flare=pow(sin(u*Math.PI),2);
      p[1]-=(night?237:115)*flare;
      p[2]-=(night?70:18)*flare;
      p[0]*=1+.29*flare
   }
   if(i===1||i===n-1)p[3]=shade(outer,.78);
   return p
 });
 for(const s of [-1,1]){
   const row=jacket.slice(0,-1).map(([y,w,d,x=0,z=0],j)=>{
     const a=gap(j/(jacket.length-1));
     return [s*w*sin(a),y,d*cos(a)+z+2]
   });
   b.cable(row,2.8,cut?ink:gold,5);
   if(lod<2){
     b.cable(row.map(([x,y,z])=>[x+s*9,y,z-1]),2.4,cut?pearl:C);
     b.cable(row.slice(2,-1).map(([x,y,z])=>[x+s*17,y,z-4]),1.7,light);
     if(!cut){
       for(let i=0;i<3;i++)b.ball(s*(62+5*i),1102+i*46,100+i*5,5,5,3,gold,8,4)
     }else{
       b.cable([[s*140,1112,23],[s*64,1037,105],[s*49,1028,108]],5,ink)
     }
   }
   if(cut){
     b.cable([[s*37,1408,108],[s*30,1362,129],[s*34,1301,144],[s*21,1220,139]],3,pearl);
     b.ball(s*21,1218,139,5,11,4,gold,6,4);
     continue
   }
   // Each side has two separate revers following the chest contour.
   const pi=[[s*51,1441,71],[s*(135+W),1407,74],[s*(106+W),1379,105],[s*59,1379,112]];
   const pe=[[s*60,1394,109],[s*(133+W),1360,99],[s*69,1227,132],[s*63,1342,123]];
   b.patch(pi,tint(C,pearl,.13));b.patch(pe,C);
   b.cable(pi.slice(0,3),2.3,gold);b.cable(pe.slice(0,3),2.3,gold);
   if(lod===0){
     b.cable([[s*54,1430,84],[s*(115+W),1407,91],[s*(98+W),1388,103]],1.6,trim);
     b.cable([[s*69,1380,116],[s*(120+W),1356,109],[s*77,1277,130]],1.2,pearl);
     gem(b,s*89,1350,121,6,12,4,gold,light)
   }
 }
 if(cut){
   b.rings([[1365,89,89,0,9,ink],[1388,143,126,0,-16],[1412,144,128,0,-22],[1448,120,109,0,-32],[1462,93,95,0,-32,ink],[1442,58,59,0,-4]],shade(C,.77),n);
   // Rolled hood, set behind the separate contrasting ribbed neck.
   for(const s of [-1,1]){
     b.cable([[s*114,1412,56],[s*75,1398,91],[s*38,1390,108],[0,1383,113]],2.6,shade(C,.54));
     gem(b,s*35,1387,114,8,9,3,gold,ink)
   }
   b.rings([[1378,72,78],[1398,91,98],[1426,107,105],[1466,91,94],[1471,85,90,0,0,C],[1482,72,74],[1477,47,54,0,0,pearl]],ink,n,(p,a,t)=>{p[1]+=8*sin(a+t*.54);p[2]+=14;return p})
 }else{
   b.rings([[1404,79+W*.5,81],[1444,67+W*.5,65],[1477,62+W*.5,62],[1482,63+W*.5,62,0,0,gold],[1486,43+W*.5,48,0,0,ink]],ink,n);
   b.rings([[1466,65+W*.5,65],[1471,65+W*.5,65]],C,n);
   b.rings([[1419,77+W*.5,80],[1424,76+W*.5,80]],gold,n);
   b.cable([[0,1163,99],[0,1255,126],[0,1334,114],[0,1392,98],[0,1432,81]],2.2,gold);
   for(const s of [-1,1]){
     b.cable([[s*43,1468,51],[s*21,1447,66],[0,1441,71]],1.6,gold);
     b.cable([[s*62,1427,57],[s*41,1393,99],[0,1365,119]],2.4,C)
   }
   if(night&&lod<2){
    const blue='#204884',edge='#dfab5d'
    const silk=(u,t)=>[60+u*(164+W)+23*t,1451-55*u-111*t+13*sin(3.14*u),93+48*t-42*u*u+4*sin(14*u+t*2)]
    b.grid(32,12,(u,t)=>[...silk(u,t),shade(blue,.9+.25*sin(14*u+2*t))])
    for(const h of [0,.06,.91,1])b.cable(Array.from({length:28},(_,i)=>{const [x,y,z]=silk(i/27,h);return [x,y,z+3]}),h===0?3:1.08,edge,6)
    const path=(u,h)=>{let [x,y,z]=silk(u,h);return [x,y,z+3]}
    for(let i=0;i<5;i++){
      const u=.31+i*.142,r=i%2?.036:.065,h=i%2?.105:.24
      const star=Array.from({length:49},(_,k)=>{const a=k*Math.PI/24;return path(u+r*Math.sin(a)**3,.48+h*Math.cos(a)**3)})
      b.cable(star,1.05,edge,6)
      b.cable([path(u,.445),path(u,.515)],1.45,'#94dfff',6)
      if(i<4)b.cable([path(u+r,.48),path(u+.142-(i%2?.065:.036),.48)],.68,edge,6)
    }
    gem(b,93,1416,122,18,25,6,gold,'#1654ac')
    for(let j=0;j<2;j++)b.cable([[93,1404,108],[69,1373-j*13,122],[41,1365-j*12,132],[14,1368-j*12,134]],1.9,gold)
   }

   gem(b,0,1453,73,10,16,5,gold,C);
   gem(b,0,1372,119,26,41,9,gold,light);
   b.rings([[992,149+W,106],[998,147+W,106,0,0,C],[1029,139+W,105],[1034,136+W,102,0,0,gold],[1042,133+W,99]],ink,n);
   gem(b,0,1015,108,30,26,12,gold,C)
 }
 // Port insignia on the back, visible in third person.
 if(lod<2){
   for(const s of [-1,1]){
     b.cable([[s*120,1320,-91],[s*80,1278,-121],[0,1240,-134]],6,cut?ink:C);
     b.cable([[s*132,1304,-83],[s*68,1245,-124],[0,1219,-128]],2.6,gold);
     b.patch([[s*106,1240,-108],[s*81,1190,-103],[s*70,1165,-101],[s*71,1214,-113]],C)
   }
   b.rings([[1171,0,0,0,-121],[1240,30,11,0,-141],[1304,0,0,0,-137]],gold,4);
   b.rings([[1190,0,0,0,-129],[1240,15,11,0,-145],[1276,0,0,0,-143]],C,4)
 }
 if(!male&&!cut){
   const start=b.p.length;
   b.rings([[739,229,193],[747,228,191,0,0,gold],[767,220,185,0,0,C],[773,218,184],[877,181,148],[961,156,118],[995,135,104]],ink,lod===0?60:36,(p,a,t,i,j)=>{
     const f=1+.042*cos(a*15)*(1-t);p[0]*=f;p[2]*=f;p[1]+=20*(1-t)*cos(a);
     if(i%4===2)p[3]=shade(p[3],.52);
     return p
   });
   return start
 }
}
function arm(upper,lower,o,s,lod,hand){
 const {C,G,night,snow,lace,deep,top}=wardrobeColors(o);
 const active=o.style===5,dress=o.style===3,coat=o.style===4;
 const W=(o.body?7:0)+(active?12:dress?-10:coat?-3:-5),shirt=o.style===2;
 const O=active?snow:dress?lace:top;
 upper.rings([[-310,39+W,40+W],[-290,52+W,51+W],[-210,56+W,54+W],[-129,58+W,57+W],[-87,59+W,60+W],[-41,64+W,63+W],[-5,60+W,60+W],[21,53+W,54+W],[35,28+W,33+W],[42,0,0]],O);
 if(active){
   upper.rings([[-310,44+W,45+W,0,0,night],[-278,56+W,56+W,0,0,C],[-190,61+W,61+W,0,0,C],[-161,61+W,61+W,0,0,G],[-157,61+W,61+W],[-114,64+W,66+W]],ink);
   upper.cable([[s*15,39,3],[s*63,23,0],[s*77,-8,0],[s*75,-119,0]],5.5,night);
   if(s===1)gem(upper,0,-134,77,12,19,5,G,C);
 }else if(dress){
   upper.rings([[-86,69,72,0,0,G],[-82,69,70,0,0,C],[-68,67,72],[-16,71,73],[12,60,64],[31,48,54],[47,18,23],[47,0,0]],snow);
   upper.rings([[-154,53,55],[-149,53,55,0,0,C],[-128,53,55,0,0,C],[-124,53,55]],G);
   gem(upper,0,-151,56,10,27,7,G,light)
 }else{
   upper.rings([[-157,58+W,59+W],[-146,60+W,60+W,0,0,C],[-112,62+W,62+W,0,0,C],[-105,62+W,62+W]],G);
   upper.rings([[-72,64+W,64+W],[-62,65+W,65+W]],ink);
   gem(upper,0,-121,65+W,13,20,8,G,light);
   upper.cable([[s*(58+W),-174,1],[s*(57+W),-208,0],[s*(54+W),-274,2]],2.1,C);
   if(coat){
     upper.cable([[s*10,41,8],[s*(50+W),27,7],[s*(67+W),-3,4]],9,night);
     upper.cable([[s*12,49,11],[s*(48+W),36,10],[s*(70+W),-1,9]],3.6,G);
     for(let i=-1;i<=1;i++)upper.cable([[s*(67+W),-3,13*i],[s*(67+W),-53,12*i]],2.8,G)
   }
 }
 const L=active?12:dress?-9:o.body?4:-4;
 lower.rings([[-243,35+L,34+L],[-231,43+L,41+L],[-208,44+L,44+L],[-152,54+L,53+L],[-81,56+L,58+L],[-33,55+L,55+L],[7,49+L,49+L],[33,38+L,38+L],[47,0,0]],shirt?ink:dress?snow:top);
 if(dress){
   lower.rings([[-243,34,34],[-223,48,50,0,0,G],[-214,47,49,0,0,C],[-134,57,58,0,0,C],[-70,61,64,0,0,deep],[-65,60,63]],G);
   for(const q of [-1,1])lower.cable([[q*34,-81,52],[q*31,-133,51],[0,-193,58]],1.8,G);
   gem(lower,0,-187,59,12,21,6,G,light)
 }else{
   lower.rings([[-249,35,36],[-242,42+L*.37,43+L*.37,0,0,active?night:C],[-222,44+L*.77,46+L*.77,0,0,active?night:C],[-215,46+L,47+L]],G);
   lower.rings([[-213,46+L,47+L],[-204,46+L,47+L]],ink);
   if(lod===0){
     for(let i=0;i<3;i++)lower.ball(s*(39+L+4*i),-187+13*i,26,4.8,4.4,4.4,G,6,4);
     lower.cable([[s*(46+L),-203,4],[s*(55+L),-133,5],[s*(57+L),-33,5]],2.5,shade(top,.68))
   }
 }
 // Wrist pivot lives inside the tailored cuff. Fingertips are built as
 // separate arcs and share this one extra bone with the palm.
 lower=hand;
 const skin=shade(o.skin,.985),nail=tint(skin,'#ec9c98',.26);
 lower.rings([[-333,13,26,0,4,skin],[-315,17,34,0,6],[-294,21,36,0,5],[-274,19,31,0,3],[-251,21,23],[-235,24,25]],shade(o.skin,.925),lod?8:14);
 if(lod===0){
   for(let i=0;i<4;i++){
     const len=[48,62,69,63][i],z=-19+i*16.7,x=-s*(22-i*3),Z=z-3+i*1.8;
     lower.cable([[s*4,-307,z,9.5],[s*5,-329,z,8.4],[-s*2,-318-len*.59,Z,7.55],[x*.6,-316-len*.82,Z+2,6.9],[x,-315-len,Z+3,6.2],[x-s,-319-len,Z+3,4.4],[x-2*s,-321-len,Z+3,1.8]],7,skin,9);
     lower.ball(x*.79+s*5.7,-309-len,Z+3,1.5,6.4,4,nail,8,5)
   }
   lower.cable([[-s*4,-270,24,14],[-s*10,-292,37,12],[-s*18,-307,45,9.7],[-s*26,-322,46,8],[-s*29,-327,46,5],[-s*30,-329,46,1]],10,skin,10)
 }else{
   lower.rings([[-383,3,7,-s*12,3],[-377,10,21,-s*9,6],[-347,13,30,-s*4,7],[-315,16,33,0,5]],skin,8);
   lower.cable([[0,-270,28,12],[-s*9,-296,42,11],[-s*22,-326,44,5]],9,skin,5)
 }
}
function leg(upper,lower,foot,o,s,lod){
 const {C,G,night,snow,lace,deep,top,trouser}=wardrobeColors(o);
 const active=o.style===5,dress=o.style===3,coat=o.style===4;
 const boot=active||dress?snow:o.style===0?pearl:ink,trim=o.style===1?G:C;
 const W=(o.body?6:0)+(active?13:dress?-6:-2);
 upper.rings([[-465,43+W,50+W],[-446,51+W,55+W],[-381,56+W,62+W],[-310,65+W,70+W],[-190,73+W,85+W],[-100,77+W,92+W],[0,79+W,96+W],[55,64+W,68+W],[78,0,0]],trouser);
 upper.cable([[s*(54+W),-412,0],[s*(66+W),-300,0],[s*(80+W),-153,0],[s*(80+W),-17,0]],active?6:2.35,C);
 if(active){
   upper.rings([[-311,67+W,68+W],[-305,73+W,79+W],[-299,75+W,79+W,0,0,night],[-196,83+W,94+W,0,0,night],[-184,81+W,93+W],[-179,73+W,78+W]],deep);
   upper.patch([[s*64,-177,87],[s*8,-182,112],[s*7,-232,114],[s*67,-225,83]],deep);
   upper.cable([[s*63,-179,90],[s*8,-182,115]],3,snow);
   gem(upper,s*37,-204,110,9,11,3,G,C)
 }
 const taper=active?7:W;
 lower.rings([[-369,33+taper,39+taper],[-324,38+taper,44+taper],[-210,50+taper,56+taper,0,-12],[-136,56+taper,62+taper,0,-13],[-68,53+taper,56+taper,0,-3],[-38,52+taper,58+taper],[12,52+taper,56+taper],[44,34,39],[53,0,0]],trouser);
 if(active){
   lower.rings([[-363,43,53],[-330,49,58,0,0,C],[-320,57,62,0,0,C],[-303,64,67],[-265,65,71,0,-8],[-192,70,78,0,-12],[-101,77,81,0,-12],[-89,68,71,0,-12],[-78,61,63,0,-10]],trouser);
   lower.cable([[s*69,-95,0],[s*67,-241,0],[s*58,-290,0]],4,lace)
 }else{
   const t=dress?-77:coat?-33:0;
   lower.rings([[-388,42+W,50+W],[-332,43+W,51+W],[-273,49+W,58+W,0,-7],[-205+t*.42,59+W,65+W,0,-13],[-159+t,64+W,69+W,0,-13],[-142+t,63+W,67+W,0,-13],[-142+t,48+W,52+W,0,-13]],boot);
   lower.rings([[-173+t,65+W,70+W,0,-13],[-166+t,66+W,71+W,0,-13,trim],[-143+t,66+W,71+W,0,-13,trim],[-137+t,66+W,71+W,0,-13]],G);
   if(!lod){
     gem(lower,0,-208+t*.57,55+W,16,37,8,trim,G);
     lower.cable([[0,-252,54+W],[0,-311,52+W],[0,-355,55+W]],3,trim)
   }
 }
 const w=o.body?5:0;
 foot.rings([[-90,0,0,0,43],[-89,47+w,106,0,49],[-82,52+w,111,0,49],[-70,53+w,113,0,49,active?snow:night],[-63,53+w,114,0,49,C],[-51,52+w,112,0,49,boot],[-39,51+w,108,0,48,boot],[-17,46+w,79,0,23,boot],[16,44+w,53,0,1,boot],[37,34+w,41,0,-4,boot]],ink,foot.n,(p,a,t)=>{
   p[2]+=4; p[0]*=1+.115*cos(a)-.05*cos(2*a);
   p[0]+=s*.045*Math.max(0,p[2]);
   p[1]+=smooth(101,161,p[2])*9;
   return p
 });
 if(!lod){
   foot.cable([[0,7,62],[0,-21,112],[0,-37,148]],2.65,trim);
   for(let i=0;i<4;i++)foot.cable([[-24,-7-i*7,81+i*13],[0,-5-i*7,87+i*13],[24,-7-i*7,81+i*13]],1.66,active?C:G)
 }
}
// Solid round-shouldered acoustic guitar. The bridge, frets and hand targets
// use the same instrument-local axes so the gesture survives torso movement.
function guitar(parent,mat,C,lod){
 const group=joint(parent,-128,1038,215), b=new Part(10);
 group.rotation.z=.275;
 const lacquer='#974837',soundboard='#f5b973';
 const shell=[[-249,0],[-242,60],[-220,118],[-184,166],[-118,189],[-69,182],[-16,148],[17,129],[43,122],[70,128],[111,149],[145,148],[191,126],[216,91],[239,47],[245,0]];
 const rim=shell.concat(shell.slice(1,-1).reverse().map(([x,y])=>[x,-y]));
 b.grid(rim.length,5,(u,t,i,j)=>{
   const [x,y]=rim[i],w=[.01,1,1,1,.976,.01][j];
   return [x*w,y*w,[-48,-47,42,46,48,48][j],[lacquer,lak,lak,gold,soundboard,soundboard][j]]
 },true);
 function plate(x,y,w,h,d,col){b.patch([[x-w,y-h,d],[x-w,y+h,d],[x+w,y+h,d],[x+w,y-h,d]],col)}
 for(const [r,d,c] of [[65,49,lak],[58,50,gold],[54,51,ink],[52,52,pearl],[49,53,'#1e1623']])b.ball(46,0,d,r,r,1,c,36,4);
 plate(-106,0,18,65,53,lak);plate(-106,0,3,44,55,pearl);
 const side=lod<2?8:4;
 b.cable([[163,0,28],[257,0,28],[552,0,28],[606,0,28,39],[671,0,28,40]],31,lak,side);
 plate(361,0,208,31,59,ink);plate(622,0,64,37,69,lak);
 for(let i=0;i<16;i++){
   const x=567-415*(1-pow(.945,i))/(1-pow(.945,15));
   plate(x,0,1.42,31,61,gold);
   if(i%3===1)b.ball(x+14,0,62,4,4,2,pearl,6,4)
 }
 gem(b,655,0,73,15,20,3,gold,C);
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)b.ball(595+i*26,46*s,26,7,14,6,gold,6,4)
 }
 if(lod<2){
   for(let i=0;i<6;i++)b.cable([[-106,i*12-30,58],[570,i*8-20,66]],.96,pearl,4);
   b.cable(rim.concat([rim[0]]).map(([x,y])=>[x*.984,y*.984,47]),2.8,pearl,5);
 }
 b.install(group,mat);return group;
}
const lak='#542f30',down=v(0,-1,0);
function reach(a,e,dest,pole,L=331){
 const A=-e.position.y;L+=246*(A/279-1);const aim=dest.sub(a.position),d=clamp(aim.length(),abs(A-L)+.1,A+L-.1);
 aim.normalize();
 const z=(A*A-L*L+d*d)/(2*d);
 pole.addScaledVector(aim,-pole.dot(aim)).normalize();
 const elbow=pole.multiplyScalar(sqrt(Math.max(0,A*A-z*z))).addScaledVector(aim,z);
 const wrist=aim.multiplyScalar(d).sub(elbow);
 a.quaternion.setFromUnitVectors(down,elbow.normalize());
 e.quaternion.setFromUnitVectors(down,wrist.normalize()).premultiply(a.quaternion.clone().invert())
}

// Analytic motion tracks in metres at the root and millimetres on the skeleton.
// A track is a pure function of absolute time: the editor can scrub in either
// direction without advancing any of the live game's locomotion integrators.
export const motionClips=[
 {id:'idle',name:'呼吸',duration:4},
 {id:'walk',name:'步行',duration:1.2},
 {id:'run',name:'奔跑',duration:.8},
 {id:'wave',name:'挥手',duration:3},
 {id:'dance',name:'舞步',duration:4},
 {id:'sit',name:'坐姿',duration:4},
 {id:'play',name:'弹奏',duration:4},
 {id:'bow',name:'鞠躬',duration:3},
 {id:'cheer',name:'欢呼',duration:3.2},
 {id:'pose',name:'定格',duration:4},
];
const clipById=new Map(motionClips.map(clip=>[clip.id,clip]));
const toeAxis=v(1,0,0),rollAxis=v(0,0,1);
// The foot centre is constrained to an explicit target, independent of
// pelvis pitch and side sway. Solve in the sagittal plane after roll.
function plant({l,k,ankle},x,drop,z=0,lift=0,toe=0){
 const h=797-drop-lift, vertical=Math.hypot(x,h);
 const d=clamp(Math.hypot(z,vertical),120,796.998);
 const A=-k.position.y,B=-ankle.position.y;const thigh=-Math.atan2(z,vertical)-Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1));
 const shin=Math.acos(clamp((d*d-A*A-B*B)/(2*A*B),-1,1));
 const roll=Math.atan2(x,h);
 l.rotation.set(thigh,0,roll,'ZXY');k.rotation.x=shin;
 ankle.quaternion.setFromAxisAngle(toeAxis,-thigh-shin).multiply(tmpRot.setFromAxisAngle(rollAxis,-roll)).multiply(tmpRot.setFromAxisAngle(toeAxis,toe))
}
const tmpRot=new T.Quaternion(),hipOffset=new T.Vector3();
// All contours use joint-local millimetres and the same rest lengths as the rig.
const ivory='#f3e5bd',jointTone='#c4baa3',rust='#aa3f3e',red='#d76153',fiber='#f49476',tendon='#ebc5a2'
function anatomyHead(p,o,L){
 const W=1+.08*unit(o.face),J=1+.14*unit(o.jaw)
 if(L===1){
   p.ball(0,35,-20,91*W,97,103,ivory,28,20)
   p.rings([[-81,20,13,0,56],[-73,39,19,0,53],[-49,45,23,0,50],[-28,73*W,30,0,42],[8,80*W,32,0,44],[34,66,32,0,37]],ivory)
   for(const s of [-1,1]){
    p.ball(s*36,-7,73,28,23,14,'#544943')
    p.cable([[s*73,-16,4,11],[s*63*J,-72,6,14],[s*31*J,-103,49,12],[0,-108,61,12]],12,ivory,10)
    p.cable([[s*63,-28,49],[s*43,-34,74],[s*24,-28,76]],6,ivory,9)
    p.ball(s*8,-42,77,8,15,8,'#625044')
   }
   for(let i=-4;i<=4;i++)p.ball(i*7,-76,74-i*i*.45,3.8,8,4,'#fff7df',9)
 }else{
   p.ball(0,22,-13,98*W,117,109,rust,26,18)
   p.ball(0,-46,19,78*J,73,68,red)
   for(const s of [-1,1]){
    p.ball(39*s,-8,83,34,22,12,'#833437')
    p.ball(39*s,-8,94,20,11,6,tendon)
    p.ball(32*s,45,82,30,41,11,red)
    p.ball(71*s,-45,38,18,42,29,rust)
    for(let i=0;i<4;i++)p.cable([[s*(67-i*5),-22,66],[s*(35-i*3),-65,84]],3.2,i%2?rust:fiber)
   }
   p.ball(0,-72,82,29,11,8,rust);p.ball(0,-39,91,10,23,12,fiber)
 }
}
function trunk(p,o,L){
 const sh=171+o.body*24
 if(L===1){
  p.cable([[0,877,-35],[0,1140,-33],[0,1390,-47],[0,1510,-39],[0,1605,-20]],12,jointTone,12)
  for(let i=0;i<=28;i++){
    const y=882+i*24,z=-45+18*sin(i*.37)
    p.ball(0,y,z,23-i*.32,11,21,ivory,12)
    p.ball(0,y,-25+18*sin(i*.37),13,13,15,jointTone,10)
  }
  p.cable([[0,1365,86],[0,1270,100],[0,1160,89]],13,ivory,10)
  for(let s of [-1,1]){
   p.cable([[0,1360,86,11],[s*71,1381,68,13],[s*sh,1362,0,14]],12,ivory,10)
   p.ball(s*94,1317,-66,54,78,12,jointTone)
   p.cable([[0,915,-37,27],[s*107,983,-16,42],[s*89,886,2,40],[s*47,845,56,18],[0,853,66,13]],20,ivory,14)
   for(let i=0;i<10;i++){
    const w=84+58*sin(.25+i*.27),y=1354-23*i
    p.cable(Array.from({length:16},(_,k)=>{
     const a=k/15*(i<7?3.09:2.78-(i-7)*.22)
     return [s*(14+w*sin(a)),y-43*sin(a)-i*2*k/15,6-(72+17*sin(i*.31))*cos(a),6.5]
    }),6,ivory,9)
   }
  }
 }else if(L===2){
   p.rings([[823,84,63],[913,129,83],[1085,97,65],[1211,132,84],[1352,157,79],[1397,69,53],[1540,46,43],[1587,30,30]],rust)
   for(const s of [-1,1]){
     p.cable([[s*12,1342,61,20],[s*54,1432,12,16],[s*58,1520,-4,10]],17,red,10)
     p.ball(s*150,1325,2,61,55,63,rust);p.ball(s*88,1296,65,83,65,42,red)
     p.ball(s*83,1280,-61,73,125,39,rust)
     p.ball(s*69,903,-50,77,93,65,red)
     for(let j=0;j<4;j++){
      p.ball(s*38,1203-j*63,76-j*3,36,31,18,j%2?rust:red)
      p.cable([[s*113,1225-j*54,13,27],[s*72,1164-j*54,53,20]],19,red,10)
     }
     for(let j=0;j<6;j++)p.cable([[s*14,1340-j*15,89],[s*78,1340-j*16,107],[s*156,1334-j*7,69]],2,fiber)
     p.cable([[s*8,930,82],[s*95,1010,61],[s*136,1120,7]],6,tendon)
   }
 }else{
   const K=o.skin
   p.rings([[793,0,0],[811,99,70],[862,142,98],[924,148,101],[1008,130,94],[1080,117,85],[1145,126,89],[1240,154,107],[1310,sh-9,110],[1368,sh,84],[1395,sh*.85,67],[1432,63,54],[1460,48,49],[1548,48,49,0,-6],[1560,0,0]],K,36)
   for(let s of [-1,1])p.ball(s*(sh-34),1351,0,62,48,67,K);for(let s of [-1,1])p.cable([[s*16,1360,88],[s*65,1376,80],[s*128,1386,55]],3,shade(K,.90))
 }
}
function limbParts(u,d,t,f,foot,hand,o,s,L){
 const K=o.skin
 if(L===1){
   for(const [p,h,r] of [[u,279,13],[d,246,9],[t,433,22],[f,364,15]]){
    const pair=p===d||p===f
    for(const j of pair?[-1,1]:[0]){
     const x=j*r
     p.cable([[x,0,0,r*1.4],[x,-47,0,r],[x,-h*.62,5,r*.8],[x,-h+30,0,r*1.1],[x,-h,0,r*1.4]],r,ivory,12)
    }
    p.ball(0,0,0,r*1.8,r*1.75,r*1.8,ivory)
    p.ball(0,-h,0,r*1.7,r*1.4,r*1.5,jointTone)
   }
   t.ball(0,-433,31,25,27,16,ivory)
 }else if(L===2){
   d.ball(0,-6,0,30,40,32,rust);u.ball(0,-33,0,62,75,61,red)
   u.ball(0,-158,-16,39,126,34,rust)
   d.ball(0,-94,0,39,110,42,red)
   for(let j=-1;j<=1;j++){
    d.cable([[j*18,-24,13,13],[j*20,-85,32,14],[j*7,-231,10,4]],9,j===0?fiber:rust)
    t.cable([[j*33,0,14,31],[j*45,-140,35,36],[j*38,-267,36,30],[j*12,-423,21,12]],22,j?rust:red,12)
    f.cable([[j*15,0,5,17],[j*22,-103,-22,30],[j*18,-178,-14,25],[j*10,-355,-20,9]],21,j?red:rust,12)
    t.ball(j*35,-179,-34,38,201,43,red)
   }
   t.ball(0,-420,19,46,43,39,tendon)
   f.cable([[0,-5,26,28],[0,-235,22,17],[0,-365,21,14]],18,tendon,12)
   d.cable([[0,-152,0,27],[0,-254,0,18]],19,tendon)
 }else{
   for(const [p,rows] of [
    [u,armProfile],
    [d,[[-256,19],[-202,22],[-92,38],[-52,42],[0,34],[19,0]]],
    [t,legProfile],
    [f,[[-375,22],[-294,28],[-187,41],[-102,52],[-42,44],[0,45],[16,34],[26,0]]]
   ])p.rings(rows.map(([y,w])=>[y,w,w*1.1]),K,20)
 }
 const col=L===1?ivory:L===2?tendon:K
 hand.ball(0,-38,0,17,53,33,col)
 hand.cable([[0,-23,21],[-s*11,-66,51],[-s*13,-87,56]],8,col)
 for(let j=0;j<4;j++)hand.cable([[0,-59,j*14-21],[0,-105,j*15-22],[s*-7,-137+abs(j-1)*8,j*16-24,4]],6.3,col,8)
 foot.ball(0,-41,0,37,49,47,col)
 foot.ball(0,-62,63,45,28,98,col)
 for(let i=-2;i<=2;i++)foot.ball(i*17,-72,148-i*s*3,9,14,21,col,9)
}

function embodiment(o){
 const [brow,open,smile,tilt]=[[0,0,0,0],[-6,-12,-5,0],[-13,-14,-16,20],[6,3,22,-8],[-9,-28,3,-12],[13,19,12,4]][o.demeanor]
 const u=unit(o.warmth),r=unit(o.vitality)
 o.skin=css(tint(tint(o.skin,u>0?'#ff964a':'#87afef',abs(u)*.28),r>0?'#e76d6d':'#c1c4d4',abs(r)*.20))
 o.cheek=clamp(o.cheek+unit(o.tissue)*22,0,100);o.blushAmt=clamp(o.blushAmt+r*32,0,100)
 for(const [k,n] of Object.entries({brow,eyeOpen:open,smile,tilt}))o[k]=clamp(o[k]+n,0,100)
 return o
}
export function makeAvatar(look=defaultLook,lod=0,layer=0){
 if(look.form)return generateBeast({...defaultLook,...look},lod);
 const o=embodiment(resolveFace({...defaultLook,...look})),root=new T.Group(),axis=joint(root),body=joint(axis),head=joint(body,0,1635,0);
 axis.scale.set(.001*widthOf(o),.001*scaleOf(o),.001);
 const blink={value:0,eyeBase:.6-(17-unit(o.eyeLevel)*6)/375};
 const cloth={value:new T.Vector2(0,0)},map=paintFace(o,lod,lod===0),skin=painter(map,blink),mat=painter(null,null,false,cloth);
 const detail=[20,10,6][lod], ornaments=new Part(detail),coat=new Part(detail);
 const internal=layer===1||layer===2
 const bulk=1+.17*unit(o.muscle)+(layer===2?0:.12*unit(o.tissue)),jointWidth=1+.16*unit(o.shoulder),pelvis=1+.17*unit(o.hip),armLen=1+.105*unit(o.arms)
 const thigh=433+unit(o.femur)*43,shin=797-thigh
 head.scale.setScalar(1+.13*unit(o.cranium))
 if(internal)anatomyHead(ornaments,o,layer)
 else sculpt(head,o,lod,skin,ornaments);
 const breeze={value:0},silk=painter(null,breeze,true);
 if(layer){ornaments.uv=[]}else if(lod===2)distantHair(ornaments,o);
 else{coiffure(ornaments,o,lod);adorn(ornaments,o,lod)}
 while(ornaments.uv.length<ornaments.p.length/3*2)ornaments.uv.push(0,0);
 ornaments.install(head,layer?mat:silk);
 const skirt=layer?trunk(coat,o,layer):lod===2?distantOutfit(coat,o):wardrobe(coat,o,lod),parts=[[coat,body]];
 for(let i=0;i<coat.p.length;i+=3){
   const y=coat.p[i+1],bias=layer===1?0:bulk-1
   const waist=(layer===1?0:.18*unit(o.waist)+bias*.34)*exp(-(((y-1060)/123)**2))
   const chest=(.12*unit(o.thorax)+bias*.35)*exp(-(((y-1244)/118)**2))
   const hip=(pelvis-1)*smooth(1080,916,y)
   coat.p[i]*=1+waist+chest+hip+(jointWidth-1)*exp(-(((y-1368)/87)**2))
   coat.p[i+2]*=1+waist+chest+hip*.45
 }
 let seated=false;
 function drape(sit){
   if(skirt==null||sit===seated)return;
   seated=sit;
   const attr=jacket.geometry.attributes.position;
   for(let i=skirt;i<coat.p.length;i+=3){
     const x=coat.p[i],y=coat.p[i+1],z=coat.p[i+2],h=clamp((995-y)/255);
     const front=smooth(-88,87,z),fall=smooth(0,.41,h);
     const extra=Math.max(0,680-y);
     const seatZ=z+h*front*(143+.44*extra),seatY=mix(y,807+front*177-h*19-extra*.38,fall);
     attr.setXYZ(i/3,x,sit?seatY:y,sit?seatZ:z)
   }
   attr.needsUpdate=true;
   jacket.geometry.computeVertexNormals()
 }
 const bones=[-1,1].map(s=>{
   const a=joint(body,s*(171+o.body*24)*jointWidth,1362,0),e=joint(a,0,-279*armLen,0),l=joint(axis,s*76*pelvis,887,0),k=joint(l,0,-thigh,0),ankle=joint(k,0,-shin,0);
   const u=new Part(detail),d=new Part(detail),t=new Part(detail),f=new Part(detail),foot=new Part(detail);
   const wrist=joint(e,0,-246*armLen,0);
   let flex=null
   if(layer){
    const hand=new Part(detail)
    limbParts(u,d,t,f,foot,hand,o,s,layer)
    parts.push([hand,wrist])
    if(layer===2){
      const m=new Part(18)
      m.ball(0,0,0,37*bulk,114*armLen,35*bulk,red)
      for(let i=-2;i<=2;i++)m.cable([[i*4,96,15],[i*12,20,33-3*i*i],[i*3,-109,12]],1.5,fiber)
      flex=m.install(a,mat);flex.position.set(0,-152*armLen,21)
    }
   }else 
   if(lod===2)distantLimbs(u,d,t,f,foot,o);
   else{
     const hand=new Part(detail);arm(u,d,o,s,lod,hand);leg(t,f,foot,o,s,lod);
     for(let i=1;i<hand.p.length;i+=3)hand.p[i]+=246;
     parts.push([hand,wrist])
   }
   for(const [part,len] of [[u,armLen],[d,armLen],[t,thigh/433],[f,shin/364]]){
     for(let i=0;i<part.p.length;i+=3){
       part.p[i+1]*=len
       const girth=layer===1?1:bulk
       part.p[i]*=girth;part.p[i+2]*=girth
     }
   }
   parts.push([u,a],[d,e],[t,l],[f,k],[foot,ankle]);
   return {a,e,l,k,ankle,wrist,s,flex}
 });
 // Articulated appendages share the garment skeleton at all detail levels.
 const extensions=[];
 if(!layer&&o.lineage)for(const side of [-1,1]){
   const fin=o.lineage===1,base=joint(head,side*(fin?88:66),fin?4:85,fin?-8:-31);
   const q=new Part(detail),length=86+o.crest*1.12,segments=[10,7,4][lod];
   base.name=(fin?'TideFin':'GroveAntler')+(side===1?'_L':'_R');
   if(fin){
     const rays=[0,.32,.65,1].map(u=>[side*length*(1-.38*u),length*(.5-.85*u),-length*(.24+.36*u)]);
     for(let k=0;k<rays.length;k++){
       const tip=rays[k];
       q.cable([[0,0,0,6],[tip[0]*.62,tip[1]*.54,tip[2]*.74,4],tip.concat(1)],3,o.trim,segments);
       if(k)q.patch([[0,0,0,o.accent],rays[k-1].concat(o.streak),rays[k].concat(o.trim)],o.accent);
     }
     q.ball(side*19,0,0,13,16,12,o.trim,segments);
   }else{
     const point=(x,y,z,r,c)=>[side*x*length,y*length,z*length,r,c];
     q.cable([point(0,0,0,19,o.hair),point(.22,.32,-.15,15,o.hair),point(.29,.68,-.17,10,o.accent),point(.21,1,-.1,1,o.trim)],8,o.trim,segments);
     q.cable([point(.22,.32,-.15,12,o.hair),point(.49,.54,-.17,7,o.accent),point(.58,.81,-.09,1,o.trim)],5,o.trim,segments);
     q.ball(side*.29*length,.68*length,-.17*length,11,9,11,o.trim,segments);
   }
   extensions.push({base,side,length});parts.push([q,base]);
 }
 const jacket=assemble(axis,parts,mat);
 const coupling=attachCoupling(jacket,parts,bones,o,layer,lod);
 parts.length=0;
 const phase=o.gap*.21+o.cut*.51+o.body*.2;
 let lute=null,previousT=-1,lastX=0,lastZ=0,cycle=phase/τ,velocity=1.6,amount=0;
 const springs=secondary(o,bones,axis,body,head)
 let cachedClip
 function sample(seconds,clip='idle',release=0,inertia=true){
   const {id,duration}=clipById.get(clip?.id||clip)||motionClips[0];
   const f=((Number.isFinite(seconds)?seconds:0)/duration%1+1)%1;
   const frame={f,id,duration,release,inertia,probe:u=>update(u*duration,0,id,{f:u,dry:true})}
   if(inertia&&coupling.enabled&&cachedClip!==id){
     springs.solve(frame.probe(f),seconds,frame)
     cachedClip=id
   }
   update(f*duration,0,id,frame)
 }
 function update(t,walk=0,gesture='idle',frame=null){
   const sit=gesture==='sit',play=gesture==='play';
   if(!frame?.dry)drape(sit);
   if(play&&!lute){
      lute=guitar(body,mat,o.accent,lod);lute.traverse(part=>part.layers.mask=body.layers.mask)
   }
   if(lute)lute.visible=play&&!layer;
   let speed,run,f;
   if(frame){
     speed=+(gesture==='walk'||gesture==='run');run=+(gesture==='run');f=frame.f
   }else{
     const dt=clamp(t-previousT,0,.25),distance=Math.hypot(root.position.x-lastX,root.position.z-lastZ);
     if(walk&&dt>0)velocity=mix(velocity,clamp(distance/dt,.88,5.6),1-exp(-dt*14));
     amount=gesture==='idle'?mix(amount,clamp(walk),1-exp(-dt*22)):0;
     if(amount<.008)amount=0;
     speed=amount;run=smooth(1.65,4.25,velocity);
     if(speed)cycle=(cycle+clamp(velocity/(2*(.237+.112*run)/(.5-.206*run)),.80,2.56)*dt)%1;
     previousT=t;lastX=root.position.x;lastZ=root.position.z;
     f=cycle
   }
   const cycleAngle=f*τ,clock=frame?cycleAngle:t*1.55;
   const dance=+(gesture==='dance'),wave=+(gesture==='wave'||gesture==='waveLeft');
   const slow=frame?clock*2:t*4.1,pulse=frame?clock*4:t*8.2;
   const beat=cos(cycleAngle+.38*run),breath=sin(phase+(frame?clock:t*2.08)),left=gesture==='waveLeft'?1:-1;
   for(const {base,side} of extensions){
     const flex=o.lineage===1?.15:.042;
     base.rotation.z=side*flex*(breath+.8*speed*sin(clock)+.55*dance*cos(slow));
     base.rotation.y=side*flex*.55*cos(clock+phase);
   }
   const bow=gesture==='bow'?smooth(.05,.37,f)*(1-smooth(.56,.94,f)):0;
   const pose=gesture==='pose'?1:0;
   const cheer=gesture==='cheer'?(.935+.065*sin(pulse)):0;
   const salute=wave*(frame?.3+.7*smooth(0,.17,f)*(1-smooth(.83,1,f)):1);
   blink.value=frame?(speed?0:smooth(.037,.011,abs(f-.721))):smooth(.105,.042,abs((t+phase)%4.27-2.45));
   breeze.value=6*sin((frame?clock:t*1.8)+phase)+9*speed*sin(cycleAngle-.62)+17*dance*cos(slow-.4);
   head.rotation.set(.019*breath-.048*speed+.068*dance*sin(pulse)+bow*.23-.085*pose-.13*cheer,
     .047*sin((frame?clock:t*.86)+phase)+.08*sin(slow)*dance+.24*pose,
     .015*sin((frame?clock:t*.96)+phase)-salute*left*.11-.133*pose+.077*cheer);
   // Stance travels linearly, recovery clears the ground then eases into contact.
   const extent=(237+112*run)*speed*(.8+.004*o.stride);
   const stance=.5-.206*run,halfStep=f%.5;
   const activeT=Math.min(1,halfStep/stance),flight=halfStep<=stance?0:(halfStep-stance)/(.5-stance);
   const dip=extent*abs(1-2*activeT);
   const compress=797-sqrt(797*797-dip*dip)+speed*(8+run*9+run*34*(sin(activeT*Math.PI)**2)-run*89*(sin(flight*Math.PI)**2));
   const sway=.012*speed*sin(cycleAngle)+.068*dance*sin(slow)+.043*pose;
   const fall=compress+dance*(38+19*sin(pulse))+6*pose+cheer*(19+15*sin(pulse)) + (sit?(frame?380:818):1.75);
   axis.position.set(sway,-.001*scaleOf(o)*fall,0);
   body.rotation.set(.075*speed*(.52+run)+.035*dance+bow*.68-.035*cheer+.045*pose,
      beat*speed*.087+dance*.286*sin(slow)-pose*.256,
      .058*dance*cos(slow)+.014*speed*sin(cycleAngle)+pose*.083+cheer*.044*sin(slow));
   if(sit){head.rotation.x+=.08;body.rotation.y=.04*breath;body.rotation.x=.065}
   if(play){body.rotation.y=.06*sin(slow);head.rotation.x=.235+.055*sin(pulse);head.rotation.y=.28}
   const mood=o.demeanor
   if(!sit&&!play)body.rotation.x+=unit(o.bearing)*.12
   head.rotation.x+=[0,.075,.11,-.028,.14,-.055][mood]
   head.rotation.z+=[0,0,0,.085,-.12,.07*sin(clock)][mood]
   if(mood===5)head.rotation.y+=.10*sin(clock*2)
   hipOffset.set(0,887,0).applyQuaternion(body.quaternion);
   body.position.set(0,887+2.9*breath,0).sub(hipOffset);
   for(const bone of bones){
      const {a,e,k,l,ankle,wrist,s}=bone;
      const greet=s===left?salute:0;
      a.rotation.set((.34+.31*run)*speed*s*beat+.029-.48*greet-.39*dance-.12*dance*sin(slow)-bow*.64-.13*cheer,0,
        s*(.166+.015*breath+1.18*greet+.84*dance+.41*dance*s*sin(slow)+2.15*cheer));
      e.rotation.set(-.146-speed*(.18+.75*run)-.18*speed*Math.max(s*beat,0)-.25*greet-.43*dance-.21*cheer,0,
        s*(-.07+greet*(1.39+.25*sin(pulse))+dance*(.91+.24*cos(pulse))+.485*cheer));
      wrist.rotation.set(.056+.034*breath+.19*greet+.072*dance*sin(slow),s*(.16+1.13*greet+.54*cheer+.42*dance),
        s*(.023+greet*(.12+.33*sin(pulse-.31))+.24*dance*sin(slow+.37)+.09*cheer));
      if(pose){
        if(s<0)reach(a,e,v(-164,1004,81),v(-.93,.1,-.43),302)
        else reach(a,e,v(210,779,56),v(.7,-.61,-.44),312)
      }
      let side=s*(35+dance*67+pose*22)-sway*1000/widthOf(o),step=0,lift=0,toe=0;
      if(speed){
        const q=(f+(s>0?0:.5))%1,u=q<stance?0:(q-stance)/(1-stance);
        const rise=sin(u*Math.PI)**2;
        side=s*22-sway*1000/widthOf(o);
        step=extent*(q<stance?1-2*q/stance:2*smooth(0,1,u)-1);
        lift=rise*(109+166*run)*speed;
        toe=rise*(.331+.59*run)*speed
      }else if(dance){
        step=32*s;lift=47*pow(Math.max(0,-s*sin(slow)),2);
        toe=lift*.005
      }else if(pose)step=s*65;
      plant(bone,side,fall,step,lift,toe);
      if(sit){
        plant(bone,s*36,380,382)
        wrist.rotation.set(.042,-s*.82,.023*breath);
        reach(a,e,v(s*124,1011,318),v(s*.1,-1,-.74))
      }
      if(skirt!=null)cloth.value.setComponent(s>0?1:0,sit?0:-l.rotation.x*(o.style===3?1.96:1.28));
      if(play){
        wrist.rotation.set(.06,-.27*s,s>0?-.19:.135*sin(pulse*2))
        const hand=s>0?v(490+36*sin(slow),-19,48):v(28,51*sin(pulse*2),99+9*sin(pulse*2));
        hand.applyQuaternion(lute.quaternion).add(lute.position);
        reach(a,e,hand,s>0?v(.45,-1,-.31):v(-.84,-.24,-.12),s>0?324:334)
      }
   }
   const target=springs.targets(breath,breeze.value)
   if(frame?.dry)return target
   const sim=coupling.enabled&&(!frame||frame.inertia)?springs.solve(target,t,frame):null
   if(sim){
     breeze.value+=sim.hair
     if(skirt!=null&&!sit){cloth.value.x+=sim.swing*.009;cloth.value.y-=sim.swing*.009}
   }
   coupling.drive(breath,sim)
 }
 update(0);
 return {root,update,sample,coupling,rig:{axis,body,head,bones,extensions},dispose(){
   jacket.skeleton.dispose();root.traverse(x=>x.geometry?.dispose());mat.dispose();silk.dispose();skin.dispose();map.userData.irisMap?.dispose();map.dispose();root.removeFromParent()
 }}
}
