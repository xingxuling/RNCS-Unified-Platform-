(()=>{var Ra=Object.create;var xr=Object.defineProperty;var Ia=Object.getOwnPropertyDescriptor;var Pa=Object.getOwnPropertyNames;var La=Object.getPrototypeOf,Da=Object.prototype.hasOwnProperty;var Ua=(a,e)=>()=>(e||a((e={exports:{}}).exports,e),e.exports);var Na=(a,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of Pa(e))!Da.call(a,i)&&i!==t&&xr(a,i,{get:()=>e[i],enumerable:!(n=Ia(e,i))||n.enumerable});return a};var Fa=(a,e,t)=>(t=a!=null?Ra(La(a)):{},Na(e||!a||!a.__esModule?xr(t,"default",{value:a,enumerable:!0}):t,a));var ba=Ua((Y0,Sa)=>{"use strict";function Ma(a,e){let t=a?.dynamics?.program,n=t?.agents.find(p=>p.id===e);if(!n)return null;let i=n.home,s=a.habitat,r=s?.places[i],o=t.stocks[i],l=s?.roads.filter(p=>!p.closed&&(p.a===i||p.b===i)).length??0,c=r&&s.channel?Math.abs(r.x-s.channel[Math.max(0,Math.min(44,Math.round((r.z+88)/4)))])<26:!1,h=c?1:l>=3?2:0,u=o.initial>=n.need?2:l>=3?1:0,d=c?1:r?.quality>=.7?2:0;return{form:s?.schema==="rncs.settlement/1"&&o.initial<n.need?l>=3?1:2:0,lineage:d,culture:h,vocation:u,degree:l,near:c,home:o.id}}function ph(a){return{world:a.id,agents:(a.dynamics?.program.agents||[]).map(e=>{let t=Ma(a,e.id);return{id:e.id,home:t.home,root:t}})}}Sa.exports={roots:Ma,roster:ph}});/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var vi=0,Ni=1,qn=2;var vs=1;var ys=100;var Ms=204,Ss=205;var Bs=0,zs=1,ks=2,kn=3,Vs=4,Hs=5,Gs=6,Ws=7,kr=0;var bs="attached",Vr="detached",Xs=300;var Ts=1e3,Bn=1001,ws=1002,Es=1003;var Hr=1006;var Gr=1008;var Wr=1009;var qs=1015;var Ys=1023;var Vn=2300,yi=2301,_i=2302,As=2400,Cs=2401,Rs=2402;var Xr=0;var Zs="",ke="srgb",Is="srgb-linear",Ps="linear",xi="srgb";var $t=7680;var Ls=519;var Ds=35044;var zn=2e3,Us=2001;var Kt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}},Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var yh=Math.PI/180,Oa=180/Math.PI;function Mn(){let a=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[a&255]+Oe[a>>8&255]+Oe[a>>16&255]+Oe[a>>24&255]+"-"+Oe[e&255]+Oe[e>>8&255]+"-"+Oe[e>>16&15|64]+Oe[e>>24&255]+"-"+Oe[t&63|128]+Oe[t>>8&255]+"-"+Oe[t>>16&255]+Oe[t>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function oe(a,e,t){return Math.max(e,Math.min(t,a))}function Ba(a,e){return(a%e+e)%e}function $i(a,e,t){return(1-t)*a+t*e}function Dn(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function We(a,e){switch(e.constructor){case Float32Array:return a;case Uint32Array:return Math.round(a*4294967295);case Uint16Array:return Math.round(a*65535);case Uint8Array:return Math.round(a*255);case Int32Array:return Math.round(a*2147483647);case Int16Array:return Math.round(a*32767);case Int8Array:return Math.round(a*127);default:throw new Error("Invalid component type.")}}var Te=class a{constructor(e=0,t=0){a.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=oe(this.x,e.x,t.x),this.y=oe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=oe(this.x,e,t),this.y=oe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(oe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},it=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=s[r+0],f=s[r+1],p=s[r+2],y=s[r+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=y;return}if(u!==y||l!==d||c!==f||h!==p){let m=1-o,T=l*d+c*f+h*p+u*y,R=T>=0?1:-1,g=1-T*T;if(g>Number.EPSILON){let b=Math.sqrt(g),A=Math.atan2(b,T*R);m=Math.sin(m*A)/b,o=Math.sin(o*A)/b}let w=o*R;if(l=l*m+d*w,c=c*m+f*w,h=h*m+p*w,u=u*m+y*w,m===1-o){let b=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=b,c*=b,h*=b,u*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,r){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r],d=s[r+1],f=s[r+2],p=s[r+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,s=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(s/2),d=l(n/2),f=l(i/2),p=l(s/2);switch(r){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(r-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(s+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(s-c)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(r-i)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(oe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,s=e._z,r=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+r*o+i*c-s*l,this._y=i*h+r*l+s*o-n*c,this._z=s*h+r*c+n*l-i*o,this._w=r*h-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let f=1-t;return this._w=f*r+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=r*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class a{constructor(e=0,t=0,n=0){a.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(vr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(vr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*i-o*n),h=2*(o*t-s*i),u=2*(s*n-r*t);return this.x=t+l*c+r*u-o*h,this.y=n+l*h+o*c-s*u,this.z=i+l*u+s*h-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=oe(this.x,e.x,t.x),this.y=oe(this.y,e.y,t.y),this.z=oe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=oe(this.x,e,t),this.y=oe(this.y,e,t),this.z=oe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,s=e.z,r=t.x,o=t.y,l=t.z;return this.x=i*l-s*o,this.y=s*r-n*l,this.z=n*o-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ki.copy(this).projectOnVector(e),this.sub(Ki)}reflect(e){return this.sub(Ki.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(oe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ki=new U,vr=new it,re=class a{constructor(e,t,n,i,s,r,o,l,c){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,l,c)}set(e,t,n,i,s,r,o,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],y=i[0],m=i[3],T=i[6],R=i[1],g=i[4],w=i[7],b=i[2],A=i[5],_=i[8];return s[0]=r*y+o*R+l*b,s[3]=r*m+o*g+l*A,s[6]=r*T+o*w+l*_,s[1]=c*y+h*R+u*b,s[4]=c*m+h*g+u*A,s[7]=c*T+h*w+u*_,s[2]=d*y+f*R+p*b,s[5]=d*m+f*g+p*A,s[8]=d*T+f*w+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*r*h-t*o*c-n*s*h+n*o*l+i*s*c-i*r*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*r-o*c,d=o*l-h*s,f=c*s-r*l,p=t*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/p;return e[0]=u*y,e[1]=(i*c-h*n)*y,e[2]=(o*n-i*r)*y,e[3]=d*y,e[4]=(h*t-i*l)*y,e[5]=(i*s-o*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(r*t-n*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*r+c*o)+r+e,-i*c,i*l,-i*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Qi.makeScale(e,t)),this}rotate(e){return this.premultiply(Qi.makeRotation(-e)),this}translate(e,t){return this.premultiply(Qi.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Qi=new re;function qr(a){for(let e=a.length-1;e>=0;--e)if(a[e]>=65535)return!0;return!1}function Ns(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}var yr={};function Fs(a){a in yr||(yr[a]=!0,console.warn(a))}var Mr=new re().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sr=new re().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function za(){let a={enabled:!0,workingColorSpace:Is,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===xi&&(i.r=St(i.r),i.g=St(i.g),i.b=St(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===xi&&(i.r=xn(i.r),i.g=xn(i.g),i.b=xn(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Zs?Ps:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Fs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),a.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Fs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),a.colorSpaceToWorking(i,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return a.define({[Is]:{primaries:e,whitePoint:n,transfer:Ps,toXYZ:Mr,fromXYZ:Sr,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:e,whitePoint:n,transfer:xi,toXYZ:Mr,fromXYZ:Sr,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}}),a}var nt=za();function St(a){return a<.04045?a*.0773993808:Math.pow(a*.9478672986+.0521327014,2.4)}function xn(a){return a<.0031308?a*12.92:1.055*Math.pow(a,.41666)-.055}var ln,Mi=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ln===void 0&&(ln=Ns("canvas")),ln.width=e.width,ln.height=e.height;let i=ln.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=ln}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ns("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=St(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(St(t[n]/255)*255):t[n]=St(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ka=0,Si=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ka++}),this.uuid=Mn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)i[r].isDataTexture?s.push(ji(i[r].image)):s.push(ji(i[r]))}else s=ji(i);n.url=s}return t||(e.images[this.uuid]=n),n}};function ji(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?Mi.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Va=0,es=new U,Ut=class a extends Kt{constructor(e=a.DEFAULT_IMAGE,t=a.DEFAULT_MAPPING,n=Bn,i=Bn,s=Hr,r=Gr,o=Ys,l=Wr,c=a.DEFAULT_ANISOTROPY,h=Zs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Va++}),this.uuid=Mn(),this.name="",this.source=new Si(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new re,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(es).x}get height(){return this.source.getSize(es).y}get depth(){return this.source.getSize(es).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Xs)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ts:e.x=e.x-Math.floor(e.x);break;case Bn:e.x=e.x<0?0:1;break;case ws:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ts:e.y=e.y-Math.floor(e.y);break;case Bn:e.y=e.y<0?0:1;break;case ws:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ut.DEFAULT_IMAGE=null;Ut.DEFAULT_MAPPING=Xs;Ut.DEFAULT_ANISOTROPY=1;var bt=class a{constructor(e=0,t=0,n=0,i=1){a.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],y=l[2],m=l[6],T=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+T-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let g=(c+1)/2,w=(f+1)/2,b=(T+1)/2,A=(h+d)/4,_=(u+y)/4,x=(p+m)/4;return g>w&&g>b?g<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(g),i=A/n,s=_/n):w>b?w<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(w),n=A/i,s=x/i):b<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(b),n=_/s,i=x/s),this.set(n,i,s,t),this}let R=Math.sqrt((m-p)*(m-p)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(R)<.001&&(R=1),this.x=(m-p)/R,this.y=(u-y)/R,this.z=(d-h)/R,this.w=Math.acos((c+f+T-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=oe(this.x,e.x,t.x),this.y=oe(this.y,e.y,t.y),this.z=oe(this.z,e.z,t.z),this.w=oe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=oe(this.x,e,t),this.y=oe(this.y,e,t),this.z=oe(this.z,e,t),this.w=oe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Tt=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ot.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ot.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ot.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,ot):ot.fromBufferAttribute(s,r),ot.applyMatrix4(e.matrixWorld),this.expandByPoint(ot);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),jn.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),jn.copy(n.boundingBox)),jn.applyMatrix4(e.matrixWorld),this.union(jn)}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ot),ot.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Un),ei.subVectors(this.max,Un),cn.subVectors(e.a,Un),hn.subVectors(e.b,Un),un.subVectors(e.c,Un),Ct.subVectors(hn,cn),Rt.subVectors(un,hn),Yt.subVectors(cn,un);let t=[0,-Ct.z,Ct.y,0,-Rt.z,Rt.y,0,-Yt.z,Yt.y,Ct.z,0,-Ct.x,Rt.z,0,-Rt.x,Yt.z,0,-Yt.x,-Ct.y,Ct.x,0,-Rt.y,Rt.x,0,-Yt.y,Yt.x,0];return!ts(t,cn,hn,un,ei)||(t=[1,0,0,0,1,0,0,0,1],!ts(t,cn,hn,un,ei))?!1:(ti.crossVectors(Ct,Rt),t=[ti.x,ti.y,ti.z],ts(t,cn,hn,un,ei))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ot).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ot).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(_t[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_t[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_t[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_t[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_t[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_t[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_t[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_t[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_t),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_t=[new U,new U,new U,new U,new U,new U,new U,new U],ot=new U,jn=new Tt,cn=new U,hn=new U,un=new U,Ct=new U,Rt=new U,Yt=new U,Un=new U,ei=new U,ti=new U,Zt=new U;function ts(a,e,t,n,i){for(let s=0,r=a.length-3;s<=r;s+=3){Zt.fromArray(a,s);let o=i.x*Math.abs(Zt.x)+i.y*Math.abs(Zt.y)+i.z*Math.abs(Zt.z),l=e.dot(Zt),c=t.dot(Zt),h=n.dot(Zt);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ha=new Tt,Nn=new U,ns=new U,wt=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Ha.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Nn.subVectors(e,this.center);let t=Nn.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Nn,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ns.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Nn.copy(e.center).add(ns)),this.expandByPoint(Nn.copy(e.center).sub(ns))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},xt=new U,is=new U,ni=new U,It=new U,ss=new U,ii=new U,rs=new U,Hn=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xt.copy(this.origin).addScaledVector(this.direction,t),xt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){is.copy(e).add(t).multiplyScalar(.5),ni.copy(t).sub(e).normalize(),It.copy(this.origin).sub(is);let s=e.distanceTo(t)*.5,r=-this.direction.dot(ni),o=It.dot(this.direction),l=-It.dot(ni),c=It.lengthSq(),h=Math.abs(1-r*r),u,d,f,p;if(h>0)if(u=r*l-o,d=r*o-l,p=s*h,u>=0)if(d>=-p)if(d<=p){let y=1/h;u*=y,d*=y,f=u*(u+r*d+2*o)+d*(r*u+d+2*l)+c}else d=s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-r*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(u=Math.max(0,-(r*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),f=-u*u+d*(d+2*l)+c);else d=r>0?-s:s,u=Math.max(0,-(r*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(is).addScaledVector(ni,d),f}intersectSphere(e,t){xt.subVectors(e.center,this.origin);let n=xt.dot(this.direction),i=xt.dot(xt)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,r,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(s=(e.min.y-d.y)*h,r=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,r=(e.min.y-d.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,xt)!==null}intersectTriangle(e,t,n,i,s){ss.subVectors(t,e),ii.subVectors(n,e),rs.crossVectors(ss,ii);let r=this.direction.dot(rs),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;It.subVectors(this.origin,e);let l=o*this.direction.dot(ii.crossVectors(It,ii));if(l<0)return null;let c=o*this.direction.dot(ss.cross(It));if(c<0||l+c>r)return null;let h=-o*It.dot(rs);return h<0?null:this.at(h/r,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Re=class a{constructor(e,t,n,i,s,r,o,l,c,h,u,d,f,p,y,m){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,r,o,l,c,h,u,d,f,p,y,m)}set(e,t,n,i,s,r,o,l,c,h,u,d,f,p,y,m){let T=this.elements;return T[0]=e,T[4]=t,T[8]=n,T[12]=i,T[1]=s,T[5]=r,T[9]=o,T[13]=l,T[2]=c,T[6]=h,T[10]=u,T[14]=d,T[3]=f,T[7]=p,T[11]=y,T[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,i=1/fn.setFromMatrixColumn(e,0).length(),s=1/fn.setFromMatrixColumn(e,1).length(),r=1/fn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=r*h,f=r*u,p=o*h,y=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-y*c,t[9]=-o*l,t[2]=y-d*c,t[6]=p+f*c,t[10]=r*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d+y*o,t[4]=p*o-f,t[8]=r*c,t[1]=r*u,t[5]=r*h,t[9]=-o,t[2]=f*o-p,t[6]=y+d*o,t[10]=r*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,y=c*u;t[0]=d-y*o,t[4]=-r*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=r*h,t[9]=y-d*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){let d=r*h,f=r*u,p=o*h,y=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){let d=r*l,f=r*c,p=o*l,y=o*c;t[0]=l*h,t[4]=y-d*u,t[8]=p*u+f,t[1]=u,t[5]=r*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-y*u}else if(e.order==="XZY"){let d=r*l,f=r*c,p=o*l,y=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=r*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ga,e,Wa)}lookAt(e,t,n){let i=this.elements;return qe.subVectors(e,t),qe.lengthSq()===0&&(qe.z=1),qe.normalize(),Pt.crossVectors(n,qe),Pt.lengthSq()===0&&(Math.abs(n.z)===1?qe.x+=1e-4:qe.z+=1e-4,qe.normalize(),Pt.crossVectors(n,qe)),Pt.normalize(),si.crossVectors(qe,Pt),i[0]=Pt.x,i[4]=si.x,i[8]=qe.x,i[1]=Pt.y,i[5]=si.y,i[9]=qe.y,i[2]=Pt.z,i[6]=si.z,i[10]=qe.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],y=n[6],m=n[10],T=n[14],R=n[3],g=n[7],w=n[11],b=n[15],A=i[0],_=i[4],x=i[8],M=i[12],v=i[1],S=i[5],E=i[9],P=i[13],L=i[2],C=i[6],I=i[10],N=i[14],B=i[3],H=i[7],q=i[11],J=i[15];return s[0]=r*A+o*v+l*L+c*B,s[4]=r*_+o*S+l*C+c*H,s[8]=r*x+o*E+l*I+c*q,s[12]=r*M+o*P+l*N+c*J,s[1]=h*A+u*v+d*L+f*B,s[5]=h*_+u*S+d*C+f*H,s[9]=h*x+u*E+d*I+f*q,s[13]=h*M+u*P+d*N+f*J,s[2]=p*A+y*v+m*L+T*B,s[6]=p*_+y*S+m*C+T*H,s[10]=p*x+y*E+m*I+T*q,s[14]=p*M+y*P+m*N+T*J,s[3]=R*A+g*v+w*L+b*B,s[7]=R*_+g*S+w*C+b*H,s[11]=R*x+g*E+w*I+b*q,s[15]=R*M+g*P+w*N+b*J,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],y=e[7],m=e[11],T=e[15];return p*(+s*l*u-i*c*u-s*o*d+n*c*d+i*o*f-n*l*f)+y*(+t*l*f-t*c*d+s*r*d-i*r*f+i*c*h-s*l*h)+m*(+t*c*u-t*o*f-s*r*u+n*r*f+s*o*h-n*c*h)+T*(-i*o*h-t*l*u+t*o*d+i*r*u-n*r*d+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],y=e[13],m=e[14],T=e[15],R=u*m*c-y*d*c+y*l*f-o*m*f-u*l*T+o*d*T,g=p*d*c-h*m*c-p*l*f+r*m*f+h*l*T-r*d*T,w=h*y*c-p*u*c+p*o*f-r*y*f-h*o*T+r*u*T,b=p*u*l-h*y*l-p*o*d+r*y*d+h*o*m-r*u*m,A=t*R+n*g+i*w+s*b;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let _=1/A;return e[0]=R*_,e[1]=(y*d*s-u*m*s-y*i*f+n*m*f+u*i*T-n*d*T)*_,e[2]=(o*m*s-y*l*s+y*i*c-n*m*c-o*i*T+n*l*T)*_,e[3]=(u*l*s-o*d*s-u*i*c+n*d*c+o*i*f-n*l*f)*_,e[4]=g*_,e[5]=(h*m*s-p*d*s+p*i*f-t*m*f-h*i*T+t*d*T)*_,e[6]=(p*l*s-r*m*s-p*i*c+t*m*c+r*i*T-t*l*T)*_,e[7]=(r*d*s-h*l*s+h*i*c-t*d*c-r*i*f+t*l*f)*_,e[8]=w*_,e[9]=(p*u*s-h*y*s-p*n*f+t*y*f+h*n*T-t*u*T)*_,e[10]=(r*y*s-p*o*s+p*n*c-t*y*c-r*n*T+t*o*T)*_,e[11]=(h*o*s-r*u*s-h*n*c+t*u*c+r*n*f-t*o*f)*_,e[12]=b*_,e[13]=(h*y*i-p*u*i+p*n*d-t*y*d-h*n*m+t*u*m)*_,e[14]=(p*o*i-r*y*i-p*n*l+t*y*l+r*n*m-t*o*m)*_,e[15]=(r*u*i-h*o*i+h*n*l-t*u*l-r*n*d+t*o*d)*_,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,o=e.y,l=e.z,c=s*r,h=s*o;return this.set(c*r+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*r,0,c*l-i*o,h*l+i*r,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,o=t._z,l=t._w,c=s+s,h=r+r,u=o+o,d=s*c,f=s*h,p=s*u,y=r*h,m=r*u,T=o*u,R=l*c,g=l*h,w=l*u,b=n.x,A=n.y,_=n.z;return i[0]=(1-(y+T))*b,i[1]=(f+w)*b,i[2]=(p-g)*b,i[3]=0,i[4]=(f-w)*A,i[5]=(1-(d+T))*A,i[6]=(m+R)*A,i[7]=0,i[8]=(p+g)*_,i[9]=(m-R)*_,i[10]=(1-(d+y))*_,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements,s=fn.set(i[0],i[1],i[2]).length(),r=fn.set(i[4],i[5],i[6]).length(),o=fn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],lt.copy(this);let c=1/s,h=1/r,u=1/o;return lt.elements[0]*=c,lt.elements[1]*=c,lt.elements[2]*=c,lt.elements[4]*=h,lt.elements[5]*=h,lt.elements[6]*=h,lt.elements[8]*=u,lt.elements[9]*=u,lt.elements[10]*=u,t.setFromRotationMatrix(lt),n.x=s,n.y=r,n.z=o,this}makePerspective(e,t,n,i,s,r,o=zn,l=!1){let c=this.elements,h=2*s/(t-e),u=2*s/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),p,y;if(l)p=s/(r-s),y=r*s/(r-s);else if(o===zn)p=-(r+s)/(r-s),y=-2*r*s/(r-s);else if(o===Us)p=-r/(r-s),y=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,r,o=zn,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),p,y;if(l)p=1/(r-s),y=r/(r-s);else if(o===zn)p=-2/(r-s),y=-(r+s)/(r-s);else if(o===Us)p=-1/(r-s),y=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},fn=new U,lt=new Re,Ga=new U(0,0,0),Wa=new U(1,1,1),Pt=new U,si=new U,qe=new U,br=new Re,Tr=new it,Qt=class a{constructor(e=0,t=0,n=0,i=a.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(oe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-oe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-oe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return br.makeRotationFromQuaternion(e),this.setFromRotationMatrix(br,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Tr.setFromEuler(this),this.setFromQuaternion(Tr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qt.DEFAULT_ORDER="XYZ";var bi=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Xa=0,wr=new U,dn=new it,vt=new Re,ri=new U,Fn=new U,qa=new U,Ya=new it,Er=new U(1,0,0),Ar=new U(0,1,0),Cr=new U(0,0,1),Rr={type:"added"},Za={type:"removed"},pn={type:"childadded",child:null},as={type:"childremoved",child:null},mt=class a extends Kt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xa++}),this.uuid=Mn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let e=new U,t=new Qt,n=new it,i=new U(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Re},normalMatrix:{value:new re}}),this.matrix=new Re,this.matrixWorld=new Re,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return dn.setFromAxisAngle(e,t),this.quaternion.multiply(dn),this}rotateOnWorldAxis(e,t){return dn.setFromAxisAngle(e,t),this.quaternion.premultiply(dn),this}rotateX(e){return this.rotateOnAxis(Er,e)}rotateY(e){return this.rotateOnAxis(Ar,e)}rotateZ(e){return this.rotateOnAxis(Cr,e)}translateOnAxis(e,t){return wr.copy(e).applyQuaternion(this.quaternion),this.position.add(wr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Er,e)}translateY(e){return this.translateOnAxis(Ar,e)}translateZ(e){return this.translateOnAxis(Cr,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ri.copy(e):ri.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Fn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vt.lookAt(Fn,ri,this.up):vt.lookAt(ri,Fn,this.up),this.quaternion.setFromRotationMatrix(vt),i&&(vt.extractRotation(i.matrixWorld),dn.setFromRotationMatrix(vt),this.quaternion.premultiply(dn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rr),pn.child=e,this.dispatchEvent(pn),pn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Za),as.child=e,this.dispatchEvent(as),as.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vt.multiply(e.parent.matrixWorld)),e.applyMatrix4(vt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rr),pn.child=e,this.dispatchEvent(pn),pn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fn,e,qa),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fn,Ya,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(s(e.animations,l))}}if(t){let o=r(e.geometries),l=r(e.materials),c=r(e.textures),h=r(e.images),u=r(e.shapes),d=r(e.skeletons),f=r(e.animations),p=r(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function r(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}};mt.DEFAULT_UP=new U(0,1,0);mt.DEFAULT_MATRIX_AUTO_UPDATE=!0;mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ct=new U,yt=new U,os=new U,Mt=new U,mn=new U,gn=new U,Ir=new U,ls=new U,cs=new U,hs=new U,us=new bt,fs=new bt,ds=new bt,Dt=class a{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),ct.subVectors(e,t),i.cross(ct);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){ct.subVectors(i,t),yt.subVectors(n,t),os.subVectors(e,t);let r=ct.dot(ct),o=ct.dot(yt),l=ct.dot(os),c=yt.dot(yt),h=yt.dot(os),u=r*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(r*h-o*l)*d;return s.set(1-f-p,p,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Mt)===null?!1:Mt.x>=0&&Mt.y>=0&&Mt.x+Mt.y<=1}static getInterpolation(e,t,n,i,s,r,o,l){return this.getBarycoord(e,t,n,i,Mt)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Mt.x),l.addScaledVector(r,Mt.y),l.addScaledVector(o,Mt.z),l)}static getInterpolatedAttribute(e,t,n,i,s,r){return us.setScalar(0),fs.setScalar(0),ds.setScalar(0),us.fromBufferAttribute(e,t),fs.fromBufferAttribute(e,n),ds.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(us,s.x),r.addScaledVector(fs,s.y),r.addScaledVector(ds,s.z),r}static isFrontFacing(e,t,n,i){return ct.subVectors(n,t),yt.subVectors(e,t),ct.cross(yt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ct.subVectors(this.c,this.b),yt.subVectors(this.a,this.b),ct.cross(yt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return a.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return a.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return a.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return a.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return a.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,o;mn.subVectors(i,n),gn.subVectors(s,n),ls.subVectors(e,n);let l=mn.dot(ls),c=gn.dot(ls);if(l<=0&&c<=0)return t.copy(n);cs.subVectors(e,i);let h=mn.dot(cs),u=gn.dot(cs);if(h>=0&&u<=h)return t.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return r=l/(l-h),t.copy(n).addScaledVector(mn,r);hs.subVectors(e,s);let f=mn.dot(hs),p=gn.dot(hs);if(p>=0&&f<=p)return t.copy(s);let y=f*c-l*p;if(y<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(gn,o);let m=h*p-f*u;if(m<=0&&u-h>=0&&f-p>=0)return Ir.subVectors(s,i),o=(u-h)/(u-h+(f-p)),t.copy(i).addScaledVector(Ir,o);let T=1/(m+y+d);return r=y*T,o=d*T,t.copy(n).addScaledVector(mn,r).addScaledVector(gn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Yr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Lt={h:0,s:0,l:0},ai={h:0,s:0,l:0};function ps(a,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?a+(e-a)*6*t:t<1/2?e:t<2/3?a+(e-a)*6*(2/3-t):a}var ue=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ke){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=nt.workingColorSpace){return this.r=e,this.g=t,this.b=n,nt.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=nt.workingColorSpace){if(e=Ba(e,1),t=oe(t,0,1),n=oe(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=ps(r,s,e+1/3),this.g=ps(r,s,e),this.b=ps(r,s,e-1/3)}return nt.colorSpaceToWorking(this,i),this}setStyle(e,t=ke){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ke){let n=Yr[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=St(e.r),this.g=St(e.g),this.b=St(e.b),this}copyLinearToSRGB(e){return this.r=xn(e.r),this.g=xn(e.g),this.b=xn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ke){return nt.workingToColorSpace(Be.copy(this),e),Math.round(oe(Be.r*255,0,255))*65536+Math.round(oe(Be.g*255,0,255))*256+Math.round(oe(Be.b*255,0,255))}getHexString(e=ke){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(Be.copy(this),t);let n=Be.r,i=Be.g,s=Be.b,r=Math.max(n,i,s),o=Math.min(n,i,s),l,c,h=(o+r)/2;if(o===r)l=0,c=0;else{let u=r-o;switch(c=h<=.5?u/(r+o):u/(2-r-o),r){case n:l=(i-s)/u+(i<s?6:0);break;case i:l=(s-n)/u+2;break;case s:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(Be.copy(this),t),e.r=Be.r,e.g=Be.g,e.b=Be.b,e}getStyle(e=ke){nt.workingToColorSpace(Be.copy(this),e);let t=Be.r,n=Be.g,i=Be.b;return e!==ke?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Lt),this.setHSL(Lt.h+e,Lt.s+t,Lt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Lt),e.getHSL(ai);let n=$i(Lt.h,ai.h,t),i=$i(Lt.s,ai.s,t),s=$i(Lt.l,ai.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Be=new ue;ue.NAMES=Yr;var Ja=0,Gn=class extends Kt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ja++}),this.uuid=Mn(),this.name="",this.type="Material",this.blending=vs,this.side=vi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ms,this.blendDst=Ss,this.blendEquation=ys,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ue(0,0,0),this.blendAlpha=0,this.depthFunc=kn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ls,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$t,this.stencilZFail=$t,this.stencilZPass=$t,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==vs&&(n.blending=this.blending),this.side!==vi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ms&&(n.blendSrc=this.blendSrc),this.blendDst!==Ss&&(n.blendDst=this.blendDst),this.blendEquation!==ys&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==kn&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ls&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==$t&&(n.stencilFail=this.stencilFail),this.stencilZFail!==$t&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==$t&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let o in s){let l=s[o];delete l.metadata,r.push(l)}return r}if(t){let s=i(e.textures),r=i(e.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},jt=class extends Gn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qt,this.combine=kr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Ce=new U,oi=new Te,$a=0,ht=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$a++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ds,this.updateRanges=[],this.gpuType=qs,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)oi.fromBufferAttribute(this,t),oi.applyMatrix3(e),this.setXY(t,oi.x,oi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ce.fromBufferAttribute(this,t),Ce.applyMatrix3(e),this.setXYZ(t,Ce.x,Ce.y,Ce.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ce.fromBufferAttribute(this,t),Ce.applyMatrix4(e),this.setXYZ(t,Ce.x,Ce.y,Ce.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ce.fromBufferAttribute(this,t),Ce.applyNormalMatrix(e),this.setXYZ(t,Ce.x,Ce.y,Ce.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ce.fromBufferAttribute(this,t),Ce.transformDirection(e),this.setXYZ(t,Ce.x,Ce.y,Ce.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Dn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=We(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Dn(t,this.array)),t}setX(e,t){return this.normalized&&(t=We(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Dn(t,this.array)),t}setY(e,t){return this.normalized&&(t=We(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Dn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=We(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Dn(t,this.array)),t}setW(e,t){return this.normalized&&(t=We(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=We(t,this.array),n=We(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=We(t,this.array),n=We(n,this.array),i=We(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=We(t,this.array),n=We(n,this.array),i=We(i,this.array),s=We(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ds&&(e.usage=this.usage),e}};var Nt=class extends ht{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ti=class extends ht{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ze=class extends ht{constructor(e,t,n){super(new Float32Array(e),t,n)}},Ka=0,tt=new Re,ms=new mt,_n=new U,Ye=new Tt,On=new Tt,De=new U,Et=class a extends Kt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ka++}),this.uuid=Mn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(qr(e)?Ti:Nt)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new re().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return tt.makeRotationFromQuaternion(e),this.applyMatrix4(tt),this}rotateX(e){return tt.makeRotationX(e),this.applyMatrix4(tt),this}rotateY(e){return tt.makeRotationY(e),this.applyMatrix4(tt),this}rotateZ(e){return tt.makeRotationZ(e),this.applyMatrix4(tt),this}translate(e,t,n){return tt.makeTranslation(e,t,n),this.applyMatrix4(tt),this}scale(e,t,n){return tt.makeScale(e,t,n),this.applyMatrix4(tt),this}lookAt(e){return ms.lookAt(e),ms.updateMatrix(),this.applyMatrix4(ms.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_n).negate(),this.translate(_n.x,_n.y,_n.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Ze(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Tt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];Ye.setFromBufferAttribute(s),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,Ye.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,Ye.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(Ye.min),this.boundingBox.expandByPoint(Ye.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let n=this.boundingSphere.center;if(Ye.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];On.setFromBufferAttribute(o),this.morphTargetsRelative?(De.addVectors(Ye.min,On.min),Ye.expandByPoint(De),De.addVectors(Ye.max,On.max),Ye.expandByPoint(De)):(Ye.expandByPoint(On.min),Ye.expandByPoint(On.max))}Ye.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)De.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(De));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)De.fromBufferAttribute(o,c),l&&(_n.fromBufferAttribute(e,c),De.add(_n)),i=Math.max(i,n.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ht(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],l=[];for(let x=0;x<n.count;x++)o[x]=new U,l[x]=new U;let c=new U,h=new U,u=new U,d=new Te,f=new Te,p=new Te,y=new U,m=new U;function T(x,M,v){c.fromBufferAttribute(n,x),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,v),d.fromBufferAttribute(s,x),f.fromBufferAttribute(s,M),p.fromBufferAttribute(s,v),h.sub(c),u.sub(c),f.sub(d),p.sub(d);let S=1/(f.x*p.y-p.x*f.y);isFinite(S)&&(y.copy(h).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(S),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(S),o[x].add(y),o[M].add(y),o[v].add(y),l[x].add(m),l[M].add(m),l[v].add(m))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let x=0,M=R.length;x<M;++x){let v=R[x],S=v.start,E=v.count;for(let P=S,L=S+E;P<L;P+=3)T(e.getX(P+0),e.getX(P+1),e.getX(P+2))}let g=new U,w=new U,b=new U,A=new U;function _(x){b.fromBufferAttribute(i,x),A.copy(b);let M=o[x];g.copy(M),g.sub(b.multiplyScalar(b.dot(M))).normalize(),w.crossVectors(A,M);let S=w.dot(l[x])<0?-1:1;r.setXYZW(x,g.x,g.y,g.z,S)}for(let x=0,M=R.length;x<M;++x){let v=R[x],S=v.start,E=v.count;for(let P=S,L=S+E;P<L;P+=3)_(e.getX(P+0)),_(e.getX(P+1)),_(e.getX(P+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ht(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new U,s=new U,r=new U,o=new U,l=new U,c=new U,h=new U,u=new U;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),y=e.getX(d+1),m=e.getX(d+2);i.fromBufferAttribute(t,p),s.fromBufferAttribute(t,y),r.fromBufferAttribute(t,m),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),r.fromBufferAttribute(t,d+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)De.fromBufferAttribute(e,t),De.normalize(),e.setXYZ(t,De.x,De.y,De.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let y=0,m=l.length;y<m;y++){o.isInterleavedBufferAttribute?f=l[y]*o.data.stride+o.offset:f=l[y]*h;for(let T=0;T<h;T++)d[p++]=c[f++]}return new ht(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new a,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=e(l,n);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,l=r.length;o<l;o++){let c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let c=0,h=r.length;c<h;c++){let u=r[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pr=new Re,Jt=new Hn,li=new wt,Lr=new U,ci=new U,hi=new U,ui=new U,gs=new U,fi=new U,Dr=new U,di=new U,Ft=class extends mt{constructor(e=new Et,t=new jt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let o=this.morphTargetInfluences;if(s&&o){fi.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],u=s[l];h!==0&&(gs.fromBufferAttribute(u,e),r?fi.addScaledVector(gs,h):fi.addScaledVector(gs.sub(t),h))}t.add(fi)}return t}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),li.copy(n.boundingSphere),li.applyMatrix4(s),Jt.copy(e.ray).recast(e.near),!(li.containsPoint(Jt.origin)===!1&&(Jt.intersectSphere(li,Lr)===null||Jt.origin.distanceToSquared(Lr)>(e.far-e.near)**2))&&(Pr.copy(s).invert(),Jt.copy(e.ray).applyMatrix4(Pr),!(n.boundingBox!==null&&Jt.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Jt)))}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,y=d.length;p<y;p++){let m=d[p],T=r[m.materialIndex],R=Math.max(m.start,f.start),g=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let w=R,b=g;w<b;w+=3){let A=o.getX(w),_=o.getX(w+1),x=o.getX(w+2);i=pi(this,T,e,n,c,h,u,A,_,x),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),y=Math.min(o.count,f.start+f.count);for(let m=p,T=y;m<T;m+=3){let R=o.getX(m),g=o.getX(m+1),w=o.getX(m+2);i=pi(this,r,e,n,c,h,u,R,g,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(r))for(let p=0,y=d.length;p<y;p++){let m=d[p],T=r[m.materialIndex],R=Math.max(m.start,f.start),g=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let w=R,b=g;w<b;w+=3){let A=w,_=w+1,x=w+2;i=pi(this,T,e,n,c,h,u,A,_,x),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{let p=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=p,T=y;m<T;m+=3){let R=m,g=m+1,w=m+2;i=pi(this,r,e,n,c,h,u,R,g,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}};function Qa(a,e,t,n,i,s,r,o){let l;if(e.side===Ni?l=n.intersectTriangle(r,s,i,!0,o):l=n.intersectTriangle(i,s,r,e.side===vi,o),l===null)return null;di.copy(o),di.applyMatrix4(a.matrixWorld);let c=t.ray.origin.distanceTo(di);return c<t.near||c>t.far?null:{distance:c,point:di.clone(),object:a}}function pi(a,e,t,n,i,s,r,o,l,c){a.getVertexPosition(o,ci),a.getVertexPosition(l,hi),a.getVertexPosition(c,ui);let h=Qa(a,e,t,n,ci,hi,ui,Dr);if(h){let u=new U;Dt.getBarycoord(Dr,ci,hi,ui,u),i&&(h.uv=Dt.getInterpolatedAttribute(i,o,l,c,u,new Te)),s&&(h.uv1=Dt.getInterpolatedAttribute(s,o,l,c,u,new Te)),r&&(h.normal=Dt.getInterpolatedAttribute(r,o,l,c,u,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new U,materialIndex:0};Dt.getNormal(ci,hi,ui,d.normal),h.face=d,h.barycoord=u}return h}function Zr(a){let e={};for(let t in a){e[t]={};for(let n in a[t]){let i=a[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Ve(a){let e={};for(let t=0;t<a.length;t++){let n=Zr(a[t]);for(let i in n)e[i]=n[i]}return e}var Ot=class extends mt{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Ur=new U,Nr=new bt,Fr=new bt,ja=new U,Or=new Re,mi=new U,_s=new wt,Br=new Re,xs=new Hn,en=class extends Ft{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=bs,this.bindMatrix=new Re,this.bindMatrixInverse=new Re,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Tt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,mi),this.boundingBox.expandByPoint(mi)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new wt),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,mi),this.boundingSphere.expandByPoint(mi)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_s.copy(this.boundingSphere),_s.applyMatrix4(i),e.ray.intersectsSphere(_s)!==!1&&(Br.copy(i).invert(),xs.copy(e.ray).applyMatrix4(Br),!(this.boundingBox!==null&&xs.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,xs)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new bt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===bs?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Vr?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Nr.fromBufferAttribute(i.attributes.skinIndex,e),Fr.fromBufferAttribute(i.attributes.skinWeight,e),Ur.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let r=Fr.getComponent(s);if(r!==0){let o=Nr.getComponent(s);Or.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(ja.copy(Ur).applyMatrix4(Or),r)}}return t.applyMatrix4(this.bindMatrixInverse)}},vn=class extends mt{constructor(){super(),this.isBone=!0,this.type="Bone"}},wi=class extends Ut{constructor(e=null,t=1,n=1,i,s,r,o,l,c=Es,h=Es,u,d){super(null,r,o,l,c,h,i,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},zr=new Re,eo=new Re,tn=class a{constructor(e=[],t=[]){this.uuid=Mn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Re)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Re;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=e.length;s<r;s++){let o=e[s]?e[s].matrixWorld:eo;zr.multiplyMatrices(o,t[s]),zr.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new a(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new wi(t,e,e,Ys,qs);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],r=t[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new vn),this.bones.push(r),this.boneInverses.push(new Re().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let r=t[i];e.bones.push(r.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}};var yn=class extends Ut{constructor(e,t,n,i,s,r,o,l,c){super(e,t,n,i,s,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Wn=class extends Gn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ue(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ue(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xr,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function gi(a,e){return!a||a.constructor===e?a:typeof e.BYTES_PER_ELEMENT=="number"?new e(a):Array.prototype.slice.call(a)}function to(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}var nn=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let r;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break e}r=t.length;break t}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=t[--n-1],e>=s)break e}r=n,n=0;break t}break n}for(;n<r;){let o=n+r>>>1;e<t[o]?r=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ei=class extends nn{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:As,endingEnd:As}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,o=i[s],l=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case Cs:s=e,o=2*t-n;break;case Rs:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Cs:r=e,l=2*n-t;break;case Rs:r=1,l=n+i[1]-i[0];break;default:r=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(i-t),y=p*p,m=y*p,T=-d*m+2*d*y-d*p,R=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*p+1,g=(-1-f)*m+(1.5+f)*y+.5*p,w=f*m-f*y;for(let b=0;b!==o;++b)s[b]=T*r[h+b]+R*r[c+b]+g*r[l+b]+w*r[u+b];return s}},Ai=class extends nn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==o;++d)s[d]=r[c+d]*u+r[l+d]*h;return s}},Ci=class extends nn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},Je=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=gi(t,this.TimeBufferType),this.values=gi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:gi(e.times,Array),values:gi(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ci(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ai(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ei(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Vn:t=this.InterpolantFactoryMethodDiscrete;break;case yi:t=this.InterpolantFactoryMethodLinear;break;case _i:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vn;case this.InterpolantFactoryMethodLinear:return yi;case this.InterpolantFactoryMethodSmooth:return _i}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<e;)++s;for(;r!==-1&&n[r]>t;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let r=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(r!==null&&r>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,r),e=!1;break}r=l}if(i!==void 0&&to(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===_i,s=e.length-1,r=1;for(let o=1;o<s;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let y=t[u+p];if(y!==t[d+p]||y!==t[f+p]){l=!0;break}}}if(l){if(o!==r){e[r]=e[o];let u=o*n,d=r*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++r}}if(s>0){e[r]=e[s];for(let o=s*n,l=r*n,c=0;c!==n;++c)t[l+c]=t[o+c];++r}return r!==e.length?(this.times=e.slice(0,r),this.values=t.slice(0,r*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};Je.prototype.ValueTypeName="";Je.prototype.TimeBufferType=Float32Array;Je.prototype.ValueBufferType=Float32Array;Je.prototype.DefaultInterpolation=yi;var Bt=class extends Je{constructor(e,t,n){super(e,t,n)}};Bt.prototype.ValueTypeName="bool";Bt.prototype.ValueBufferType=Array;Bt.prototype.DefaultInterpolation=Vn;Bt.prototype.InterpolantFactoryMethodLinear=void 0;Bt.prototype.InterpolantFactoryMethodSmooth=void 0;var Ri=class extends Je{constructor(e,t,n,i){super(e,t,n,i)}};Ri.prototype.ValueTypeName="color";var Ii=class extends Je{constructor(e,t,n,i){super(e,t,n,i)}};Ii.prototype.ValueTypeName="number";var Pi=class extends nn{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t),c=e*o;for(let h=c+o;c!==h;c+=4)it.slerpFlat(s,0,r,c-o,r,c,l);return s}},Xn=class extends Je{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Pi(this.times,this.values,this.getValueSize(),e)}};Xn.prototype.ValueTypeName="quaternion";Xn.prototype.InterpolantFactoryMethodSmooth=void 0;var zt=class extends Je{constructor(e,t,n){super(e,t,n)}};zt.prototype.ValueTypeName="string";zt.prototype.ValueBufferType=Array;zt.prototype.DefaultInterpolation=Vn;zt.prototype.InterpolantFactoryMethodLinear=void 0;zt.prototype.InterpolantFactoryMethodSmooth=void 0;var Li=class extends Je{constructor(e,t,n,i){super(e,t,n,i)}};Li.prototype.ValueTypeName="vector";var Di=class{constructor(e,t,n){let i=this,s=!1,r=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,o),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,o),r===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Jr=new Di,Ui=class{constructor(e){this.manager=e!==void 0?e:Jr,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Ui.DEFAULT_MATERIAL_NAME="__DEFAULT";var Js="\\[\\]\\.:\\/",no=new RegExp("["+Js+"]","g"),$s="[^"+Js+"]",io="[^"+Js.replace("\\.","")+"]",so=/((?:WC+[\/:])*)/.source.replace("WC",$s),ro=/(WCOD+)?/.source.replace("WCOD",io),ao=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$s),oo=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$s),lo=new RegExp("^"+so+ro+ao+oo+"$"),co=["material","materials","bones","map"],Os=class{constructor(e,t,n){let i=n||be.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},be=class a{constructor(e,t,n){this.path=t,this.parsedPath=n||a.parseTrackName(t),this.node=a.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new a.Composite(e,t,n):new a(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(no,"")}static parseTrackName(e){let t=lo.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);co.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(e||(e=a.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let r=e[i];if(r===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(l=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};be.Composite=Os;be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};be.prototype.GetterByBindingType=[be.prototype._getValue_direct,be.prototype._getValue_array,be.prototype._getValue_arrayElement,be.prototype._getValue_toArray];be.prototype.SetterByBindingTypeAndVersioning=[[be.prototype._setValue_direct,be.prototype._setValue_direct_setNeedsUpdate,be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[be.prototype._setValue_array,be.prototype._setValue_array_setNeedsUpdate,be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[be.prototype._setValue_arrayElement,be.prototype._setValue_arrayElement_setNeedsUpdate,be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[be.prototype._setValue_fromArray,be.prototype._setValue_fromArray_setNeedsUpdate,be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Mh=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ho=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,uo=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,fo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,po=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mo=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,go=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_o=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,xo=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vo=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,yo=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Mo=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,So=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bo=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,To=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,wo=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Eo=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ao=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Co=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ro=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Io=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Po=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Lo=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Do=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Uo=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,No=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Fo=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Oo=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bo=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zo=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ko=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vo="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ho=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Go=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Wo=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Xo=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,qo=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yo=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Zo=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Jo=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$o=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ko=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qo=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,jo=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,el=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,tl=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nl=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,il=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,sl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rl=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,al=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ol=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ll=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,cl=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,hl=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ul=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,fl=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ml=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_l=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,yl=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ml=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Sl=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bl=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tl=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wl=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,El=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Al=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Rl=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Il=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ll=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Dl=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ul=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nl=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fl=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ol=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bl=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zl=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,kl=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Vl=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gl=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wl=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xl=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ql=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Yl=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Zl=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Jl=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,$l=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Kl=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ql=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,jl=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ec=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,tc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,nc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ic=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sc=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,rc=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ac=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,oc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,lc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,cc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,hc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,uc=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dc=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gc=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,_c=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,xc=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,vc=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,yc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sc=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,bc=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tc=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,wc=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ec=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ac=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cc=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Rc=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ic=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Pc=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Lc=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dc=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Uc=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Nc=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fc=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Oc=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bc=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,zc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kc=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vc=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Hc=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Gc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ae={alphahash_fragment:ho,alphahash_pars_fragment:uo,alphamap_fragment:fo,alphamap_pars_fragment:po,alphatest_fragment:mo,alphatest_pars_fragment:go,aomap_fragment:_o,aomap_pars_fragment:xo,batching_pars_vertex:vo,batching_vertex:yo,begin_vertex:Mo,beginnormal_vertex:So,bsdfs:bo,iridescence_fragment:To,bumpmap_pars_fragment:wo,clipping_planes_fragment:Eo,clipping_planes_pars_fragment:Ao,clipping_planes_pars_vertex:Co,clipping_planes_vertex:Ro,color_fragment:Io,color_pars_fragment:Po,color_pars_vertex:Lo,color_vertex:Do,common:Uo,cube_uv_reflection_fragment:No,defaultnormal_vertex:Fo,displacementmap_pars_vertex:Oo,displacementmap_vertex:Bo,emissivemap_fragment:zo,emissivemap_pars_fragment:ko,colorspace_fragment:Vo,colorspace_pars_fragment:Ho,envmap_fragment:Go,envmap_common_pars_fragment:Wo,envmap_pars_fragment:Xo,envmap_pars_vertex:qo,envmap_physical_pars_fragment:il,envmap_vertex:Yo,fog_vertex:Zo,fog_pars_vertex:Jo,fog_fragment:$o,fog_pars_fragment:Ko,gradientmap_pars_fragment:Qo,lightmap_pars_fragment:jo,lights_lambert_fragment:el,lights_lambert_pars_fragment:tl,lights_pars_begin:nl,lights_toon_fragment:sl,lights_toon_pars_fragment:rl,lights_phong_fragment:al,lights_phong_pars_fragment:ol,lights_physical_fragment:ll,lights_physical_pars_fragment:cl,lights_fragment_begin:hl,lights_fragment_maps:ul,lights_fragment_end:fl,logdepthbuf_fragment:dl,logdepthbuf_pars_fragment:pl,logdepthbuf_pars_vertex:ml,logdepthbuf_vertex:gl,map_fragment:_l,map_pars_fragment:xl,map_particle_fragment:vl,map_particle_pars_fragment:yl,metalnessmap_fragment:Ml,metalnessmap_pars_fragment:Sl,morphinstance_vertex:bl,morphcolor_vertex:Tl,morphnormal_vertex:wl,morphtarget_pars_vertex:El,morphtarget_vertex:Al,normal_fragment_begin:Cl,normal_fragment_maps:Rl,normal_pars_fragment:Il,normal_pars_vertex:Pl,normal_vertex:Ll,normalmap_pars_fragment:Dl,clearcoat_normal_fragment_begin:Ul,clearcoat_normal_fragment_maps:Nl,clearcoat_pars_fragment:Fl,iridescence_pars_fragment:Ol,opaque_fragment:Bl,packing:zl,premultiplied_alpha_fragment:kl,project_vertex:Vl,dithering_fragment:Hl,dithering_pars_fragment:Gl,roughnessmap_fragment:Wl,roughnessmap_pars_fragment:Xl,shadowmap_pars_fragment:ql,shadowmap_pars_vertex:Yl,shadowmap_vertex:Zl,shadowmask_pars_fragment:Jl,skinbase_vertex:$l,skinning_pars_vertex:Kl,skinning_vertex:Ql,skinnormal_vertex:jl,specularmap_fragment:ec,specularmap_pars_fragment:tc,tonemapping_fragment:nc,tonemapping_pars_fragment:ic,transmission_fragment:sc,transmission_pars_fragment:rc,uv_pars_fragment:ac,uv_pars_vertex:oc,uv_vertex:lc,worldpos_vertex:cc,background_vert:hc,background_frag:uc,backgroundCube_vert:fc,backgroundCube_frag:dc,cube_vert:pc,cube_frag:mc,depth_vert:gc,depth_frag:_c,distanceRGBA_vert:xc,distanceRGBA_frag:vc,equirect_vert:yc,equirect_frag:Mc,linedashed_vert:Sc,linedashed_frag:bc,meshbasic_vert:Tc,meshbasic_frag:wc,meshlambert_vert:Ec,meshlambert_frag:Ac,meshmatcap_vert:Cc,meshmatcap_frag:Rc,meshnormal_vert:Ic,meshnormal_frag:Pc,meshphong_vert:Lc,meshphong_frag:Dc,meshphysical_vert:Uc,meshphysical_frag:Nc,meshtoon_vert:Fc,meshtoon_frag:Oc,points_vert:Bc,points_frag:zc,shadow_vert:kc,shadow_frag:Vc,sprite_vert:Hc,sprite_frag:Gc},G={common:{diffuse:{value:new ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new re}},envmap:{envMap:{value:null},envMapRotation:{value:new re},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new re}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new re}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new re},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new re},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new re},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new re}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new re}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new re}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ue(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0},uvTransform:{value:new re}},sprite:{diffuse:{value:new ue(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new re},alphaMap:{value:null},alphaMapTransform:{value:new re},alphaTest:{value:0}}},$r={basic:{uniforms:Ve([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:ae.meshbasic_vert,fragmentShader:ae.meshbasic_frag},lambert:{uniforms:Ve([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ue(0)}}]),vertexShader:ae.meshlambert_vert,fragmentShader:ae.meshlambert_frag},phong:{uniforms:Ve([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new ue(0)},specular:{value:new ue(1118481)},shininess:{value:30}}]),vertexShader:ae.meshphong_vert,fragmentShader:ae.meshphong_frag},standard:{uniforms:Ve([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag},toon:{uniforms:Ve([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new ue(0)}}]),vertexShader:ae.meshtoon_vert,fragmentShader:ae.meshtoon_frag},matcap:{uniforms:Ve([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:ae.meshmatcap_vert,fragmentShader:ae.meshmatcap_frag},points:{uniforms:Ve([G.points,G.fog]),vertexShader:ae.points_vert,fragmentShader:ae.points_frag},dashed:{uniforms:Ve([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ae.linedashed_vert,fragmentShader:ae.linedashed_frag},depth:{uniforms:Ve([G.common,G.displacementmap]),vertexShader:ae.depth_vert,fragmentShader:ae.depth_frag},normal:{uniforms:Ve([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:ae.meshnormal_vert,fragmentShader:ae.meshnormal_frag},sprite:{uniforms:Ve([G.sprite,G.fog]),vertexShader:ae.sprite_vert,fragmentShader:ae.sprite_frag},background:{uniforms:{uvTransform:{value:new re},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ae.background_vert,fragmentShader:ae.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new re}},vertexShader:ae.backgroundCube_vert,fragmentShader:ae.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ae.cube_vert,fragmentShader:ae.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ae.equirect_vert,fragmentShader:ae.equirect_frag},distanceRGBA:{uniforms:Ve([G.common,G.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ae.distanceRGBA_vert,fragmentShader:ae.distanceRGBA_frag},shadow:{uniforms:Ve([G.lights,G.fog,{color:{value:new ue(0)},opacity:{value:1}}]),vertexShader:ae.shadow_vert,fragmentShader:ae.shadow_frag}};$r.physical={uniforms:Ve([$r.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new re},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new re},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new re},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new re},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new re},sheen:{value:0},sheenColor:{value:new ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new re},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new re},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new re},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new re},attenuationDistance:{value:0},attenuationColor:{value:new ue(0)},specularColor:{value:new ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new re},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new re},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new re}}]),vertexShader:ae.meshphysical_vert,fragmentShader:ae.meshphysical_frag};var sn=(1+Math.sqrt(5))/2,Sn=1/sn,w0=[new U(-sn,Sn,0),new U(sn,Sn,0),new U(-Sn,0,sn),new U(Sn,0,sn),new U(0,sn,-Sn),new U(0,sn,Sn),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)];var E0=new Float32Array(16),A0=new Float32Array(9),C0=new Float32Array(4);var R0={[Bs]:zs,[ks]:Gs,[Vs]:Ws,[kn]:Hs,[zs]:Bs,[Gs]:ks,[Ws]:Vs,[Hs]:kn};function Kr(a,e,t,n,i){let s=1+.17*(a.muscle-50)/50,r=(a.tissue-50)/50,o=[.77,.59,.92,.65,.51,.83][a.style]??.75,l=m=>m===4?.91-.06*r:.84-.12*r;function c(m,T){let R=[];for(let{e:w,k:b}of e)for(let A of[w,b]){let _=2*Math.acos(Math.min(1,Math.abs(A.quaternion.w))),x=Math.max(0,Math.min(1,(_-.07)/(A===b?1.55:1.65)));R.push((A===b?62:40)*s*(1/Math.sqrt(1-(A===b?.24:.36)*x)-1))}let g=n.rotation.y*70+t.position.x*260+n.rotation.z*93;return R.push((m+1)*3.8,g+i.rotation.y*108+i.rotation.z*74+T*.5,g),R}function h(m){let T=new Float64Array(34);for(let R=0;R<5;R++)T[R]=m[R],T[R+5]=m[R]*l(R),T[R+10]=T[R+5]*o;return T[15]=m[5],T[16]=m[6],T}function u(m,T,R){function g(w,b,A,_){let x=m[w+17]+R*(A*A*(b-m[w])-2*_*A*m[w+17]);m[w+17]=x,m[w]+=x*R}for(let w=0;w<5;w++)g(w,T[w],43/Math.sqrt(s),.55),g(w+5,m[w]*l(w),30-3*r,.46),g(w+10,m[w+5]*o,17+6*o,.32);g(15,T[5],14,.26),g(16,T[6],17,.31)}let d,f,p;function y(m,T,R){let g,w;if(R){let{id:v,duration:S,f:E,probe:P,release:L}=R;if(p?.id!==v){let q=Math.ceil(S*120),J=S/q,O=Array.from({length:q},(k,V)=>P(V/q)),D=h(O[0]),F=[];for(let k=0;k<Math.ceil(3/S);k++)for(let V of O)u(D,V,J);for(let k of O)u(D,k,J),F.push(D.slice());p={id:v,n:q,states:F}}let{n:C,states:I}=p,N=E*C,B=Math.floor(N),H=I[(B+1)%C];g=I[B%C].map((q,J)=>q+(H[J]-q)*(N-B)),w=Math.min(2.5,L||0)}else(!d||T<f||T-f>.4)&&(d=h(m)),w=Math.min(.15,Math.max(0,T-f||0)),f=T,g=d;for(let v=0,S=Math.ceil(w*120);v<S;v++)u(g,m,w/S);let b=h(m),A=(v,S)=>Math.max(-S,Math.min(S,g[v]-b[v])),_=v=>Math.max(...Array.from({length:5},(S,E)=>Math.abs(A(v+E,100)))),x=A(15,36),M=A(16,26);return{muscle:g.slice(0,5),skin:g.slice(5,10),fabric:g.slice(10,15),hair:x,swing:M,readings:[_(0),_(5),Math.abs(x),Math.max(_(10),Math.abs(M))]}}return{targets:c,solve:y}}var js=[[-303,5],[-280,34],[-204,42],[-164,46],[-134,49],[-58,54],[0,59],[23,53],[38,38],[48,21],[51,0]],er=[[-462,0],[-437,44],[-395,51],[-300,62],[-202,70],[-145,74],[-85,79],[0,78],[51,49],[63,0]];function Wc(a,e){let t=1;for(;t<a.length-1&&a[t][0]<e;)t++;let[n,i]=a[t-1],[s,r]=a[t];return i+(r-i)*Math.max(0,Math.min(1,(e-n)/(s-n)))}var Qs=a=>Math.min(1,Math.max(0,a)),Qr=(a,e,t)=>Math.max(0,1-((a-e)/t)**2)**2,Yn=()=>({angle:0,muscle:0,skin:0,cloth:0,contacts:0});function jr(a,e,t,n,i,s){let r=a.geometry,o=r.attributes.position,l=o.array,c=1+.17*(n.muscle-50)/50,h=(n.tissue-50)/50,u=c+.12*h,d=[Yn(),Yn(),Yn(),Yn(),Yn()],f={active:!0,zones:d,peak:0,contacts:0,vertices:0},p=new Map;t.forEach(({a:b,e:A,l:_,k:x},M)=>{p.set(b,[M*2,-A.position.y,279,js]),p.set(_,[M*2+1,-x.position.y,433,er])});let y=[],m=0;for(let[b,A]of e){let _=p.get(A),x=m===0;if(x||_)for(let M=0;M<b.p.length;M+=3){let v=b.p[M],S=b.p[M+1],E=b.p[M+2],P=Math.hypot(v,E);if(P<1)continue;let L=m+M;if(x){if(S<=1090||S>=1420)continue;let C=Qr(S,1267,177);y.push([L,4,l[L],l[L+1],l[L+2],v/176,E/112,C,0,0,0])}else if(i!==1){let[C,I,N,B]=_,H=-S/I;if(H<.06||H>.93)continue;let q=C%2===0,J=v/P,O=E/P,D=Qr(H,q?.54:.48,.46)*(.27+.73*Qs(.52+O*.64)),F=Wc(B,-N*H)*u/Math.hypot(J,O/1.1),k=P-F,V=i===0&&P>F*.54&&H>.16&&H<.83;y.push([L,C,l[L],l[L+1],l[L+2],J,O,D,k,V?1:0,D*(H-.54)*1.1])}}m+=b.p.length}f.vertices=y.length;let T=new Float32Array(y.flat()),R=!0,g=!0;function w(b,A){f.inertia=A?.readings||[0,0,0,0],f.signed=A?[A.muscle[0],A.skin[0],A.hair,A.swing]:null,f.active=R,f.contacts=0,f.peak=0;for(let x of d)x.contacts=0,x.cloth=0;for(let x=0;x<2;x++){let{e:M,k:v,flex:S}=t[x];for(let E=0;E<2;E++){let P=E?v:M,L=d[2*x+E],C=2*Math.acos(Qs(Math.abs(P.quaternion.w))),I=R?Qs((C-.07)/(E?1.55:1.65)):0,N=1-(E?.24:.36)*I,B=1/Math.sqrt(N);L.angle=C*180/Math.PI,L.muscle=(E?62:40)*c*(B-1),L.skin=L.muscle*(.84-.12*h),!E&&S&&S.scale.set(B,N,B)}}let _=d[4];if(_.muscle=R?(b+1)*3.8:0,_.skin=_.muscle*(.91-.06*h),A&&i!==1&&d.forEach((x,M)=>{if(x.muscle=A.muscle[M],x.skin=A.skin[M],M===0||M===2){let v=1+x.muscle/(40*c);t[M/2].flex?.scale.set(v,1/(v*v),v)}}),!(!g&&!R)){for(let x=0;x<T.length;x+=11){let M=T[x],v=T[x+1],S=d[v],E=T[x+7],P=0,L=0;if(R)if(i===1)P=S.muscle*E*.72;else if(i===2)P=S.muscle*E*(v===4?1:v%2===0?.33:1);else{let C=S.skin*E;if(L=T[x+10]*S.skin,P=C,i===0){let I=[.77,.59,.92,.65,.51,.83][n.style]??.75,N=A?A.fabric[v]*E:C*I,B=T[x+9]?C+1.5-T[x+8]:0;P=Math.max(N,B),B>N&&(S.contacts++,f.contacts++),L*=I*.46,A&&(L+=A.swing*E*(v%2?.23:.45)),S.cloth=Math.max(S.cloth,P)}}f.peak=Math.max(f.peak,P),l[M]=T[x+2]+P*T[x+5],l[M+1]=T[x+3]+L,l[M+2]=T[x+4]+P*T[x+6]}o.needsUpdate=!0,s===0&&r.computeVertexNormals(),g=!1}}return{state:f,drive:w,get enabled(){return R},set(b){R!==b&&(R=b,g=!0)}}}var Fi={eyeKind:0,noseKind:0,lipKind:0,featureMix:85,upperThird:50,midThird:50,lowerThird:50,fiveEyes:50,foreheadZ:50,peakZ:50},Oi=[[3,2,3],[2,2,2],[7,3,4],[6,4,1],[4,2,3],[5,1,2],[1,4,1],[8,3,4],[3,2,3],[9,3,2],[5,1,3],[7,2,2],[1,1,1]],tr=[[0,-18,-15,8,-20,21,-8,25,1,17,8,-1,21,-20,7,0,0],[0,-14,-9,6,-12,24,-12,21,-5,18,3,2,12,-16,6,12,10],[0,-15,-20,12,-17,22,-6,23,4,15,10,1,17,-18,5,3,6],[0,-15,-18,10,-21,21,-5,23,4,14,10,-3,20,-18,7,0,1],[0,-12,-15,7,-15,23,-10,23,-2,16,6,-1,15,-21,6,7,7],[0,-12,-13,9,-12,23,-6,19,1,12,5,-3,12,-18,5,10,4],[0,-14,-9,9,-12,24,-5,19,1,13,4,-1,11,-16,6,14,1],[0,-21,-19,12,-24,20,-5,24,4,14,12,0,24,-19,9,-12,0],[0,-17,-19,10,-17,22,0,21,6,16,10,0,18,-19,7,2,-17],[0,-10,-14,10,-13,24,-14,21,-6,18,6,1,19,-17,7,5,16]],Xc=[[0,0,0,0],[17,4,-10,-3],[-10,14,-8,15],[-8,-6,24,-6],[22,2,5,-10]],qc=[[0,0,0],[12,-22,-3],[-15,15,12],[1,26,-2],[18,5,19]];function nr(a){let e={...Fi,...a,_faceResolved:!0},t=e.featureMix/100,n=u=>(e[u]-50)/50,i=(u,d)=>{let f=e[u];e[u]+=d*Math.min(1,(d>0?100-f:f)/32)},[s,r,o]=["upperThird","midThird","lowerThird"].map(u=>1+.13*n(u)),l=3*s/(s+r+o)-1,c=1-3*o/(s+r+o);i("eyeLevel",-190*l),i("brow",-43*l),i("noseY",-175*c),i("lipY",-104*c),i("gap",29*n("fiveEyes")),i("eyes",-13*n("fiveEyes"));let h=tr[e.eyeKind].map((u,d)=>tr[0][d]+t*(u-tr[0][d]));if(i("canthus",h[15]),i("tilt",h[16]),e.eyeKind&&t){let[,u,d,f,p,y,m,T,R,g,w,b,A,_,x]=h;e.lid={top:"M-23 3 C"+[u,d,f,p,y,m].join(" "),base:" Q"+[T,R,g,w].join(" ")+" Q"+[b,A,_,x].join(" "),x:y,y:m},e.lid.depth=Math.max(.6,Math.min(1.17,(A-p)/41))}for(let[u,d]of[[Xc[e.noseKind],["bridge","nose","noseWidth","noseY"]],[qc[e.lipKind],["lips","lipHeight","smile"]]])d.forEach((f,p)=>i(f,t*u[p]));return e.crestOffset=n("foreheadZ")*6,e.zygoma=n("peakZ")*5,e.nasalCurve=[0,1,-1,-.5,2.9][e.noseKind]*t,e.cupid=[0,-.3,2,1,.1][e.lipKind]*t,e}var ea=["原生","潮鳍","枝角"],ta=["山居","河港","商埠"],na=["巡路","驿使","仓守"],Zn=a=>1+(a.stature-50)*.002,bn=a=>1+(a.breadth-50)*.002;function ia(a,e){if(!e)return a;let{lineage:t,culture:n,vocation:i}=e,s=[["#496d60","#aad8bd"],["#118e90","#afefff"],["#7551a0","#ffcd78"]][n],[r,o,l]=[[5,4,76],[4,6,92],[1,3,36]][i];return{...a,form:e.form??a.form,lineage:t,culture:n,vocation:i,accent:s[0],trim:s[1],style:r,jewel:o,stride:l,irisGem:[0,1,1][t],tilt:[50,64,43][t],crest:t===1?72:57}}var wn=Math.PI,ir=2*wn,ut=Math.sin,Tn=Math.cos,sa=[{id:"idle",name:"呼吸",duration:4},{id:"walk",name:"行走",duration:1.2},{id:"run",name:"奔跑",duration:.8},{id:"bow",name:"低首",duration:2},{id:"pose",name:"警觉",duration:3},{id:"dance",name:"摆尾",duration:4}];function ra(a,e){let t=a.form+1,n=t===2?.39:.55,i=.61*Zn(a),s=.208*bn(a),r=i*.568,o=.063,l=new Ot,c=[],h=[],u=[],d=[],f=[],p=[],y=[],m=[],T=[],R=[24,13,7][e];function g(O,D,F,k,V){let Z=new vn,ie=new U(F,k,V);return Z.name=D,Z.slot=c.length,Z.position.copy(ie),O&&(Z.position.sub(u[O.slot]),h.push([O,Z])),(O||l).add(Z),c.push(Z),u.push(ie),Z}function w(O,D,F,k){let V=f.length/3;for(let Z=0;Z<=F;Z++)for(let ie=0;ie<D;ie++){let[Y,$,ee,Q,ne=O,ce=0]=k(ir*ie/D,Z/F,Z);f.push(Y,$,ee);let K=new ue(Q);if(p.push(K.r,K.g,K.b),y.push(O.slot,ne.slot,0,0),m.push(1-ce,ce,0,0),Z){let j=V+(Z-1)*D+ie,he=V+(Z-1)*D+(ie+1)%D;T.push(j,he,j+D,j+D,he,he+D)}}}function b(O,D,F,k,V,Z,ie,Y,$=R){w(O,$,Math.max(4,$>>1),(ee,Q)=>[D+V*ut(wn*Q)*ut(ee),F-Z*Tn(wn*Q),k+ie*ut(wn*Q)*Tn(ee),Y])}function A(O,D,F=R){w(O,F,D.length-1,(k,V,Z)=>{let[ie,Y,$,ee,Q,ne,ce,K]=D[Z];return[ie+ee*ut(k),Y,$+Q*Tn(k),ne,ce,K]})}let _="#fff0d5",x="#182841",M=a.trim,v=a.accent,S=new ue(a.hair).lerp(new ue(v),.42),E=g(null,"Thorax",0,i,0),P=g(E,"Neck",0,i+.06,n),L=g(P,"Head",0,i+.36,n+.18),C=i+.36,I=n+.18;b(E,0,i,0,s+.014,.205,n+.225,S),b(E,0,i-.09,0,s*.87,.137,n+.12,_),b(P,0,i+.177,n+.078,.174,.255,.18,S),b(P,0,i+.1,n+.192,.139,.192,.096,_);for(let O=0;O<3;O++)b(P,0,i+.165+O*.024,n+.11,.187,.033,.177,O===1?v:M);b(P,0,i+.115,n+.31,.044,.063,.024,M),b(P,0,i+.116,n+.33,.026,.04,.012,a.iris);for(let O=0;O<t;O++){let D=n-2*n*O/(t-1);b(E,0,i+.135,D,s*1.04,.115,.196,v),b(E,0,i+.165,D,s*.98,.09,.178,M),b(E,0,i+.188,D,s*.91,.076,.157,S);for(let F of[-1,1]){let k=s*F,V=(F<0?"R":"L")+O,Z=g(E,"Hip_"+V,k,i,D),ie=g(Z,"Knee_"+V,k,i-r,D),Y=g(ie,"Paw_"+V,k,i-r*2,D),$=i-r*2;if(d.push({hip:Z,knee:ie,foot:Y,s:F,z:D,i:O,phase:(O+(F<0?1:0))%2*.5}),b(Z,k,i-.066,D,.099,.15,.126,S),A(Z,[[k,i-r,D,.052,.057,x,ie,.5],[k,i-.19,D,.071,.074,S],[k,i-.056,D,.09,.095,v]]),b(ie,k,i-r,D,.061,.061,.061,x),b(ie,k+F*.053,i-r,D,.014,.044,.044,M,Math.max(6,R>>1)),A(ie,[[k,$,D,.043,.047,x,Y,.3],[k,$+.085,D,.047,.05,v],[k,$+.105,D,.049,.053,M],[k,$+.129,D,.048,.051,x],[k,i-r,D,.053,.057,x,Z,.5]]),b(Y,k,$,D+.027,.072,o,.115,x),e!==2)for(let ee of[-1,0,1])b(Y,k+ee*.035,$-.016,D+.104,.02,.028,.038,_,9)}}b(L,0,C,I,.202,.18,.193,S),b(L,0,C-.06,I+.095,.177,.104,.135,_),b(L,0,C-.046,I+.187,.095,.061,.096,_),b(L,0,C-.018,I+.275,.045,.026,.023,x);for(let O of[-1,1]){let D=O*.119,F=g(L,O<0?"Ear_R":"Ear_L",D,C+.087,I),k=.23+.001*a.crest;A(F,[[D,C+.078,I,.091,.075,S],[O*.148,C+.185,I-.026,.068,.049,v],[O*.188,C+k,I-.045,.005,.005,M]]),A(F,[[D,C+.117,I+.059,.053,.018,_],[O*.15,C+.18,I+.023,.033,.014,a.streak],[O*.177,C+k-.039,I-.022,.002,.004,M]]);let V=.039+a.eyes*19e-5;if(b(L,O*.096,C+.006,I+.165,V,.054,.023,x),b(L,O*.096,C+.002,I+.181,V*.75,.042,.014,O<0?a.iris:a.iris2),b(L,O*.096,C+.007,I+.194,.014,.031,.006,x,12),b(L,O*.089,C+.026,I+.2,.01,.01,.005,"#ffffff",9),b(L,O*.116,C+.073,I+.139,.039,.011,.011,M,10),a.lineage===2&&A(F,[[D,C+.108,I-.048,.029,.031,M],[O*.218,C+.189,I-.12,.024,.023,M],[O*.24,C+.31,I-.19,.003,.003,_]]),a.lineage===1)for(let Z=0;Z<3;Z++)b(L,O*(.183+.018*Z),C-.07+Z*.042,I-.03,.079,.019,.107,Z===1?M:v,12)}b(L,0,C+.104,I+.154,.021,.044,.015,M);let N=E;for(let O=0;O<5;O++){let D=-n-.06-O*.135,F=i+O*.063,k=g(N,"Tail_"+O,0,F,D),V=[.078,.112,.125,.095,.057][O];b(k,0,F+.031,D-.07,V,V,.139,O>2?_:O===2?M:S),N=k}let B=new Et;B.setAttribute("position",new Ze(f,3)),B.setIndex(T),B.setAttribute("color",new Ze(p,3)),B.setAttribute("skinIndex",new Nt(y,4)),B.setAttribute("skinWeight",new Ze(m,4)),B.computeVertexNormals();let H=new Wn({vertexColors:!0,roughness:.68,side:qn}),q=new en(B,H);q.name="Guardian",l.add(q),l.updateMatrixWorld(!0),q.bind(new tn(c)),q.frustumCulled=!1;function J(O,D){let F=sa.find($=>$.id===D)||sa[0],k=(O/F.duration%1+1)%1,V=ir*k,Z=D==="walk"||D==="run",ie=Z?(D==="run"?.166:.116)*(.8+.004*a.stride):0,Y=D==="bow"?.5-.5*Tn(V):0;E.position.y=i+.013*ut(V*(Z?2:1))-.045*Y,P.rotation.x=.038*ut(V)+.52*Y,L.rotation.set(.03*ut(2*V)+.24*Y,(D==="pose"?.62:.115)*ut(V),.055*Tn(V));for(let $ of c)$.name.startsWith("Tail_")&&($.rotation.y=(D==="dance"?.29:.095)*ut(V-Number($.name.at(-1))*.43)),$.name.startsWith("Ear_")&&($.rotation.z=($.name==="Ear_R"?1:-1)*(.1+.085*Tn(2*V)));for(let $ of d){let ee=(k+$.phase)%1,Q=2*ee-1,ne=ee<.5?ie*(1-4*ee):ie*(2*Q-1-2*ut(ir*Q)/wn),ce=Z&&ee>=.5?(D==="run"?.142:.091)*ut(wn*Q)**2:0,K=E.position.y-o-ce,j=($.i===0?-1:1)*Math.acos(Math.min(1,Math.hypot(K,ne)/(2*r)));$.hip.rotation.x=-Math.atan2(ne,K)-j,$.knee.rotation.x=2*j,$.foot.rotation.x=-$.hip.rotation.x-$.knee.rotation.x}l.updateMatrixWorld(!0)}return J(0,"idle"),{root:l,sample:J,rig:{axis:E,head:L,edges:h,nodes:c,legs:d,sole:o,half:n},dispose(){q.skeleton.dispose(),B.dispose(),H.dispose(),l.removeFromParent()}}}var le=Math.PI*2,{sin:z,cos:W,exp:rn,sqrt:da,pow:Gt,abs:ye}=Math,Ne=(a,e=0,t=1)=>Math.min(t,Math.max(e,a)),Xe=(a,e,t)=>a+(e-a)*t;function fe(a,e,t){let n=Ne((t-a)/(e-a));return n*n*(3-2*n)}var se="#152340",Me="#ecf7ff",ve="#f4c784",$e="#95f6ff",aa="#c99165",rr={shoulder:50,waist:50,hip:50,thorax:50,arms:50,femur:50,muscle:50,tissue:50,cranium:50,bearing:50,warmth:50,vitality:50,demeanor:0},an={...rr,...Fi,frameType:0,frameMix:88,form:0,lineage:0,culture:0,vocation:0,stature:50,breadth:50,crest:50,stride:50,body:0,face:45,chin:49,jaw:46,cheek:46,skin:"#ffdec9",eyes:55,tilt:53,gap:51,brow:49,nose:48,smile:62,lips:58,iris:"#157fba",iris2:"#157fba",mark:1,eyeLevel:50,eyeOpen:43,irisSize:50,browShape:0,noseWidth:50,lipTint:"#c84758",cut:0,hair:"#c3dbee",fringe:48,accent:"#2978b4",style:0,jewel:6,point:52,chinZ:51,cheekbone:50,temple:50,bridge:49,noseY:49,lipY:46,lipHeight:46,irisGem:1,pupil:49,browWeight:48,lash:68,canthus:44,socket:52,shadow:"#bd6569",shadowAmt:51,blush:"#e96669",blushAmt:42,streak:"#87b6bf",ombre:42,curl:47,trim:"#ffcd78"},_e=["#172943","#393654","#70494c","#a36755","#f4cf93","#c3dbee","#f7f5fc","#8a78b3","#87b6bf","#eaafbc","#466196","#b04d62","#171424","#393137","#726579","#ed8d6f","#9054a7","#47616b"],xe=["#157fba","#4488c2","#39baa4","#607947","#a471ce","#523555","#da8d34","#7d4733","#af4166","#7798ae","#5d51bd","#29667c","#d3973b","#2b7fe8","#efcf83"],st=["#2978b4","#1d385e","#118e90","#7551a0","#dd7781","#a64654","#d9893a","#496d60","#374764","#83bfdb","#3b2843","#595262"],Rn=["#ffcd78","#ffefcd","#99eee6","#86bcf7","#f9aaca","#afefff","#e2d5fb","#fff5ef","#c3966c","#ef8b8e","#aad8bd","#de9c64"],dt=["#ffeadc","#ffdec9","#f5c9af","#eaae87","#d58f69","#b97555","#945639","#673e32"],He=["#c84758","#ed766f","#c27259","#d15379","#962854","#a83035","#a75341","#804468","#62384d","#ee9c84"],Jn=["#e96669","#bd6569","#c84f6b","#b8808b","#cd563e","#b84b5e","#92547e","#743f50","#955764","#b47e57","#6e688e","#7d4a3b"],ge=(a,e,t,n)=>({group:a,key:e,label:t,options:n,type:n[0].startsWith("#")?"color":"choice"}),te=(a,e,t)=>({group:a,key:e,label:t,type:"range",min:0,max:100,step:1}),Ee="脸型",kt="五官",En="发型",Bi="服饰",Vt="唇鼻",An="妆容",Ht="眼妆",Vi=[ge("根系","lineage","族群",ea),ge("根系","culture","地域风格",ta),ge("根系","vocation","职业",na),te("根系","stature","纵向比例"),te("根系","breadth","横向比例"),te("根系","crest","附肢伸展"),te("根系","stride","步幅"),ge("形态","form","身体结构",["人形","四足灵兽","六足灵兽"]),ge(Ee,"body","体型",["纤秀","挺拔"]),ge(Ee,"skin","肤色",dt),te(Ee,"face","脸部宽度"),te(Ee,"jaw","下颌宽度"),te(Ee,"chin","下巴长度"),te(Ee,"cheek","面颊饱满度"),te(Ee,"cheekbone","颧骨高度"),te(Ee,"temple","太阳穴宽度"),te(Ee,"point","下巴圆润度"),te(Ee,"chinZ","下巴前后"),te(kt,"eyes","眼睛大小"),te(kt,"gap","双眼间距"),te(kt,"tilt","眼尾倾角"),te(kt,"brow","眉峰高度"),te(kt,"eyeLevel","双眼高度"),te(kt,"eyeOpen","眼型圆润度"),te(kt,"canthus","眼型修长感"),te(kt,"socket","眼窝深度"),ge(Ht,"iris","右眼",xe),ge(Ht,"iris2","左眼",xe),ge(Ht,"irisGem","虹膜纹样",["澄光","四芒","星环","花瓣","竖瞳"]),te(Ht,"irisSize","虹膜大小"),te(Ht,"pupil","瞳孔大小"),ge(Ht,"browShape","眉形",["自然","平眉","上扬","新月眉","剑眉","柳叶眉","八字眉"]),te(Ht,"browWeight","眉毛粗细"),te(Ht,"lash","睫毛浓度"),te(Vt,"nose","鼻尖高度"),te(Vt,"noseWidth","鼻翼宽度"),te(Vt,"noseY","鼻尖位置"),te(Vt,"bridge","鼻梁高度"),te(Vt,"lips","唇部宽度"),te(Vt,"lipY","双唇位置"),te(Vt,"lipHeight","丰唇程度"),te(Vt,"smile","嘴角弧度"),ge(An,"lipTint","唇色",He),ge(An,"blush","腮红",Jn),te(An,"blushAmt","腮红浓度"),ge(An,"shadow","眼影",Jn),te(An,"shadowAmt","眼影浓度"),ge(An,"mark","妆饰",["素颜","泪痣","雀斑","星砂","月牙","露珠","花钿"]),ge(En,"cut","发型",["海月长发","潮汐短发","星瀑高马尾","银杏短发","双星束发","海风碎发","珊瑚卷发","双月盘髻","逆风背梳","夜樱姬切"]),ge(En,"hair","发色",_e),te(En,"fringe","刘海长度"),te(En,"curl","发丝弯度"),ge(En,"streak","发梢颜色",_e),te(En,"ombre","渐染浓度"),ge(Bi,"style","套装",["白昼领航","午夜航线","海岸便装","潮汐礼裙","星弧风衣","逐浪运动"]),ge(Bi,"accent","配色",st),ge(Bi,"trim","镶边",Rn),ge(Bi,"jewel","配饰",["无","星坠耳饰","星轨发夹","圆框眼镜","光翼耳机","樱花簪","银羽星冠","日落镜框"]),ge(Ee,"frameType","基础轮廓",["原版","清秀","方正","圆润","长脸","菱形","短方"]),te(Ee,"frameMix","骨相强度"),ge(Ee,"eyeKind","眼型",["原版","丹凤眼","桃花眼","杏眼","瑞凤眼","柳叶眼","细长眼","圆眼","下垂眼","猫眼"]),ge(Ee,"noseKind","鼻型",["原版","直鼻","翘鼻","圆鼻","弧鼻"]),ge(Ee,"lipKind","唇型",["原版","薄唇","弓唇","丰唇","微笑唇"]),te(Ee,"featureMix","形态融合"),te(Ee,"upperThird","上庭"),te(Ee,"midThird","中庭"),te(Ee,"lowerThird","下庭"),te(Ee,"fiveEyes","五眼间距"),te(Ee,"foreheadZ","额部起伏"),te(Ee,"peakZ","双颧起伏"),...Object.entries({shoulder:"肩宽",thorax:"胸廓",waist:"腰围",hip:"骨盆宽度",arms:"臂长",femur:"大腿占比",muscle:"肌量",tissue:"软组织厚度",cranium:"头身比例",bearing:"躯干前倾",warmth:"冷暖",vitality:"血色"}).map(([a,e])=>te("形态",a,e)),ge("形态","demeanor","神态",["自然","沉静","凌厉","温和","慵懒","灵动"])],H0=[["澄澜",{}],["星遥",{body:1,cut:5,hair:_e[0],iris:xe[12],iris2:xe[13],skin:dt[2],style:1,jewel:1,face:53,jaw:38,eyes:54,gap:48,eyeOpen:52,canthus:62,tilt:62,brow:49,mark:0,browShape:4,browWeight:27,irisSize:56,lipTint:He[2],streak:_e[10],irisGem:2,lash:23,blushAmt:19}],["藤音",{cut:2,hair:_e[2],iris:xe[2],iris2:xe[2],skin:dt[3],style:2,jewel:2,accent:st[2],mark:2,gap:58,cheek:71,chin:39,smile:78,browShape:1,eyeOpen:63,lipTint:He[1],streak:_e[15],irisGem:3}],["临深",{body:1,cut:1,hair:_e[5],iris:xe[4],iris2:xe[4],style:0,jewel:4,accent:st[3],mark:0,jaw:64,eyes:34,gap:45,brow:65,eyeLevel:44,noseWidth:61,lipTint:He[6],lash:27,point:75,blushAmt:12,streak:_e[7]}],["微曦",{cut:3,hair:_e[9],iris:xe[4],iris2:xe[4],skin:dt[0],style:1,jewel:3,accent:st[4],mark:4,face:41,cheek:56,chin:65,tilt:41,irisSize:62,browShape:3,lipTint:He[3],streak:_e[16],blushAmt:33}],["星葵",{cut:4,hair:_e[7],iris:xe[6],iris2:xe[6],style:2,jewel:2,accent:st[3],mark:3,eyes:65,tilt:64,brow:38,smile:80,browShape:2,eyeLevel:58,streak:_e[9],irisGem:2}],["珑月",{cut:6,hair:_e[12],iris:xe[8],iris2:xe[8],style:3,accent:st[5],skin:dt[1],jewel:5,mark:6,chin:62,jaw:44,eyes:56,eyeOpen:35,canthus:72,tilt:68,lipTint:He[4],irisGem:3,streak:_e[11],ombre:76,curl:73,shadow:Jn[2],shadowAmt:84}],["沧阳",{body:1,cut:8,hair:_e[4],iris:xe[11],iris2:xe[11],style:4,jewel:7,accent:st[10],skin:dt[4],jaw:69,chin:63,point:74,eyes:49,eyeOpen:35,browWeight:85,canthus:70,irisGem:0,lash:24,streak:_e[3],bridge:70,lipTint:He[7],blushAmt:10,shadowAmt:20}],["绫汐",{cut:7,hair:_e[13],streak:_e[9],ombre:68,iris:xe[7],iris2:xe[7],jewel:5,accent:st[4],style:3,trim:Rn[1],irisGem:3,mark:2,chin:43,smile:69,eyeOpen:53,browWeight:27,skin:dt[2]}],["逐青",{body:1,cut:5,hair:_e[17],iris:xe[2],iris2:xe[2],style:5,accent:st[7],trim:Rn[2],face:66,jewel:0,skin:dt[5],eyes:47,browShape:1,browWeight:73,bridge:57,lash:12,blushAmt:18,streak:_e[8],irisGem:2,lipTint:He[7]}],["冬鹭",{cut:9,hair:_e[0],iris:xe[9],iris2:xe[9],style:4,accent:st[1],trim:Rn[2],jewel:6,streak:_e[5],ombre:74,tilt:62,eyeOpen:32,mark:5,chin:53,canthus:75,shadow:Jn[10],irisGem:4,lipTint:He[5]}],["绯晖",{body:1,cut:2,hair:_e[11],iris:xe[6],iris2:xe[8],style:4,accent:st[5],trim:Rn[3],skin:dt[3],jewel:1,face:56,jaw:53,eyes:49,chin:61,lipTint:He[7],irisGem:4,streak:_e[0],blushAmt:14,lash:26,browShape:4}],["杜衡界",{body:1,cut:1,hair:_e[12],streak:_e[8],ombre:37,fringe:34,curl:33,skin:dt[2],iris:xe[14],iris2:xe[13],irisGem:1,style:4,accent:st[8],trim:Rn[10],jewel:0,mark:0,face:52,jaw:54,chin:54,point:61,cheek:43,eyes:46,eyeOpen:43,canthus:68,tilt:60,irisSize:51,browShape:0,browWeight:47,brow:54,lash:18,lipTint:He[6],smile:58,bridge:60,blushAmt:9,shadowAmt:14}]].map(([a,e],t)=>({name:a,look:{...an,...e,eyeKind:Oi[t][0],noseKind:Oi[t][1],lipKind:Oi[t][2],frameType:[3,1,6,4,5,1,4,6,3,2,5,3,2][t]}})),oa="body skin face jaw chin cheek eyes gap tilt brow nose lips smile iris iris2 mark cut hair fringe style accent jewel".split(" ").map(a=>Vi.find(e=>e.key===a));function pa(a=Math.random){let e=r=>r[Math.floor(a()*r.length)],t={...an};for(let r of oa)t[r.key]=r.type==="range"?Math.round(13+74*a()):r.type==="color"?e(r.options):Math.floor(a()*r.options.length);a()<.8&&(t.iris2=t.iris),t.cut=e(t.body?[1,5,8,5,1,2,8,1]:[0,1,2,3,4,0,2,6,6,7,9]),a()<.6&&(t.skin=e(dt.slice(0,5))),a()<.4&&(t.mark=0),t.smile=Math.round(40+46*a());let n=(t.face<<24)+(t.eyes<<16)+(t.chin<<8)+t.jaw,i=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,s=r=>r[Math.floor(i()*r.length)];for(let r of Vi)!oa.includes(r)&&!(r.key in rr)&&!(r.key in Fi)&&r.key!=="form"&&!r.key.startsWith("frame")&&(t[r.key]=r.type==="range"?Math.round(19+62*i()):r.type==="color"?s(r.options):Math.floor(i()*r.options.length));t.body&&(t.eyes=32+Math.floor(i()*27),t.blushAmt=Math.floor(31*i()),t.lash=Math.floor(43*i()),t.style=s([0,1,2,4,5,5,4]),t.browWeight=46+Math.floor(46*i())),t.lipTint=s(t.body?[He[2],He[6],He[7]]:He),i()<.4&&(t.ombre=0),i()<.66&&(t.blush=s(Jn.slice(0,5))),t.frameType=1+Math.floor(6*i()),t.frameMix=55+Math.floor(46*i());for(let r of Object.keys(rr))t[r]=r==="demeanor"?Math.floor(6*i()):Math.round(24+52*i());return t.eyeKind=1+Math.floor(i()*9),t.noseKind=1+Math.floor(i()*4),t.lipKind=1+Math.floor(i()*4),t}var Yc={value:0};var Wt=a=>typeof a=="string"?new ue(a):a,pe=(a,e,t)=>Wt(a).clone().lerp(Wt(e),t),Pe=(a,e)=>Wt(a).clone().multiplyScalar(e),ma=a=>typeof a=="string"?a:"#"+a.getHexString(),X=a=>(a-50)/50,Ie=(a,e,t)=>new U(a,e,t);function ft(a,e=0,t=0,n=0){let i=new Ot;return a.add(i),i.position.set(e,t,n),i}var ze=class{constructor(e){this.n=e,this.p=[],this.c=[],this.f=[]}grid(e,t,n,i=!1){let s=i?e:e+1,r=this.p.length/3;for(let o=0;o<=t;o++)for(let l=0;l<s;l++){let[c,h,u,d]=n(l/e,o/t,l,o),f=Wt(d);if(this.p.push(c,h,u),this.c.push(f.r,f.g,f.b),o&&l<e){let p=r+(o-1)*s+l,y=r+(o-1)*s+(l+1)%s;this.f.push(p,y,p+s,p+s,y,y+s)}}}rings(e,t,n=this.n,i){this.grid(n,e.length-1,(s,r,o,l)=>{let[c,h,u,d=0,f=0,p]=e[l],y=le*s,m=[d+h*z(y),c,f+u*W(y),p||t];return i?i(m,y,r,o,l):m},!0)}ball(e,t,n,i,s,r,o,l=this.n,c=Math.max(4,l>>1)){this.grid(l,c,(h,u)=>[e+i*z(u*Math.PI)*z(h*le),t-s*W(u*Math.PI),n+r*z(u*Math.PI)*W(h*le),o],!0)}cable(e,t,n,i=6){let s=Ie(1,0,0),r=e.map((o,l)=>{let c=e[Math.max(0,l-1)],h=e[Math.min(e.length-1,l+1)],u=Ie(h[0]-c[0],h[1]-c[1],h[2]-c[2]).normalize();ye(u.dot(s))>.999&&(s=Ie(0,0,1));let d=new U().crossVectors(u,s).normalize();return s=new U().crossVectors(d,u).normalize(),[s,d]});this.grid(i,e.length-1,(o,l,c,h)=>{let[u,d,f,p=t,y=n]=e[h],[m,T]=r[h],R=p*W(o*le),g=p*z(o*le);return[u+m.x*R+T.x*g,d+m.y*R+T.y*g,f+m.z*R+T.z*g,y]},!0)}patch(e,t){let n=this.p.length/3;e.forEach(([i,s,r,o=t],l)=>{this.p.push(i,s,r);let c=Wt(o);this.c.push(c.r,c.g,c.b),l>=2&&this.f.push(n,n+l-1,n+l)})}toGeometry(){let e=new Et;return e.setAttribute("position",new Ze(this.p,3)),e.setAttribute("color",new Ze(this.c,3)),this.uv&&e.setAttribute("uv",new Ze(this.uv,2)),e.setIndex(this.f),e.computeVertexNormals(),e}install(e,t){if(!this.f.length)return;let n=new Ft(this.toGeometry(),t);return e.add(n),n}};function sr(a,e,t=!1,n=null){let i=new jt({vertexColors:!0,side:qn,toneMapped:!1,...a?{map:a}:{}});i.customProgramCacheKey=()=>a?"ds_porcelain_2":t?"ds_silk_2":"ds_enamel_2";let s={value:0};return a&&(i.userData.expression=s),i.onBeforeCompile=r=>{r.uniforms.lightRig=Yc,r.uniforms.expression=s,r.uniforms.mouthBase={value:a?.userData.mouthBase??.5},r.vertexShader=`varying vec3 viewN;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
viewN=normalMatrix*normal;
#ifdef USE_SKINNING
viewN=normalMatrix*mat3(bindMatrixInverse*boneMatX*bindMatrix)*normal;
#endif
`),r.fragmentShader=`varying vec3 viewN; uniform float blink,lightRig,expression,mouthBase;
`+r.fragmentShader.replace("#include <opaque_fragment>",`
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
   `),n&&(r.vertexShader=`varying vec3 loom;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
loom=position;`),r.fragmentShader=`varying vec3 loom;
`+r.fragmentShader.replace("#include <opaque_fragment>",`float thread=.045*sin((loom.x+loom.y)*2.3)*sin((loom.y-loom.x)*1.7);
      outgoingLight*=.94+thread+.03*sin(loom.x*.21+loom.y*.08);
      outgoingLight+=vec3(.036,.057,.092)*pow(max(0.,dot(n,normalize(vec3(-.64,.63,.43)))),7.);
      #include <opaque_fragment>`),r.uniforms.flare=n,r.vertexShader=`uniform vec2 flare;
`+r.vertexShader.replace("#include <skinning_vertex>",`
        #ifdef USE_SKINNING
        if(skinIndex.x<.5&&position.y<990.){
           float amount=mix(flare.x,flare.y,smoothstep(-34.,34.,position.x));
           float side=sign(position.z);
           float hem=(1.-smoothstep(741.,990.,position.y))*smoothstep(.0,123.,abs(position.z));
           transformed.z+=side*hem*max(0.,side*amount-.13)*178.;
        }
        #endif
        #include <skinning_vertex>
     `)),t&&(r.uniforms.breeze=e,r.vertexShader=`varying vec2 strand; uniform float breeze;
`+r.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
strand=uv;`).replace("#include <project_vertex>",`
       float sweep=step(.85,uv.x)*smoothstep(1.14,2.,uv.x)*(.32+.68*smoothstep(12.,360.,-position.y));
       transformed.x+=sweep*breeze;
       transformed.z+=sweep*breeze*.34;
       #include <project_vertex>
     `),r.fragmentShader=`varying vec2 strand;
`+r.fragmentShader.replace("#include <opaque_fragment>",` 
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
     `)),a&&(r.uniforms.blink=e,r.uniforms.eyeBase={value:2/3+(e.eyeBase-.6)*375/450},r.fragmentShader=`uniform float eyeBase;
`+r.fragmentShader,r.fragmentShader=r.fragmentShader.replace("#include <map_fragment>",`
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
     `))},i}var ga=[[[],[]],[[0,-1,-3,-3,-1,1,0,-1,-1,-1,0,0,0,0,0,0],[-6,-1,1,0,-2,1,0],{eyes:12,eyeOpen:21,gap:11,canthus:-10,eyeLevel:-19,brow:17,browWeight:-8,tilt:-16,lips:-15,lipY:21,noseY:19,bridge:-14,smile:19}],[[0,4,7,12,10,2,1,2,2,1,0,0,0,0,0,0],[5,4,3,4,4,-1,2],{eyes:-6,eyeOpen:-17,gap:-16,canthus:17,eyeLevel:24,brow:-10,browWeight:25,tilt:11,lips:18,lipY:-30,noseY:-30,bridge:20,noseWidth:16,socket:24,smile:-8}],[[0,5,10,12,11,6,3,1,0,0,0,0,0,0,0,0],[-12,-3,4,0,-2,0,0],{eyes:15,eyeOpen:22,gap:14,eyeLevel:-22,brow:12,noseY:22,lipY:28,lips:-11,canthus:-22,smile:16}],[[0,2,3,1,-4,-6,-5,-3,-2,0,0,0,0,0,0,0],[12,2,-1,3,5,-1,0],{eyes:-10,gap:-12,brow:16,eyeLevel:16,noseY:-30,lipY:-38,lips:7,bridge:18,eyeOpen:-14}],[[0,-1,-2,-5,-3,5,6,-1,-3,-2,0,0,0,0,0,0],[4,2,4,1,2,-2,1],{eyes:-3,gap:16,eyeLevel:9,canthus:20,tilt:24,noseY:-7,lipY:-13,lips:12,eyeOpen:-12,browWeight:15}],[[0,8,15,16,9,1,0,2,2,1,0,0,0,0,0,0],[-8,4,0,2,1,0,4],{eyes:-6,eyeLevel:-4,canthus:14,gap:-9,lips:19,lipY:16,noseY:19,noseWidth:20,browWeight:21,brow:-14}]];function _a(a){if(a._faceResolved)return a;if(!a.frameType||!a.frameMix)return nr(a);let e={...a,_faceResolved:!0},t=a.frameMix*.01;for(let[n,i]of Object.entries(ga[a.frameType][2])){let s=a[n],r=i*t;e[n]=s+r*Math.min(1,(r>0?100-s:s)/32)}return nr(e)}function Zc(a,e,t=!1){a=_a(a);let n=document.createElement("canvas"),i=e===0?1280:e===1?384:128;n.width=i,n.height=i*1.5;let s=t?document.createElement("canvas"):null;s&&(s.width=768,s.height=288);let r=n.getContext("2d");r.setTransform(i/300,0,0,i/300,i*.5,i*.5);let o=(E,P,L)=>ma(pe(E,P,L));function l(E,P,L,C,I,N=0){r.beginPath(),r.ellipse(E,P,L,C,N,0,le),r.fillStyle=I,r.fill()}function c(E,P,L=0){let C=typeof E=="string"?new Path2D(E):E;L>0?(r.lineWidth=L,r.strokeStyle=P,r.stroke(C)):(r.fillStyle=P,r.fill(C))}let h=(E,P,L,C,I)=>{r.save(),r.translate(E,P),r.scale(L,C);let N=r.createRadialGradient(0,0,.03,0,0,1);N.addColorStop(0,I),N.addColorStop(1,I.slice(0,7)+"00"),l(0,0,1,1,N),r.restore()},u=(E,P,...L)=>{let C=r.createLinearGradient(0,E,0,P);return L.forEach((I,N)=>C.addColorStop(N/(L.length-1),I)),C};r.lineJoin=r.lineCap="round",r.fillStyle=a.skin,r.fillRect(-150,-150,300,450);let d=a.body?"#201a2b":"#311d32",f="#291a2c",p="#ad4c50",y=o(a.hair,"#382236",.7),m=40.5+X(a.gap)*5+X(a.face)*2.6,T=1+.18*X(a.eyes),R=(a.body?.71:.955)*(1+.22*X(a.eyeOpen)),g=Math.min(1+.11*X(a.canthus),(89+9*X(a.face)-m)/(28*T)),w=49-X(a.noseY)*8,b=77-X(a.lipY)*8,A=(E,P)=>E+Math.round(Ne(P)*255).toString(16).padStart(2,"0"),_=17-6*X(a.eyeLevel),x=X(a.tilt)*.17+(a.body?-.047:0);function M(E){for(let P of[-1,1]){if(r.save(),r.scale(P,1),h(m+12,41,41,25,A(a.blush,a.blushAmt*.0063)),h(m+3,39,30,11,A(a.blush,a.blushAmt*.0028)),h(m+4,_-13,37,20,A(a.shadow,a.shadowAmt*.0058)),h(m+14,_-7,23,12,A(a.shadow,a.shadowAmt*.0052)),!a.body)for(let F=0;F<4;F++)c("M"+(m+3+F*3.55)+" "+(39-F*.7)+" l-2.9 4.6",A(a.blush,a.blushAmt*.009),.57);if(a.mark===5)for(let F=0;F<3;F++){let k=38+1.62*F,V=m+11+F*4;l(V,k,2.04-F*.32,2.21-F*.4,"#69a9d5"),l(V-.44,k-.44,1.3-F*.26,1.23-F*.28,"#e7ffff")}if(a.mark===6&&P===1){r.save(),r.translate(m+12,43);for(let F=0;F<5;F++)r.rotate(le/5),c("M0 0 Q-4 -5 -1 -6 L0 -5 L1 -6 Q4 -5 0 0","#c43562");l(0,0,1.3,1.3,"#ffdfb2"),r.restore()}if(a.mark===2)for(let[F,k]of[[-9,36],[-14,41],[10,36],[15,41],[5,42],[17,35],[11,46],[-22,41],[-25,35]])l(m+F,k,1,.84,"#a34d3a81");a.mark===1&&P>0&&l(m+19,35,1.55,1.43,"#4a2637"),a.mark===3&&P<0&&(r.save(),r.translate(m+12,42),c("M0 -6 Q0 0 5 0 Q0 0 0 6 Q0 0 -5 0 Q0 0 0 -6","#fff6db"),l(7,-3,1.7,1.7,"#e49344"),l(-6,3,1,1,"#fffdf7"),r.restore()),a.mark===4&&P>0&&(r.save(),r.translate(m+13,42),c("M 1 -6 C -9 -6 -7 9 4 5 C -1 5 -5 -2 1 -6","#bf5665"),r.restore()),r.translate(m,_),r.rotate(-x),r.scale(T*.998*g,T*R*(a.body?.87:1)),r.save(),r.scale(1,1/R),r.translate(0,-27-X(a.brow)*6+(a.body?3:0)-Math.max(0,R-.96)*8),r.scale(.975,1+X(a.browWeight)*.52);let L=a.body?"M-22 4 Q-13 5 8 -3 Q17 -4 25 0 Q17 -1 10 1 Q-22 11 -22 4":"M-19 2 Q6 -8 23 2 Q7 -4 -17 5 Q-20 5 -19 2";if(c([L,"M -19 0 Q -3 -3 17 -1 L 23 2 Q 10 1 -18 4 Q -21 3 -19 0","M -19 5 Q 3 1 10 -5 Q 17 -7 23 -3 Q 13 -6 7 0 Q -9 8 -19 8 Z","M -20 6 Q 4 -12 23 2 Q 5 -7 -18 8 Q -21 9 -20 6","M -21 4 Q -14 6 10 -2 Q 18 -4 25 -2 Q 18 -3 10 1 Q -17 10 -21 7 Z","M-22 6 Q-2 -8 10 -5 Q18 -4 25 1 Q14 -4 8 -2 Q-7 1 -22 8 Z","M-22 -4 Q-6 -6 23 7 Q10 6 -4 2 Q-20 -1 -22 0 Z"][a.browShape],y),e===0&&a.browShape===0&&!a.body)for(let F=0;F<11;F++){let k=-18+F*3.2;c("M"+k+" "+(1+k*k*.007)+" l3 -2.5","#301c3824",.43)}if(r.restore(),E){c("M-22 0 Q-4 17 27 1 L19 2 Q-5 12 -22 0",f),c("M18 5 Q25 4 29 -1 Q26 6 18 7",f),r.restore();continue}let C=new Path2D(a.lid?a.lid.top+a.lid.base+" Z":"M-23 3 C-18 -15 8 -20 21 -8 Q25 1 17 8 Q-1 21 -20 7 Z");c(C,u(-14,9,"#99849d","#d5ccd8","#fffafa","#fffdf6"));let I=r;if(s){r.save(),r.globalCompositeOperation="destination-out",r.fill(C),r.restore();let F=r.getTransform(),k=3/i*300;r=s.getContext("2d"),r.setTransform(F.a*k,F.b*k,F.c*k,F.d*k,384+(F.e-i*.5)*k,144+(F.f-i*.5)*k)}r.save(),s||r.clip(C);let N=P===1?a.iris2:a.iris,B=o(N,"#d3fdff",.5),H=o(N,"#13102a",.885),q=o(N,"#301d40",.45),J=1+.235*X(a.irisSize);if(r.translate(-1.14,-1.67),r.scale(J,(a.body?1.15:1)*J),l(0,0,13.8,16.1,H),l(0,.35,12.7,14.7,u(-11,15,H,q,N,B)),e<2)for(let F=0;F<26;F++){let k=F*le/26,V=6+F%4*.65,Z=W(k),ie=z(k);c("M"+V*Z+" "+V*ie+" L"+11.7*Z+" "+13.6*ie,F%3===0?"#270d3229":"#dbffff39",F%2?.43:.72)}let O=(1+X(a.pupil)*.38)*(a.irisGem===4?.47:1),D=1+X(a.pupil)*.29;if(a.irisGem===3)for(let F=0;F<8;F++)r.save(),r.rotate(le*F/8),l(0,7.2,2.4,5.8,B+"77"),r.restore();if(l(0,-1,6.9*O,9.4*D,q),l(0,-1.3,5.8*O,8.3*D,H),l(0,-1.82,4.4*O,6.52*D,"#130e24"),a.irisGem===2){r.save(),r.scale(1,1.16),c("M-9 0 a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0",B+"bd",.48);for(let F=0;F<8;F++)r.rotate(le/8),l(0,9,.67,.67,B);r.restore()}if(h(0,12,11,4,B+"9a"),c("M-10 7 C-6 13 4 13 9 8 Q1 15 -10 7",B),c("M-14 0 Q-3 -8 14 -2 L15 -17 L-15 -17 Z","#1c122e55"),r.save(),r.scale(P,1),h(-6,-6,7,7,"#c2ffffad"),l(-6,-6,3.9,3.25,"#fff",-.49),l(5,-9,1.62,1.84,"#e0f9ff"),l(7.1,6.25,2.09,1.46,"#fbfdff",-.8),a.irisGem===1&&c("M-1 6 Q-.5 9 2 9 Q-.5 9 -1 12 Q-1.5 9 -4 9 Q-1.5 9 -1 6","#fffed9"),r.restore(),r.restore(),r=I,a.lid){let{top:F,base:k,x:V,y:Z}=a.lid;r.save(),r.translate(0,-4),c(F,"#9d525984",.9),r.restore(),c(F,f,2.2+a.lash*.038),c("M"+(V-7)+" "+(Z-1)+" Q"+(V+1)+" "+Z+" "+(V+6)+" "+(Z-5)+" Q"+(V+3)+" "+(Z+2)+" "+V+" "+(Z+2)+" Z",f),c("M"+V+" "+Z+k,"#71383dbe",.95)}else{if(c("M-18 -9 Q-4 -22 16 -15","#904755a2",.96),c("M-16 -10 Q-5 -18 12 -14","#fff8eb88",.76),a.lash>25&&c("M-22 -1 C-10 -20 6 -16 19 -12 Q26 -11 29 -13 Q22 -7 19 -9 Q4 -16 -22 -1",A(f,a.lash*.011)),c("M-23 3 C-20 -15 5 -21 19 -12 Q23 -9 28 -13 Q26 -9 23 -8 Q26 -6 27 -8 Q26 -4 23 -4 L21 3 C20 -17 -14 -17 -23 3",f),c("M-23 3 C-20 -12 -6 -16 7 -15 Q-15 -13 -23 3",d),a.lash>31&&(r.save(),r.translate(17,-10),r.scale(.8+a.lash*.004,.6+a.lash*.007),r.translate(-17,10),c("M9 -14 Q17 -15 20 -19 Q20 -15 17 -12 M15 -12 Q21 -12 25 -17 Q24 -12 20 -9",f),c("M16 9 Q21 6 24 7 M14 11 Q18 10 20 11",f,.98),r.restore()),e===0&&a.lash>8){let F=.28+a.lash*.011;for(let k=0;k<8;k++){let V=k/7,Z=3+19*V,ie=-14.6+5.7*V*V;c("M"+Z+" "+ie+" q"+(2*V+2*F)+" "+-1.45*F+" "+(1+4*V*F)+" "+-F*(3+2*z(k*2)),A(f,.74*F),.29+F*.24)}for(let k=0;k<6;k++){let V=7+k*2.67,Z=13.1-(V-7)*(V-7)*.042;c("M"+V+" "+Z+" l"+1.4*F+" "+1.9*F,A(f,.57*F),.47)}}c("M-20 7 Q-15 12 -10 12 M11 12 Q19 10 21 4",p,1.04),c("M-13 12 Q-3 17 8 13","#fff9eeaf",.87)}r.restore()}}M(!1),r.save(),r.translate(0,w),r.scale(1+X(a.noseWidth)*.28,1),r.globalAlpha=a.body?.61:.89,h(0,0,14,16,"#ec816b54"),h(2,-9,8,18,"#ab61431d"),c("M 1 -3 L 2 0 L -.5 2","#9139499b",.76),l(-.9,-5,1.68,.88,"#fffff3bb"),l(-5,2.3,1.17,.44,"#9c4c4939",.25),l(5,2.3,1.17,.44,"#9c4c4939",-.25),r.restore();function v(E,P,L){r.save(),r.translate(E,P),r.scale(1+.29*X(a.lips)+(a.body?.09:0),1+.34*X(a.lipHeight));let C=a.lipTint,N=[X(a.smile)*5.9,6.8,-1,0,5][L],B=[0,5.2,0,8,1.2][L],H=L===3?.5:L===1?1.21:1;r.scale(H,L===3?1.09:1);let q="M -15 "+-N,J=" Q -7 -1 0 -2 Q7 -1 15 "+-N;h(0,1,21,8,C+(a.body?"40":"68")),c(q+J+" Q0 "+(B*1.7+10+N)+" -15 "+-N,C+(a.body?"45":"6b")),c(q+" Q -7 -4 0 -2.7 Q7 -4 15 "+-N+" Q7 0 0 .3 Q -9 0 -15 "+-N,C+"6f");let O=a.cupid?" C-10 1 -5 "+-a.cupid+" 0 .3 C5 "+-a.cupid+" 10 1 15 "+-N:" Q -9 1 0 -.3 Q 9 1 15 "+-N;B?(c(q+" Q0 "+(N-2-B*.62)+" 15 "+-N+" Q0 "+(B*1.65+N)+" -15 "+-N,o(C,"#3f192c",.63)),L!==3&&c(q+" Q0 "+(N-2-B*.62)+" 15 "+-N+" Q0 "+(N+B*.39)+" -15 "+-N,"#fff5ec")):c(q+O,o(C,"#3f192c",.66),a.body?.95:1.04),h(0,B*.72+4,9,2,"#ffdacda6"),l(-1,B*.72+3.83,3.11,.74,"#ffefe6cf"),r.restore()}v(0,b,0),r.save(),r.translate(0,182),M(!0),r.restore();for(let E=1;E<=4;E++)v((E-2.5)*70,262,E);let S=new yn(n);if(S.colorSpace=ke,S.anisotropy=2,S.needsUpdate=!0,s){let E=new yn(s);E.colorSpace=ke,S.userData.irisMap=E}return S.userData.mouthBase=2/3-b/450,S}function Jc(a,e,t,n,i){let s=[168,48,16][t],r=[118,36,11][t],o=new ze(s),l=X(e.face),c=X(e.jaw),h=X(e.chin),u=X(e.cheek),d=e.body,f=[[-124,0,0,67],[-121,13,15,59],[-112,28,36,43],[-95,50,61,20],[-72,70,83,3],[-49,87,103,-12],[-28,94,111,-16],[-8,96,115,-18],[12,100,117,-19],[35,100,116,-20],[60,94,109,-20],[84,83,94,-23],[104,66,76,-24],[120,44,53,-24],[131,23,28,-26],[135,0,0,-27]],[p,y]=ga[e.frameType||0],m=(e.frameMix||0)*.01,T=M=>(y[M]||0)*m;f.forEach((M,v)=>{let S=(p[v]||0)*m;M[1]+=S,v<5&&(M[3]+=T(1)*(1-v/5))});function R(M,v){let S=0;for(;S<f.length-2&&f[S+1][0]<M;)S++;let E=f[S],P=f[S+1],L=f[Math.max(0,S-1)],C=f[Math.min(f.length-1,S+2)],I=Ne((M-E[0])/(P[0]-E[0])),N=1-I;return Xe(E[v],P[v],I*I*(3-2*I))+(P[0]-E[0])*(N*N*I*(P[v]-L[v])/(P[0]-L[0])-N*I*I*(C[v]-E[v])/(C[0]-E[0]))}let g=(M,v,S,E)=>rn(-(M*M/(S*S)+v*v/(E*E))),w=X(e.noseWidth),b=77-X(e.lipY)*8,A=49-X(e.noseY)*8,_=X(e.cheekbone)*11,x=a;for(;x.parent;)x=x.parent;if(x.userData.expression=n.userData.expression,o.uv=[],o.grid(s,r,(M,v)=>{let S=Xe(-124,135,v),E=M*le,P=W(E),L=Ne(P),C=S-(13*h+2*d+T(0))*fe(-62,-121,S),I=R(S,1)*(1+.105*l*fe(100,0,S)+.183*c*g(0,S+90,1,32)+.05*u*g(0,S+44,1,20)+.044*d*fe(-26,-91,S)+.22*X(e.point)*g(0,S+116,1,16)+.06*X(e.temple)*g(0,S-7,1,25)),N=I*z(E),B=ye(N),H=R(S,3)+R(S,2)*(P+L*(1-P)*(.68*fe(-125,-35,S)*fe(90,42,S)));if(P>0){let J=A+C,O=b+C,D=C+17-6*X(e.eyeLevel),F=B-40.5-X(e.gap)*5;H+=e.crestOffset*g(N,C-42,69,29)+e.zygoma*g(B-57,C+44,20,17)+e.nasalCurve*g(N,J-13,9,10)+e.cupid*(g(B-5,O-3,4,3)-.6*g(N,O-2,3,3)),H+=T(2)*g(B-54,C+42,22,18)+T(3)*g(B-34,C-3,28,11)+T(4)*g(N,J,12,14)+T(5)*g(F,D,24,16)+T(6)*g(N,O,24,12),H+=(7.4+X(e.nose)*5)*g(N,J,9+w*3,8)+(5+X(e.bridge)*4)*g(N,C+32,10+w*2,24)+(2.6+w*1.1)*g(N,J+1,18+w*5,7)-(3.5+X(e.socket)*4)*g(F,D,28,18)+3.15*g(F,D,18,11)+(4+u*3.8)*g(B-47,C+42-_,27,21)+3.3*g(B-34,C-8,30,11)+X(e.chinZ)*7*g(N,C+109,25,16)+(3.2+X(e.lipHeight)*1.6)*g(N,O,21,10)+1.1*g(N,O-2.1,16,3.1)+1.35*g(N,O+3.6,13,3.6)-1.1*g(N,O,18,1.4)}o.uv.push(P>0?.5+N/300:N<0?.002:.998,P>0?2/3+C/450:.91);let q=1-.12*fe(58,95,B)-.32*fe(-13,50,C)-.18*fe(-96,-124,C)-.072*g(B-24,C-4,34,9);return[N,C,H,Pe("#ffffff",q)]},!0),t===0){let M=o.toGeometry(),v=M.attributes.position,S=[[],[],[]],E=M.index.array,P=40.5+X(e.gap)*5+X(e.face)*2.6,L=17-6*X(e.eyeLevel),C=1+.18*X(e.eyes),I=C*(1+.11*X(e.canthus)),N=(e.lid?.depth??1)*C*(e.body?.71*.87:.955)*(1+.22*X(e.eyeOpen)),B=new Float32Array(v.count);for(let D=0;D<v.count;D++){let F=ye(v.getX(D))-P,k=v.getY(D)+L-F*(X(e.tilt)*.17+(e.body?-.047:0)),V=(F/(22*I))**2+(k/(15*N))**2;v.getZ(D)>45&&V<1&&(B[D]=3.65*(1-V)**2)}M.setAttribute("vault",new ht(B,1));for(let D=0;D<E.length;D+=3){let F=E[D],k=E[D+1],V=E[D+2],Z=v.getX(F),ie=B[F]+B[k]+B[V]>0?Z<0?1:2:0;S[ie].push(F,k,V)}let H=x.userData.gaze=new Te,q=n.onBeforeCompile;n.customProgramCacheKey=()=>"rncs_portrait_cornea3",n.onBeforeCompile=D=>{q(D),D.uniforms.gaze={value:H},D.uniforms.irisMap={value:n.map.userData.irisMap},D.fragmentShader=`uniform sampler2D irisMap;uniform vec2 gaze;
`+D.fragmentShader.replace("diffuseColor*=texture2D(map,uv);",`
        vec4 base=texture2D(map,uv);
        vec2 pos=(uv-vec2(.5,2./3.))*vec2(300.,450.);
        vec4 iris=texture2D(irisMap,vec2(.5)+(pos-gaze)/vec2(256.,96.));
        vec3 white=mix(vec3(1.,.975,.95),vec3(.44,.38,.49),smoothstep(-4.,10.,eye));
        diffuseColor.rgb*=mix(mix(white,iris.rgb,iris.a),base.rgb,base.a);
     `),D.vertexShader=`attribute float vault;uniform float blink,expression;varying float convexity;
`+D.vertexShader.replace("#include <project_vertex>",`
       float shut=expression>3.5?step(0.,position.x):blink;
       convexity=vault*(1.-smoothstep(.05,.56,shut));
       transformed.z+=convexity;
       #include <project_vertex>`),D.fragmentShader=`varying float convexity;
`+D.fragmentShader.replace("#include <opaque_fragment>",`
       float glass=smoothstep(.0,2.9,convexity);
       vec2 irisCoord=vec2((abs(mm.x)-${P.toFixed(4)})/18.,mm.y/10.);
       vec2 offset=irisCoord-vec2(.31*sign(mm.x)+.22*n.x,-.42);
       outgoingLight+=glass*(diffuseColor.rgb*.19+edgeCol*.115*exp(-dot(offset,offset)*20.));
       #include <opaque_fragment>`)};for(let D=0;D<3;D++){let F=new Et;for(let[V,Z]of Object.entries(M.attributes))F.setAttribute(V,Z);F.setIndex(S[D]);let k=new Ft(F,n);k.name=["Face","Eye.R","Eye.L"][D],a.add(k)}let J=new jt({color:5318200,side:Ni,toneMapped:!1});J.onBeforeCompile=D=>{D.vertexShader=D.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed+=normal*.74;`)};let O=new Ft(M,J);O.name="Contour",a.add(O),n.addEventListener("dispose",()=>J.dispose())}else o.install(a,n);if(t<2)for(let M of[-1,1]){let v=M*(95+9*l);i.ball(v,-31,-5,17,27,15,e.skin,10,6),i.ball(v+M*5,-30,3,10,19,8,pe(e.skin,"#bd5b50",.53),10,6),i.ball(v+M*4,-42,4,9,11,8,e.skin,8,4)}}function $c(a,e,t){let n=Wt(e.hair),i=Wt(e.streak),s=t===0?24:9,r=t===0?13:6,o=e.cut,l=X(e.curl)*.6+1,c=X(e.face)*9,h=X(e.fringe)*18,u=o===1||o===5||o===8,d=o===0||o===6||o===9,f=o===3,p=o===2||o===4||o===7,y=pe(Pe(n,.43),"#231732",.18),m=pe(n,"#e1f8ff",.18);a.uv=new Array(a.p.length/3*2).fill(0);let T=o===5?-1:1;function R(_,x,M){let v=.66+.27*W(_*le)+.184*z(x*5.7),S=rn(-Gt((x-.43-.018*z(_*le*2.4)-.02*M)*19,2)),E=(.9+.1*M)*fe(.36,.93,x)*e.ombre*.0103;return pe(Pe(pe(n,i,E),v),m,S*.29)}a.grid(t===0?64:38,s,(_,x)=>{let M=le*_,v=W(M),S=(1-x)*(1.025+(.071*W(9*M)+.022*z(21*M))*fe(.75,.98,v)+(o===5||o===1?1.22:1.59)*fe(.93,-.7,v));a.uv.push(0,0);let E=u||p?fe(1.72,2.58,S):0;return[(1-.29*E)*(109+c)*z(S)*z(M),6+140*W(S),-21+(1-.23*E)*130*z(S)*v,pe(y,n,.25+x*.36)]},!0);function g(_,x=0,M=0,v=!1){let S=v?4:r,E=t===0?Math.max(s-4*v,(_.length-1)*(v?3:4)):s;function P(C,I){let N=Math.min(_.length-2,Math.floor(C*(_.length-1))),B=C*(_.length-1)-N,H=1-B,q=_[Math.max(0,N-1)][I],J=_[Math.min(_.length-1,N+2)][I],O=_[N][I],D=_[N+1][I];return Xe(O,D,B*B*(3-2*B))+.5*(B*H*H*(D-q)-B*B*H*(J-O))}let L=[];for(let C=0;C<=E;C++){let I=C/E,N=Ie(P(I,0),P(I,1),P(I,2)),B=P(I,3),H=Math.max(.7,Math.min(9,B*.36)),q=.001,J=Ie(...[0,1,2].map(k=>P(Math.min(1,I+q),k)-P(Math.max(0,I-q),k))).normalize(),O=Ie(W(x),0,-z(x)),D=C?L[C-1][3].clone():O.clone();C&&D.applyQuaternion(new it().setFromUnitVectors(L[C-1][5],J)),D.lerp(O,(C?.13:0)*(1-ye(O.dot(J)))),D.addScaledVector(J,-J.dot(D)).normalize();let F=new U().crossVectors(J,D).normalize();L.push([N,B,H,D,F,J])}a.grid(S,E,(C,I,N,B)=>{let[H,q,J,O,D]=L[B],F=z(C*le),k=W(C*le),V=I>.999?.02:1,Z=q*F*V,ie=k*J*V,Y=R(C,I,M);return a.uv.push(v?.75:1+I-.036*M,F),v?Y=pe(pe(n,i,fe(.4,.97,I)*e.ombre*.01),m,.16):(Y.lerp(y,Ne((1-k)*.69+.18*(1-fe(0,.3,I)))),N===1&&Y.lerp(m,.037),Y.multiplyScalar(1+M*.23)),[H.x+Z*O.x+ie*D.x+z(6*I+M)*l*3.5*fe(.33,.98,I),H.y+Z*O.y+ie*D.y,H.z+Z*O.z+ie*D.z+W(4.5*I+M)*l*3.3*fe(0,1,I),Y]},!0)}let w=t===1?15:25;for(let _=0;_<w;_++){let x=_/(w-1),M=Xe(1.07,le-1.07,x),v=z(_*13.7),S=z(M),E=W(M),P=S<0?-1:1,L=112+c,C=o===9?481+v*9:o===6?364+49*v:d?470+62*v-94*ye(S):f?158+16*v:u?76+19*v+38*Math.max(0,-E):73+18*v+42*Math.max(0,-E),I=d?118+v*24:f?93+v*6:u?97+15*v:64,N=t===1?1.25:1,B=[[v*6,144+v*3,-32+v*6,6],[S*71,115+v*5,-22+E*86,17*N],[S*(L-9+v*3),63,-17+E*129,23*N],[S*(L+2),-4,-16+E*139,23*N]];if(d||f?B.push([S*L,-C*.36,-38+E*132,24*N],[S*(L+(d?35:2)+12*v),-C*.74,-(d?112:38)+E*(d?98:118),20*N]):B.push([S*L*.92,-C*.54,-23+E*119,18*N]),B.push([S*(I+(d?50:0))+P*12*v,-C,(d?-135:-25)+E*I+(u&&o===5?-14:0),.05]),o===6){B.splice(4,B.length-4);for(let H=1;H<=7;H++){let q=H/7,J=q*9+.77*v,O=l*z(J),D=l*W(J);B.push([S*(L+41*q+O*23)+v*6,-q*C,-34+E*(120+O*27)-77*q-D*21,(H===7?.08:19+8*z(Math.PI*q))*N])}}else o===9?(B.at(-1)[0]=S*157+P*6*v,B.at(-1)[3]=9):d&&(B[4][0]+=v*l*16,B[5][0]-=v*l*19);if((o===5||o===1)&&(B[2][2]+=-9*ye(S)+7*v,B[3][2]-=12*ye(S),B[4][2]-=16*ye(S),B[5][2]-=14*ye(S),t===0))for(let H=0;H<2;H++){let q=B.map(([J,O,D,F],k)=>{let V=k/5,Z=(13+10*v)*z(V*3.8+H*.6+1.15*v)*P,ie=[-12,2,9,12,12,17][k]+H*5;return[J+S*ie+E*Z,O+(H*23+12+v*19)*V,D+E*ie-S*Z,F*(H?.32:.56)]});q[5][2]+=3*ye(S),g(q,M-.21*P,v*.65+H*.28)}g(B,M,v),t===0&&_%3!==2&&g(B.map(([H,q,J,O],D)=>[H+S*(O*.54+1)+v*3*z(D*.85),q+z(D)*5,J+W(M)*(5+O*.32),D?.69:.15]),M,v,!0)}if(o===7)for(let _ of[-1,1]){let M=(92+c)*_,v=-68;for(a.ball(M,82,v,52,52,55,y,18);a.uv.length<a.p.length/3*2;)a.uv.push(0,0);for(let S=0;S<(t===0?15:8);S++){let E=le*S/(t===0?15:8),P=[];for(let L=0;L<=7;L++){let C=L*.51-1.55,I=E+z(L*.43)*1.1;P.push([M+_*58*W(I)*W(C),82+z(C)*57,v+60*z(I)*W(C),13+6*W(C)])}g(P,_*E,z(E))}for(a.cable([[M+_*30,44,v+14],[M+_*43,-13,v+19],[M+_*44,-58,v+16],[M+_*50,-150,v+19,.6]],5,e.trim),a.cable([[M+_*37,47,v-12],[M+_*49,-24,v-23],[M+_*53,-113,v-34,1]],9,e.accent),we(a,M+_*45,-58,v+16,7,11,8,ve,e.accent);a.uv.length<a.p.length/3*2;)a.uv.push(0,0)}if(o===2||o===4)for(let _ of o===2?[0]:[-1,1]){let x=_*(104+c),M=_?59:108,v=_?-77:-114;for(a.ball(x,M,v,43,42,44,e.accent,14);a.uv.length<a.p.length/3*2;)a.uv.push(0,0);for(let S=0;S<(t===1?6:11);S++){let E=le*S/(t===1?6:11),P=W(E),L=z(E),C=z(E*2.1);g([[x,M,v,17],[x+_*38+P*35,M+26+C*11,v-32+L*23,29],[x+_*65+P*59,M-27+C*24,v-86+L*46,32],[x+_*77+P*58,-109,v-111+L*48,30],[x+_*58+P*41,-240+C*30,v-94+L*38,26],[x+_*97+P*22,-344+C*49,v-122+L*33,1]],Math.atan2(P,L),C)}for(a.ball(x,M,v,42,44,43,ve,12),_&&(a.cable([[x+_*26,M+21,v+32],[x+_*37,M,v+28],[x+_*36,M-24,v+30]],3,ve),we(a,x+_*33,M,v+32,10,15,7,Me,e.accent)),a.cable([[x-21,M+3,v],[x,M-14,v-23],[x+15,M-47,v-41],[x+20,M-73,v-43,1]],7,e.accent);a.uv.length<a.p.length/3*2;)a.uv.push(0,0)}for(let _ of[-1,1]){if(o===5||o===1)for(let v=0;v<7;v++){let S=v/6,E=z(17*v),P=_*(40+57*S+c*.7);g([[P*.64,39,-101+58*S,9],[P,-17,-113+47*S,17],[P*.9,-62,-101+46*S,14],[P*.85,-92+14*S,-88+38*S,11],[P*.74+_*E*11,-128+26*S+E*10,-61+29*S,.05]],_*(2.7-.9*S),-.6)}let x=c+100,M=o===9?100:u?62:f?147:o===6?208:p?147:_<0?199:225;for(let v=0;v<3;v++){let S=v*10,E=[[_*23,142,12,8],[_*(65+S*.46),102,60,19],[_*(82+S*.83+c*.46),44,78-S,17],[_*(x-16+S*.94),-17,67-S*1.61,14],[_*(x-13+S*1.1+(d?4:0)),-M*.69,74-S*2.32,10],[_*(x-(u?14:28)+S*1.46),-M-v*12,u?48:92-S*2.14,0]];if(o===9&&(E[5][3]=15,E[5][1]=-109,E.push([E[5][0],-112,E[5][2],.1])),o===6){E.splice(4);for(let P=1;P<=9;P++){let L=P/9,C=L*9.42+v*.27-.47,I=z(C)*l;E.push([_*(x-13+S+13*L+11*I),-17-(212+6*v)*L,67-S*1.4+47*L+W(C)*13*l,16*(1-Gt(L,5))+.1])}}g(E,_*.81,v*.5),t===0&&v!==1&&g(E.map(([P,L,C,I],N)=>[P+_*(N>1?-I-1:0),L+4,C+10,.88]),_*.6,0,!0)}}let b=[[-7,-13,-14,-29,13,0],[-17,-35,-47,-62,16,1],[-27,-56,-70,-78,16,2],[-12,-3,14,32,15,2],[1,30,52,63,22,1],[19,56,73,87,14,0]];if(o===1&&(b=[[-2,-16,-24,-18,19,1],[-14,-41,-53,-67,20,0],[-26,-61,-79,-91,16,1],[5,12,26,35,17,2],[12,34,48,63,19,2],[23,61,69,84,20,0]]),o===3&&(b=[[-16,-56,-72,-72,19,1],[-8,-32,-43,-41,18,1],[-3,-14,-17,-9,16,0],[1,11,16,23,16,0],[9,29,45,49,19,1],[20,58,64,72,19,0]]),o===5&&(b=[[-13,-44,-62,-77,22,1],[-1,-23,-30,-27,15,0],[10,6,0,7,16,0],[7,23,44,56,20,2],[16,44,65,74,17,1],[36,70,81,91,15,0]]),(o===6||o===7)&&(b=[[-12,-35,-65,-88,22,2],[-33,-57,-79,-94,21,1],[-46,-64,-83,-106,18,1],[-8,7,58,83,21,2],[6,34,66,91,19,2],[17,59,86,99,18,0]]),o===9&&(b=[[-7,-19,-21,-22,18,1],[-17,-44,-48,-46,18,1],[-27,-64,-68,-68,14,0],[4,3,8,8,17,2],[17,33,35,35,18,1],[19,55,61,61,16,0]]),o===8){b=[[-15,-13,24,52,13,2],[-18,-45,-53,-55,15,1],[0,19,53,78,16,1]];for(let _=-5;_<=5;_++){let x=_*15,M=z(_*2.47);g([[x*.45,113,41,14],[x,132,74-ye(_)*4,20],[x*1.29+13,114,93-ye(_)*6,17],[x*1.43+26,72,100-ye(_)*12,11],[x*1.33+46,42+M*17,94-ye(_)*16,1]],_*.2,M),g([[x*.72,129,-62,11],[x+11,159-ye(_)*7,-14,19],[x+37,158-ye(_)*9,48,17],[x+63,124-ye(_)*10,63-ye(_)*11,1]],_*.25,M)}g([[-6,146,-31,10],[-35,138,53,24],[-61,103,93,19],[-53,62,109,11],[-38,15-h,112,.2]],-.2,-.4)}let A=o===8?[33,8,21]:o===6||o===7?[6,4,-25,3,-11,-29]:o===9?[7,6,5,7,6,5]:o===0?[1,8,-15,-3,7,-25]:o===3?[2,5,2,8,5,1]:o===5?[-7,12,-16,9,5,-15]:[-13,9,0,11,4,-12];for(let _=0;_<b.length;_++){let C=function(N){return-27*Gt(ye(N)/74,2)},[x,M,v,S,E,P]=b[_],L=A[_]-h,I=[[x,141,17,E*.71],[M*.65,121,73+C(M)*.5,E*1.2],[M,85,104+C(M)+P*1.1,E*1.38],[v,46+L*.22,115+C(v)+P*2,E*.96],[S*.49+v*.51,20+L*.56,116+C(v)+P*1.2,E*.57],[S,L,106+C(S),.05]].map(([N,B,H,q])=>[N*T,B,H,q]);if(o===9&&(I[4][3]=E,I[5][3]=E,I[5][2]+=5),o===8&&(I[1][2]+=10,I[2][2]+=10,I[3][2]+=6,I[3][1]+=11,I[4][1]+=12),(o===6||o===7)&&(I[3][1]+=12,I[3][2]+=8,I[4][0]+=Math.sign(S)*4,_===3&&(I[2][0]-=18,I[2][2]+=15,I[3][0]-=18,I[3][2]+=14,I[3][1]-=10,I[4][0]-=9,I[4][2]+=5)),o===1&&(I[0]=[-12+_,134,-26,4],I[1][0]-=8,I[1][1]+=8,I[2][0]-=6,I[4][0]+=7,I[5][0]+=10,I[5][1]-=_===0?9:0),o===5&&(I[0]=[16+_,136,-31,5],I[1][0]+=13,I[1][1]+=6,I[1][2]-=9,I[2][0]+=11,I[3][0]-=3,I[4][0]-=_===2?1:7,I[5][0]-=_===2?1:11,I[5][1]-=_===1?6:0),(o===5||o===1)&&t===0)for(let N=0;N<3;N++){let B=_%2?1:-1,H=N-1;g(I.map(([q,J,O,D],F)=>[q+B*(H*D*.54+Math.sin(F*.93+_)*6+F*(N-1)*1.4),J+3+N*3+Math.sin(_+N)*4,O+Math.min(F,1)*(6+Math.sin(F*.69)*4+N*.4),F===5?.025:D*(N===1?.24:.11)]),S/147*T+.14*H,N*.53-.6)}if(g(I,S/147*T,P-1),t===0){let N=_%2?-1:1;o!==9&&g(I.map(([B,H,q,J],O)=>[B+(J*.82+2)*-N,O===5?H+3:H,q+7,O===5?.04:.62]),S/147*T,.8,!0),g(I.map(([B,H,q,J],O)=>[B+(J*.88+2)*N,O===5?H+5:H,q+6,O===5?.04:.96]),S/147*T,-1,!0)}}if(o===5&&t===0)for(let _ of[-1,1])for(let x=0;x<7;x++){let M=x*11,v=z(x*2+_),S=[[_*14,135,-12,2],[_*68,119-M*.35,42-M,11],[_*(103+M*.13),74-M*.57,43-M,14],[_*(116+v*4),38-M*.8,18-M,9],[_*(133+v*7),22-M*.91,-11-M,.02]];g(S,_*1.08,v*.72),g(S.map(([E,P,L,C],I)=>[E+_*I*2,P+I*2,L+I*2,C*.11]),_*1.08,v,!0)}t===0&&((o===0||o===5)&&g([[-11,136,36,1],[-3,89,112,7],[6,33,127,6],[4,7,124,4],[-3,-15,113,0]],-.06,.8),g([[-21,133,14,1],[4,154,8,2],[22,163,7,1.6],[36,160,6,.07]],.5,0,!0))}function we(a,e,t,n,i,s,r,o,l){a.rings([[t-s,0,0,e,n],[t,i,r,e,n],[t+s,0,0,e,n]],o,4),l&&a.rings([[t-s*.73,0,0,e,n+.36*r],[t,i*.7,r,e,n+.36*r],[t+s*.73,0,0,e,n+.36*r]],l,4)}function Kc(a,e,t){let n=X(e.face)*9,i=X(e.gap)*6+41;if([1,2,5,6].includes(e.jewel))for(let s of[-1,1]){let r=(108+n)*s;a.ball(r,-49,9,5,5,5,ve,8,4),a.cable([[r,-49,9],[r+s*7,-79,48],[r+s*8,-103,56]],1.22,ve),we(a,r+s*8,-107,56,8,17,5,ve,e.accent),a.ball(r+s*8,-129,56,3.2,3.8,3.2,$e,8,5),t===0&&(a.cable([[r+s*8,-117,56],[r+s*8,-129,56]],.77,ve),a.ball(r+s*8,-89,51,2.9,3.2,2.9,Me,8,4),a.ball(r+s*8,-78,48,2.45,2.75,2.45,e.accent,8,4),a.cable(Array.from({length:17},(o,l)=>[r+s*8+9.3*z(le*l/16),-107+9.3*W(le*l/16),54]),.66,ve))}if(e.jewel===2)for(let s=0;s<2;s++){let r=s?7:14;we(a,90+n+s*16,33-s*11,109-s*12,r*.78,r*1.2,5,ve,$e),t===0&&(a.cable([[73+n,44,109],[91+n,40,97],[108+n,28,84]],1.8,ve),a.cable([[77+n,25,109],[89+n,31,100],[101+n,44,89]],1.5,ve)),s||a.cable([[72+n,41,108],[95+n,30,100],[109+n,24,82]],2.2,e.accent)}if(e.jewel===5){let s=100+n;for(let[r,o,l,c]of[[s,27,108,1],[s+16,13,91,.68],[s-18,42,104,.53]]){for(let h=0;h<5;h++){let u=le*h/5+.6;if(a.grid(t?6:10,t?5:9,(d,f)=>{let p=z(Math.PI*f),y=z(d*le)*8.8*p*c,m=f*(20-4.3*Gt(W(d*le),8)*f*f)*c;return[r+W(u)*m-z(u)*y,o+z(u)*m+W(u)*y,l+9*f+3*p*W(d*le)+y*y*.049,pe(e.accent,"#fff2ec",.08+.92*f)]},!0),t===0){let d=r+W(u)*7*c,f=o+z(u)*7*c;a.cable([[r,o,l+7],[d,f,l+10]],.58,ve),a.ball(d,f,l+10,1.74,1.74,1.74,$e,6)}}a.ball(r,o,l+8,5*c,5*c,5*c,ve,10)}for(let r of[-1,1]){let o=s+23+r*5;a.cable([[s,25,88],[o,-2,70],[o+8*r,-39+r*14,48]],1.1,ve),we(a,o+8*r,-43+r*14,48,4,9,4,ve,e.accent)}}if(e.jewel===6){let s=94+n;for(let r=0;r<3;r++){let o=s+45-r*4,l=72-r*19;a.patch([[s,27-r*7,91],[s+14,46-r*11,90],[o,l,70-r*5],[s+26,31-r*11,84],[s+9,24-r*7,94]],r===1?e.accent:Me),a.cable([[s,26-r*7,94],[s+24,39-r*11,88],[o,l,71-r*5,.3]],1.25,ve)}we(a,s+5,28,97,11,17,6,ve,e.accent),we(a,s+5,28,102,5,11,3,$e,Me),a.cable([[s,22,95],[s-11,15,101],[s-14,29,105],[s-10,41,102],[s+8,45,93]],1.34,ve)}if(e.jewel===3||e.jewel===7){for(let s of[-1,1]){let r=s*(i+33);if(a.ball(r,-10,111,2.54,2.5,2,ve,8,4),t===0){let l=s*(i+21),c=-19+X(e.eyeLevel)*6;a.cable([[l,c+19,116,.06],[l+5*s,c+14,116,.69],[l+7*s,c+9,116,.1]],1,Me),a.cable([[l-5*s,c+13,115,.03],[l,c+8,116,.49],[l+3*s,c+5,116,.1]],1,Me)}let o=[];for(let l=0;l<=34;l++){let c=l*le/34,h=i+33*W(c);o.push([s*h,-19+X(e.eyeLevel)*6+28*z(c),121-h*.14])}a.cable(o,e.jewel===7?1.05:1.36,e.jewel===7?ve:se),a.cable([[s*(i+31),-10,108],[s*97,-7,58],[s*(102+n),-8,-20]],1.9,aa)}a.cable([[-i+31,-13,119],[0,-8,121],[i-31,-13,119]],1.7,aa)}if(e.jewel===4)for(let s of[-1,1]){let r=s*(110+n);for(let[o,l,c]of[[31,6,se],[26,11,Me],[19,15,e.accent],[14,19,se],[10,21,$e]])a.ball(r+s*l,-24,-2,11,o,o,c,12,8);a.cable([[r+s*22,-16,6,5],[r+s*25,2,-26,8],[r+s*24,26,-68,1]],3,Me)}}function Qc(a,e){let t=X(e.face)*9,n=Wt(e.hair),i=[420,88,94,160,83,76,375,90,82,470][e.cut];if(a.grid(16,5,(s,r,o,l)=>{let c=s*le,h=z(c),u=W(c),d=fe(.76,.44,u),f=[1.02,1,1,.87,.51,0][l],p=[d*-i+(1-d)*(o%2?7:-13),4*d+48*(1-d),61,111,139,150][l];l===0&&d<.5&&(p-=X(e.fringe)*12);let y=i>200&&l===0?100:0;return[(115+t+y*.43)*h*f,p,-16+136*f*u-y,Pe(pe(n,e.streak,e.ombre*.007*(1-r)*d),.62+.28*r+(o%2?.06:0))]},!0),e.cut===2||e.cut===4)for(let s of e.cut===2?[0]:[-1,1])a.cable([[110*s,75,-117,44],[169*s,62,-147,69],[174*s,-137,-212,58],[168*s,-282,-190,43],[204*s,-350,-210,1]],49,n,7);if(e.cut===7)for(let s of[-1,1])a.ball(s*91,81,-65,49,55,56,n,6,4);a.uv=new Array(a.p.length/3*2).fill(0)}function jc(a,e){if(e.style>=3)return xa(a,e,2);let t=e.trim||"#ffcd78",n=e.accent,i=[Me,se,n][e.style],s=e.body*20,r=8,o=e.style===1?"#273450":"#22314c";a.rings([[816,109,66,0,0,o],[877,152,104,0,0,o],[976,149,108,0,0,o],[1022,138+s,95,0,0,n],[1070,126+s,93,0,0,i],[1241,157+s,119,0,0,i],[1348,177+s,111,0,0,i],[1395,165+s,97,0,0,i],[1447,75,75],[1476,60,60],[1536,48,51,0,0,e.skin]],se,r),a.patch([[-47,1037,108],[47,1037,108],[66,1390,128],[-66,1390,128]],se),we(a,0,1361,124,28,42,9,t,$e);for(let l of[-1,1])a.patch([[l*47,1408,107],[l*139,1382,87],[l*49,1200,134]],n);if(!e.body&&e.style!==2){let l=a.p.length;return a.rings([[754,228,195,0,0,n],[780,219,185],[970,153,111],[1005,142,102]],se,12),l}}function eh(a,e,t,n,i,s){let{top:r,C:o,trouser:l}=Hi(s),c=[0,3,5].includes(s.style);a.rings([[-301,49,50],[-153,59,60],[-114,62,65,0,0,o],[-60,63,64],[-4,61,61],[40,16,20]],r),e.rings([[-381,10,19,0,0,s.skin],[-306,28,41,0,0,s.skin],[-245,35,35,0,0,o],[-216,46,46,0,0,o],[-70,56,56],[34,45,46]],s.style===2?se:r),t.rings([[-451,54,56],[-211,70,81],[-86,83,94],[54,78,78]],l),i.rings([[-90,0,0,0,48,se],[-86,57,112,0,45,se],[-60,56,112,0,44,o],[-34,55,108,0,44],[27,42,52,0,-2]],c?Me:se),n.rings([[-389,45,58,0,-2],[-170,62,70,0,-12],[-141,64,69,0,-13,o],[-107,56,62,0,-12,l],[28,54,56,0,0,l]],c?Me:se)}function th(a,e,t){a.updateMatrixWorld(!0);let n=new ze(1),i=[],s=[],r=[];for(let[c,h]of e){let u=i.length,d=n.p.length/3;i.push(h);let f=h,p=0,y=0,m=0;for(;f!==a;)p+=f.position.x,y+=f.position.y,m+=f.position.z,f=f.parent;for(let T=0;T<c.p.length;T+=3){n.p.push(c.p[T]+p,c.p[T+1]+y,c.p[T+2]+m),n.c.push(c.c[T],c.c[T+1],c.c[T+2]);let R=u===0?1-fe(916,1121,c.p[T+1]):0;s.push(u,e.length,0,0),r.push(1-R,R,0,0)}for(let T of c.f)n.f.push(T+d)}i.push(a);let o=n.toGeometry();o.setAttribute("skinIndex",new Nt(s,4)),o.setAttribute("skinWeight",new Ze(r,4));let l=new en(o,t);return a.add(l),l.bind(new tn(i),a.matrixWorld),l.boundingSphere=new wt(Ie(0,875,0),1230),l}function Hi(a){let e=a.accent,t=a.trim||ve,n=Pe(se,.52),i=pe(Me,t,.105),s=pe(e,Me,.4),r=pe(se,e,.26),o=[Me,se,e,i,r,e][a.style],l=["#22314c","#273450","#22314c",pe(e,se,.71),n,pe(se,e,.1)][a.style];return{C:e,G:t,night:n,snow:i,lace:s,deep:r,top:o,trouser:l}}function xa(a,e,t){let{C:n,G:i,night:s,snow:r,lace:o,deep:l,top:c,trouser:h}=Hi(e),u=t===2,d=!t,f=[36,20,8][t],p=20*e.body,y=e.style===3,m=e.style===4,T=e.style===5,R=(b,A=2.7,_=i,x=5)=>a.cable(b,A,_,x),g=(b,A,_,x,M)=>we(a,b,A,_,x,M,x*.33,i,n);if(a.rings([[811,82,41],[828,129,91],[876,153,104],[939,155,107],[1021,128+p,90],[1118,111+p,86],[1253,151+p,115,0,7],[1330,161+p,108],[1393,137+p,85],[1438,61,64],[1443,0,0]],h,f),a.rings([[1370,64+p/2,58],[1448,49+p/2,51],[1496,41+p/2,43,0,-6,Pe(e.skin,.84)],[1543,50+p/2,50,0,-10]],pe(e.skin,"#d6765f",.25),f),y){if(a.rings([[985,142+p,107],[1036,134+p,104],[1114,124+p,96],[1164,133+p,102,0,2,o],[1248,159+p,125,0,6,r],[1302,169+p,119,0,8,r],[1364,174+p,109,0,0,r],[1390,159+p,92,0,0,r],[1434,59+p*.4,66,0,0,o]],n,f,(x,M,v)=>(W(M)>.22&&v<.51&&(x[3]=pe(x[3],i,.13)),x)),a.rings([[1413,75+p*.4,84],[1431,66+p*.4,71,0,0,i],[1465,57+p*.4,56,0,0,n],[1472,60+p*.4,56,0,0,i],[1473,42+p*.4,48]],se,f),a.rings([[1389,95,105],[1409,86,95,0,0,o],[1420,85,90],[1436,70,72]],n,f),a.grid(f,5,(x,M,v,S)=>{let E=Xe(.24+.53*(1-M),le-.24-.53*(1-M),x),P=z(17*E+.68*M)*(1-M),L=Xe(234+p,71+p*.35,Math.pow(M,1.64)),C=Xe(1340+35*W(E)-117*Math.pow(Math.min(W(E),0),2),1431,M),I=Xe(151,86,M);return L+=P*2.8,C+=5*P,[L*z(E),C,I*W(E),S===0?i:S===1?n:r]}),a.rings([[972,149+p,115],[987,147+p,113,0,0,i],[1035,139+p,111,0,0,l],[1040,138+p,111,0,0,i]],l,f,(x,M,v)=>(x[1]-=(9+8*W(4*M))*W(M),x)),!u){for(let x of[-1,1])if(R([[0,1304,137],[x*47,1341,119],[x*82,1370,101],[x*43,1421,83]],1.85,i),R([[0,1226,138],[x*53,1263,134],[x*105,1315,106],[x*147,1377,92]],3,i),R([[x*27,996,114],[x*30,1114,98],[x*51,1181,106],[x*88,1287,115],[x*136,1325,87]],2,i),R([[x*74,994,101],[x*76,1117,82],[x*90,1218,108],[x*130,1289,87]],1.88,l),a.patch([[0,1372,125],[x*61,1402,95],[x*109,1390,102],[x*87,1348,116],[x*51,1343,127]],n),a.patch([[0,1368,122],[x*60,1337,132],[x*59,1254,152],[x*36,1271,154],[x*19,1244,150]],l),R([[0,1368,126],[x*42,1352,137],[x*34,1280,158]],1.63,i),d)for(let M=1;M<6;M++)a.ball(x*(38+M*13),1265+M*12,136-M*5,3.7,3.7,3.7,i,7,4);for(let x=0;x<4;x++)g(0,1086+40*x,[105,102,112,134][x],5,9);R([[0,1361,138],[0,1334,146],[0,1302,152]],1.85,i),g(0,1290,153,12,24)}g(0,1371,134,21,29),g(0,985,117,29,35);let b=a.p.length,A=[120,60,20][t],_=u?[0,.06,.51,.84,1]:[0,.012,.021,.033,.048,.059,.11,.21,.36,.54,.72,.85,.95,1];if(a.grid(A,_.length-1,(x,M,v,S)=>{let E=_[S],P=x*le,L=1-E,C=P+.15*L*L,I=W(12*C),N=W(24*C),B=L*(.048*I+.011*N),H=1010-L*(596-107*W(P)+18*W(6*C)),q=(139+p+128*L+74*L*L)*(1+B),J=(105+111*L+96*L*L)*(1+B),O=pe(n,l,.22+.65*L**2);return u?S===1&&(O=i):S===0||S===2||S===5?O=i:S===1||S===4?O=o:S===6?O=pe(n,r,.12+.09*I):S>=7&&(O=pe(O,o,Math.max(0,W(5*C+.1))*.2)),[q*z(P),H,J*W(P)-26*L,Pe(O,.81+.19*I)]},!0),!u){if(a.grid(A,6,(x,M,v,S)=>{let E=x*le,P=1-[0,.031,.075,.18,.52,.78,1][S],L=W(6*E),C=P*(.37+.16*(1-W(E))+.038*L),I=E+.15*C*C,N=(148+p+139*C+79*C*C)*(1+.06*C*W(12*I)),B=(116+128*C+102*C*C)*(1+.056*C*W(12*I));return[N*z(E),1016-C*(596-107*W(E)+18*W(6*I)),B*W(E)-28*C,S===0||S===1?i:S===2?n:pe(n,r,(M*.77+.23)*(.78+.17*L))]},!0),d){for(let x of[-1,1]){R([[0,989,123],[x*46,911,141],[x*92,868,142],[x*151,881,114],[x*177,938,62]],2.1,i);for(let[M,v,S,E]of[[30,928,139,8],[72,883,144,10],[112,864,145,17],[153,880,112,10]])g(M*x,v,S,.45*E,E)}R([[0,986,127],[0,945,131],[0,873,149],[0,812,166]],2,i),g(0,808,166,15,32)}if(d)for(let x of[-1,1])R([[x*55,1e3,112],[x*118,963,94],[x*160,940,69],[x*164,927,54]],2,i),g(x*163,918,65,11,29)}return b}if(m){a.rings([[1330,116+p,97,0,9],[1373,110+p,99,0,3],[1422,82+p*.4,82],[1485,70+p*.4,71],[1491,52+p*.4,54]],s,f),a.rings([[1438,78+p*.4,84],[1445,77+p*.4,82]],i,f),a.rings([[1033,124+p,96],[1128,117+p,92],[1247,151+p,117,0,7],[1311,160+p,111,0,8],[1403,116+p,85],[1420,90,71]],r,f),a.patch([[0,1149,131],[-24,1192,132],[-12,1384,118],[12,1384,118],[24,1192,132]],s),g(0,1377,119,21,30);let b=[[944,174+p,131],[957,171+p,128],[1037,144+p,115],[1126,137+p,110],[1234,169+p,128,7],[1324,181+p,131],[1383,184+p,115],[1411,143+p,100],[1449,81+p*.4,89],[1468,77+p*.4,89]];for(let _ of[-1,1]){let x=(v,S,E)=>{let[P,L,C,I=0]=b[E],N=Xe(.078+.36*S*S,Math.PI,v);return[_*L*z(N),P+z(S*1.9)*3-26*W(N)*(1-S),I+C*W(N)]},M=f/2;if(a.grid(M,b.length-1,(v,S,E,P)=>[...x(v,S,P),P===0||E===0?n:S<.3?l:c]),!u){R(b.map((S,E)=>x(0,E/(b.length-1),E)),2.6,i);let v=[[_*31,1468,88],[_*(143+p),1393,101],[_*105,1357,128],[_*132,1342,118],[_*19,1136,119],[_*48,1337,137]];a.patch(v,n),R(v.slice(0,5),2.36,i),R([[_*34,1453,91],[_*89,1392,124],[_*43,1243,143]],1.78,r),R([[_*84,1022,114],[_*148,977,89],[_*151,971,83]],3.3,s);for(let S=0;S<4;S++)a.ball(_*(35+S*3),1085+41*S,[118,114,122,130][S],6,6,3,i,8,4);R([[_*143,1363,-78],[_*83,1291,-117],[0,1252,-137]],4,i),R([[_*139,1365,-81],[_*92,1308,-113],[0,1282,-137]],7,n),d&&g(_*93,1376,128,8,15)}}if(a.rings([[1001,163+p,125,0,0,i],[1009,162+p,126],[1045,155+p,122],[1050,154+p,121,0,0,i]],s,f,(_,x)=>(_[1]+=23*z(x),_)),!u){for(let _=0;_<2;_++)R([[46,1044,126],[103,970-_*41,124],[165+p,961-_*27,73],[177+p,1009,38]],2.25,i);g(-47,1019,126,19,24)}let A=a.p.length;for(let _ of[-1,1]){let x=(M,v)=>{let S=Xe(.62+.49*(1-v),Math.PI-.12*(1-v),M),E=(1-v)**1.19;return[_*(162+p+120*E)*z(S),1012-E*(388+163*M-109*W(le*M)),(138+112*E)*W(S)-85*E]};a.grid(f/2,u?2:9,(M,v,S,E)=>[...x(M,v),E===0||S===0||S===f/2?n:Pe(l,.78+.22*W(le*2*M))]),u||(R(Array.from({length:f/2+1},(M,v)=>x(v/(f/2),.018)),3.2,i),R(Array.from({length:10},(M,v)=>x(.021,v/9)),2.7,i))}return A}let w=[[944,154+p,118],[957,162+p,122],[1006,167+p,128],[1018,181+p,134],[1071,184+p,135],[1177,177+p,132],[1276,182+p,129,0,8],[1342,191+p,123],[1384,176+p,108],[1417,135+p,101],[1434,76+p*.5,72]];if(a.rings(w,n,f,(b,A,_,x,M)=>((M<3||M===6)&&(b[3]=s),M>=7&&(b[3]=r,b[1]-=38*Math.max(0,W(A))**3),M===8&&(b[3]=i),M===7&&(b[3]=o),b)),a.rings([[1355,87,119,0,-22],[1380,148+p,143,0,-29],[1415,155+p,154,0,-30,n],[1451,139+p,142,0,-28,c],[1467,102,101,0,-29,r],[1451,62,76]],s,f),a.rings([[1374,94,115,0,8],[1407,95,113,0,4],[1459,78+p*.4,91],[1469,63+p*.4,69,0,0,i],[1472,49,54]],l,f,(b,A,_)=>(b[1]-=27*Math.max(0,W(A))**3,b)),!u){for(let b of[-1,1]){R([[b*11,1017,140],[b*12,1186,138],[b*13,1312,139],[b*11,1410,122],[b*11,1432,87]],3.98,s),R([[b*67,1402,118],[b*43,1364,139],[b*36,1242,163],[b*36,1217,162]],3.2,s),R([[b*36,1233,163],[b*36,1213,162]],5.65,i),R([[b*71,1131,133],[b*110,1100,116],[b*148,1059,88]],7,l),R([[b*75,1133,134],[b*143,1077,100]],2.52,r),R([[b*172,1310,-61],[b*88,1247,-125],[0,1232,-138]],10,s),R([[b*96,1190,-118],[b*51,1157,-136],[0,1145,-140]],4,i);for(let A=0;A<4;A++){let _=b*(12+A*11),x=36-A*6;R([[_,1187-x,-144],[_,1187+x,-144]],3.2,r)}}R([[0,1021,138],[0,1278,142],[0,1389,134],[0,1433,95]],4.7,i),g(0,1336,142,10,27),we(a,98,1311,122,22,34,6,s,$e)}}function nh(a,e,t){if(e.style>=3)return xa(a,e,t);let n=e.trim||"#ffcd78",i=e.body,s=i?22:0,r=e.accent,o=[Me,se,r][e.style],l=pe(se,"#000819",.44),c=e.style===1?n:se,h=t===0?30:18,u=e.style===2,d=e.style===1,f=e.style===1?"#273450":"#22314c";a.rings([[807,78,43,0,0,f],[825,130,91,0,0,f],[873,153,102,0,0,f],[948,156,106,0,0,f],[1042,124+s,89],[1112,116+s,86],[1186,131+s,97],[1251,153+s,112,0,7],[1330,166+s,102],[1393,137+s,81],[1419,87+s,67],[1437,58,58],[1445,0,0]],l,h),a.rings([[1390,59+s/2,59],[1441,51+s/2,53],[1483,41+s/2,45,0,-4,Pe(e.skin,.92)],[1519,43+s/2,46,0,-8,pe(Pe(e.skin,.67),"#d1645d",.27)],[1562,54+s/2,54,0,-12]],Pe(e.skin,.81),h);let p=[[u?907:1045,u?178+s:150+s,120],[1089,135+s,105],[1165,145+s,109],[1232,162+s,116,0,9],[1286,173+s,119,0,7],[1347,181+s,114],[1386,177+s,102],[1404,143+s,90],[1437,67+s/3,74],[1438,0,0]],y=m=>u?.08:.26+.34*m;a.grid(h,p.length-1,(m,T,R,g)=>{let[w,b,A,_=0,x=0]=p[g],M=Xe(y(T),le-y(T),m),v=[b*z(M),w,x+A*W(M),g===0?d?se:r:o];if(g===0&&!u){let S=Gt(z(m*Math.PI),2);v[1]-=(d?237:115)*S,v[2]-=(d?70:18)*S,v[0]*=1+.29*S}return(R===1||R===h-1)&&(v[3]=Pe(o,.78)),v});for(let m of[-1,1]){let T=p.slice(0,-1).map(([w,b,A,_=0,x=0],M)=>{let v=y(M/(p.length-1));return[m*b*z(v),w,A*W(v)+x+2]});if(a.cable(T,2.8,u?se:n,5),t<2)if(a.cable(T.map(([w,b,A])=>[w+m*9,b,A-1]),2.4,u?Me:r),a.cable(T.slice(2,-1).map(([w,b,A])=>[w+m*17,b,A-4]),1.7,$e),u)a.cable([[m*140,1112,23],[m*64,1037,105],[m*49,1028,108]],5,se);else for(let w=0;w<3;w++)a.ball(m*(62+5*w),1102+w*46,100+w*5,5,5,3,n,8,4);if(u){a.cable([[m*37,1408,108],[m*30,1362,129],[m*34,1301,144],[m*21,1220,139]],3,Me),a.ball(m*21,1218,139,5,11,4,n,6,4);continue}let R=[[m*51,1441,71],[m*(135+s),1407,74],[m*(106+s),1379,105],[m*59,1379,112]],g=[[m*60,1394,109],[m*(133+s),1360,99],[m*69,1227,132],[m*63,1342,123]];a.patch(R,pe(r,Me,.13)),a.patch(g,r),a.cable(R.slice(0,3),2.3,n),a.cable(g.slice(0,3),2.3,n),t===0&&(a.cable([[m*54,1430,84],[m*(115+s),1407,91],[m*(98+s),1388,103]],1.6,c),a.cable([[m*69,1380,116],[m*(120+s),1356,109],[m*77,1277,130]],1.2,Me),we(a,m*89,1350,121,6,12,4,n,$e))}if(u){a.rings([[1365,89,89,0,9,se],[1388,143,126,0,-16],[1412,144,128,0,-22],[1448,120,109,0,-32],[1462,93,95,0,-32,se],[1442,58,59,0,-4]],Pe(r,.77),h);for(let m of[-1,1])a.cable([[m*114,1412,56],[m*75,1398,91],[m*38,1390,108],[0,1383,113]],2.6,Pe(r,.54)),we(a,m*35,1387,114,8,9,3,n,se);a.rings([[1378,72,78],[1398,91,98],[1426,107,105],[1466,91,94],[1471,85,90,0,0,r],[1482,72,74],[1477,47,54,0,0,Me]],se,h,(m,T,R)=>(m[1]+=8*z(T+R*.54),m[2]+=14,m))}else{a.rings([[1404,79+s*.5,81],[1444,67+s*.5,65],[1477,62+s*.5,62],[1482,63+s*.5,62,0,0,n],[1486,43+s*.5,48,0,0,se]],se,h),a.rings([[1466,65+s*.5,65],[1471,65+s*.5,65]],r,h),a.rings([[1419,77+s*.5,80],[1424,76+s*.5,80]],n,h),a.cable([[0,1163,99],[0,1255,126],[0,1334,114],[0,1392,98],[0,1432,81]],2.2,n);for(let m of[-1,1])a.cable([[m*43,1468,51],[m*21,1447,66],[0,1441,71]],1.6,n),a.cable([[m*62,1427,57],[m*41,1393,99],[0,1365,119]],2.4,r);if(d&&t<2){let m="#204884",T="#dfab5d",R=(w,b)=>[60+w*(164+s)+23*b,1451-55*w-111*b+13*z(3.14*w),93+48*b-42*w*w+4*z(14*w+b*2)];a.grid(32,12,(w,b)=>[...R(w,b),Pe(m,.9+.25*z(14*w+2*b))]);for(let w of[0,.06,.91,1])a.cable(Array.from({length:28},(b,A)=>{let[_,x,M]=R(A/27,w);return[_,x,M+3]}),w===0?3:1.08,T,6);let g=(w,b)=>{let[A,_,x]=R(w,b);return[A,_,x+3]};for(let w=0;w<5;w++){let b=.31+w*.142,A=w%2?.036:.065,_=w%2?.105:.24,x=Array.from({length:49},(M,v)=>{let S=v*Math.PI/24;return g(b+A*Math.sin(S)**3,.48+_*Math.cos(S)**3)});a.cable(x,1.05,T,6),a.cable([g(b,.445),g(b,.515)],1.45,"#94dfff",6),w<4&&a.cable([g(b+A,.48),g(b+.142-(w%2?.065:.036),.48)],.68,T,6)}we(a,93,1416,122,18,25,6,n,"#1654ac");for(let w=0;w<2;w++)a.cable([[93,1404,108],[69,1373-w*13,122],[41,1365-w*12,132],[14,1368-w*12,134]],1.9,n)}we(a,0,1453,73,10,16,5,n,r),we(a,0,1372,119,26,41,9,n,$e),a.rings([[992,149+s,106],[998,147+s,106,0,0,r],[1029,139+s,105],[1034,136+s,102,0,0,n],[1042,133+s,99]],se,h),we(a,0,1015,108,30,26,12,n,r)}if(t<2){for(let m of[-1,1])a.cable([[m*120,1320,-91],[m*80,1278,-121],[0,1240,-134]],6,u?se:r),a.cable([[m*132,1304,-83],[m*68,1245,-124],[0,1219,-128]],2.6,n),a.patch([[m*106,1240,-108],[m*81,1190,-103],[m*70,1165,-101],[m*71,1214,-113]],r);a.rings([[1171,0,0,0,-121],[1240,30,11,0,-141],[1304,0,0,0,-137]],n,4),a.rings([[1190,0,0,0,-129],[1240,15,11,0,-145],[1276,0,0,0,-143]],r,4)}if(!i&&!u){let m=a.p.length;return a.rings([[739,229,193],[747,228,191,0,0,n],[767,220,185,0,0,r],[773,218,184],[877,181,148],[961,156,118],[995,135,104]],se,t===0?60:36,(T,R,g,w,b)=>{let A=1+.042*W(R*15)*(1-g);return T[0]*=A,T[2]*=A,T[1]+=20*(1-g)*W(R),w%4===2&&(T[3]=Pe(T[3],.52)),T}),m}}function ih(a,e,t,n,i,s){let{C:r,G:o,night:l,snow:c,lace:h,deep:u,top:d}=Hi(t),f=t.style===5,p=t.style===3,y=t.style===4,m=(t.body?7:0)+(f?12:p?-10:y?-3:-5),T=t.style===2,R=f?c:p?h:d;if(a.rings([[-310,39+m,40+m],[-290,52+m,51+m],[-210,56+m,54+m],[-129,58+m,57+m],[-87,59+m,60+m],[-41,64+m,63+m],[-5,60+m,60+m],[21,53+m,54+m],[35,28+m,33+m],[42,0,0]],R),f)a.rings([[-310,44+m,45+m,0,0,l],[-278,56+m,56+m,0,0,r],[-190,61+m,61+m,0,0,r],[-161,61+m,61+m,0,0,o],[-157,61+m,61+m],[-114,64+m,66+m]],se),a.cable([[n*15,39,3],[n*63,23,0],[n*77,-8,0],[n*75,-119,0]],5.5,l),n===1&&we(a,0,-134,77,12,19,5,o,r);else if(p)a.rings([[-86,69,72,0,0,o],[-82,69,70,0,0,r],[-68,67,72],[-16,71,73],[12,60,64],[31,48,54],[47,18,23],[47,0,0]],c),a.rings([[-154,53,55],[-149,53,55,0,0,r],[-128,53,55,0,0,r],[-124,53,55]],o),we(a,0,-151,56,10,27,7,o,$e);else if(a.rings([[-157,58+m,59+m],[-146,60+m,60+m,0,0,r],[-112,62+m,62+m,0,0,r],[-105,62+m,62+m]],o),a.rings([[-72,64+m,64+m],[-62,65+m,65+m]],se),we(a,0,-121,65+m,13,20,8,o,$e),a.cable([[n*(58+m),-174,1],[n*(57+m),-208,0],[n*(54+m),-274,2]],2.1,r),y){a.cable([[n*10,41,8],[n*(50+m),27,7],[n*(67+m),-3,4]],9,l),a.cable([[n*12,49,11],[n*(48+m),36,10],[n*(70+m),-1,9]],3.6,o);for(let A=-1;A<=1;A++)a.cable([[n*(67+m),-3,13*A],[n*(67+m),-53,12*A]],2.8,o)}let g=f?12:p?-9:t.body?4:-4;if(e.rings([[-243,35+g,34+g],[-231,43+g,41+g],[-208,44+g,44+g],[-152,54+g,53+g],[-81,56+g,58+g],[-33,55+g,55+g],[7,49+g,49+g],[33,38+g,38+g],[47,0,0]],T?se:p?c:d),p){e.rings([[-243,34,34],[-223,48,50,0,0,o],[-214,47,49,0,0,r],[-134,57,58,0,0,r],[-70,61,64,0,0,u],[-65,60,63]],o);for(let A of[-1,1])e.cable([[A*34,-81,52],[A*31,-133,51],[0,-193,58]],1.8,o);we(e,0,-187,59,12,21,6,o,$e)}else if(e.rings([[-249,35,36],[-242,42+g*.37,43+g*.37,0,0,f?l:r],[-222,44+g*.77,46+g*.77,0,0,f?l:r],[-215,46+g,47+g]],o),e.rings([[-213,46+g,47+g],[-204,46+g,47+g]],se),i===0){for(let A=0;A<3;A++)e.ball(n*(39+g+4*A),-187+13*A,26,4.8,4.4,4.4,o,6,4);e.cable([[n*(46+g),-203,4],[n*(55+g),-133,5],[n*(57+g),-33,5]],2.5,Pe(d,.68))}e=s;let w=Pe(t.skin,.985),b=pe(w,"#ec9c98",.26);if(e.rings([[-333,13,26,0,4,w],[-315,17,34,0,6],[-294,21,36,0,5],[-274,19,31,0,3],[-251,21,23],[-235,24,25]],Pe(t.skin,.925),i?8:14),i===0){for(let A=0;A<4;A++){let _=[48,62,69,63][A],x=-19+A*16.7,M=-n*(22-A*3),v=x-3+A*1.8;e.cable([[n*4,-307,x,9.5],[n*5,-329,x,8.4],[-n*2,-318-_*.59,v,7.55],[M*.6,-316-_*.82,v+2,6.9],[M,-315-_,v+3,6.2],[M-n,-319-_,v+3,4.4],[M-2*n,-321-_,v+3,1.8]],7,w,9),e.ball(M*.79+n*5.7,-309-_,v+3,1.5,6.4,4,b,8,5)}e.cable([[-n*4,-270,24,14],[-n*10,-292,37,12],[-n*18,-307,45,9.7],[-n*26,-322,46,8],[-n*29,-327,46,5],[-n*30,-329,46,1]],10,w,10)}else e.rings([[-383,3,7,-n*12,3],[-377,10,21,-n*9,6],[-347,13,30,-n*4,7],[-315,16,33,0,5]],w,8),e.cable([[0,-270,28,12],[-n*9,-296,42,11],[-n*22,-326,44,5]],9,w,5)}function sh(a,e,t,n,i,s){let{C:r,G:o,night:l,snow:c,lace:h,deep:u,top:d,trouser:f}=Hi(n),p=n.style===5,y=n.style===3,m=n.style===4,T=p||y?c:n.style===0?Me:se,R=n.style===1?o:r,g=(n.body?6:0)+(p?13:y?-6:-2);a.rings([[-465,43+g,50+g],[-446,51+g,55+g],[-381,56+g,62+g],[-310,65+g,70+g],[-190,73+g,85+g],[-100,77+g,92+g],[0,79+g,96+g],[55,64+g,68+g],[78,0,0]],f),a.cable([[i*(54+g),-412,0],[i*(66+g),-300,0],[i*(80+g),-153,0],[i*(80+g),-17,0]],p?6:2.35,r),p&&(a.rings([[-311,67+g,68+g],[-305,73+g,79+g],[-299,75+g,79+g,0,0,l],[-196,83+g,94+g,0,0,l],[-184,81+g,93+g],[-179,73+g,78+g]],u),a.patch([[i*64,-177,87],[i*8,-182,112],[i*7,-232,114],[i*67,-225,83]],u),a.cable([[i*63,-179,90],[i*8,-182,115]],3,c),we(a,i*37,-204,110,9,11,3,o,r));let w=p?7:g;if(e.rings([[-369,33+w,39+w],[-324,38+w,44+w],[-210,50+w,56+w,0,-12],[-136,56+w,62+w,0,-13],[-68,53+w,56+w,0,-3],[-38,52+w,58+w],[12,52+w,56+w],[44,34,39],[53,0,0]],f),p)e.rings([[-363,43,53],[-330,49,58,0,0,r],[-320,57,62,0,0,r],[-303,64,67],[-265,65,71,0,-8],[-192,70,78,0,-12],[-101,77,81,0,-12],[-89,68,71,0,-12],[-78,61,63,0,-10]],f),e.cable([[i*69,-95,0],[i*67,-241,0],[i*58,-290,0]],4,h);else{let A=y?-77:m?-33:0;e.rings([[-388,42+g,50+g],[-332,43+g,51+g],[-273,49+g,58+g,0,-7],[-205+A*.42,59+g,65+g,0,-13],[-159+A,64+g,69+g,0,-13],[-142+A,63+g,67+g,0,-13],[-142+A,48+g,52+g,0,-13]],T),e.rings([[-173+A,65+g,70+g,0,-13],[-166+A,66+g,71+g,0,-13,R],[-143+A,66+g,71+g,0,-13,R],[-137+A,66+g,71+g,0,-13]],o),s||(we(e,0,-208+A*.57,55+g,16,37,8,R,o),e.cable([[0,-252,54+g],[0,-311,52+g],[0,-355,55+g]],3,R))}let b=n.body?5:0;if(t.rings([[-90,0,0,0,43],[-89,47+b,106,0,49],[-82,52+b,111,0,49],[-70,53+b,113,0,49,p?c:l],[-63,53+b,114,0,49,r],[-51,52+b,112,0,49,T],[-39,51+b,108,0,48,T],[-17,46+b,79,0,23,T],[16,44+b,53,0,1,T],[37,34+b,41,0,-4,T]],se,t.n,(A,_,x)=>(A[2]+=4,A[0]*=1+.115*W(_)-.05*W(2*_),A[0]+=i*.045*Math.max(0,A[2]),A[1]+=fe(101,161,A[2])*9,A)),!s){t.cable([[0,7,62],[0,-21,112],[0,-37,148]],2.65,R);for(let A=0;A<4;A++)t.cable([[-24,-7-A*7,81+A*13],[0,-5-A*7,87+A*13],[24,-7-A*7,81+A*13]],1.66,p?r:o)}}function rh(a,e,t,n){let i=ft(a,-128,1038,215),s=new ze(10);i.rotation.z=.275;let r="#974837",o="#f5b973",l=[[-249,0],[-242,60],[-220,118],[-184,166],[-118,189],[-69,182],[-16,148],[17,129],[43,122],[70,128],[111,149],[145,148],[191,126],[216,91],[239,47],[245,0]],c=l.concat(l.slice(1,-1).reverse().map(([d,f])=>[d,-f]));s.grid(c.length,5,(d,f,p,y)=>{let[m,T]=c[p],R=[.01,1,1,1,.976,.01][y];return[m*R,T*R,[-48,-47,42,46,48,48][y],[r,Cn,Cn,ve,o,o][y]]},!0);function h(d,f,p,y,m,T){s.patch([[d-p,f-y,m],[d-p,f+y,m],[d+p,f+y,m],[d+p,f-y,m]],T)}for(let[d,f,p]of[[65,49,Cn],[58,50,ve],[54,51,se],[52,52,Me],[49,53,"#1e1623"]])s.ball(46,0,f,d,d,1,p,36,4);h(-106,0,18,65,53,Cn),h(-106,0,3,44,55,Me);let u=n<2?8:4;s.cable([[163,0,28],[257,0,28],[552,0,28],[606,0,28,39],[671,0,28,40]],31,Cn,u),h(361,0,208,31,59,se),h(622,0,64,37,69,Cn);for(let d=0;d<16;d++){let f=567-415*(1-Gt(.945,d))/(1-Gt(.945,15));h(f,0,1.42,31,61,ve),d%3===1&&s.ball(f+14,0,62,4,4,2,Me,6,4)}we(s,655,0,73,15,20,3,ve,t);for(let d of[-1,1])for(let f=0;f<3;f++)s.ball(595+f*26,46*d,26,7,14,6,ve,6,4);if(n<2){for(let d=0;d<6;d++)s.cable([[-106,d*12-30,58],[570,d*8-20,66]],.96,Me,4);s.cable(c.concat([c[0]]).map(([d,f])=>[d*.984,f*.984,47]),2.8,Me,5)}return s.install(i,e),i}var Cn="#542f30",la=Ie(0,-1,0);function zi(a,e,t,n,i=331){let s=-e.position.y;i+=246*(s/279-1);let r=t.sub(a.position),o=Ne(r.length(),ye(s-i)+.1,s+i-.1);r.normalize();let l=(s*s-i*i+o*o)/(2*o);n.addScaledVector(r,-n.dot(r)).normalize();let c=n.multiplyScalar(da(Math.max(0,s*s-l*l))).addScaledVector(r,l),h=r.multiplyScalar(o).sub(c);a.quaternion.setFromUnitVectors(la,c.normalize()),e.quaternion.setFromUnitVectors(la,h.normalize()).premultiply(a.quaternion.clone().invert())}var va=[{id:"idle",name:"呼吸",duration:4},{id:"walk",name:"步行",duration:1.2},{id:"run",name:"奔跑",duration:.8},{id:"wave",name:"挥手",duration:3},{id:"dance",name:"舞步",duration:4},{id:"sit",name:"坐姿",duration:4},{id:"play",name:"弹奏",duration:4},{id:"bow",name:"鞠躬",duration:3},{id:"cheer",name:"欢呼",duration:3.2},{id:"pose",name:"定格",duration:4}],ah=new Map(va.map(a=>[a.id,a])),ca=Ie(1,0,0),oh=Ie(0,0,1);function ha({l:a,k:e,ankle:t},n,i,s=0,r=0,o=0){let l=797-i-r,c=Math.hypot(n,l),h=Ne(Math.hypot(s,c),120,796.998),u=-e.position.y,d=-t.position.y,f=-Math.atan2(s,c)-Math.acos(Ne((u*u+h*h-d*d)/(2*u*h),-1,1)),p=Math.acos(Ne((h*h-u*u-d*d)/(2*u*d),-1,1)),y=Math.atan2(n,l);a.rotation.set(f,0,y,"ZXY"),e.rotation.x=p,t.quaternion.setFromAxisAngle(ca,-f-p).multiply(ua.setFromAxisAngle(oh,-y)).multiply(ua.setFromAxisAngle(ca,o))}var ua=new it,fa=new U,Ke="#f3e5bd",ki="#c4baa3",Qe="#aa3f3e",je="#d76153",$n="#f49476",In="#ebc5a2";function lh(a,e,t){let n=1+.08*X(e.face),i=1+.14*X(e.jaw);if(t===1){a.ball(0,35,-20,91*n,97,103,Ke,28,20),a.rings([[-81,20,13,0,56],[-73,39,19,0,53],[-49,45,23,0,50],[-28,73*n,30,0,42],[8,80*n,32,0,44],[34,66,32,0,37]],Ke);for(let s of[-1,1])a.ball(s*36,-7,73,28,23,14,"#544943"),a.cable([[s*73,-16,4,11],[s*63*i,-72,6,14],[s*31*i,-103,49,12],[0,-108,61,12]],12,Ke,10),a.cable([[s*63,-28,49],[s*43,-34,74],[s*24,-28,76]],6,Ke,9),a.ball(s*8,-42,77,8,15,8,"#625044");for(let s=-4;s<=4;s++)a.ball(s*7,-76,74-s*s*.45,3.8,8,4,"#fff7df",9)}else{a.ball(0,22,-13,98*n,117,109,Qe,26,18),a.ball(0,-46,19,78*i,73,68,je);for(let s of[-1,1]){a.ball(39*s,-8,83,34,22,12,"#833437"),a.ball(39*s,-8,94,20,11,6,In),a.ball(32*s,45,82,30,41,11,je),a.ball(71*s,-45,38,18,42,29,Qe);for(let r=0;r<4;r++)a.cable([[s*(67-r*5),-22,66],[s*(35-r*3),-65,84]],3.2,r%2?Qe:$n)}a.ball(0,-72,82,29,11,8,Qe),a.ball(0,-39,91,10,23,12,$n)}}function ch(a,e,t){let n=171+e.body*24;if(t===1){a.cable([[0,877,-35],[0,1140,-33],[0,1390,-47],[0,1510,-39],[0,1605,-20]],12,ki,12);for(let i=0;i<=28;i++){let s=882+i*24,r=-45+18*z(i*.37);a.ball(0,s,r,23-i*.32,11,21,Ke,12),a.ball(0,s,-25+18*z(i*.37),13,13,15,ki,10)}a.cable([[0,1365,86],[0,1270,100],[0,1160,89]],13,Ke,10);for(let i of[-1,1]){a.cable([[0,1360,86,11],[i*71,1381,68,13],[i*n,1362,0,14]],12,Ke,10),a.ball(i*94,1317,-66,54,78,12,ki),a.cable([[0,915,-37,27],[i*107,983,-16,42],[i*89,886,2,40],[i*47,845,56,18],[0,853,66,13]],20,Ke,14);for(let s=0;s<10;s++){let r=84+58*z(.25+s*.27),o=1354-23*s;a.cable(Array.from({length:16},(l,c)=>{let h=c/15*(s<7?3.09:2.78-(s-7)*.22);return[i*(14+r*z(h)),o-43*z(h)-s*2*c/15,6-(72+17*z(s*.31))*W(h),6.5]}),6,Ke,9)}}}else if(t===2){a.rings([[823,84,63],[913,129,83],[1085,97,65],[1211,132,84],[1352,157,79],[1397,69,53],[1540,46,43],[1587,30,30]],Qe);for(let i of[-1,1]){a.cable([[i*12,1342,61,20],[i*54,1432,12,16],[i*58,1520,-4,10]],17,je,10),a.ball(i*150,1325,2,61,55,63,Qe),a.ball(i*88,1296,65,83,65,42,je),a.ball(i*83,1280,-61,73,125,39,Qe),a.ball(i*69,903,-50,77,93,65,je);for(let s=0;s<4;s++)a.ball(i*38,1203-s*63,76-s*3,36,31,18,s%2?Qe:je),a.cable([[i*113,1225-s*54,13,27],[i*72,1164-s*54,53,20]],19,je,10);for(let s=0;s<6;s++)a.cable([[i*14,1340-s*15,89],[i*78,1340-s*16,107],[i*156,1334-s*7,69]],2,$n);a.cable([[i*8,930,82],[i*95,1010,61],[i*136,1120,7]],6,In)}}else{let i=e.skin;a.rings([[793,0,0],[811,99,70],[862,142,98],[924,148,101],[1008,130,94],[1080,117,85],[1145,126,89],[1240,154,107],[1310,n-9,110],[1368,n,84],[1395,n*.85,67],[1432,63,54],[1460,48,49],[1548,48,49,0,-6],[1560,0,0]],i,36);for(let s of[-1,1])a.ball(s*(n-34),1351,0,62,48,67,i);for(let s of[-1,1])a.cable([[s*16,1360,88],[s*65,1376,80],[s*128,1386,55]],3,Pe(i,.9))}}function hh(a,e,t,n,i,s,r,o,l){let c=r.skin;if(l===1){for(let[u,d,f]of[[a,279,13],[e,246,9],[t,433,22],[n,364,15]]){let p=u===e||u===n;for(let y of p?[-1,1]:[0]){let m=y*f;u.cable([[m,0,0,f*1.4],[m,-47,0,f],[m,-d*.62,5,f*.8],[m,-d+30,0,f*1.1],[m,-d,0,f*1.4]],f,Ke,12)}u.ball(0,0,0,f*1.8,f*1.75,f*1.8,Ke),u.ball(0,-d,0,f*1.7,f*1.4,f*1.5,ki)}t.ball(0,-433,31,25,27,16,Ke)}else if(l===2){e.ball(0,-6,0,30,40,32,Qe),a.ball(0,-33,0,62,75,61,je),a.ball(0,-158,-16,39,126,34,Qe),e.ball(0,-94,0,39,110,42,je);for(let u=-1;u<=1;u++)e.cable([[u*18,-24,13,13],[u*20,-85,32,14],[u*7,-231,10,4]],9,u===0?$n:Qe),t.cable([[u*33,0,14,31],[u*45,-140,35,36],[u*38,-267,36,30],[u*12,-423,21,12]],22,u?Qe:je,12),n.cable([[u*15,0,5,17],[u*22,-103,-22,30],[u*18,-178,-14,25],[u*10,-355,-20,9]],21,u?je:Qe,12),t.ball(u*35,-179,-34,38,201,43,je);t.ball(0,-420,19,46,43,39,In),n.cable([[0,-5,26,28],[0,-235,22,17],[0,-365,21,14]],18,In,12),e.cable([[0,-152,0,27],[0,-254,0,18]],19,In)}else for(let[u,d]of[[a,js],[e,[[-256,19],[-202,22],[-92,38],[-52,42],[0,34],[19,0]]],[t,er],[n,[[-375,22],[-294,28],[-187,41],[-102,52],[-42,44],[0,45],[16,34],[26,0]]]])u.rings(d.map(([f,p])=>[f,p,p*1.1]),c,20);let h=l===1?Ke:l===2?In:c;s.ball(0,-38,0,17,53,33,h),s.cable([[0,-23,21],[-o*11,-66,51],[-o*13,-87,56]],8,h);for(let u=0;u<4;u++)s.cable([[0,-59,u*14-21],[0,-105,u*15-22],[o*-7,-137+ye(u-1)*8,u*16-24,4]],6.3,h,8);i.ball(0,-41,0,37,49,47,h),i.ball(0,-62,63,45,28,98,h);for(let u=-2;u<=2;u++)i.ball(u*17,-72,148-u*o*3,9,14,21,h,9)}function uh(a){let[e,t,n,i]=[[0,0,0,0],[-6,-12,-5,0],[-13,-14,-16,20],[6,3,22,-8],[-9,-28,3,-12],[13,19,12,4]][a.demeanor],s=X(a.warmth),r=X(a.vitality);a.skin=ma(pe(pe(a.skin,s>0?"#ff964a":"#87afef",ye(s)*.28),r>0?"#e76d6d":"#c1c4d4",ye(r)*.2)),a.cheek=Ne(a.cheek+X(a.tissue)*22,0,100),a.blushAmt=Ne(a.blushAmt+r*32,0,100);for(let[o,l]of Object.entries({brow:e,eyeOpen:t,smile:n,tilt:i}))a[o]=Ne(a[o]+l,0,100);return a}function ya(a=an,e=0,t=0){if(a.form)return ra({...an,...a},e);let n=uh(_a({...an,...a})),i=new Ot,s=ft(i),r=ft(s),o=ft(r,0,1635,0);s.scale.set(.001*bn(n),.001*Zn(n),.001);let l={value:0,eyeBase:.6-(17-X(n.eyeLevel)*6)/375},c={value:new Te(0,0)},h=Zc(n,e,e===0),u=sr(h,l),d=sr(null,null,!1,c),f=[20,10,6][e],p=new ze(f),y=new ze(f),m=t===1||t===2,T=1+.17*X(n.muscle)+(t===2?0:.12*X(n.tissue)),R=1+.16*X(n.shoulder),g=1+.17*X(n.hip),w=1+.105*X(n.arms),b=433+X(n.femur)*43,A=797-b;o.scale.setScalar(1+.13*X(n.cranium)),m?lh(p,n,t):Jc(o,n,e,u,p);let _={value:0},x=sr(null,_,!0);for(t?p.uv=[]:e===2?Qc(p,n):($c(p,n,e),Kc(p,n,e));p.uv.length<p.p.length/3*2;)p.uv.push(0,0);p.install(o,t?d:x);let M=t?ch(y,n,t):e===2?jc(y,n):nh(y,n,e),v=[[y,r]];for(let Y=0;Y<y.p.length;Y+=3){let $=y.p[Y+1],ee=t===1?0:T-1,Q=(t===1?0:.18*X(n.waist)+ee*.34)*rn(-((($-1060)/123)**2)),ne=(.12*X(n.thorax)+ee*.35)*rn(-((($-1244)/118)**2)),ce=(g-1)*fe(1080,916,$);y.p[Y]*=1+Q+ne+ce+(R-1)*rn(-((($-1368)/87)**2)),y.p[Y+2]*=1+Q+ne+ce*.45}let S=!1;function E(Y){if(M==null||Y===S)return;S=Y;let $=C.geometry.attributes.position;for(let ee=M;ee<y.p.length;ee+=3){let Q=y.p[ee],ne=y.p[ee+1],ce=y.p[ee+2],K=Ne((995-ne)/255),j=fe(-88,87,ce),he=fe(0,.41,K),Fe=Math.max(0,680-ne),Le=ce+K*j*(143+.44*Fe),de=Xe(ne,807+j*177-K*19-Fe*.38,he);$.setXYZ(ee/3,Q,Y?de:ne,Y?Le:ce)}$.needsUpdate=!0,C.geometry.computeVertexNormals()}let P=[-1,1].map(Y=>{let $=ft(r,Y*(171+n.body*24)*R,1362,0),ee=ft($,0,-279*w,0),Q=ft(s,Y*76*g,887,0),ne=ft(Q,0,-b,0),ce=ft(ne,0,-A,0),K=new ze(f),j=new ze(f),he=new ze(f),Fe=new ze(f),Le=new ze(f),de=ft(ee,0,-246*w,0),Pn=null;if(t){let me=new ze(f);if(hh(K,j,he,Fe,Le,me,n,Y,t),v.push([me,de]),t===2){let Ae=new ze(18);Ae.ball(0,0,0,37*T,114*w,35*T,je);for(let Ue=-2;Ue<=2;Ue++)Ae.cable([[Ue*4,96,15],[Ue*12,20,33-3*Ue*Ue],[Ue*3,-109,12]],1.5,$n);Pn=Ae.install($,d),Pn.position.set(0,-152*w,21)}}else if(e===2)eh(K,j,he,Fe,Le,n);else{let me=new ze(f);ih(K,j,n,Y,e,me),sh(he,Fe,Le,n,Y,e);for(let Ae=1;Ae<me.p.length;Ae+=3)me.p[Ae]+=246;v.push([me,de])}for(let[me,Ae]of[[K,w],[j,w],[he,b/433],[Fe,A/364]])for(let Ue=0;Ue<me.p.length;Ue+=3){me.p[Ue+1]*=Ae;let et=t===1?1:T;me.p[Ue]*=et,me.p[Ue+2]*=et}return v.push([K,$],[j,ee],[he,Q],[Fe,ne],[Le,ce]),{a:$,e:ee,l:Q,k:ne,ankle:ce,wrist:de,s:Y,flex:Pn}}),L=[];if(!t&&n.lineage)for(let Y of[-1,1]){let $=n.lineage===1,ee=ft(o,Y*($?88:66),$?4:85,$?-8:-31),Q=new ze(f),ne=86+n.crest*1.12,ce=[10,7,4][e];if(ee.name=($?"TideFin":"GroveAntler")+(Y===1?"_L":"_R"),$){let K=[0,.32,.65,1].map(j=>[Y*ne*(1-.38*j),ne*(.5-.85*j),-ne*(.24+.36*j)]);for(let j=0;j<K.length;j++){let he=K[j];Q.cable([[0,0,0,6],[he[0]*.62,he[1]*.54,he[2]*.74,4],he.concat(1)],3,n.trim,ce),j&&Q.patch([[0,0,0,n.accent],K[j-1].concat(n.streak),K[j].concat(n.trim)],n.accent)}Q.ball(Y*19,0,0,13,16,12,n.trim,ce)}else{let K=(j,he,Fe,Le,de)=>[Y*j*ne,he*ne,Fe*ne,Le,de];Q.cable([K(0,0,0,19,n.hair),K(.22,.32,-.15,15,n.hair),K(.29,.68,-.17,10,n.accent),K(.21,1,-.1,1,n.trim)],8,n.trim,ce),Q.cable([K(.22,.32,-.15,12,n.hair),K(.49,.54,-.17,7,n.accent),K(.58,.81,-.09,1,n.trim)],5,n.trim,ce),Q.ball(Y*.29*ne,.68*ne,-.17*ne,11,9,11,n.trim,ce)}L.push({base:ee,side:Y,length:ne}),v.push([Q,ee])}let C=th(s,v,d),I=jr(C,v,P,n,t,e);v.length=0;let N=n.gap*.21+n.cut*.51+n.body*.2,B=null,H=-1,q=0,J=0,O=N/le,D=1.6,F=0,k=Kr(n,P,s,r,o),V;function Z(Y,$="idle",ee=0,Q=!0){let{id:ne,duration:ce}=ah.get($?.id||$)||va[0],K=((Number.isFinite(Y)?Y:0)/ce%1+1)%1,j={f:K,id:ne,duration:ce,release:ee,inertia:Q,probe:he=>ie(he*ce,0,ne,{f:he,dry:!0})};Q&&I.enabled&&V!==ne&&(k.solve(j.probe(K),Y,j),V=ne),ie(K*ce,0,ne,j)}function ie(Y,$=0,ee="idle",Q=null){let ne=ee==="sit",ce=ee==="play";Q?.dry||E(ne),ce&&!B&&(B=rh(r,d,n.accent,e),B.traverse(Ge=>Ge.layers.mask=r.layers.mask)),B&&(B.visible=ce&&!t);let K,j,he;if(Q)K=+(ee==="walk"||ee==="run"),j=+(ee==="run"),he=Q.f;else{let Ge=Ne(Y-H,0,.25),pt=Math.hypot(i.position.x-q,i.position.z-J);$&&Ge>0&&(D=Xe(D,Ne(pt/Ge,.88,5.6),1-rn(-Ge*14))),F=ee==="idle"?Xe(F,Ne($),1-rn(-Ge*22)):0,F<.008&&(F=0),K=F,j=fe(1.65,4.25,D),K&&(O=(O+Ne(D/(2*(.237+.112*j)/(.5-.206*j)),.8,2.56)*Ge)%1),H=Y,q=i.position.x,J=i.position.z,he=O}let Fe=he*le,Le=Q?Fe:Y*1.55,de=+(ee==="dance"),Pn=+(ee==="wave"||ee==="waveLeft"),me=Q?Le*2:Y*4.1,Ae=Q?Le*4:Y*8.2,Ue=W(Fe+.38*j),et=z(N+(Q?Le:Y*2.08)),lr=ee==="waveLeft"?1:-1;for(let{base:Ge,side:pt}of L){let At=n.lineage===1?.15:.042;Ge.rotation.z=pt*At*(et+.8*K*z(Le)+.55*de*W(me)),Ge.rotation.y=pt*At*.55*W(Le+N)}let Wi=ee==="bow"?fe(.05,.37,he)*(1-fe(.56,.94,he)):0,rt=ee==="pose"?1:0,at=ee==="cheer"?.935+.065*z(Ae):0,cr=Pn*(Q?.3+.7*fe(0,.17,he)*(1-fe(.83,1,he)):1);l.value=Q?K?0:fe(.037,.011,ye(he-.721)):fe(.105,.042,ye((Y+N)%4.27-2.45)),_.value=6*z((Q?Le:Y*1.8)+N)+9*K*z(Fe-.62)+17*de*W(me-.4),o.rotation.set(.019*et-.048*K+.068*de*z(Ae)+Wi*.23-.085*rt-.13*at,.047*z((Q?Le:Y*.86)+N)+.08*z(me)*de+.24*rt,.015*z((Q?Le:Y*.96)+N)-cr*lr*.11-.133*rt+.077*at);let hr=(237+112*j)*K*(.8+.004*n.stride),gt=.5-.206*j,Xi=he%.5,ur=Math.min(1,Xi/gt),Ea=Xi<=gt?0:(Xi-gt)/(.5-gt),fr=hr*ye(1-2*ur),Aa=797-da(797*797-fr*fr)+K*(8+j*9+j*34*z(ur*Math.PI)**2-j*89*z(Ea*Math.PI)**2),qi=.012*K*z(Fe)+.068*de*z(me)+.043*rt,dr=Aa+de*(38+19*z(Ae))+6*rt+at*(19+15*z(Ae))+(ne?Q?380:818:1.75);s.position.set(qi,-.001*Zn(n)*dr,0),r.rotation.set(.075*K*(.52+j)+.035*de+Wi*.68-.035*at+.045*rt,Ue*K*.087+de*.286*z(me)-rt*.256,.058*de*W(me)+.014*K*z(Fe)+rt*.083+at*.044*z(me)),ne&&(o.rotation.x+=.08,r.rotation.y=.04*et,r.rotation.x=.065),ce&&(r.rotation.y=.06*z(me),o.rotation.x=.235+.055*z(Ae),o.rotation.y=.28);let Yi=n.demeanor;!ne&&!ce&&(r.rotation.x+=X(n.bearing)*.12),o.rotation.x+=[0,.075,.11,-.028,.14,-.055][Yi],o.rotation.z+=[0,0,0,.085,-.12,.07*z(Le)][Yi],Yi===5&&(o.rotation.y+=.1*z(Le*2)),fa.set(0,887,0).applyQuaternion(r.quaternion),r.position.set(0,887+2.9*et,0).sub(fa);for(let Ge of P){let{a:pt,e:At,k:_h,l:Ca,ankle:xh,wrist:Zi,s:Se}=Ge,Xt=Se===lr?cr:0;pt.rotation.set((.34+.31*j)*K*Se*Ue+.029-.48*Xt-.39*de-.12*de*z(me)-Wi*.64-.13*at,0,Se*(.166+.015*et+1.18*Xt+.84*de+.41*de*Se*z(me)+2.15*at)),At.rotation.set(-.146-K*(.18+.75*j)-.18*K*Math.max(Se*Ue,0)-.25*Xt-.43*de-.21*at,0,Se*(-.07+Xt*(1.39+.25*z(Ae))+de*(.91+.24*W(Ae))+.485*at)),Zi.rotation.set(.056+.034*et+.19*Xt+.072*de*z(me),Se*(.16+1.13*Xt+.54*at+.42*de),Se*(.023+Xt*(.12+.33*z(Ae-.31))+.24*de*z(me+.37)+.09*at)),rt&&(Se<0?zi(pt,At,Ie(-164,1004,81),Ie(-.93,.1,-.43),302):zi(pt,At,Ie(210,779,56),Ie(.7,-.61,-.44),312));let mr=Se*(35+de*67+rt*22)-qi*1e3/bn(n),Kn=0,Qn=0,Ji=0;if(K){let qt=(he+(Se>0?0:.5))%1,gr=qt<gt?0:(qt-gt)/(1-gt),_r=z(gr*Math.PI)**2;mr=Se*22-qi*1e3/bn(n),Kn=hr*(qt<gt?1-2*qt/gt:2*fe(0,1,gr)-1),Qn=_r*(109+166*j)*K,Ji=_r*(.331+.59*j)*K}else de?(Kn=32*Se,Qn=47*Gt(Math.max(0,-Se*z(me)),2),Ji=Qn*.005):rt&&(Kn=Se*65);if(ha(Ge,mr,dr,Kn,Qn,Ji),ne&&(ha(Ge,Se*36,380,382),Zi.rotation.set(.042,-Se*.82,.023*et),zi(pt,At,Ie(Se*124,1011,318),Ie(Se*.1,-1,-.74))),M!=null&&c.value.setComponent(Se>0?1:0,ne?0:-Ca.rotation.x*(n.style===3?1.96:1.28)),ce){Zi.rotation.set(.06,-.27*Se,Se>0?-.19:.135*z(Ae*2));let qt=Se>0?Ie(490+36*z(me),-19,48):Ie(28,51*z(Ae*2),99+9*z(Ae*2));qt.applyQuaternion(B.quaternion).add(B.position),zi(pt,At,qt,Se>0?Ie(.45,-1,-.31):Ie(-.84,-.24,-.12),Se>0?324:334)}}let pr=k.targets(et,_.value);if(Q?.dry)return pr;let Ln=I.enabled&&(!Q||Q.inertia)?k.solve(pr,Y,Q):null;Ln&&(_.value+=Ln.hair,M!=null&&!ne&&(c.value.x+=Ln.swing*.009,c.value.y-=Ln.swing*.009)),I.drive(et,Ln)}return ie(0),{root:i,update:ie,sample:Z,coupling:I,rig:{axis:s,body:r,head:o,bones:P,extensions:L},dispose(){C.skeleton.dispose(),i.traverse(Y=>Y.geometry?.dispose()),d.dispose(),x.dispose(),u.dispose(),h.userData.irisMap?.dispose(),h.dispose(),i.removeFromParent()}}}var Gi=(a,e)=>"rncs.character.1/"+encodeURIComponent(a)+"/"+encodeURIComponent(e);function fh(a,e){let t=2166136261;for(let n of Gi(a,e))t=Math.imul(t^n.charCodeAt(0),16777619);return pa(()=>((t=Math.imul(1664525,t)+1013904223)>>>0)/4294967296)}function dh(a){if(!a||typeof a!="object"||Array.isArray(a))throw Error("外观缺失");let e={};for(let t of Vi){let n=a[t.key]??an[t.key];if(t.type==="color"?!t.options.includes(n):!Number.isInteger(n)||n<0||n>(t.type==="range"?100:t.options.length-1))throw Error("invalid "+t.key);e[t.key]=n}return e}function ar(a,e,t){try{let n=JSON.parse(localStorage.getItem(Gi(a,e)));if(n?.world===a&&n.id===e&&typeof n.name=="string")return{...n,look:dh(n.look)}}catch{}return{world:a,id:e,name:e,look:ia(fh(a,e),t)}}var or=Fa(ba(),1),on=new Map;function mh(a){let e=Math.abs(a.x)+Math.abs(a.y)+Math.abs(a.z)||1,t=a.x/e,n=a.y/e;return a.z<0&&([t,n]=[(1-Math.abs(n))*(t<0?-1:1),(1-Math.abs(t))*(n<0?-1:1)]),Math.round((t+1)*2047.5)*4096+Math.round((n+1)*2047.5)}function Ta(a,e,t,n){a.sample(e,t),a.root.updateMatrixWorld(!0);let i=[],s=new U,r=new U,o=new ue,l=new Te;a.root.traverseVisible(u=>{if(!u.isMesh)return;let d=u.geometry,f=d.attributes,p=d.index?.array,y=p?.length??f.position.count,m=n?4:12,T=n?null:u.material.map?.image;T&&(a.face=T);let R=new Float32Array(f.position.count*m);for(let w=0;w<f.position.count;w++){u.getVertexPosition(w,s).applyMatrix4(u.matrixWorld),r.fromBufferAttribute(f.normal,w).transformDirection(u.matrixWorld);let b=w*m;if(s.toArray(R,b),n){R[b+3]=mh(r);continue}r.toArray(R,b+3),o.fromBufferAttribute(f.color,w).convertLinearToSRGB(),T&&f.uv&&(l.fromBufferAttribute(f.uv,w),R[b+9]=10,R[b+10]=l.x,R[b+11]=1-l.y),o.toArray(R,b+6)}let g=new Float32Array(y*m);for(let w=0;w<y;w++){let b=(p?p[w]:w)*m;for(let A=0;A<m;A++)g[w*m+A]=R[b+A]}i.push(g)});let c=new Float32Array(i.reduce((u,d)=>u+d.length,0)),h=0;for(let u of i)c.set(u,h),h+=u.length;if(!h||h%(n?12:36)||!c.every(Number.isFinite))throw Error("Invalid character mesh");return c}function wa(a,e,t,n){let i=Gi(a,e),s=on.get(i);if(s||(on.size>=8&&on.delete(on.keys().next().value),s={profile:ar(a,e,(0,or.roots)(n,e)),models:[]},on.set(i,s)),!s.models[t]){let r=ya(s.profile.look,t);try{let o=Ta(r,0,"idle",!1),c=(r.rig.legs?Array.from({length:12},(h,u)=>u*.1):[.3,.9]).map(h=>Ta(r,h,"walk",!0));if(c.some(h=>h.length*3!==o.length))throw Error("Rig topology mismatch");s.models[t]={frame:o,steps:c,face:r.face,name:s.profile.name}}finally{r.dispose()}}return s.models[t]}addEventListener("storage",a=>{a.key?on.delete(a.key):on.clear()});function gh(a,e,t){if(!e.manifest?.id||!t.habitat?.routes)return a;let n=a.agent,i=a.lod===0?1:2,{frame:s,steps:r,face:o,name:l}=wa(e.manifest.id,n.id,i,e.manifest),c={x:a.x,z:a.z,y:t.floor(a.x,a.z)+.12,yaw:0};if(n.destination){let h=t.habitat,u=h.places.findIndex(m=>m.stock===n.home),d=h.places.findIndex(m=>m.stock===n.destination),f=h.routes[u][d],p=f.findIndex(m=>m.x===c.x&&m.z===c.z),y=f[p+(n.returning?-1:1)]||f.at(-2);c.yaw=Math.atan2(y.x-c.x,y.z-c.z)}return Object.assign(a,c,{name:l,face:o,frame:s,scale:1,amplitude:0,characterLOD:i}),n.destination&&r.length>2?a.poseAt=h=>{let u=(h%1.2+1.2)%1.2*r.length/1.2,d=Math.floor(u)%r.length,f=(d+1)%r.length;return{frame:s,placement:c,streams:[r[d],r[d],r[f]],weights:[0,u-Math.floor(u),1]}}:n.destination&&(a.poseAt=h=>({frame:s,placement:c,streams:[r[0],r[1],r[0]],weights:[0,(1+Math.sin(h*5.236))*.5,1]})),a}window.RNCSCharacters={attach:gh,resolve:wa,profile:(a,e,t)=>ar(a,e,(0,or.roots)(t,e))};})();
