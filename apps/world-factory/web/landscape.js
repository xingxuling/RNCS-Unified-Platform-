/* Finite procedural landscape and WebGL presentation. World coordinates map to kernel cells;
   boundary features and architectural forms are presentation assets, not mathematical roots. */
(() => {
    'use strict';
    const TAU = Math.PI * 2, HALF = 90, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(v, b));
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), tint = (a, t) => a.map(x => x * t);
    const unit = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const sub = (a, b) => a.map((x, i) => x - b[i]);
    function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }; }
    class Mesh {
        constructor() { this.pages=[]; this.data = []; this.instances = []; }
        tri(a, b, c, color, mode = 0, up = false) { let normal = unit(cross(sub(b, a), sub(c, a))); if (up && normal[1] < 0)
            normal = normal.map(v => -v); for (const p of [a, b, c])
            this.data.push(...p, ...normal, ...color, mode, 0, 0); }
        card(a,b,c,d,kind,tile,color) {
            const normal=unit(cross(sub(b,a),sub(c,a)));
            const iu=tile%2*.5,iv=Math.floor(tile/2)*.5,lo=.005,hi=.495;
            for (const [p,u,v] of [[a,lo,lo],[b,hi,lo],[c,hi,hi],[a,lo,lo],[c,hi,hi],[d,lo,hi]]) {
                this.data.push(...p,...normal,...color,kind,iu+u,iv+v);
            }
        }
        ellipsoid(x,y,z,rx,ry,rz,col,sides=8,bands=5,kind=0){
            const point=(a,b)=>[x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(b),z+rz*Math.sin(a)*Math.cos(b)];
            for(let j=0;j<bands;j++)for(let i=0;i<sides;i++){
                const a=i*TAU/sides,b=(i+1)*TAU/sides,lo=-Math.PI/2+j*Math.PI/bands,hi=lo+Math.PI/bands;
                const A=point(a,lo),B=point(b,lo),C=point(b,hi),D=point(a,hi);
                const verts=j===0?[A,D,C]:j===bands-1?[A,C,B]:[A,D,C,A,C,B];
                for(const p of verts){const n=unit([(p[0]-x)/rx**2,(p[1]-y)/ry**2,(p[2]-z)/rz**2]);
                    this.data.push(...p,...n,...col,kind,0,0);}
            }
        }
        quad(a, b, c, d, col, mode = 0, up = false) { this.tri(a, b, c, col, mode, up); this.tri(a, c, d, col, mode, up); }
        cone(x, y, z, r1, r2, h, n, co, angle = 0, mode = 0, top = true) { let topRing = []; for (let i = 0; i < n; i++) {
            const t = angle + TAU * i / n, u = angle + TAU * (i + 1) / n, pt = (r, y0, t0) => [x + r * Math.cos(t0), y0, z + r * Math.sin(t0)];
            const a = pt(r1, y, t), b = pt(r1, y, u), c = pt(r2, y + h, u), d = pt(r2, y + h, t);
            this.quad(a, d, c, b, co, mode);
            topRing.push(d);
        } if (top && r2 > 0)
            for (let i = 1; i < n - 1; i++)
                this.tri(topRing[0], topRing[i], topRing[i + 1], co, mode, true); }
        rod(a, b, r, col, n = 6, mode = 0) { const direction = unit(sub(b, a)), first = unit(cross(direction, Math.abs(direction[1]) < .95 ? [0, 1, 0] : [1, 0, 0])), second = cross(direction, first); const pt = (p, t) => p.map((v, i) => v + r * (first[i] * Math.cos(t) + second[i] * Math.sin(t))); for (let i = 0; i < n; i++) {
            const t = TAU * i / n, u = TAU * (i + 1) / n;
            this.quad(pt(a, t), pt(a, u), pt(b, u), pt(b, t), col, mode);
        } }
        box(x, y, z, w, h, d, col, mode = 0) { const X = w / 2, Z = d / 2; const p = [[x - X, y, z - Z], [x + X, y, z - Z], [x + X, y, z + Z], [x - X, y, z + Z]].map(v => v), q = p.map(v => [v[0], v[1] + h, v[2]]); for (let i = 0; i < 4; i++) {
            let j = (i + 1) % 4;
            this.quad(p[i], q[i], q[j], p[j], col, mode);
        } this.quad(...q, col, mode, true); }
        lump(x, y, z, rx, ry, rz, col, rng, n = 7) { const rings = []; const skew = rng() * .5; for (let j = 0; j < 3; j++) {
            const ring = [];
            const a = [-.6, .05, .65][j], r = [.77, 1, .72][j];
            for (let i = 0; i < n; i++) {
                const t = TAU * (i + skew + j * .18) / n, rr = r * (.83 + rng() * .26);
                ring.push([x + rx * Math.cos(t) * rr, y + ry * (a + rng() * .22), z + rz * Math.sin(t) * rr]);
            }
            rings.push(ring);
        } for (let i = 0; i < n; i++) {
            let k = (i + 1) % n;
            this.tri([x, y - ry, z], rings[0][k], rings[0][i], col,5);
            for (let j = 0; j < 2; j++)
                this.quad(rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k], tint(col, .93 + rng() * .13),5);
            this.tri(rings[2][i], [x, y + ry, z], rings[2][k], col,5);
        } }
    }
    function shader(gl, type, src) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh)); return sh; }
    function program(gl, v, f) { const p = gl.createProgram(); gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(gl.getProgramInfoLog(p)); return p; }
    // One periodic noise tile serves the cloud layers, their projected shadows and the water.
    // Its four channels have independent correlation lengths; it is generated locally once.
    function makeAirTexture(gl) {
        const size=128, rgba=new Uint8Array(size*size*4), periods=[3,7,17,41];
        for(let channel=0;channel<periods.length;channel++){
            const period=periods[channel],values=new Float32Array(period*period),rng=random(743+channel*117);
            for(let i=0;i<values.length;i++)values[i]=rng();
            const sample=(x,y)=>values[(y%period)*period+x%period];
            for(let j=0;j<size;j++)for(let i=0;i<size;i++){
                const x=(i+.5)*period/size,y=(j+.5)*period/size;
                const ix=Math.floor(x),iy=Math.floor(y);
                const u=x-ix,v=y-iy,s=u*u*(3-2*u),t=v*v*(3-2*v);
                const row=lerp(sample(ix,iy),sample(ix+1,iy),s);
                const next=lerp(sample(ix,iy+1),sample(ix+1,iy+1),s);
                rgba[(j*size+i)*4+channel]=Math.round(255*lerp(row,next,t));
            }
        }
        const texture=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        return texture;
    }
    // Upper surfaces are projected onto a local elevation grid at upload. Two filtered
    // neighborhoods estimate nearby sky obstruction; thin overhangs remain approximations.
    const contactSize=128,contactMin=-14,contactSpan=80;
    function bakeContactHeights(vertices){
        const size=contactSize,scale=(size-1)/180,top=new Float32Array(size*size).fill(contactMin);
        const cover=(x,z,h)=>{const k=z*size+x;top[k]=Math.max(top[k],h);};
        for(let i=0;i<vertices.length;i+=36){
            const kind=vertices[i+9];
            if(kind===1||kind===2)continue;
            const ax=(vertices[i]+90)*scale,az=(vertices[i+2]+90)*scale,ay=vertices[i+1];
            const bx=(vertices[i+12]+90)*scale,bz=(vertices[i+14]+90)*scale,by=vertices[i+13];
            const cx=(vertices[i+24]+90)*scale,cz=(vertices[i+26]+90)*scale,cy=vertices[i+25];
            const xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xmax=Math.min(size-1,Math.floor(Math.max(ax,bx,cx)));
            const zmin=Math.max(0,Math.ceil(Math.min(az,bz,cz))),zmax=Math.min(size-1,Math.floor(Math.max(az,bz,cz)));
            const ex=bx-ax,ez=bz-az,fx=cx-ax,fz=cz-az,det=ex*fz-ez*fx;
            if(Math.abs(det)<.0001)continue;
            for(let z=zmin;z<=zmax;z++)for(let x=xmin;x<=xmax;x++){
                const px=x-ax,pz=z-az,u=(px*fz-pz*fx)/det,v=(ex*pz-ez*px)/det;
                if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)cover(x,z,ay+(by-ay)*u+(cy-ay)*v);
            }
        }
        const packed=new Uint8Array(size*size*4);
        const encode=h=>Math.round(clamp((h-contactMin)/contactSpan,0,1)*255);
        const average=(x,z,r)=>{
            let sum=0;
            for(let dz=-r;dz<=r;dz+=r)for(let dx=-r;dx<=r;dx+=r)
                sum+=top[clamp(z+dz,0,size-1)*size+clamp(x+dx,0,size-1)];
            return sum/9;
        };
        for(let z=0;z<size;z++)for(let x=0;x<size;x++){
            const i=z*size+x;
            packed[i*4]=encode(top[i]);packed[i*4+1]=encode(average(x,z,1));
            packed[i*4+2]=encode(average(x,z,4));packed[i*4+3]=255;
        }
        return packed;
    }
    const skyCommon = `
precision highp float;
uniform float orbital;
uniform vec3 skyTint,groundTint,eye;
uniform float mist,t;
uniform vec4 air;
uniform vec2 airOrigin;
uniform sampler2D airTex;
vec3 horizon();
vec3 sunDir(){return normalize(vec3(-.56,.28,-.79));}
vec2 cloudPlane(vec3 pos,vec3 ray){
    float altitude=82.;
    return (pos.xz+ray.xz*(altitude-pos.y)/max(ray.y,.032))*.00172+airOrigin+air.xy*t*.0014;
}
float vapor(vec2 uv){
    vec4 broad=texture2D(airTex,uv);
    vec4 warp=texture2D(airTex,uv*1.89+(broad.rg-.5)*.16);
    float mass=dot(broad,vec4(.57,.22,.105,.025))+.08*warp.b;
    return smoothstep(.59-air.z*.22,.74-air.z*.19,mass);
}
vec3 scatterClouds(vec3 base,vec3 ray,float sunAngle){
    vec2 chart=cloudPlane(eye,ray);
    float mass=vapor(chart);
    float sunward=vapor(chart+sunDir().xz*.026);
    float cover=mass*smoothstep(.012,.095,ray.y);
    float silver=clamp((mass-sunward)*1.9,0.,1.);
    vec3 shadow=mix(vec3(.48,.55,.61),horizon(),.30);
    vec3 lit=mix(vec3(.85,.88,.88),vec3(1.,.85,.64),pow(sunAngle,4.));
    vec3 body=mix(shadow,lit,clamp(.87-.68*sunward+.33*silver,0.,1.));
    return mix(base,body,cover*.91)+silver*cover*pow(sunAngle,6.)*vec3(.27,.20,.12);
}
float rand2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.54);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rand2(i),rand2(i+vec2(1,0)),f.x),mix(rand2(i+vec2(0,1)),rand2(i+vec2(1,1)),f.x),f.y);}
vec3 horizon(){return mix(vec3(.72,.766,.738), vec3(.335,.398,.543),orbital);}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 zen=mix(vec3(.274,.502,.676),vec3(.040,.086,.176),orbital);
 vec3 base=mix(horizon(),zen,pow(smoothstep(0.,.91,h),.69));float glow=max(dot(d,sunDir()),0.);
 base+=mix(vec3(.26,.124,.035),vec3(.13,.18,.22),orbital)*pow(glow,9.);
 if(orbital<.5){base+=vec3(.55,.29,.095)*pow(glow,28.);base+=vec3(.95,.73,.46)*smoothstep(.99972,.99995,glow);}
 else {float stars=step(.997,rand2(floor(d.xy*820.+d.z*93.)));base+=vec3(.58,.70,.74)*stars*smoothstep(.06,.44,h);vec3 pd=normalize(vec3(-.48,.31,-.67));float v=dot(d,pd);if(v>.992){vec3 ex=normalize(cross(pd,vec3(0,1,0)));vec3 ey=normalize(cross(ex,pd));vec2 uv=vec2(dot(d,ex),dot(d,ey))/.126;float nz=sqrt(max(0.,1.-dot(uv,uv)));float bands=.50+.22*sin(uv.y*19.+uv.x*4.+nz*2.)+.09*sin(uv.y*38.+uv.x*9.5+nz*3.);float light=clamp(dot(normalize(vec3(uv,nz)),normalize(vec3(-.5,.55,.60))),0.,1.);base=mix(vec3(.373,.334,.447),vec3(.91,.70,.55),bands)*(.55+.55*light);}vec3 ax=normalize(vec3(.14,.95,-.30));float band=abs(dot(d-pd,ax));if(v>.965&&v<.9928)base+=vec3(.42,.48,.49)*(1.-smoothstep(.001,.005,band));}
 return scatterClouds(base,d,glow);}`;
    const skyV = 'attribute vec2 p;varying vec2 ndc;void main(){ndc=p;gl_Position=vec4(p,1.,1.);}';
    const skyF = skyCommon + `varying vec2 ndc;uniform vec3 forward,right,up;uniform vec2 lens;void main(){gl_FragColor=vec4(sky(normalize(forward+ndc.x*lens.x*right+ndc.y*lens.y*up))*skyTint,1.);}`;
    const lightBasis = `const vec3 ld=vec3(-.5564,.2782,-.7848);const vec3 lu=vec3(-.8158,0.,.5782);const vec3 lv=vec3(.1609,.9605,.2270);vec3 shadowSpace(vec3 p){return vec3(dot(p,lu)/119.,dot(p,lv)/119.,-dot(p,ld)/175.);}`;
    const depthV = 'precision highp float;attribute vec3 p;attribute vec2 texCoord;attribute float mode;varying vec2 tex;varying float kind;' + lightBasis + 'void main(){gl_Position=vec4(shadowSpace(p),1.);tex=texCoord;kind=mode;}';
    const depthF = 'precision highp float;varying vec2 tex;varying float kind;uniform sampler2D leafTex;void main(){if(kind>10.5 && texture2D(leafTex,tex).a<.31)discard;float v=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}';
    const mainV = `precision highp float;attribute vec3 p,n,c;attribute vec2 texCoord;attribute float mode;uniform vec3 eye,forward,right,up;uniform vec2 lens;uniform vec4 transform,air;uniform float t;uniform vec2 turn,actuator;varying vec3 world,norm,col;varying vec2 tex;varying float kind,depth;
attribute vec4 poseB,poseC,poseD;uniform vec3 poseWeights;
vec3 readNormal(float octValue){
 vec2 v=vec2(floor(octValue/4096.),mod(octValue,4096.))/2047.5-1.;
 vec3 q=vec3(v,1.-abs(v.x)-abs(v.y));
 if(q.z<0.)q.xy=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);
 return normalize(q);
}
vec3 rotateY(vec3 a){return vec3(turn.x*a.x+turn.y*a.z,a.y,-turn.y*a.x+turn.x*a.z);}
void main(){
 vec3 pos=p,normal=n;
 if(poseWeights.x>=0.){
   pos=mix(p,poseB.xyz,poseWeights.x);normal=mix(n,readNormal(poseB.w),poseWeights.x);
   if(poseWeights.z>0.){
     pos=mix(pos,mix(poseC.xyz,poseD.xyz,poseWeights.y),poseWeights.z);
     normal=mix(normal,mix(readNormal(poseC.w),readNormal(poseD.w),poseWeights.y),poseWeights.z);
   }
 }
 world=rotateY(pos)*transform.w+transform.xyz;
 if(mode< -2.5)world.y+=transform.w*texCoord.x*actuator.y*sin(actuator.x+texCoord.y);
 if(mode>10.5){
    float tip=fract(texCoord.y*2.);
    float gust=sin(dot(world.xz,vec2(.21,.14))-t*1.7)+.35*sin(world.y*1.8-t*3.1);
    world.xz+=tip*tip*air.xy*gust*(.045+.08*air.w);
 }
 vec3 d=world-eye;float z=dot(d,forward);gl_Position=vec4(dot(d,right)/lens.x,dot(d,up)/lens.y,1.001*z-.44,z);norm=rotateY(normal);col=c;kind=mode;tex=texCoord;depth=z;}`;
    const mainF = skyCommon + lightBasis + `varying vec3 world,norm,col;varying vec2 tex;varying float kind,depth;uniform float reflPass;uniform vec2 viewport;uniform sampler2D fieldTex,shadowTex,materialTex,leafTex,reflectionTex,reliefTex,contactTex;
float shadowTap(vec3 s,vec2 off,float slope){vec2 px=texture2D(shadowTex,s.xy+off/1024.).rg;return step(s.z-.0024-.0018*slope,px.r+px.g/255.);}
float visibility(vec3 wp,float slope){vec3 s=shadowSpace(wp)*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;return .25*(shadowTap(s,vec2(-.52,-.52),slope)+shadowTap(s,vec2(.52,-.52),slope)+shadowTap(s,vec2(-.52,.52),slope)+shadowTap(s,vec2(.52,.52),slope));}
vec3 tile(vec2 q,vec2 cell){return texture2D(materialTex,cell*.5+.004+.492*fract(q)).rgb;}
vec3 triplanar(vec3 p,vec3 n,vec2 cell){vec3 a=pow(abs(n),vec3(6.));a/=max(.001,a.x+a.y+a.z);return tile(p.zy,cell)*a.x+tile(p.xz,cell)*a.y+tile(p.xy,cell)*a.z;}
vec3 microSurface(vec3 p,vec3 n,vec2 cell,out float roughness){
 vec3 a=abs(n);vec2 uv=a.y>=max(a.x,a.z)?p.xz:(a.x>a.z?p.zy:p.xy);
 vec3 sampleValue=texture2D(reliefTex,cell*.5+.004+.492*fract(uv)).rgb;
 vec2 slope=sampleValue.xy-.5;roughness=sampleValue.z;
 vec3 bend=a.y>=max(a.x,a.z)?vec3(slope.x,0.,slope.y):(a.x>a.z?vec3(0.,slope.y,slope.x):vec3(slope,0.));
 return normalize(n-.72*(bend-n*dot(n,bend)));
}
void main(){
 if(reflPass>.5 && (world.y<.04 || (kind>.5&&kind<1.5)))discard;
 vec3 normal=normalize(norm),light=sunDir(),eyeDir=normalize(eye-world);vec3 base=col;float roughness=.88;
 float lit=max(dot(normal,light),0.),vis=visibility(world,1.-lit);
 vec2 uv=clamp(world.xz/180.+.5,0.,1.);vec3 field=texture2D(fieldTex,uv).rgb;float f=field.r;
 vec2 slopeField=field.gb*2.-1.;
 float cloud=vapor(cloudPlane(world,light));
 vis*=1.-.48*cloud;
 if(kind>3.5&&kind<5.5){
    bool cliff=kind>4.5;vec3 texel=triplanar(world*(cliff?.052:.31),normal,cliff?vec2(0,1):vec2(0));
    float g=dot(texel,vec3(.26,.60,.14)),micro=noise(world.xz*.79+world.y*.31);
    base=cliff?mix(col*(.55+.65*g),vec3(.38,.41,.37)*(.55+.60*g),.22):col*(.59+.73*g+.12*micro);
    if(cliff){
        vec2 rockUv=vec2(world.x+world.z*.41,world.y+world.x*.18-world.z*.12);
        vec4 fractures=texture2D(airTex,rockUv*.014+airOrigin);
        float bedding=fract(rockUv.y*.26+fractures.g*2.9+.38*sin(rockUv.x*.22+fractures.r*5.));
        float seams=1.-smoothstep(.03,.18,min(bedding,1.-bedding));
        float face=1.-smoothstep(.35,.94,normal.y);
        vec4 flutes=texture2D(airTex,vec2(rockUv.x*.045,world.y*.0033)+airOrigin+fractures.bg*.043);
        float gully=smoothstep(.32,.72,.71*flutes.g+.29*flutes.b)*face;
        base=mix(base,base*vec3(.53,.63,.71),face*seams*(.16+.47*fractures.g)+gully*.28);
        base*=.61+.56*fractures.r+.27*fractures.b;
        base=mix(base,vec3(.36,.43,.31)*mix(.65,1.05,fractures.b),
            smoothstep(.46,.92,normal.y)*clamp(f*.55+.15*(1.-seams),0.,.56));
        normal=normalize(normal+vec3(.11,-.13,.07)*face*(fractures.b-.5));
    }
    base*=groundTint;
    normal=microSurface(world*(cliff?.052:.31),normal,cliff?vec2(0,1):vec2(0),roughness);
    float damp=smoothstep(.32,.72,f)*smoothstep(.08,.94,normal.y);
    base*=mix(vec3(1.),vec3(.76,.86,.84),damp);
    roughness=mix(roughness,.26,damp*.68);
    base+=mix(vec3(.022,.069,.035),vec3(.02,.055,.1),orbital)*f;
 } else if(kind>2.5&&kind<3.5){
    vec3 gravel=tile(world.xz*.80,vec2(0.));
    vec4 sediment=texture2D(airTex,world.xz*.041+airOrigin);
    float pebbles=texture2D(airTex,world.xz*.29+sediment.gb*.032).a;
    base=col*(.60+.70*dot(gravel,vec3(.30,.56,.14))+.20*sediment.g);
    base=mix(base,vec3(.51,.52,.48),smoothstep(.78,.97,pebbles)*.58);
    base*=mix(vec3(1.),vec3(.72,.76,.77),smoothstep(.48,.81,f)*.73);
    normal=microSurface(world*.80,normal,vec2(0.),roughness);
 } else if(kind>5.5&&kind<9.5){
    vec2 cell=kind<6.5?vec2(1,0):kind<7.5?vec2(0,1):kind<8.5?vec2(1,1):vec2(0,1);
    vec3 tcol=triplanar(world*(kind<6.5?.33:.48),normal,cell);
    base*=.55+.83*tcol;
    normal=microSurface(world*(kind<6.5?.33:.48),normal,cell,roughness);
    if(kind>8.5){float row=abs(fract((abs(normal.x)>.5?world.z:world.x)*3.9)-.5)*2.;base*=.74+.29*sin(row*2.4); }
 } else if(kind>10.5){
    vec4 leaf=texture2D(leafTex,tex);if(leaf.a<.31)discard;
    base=(leaf.rgb*.94+vec3(.046,.078,.047))*col*mix(vec3(1.),groundTint,.55);lit=.53+.47*abs(dot(normal,light));
    base+=leaf.rgb*vec3(.43,.26,.08)*pow(max(0.,dot(-eyeDir,light)),3.)*vis;
 }
 if(kind<10.5)lit=max(dot(normal,light),0.);
 float hemi=.5+.5*normal.y;vec3 ambient=mix(vec3(.29,.37,.44),vec3(.57,.65,.70),hemi)*mix(vec3(1.),skyTint,.5);
 vec3 ceiling=texture2D(contactTex,(uv*127.+.5)/128.).rgb*80.-14.-world.y;
 vec3 obstruct=clamp((ceiling-vec3(.55,.72,1.00))/vec3(2.8,3.8,6.),0.,1.);
 float shelter=dot(obstruct,vec3(.34,.46,.20))*(1.-smoothstep(86.,90.,max(abs(world.x),abs(world.z))));
 ambient*=mix(vec3(1.),vec3(.53,.57,.61),shelter);
 vec3 color=base*(ambient+vec3(.91,.69,.43)*(.16+.84*lit)*(.16+.84*vis));
 if(kind>9.5&&kind<10.5){
    vec3 makeup=texture2D(leafTex,tex).rgb;
    color=makeup*mix(col,color,.38);
 }
 if(kind< -1.5){
    float facing=abs(dot(normal,eyeDir)),rim=pow(1.-facing,2.3);
    float glint=pow(max(0.,abs(dot(normal,normalize(light+eyeDir)))),28.);
    color+=vis*(.24*glint+.12*rim)*mix(col.bgr,vec3(.85,.92,1.),.48);
    if(kind< -2.5)color+=col*(.14*abs(dot(normal,light))+.2*rim);
 }
 if(kind>3.5&&kind<9.5)color+=vis*(1.-roughness)*.3*pow(max(0.,dot(normal,normalize(light+eyeDir))),mix(90.,10.,roughness))*vec3(1.,.85,.66);
 if(kind>.5&&kind<1.5){
    vec2 q=world.xz,wind=normalize(air.xy+vec2(.001,0.)+slopeField*.82);
    wind=normalize(wind+.25*vec2(tex.y,0.));
    vec2 crosswind=vec2(-wind.y,wind.x);
    vec2 chart=vec2(dot(q,wind),dot(q,crosswind));
    vec4 ripples=texture2D(airTex,chart*vec2(.047,.024)+vec2(-t*.019,0.)+airOrigin);
    vec2 deriv=wind*cos(chart.x*1.22+2.1*ripples.g-t*.85)*.045;
    deriv+=crosswind*sin(chart.y*2.6+2.4*ripples.b+t*.71)*.033;
    deriv+=(ripples.ba-.5)*(.065+.12*air.w);
    vec3 N=normalize(vec3(-deriv.x,1.,-deriv.y));float fres=.12+.85*pow(1.-clamp(dot(N,eyeDir),0.,1.),3.1);
    vec2 off=deriv*.038/(.70+.006*depth);
    vec3 reflected=texture2D(reflectionTex,clamp(gl_FragCoord.xy/viewport+off,vec2(.002),vec2(.998))).rgb;
    color=mix(vec3(.047,.243,.259)*(.77+.23*vis)+f*vec3(.025,.076,.055),reflected,fres);
    color+=vec3(.23,.32,.29)*tex.x*smoothstep(.41,.86,ripples.g);
    color+=vec3(1.,.81,.51)*pow(max(dot(reflect(-light,N),eyeDir),0.),170.)*.57*vis;
    color+=vec3(.12,.21,.20)*smoothstep(.18,.65,length(slopeField))*.25*ripples.a;
 }
 if(kind>1.5&&kind<2.5){color=col*(1.04+.12*sin(t*1.8+world.y*.4));}
 float fog=1.-exp(-max(0.,depth-16.)*mix(.003,.010,mist));
 vec3 haze=mix(horizon(),vec3(.89,.774,.60),max(0.,dot(-eyeDir,light))*.40*(1.-orbital))*skyTint;
 color=mix(color,haze,min(.94,fog));gl_FragColor=vec4(clamp(color,0.,1.),1.);}`;
    function createRenderer(canvas) {
        const gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
        if (!gl)
            throw Error('当前浏览器未提供 WebGL 设备；请开启图形加速后重新打开。');
        const sk = program(gl, skyV, skyF), pr = program(gl, mainV, mainF), depthProg = program(gl, depthV, depthF), depthPos = gl.getAttribLocation(depthProg, 'p');
        const quad = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const fieldTex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fieldTex);
        for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
            gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
        for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
        const shadowTex = gl.createTexture(), shadowFb = gl.createFramebuffer(), depthBuf = gl.createRenderbuffer();
        gl.bindTexture(gl.TEXTURE_2D, shadowTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
            gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
        for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
            gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadowTex, 0);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuf);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 1024, 1024);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuf);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
            throw Error('设备无法创建世界光照缓冲。');
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        let renderScale = 1;
        const attrs = {};
        for (const n of ['p', 'n', 'c', 'mode','texCoord'])
            attrs[n] = gl.getAttribLocation(pr, n);
        const skyPos = gl.getAttribLocation(sk, 'p');
        const uniforms = p => Object.fromEntries(['eye', 'forward', 'right', 'up', 'lens', 'orbital', 't','air','airTex','airOrigin','skyTint','groundTint','mist','viewport','turn','transform','reflPass','materialTex','reliefTex','leafTex','reflectionTex','fieldTex','shadowTex','contactTex'].map(n => [n, gl.getUniformLocation(p, n)])), su = uniforms(sk), u = uniforms(pr);
        const dynamic = gl.createBuffer();
        const airTex=makeAirTexture(gl);
        const contactTex=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,contactTex);
        for(const parameter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,parameter,gl.LINEAR);
        for(const parameter of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,parameter,gl.CLAMP_TO_EDGE);
        const leafTex=gl.createTexture(),materialTex=gl.createTexture(),reliefTex=gl.createTexture(),reflectionTex=gl.createTexture();
        const reflectionFb=gl.createFramebuffer(),reflectionDepth=gl.createRenderbuffer();
        const reflectedSize=512;
        gl.bindTexture(gl.TEXTURE_2D,reflectionTex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,reflectedSize,reflectedSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        for (const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
        for (const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER,reflectionFb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,reflectionTex,0);
        gl.bindRenderbuffer(gl.RENDERBUFFER,reflectionDepth);
        gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,reflectedSize,reflectedSize);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,reflectionDepth);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Reflection framebuffer incomplete');
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        const frameCache=new Map();
        // The foliage pass has finished when character faces reuse unit 3.
        const faces=new Map();
        function bindPortrait(canvas){
            gl.activeTexture(gl.TEXTURE3);
            if(!canvas){gl.bindTexture(gl.TEXTURE_2D,leafTex);return;}
            if(faces.has(canvas)){gl.bindTexture(gl.TEXTURE_2D,faces.get(canvas));return;}
            if(faces.size>=12){
                const oldest=faces.keys().next().value;
                gl.deleteTexture(faces.get(oldest));faces.delete(oldest);
            }
            const texture=gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D,texture);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
            faces.set(canvas,texture);
        }
        const poseAttributes=['poseB','poseC','poseD'].map(name=>gl.getAttribLocation(pr,name));
        const poseWeights=gl.getUniformLocation(pr,'poseWeights');
        const motionStats={draws:0,interpolated:0,crossfades:0,peerDraws:0,peerCrossfades:0,peakBufferBytes:0};
        function bindFrame(frame){
            let buffer=frameCache.get(frame);
            if(buffer)frameCache.delete(frame);
            else{
                while(frameCache.size && frameBytes+frame.byteLength>48*1024*1024){
                    const oldest=frameCache.keys().next().value;
                    gl.deleteBuffer(frameCache.get(oldest));frameBytes-=oldest.byteLength;frameCache.delete(oldest);
                }
                buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
                gl.bufferData(gl.ARRAY_BUFFER,frame,gl.STATIC_DRAW);frameBytes+=frame.byteLength;
                motionStats.peakBufferBytes=Math.max(motionStats.peakBufferBytes,frameBytes);
            }
            frameCache.set(frame,buffer);
            return buffer;
        }
        function stationaryGeometry(){
            gl.uniform3f(poseWeights,-1,0,0);
            for(const loc of poseAttributes)gl.disableVertexAttribArray(loc);
        }
        const actuator=gl.getUniformLocation(pr,'actuator');
        let frameBytes=0;
        let texturesReady=0,shadowDirty=true,reflectedAt=-Infinity,reflectionPose=null,reflectedAir=null;
        function loadTexture(texture,source,color) {
            gl.bindTexture(gl.TEXTURE_2D,texture);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(color));
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
            if(!source)return;
            const img=new Image();
            img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
                gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
                texturesReady++;shadowDirty=true;reflectedAt=-Infinity;};
            img.src=source;
        }
        loadTexture(leafTex,globalThis.RNCSArtAtlas?.leaves,[87,127,77,255]);
        loadTexture(materialTex,globalThis.RNCSArtAtlas?.material,[150,149,137,255]);
        loadTexture(reliefTex,globalThis.RNCSArtAtlas?.relief,[128,128,210,255]);
        let lastDynamic = null, dynamicCount = 0;
        let fixed = null, count = 0, rgba, size, lastTick = -1, lastWorld=null;
        let fieldMean=0,fieldRange=0,climateSeed=null,windAngle=0,airOrigin=[0,0];
        let air=[0,0,0,0];
        const multi=gl.getExtension('WEBGL_multi_draw');
        const starts=new Int32Array(2048),sizes=new Int32Array(2048);
        let clusters,levels=[],stream=null,previousEye=null;
        const pageBuffer=gl.createBuffer(),surfaceBuffer=gl.createBuffer();
        let surfaces;
        function writePage(offset,vertices,bytes){
            gl.bindBuffer(gl.ARRAY_BUFFER,pageBuffer);
            if(bytes)gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.DYNAMIC_DRAW);
            if(vertices.length)gl.bufferSubData(gl.ARRAY_BUFFER,offset,vertices);
        }
        const visibility={enabled:true,lod:true,main:null,mirror:null};
        function upload(mesh) {
            stream=null;previousEye=null;visibility.streaming=null;
            if (fixed)
                gl.deleteBuffer(fixed);
            fixed = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, fixed);
            const a = new Float32Array(mesh.data);
            const pack=multi&&globalThis.RNCSLevels?RNCSLevels.pack(mesh,a):{buffer:a,items:[]};
            levels=pack.items;
            visibility.bytes=pack.buffer.byteLength;
            visibility.extraBytes=pack.buffer.byteLength-a.byteLength;
            visibility.objects=levels.length;
            gl.bufferData(gl.ARRAY_BUFFER,pack.buffer,gl.STATIC_DRAW);
            clusters=globalThis.RNCSVisibility?.partition(a);
            surfaces=RNCSWorldPages.create(mesh.pages,(offset,v,bytes)=>{
                gl.bindBuffer(gl.ARRAY_BUFFER,surfaceBuffer);
                if(bytes)gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.DYNAMIC_DRAW);
                if(v.length)gl.bufferSubData(gl.ARRAY_BUFFER,offset,v);
            });
            visibility.surfaces=surfaces.stats;
            const contact=new Float32Array(a.length+surfaces.stats.rootVertices*12);
            contact.set(a);let offset=a.length;
            for(const page of mesh.pages){contact.set(page.base,offset);offset+=page.base.length;}
            const cover=bakeContactHeights(contact);
            gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,contactTex);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,contactSize,contactSize,0,gl.RGBA,gl.UNSIGNED_BYTE,cover);
            count = a.length / 12;
            lastTick = -1;
            shadowDirty=true;reflectedAt=-Infinity;reflectionPose=null;
            return (count+surfaces.stats.rootVertices)/3;
        }
        function bakeShadows() {
            gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
            gl.disable(gl.DITHER);
            gl.viewport(0, 0, 1024, 1024);
            gl.useProgram(depthProg);
            gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,leafTex);
            gl.uniform1i(gl.getUniformLocation(depthProg,'leafTex'),3);
            gl.enable(gl.DEPTH_TEST);
            gl.clearColor(1, 1, 1, 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            for (const idx of Object.values(attrs))
                gl.disableVertexAttribArray(idx);
            gl.enableVertexAttribArray(depthPos);
            gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
            gl.vertexAttribPointer(depthPos, 3, gl.FLOAT, false, 48, 0);
            const tex=gl.getAttribLocation(depthProg,'texCoord'),kind=gl.getAttribLocation(depthProg,'mode');
            gl.enableVertexAttribArray(tex);gl.vertexAttribPointer(tex,2,gl.FLOAT,false,48,40);
            gl.enableVertexAttribArray(kind);gl.vertexAttribPointer(kind,1,gl.FLOAT,false,48,36);
            gl.drawArrays(gl.TRIANGLES, 0, count);
            gl.bindBuffer(gl.ARRAY_BUFFER,surfaceBuffer);
            gl.vertexAttribPointer(depthPos,3,gl.FLOAT,false,48,0);
            gl.vertexAttribPointer(tex,2,gl.FLOAT,false,48,40);
            gl.vertexAttribPointer(kind,1,gl.FLOAT,false,48,36);
            gl.drawArrays(gl.TRIANGLES,0,surfaces.stats.rootVertices);
            gl.disableVertexAttribArray(tex);gl.disableVertexAttribArray(kind);
            gl.disableVertexAttribArray(depthPos);
            gl.enable(gl.DITHER);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
            shadowDirty=false;
        }
        function uploadField(w) { if (size !== w.size) {
            size = w.size;
            rgba = new Uint8Array(size * size * 4);
        }
        let sum=0,min=1,max=0;
        const compress=value=>Math.max(0,value)/(.22+Math.max(0,value));
        for (let i = 0; i < w.field.length; i++) {
            const x=i%size,y=Math.floor(i/size),f=compress(w.field[i]);
            const dx=compress(w.field[y*size+(x+1)%size])-compress(w.field[y*size+(x+size-1)%size]);
            const dz=compress(w.field[((y+1)%size)*size+x])-compress(w.field[((y+size-1)%size)*size+x]);
            rgba[4 * i] = Math.round(255 * f);
            rgba[4 * i + 1] = Math.round(127.5*(1+clamp(dx*2,-1,1)));
            rgba[4 * i + 2] = Math.round(127.5*(1+clamp(dz*2,-1,1)));
            rgba[4 * i + 3] = 255;
            sum+=f;min=Math.min(min,f);max=Math.max(max,f);
        }
        fieldMean=sum/w.field.length;fieldRange=max-min;
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fieldTex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
        lastTick=w.tick;lastWorld=w;
        }
        function drawMesh(buf, len, ranges=null) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [n, offset] of [['p', 0], ['n', 3], ['c', 6], ['mode', 9],['texCoord',10]]) {
            gl.enableVertexAttribArray(attrs[n]);
            gl.vertexAttribPointer(attrs[n], n === 'mode' ? 1 : n==='texCoord'?2:3, gl.FLOAT, false, 48, offset * 4);
        }
            if(!ranges)gl.drawArrays(gl.TRIANGLES,0,len);
            else if(multi&&ranges.length>1&&ranges.length<=starts.length){
                for(let i=0;i<ranges.length;i++){
                    starts[i]=ranges[i].start;
                    sizes[i]=ranges[i].end-ranges[i].start;
                }
                multi.multiDrawArraysWEBGL(gl.TRIANGLES,starts,0,sizes,0,ranges.length);
            }
            else for(const range of ranges)gl.drawArrays(gl.TRIANGLES,range.start,range.end-range.start);
        }
        function draw(cam, land, w, now, dyn) {
            const pixel = renderScale * Math.min(devicePixelRatio || 1, 1.5, 1440 / Math.max(1, canvas.clientWidth));
            const width = Math.max(1, Math.round(canvas.clientWidth * pixel)), height = Math.max(1, Math.round(canvas.clientHeight * pixel));
            if (width !== canvas.width || height !== canvas.height) {
                canvas.width = width;
                canvas.height = height;
                gl.viewport(0, 0, width, height);
            }
            const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
            const f = [sy * cp, sp, -cy * cp], r = [cy, 0, sy], v = cross(r, f), lens = [.56 * width / height, .56], eye = [cam.x, cam.y, cam.z], o = land.orbital ? 1 : 0;
            if(globalThis.RNCSStream&&!land.interior){
                if(!stream){
                    stream=RNCSStream.create(land,Mesh,writePage);
                    visibility.streaming=stream.stats;
                }
                const jumped=previousEye&&Math.hypot(eye[0]-previousEye[0],eye[2]-previousEye[2])>7.5;
                if(jumped){
                    for(const entry of levels)entry.state.fill(false);
                    reflectedAt=-Infinity;
                }
                previousEye=eye;
                stream.update(eye,jumped);
                surfaces.update(eye,height/(2*lens[1]),jumped);
                if(surfaces.stats.uploaded||jumped)reflectedAt=-Infinity;
                if(stream.stats.uploaded)reflectedAt=-Infinity;
            }
            if(w.tick!==lastTick||w!==lastWorld)uploadField(w);
            // The same normalized observables drive every generated world, including live snapshots.
            if(climateSeed!==land.seed){
                const rng=random(land.seed^0x8152a9f3);
                airOrigin=[rng(),rng()];windAngle=rng()*TAU;climateSeed=land.seed;
            }
            const signal=w.dynamics?.signals||{},law=w.engine.response||{};
            const value=(k,lo,hi)=>Number.isFinite(signal[k])?clamp(signal[k],lo,hi):0;
            const heading=windAngle+value('polarity',-1,1)*.73;
            const strength=.58+fieldRange*.47+value('activity',0,1)*.73;
            air=[Math.cos(heading)*strength+(law.driftX||0)*.52,Math.sin(heading)*strength+(law.driftY||0)*.52,
                clamp(.14+fieldMean*.65+.2*land.appearance.haze+.22*value('tension',0,1)-.22*value('scarcity',0,1),0,1),
                clamp(fieldRange*.61+.33*value('activity',0,1)+.2*value('tension',0,1),0,1)];
            gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,airTex);
            gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,contactTex);
            if(shadowDirty)bakeShadows();
            function renderPass(mirror) {
            const reflect=vec=>mirror?[vec[0],-vec[1],vec[2]]:vec;
            const view = loc => { gl.uniform3fv(loc.forward, reflect(f)); gl.uniform3fv(loc.right, reflect(r)); gl.uniform3fv(loc.up, reflect(v)); gl.uniform2fv(loc.lens, lens); gl.uniform1f(loc.orbital, o);
                gl.uniform3fv(loc.skyTint,land.appearance.skyTint);gl.uniform3fv(loc.groundTint,land.appearance.groundTint);gl.uniform1f(loc.mist,land.appearance.haze);
                gl.uniform3fv(loc.eye,reflect(eye));gl.uniform1f(loc.t,now);gl.uniform4fv(loc.air,air);
                gl.uniform2fv(loc.airOrigin,airOrigin);gl.uniform1i(loc.airTex,6); };
            gl.bindFramebuffer(gl.FRAMEBUFFER,mirror?reflectionFb:null);
            gl.viewport(0,0,mirror?reflectedSize:width,mirror?reflectedSize:height);
            gl.clearColor(.5, .65, .66, 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.useProgram(pr);
            view(u);
            gl.uniform3fv(u.eye, reflect(eye));
            stationaryGeometry();
            gl.uniform4f(u.transform,0,0,0,1);gl.uniform2f(u.turn,1,0);gl.uniform1f(u.reflPass,mirror?1:0);
            gl.uniform2f(u.viewport,width,height);
            gl.uniform1i(u.contactTex,7);
            gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,materialTex);gl.uniform1i(u.materialTex,2);
            gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,leafTex);gl.uniform1i(u.leafTex,3);
            gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mirror?materialTex:reflectionTex);gl.uniform1i(u.reflectionTex,4);
            gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,reliefTex);gl.uniform1i(u.reliefTex,5);
            gl.uniform1f(u.t, now);
            gl.uniform1i(u.fieldTex, 0);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, shadowTex);
            gl.uniform1i(u.shadowTex, 1);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, fieldTex);
            const api=globalThis.RNCSVisibility;
            const visible=visibility.enabled&&clusters?
                api.plan(clusters,api.planes(reflect(eye),reflect(f),reflect(r),reflect(v),lens),air):null;
            const selection=levels.length&&visibility.lod?
                RNCSLevels.ranges(levels,visible??[{start:0,end:count}],reflect(eye),lens,+mirror,starts.length):
                {ranges:visible,coarse:0};
            const ranges=selection.ranges;
            visibility[mirror?'mirror':'main']={coarse:selection.coarse,total:count/3,ranges:ranges?.length??1,calls:multi&&ranges?.length?1:(ranges?.length??1),
                submitted:ranges?ranges.reduce((sum,q)=>sum+q.end-q.start,0)/3:count/3};
            drawMesh(fixed,count,ranges);
            if(stream){
                const clip=visibility.enabled?api.planes(reflect(eye),reflect(f),reflect(r),reflect(v),lens):null;
                const pixels=(mirror?reflectedSize:height)/ (2*lens[1]);
                const solid=surfaces.select(clip,mirror);
                if(solid.length)drawMesh(surfaceBuffer,0,solid);
                const pages=stream.select(reflect(eye),clip,pixels,mirror?'mirror':'main');
                if(pages.length)drawMesh(pageBuffer,0,pages);
            }
            if (!mirror && dyn && dyn.data.length) {
                if (lastDynamic !== dyn) {
                    gl.bindBuffer(gl.ARRAY_BUFFER, dynamic);
                    const arr = new Float32Array(dyn.data);
                    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
                    lastDynamic = dyn;
                    dynamicCount = arr.length / 12;
                }
                drawMesh(dynamic, dynamicCount);
            }
            if(!mirror && dyn?.instances) for(const avatar of dyn.instances){
                bindPortrait(avatar.face);
                const pose=avatar.poseAt?.(now),frame=pose?.frame||avatar.frame,buf=bindFrame(frame);
                if(pose){
                    for(let i=0;i<poseAttributes.length;i++){
                        const attr=poseAttributes[i];
                        gl.bindBuffer(gl.ARRAY_BUFFER,bindFrame(pose.streams[i]));gl.enableVertexAttribArray(attr);
                        gl.vertexAttribPointer(attr,4,gl.FLOAT,false,16,0);
                    }
                    gl.uniform3fv(poseWeights,pose.weights);motionStats.draws++;
                    if(pose.weights[0]>.001&&pose.weights[0]<.999)motionStats.interpolated++;
                    if(pose.weights[2]>0)motionStats.crossfades++;
                    if(avatar.peer){motionStats.peerDraws++;if(pose.weights[2]>0)motionStats.peerCrossfades++;}
                }else stationaryGeometry();
                gl.uniform2f(actuator,avatar.phase||0,avatar.amplitude||0);
                const placement=pose?.placement||avatar;
                gl.uniform4f(u.transform,placement.x,placement.y,placement.z,avatar.scale);
                gl.uniform2f(u.turn,Math.cos(placement.yaw),Math.sin(placement.yaw));
                drawMesh(buf,frame.length/12);
            }
            stationaryGeometry();
            bindPortrait(null);
            // Opaque geometry rejects covered sky fragments before running atmospheric shading.
            gl.useProgram(sk);
            view(su);
            for (const idx of Object.values(attrs))
                gl.disableVertexAttribArray(idx);
            gl.bindBuffer(gl.ARRAY_BUFFER, quad);
            gl.enableVertexAttribArray(skyPos);
            gl.vertexAttribPointer(skyPos, 2, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.disableVertexAttribArray(skyPos);
            }
            const shifted=!reflectionPose||Math.hypot(cam.x-reflectionPose.x,cam.z-reflectionPose.z)>.12||
                Math.abs(cam.yaw-reflectionPose.yaw)+Math.abs(cam.pitch-reflectionPose.pitch)>.01;
            const cloudShift=!reflectedAir||Math.abs(air[2]-reflectedAir[2])>.105||
                Math.hypot(air[0]-reflectedAir[0],air[1]-reflectedAir[1])>.36;
            if(!o && (!Number.isFinite(reflectedAt)||cloudShift||(shifted&&now-reflectedAt>=.12)||now-reflectedAt>1.)){
                renderPass(true);reflectedAt=now;reflectionPose={...cam};reflectedAir=air;
            }
            renderPass(false);
        }
        return { upload, draw, gl, visibility, get scale() { return renderScale; },get materialAtlasesReady(){return texturesReady;},
            atmosphere(){return {wind:air.slice(0,2),coverage:air[2],gust:air[3],fieldMean,fieldRange};},
            motion(){return {...motionStats};},
            setScale(v) { renderScale = clamp(v, .60, 1); }, markField: () => { lastTick = -1; } };
    }
    const pineBark = rgb('#675840');
    function tree(m, x, y, z, s, rng, blossom) {
        const skew=rng()*TAU, height=(blossom?4.6:5.3)*s, bend=(rng()-.5)*s*.84;
        const tile=blossom?1:rng()<.19?2:0;
        m.rod([x,y-.12*s,z],[x+bend*.4,y+height*.54,z],s*.155,pineBark,6,6);
        m.rod([x+bend*.4,y+height*.54,z],[x+bend,y+height,z],s*.093,pineBark,5,6);
        const limbs=new Mesh();
        const layers=blossom?4:6;
        for(let tier=0;tier<layers;tier++) {
            const t=tier/(layers-1),count=blossom?5:7;
            for(let j=0;j<count;j++) {
                const angle=skew+TAU*j/count+tier*2.399+rng()*.32;
                const dx=Math.cos(angle),dz=Math.sin(angle),u=-dz,v=dx;
                const startX=x+bend*(.38+t*.58),startZ=z;
                const y0=y+height*(.34+.59*t)+s*(rng()-.5)*.18;
                const length=s*(blossom?1.5+.48*Math.sin(t*Math.PI):1.74*(1-.75*t))*(.85+.34*rng());
                const width=length*(blossom?.62:.515),rise=length*(tile===0?-.08:.40);
                const tipX=startX+dx*length,tipZ=startZ+dz*length;
                if(tier<3&&j%2===0)limbs.rod([startX,y0,startZ],[tipX,y0+rise,tipZ],.044*s,pineBark,4,6);
                const point=(f,w,up)=>[startX+dx*length*f+u*width*w,y0+rise*f+up*width,startZ+dz*length*f+v*width*w];
                const tone=.82+.28*rng(),col=[tone,tone*(blossom?.98:1.04),tone];
                m.card(point(0,-1,.24),point(1,-1,-.27),point(1,1,.49),point(0,1,.98),11,tile,col);
                if(blossom)m.card(point(.05,-.6,.88),point(1.04,-.6,.73),point(1.04,.64,-.65),point(.05,.64,-.36),11,tile,col);
            }
        }
        // Keep trunk and animated cards resident once. Branches form an optional tail.
        const trim=m.data.length/12;
        m.data.push(...limbs.data);
        return trim;
    }
    const stone = rgb('#a5a89b'), wood = rgb('#ab5038'), tile = rgb('#3e5657'), gold = rgb('#c79557');
    function pagoda(m, x, y, z, s, levels, rng) {
        m.box(x, y - .35 * s, z, 6.5 * s, .8 * s, 6.5 * s, stone,7);
        for(let j=0;j<4;j++)m.box(x,y-.18*s+j*.13*s,z+(3.84-j*.22)*s,2.85*s,.16*s,.84*s,stone,7);
        let base = y + .45 * s;
        for (let l = 0; l < levels; l++) {
            let k = s * (1 - .13 * l), h = 2.25 * k, span = 2.2 * k;
            const inner = levels === 1 ? .88 : 1.33;
            m.box(x, base, z, 2 * inner * k, h, 2 * inner * k, rgb(l % 2 ? '#dec094' : '#e7d1b5'),8);
            for (const a of [-1, 1])
                for (const b of [-1, 1])
                    m.cone(x + a * span, base, z + b * span, .16 * k,.137*k,h,8,wood,0,6);
            for (const a of [-1, 1]) {
                m.box(x, base + h * .91, z + a * span, 4.65 * k, .28 * k, .24 * k, wood);
                m.box(x + a * span, base + h * .91, z, .24 * k, .28 * k, 4.65 * k, wood);
                m.box(x, base + .35 * k, z + a * (inner * k + .025), .86 * k, 1.2 * k, .09 * k, wood);
                for(const side of [-1,1]) {
                    const sx=x+side*.89*k,sz=z+a*(inner+.06)*k;
                    m.box(sx,base+.72*k,sz,.59*k,.78*k,.06*k,rgb('#ffdba1'),2);
                    for(let j=-1;j<=1;j++)m.box(sx+j*.175*k,base+.70*k,sz+a*.043*k,.044*k,.82*k,.035*k,wood,6);
                    m.box(sx,base+1.05*k,sz+a*.043*k,.59*k,.058*k,.035*k,wood,6);
                    const lx=x+side*span,lz=z+a*span;
                    m.box(lx,base+h-.43*k,lz,.59*k,.16*k,.37*k,wood,6);
                    m.box(lx,base+h-.27*k,lz,.79*k,.15*k,.55*k,gold,6);
                    if(l===0){m.rod([lx,base+h-.4*k,lz+a*.26*k],[lx,base+h-.63*k,lz+a*.26*k],.022*k,gold,4);
                     m.cone(lx,base+h-1.01*k,lz+a*.26*k,.21*k,.24*k,.39*k,10,rgb('#e56a36'),0,2);}
                }
            }
            const R = 3.1 * k, top = 1.15 * k, b = base + h;
            for (let side = 0; side < 4; side++) {
                const pos = (u, rad, dy) => { const a = side * Math.PI / 2; return [x + (u * Math.cos(a) - rad * Math.sin(a)), b + dy, z + (u * Math.sin(a) + rad * Math.cos(a))]; };
                const eave=Array.from({length:7},(_,j)=>{
                    const u=j/3-1;
                    return pos(u*R,R,.46*k*Math.abs(u)**3);
                });
                RNCSCurve.sweep(m,eave,.075*k,gold,{steps:2,sides:5});
                for (let j = 0; j < 6; j++) {
                    let a = -1 + j / 3, c = a + 1 / 3;
                    const edge = t => .46 * k * Math.pow(Math.abs(t), 3), mid = t => .49 * k + .16 * k * t * t;
                    let a0 = pos(a * R, R, edge(a)), b0 = pos(c * R, R, edge(c)), a1 = pos(a * R * .73, R * .73, mid(a)), b1 = pos(c * R * .73, R * .73, mid(c)), a2 = pos(a * top, top, 1.42 * k), b2 = pos(c * top, top, 1.42 * k);
                    m.quad(a0, b0, b1, a1, tile, 9, true);
                    m.quad(a1, b1, b2, a2, tint(tile, 1.08), 9, true);

                    if (j % 2 === 0)
                        m.rod(a0, a1, .045 * k, tint(tile, 1.26), 4);
                }
            }
            m.box(x, b + 1.34 * k, z, top * 2, .2 * k, top * 2, tile);
            base = b + 1.50 * k;
        }
        m.cone(x, base, z, .6 * s, .09 * s, 1.1 * s, 8, tile);
        m.cone(x, base + 1.02 * s, z, .17 * s, 0, 1.13 * s, 6, gold);
    }
    function ring(m, x, y, z, r, width, col, mode = 0, tilt = 0) { const n = 30; const point = (i, rad) => { const a = i * TAU / n; return [x + Math.cos(a) * rad, y + Math.sin(a) * rad * Math.cos(tilt), z + Math.sin(a) * rad * Math.sin(tilt)]; }; for (let i = 0; i < n; i++) {
        m.quad(point(i, r), point(i + 1, r), point(i + 1, r - width), point(i, r - width), col, mode, true);
    } }
    function station(m, x, y, z, s, rng) { const base = rgb('#54646e'), ivory = rgb('#c4bfae'), cya = rgb('#76e6e3'), red = rgb('#b97f60'); m.cone(x, y - .4 * s, z, 3.5 * s, 3.2 * s, .9 * s, 8, base); m.cone(x, y + .5 * s, z, 2.8 * s, 2.5 * s, 2.6 * s, 8, ivory); m.cone(x, y + 2.4 * s, z, 2.7 * s, 2.75 * s, .65 * s, 8, base); m.cone(x, y + 3 * s, z, 2.55 * s, 1.3 * s, 1.2 * s, 8, ivory); m.cone(x, y + 4 * s, z, .26 * s, .09 * s, 3 * s, 6, red); for (let i = 0; i < 6; i++) {
        let a = i * Math.PI / 3;
        m.box(x + Math.sin(a) * 2.6 * s, y + 1.32 * s, z + Math.cos(a) * 2.6 * s, .48 * s, .22 * s, .48 * s, cya, 2);
    } ring(m, x, y + 6.2 * s, z, 1.25 * s, .16 * s, cya, 2, .35);
        for(const sign of [-1,1]){
            const sx=x+sign*4.45*s,sz=z-.63*s;
            m.rod([x+sign*2*s,y+1.1*s,z],[sx,y+1.55*s,sz],.17*s,base,7);
            m.rod([sx,y-.02*s,sz],[sx,y+1.55*s,sz],.12*s,base,6);
            for(let i=0;i<3;i++)for(let j=0;j<4;j++){
                const px=sx+(i-1)*.72*s,pz=sz+(j-1.5)*.68*s,py=y+1.62*s+(i-1)*.22*s;
                const w=.34*s,d=.32*s,up=.10*s;
                m.quad([px-w,py-up,pz-d],[px+w,py+up,pz-d],[px+w,py+up,pz+d],[px-w,py-up,pz+d],rgb(i%2?'#536780':'#394e68'),0,true);
            }
            for(let j=-1;j<=1;j++)m.box(x+sign*2.68*s,y+.89*s,z+j*.43*s,.10*s,.77*s,.12*s,red);
        }
        m.box(x,y+.55*s,z+2.58*s,1.4*s,1.7*s,.28*s,base,7);
        m.box(x,y+.81*s,z+2.79*s,.82*s,1.3*s,.16*s,rgb('#657c86'));
        m.box(x,y+1.63*s,z+2.91*s,.65*s,.14*s,.04*s,cya,2);
    }
    function build(world, seed, theme, region=null, scene=null, materialIntent=null) {
        const orb = theme === 'orbital', rng = random(seed ^ 0x91384232), phase = rng() * TAU, mesh = new Mesh(), n = world.size;
        const requested=scene||world.manifest?.scene||region?.scene||{};
        const coefficient=(name)=>Number.isFinite(requested[name])?clamp(requested[name],0,1):.5;
        const relief=coefficient('relief'),vegetation=coefficient('vegetation'),settlement=coefficient('settlement');
        const intent=materialIntent||world.manifest?.appearance||{};
        const tintVector=value=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite)?value.map(v=>clamp(v,0,2)):[1,1,1];
        const appearance={skyTint:tintVector(intent.skyTint),groundTint:tintVector(intent.groundTint),
            haze:Number.isFinite(intent.haze)?clamp(intent.haze,0,1):.5,
            structureMix:Number.isFinite(intent.structureMix)?clamp(intent.structureMix,0,1):(orb?1:0)};
        const boundRegion=region&&globalThis.RNCSRegions?.bindLaw&&!region.transport?
            globalThis.RNCSRegions.bindLaw(region,world.engine,requested):region;
        const shapeRng=random(seed^0x1a6d9a17);
        const terrain = (x, z) => { let gx = clamp((x / 180 + .5) * (n - 1), 0, n - 1), gz = clamp((z / 180 + .5) * (n - 1), 0, n - 1), i = Math.floor(gx), j = Math.floor(gz), v = (a, b) => world.height[Math.min(n - 1, b) * n + Math.min(n - 1, a)]; const t = gx - i, u = gz - j; return lerp(lerp(v(i, j), v(i + 1, j), t), lerp(v(i, j + 1), v(i + 1, j + 1), t), u); };
        const channel=world.habitat?.channel;
        const river = channel ? z=>{
            const u=clamp((z+88)/4,0,44),i=Math.min(43,Math.floor(u));
            return lerp(channel[i],channel[i+1],u-i);
        } : z => 10 + 12 * Math.sin(z * .037 + phase * .20) + 3.6 * Math.sin(z * .072 + phase * .2);
        const surface = (x, z) => {
            const k = terrain(x, z), base = (k - .47) * 6.6, dx = Math.abs(x - river(z));
            if (orb) {
                let a = Math.hypot((x + 8) * .9, (z + 13) * 1.2);
                return 3 + base + 2.7 * Math.sin(x * .062 + phase) * Math.cos(z * .053) - 3.2 * Math.exp(-Math.pow((a - 13) / 4, 2)) + 1.2 * Math.cos(x * .12 + z * .059 + phase);
            }
            const slope = clamp((dx - 5.4) / 12, 0, 1), coastal = slope * slope * (3 - 2 * slope);
            let hills = 1.95 + base + 2.3 * Math.sin(x * .043 + phase * .32) * Math.cos(z * .055) + 4.6 * Math.exp(-((x + 20) ** 2 + (z + 7) ** 2) / 490) + 2.6 * Math.exp(-((x - 26) ** 2 + (z - 47) ** 2) / 195);
            return lerp(-1.85 + .04 * base, Math.max(.4, hills), coastal);
        };
        const analytic=(x,z)=>{
            const base=surface(x,z);
            const local=base*(.73+.57*relief);
            if(!boundRegion||!globalThis.RNCSRegions?.blendHeight)return local;
            const waterZone=clamp((Math.abs(x-river(z))-6)/13,0,1);
            return globalThis.RNCSRegions.blendHeight(boundRegion,x,z,local,(region.rx||region.rz)?(.74*(orb?1:waterZone)):0);
        };
        const pick = globalThis.RNCSGeometry?.select?.({ height: analytic, extent: 90, errorGoal: .29, triangleBudget: 18000 });
        // Neighboring sectors share a 68-segment perimeter. Within this budget the full
        // tile uses the same lattice, so independently built edge triangles meet exactly.
        const res = boundRegion ? 68 : clamp(Math.floor(pick?.segments || 78), 24, 128), step = 180 / res, grid = new Float32Array((res + 1) * (res + 1));
        for (let j = 0; j <= res; j++)
            for (let i = 0; i <= res; i++)
                grid[j * (res + 1) + i] = analytic(-90 + i * step, -90 + j * step);
        const h = (x, z) => {
            const gx=clamp((x+90)*res/180,0,res),gz=clamp((z+90)*res/180,0,res);
            const i=Math.min(res-1,Math.floor(gx)),j=Math.min(res-1,Math.floor(gz)),u=gx-i,v=gz-j;
            const a=grid[j*(res+1)+i],b=grid[j*(res+1)+i+1],c=grid[(j+1)*(res+1)+i+1],d=grid[(j+1)*(res+1)+i];
            if(u===0)return lerp(a,d,v);
            if(u===1)return lerp(b,c,v);
            if(v===0)return lerp(a,b,u);
            if(v===1)return lerp(d,c,u);
            return u+v<=1?a+(b-a)*u+(d-a)*v:c+(d-c)*(1-u)+(b-c)*(1-v);
        };
        const earth = orb ? rgb('#928a83') : rgb('#86946b'), sand = orb ? rgb('#c4aa90') : rgb('#c3b18a'), mount = orb ? rgb('#81787c') : rgb('#788479'), kfield = (x, z) => clamp((terrain(x, z) - .2) * 1.3, 0, 1);
        for (let j = 0; j < res; j++)
            for (let i = 0; i < res; i++) {
                const x = i * step - 90, z = j * step - 90;
                const a = [x, h(x, z), z], b = [x + step, h(x + step, z), z], c = [x + step, h(x + step, z + step), z + step], d = [x, h(x, z + step), z + step];
                const elev = (a[1] + c[1]) * .5, co = tint(mix(sand, earth, orb ? .30 + .52 * kfield(x, z) : clamp((elev - .05) / 1.85, 0, 1)), .98 + rng() * .030);
                // The walking surface is unchanged. Shared gradients avoid a lighting seam per triangle.
                for(const v of [a,b,d,b,c,d]){
                    const n=unit([h(v[0]-step,v[2])-h(v[0]+step,v[2]),2*step,h(v[0],v[2]-step)-h(v[0],v[2]+step)]);
                    mesh.data.push(...v,...n,...co,4,0,0);
                }
            }
        RNCSWorldPages.terrain(mesh,res,seed);
        if(!orb)RNCSWorldPages.water(mesh,h,river);

        // Each band is a radial heightfield. Correlated noise carries ridges across adjacent facets.
        const ridgeBands = 3;
        for (let band=0;band<ridgeBands;band++){
            const radius=106+band*35,segments=384,rows=11;
            const ridgeColor=mix(orb?rgb('#676375'):rgb('#425f5e'),orb?rgb('#9990a0'):rgb('#73827e'),band*.26);
            const rowsOfPoints=[];
            for(let j=0;j<=rows;j++) {
                const t=j/rows,row=[];
                for(let i=0;i<segments;i++) {
                    const a=i*TAU/segments;
                    const p=phase+band*2.67;
                    const folded=a+.038*Math.sin(9*a+p)+.020*Math.sin(17*a-.61*p);
                    const rough=.48*Math.sin(7*folded+p)+.26*Math.sin(13*folded-1.8*p)+.18*Math.cos(21*folded+p);
                    const joint=1-Math.abs(Math.sin(24*folded+p*.78));
                    const spire=clamp(.46+.68*rough+joint*.28+.07*Math.cos(43*a-.4*p),.04,1.22);
                    const amplitude=(28+band*4)*(orb?.85:1.18)*(.66+relief*.8);
                    const fissure=.033*Math.sin(folded*53+.62*p)+.018*Math.sin(folded*87-p)+.011*Math.cos(folded*137+.86*p);
                    const top=6+band*7+amplitude*(spire+fissure);
                    // Buttresses and their connecting gullies taper upward from a common foot.
                    const foot=Math.sin(t*Math.PI),buttress=Math.pow(1-Math.abs(Math.sin(16*folded+.79*p+1.6*t)),2);
                    const r=radius-12+30*t+(2.1+6.7*foot)*Math.sin(9*folded+.57*p)+
                        3.3*Math.sin(5*a+t*1.2+p)+buttress*foot*7.8;
                    const height=-4+(top+4)*Math.sin(t*Math.PI*.50)+foot*(7.3*buttress-2.4+
                        2.1*Math.sin(27*a+p+5*t))+.86*Math.cos(39*a+10*t+p);
                    row.push([Math.cos(a)*r,height,Math.sin(a)*r]);
                }rowsOfPoints.push(row);
            }
            const vertices=rowsOfPoints.map((row,j)=>row.map((p,i)=>{
                const left=row[(i+segments-1)%segments],right=row[(i+1)%segments];
                const lo=rowsOfPoints[Math.max(0,j-1)][i],hi=rowsOfPoints[Math.min(rows,j+1)][i];
                const normal=unit(cross(sub(right,left),sub(hi,lo)));
                const n=normal[1]<0?normal.map(x=>-x):normal;
                const shade=.91+.063*Math.sin(i*TAU/segments*6+band)+.038*Math.sin(j*.61+i*TAU/segments*18);
                return [...p,...n,...tint(ridgeColor,shade),5,0,0];
            }));
            for(let j=0;j<rows;j++)for(let i=0;i<segments;i++){
                const k=(i+1)%segments,a=vertices[j][i],b=vertices[j][k],c=vertices[j+1][k],d=vertices[j+1][i];
                mesh.data.push(...a,...b,...c,...a,...c,...d);
            }
        }
        const landmarks = [], protectedSites = (world.habitat?.places||[]).map(p=>({x:p.x,z:p.z,r:3.15}));
        for(const gate of world.habitat?.gates||[])protectedSites.push({...gate,r:4.2});
        const auto=world.habitat?.schema==='rncs.settlement/1';
        const corridor=[];
        if(auto){
            const {roads,gates}=world.habitat;
            for(const {a,b,length} of roads)for(let i=1;i<length;i+=2)
                corridor.push({x:lerp(gates[a].x,gates[b].x,i/length),z:lerp(gates[a].z,gates[b].z,i/length),r:1.6});
            corridor.push({x:gates[0].x-2,z:gates[0].z+7,r:5});
            protectedSites.push(...corridor);
        }
        let templeCount=0,stationCount=0;
        const place = (x, z, s, l, name) => {
            if(corridor.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+3.55*s))return;
            if(world.habitat?.gates?.some(p=>Math.hypot(p.x-x,p.z-z)<4.5+3.55*s))return;
            if(world.habitat?.places.some(p=>Math.hypot(p.x-x,p.z-z)<3.15+3.55*s))return;
            const y = h(x, z); protectedSites.push({ x, z, y, s, r: 3.55 * s }); landmarks.push({ x, z, name });
            const begin=mesh.data.length;
            // A grounded retaining course follows the actual collision surface on each side.
            const footprint=3.23*s,topY=y+.09*s;
            for(let side=0;side<4;side++){
                const a=side*Math.PI/2,point=u=>[x+Math.cos(a)*u-Math.sin(a)*footprint,z+Math.sin(a)*u+Math.cos(a)*footprint];
                for(let k=0;k<6;k++){
                    const [ax,az]=point(footprint*(2*k/6-1)),[bx,bz]=point(footprint*(2*(k+1)/6-1));
                    const loA=Math.min(topY-.05,h(ax,az)-.15),loB=Math.min(topY-.05,h(bx,bz)-.15);
                    mesh.quad([ax,loA,az],[ax,topY,az],[bx,topY,bz],[bx,loB,bz],stone,7);
                }
            }
            if (shapeRng()<appearance.structureMix){stationCount++;
            station(mesh, x, y, z, s, rng);
        }else {templeCount++;
            pagoda(mesh, x, y, z, s, l, rng);}
            RNCSWorldPages.building(mesh,begin); };
        const delta = (rng() - .5) * 8;
        let vegetationCount=0;
        if (!orb) {
            place(-18 + delta, -13, 1.50, 4, '藏经阁');
            if(settlement>.19)place(-31 + delta, -19, 1.03, 2, '问道台');
            if(settlement>.10)place(-8 + delta, -7, .76, 1, '听松亭');
            if(settlement>.28)place(35, -29 + delta, 1.12, 3, '望川楼');
            if(settlement>.33)place(36, 8 + delta, .75, 1, '东渡');
            for (let i = 0; i < Math.round(settlement*14); i++) {
                let x = -39 + rng() * 25, z = -34 + rng() * 15;
                if (!protectedSites.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 3))
                    place(x, z, .6 + rng() * .25, 1, '山舍');
            }
            const z = 12 + delta * .4, rx = river(z), span=channel?18:13, a = rx - span, b = rx + span, segments = 24, y0 = Math.max(h(a, z), .4), y1 = Math.max(h(b, z), .4), walk = t => lerp(y0, y1, t) + 2.4 * Math.sin(t * Math.PI) + (channel ? .09 : .68);
            for (let i = 0; i < segments; i++) {
                let t = i / segments, u = (i + 1) / segments, x = lerp(a, b, t), xx = lerp(a, b, u), y = walk(t), yy = walk(u);
                mesh.quad([x, y, z - 1.4], [xx, yy, z - 1.4], [xx, yy, z + 1.4], [x, y, z + 1.4], rgb('#9a8266'), 0, true);
                for (const sign of [-1, 1]) {

                    if (i % 3 === 0) {
                        mesh.box(x, y, z + sign * 1.38, .19, .99, .19, wood);
                        mesh.box(x, y + .99, z + sign * 1.38, .27, .12, .27, gold);
                    }
                }
            }
            for(const sign of [-1,1]){
                const railZ=z+sign*1.38;
                const line=(h,offset=0)=>Array.from({length:9},(_,j)=>{
                    const t=j/8;
                    return [lerp(a,b,t),walk(t)+h,railZ+sign*offset];
                });
                RNCSCurve.sweep(mesh,line(.76),.086,wood,{steps:4,sides:8,mode:6});
                RNCSCurve.sweep(mesh,line(.32),.046,gold,{steps:4});
                RNCSCurve.sweep(mesh,line(-.19),.18,wood,{steps:4,sides:8,mode:6});
                for(let j=0;j<=8;j++){
                    const x=lerp(a,b,j/8),y=walk(j/8);
                    if(j===8){
                        mesh.box(x,y,railZ,.19,.99,.19,wood);
                        mesh.box(x,y+.99,railZ,.27,.12,.27,gold);
                    }
                    if(j%2===0){
                        mesh.cone(x,y+1.11,railZ,.13,.15,.30,8,rgb('#ffc47b'),0,2);
                        mesh.cone(x,y+1.41,railZ,.23,.045,.14,8,tile);
                    }
                    if(j===8)continue;
                    const scallop=Array.from({length:5},(_,h)=>{
                        const t=(j+h/4)/8;
                        return [lerp(a,b,t),walk(t)+.72-.37*Math.sin(Math.PI*h/4),railZ];
                    });
                    RNCSCurve.sweep(mesh,scallop,.032,gold,{steps:2,sides:5});
                }
            }
            landmarks.push({ x: rx, z, name: '过云桥' });
            protectedSites.push({ x: rx, z, r: 7 });
            var bridge = { a, b, z, walk };
        }
        else {
            place(-17 + delta, -17, 1.6, 1, '观测阵列');
            if(settlement>.15)place(-30 + delta, -9, 1.1, 1, '中继站');
            if(settlement>.25)place(26, -19 + delta, 1.25, 1, '电离井');
            for(let i=0;i<Math.round(settlement*7);i++){
                const sx=-37+shapeRng()*49,sz=-44+shapeRng()*33;
                if(!protectedSites.some(p=>Math.hypot(p.x-sx,p.z-sz)<p.r+5))place(sx,sz,.58+shapeRng()*.38,1,'测量舱');
            }
            const x = 6 + delta, z = -28, y = h(x, z);
            ring(mesh, x, y + 8, z, 8, .75, rgb('#677b82'), 0, .18);
            ring(mesh, x, y + 8, z + .02, 7.45, .13, rgb('#81d6d7'), 2, .18);
            for (const d of [-1, 1])
                mesh.rod([x + d * 5, y, z], [x + d * 3, y + 2, z], .6, rgb('#6d797a'));
            landmarks.push({ x, z, name: '回旋环' });
        }
        if(region?.gates)for(const gate of region.gates){
            const x=gate.x,z=gate.z,y=h(x,z);
            mesh.cone(x+1.8,y,z,1.05,.72,.38,8,stone,0,7);
            mesh.cone(x+1.8,y+.35,z,.44,.34,2.6,6,orb?tile:stone,0,7);
            ring(mesh,x+1.8,y+3.28,z,.48,.058,orb?rgb('#7ee8ed'):gold,2);
            landmarks.push({x,z,name:gate.direction+' · '+(orb?'中继航标':'界碑')});
        }
        const blocked = (x, z) => protectedSites.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 1) || (bridge && Math.abs(bridge.z - z) < 2.3 && x > bridge.a - 1 && x < bridge.b + 1);
        for (let i = 0; i < Math.round(210 + vegetation*575); i++) {
            const x = (rng() - .5) * 175, z = (rng() - .5) * 175, y = h(x, z);
            const spawnX=39+delta*.25,spawnZ=43;
            const vx=x-spawnX,vz=z-spawnZ,depth=-.652*vx-.758*vz,side=.758*vx-.652*vz;
            const clearVista=depth>-.6&&depth<30&&Math.abs(side)<4.6;
            if (y < .50 || blocked(x, z) || Math.hypot(vx,vz)<7.6 || clearVista)
                continue;
            const v = rng();
            if (orb) {
                if (v < 1-.52*vegetation)
                    mesh.lump(x, y + .12, z, .4 + rng() * 1.3, .35 + rng(), .45 + rng() * 1.2, tint(mount, .78 + rng() * .28), rng, 5);
                else {
                    const s = .35 + rng();
                    mesh.cone(x, y, z, s * .34, s * .56, s * 1.6, 5, rgb('#697a85'), .3);
                    mesh.cone(x, y + s * 1.6, z, s * .56, 0, s * 1.5, 5, rgb('#9db7c1'), .3);
                }
            }
            else if (v < vegetation*.98+.21) {
                vegetationCount++;
                const blossom = v < .16, s = .56 + rng() * (blossom ? .69 : .9);
                const start=mesh.data.length/12;
                const trim=tree(mesh, x, y, z, s, rng, blossom);
                globalThis.RNCSLevels?.register(mesh,start,[],.11,trim);
            }
            else
                mesh.lump(x, y + .28, z, .7 + rng() * 1.2, .43 + rng() * .7, .74 + rng(), tint(mount, .84 + rng() * .22), rng, 5);
        }
        if (!orb) {
            const bladeCol = [rgb('#a4a474'), rgb('#76875b'), rgb('#bdac7a')];
            for (let i = 0; i < Math.round(430+vegetation*2450); i++) {
                const x = (rng() - .5) * 176, z = (rng() - .5) * 176, y = h(x, z);
                if (y < .18 || y > 13 || blocked(x, z))
                    continue;
                const nearWater = y < 1.05;
                for (let j = 0; j < (nearWater ? 5 : 3); j++) {
                    let xx = x + (rng() - .5) * .55, zz = z + (rng() - .5) * .55, yt = h(xx, zz) - .025, w = .04 + rng() * .06;
                    mesh.tri([xx - w, yt, zz], [xx + w, yt, zz + .04], [xx + w * .4, yt + (nearWater ? .48 : .23) + rng() * .27, zz + .08], bladeCol[(i + j) % 3], 0, true);
                }
            }
        }
        // Trail is projected onto the same triangles used for walking. Interrupt it at river crossings.
        const trail = (ax, az, bx, bz) => {
            const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz),segments=Math.ceil(length/1.5);
            const point=(t,side)=>{
                const envelope=Math.sin(Math.PI*t);
                const bend=envelope*.71*Math.sin(t*9.5+phase);
                const width=.79+envelope*(.15*Math.sin(t*31.+phase)+.12*Math.sin(t*47.-phase));
                const x=lerp(ax,bx,t)+(bend+side*width)*dz/length,z=lerp(az,bz,t)-(bend+side*width)*dx/length;
                return [x,h(x,z)+.095,z];
            };
            for(let i=0;i<segments;i++){
                const a=i/segments,b=(i+1)/segments;
                if(Math.min(point(a,0)[1],point(b,0)[1])>=.25){
                    RNCSWorldPages.road(mesh,point(a,-1),point(b,-1),point(b,1),point(a,1),orb?rgb('#a19380'):rgb('#b5a58a'),3);
                }
            }
        };
        const spawn = auto?{x:world.habitat.gates[0].x-2,z:world.habitat.gates[0].z+7,yaw:-.18,pitch:-.12}:channel?{x:world.habitat.gates[0].x-1,z:49,yaw:.12,pitch:-.13}:{ x: 39 + delta * .25, z: 43, yaw: -.71, pitch: -.095 };
        if (!orb && bridge && !channel) {
            for (let i = 0; i < 5; i++) {
                let u = (i + .35) / 5, x = lerp(spawn.x, bridge.b, u) + 1.3, z = lerp(spawn.z, bridge.z, u), y = h(x, z);
                if (y < .25)
                    continue;
                mesh.cone(x, y, z, .26, .21, .80, 5, stone);
                mesh.cone(x, y + .78, z, .34, .32, .22, 5, tile);
                mesh.box(x, y + .98, z, .42, .46, .42, rgb('#ecc47b'), 2);
                mesh.cone(x, y + 1.43, z, .43, .04, .32, 5, tile);
            }
        }
        if (bridge) {
            if(channel){
                const first=world.habitat.gates[0],last=world.habitat.gates.at(-1);
                trail(spawn.x,spawn.z,first.x,first.z);
                trail(last.x,last.z,bridge.b,bridge.z);
            }else trail(spawn.x, spawn.z, bridge.b + 1, bridge.z);
            trail(bridge.a - 1, bridge.z, -18 + delta, -13);
        }
        else
            trail(spawn.x, spawn.z, -17 + delta, -17);
        const floor = (x, z) => { let y = Math.max(orb ? -90 : -.34, h(x, z)); if (bridge && Math.abs(z - bridge.z) < 1.45 && x >= bridge.a && x <= bridge.b)
            y = Math.max(y, bridge.walk((x - bridge.a) / (bridge.b - bridge.a))); for (const site of protectedSites) {
            if (site.s && Math.max(Math.abs(x - site.x), Math.abs(z - site.z)) < 2.8 * site.s)
                y = Math.max(y, site.y + .5 * site.s);
        } return y; };
        const geometry=boundRegion?{...pick,...pick?.alternatives?.find(e=>e.segments===res),segments:res,perimeterPolicy:'shared-sector-grid'}:pick||{segments:res};
        return { orbital: orb, mesh, h, floor, bridge, spawn, landmarks, appearance, composition:{relief,vegetation,settlement,vegetationCount,templeCount,stationCount,structureCount:protectedSites.filter(s=>s.s).length,gateCount:region?.gates?.length||0,biome:orb?'arid':'wooded'}, geometry, res, grid, protectedSites, river, seed, theme };
    }
    function entity(m, x, y, z, scale, phase, orb, ecology, level, options={}) {
        const s = scale, walk = Math.sin(phase), dark = orb ? rgb('#405767') : rgb('#584858');
        if(!options.peer&&options.tier>=1){
            const n=options.tier===1?7:4;
            m.cone(x,y,z,.32*s,.19*s,1.34*s,n,orb?rgb('#9db7c1'):rgb('#8f5550'),0,6);
            m.ellipsoid(x,y+1.52*s,z,.21*s,.26*s,.21*s,rgb('#e7c9a4'),n,3);
            return;
        }
        if (ecology) {
            const coat = orb ? rgb('#a9b1af') : rgb('#a9865e');
            m.ellipsoid(x,y+.77*s,z,.25*s,.31*s,.53*s,coat);
            m.rod([x,y+.78*s,z-.34*s],[x,y+1.21*s,z-.5*s],.13*s,coat,7);
            m.ellipsoid(x,y+1.23*s,z-.56*s,.139*s,.18*s,.22*s,coat);
            m.ellipsoid(x,y+1.18*s,z-.73*s,.103*s,.087*s,.105*s,orb?rgb('#5fb4b9'):rgb('#5b5147'));
            for(const side of [-1,1]){
                m.rod([x+side*.075*s,y+1.36*s,z-.5*s],[x+side*.20*s,y+1.52*s,z-.46*s],.054*s,coat,5);
                m.ellipsoid(x+side*.13*s,y+1.27*s,z-.62*s,.021*s,.026*s,.029*s,orb?rgb('#81d9d7'):rgb('#342e27'),5,3,orb?2:0);
                if(!orb && Math.sin(x+z)>0){
                    const root=[x+side*.075*s,y+1.39*s,z-.5*s],top=[x+side*.18*s,y+1.70*s,z-.43*s];
                    m.rod(root,top,.024*s,rgb('#705238'),4);
                    m.rod([x+side*.13*s,y+1.55*s,z-.47*s],[x+side*.28*s,y+1.62*s,z-.54*s],.015*s,rgb('#705238'),4);
                }
            }
            for (let j = 0; j < 4; j++) {
                const a = (j % 2 - .5) * .28 * s, b = (Math.floor(j / 2) - .5) * .45 * s, step = walk * (j === 0 || j === 3 ? 1 : -1) * .12 * s;
                const knee=[x+a,y+.33*s,z+b+(j<2?.08:-.06)*s+step*.4],foot=[x+a,y+.056*s,z+b+step];
                m.rod([x+a,y+.64*s,z+b],knee,.062*s,coat,5);
                m.rod(knee,foot,.034*s,dark,5);
            }
            return;
        }
        const actors=globalThis.RNCSActorAssets;
        if(actors){
            const counter=options.peer?!!options.moving:true;
            const frame=actors.getFrame(orb,counter,phase/TAU);
            if(frame?.length){
                const poseAt=options.poseAt||(options.seconds===undefined?null:now=>{
                    const cycles=(phase+(now-options.seconds)*options.cadence)/TAU;
                    return actors.sample(orb,cycles,cycles,counter?1:0);
                });
                m.instances.push({frame,poseAt,peer:!!options.peer,x,y,z,scale,yaw:Number.isFinite(options.yaw)?-options.yaw:(phase*.03)});
                if(options.peer){
                    const c=options.color||rgb('#e2c879');
                    m.cone(x,y+1.98*scale,z,.082*scale,.02*scale,.16*scale,5,c,0,2);
                }
                return;
            }
        }
        for (const a of [-1, 1])
            m.rod([x + a * .15 * s, y + .7 * s, z], [x + a * .15 * s, y + .06 * s, z + .15 * s * walk * a], .093 * s, dark, 5);
        m.cone(x, y + .52 * s, z, .36 * s, .24 * s, .83 * s, 7, orb ? rgb('#d5ba96') : rgb(level ? '#a26459' : '#648a88'));
        m.cone(x, y + 1.35 * s, z, .20 * s, .16 * s, .32 * s, 7, rgb('#d5b392'));
        if (!orb)
            m.cone(x, y + 1.62 * s, z, .38 * s, 0, .25 * s, 7, rgb('#695749'));
        else
            m.cone(x, y + 1.56 * s, z, .20 * s, .15 * s, .22 * s, 7, rgb('#72bfc0'), 0, 2);
    }
    // The editor, thumbnail renderer and playable client share the same vertex generator.
    function authored(mesh,p,ground=0,seconds=0) {
        if (!p.visible) return;
        const i0=mesh.data.length, rng=random(1741);
        if(p.kind==='hall'||p.kind==='tower'){
            for(const x of [-2.9,2.9])for(const z of [-2.9,2.9])
                mesh.cone(x,-2.8,z,.22,.22,2.55,8,wood,0,6);
            pagoda(mesh,0,0,0,1,p.levels,rng);
        }
        if(p.kind==='pine'||p.kind==='sakura') tree(mesh,0,0,0,1,rng,p.kind==='sakura');
        if(p.kind==='station')station(mesh,0,0,0,1,rng);
        if(p.kind==='gate'){
            for(const side of [-1,1]){
                mesh.cone(side*2,-.35,0,.34,.34,.85,8,stone);
                mesh.cone(side*2,.46,0,.22,.18,4.25,10,wood);
                mesh.box(side*2,4.4,0,.86,.24,.78,gold);
                mesh.cone(side*3,4.84,0,.2,.05,.36,6,gold);
            }
            mesh.box(0,3.45,0,5.6,.28,.35,wood);
            mesh.box(0,4.4,0,6,.32,.42,wood);
            mesh.box(0,3.68,0,1,.82,.38,tile);
            mesh.box(0,3.8,.21,.65,.56,.04,gold);
            for(let i=-8;i<8;i++){
                const pt=j=>[j*.44,4.72+.48*(j/8)**4,0];
                mesh.rod(pt(i),pt(i+1),.24,tile,8);
            }
        }
        if(p.kind==='bridge'){
            for(let j=-10;j<=10;j++){
                const y=1.25-.011*j*j;
                mesh.box(0,y-.3,j*.55,3,.33,.58,wood,6);
                for(const s of [-1,1]){
                    if(j%2===0)mesh.box(s*1.4,-1,j*.55,.14,1.98+y,.14,wood);
                    if(j<10)for(const h of [.44,.91])mesh.rod([s*1.4,y+h,j*.55],[s*1.4,1.25-.011*(j+1)**2+h,(j+1)*.55],.065,wood,5);
                }
            }
        }
        if(p.kind==='lamp'){
            mesh.cone(0,-.12,0,.55,.44,.43,6,stone);
            mesh.cone(0,.31,0,.24,.17,1.2,6,stone);
            mesh.box(0,1.5,0,1,.14,1,tile);
            mesh.box(0,1.64,0,.69,.69,.69,rgb('#ffbf61'),2);
            for(const x of [-.38,.38])for(const z of [-.38,.38])mesh.box(x,1.62,z,.09,.75,.09,wood);
            mesh.cone(0,2.34,0,1,.14,.56,4,tile,Math.PI/4);
            mesh.cone(0,2.9,0,.18,.02,.39,6,gold);
        }
        const ivory=[1.38,1.4,1.32],azure=rgb('#33dcea'),navy=rgb('#1e4b70'),amber=rgb('#ffd080');
        if(globalThis.RNCSInn?.supports(p.kind))globalThis.RNCSInn.shell(mesh,p);
        if(p.kind==='island'){
            const r=p.radius??6,h=p.rise??1.5;
            mesh.cone(0,0,0,r*.91,r,h*.76,40,navy);
            mesh.cone(0,h*.76,0,r,r,h*.1,40,azure,0,2);
            mesh.cone(0,h*.86,0,r,r,h*.14,40,ivory);
            mesh.cone(0,h,0,r*.89,r*.89,.045,40,rgb('#65ab71'));
            mesh.cone(0,h+.045,0,r*.65,r*.65,.035,40,ivory);
        }
        if(p.kind==='highrise'||p.kind==='beacon'){
            const light=p.kind==='beacon',h=p.rise??(light?8:12),r=light?1.12:p.radius??1.6;
            mesh.cone(0,0,0,r,r*.7,h,10,light?ivory:navy);
            for(let j=1;j<h;j+=light?3:1.3){
                const a=r*(1.03-.3*j/h);
                mesh.cone(0,j,0,a,a,light?.58:.08,10,light?rgb('#c54738'):azure,0,light?0:2);
            }
            for(let i=0;!light&&i<5;i++){
                const x=r*Math.cos(i*1.257),z=r*Math.sin(i*1.257);
                mesh.rod([x,0,z],[x*.71,h,z*.71],.055,ivory);
            }
            mesh.cone(0,h,0,r*.86,r*.86,.72,10,light?amber:azure,0,2);
            mesh.cone(0,h+.72,0,r,0,light?.84:1.27,10,light?rgb('#ad4037'):ivory);
        }
        if(p.kind==='wheel'){
            const r=p.radius??4,cy=r+1,H=(a,d,z=0)=>[Math.cos(a)*d,cy+Math.sin(a)*d,z];
            for(const s of [-1,1]){
                for(const k of [-1,1])mesh.rod([k*r*.64,0,s*.64],[0,cy,s*.37],.105,ivory);
                for(let i=0;i<48;i++){
                    const a=i*Math.PI/24,b=a+Math.PI/24;
                    mesh.rod(H(a,r,.27*s),H(b,r,.27*s),.064,s<0?azure:amber,4,2);
                }
            }
            mesh.rod([0,cy,-.52],[0,cy,.52],.24,amber,10,2);
            for(let i=0;i<16;i++){
                const a=i*Math.PI/8+seconds*(p.speed??.18),v=H(a,r);
                mesh.rod(H(a,0),v,.025,ivory,3);
                const w=Math.min(.49,r*.29);
                mesh.box(v[0],v[1]-w,0,w,w,.46,i%2?azure:amber,2);
                mesh.box(v[0],v[1]-w*.78,0,w*1.04,w*.55,.48,navy);
            }
        }
        const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),b=mesh.data,k=p.scale;
        const tint=[[1,1,1],[.72,1.06,1.24],[1.26,.83,.59]][p.style];
        for(let i=i0;i<b.length;i+=12){
            const x=b[i],z=b[i+2],nx=b[i+3],nz=b[i+5];
            b[i]=p.x+k*(c*x+s*z);b[i+1]=ground+p.y+k*b[i+1];b[i+2]=p.z+k*(c*z-s*x);
            b[i+3]=c*nx+s*nz;b[i+5]=c*nz-s*nx;
            for(let j=0;j<3;j++)b[i+6+j]*=tint[j];
        }
    }
    globalThis.RNCSLandscape = { authored, build, createRenderer, Mesh, entity, ring, rgb, clamp, HALF };
})();
