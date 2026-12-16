(()=>{var Zr=Object.create;var ks=Object.defineProperty;var Jr=Object.getOwnPropertyDescriptor;var $r=Object.getOwnPropertyNames;var Kr=Object.getPrototypeOf,Qr=Object.prototype.hasOwnProperty;var jr=(o,t)=>()=>(t||o((t={exports:{}}).exports,t),t.exports);var ta=(o,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of $r(t))!Qr.call(o,i)&&i!==e&&ks(o,i,{get:()=>t[i],enumerable:!(n=Jr(t,i))||n.enumerable});return o};var ea=(o,t,e)=>(e=o!=null?Zr(Kr(o)):{},ta(t||!o||!o.__esModule?ks(e,"default",{value:o,enumerable:!0}):e,o));var Vr=jr((t0,kr)=>{"use strict";function zr(o,t){let e=o?.dynamics?.program,n=e?.agents.find(d=>d.id===t);if(!n)return null;let i=n.home,s=o.habitat,r=s?.places[i],a=e.stocks[i],c=s?.roads.filter(d=>!d.closed&&(d.a===i||d.b===i)).length??0,l=r&&s.channel?Math.abs(r.x-s.channel[Math.max(0,Math.min(44,Math.round((r.z+88)/4)))])<26:!1,h=l?1:c>=3?2:0,u=a.initial>=n.need?2:c>=3?1:0,f=l?1:r?.quality>=.7?2:0;return{form:s?.schema==="rncs.settlement/1"&&a.initial<n.need?c>=3?1:2:0,lineage:f,culture:h,vocation:u,degree:c,near:l,home:a.id}}function Al(o){return{world:o.id,agents:(o.dynamics?.program.agents||[]).map(t=>{let e=zr(o,t.id);return{id:t.id,home:e.home,root:e}})}}kr.exports={roots:zr,roster:Al}});/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var ti=0,cr=1,Rn=2;var Ki=1;var Qi=100;var ji=204,ts=205;var gs=0,_s=1,xs=2,Sn=3,vs=4,ys=5,Ms=6,Ss=7,lr=0;var es="attached",hr="detached",bs=300;var ns=1e3,yn=1001,is=1002,ss=1003;var ur=1006;var fr=1008;var dr=1009;var Ts=1015;var ws=1023;var bn=2300,ei=2301,Qn=2302,rs=2400,as=2401,os=2402;var pr=0;var Es="",Pt="srgb",cs="srgb-linear",ls="linear",jn="srgb";var Be=7680;var hs=519;var us=35044;var Mn=2e3,fs=2001;var ze=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}},bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Dl=Math.PI/180,na=180/Math.PI;function cn(){let o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(bt[o&255]+bt[o>>8&255]+bt[o>>16&255]+bt[o>>24&255]+"-"+bt[t&255]+bt[t>>8&255]+"-"+bt[t>>16&15|64]+bt[t>>24&255]+"-"+bt[e&63|128]+bt[e>>8&255]+"-"+bt[e>>16&255]+bt[e>>24&255]+bt[n&255]+bt[n>>8&255]+bt[n>>16&255]+bt[n>>24&255]).toLowerCase()}function nt(o,t,e){return Math.max(t,Math.min(e,o))}function ia(o,t){return(o%t+t)%t}function Ci(o,t,e){return(1-e)*o+e*t}function mn(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function It(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}var mt=class o{constructor(t=0,e=0){o.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(nt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Gt=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3],f=s[r+0],p=s[r+1],d=s[r+2],_=s[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=d,t[e+3]=_;return}if(u!==_||c!==f||l!==p||h!==d){let m=1-a,T=c*f+l*p+h*d+u*_,P=T>=0?1:-1,v=1-T*T;if(v>Number.EPSILON){let y=Math.sqrt(v),w=Math.atan2(y,T*P);m=Math.sin(m*w)/y,a=Math.sin(a*w)/y}let I=a*P;if(c=c*m+f*I,l=l*m+p*I,h=h*m+d*I,u=u*m+_*I,m===1-a){let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,r){let a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=s[r],f=s[r+1],p=s[r+2],d=s[r+3];return t[e]=a*d+h*u+c*p-l*f,t[e+1]=c*d+h*f+l*u-a*p,t[e+2]=l*d+h*p+a*f-c*u,t[e+3]=h*d-a*u-c*f-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,s=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(s/2),f=c(n/2),p=c(i/2),d=c(s/2);switch(r){case"XYZ":this._x=f*h*u+l*p*d,this._y=l*p*u-f*h*d,this._z=l*h*d+f*p*u,this._w=l*h*u-f*p*d;break;case"YXZ":this._x=f*h*u+l*p*d,this._y=l*p*u-f*h*d,this._z=l*h*d-f*p*u,this._w=l*h*u+f*p*d;break;case"ZXY":this._x=f*h*u-l*p*d,this._y=l*p*u+f*h*d,this._z=l*h*d+f*p*u,this._w=l*h*u-f*p*d;break;case"ZYX":this._x=f*h*u-l*p*d,this._y=l*p*u+f*h*d,this._z=l*h*d-f*p*u,this._w=l*h*u+f*p*d;break;case"YZX":this._x=f*h*u+l*p*d,this._y=l*p*u+f*h*d,this._z=l*h*d-f*p*u,this._w=l*h*u-f*p*d;break;case"XZY":this._x=f*h*u-l*p*d,this._y=l*p*u-f*h*d,this._z=l*h*d+f*p*u,this._w=l*h*u+f*p*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-c)*p,this._y=(s-l)*p,this._z=(r-i)*p}else if(n>a&&n>u){let p=2*Math.sqrt(1+n-a-u);this._w=(h-c)/p,this._x=.25*p,this._y=(i+r)/p,this._z=(s+l)/p}else if(a>u){let p=2*Math.sqrt(1+a-n-u);this._w=(s-l)/p,this._x=(i+r)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+u-n-a);this._w=(r-i)/p,this._x=(s+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(nt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,s=t._z,r=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+r*a+i*l-s*c,this._y=i*h+r*c+s*a-n*l,this._z=s*h+r*l+n*c-i*a,this._w=r*h-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,r=this._w,a=r*t._w+n*t._x+i*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let c=1-a*a;if(c<=Number.EPSILON){let p=1-e;return this._w=p*r+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=r*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class o{constructor(t=0,e=0,n=0){o.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Vs.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Vs.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*i-a*n),h=2*(a*e-s*i),u=2*(s*n-r*e);return this.x=e+c*l+r*u-a*h,this.y=n+c*h+a*l-s*u,this.z=i+c*u+s*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this.z=nt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this.z=nt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,s=t.z,r=e.x,a=e.y,c=e.z;return this.x=i*c-s*a,this.y=s*r-n*c,this.z=n*a-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ri.copy(this).projectOnVector(t),this.sub(Ri)}reflect(t){return this.sub(Ri.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(nt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ri=new R,Vs=new Gt,Q=class o{constructor(t,e,n,i,s,r,a,c,l){o.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l)}set(t,e,n,i,s,r,a,c,l){let h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],p=n[5],d=n[8],_=i[0],m=i[3],T=i[6],P=i[1],v=i[4],I=i[7],y=i[2],w=i[5],g=i[8];return s[0]=r*_+a*P+c*y,s[3]=r*m+a*v+c*w,s[6]=r*T+a*I+c*g,s[1]=l*_+h*P+u*y,s[4]=l*m+h*v+u*w,s[7]=l*T+h*I+u*g,s[2]=f*_+p*P+d*y,s[5]=f*m+p*v+d*w,s[8]=f*T+p*I+d*g,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*a*l-n*s*h+n*a*c+i*s*l-i*r*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*r-a*l,f=a*c-h*s,p=l*s-r*c,d=e*u+n*f+i*p;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/d;return t[0]=u*_,t[1]=(i*l-h*n)*_,t[2]=(a*n-i*r)*_,t[3]=f*_,t[4]=(h*e-i*c)*_,t[5]=(i*s-a*e)*_,t[6]=p*_,t[7]=(n*c-l*e)*_,t[8]=(r*e-n*s)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,a){let c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-i*l,i*c,-i*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ii.makeScale(t,e)),this}rotate(t){return this.premultiply(Ii.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ii.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ii=new Q;function mr(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function ds(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}var Hs={};function ps(o){o in Hs||(Hs[o]=!0,console.warn(o))}var Gs=new Q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ws=new Q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sa(){let o={enabled:!0,workingColorSpace:cs,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===jn&&(i.r=he(i.r),i.g=he(i.g),i.b=he(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===jn&&(i.r=sn(i.r),i.g=sn(i.g),i.b=sn(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Es?ls:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return ps("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),o.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return ps("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),o.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return o.define({[cs]:{primaries:t,whitePoint:n,transfer:ls,toXYZ:Gs,fromXYZ:Ws,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Pt},outputColorSpaceConfig:{drawingBufferColorSpace:Pt}},[Pt]:{primaries:t,whitePoint:n,transfer:jn,toXYZ:Gs,fromXYZ:Ws,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Pt}}}),o}var Ht=sa();function he(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function sn(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}var Ye,ni=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ye===void 0&&(Ye=ds("canvas")),Ye.width=t.width,Ye.height=t.height;let i=Ye.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ye}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ds("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=he(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(he(e[n]/255)*255):e[n]=he(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ra=0,ii=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ra++}),this.uuid=cn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?s.push(Pi(i[r].image)):s.push(Pi(i[r]))}else s=Pi(i);n.url=s}return e||(t.images[this.uuid]=n),n}};function Pi(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?ni.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var aa=0,Li=new R,Se=class o extends ze{constructor(t=o.DEFAULT_IMAGE,e=o.DEFAULT_MAPPING,n=yn,i=yn,s=ur,r=fr,a=ws,c=dr,l=o.DEFAULT_ANISOTROPY,h=Es){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:aa++}),this.uuid=cn(),this.name="",this.source=new ii(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Q,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Li).x}get height(){return this.source.getSize(Li).y}get depth(){return this.source.getSize(Li).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bs)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ns:t.x=t.x-Math.floor(t.x);break;case yn:t.x=t.x<0?0:1;break;case is:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ns:t.y=t.y-Math.floor(t.y);break;case yn:t.y=t.y<0?0:1;break;case is:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Se.DEFAULT_IMAGE=null;Se.DEFAULT_MAPPING=bs;Se.DEFAULT_ANISOTROPY=1;var fe=class o{constructor(t=0,e=0,n=0,i=1){o.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],p=c[5],d=c[9],_=c[2],m=c[6],T=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(d-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(d+m)<.1&&Math.abs(l+p+T-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,I=(p+1)/2,y=(T+1)/2,w=(h+f)/4,g=(u+_)/4,x=(d+m)/4;return v>I&&v>y?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=w/n,s=g/n):I>y?I<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(I),n=w/i,s=x/i):y<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(y),n=g/s,i=x/s),this.set(n,i,s,e),this}let P=Math.sqrt((m-d)*(m-d)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(P)<.001&&(P=1),this.x=(m-d)/P,this.y=(u-_)/P,this.z=(f-h)/P,this.w=Math.acos((l+p+T-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this.z=nt(this.z,t.z,e.z),this.w=nt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this.z=nt(this.z,t,e),this.w=nt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var de=class{constructor(t=new R(1/0,1/0,1/0),e=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(qt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(qt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=qt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=s.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,qt):qt.fromBufferAttribute(s,r),qt.applyMatrix4(t.matrixWorld),this.expandByPoint(qt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Un.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Un.copy(n.boundingBox)),Un.applyMatrix4(t.matrixWorld),this.union(Un)}let i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,qt),qt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(gn),Nn.subVectors(this.max,gn),Ze.subVectors(t.a,gn),Je.subVectors(t.b,gn),$e.subVectors(t.c,gn),ge.subVectors(Je,Ze),_e.subVectors($e,Je),Ne.subVectors(Ze,$e);let e=[0,-ge.z,ge.y,0,-_e.z,_e.y,0,-Ne.z,Ne.y,ge.z,0,-ge.x,_e.z,0,-_e.x,Ne.z,0,-Ne.x,-ge.y,ge.x,0,-_e.y,_e.x,0,-Ne.y,Ne.x,0];return!Di(e,Ze,Je,$e,Nn)||(e=[1,0,0,0,1,0,0,0,1],!Di(e,Ze,Je,$e,Nn))?!1:(Fn.crossVectors(ge,_e),e=[Fn.x,Fn.y,Fn.z],Di(e,Ze,Je,$e,Nn))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,qt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(qt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(re[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),re[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),re[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),re[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),re[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),re[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),re[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),re[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(re),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},re=[new R,new R,new R,new R,new R,new R,new R,new R],qt=new R,Un=new de,Ze=new R,Je=new R,$e=new R,ge=new R,_e=new R,Ne=new R,gn=new R,Nn=new R,Fn=new R,Fe=new R;function Di(o,t,e,n,i){for(let s=0,r=o.length-3;s<=r;s+=3){Fe.fromArray(o,s);let a=i.x*Math.abs(Fe.x)+i.y*Math.abs(Fe.y)+i.z*Math.abs(Fe.z),c=t.dot(Fe),l=e.dot(Fe),h=n.dot(Fe);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var oa=new de,_n=new R,Ui=new R,pe=class{constructor(t=new R,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):oa.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;_n.subVectors(t,this.center);let e=_n.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(_n,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ui.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(_n.copy(t.center).add(Ui)),this.expandByPoint(_n.copy(t.center).sub(Ui))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ae=new R,Ni=new R,On=new R,xe=new R,Fi=new R,Bn=new R,Oi=new R,Tn=class{constructor(t=new R,e=new R(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ae)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ae.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ae.copy(this.origin).addScaledVector(this.direction,e),ae.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ni.copy(t).add(e).multiplyScalar(.5),On.copy(e).sub(t).normalize(),xe.copy(this.origin).sub(Ni);let s=t.distanceTo(e)*.5,r=-this.direction.dot(On),a=xe.dot(this.direction),c=-xe.dot(On),l=xe.lengthSq(),h=Math.abs(1-r*r),u,f,p,d;if(h>0)if(u=r*c-a,f=r*a-c,d=s*h,u>=0)if(f>=-d)if(f<=d){let _=1/h;u*=_,f*=_,p=u*(u+r*f+2*a)+f*(r*u+f+2*c)+l}else f=s,u=Math.max(0,-(r*f+a)),p=-u*u+f*(f+2*c)+l;else f=-s,u=Math.max(0,-(r*f+a)),p=-u*u+f*(f+2*c)+l;else f<=-d?(u=Math.max(0,-(-r*s+a)),f=u>0?-s:Math.min(Math.max(-s,-c),s),p=-u*u+f*(f+2*c)+l):f<=d?(u=0,f=Math.min(Math.max(-s,-c),s),p=f*(f+2*c)+l):(u=Math.max(0,-(r*s+a)),f=u>0?s:Math.min(Math.max(-s,-c),s),p=-u*u+f*(f+2*c)+l);else f=r>0?-s:s,u=Math.max(0,-(r*f+a)),p=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ni).addScaledVector(On,f),p}intersectSphere(t,e){ae.subVectors(t.center,this.origin);let n=ae.dot(this.direction),i=ae.dot(ae)-n*n,s=t.radius*t.radius;if(i>s)return null;let r=Math.sqrt(s-i),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,i=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,i=(t.min.x-f.x)*l),h>=0?(s=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,ae)!==null}intersectTriangle(t,e,n,i,s){Fi.subVectors(e,t),Bn.subVectors(n,t),Oi.crossVectors(Fi,Bn);let r=this.direction.dot(Oi),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;xe.subVectors(this.origin,t);let c=a*this.direction.dot(Bn.crossVectors(xe,Bn));if(c<0)return null;let l=a*this.direction.dot(Fi.cross(xe));if(l<0||c+l>r)return null;let h=-a*xe.dot(Oi);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},vt=class o{constructor(t,e,n,i,s,r,a,c,l,h,u,f,p,d,_,m){o.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l,h,u,f,p,d,_,m)}set(t,e,n,i,s,r,a,c,l,h,u,f,p,d,_,m){let T=this.elements;return T[0]=t,T[4]=e,T[8]=n,T[12]=i,T[1]=s,T[5]=r,T[9]=a,T[13]=c,T[2]=l,T[6]=h,T[10]=u,T[14]=f,T[3]=p,T[7]=d,T[11]=_,T[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new o().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Ke.setFromMatrixColumn(t,0).length(),s=1/Ke.setFromMatrixColumn(t,1).length(),r=1/Ke.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=r*h,p=r*u,d=a*h,_=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=p+d*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=d+p*l,e[10]=r*c}else if(t.order==="YXZ"){let f=c*h,p=c*u,d=l*h,_=l*u;e[0]=f+_*a,e[4]=d*a-p,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-a,e[2]=p*a-d,e[6]=_+f*a,e[10]=r*c}else if(t.order==="ZXY"){let f=c*h,p=c*u,d=l*h,_=l*u;e[0]=f-_*a,e[4]=-r*u,e[8]=d+p*a,e[1]=p+d*a,e[5]=r*h,e[9]=_-f*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){let f=r*h,p=r*u,d=a*h,_=a*u;e[0]=c*h,e[4]=d*l-p,e[8]=f*l+_,e[1]=c*u,e[5]=_*l+f,e[9]=p*l-d,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){let f=r*c,p=r*l,d=a*c,_=a*l;e[0]=c*h,e[4]=_-f*u,e[8]=d*u+p,e[1]=u,e[5]=r*h,e[9]=-a*h,e[2]=-l*h,e[6]=p*u+d,e[10]=f-_*u}else if(t.order==="XZY"){let f=r*c,p=r*l,d=a*c,_=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+_,e[5]=r*h,e[9]=p*u-d,e[2]=d*u-p,e[6]=a*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ca,t,la)}lookAt(t,e,n){let i=this.elements;return Ft.subVectors(t,e),Ft.lengthSq()===0&&(Ft.z=1),Ft.normalize(),ve.crossVectors(n,Ft),ve.lengthSq()===0&&(Math.abs(n.z)===1?Ft.x+=1e-4:Ft.z+=1e-4,Ft.normalize(),ve.crossVectors(n,Ft)),ve.normalize(),zn.crossVectors(Ft,ve),i[0]=ve.x,i[4]=zn.x,i[8]=Ft.x,i[1]=ve.y,i[5]=zn.y,i[9]=Ft.y,i[2]=ve.z,i[6]=zn.z,i[10]=Ft.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],p=n[13],d=n[2],_=n[6],m=n[10],T=n[14],P=n[3],v=n[7],I=n[11],y=n[15],w=i[0],g=i[4],x=i[8],S=i[12],M=i[1],b=i[5],A=i[9],L=i[13],F=i[2],E=i[6],D=i[10],q=i[14],O=i[3],W=i[7],V=i[11],N=i[15];return s[0]=r*w+a*M+c*F+l*O,s[4]=r*g+a*b+c*E+l*W,s[8]=r*x+a*A+c*D+l*V,s[12]=r*S+a*L+c*q+l*N,s[1]=h*w+u*M+f*F+p*O,s[5]=h*g+u*b+f*E+p*W,s[9]=h*x+u*A+f*D+p*V,s[13]=h*S+u*L+f*q+p*N,s[2]=d*w+_*M+m*F+T*O,s[6]=d*g+_*b+m*E+T*W,s[10]=d*x+_*A+m*D+T*V,s[14]=d*S+_*L+m*q+T*N,s[3]=P*w+v*M+I*F+y*O,s[7]=P*g+v*b+I*E+y*W,s[11]=P*x+v*A+I*D+y*V,s[15]=P*S+v*L+I*q+y*N,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],p=t[14],d=t[3],_=t[7],m=t[11],T=t[15];return d*(+s*c*u-i*l*u-s*a*f+n*l*f+i*a*p-n*c*p)+_*(+e*c*p-e*l*f+s*r*f-i*r*p+i*l*h-s*c*h)+m*(+e*l*u-e*a*p-s*r*u+n*r*p+s*a*h-n*l*h)+T*(-i*a*h-e*c*u+e*a*f+i*r*u-n*r*f+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],p=t[11],d=t[12],_=t[13],m=t[14],T=t[15],P=u*m*l-_*f*l+_*c*p-a*m*p-u*c*T+a*f*T,v=d*f*l-h*m*l-d*c*p+r*m*p+h*c*T-r*f*T,I=h*_*l-d*u*l+d*a*p-r*_*p-h*a*T+r*u*T,y=d*u*c-h*_*c-d*a*f+r*_*f+h*a*m-r*u*m,w=e*P+n*v+i*I+s*y;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let g=1/w;return t[0]=P*g,t[1]=(_*f*s-u*m*s-_*i*p+n*m*p+u*i*T-n*f*T)*g,t[2]=(a*m*s-_*c*s+_*i*l-n*m*l-a*i*T+n*c*T)*g,t[3]=(u*c*s-a*f*s-u*i*l+n*f*l+a*i*p-n*c*p)*g,t[4]=v*g,t[5]=(h*m*s-d*f*s+d*i*p-e*m*p-h*i*T+e*f*T)*g,t[6]=(d*c*s-r*m*s-d*i*l+e*m*l+r*i*T-e*c*T)*g,t[7]=(r*f*s-h*c*s+h*i*l-e*f*l-r*i*p+e*c*p)*g,t[8]=I*g,t[9]=(d*u*s-h*_*s-d*n*p+e*_*p+h*n*T-e*u*T)*g,t[10]=(r*_*s-d*a*s+d*n*l-e*_*l-r*n*T+e*a*T)*g,t[11]=(h*a*s-r*u*s-h*n*l+e*u*l+r*n*p-e*a*p)*g,t[12]=y*g,t[13]=(h*_*i-d*u*i+d*n*f-e*_*f-h*n*m+e*u*m)*g,t[14]=(d*a*i-r*_*i-d*n*c+e*_*c+r*n*m-e*a*m)*g,t[15]=(r*u*i-h*a*i+h*n*c-e*u*c-r*n*f+e*a*f)*g,this}scale(t){let e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,a=t.y,c=t.z,l=s*r,h=s*a;return this.set(l*r+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*r,0,l*c-i*a,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,s=e._x,r=e._y,a=e._z,c=e._w,l=s+s,h=r+r,u=a+a,f=s*l,p=s*h,d=s*u,_=r*h,m=r*u,T=a*u,P=c*l,v=c*h,I=c*u,y=n.x,w=n.y,g=n.z;return i[0]=(1-(_+T))*y,i[1]=(p+I)*y,i[2]=(d-v)*y,i[3]=0,i[4]=(p-I)*w,i[5]=(1-(f+T))*w,i[6]=(m+P)*w,i[7]=0,i[8]=(d+v)*g,i[9]=(m-P)*g,i[10]=(1-(f+_))*g,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Ke.set(i[0],i[1],i[2]).length(),r=Ke.set(i[4],i[5],i[6]).length(),a=Ke.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],Yt.copy(this);let l=1/s,h=1/r,u=1/a;return Yt.elements[0]*=l,Yt.elements[1]*=l,Yt.elements[2]*=l,Yt.elements[4]*=h,Yt.elements[5]*=h,Yt.elements[6]*=h,Yt.elements[8]*=u,Yt.elements[9]*=u,Yt.elements[10]*=u,e.setFromRotationMatrix(Yt),n.x=s,n.y=r,n.z=a,this}makePerspective(t,e,n,i,s,r,a=Mn,c=!1){let l=this.elements,h=2*s/(e-t),u=2*s/(n-i),f=(e+t)/(e-t),p=(n+i)/(n-i),d,_;if(c)d=s/(r-s),_=r*s/(r-s);else if(a===Mn)d=-(r+s)/(r-s),_=-2*r*s/(r-s);else if(a===fs)d=-r/(r-s),_=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,s,r,a=Mn,c=!1){let l=this.elements,h=2/(e-t),u=2/(n-i),f=-(e+t)/(e-t),p=-(n+i)/(n-i),d,_;if(c)d=1/(r-s),_=r/(r-s);else if(a===Mn)d=-2/(r-s),_=-(r+s)/(r-s);else if(a===fs)d=-1/(r-s),_=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=d,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ke=new R,Yt=new vt,ca=new R(0,0,0),la=new R(1,1,1),ve=new R,zn=new R,Ft=new R,Xs=new vt,qs=new Gt,ke=class o{constructor(t=0,e=0,n=0,i=o.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],f=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(nt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-nt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(nt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-nt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Xs.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Xs,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return qs.setFromEuler(this),this.setFromQuaternion(qs,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ke.DEFAULT_ORDER="XYZ";var si=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ha=0,Ys=new R,Qe=new Gt,oe=new vt,kn=new R,xn=new R,ua=new R,fa=new Gt,Zs=new R(1,0,0),Js=new R(0,1,0),$s=new R(0,0,1),Ks={type:"added"},da={type:"removed"},je={type:"childadded",child:null},Bi={type:"childremoved",child:null},ee=class o extends ze{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ha++}),this.uuid=cn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=o.DEFAULT_UP.clone();let t=new R,e=new ke,n=new Gt,i=new R(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new vt},normalMatrix:{value:new Q}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=o.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=o.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new si,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Qe.setFromAxisAngle(t,e),this.quaternion.multiply(Qe),this}rotateOnWorldAxis(t,e){return Qe.setFromAxisAngle(t,e),this.quaternion.premultiply(Qe),this}rotateX(t){return this.rotateOnAxis(Zs,t)}rotateY(t){return this.rotateOnAxis(Js,t)}rotateZ(t){return this.rotateOnAxis($s,t)}translateOnAxis(t,e){return Ys.copy(t).applyQuaternion(this.quaternion),this.position.add(Ys.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Zs,t)}translateY(t){return this.translateOnAxis(Js,t)}translateZ(t){return this.translateOnAxis($s,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(oe.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?kn.copy(t):kn.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),xn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oe.lookAt(xn,kn,this.up):oe.lookAt(kn,xn,this.up),this.quaternion.setFromRotationMatrix(oe),i&&(oe.extractRotation(i.matrixWorld),Qe.setFromRotationMatrix(oe),this.quaternion.premultiply(Qe.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ks),je.child=t,this.dispatchEvent(je),je.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(da),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),oe.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),oe.multiply(t.parent.matrixWorld)),t.applyMatrix4(oe),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ks),je.child=t,this.dispatchEvent(je),je.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,t,ua),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xn,fa,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(t.materials,this.material[c]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(s(t.animations,c))}}if(e){let a=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),f=r(t.skeletons),p=r(t.animations),d=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),d.length>0&&(n.nodes=d)}return n.object=i,n;function r(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};ee.DEFAULT_UP=new R(0,1,0);ee.DEFAULT_MATRIX_AUTO_UPDATE=!0;ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Zt=new R,ce=new R,zi=new R,le=new R,tn=new R,en=new R,Qs=new R,ki=new R,Vi=new R,Hi=new R,Gi=new fe,Wi=new fe,Xi=new fe,Me=class o{constructor(t=new R,e=new R,n=new R){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Zt.subVectors(t,e),i.cross(Zt);let s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){Zt.subVectors(i,e),ce.subVectors(n,e),zi.subVectors(t,e);let r=Zt.dot(Zt),a=Zt.dot(ce),c=Zt.dot(zi),l=ce.dot(ce),h=ce.dot(zi),u=r*l-a*a;if(u===0)return s.set(0,0,0),null;let f=1/u,p=(l*c-a*h)*f,d=(r*h-a*c)*f;return s.set(1-p-d,d,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,le)===null?!1:le.x>=0&&le.y>=0&&le.x+le.y<=1}static getInterpolation(t,e,n,i,s,r,a,c){return this.getBarycoord(t,e,n,i,le)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,le.x),c.addScaledVector(r,le.y),c.addScaledVector(a,le.z),c)}static getInterpolatedAttribute(t,e,n,i,s,r){return Gi.setScalar(0),Wi.setScalar(0),Xi.setScalar(0),Gi.fromBufferAttribute(t,e),Wi.fromBufferAttribute(t,n),Xi.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(Gi,s.x),r.addScaledVector(Wi,s.y),r.addScaledVector(Xi,s.z),r}static isFrontFacing(t,e,n,i){return Zt.subVectors(n,e),ce.subVectors(t,e),Zt.cross(ce).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Zt.subVectors(this.c,this.b),ce.subVectors(this.a,this.b),Zt.cross(ce).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return o.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return o.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return o.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return o.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return o.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,r,a;tn.subVectors(i,n),en.subVectors(s,n),ki.subVectors(t,n);let c=tn.dot(ki),l=en.dot(ki);if(c<=0&&l<=0)return e.copy(n);Vi.subVectors(t,i);let h=tn.dot(Vi),u=en.dot(Vi);if(h>=0&&u<=h)return e.copy(i);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return r=c/(c-h),e.copy(n).addScaledVector(tn,r);Hi.subVectors(t,s);let p=tn.dot(Hi),d=en.dot(Hi);if(d>=0&&p<=d)return e.copy(s);let _=p*l-c*d;if(_<=0&&l>=0&&d<=0)return a=l/(l-d),e.copy(n).addScaledVector(en,a);let m=h*d-p*u;if(m<=0&&u-h>=0&&p-d>=0)return Qs.subVectors(s,i),a=(u-h)/(u-h+(p-d)),e.copy(i).addScaledVector(Qs,a);let T=1/(m+_+f);return r=_*T,a=f*T,e.copy(n).addScaledVector(tn,r).addScaledVector(en,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},gr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ye={h:0,s:0,l:0},Vn={h:0,s:0,l:0};function qi(o,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?o+(t-o)*6*e:e<1/2?t:e<2/3?o+(t-o)*6*(2/3-e):o}var rt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Pt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ht.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=Ht.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ht.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=Ht.workingColorSpace){if(t=ia(t,1),e=nt(e,0,1),n=nt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=qi(r,s,t+1/3),this.g=qi(r,s,t),this.b=qi(r,s,t-1/3)}return Ht.colorSpaceToWorking(this,i),this}setStyle(t,e=Pt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Pt){let n=gr[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=he(t.r),this.g=he(t.g),this.b=he(t.b),this}copyLinearToSRGB(t){return this.r=sn(t.r),this.g=sn(t.g),this.b=sn(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Pt){return Ht.workingToColorSpace(Tt.copy(this),t),Math.round(nt(Tt.r*255,0,255))*65536+Math.round(nt(Tt.g*255,0,255))*256+Math.round(nt(Tt.b*255,0,255))}getHexString(t=Pt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ht.workingColorSpace){Ht.workingToColorSpace(Tt.copy(this),e);let n=Tt.r,i=Tt.g,s=Tt.b,r=Math.max(n,i,s),a=Math.min(n,i,s),c,l,h=(a+r)/2;if(a===r)c=0,l=0;else{let u=r-a;switch(l=h<=.5?u/(r+a):u/(2-r-a),r){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Ht.workingColorSpace){return Ht.workingToColorSpace(Tt.copy(this),e),t.r=Tt.r,t.g=Tt.g,t.b=Tt.b,t}getStyle(t=Pt){Ht.workingToColorSpace(Tt.copy(this),t);let e=Tt.r,n=Tt.g,i=Tt.b;return t!==Pt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ye),this.setHSL(ye.h+t,ye.s+e,ye.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ye),t.getHSL(Vn);let n=Ci(ye.h,Vn.h,e),i=Ci(ye.s,Vn.s,e),s=Ci(ye.l,Vn.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Tt=new rt;rt.NAMES=gr;var pa=0,wn=class extends ze{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pa++}),this.uuid=cn(),this.name="",this.type="Material",this.blending=Ki,this.side=ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ji,this.blendDst=ts,this.blendEquation=Qi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new rt(0,0,0),this.blendAlpha=0,this.depthFunc=Sn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hs,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Be,this.stencilZFail=Be,this.stencilZPass=Be,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ki&&(n.blending=this.blending),this.side!==ti&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ji&&(n.blendSrc=this.blendSrc),this.blendDst!==ts&&(n.blendDst=this.blendDst),this.blendEquation!==Qi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Sn&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hs&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Be&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Be&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Be&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){let r=[];for(let a in s){let c=s[a];delete c.metadata,r.push(c)}return r}if(e){let s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},rn=class extends wn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ke,this.combine=lr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var xt=new R,Hn=new mt,ma=0,ue=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ma++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=us,this.updateRanges=[],this.gpuType=Ts,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Hn.fromBufferAttribute(this,e),Hn.applyMatrix3(t),this.setXY(e,Hn.x,Hn.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.applyMatrix3(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.applyMatrix4(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.applyNormalMatrix(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)xt.fromBufferAttribute(this,e),xt.transformDirection(t),this.setXYZ(e,xt.x,xt.y,xt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=mn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=It(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=mn(e,this.array)),e}setX(t,e){return this.normalized&&(e=It(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=mn(e,this.array)),e}setY(t,e){return this.normalized&&(e=It(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=mn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=It(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=mn(e,this.array)),e}setW(t,e){return this.normalized&&(e=It(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=It(e,this.array),n=It(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=It(e,this.array),n=It(n,this.array),i=It(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=It(e,this.array),n=It(n,this.array),i=It(i,this.array),s=It(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==us&&(t.usage=this.usage),t}};var be=class extends ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ri=class extends ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Bt=class extends ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},ga=0,Vt=new vt,Yi=new ee,nn=new R,Ot=new de,vn=new de,Mt=new R,Te=class o extends ze{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ga++}),this.uuid=cn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(mr(t)?ri:be)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Q().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Vt.makeRotationFromQuaternion(t),this.applyMatrix4(Vt),this}rotateX(t){return Vt.makeRotationX(t),this.applyMatrix4(Vt),this}rotateY(t){return Vt.makeRotationY(t),this.applyMatrix4(Vt),this}rotateZ(t){return Vt.makeRotationZ(t),this.applyMatrix4(Vt),this}translate(t,e,n){return Vt.makeTranslation(t,e,n),this.applyMatrix4(Vt),this}scale(t,e,n){return Vt.makeScale(t,e,n),this.applyMatrix4(Vt),this}lookAt(t){return Yi.lookAt(t),Yi.updateMatrix(),this.applyMatrix4(Yi.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(nn).negate(),this.translate(nn.x,nn.y,nn.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Bt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new de);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];Ot.setFromBufferAttribute(s),this.morphTargetsRelative?(Mt.addVectors(this.boundingBox.min,Ot.min),this.boundingBox.expandByPoint(Mt),Mt.addVectors(this.boundingBox.max,Ot.max),this.boundingBox.expandByPoint(Mt)):(this.boundingBox.expandByPoint(Ot.min),this.boundingBox.expandByPoint(Ot.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(t){let n=this.boundingSphere.center;if(Ot.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let a=e[s];vn.setFromBufferAttribute(a),this.morphTargetsRelative?(Mt.addVectors(Ot.min,vn.min),Ot.expandByPoint(Mt),Mt.addVectors(Ot.max,vn.max),Ot.expandByPoint(Mt)):(Ot.expandByPoint(vn.min),Ot.expandByPoint(vn.max))}Ot.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)Mt.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(Mt));if(e)for(let s=0,r=e.length;s<r;s++){let a=e[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Mt.fromBufferAttribute(a,l),c&&(nn.fromBufferAttribute(t,l),Mt.add(nn)),i=Math.max(i,n.distanceToSquared(Mt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ue(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),a=[],c=[];for(let x=0;x<n.count;x++)a[x]=new R,c[x]=new R;let l=new R,h=new R,u=new R,f=new mt,p=new mt,d=new mt,_=new R,m=new R;function T(x,S,M){l.fromBufferAttribute(n,x),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,M),f.fromBufferAttribute(s,x),p.fromBufferAttribute(s,S),d.fromBufferAttribute(s,M),h.sub(l),u.sub(l),p.sub(f),d.sub(f);let b=1/(p.x*d.y-d.x*p.y);isFinite(b)&&(_.copy(h).multiplyScalar(d.y).addScaledVector(u,-p.y).multiplyScalar(b),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-d.x).multiplyScalar(b),a[x].add(_),a[S].add(_),a[M].add(_),c[x].add(m),c[S].add(m),c[M].add(m))}let P=this.groups;P.length===0&&(P=[{start:0,count:t.count}]);for(let x=0,S=P.length;x<S;++x){let M=P[x],b=M.start,A=M.count;for(let L=b,F=b+A;L<F;L+=3)T(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let v=new R,I=new R,y=new R,w=new R;function g(x){y.fromBufferAttribute(i,x),w.copy(y);let S=a[x];v.copy(S),v.sub(y.multiplyScalar(y.dot(S))).normalize(),I.crossVectors(w,S);let b=I.dot(c[x])<0?-1:1;r.setXYZW(x,v.x,v.y,v.z,b)}for(let x=0,S=P.length;x<S;++x){let M=P[x],b=M.start,A=M.count;for(let L=b,F=b+A;L<F;L+=3)g(t.getX(L+0)),g(t.getX(L+1)),g(t.getX(L+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let i=new R,s=new R,r=new R,a=new R,c=new R,l=new R,h=new R,u=new R;if(t)for(let f=0,p=t.count;f<p;f+=3){let d=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);i.fromBufferAttribute(e,d),s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,m),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,d),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(d,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,p=e.count;f<p;f+=3)i.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Mt.fromBufferAttribute(t,e),Mt.normalize(),t.setXYZ(e,Mt.x,Mt.y,Mt.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),p=0,d=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*h;for(let T=0;T<h;T++)f[d++]=l[p++]}return new ue(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new o,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=t(c,n);e.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],p=t(f,n);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let a=0,c=r.length;a<c;a++){let l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let i={},s=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let p=l[u];h.push(p.toJSON(t.data))}h.length>0&&(i[c]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(e))}let s=t.morphAttributes;for(let l in s){let h=[],u=s[l];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,h=r.length;l<h;l++){let u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},js=new vt,Oe=new Tn,Gn=new pe,tr=new R,Wn=new R,Xn=new R,qn=new R,Zi=new R,Yn=new R,er=new R,Zn=new R,an=class extends ee{constructor(t=new Te,e=new rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let a=this.morphTargetInfluences;if(s&&a){Yn.set(0,0,0);for(let c=0,l=s.length;c<l;c++){let h=a[c],u=s[c];h!==0&&(Zi.fromBufferAttribute(u,t),r?Yn.addScaledVector(Zi,h):Yn.addScaledVector(Zi.sub(e),h))}e.add(Yn)}return e}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Gn.copy(n.boundingSphere),Gn.applyMatrix4(s),Oe.copy(t.ray).recast(t.near),!(Gn.containsPoint(Oe.origin)===!1&&(Oe.intersectSphere(Gn,tr)===null||Oe.origin.distanceToSquared(tr)>(t.far-t.near)**2))&&(js.copy(s).invert(),Oe.copy(t.ray).applyMatrix4(js),!(n.boundingBox!==null&&Oe.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Oe)))}_computeIntersections(t,e,n){let i,s=this.geometry,r=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,p=s.drawRange;if(a!==null)if(Array.isArray(r))for(let d=0,_=f.length;d<_;d++){let m=f[d],T=r[m.materialIndex],P=Math.max(m.start,p.start),v=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let I=P,y=v;I<y;I+=3){let w=a.getX(I),g=a.getX(I+1),x=a.getX(I+2);i=Jn(this,T,t,n,l,h,u,w,g,x),i&&(i.faceIndex=Math.floor(I/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let d=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let m=d,T=_;m<T;m+=3){let P=a.getX(m),v=a.getX(m+1),I=a.getX(m+2);i=Jn(this,r,t,n,l,h,u,P,v,I),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let d=0,_=f.length;d<_;d++){let m=f[d],T=r[m.materialIndex],P=Math.max(m.start,p.start),v=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let I=P,y=v;I<y;I+=3){let w=I,g=I+1,x=I+2;i=Jn(this,T,t,n,l,h,u,w,g,x),i&&(i.faceIndex=Math.floor(I/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let d=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let m=d,T=_;m<T;m+=3){let P=m,v=m+1,I=m+2;i=Jn(this,r,t,n,l,h,u,P,v,I),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function _a(o,t,e,n,i,s,r,a){let c;if(t.side===cr?c=n.intersectTriangle(r,s,i,!0,a):c=n.intersectTriangle(i,s,r,t.side===ti,a),c===null)return null;Zn.copy(a),Zn.applyMatrix4(o.matrixWorld);let l=e.ray.origin.distanceTo(Zn);return l<e.near||l>e.far?null:{distance:l,point:Zn.clone(),object:o}}function Jn(o,t,e,n,i,s,r,a,c,l){o.getVertexPosition(a,Wn),o.getVertexPosition(c,Xn),o.getVertexPosition(l,qn);let h=_a(o,t,e,n,Wn,Xn,qn,er);if(h){let u=new R;Me.getBarycoord(er,Wn,Xn,qn,u),i&&(h.uv=Me.getInterpolatedAttribute(i,a,c,l,u,new mt)),s&&(h.uv1=Me.getInterpolatedAttribute(s,a,c,l,u,new mt)),r&&(h.normal=Me.getInterpolatedAttribute(r,a,c,l,u,new R),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new R,materialIndex:0};Me.getNormal(Wn,Xn,qn,f.normal),h.face=f,h.barycoord=u}return h}function _r(o){let t={};for(let e in o){t[e]={};for(let n in o[e]){let i=o[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function At(o){let t={};for(let e=0;e<o.length;e++){let n=_r(o[e]);for(let i in n)t[i]=n[i]}return t}var we=class extends ee{constructor(){super(),this.isGroup=!0,this.type="Group"}};var nr=new R,ir=new fe,sr=new fe,xa=new R,rr=new vt,$n=new R,Ji=new pe,ar=new vt,$i=new Tn,Ve=class extends an{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=es,this.bindMatrix=new vt,this.bindMatrixInverse=new vt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new de),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,$n),this.boundingBox.expandByPoint($n)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new pe),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,$n),this.boundingSphere.expandByPoint($n)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ji.copy(this.boundingSphere),Ji.applyMatrix4(i),t.ray.intersectsSphere(Ji)!==!1&&(ar.copy(i).invert(),$i.copy(t.ray).applyMatrix4(ar),!(this.boundingBox!==null&&$i.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,$i)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new fe,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===es?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===hr?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;ir.fromBufferAttribute(i.attributes.skinIndex,t),sr.fromBufferAttribute(i.attributes.skinWeight,t),nr.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let s=0;s<4;s++){let r=sr.getComponent(s);if(r!==0){let a=ir.getComponent(s);rr.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(xa.copy(nr).applyMatrix4(rr),r)}}return e.applyMatrix4(this.bindMatrixInverse)}},on=class extends ee{constructor(){super(),this.isBone=!0,this.type="Bone"}},ai=class extends Se{constructor(t=null,e=1,n=1,i,s,r,a,c,l=ss,h=ss,u,f){super(null,r,a,c,l,h,i,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},or=new vt,va=new vt,He=class o{constructor(t=[],e=[]){this.uuid=cn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new vt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new vt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=t.length;s<r;s++){let a=t[s]?t[s].matrixWorld:va;or.multiplyMatrices(a,e[s]),or.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new o(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new ai(e,t,t,ws,Ts);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let s=t.bones[n],r=e[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new on),this.bones.push(r),this.boneInverses.push(new vt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){let r=e[i];t.bones.push(r.uuid);let a=n[i];t.boneInverses.push(a.toArray())}return t}};var En=class extends Se{constructor(t,e,n,i,s,r,a,c,l){super(t,e,n,i,s,r,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var An=class extends wn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=pr,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ke,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Kn(o,t){return!o||o.constructor===t?o:typeof t.BYTES_PER_ELEMENT=="number"?new t(o):Array.prototype.slice.call(o)}function ya(o){return ArrayBuffer.isView(o)&&!(o instanceof DataView)}var Ge=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let r;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break t}r=e.length;break e}if(!(t>=s)){let a=e[1];t<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=e[--n-1],t>=s)break t}r=n,n=0;break e}break n}for(;n<r;){let a=n+r>>>1;t<e[a]?r=a:n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},oi=class extends Ge{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:rs,endingEnd:rs}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,a=i[s],c=i[r];if(a===void 0)switch(this.getSettings_().endingStart){case as:s=t,a=2*e-n;break;case os:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case as:r=t,c=2*n-e;break;case os:r=1,c=n+i[1]-i[0];break;default:r=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,p=this._weightNext,d=(n-e)/(i-e),_=d*d,m=_*d,T=-f*m+2*f*_-f*d,P=(1+f)*m+(-1.5-2*f)*_+(-.5+f)*d+1,v=(-1-p)*m+(1.5+p)*_+.5*d,I=p*m-p*_;for(let y=0;y!==a;++y)s[y]=T*r[h+y]+P*r[l+y]+v*r[c+y]+I*r[u+y];return s}},ci=class extends Ge{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==a;++f)s[f]=r[l+f]*u+r[c+f]*h;return s}},li=class extends Ge{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},zt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Kn(e,this.TimeBufferType),this.values=Kn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Kn(t.times,Array),values:Kn(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new li(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ci(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new oi(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case bn:e=this.InterpolantFactoryMethodDiscrete;break;case ei:e=this.InterpolantFactoryMethodLinear;break;case Qn:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return bn;case this.InterpolantFactoryMethodLinear:return ei;case this.InterpolantFactoryMethodSmooth:return Qn}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;for(;s!==i&&n[s]<t;)++s;for(;r!==-1&&n[r]>e;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);let a=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*a,r*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let a=0;a!==s;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(r!==null&&r>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,r),t=!1;break}r=c}if(i!==void 0&&ya(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Qn,s=t.length-1,r=1;for(let a=1;a<s;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(i)c=!0;else{let u=a*n,f=u-n,p=u+n;for(let d=0;d!==n;++d){let _=e[u+d];if(_!==e[f+d]||_!==e[p+d]){c=!0;break}}}if(c){if(a!==r){t[r]=t[a];let u=a*n,f=r*n;for(let p=0;p!==n;++p)e[f+p]=e[u+p]}++r}}if(s>0){t[r]=t[s];for(let a=s*n,c=r*n,l=0;l!==n;++l)e[c+l]=e[a+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};zt.prototype.ValueTypeName="";zt.prototype.TimeBufferType=Float32Array;zt.prototype.ValueBufferType=Float32Array;zt.prototype.DefaultInterpolation=ei;var Ee=class extends zt{constructor(t,e,n){super(t,e,n)}};Ee.prototype.ValueTypeName="bool";Ee.prototype.ValueBufferType=Array;Ee.prototype.DefaultInterpolation=bn;Ee.prototype.InterpolantFactoryMethodLinear=void 0;Ee.prototype.InterpolantFactoryMethodSmooth=void 0;var hi=class extends zt{constructor(t,e,n,i){super(t,e,n,i)}};hi.prototype.ValueTypeName="color";var ui=class extends zt{constructor(t,e,n,i){super(t,e,n,i)}};ui.prototype.ValueTypeName="number";var fi=class extends Ge{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e),l=t*a;for(let h=l+a;l!==h;l+=4)Gt.slerpFlat(s,0,r,l-a,r,l,c);return s}},Cn=class extends zt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new fi(this.times,this.values,this.getValueSize(),t)}};Cn.prototype.ValueTypeName="quaternion";Cn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ae=class extends zt{constructor(t,e,n){super(t,e,n)}};Ae.prototype.ValueTypeName="string";Ae.prototype.ValueBufferType=Array;Ae.prototype.DefaultInterpolation=bn;Ae.prototype.InterpolantFactoryMethodLinear=void 0;Ae.prototype.InterpolantFactoryMethodSmooth=void 0;var di=class extends zt{constructor(t,e,n,i){super(t,e,n,i)}};di.prototype.ValueTypeName="vector";var pi=class{constructor(t,e,n){let i=this,s=!1,r=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,a),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,a),r===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let p=l[u],d=l[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return d}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},xr=new pi,mi=class{constructor(t){this.manager=t!==void 0?t:xr,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};mi.DEFAULT_MATERIAL_NAME="__DEFAULT";var As="\\[\\]\\.:\\/",Ma=new RegExp("["+As+"]","g"),Cs="[^"+As+"]",Sa="[^"+As.replace("\\.","")+"]",ba=/((?:WC+[\/:])*)/.source.replace("WC",Cs),Ta=/(WCOD+)?/.source.replace("WCOD",Sa),wa=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Cs),Ea=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Cs),Aa=new RegExp("^"+ba+Ta+wa+Ea+"$"),Ca=["material","materials","bones","map"],ms=class{constructor(t,e,n){let i=n||ut.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ut=class o{constructor(t,e,n){this.path=e,this.parsedPath=n||o.parseTrackName(e),this.node=o.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new o.Composite(t,e,n):new o(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ma,"")}static parseTrackName(t){let e=Aa.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);Ca.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let a=s[r];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,s=e.propertyIndex;if(t||(t=o.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[i];if(r===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ut.Composite=ms;ut.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ut.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ut.prototype.GetterByBindingType=[ut.prototype._getValue_direct,ut.prototype._getValue_array,ut.prototype._getValue_arrayElement,ut.prototype._getValue_toArray];ut.prototype.SetterByBindingTypeAndVersioning=[[ut.prototype._setValue_direct,ut.prototype._setValue_direct_setNeedsUpdate,ut.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ut.prototype._setValue_array,ut.prototype._setValue_array_setNeedsUpdate,ut.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ut.prototype._setValue_arrayElement,ut.prototype._setValue_arrayElement_setNeedsUpdate,ut.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ut.prototype._setValue_fromArray,ut.prototype._setValue_fromArray_setNeedsUpdate,ut.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ul=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Ra=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ia=`#ifdef USE_ALPHAHASH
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
#endif`,Pa=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,La=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Da=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ua=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Na=`#ifdef USE_AOMAP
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
#endif`,Fa=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Oa=`#ifdef USE_BATCHING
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
#endif`,Ba=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,za=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ka=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Va=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ha=`#ifdef USE_IRIDESCENCE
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
#endif`,Ga=`#ifdef USE_BUMPMAP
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
#endif`,Wa=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Xa=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,qa=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ya=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Za=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ja=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$a=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ka=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Qa=`#define PI 3.141592653589793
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
} // validated`,ja=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,to=`vec3 transformedNormal = objectNormal;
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
#endif`,eo=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,no=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,io=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,so=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ro="gl_FragColor = linearToOutputTexel( gl_FragColor );",ao=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,oo=`#ifdef USE_ENVMAP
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
#endif`,co=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,lo=`#ifdef USE_ENVMAP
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
#endif`,ho=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,uo=`#ifdef USE_ENVMAP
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
#endif`,fo=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,po=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,mo=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,go=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_o=`#ifdef USE_GRADIENTMAP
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
}`,xo=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,vo=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,yo=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mo=`uniform bool receiveShadow;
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
#endif`,So=`#ifdef USE_ENVMAP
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
#endif`,bo=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,To=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wo=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Eo=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ao=`PhysicalMaterial material;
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
#endif`,Co=`struct PhysicalMaterial {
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
}`,Ro=`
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
#endif`,Io=`#if defined( RE_IndirectDiffuse )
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
#endif`,Po=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Lo=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Do=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Uo=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,No=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Fo=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Oo=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bo=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,zo=`#if defined( USE_POINTS_UV )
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
#endif`,ko=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Vo=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ho=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Go=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Wo=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xo=`#ifdef USE_MORPHTARGETS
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
#endif`,qo=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yo=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Zo=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Jo=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$o=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ko=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Qo=`#ifdef USE_NORMALMAP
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
#endif`,jo=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,tc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ec=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ic=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sc=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,rc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ac=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,oc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,lc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,uc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,fc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,pc=`float getShadowMask() {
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
}`,mc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gc=`#ifdef USE_SKINNING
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
#endif`,_c=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xc=`#ifdef USE_SKINNING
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
#endif`,vc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,yc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Mc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bc=`#ifdef USE_TRANSMISSION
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
#endif`,Tc=`#ifdef USE_TRANSMISSION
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
#endif`,wc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ec=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ac=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Cc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Rc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ic=`uniform sampler2D t2D;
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
}`,Pc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lc=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Dc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Uc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nc=`#include <common>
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
}`,Fc=`#if DEPTH_PACKING == 3200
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
}`,Oc=`#define DISTANCE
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
}`,Bc=`#define DISTANCE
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
}`,zc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,kc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vc=`uniform float scale;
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
}`,Hc=`uniform vec3 diffuse;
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
}`,Gc=`#include <common>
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
}`,Wc=`uniform vec3 diffuse;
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
}`,Xc=`#define LAMBERT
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
}`,qc=`#define LAMBERT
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
}`,Yc=`#define MATCAP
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
}`,Zc=`#define MATCAP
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
}`,Jc=`#define NORMAL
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
}`,$c=`#define NORMAL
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
}`,Kc=`#define PHONG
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
}`,Qc=`#define PHONG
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
}`,jc=`#define STANDARD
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
}`,tl=`#define STANDARD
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
}`,el=`#define TOON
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
}`,nl=`#define TOON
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
}`,il=`uniform float size;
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
}`,sl=`uniform vec3 diffuse;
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
}`,rl=`#include <common>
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
}`,al=`uniform vec3 color;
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
}`,ol=`uniform float rotation;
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
}`,cl=`uniform vec3 diffuse;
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
}`,et={alphahash_fragment:Ra,alphahash_pars_fragment:Ia,alphamap_fragment:Pa,alphamap_pars_fragment:La,alphatest_fragment:Da,alphatest_pars_fragment:Ua,aomap_fragment:Na,aomap_pars_fragment:Fa,batching_pars_vertex:Oa,batching_vertex:Ba,begin_vertex:za,beginnormal_vertex:ka,bsdfs:Va,iridescence_fragment:Ha,bumpmap_pars_fragment:Ga,clipping_planes_fragment:Wa,clipping_planes_pars_fragment:Xa,clipping_planes_pars_vertex:qa,clipping_planes_vertex:Ya,color_fragment:Za,color_pars_fragment:Ja,color_pars_vertex:$a,color_vertex:Ka,common:Qa,cube_uv_reflection_fragment:ja,defaultnormal_vertex:to,displacementmap_pars_vertex:eo,displacementmap_vertex:no,emissivemap_fragment:io,emissivemap_pars_fragment:so,colorspace_fragment:ro,colorspace_pars_fragment:ao,envmap_fragment:oo,envmap_common_pars_fragment:co,envmap_pars_fragment:lo,envmap_pars_vertex:ho,envmap_physical_pars_fragment:So,envmap_vertex:uo,fog_vertex:fo,fog_pars_vertex:po,fog_fragment:mo,fog_pars_fragment:go,gradientmap_pars_fragment:_o,lightmap_pars_fragment:xo,lights_lambert_fragment:vo,lights_lambert_pars_fragment:yo,lights_pars_begin:Mo,lights_toon_fragment:bo,lights_toon_pars_fragment:To,lights_phong_fragment:wo,lights_phong_pars_fragment:Eo,lights_physical_fragment:Ao,lights_physical_pars_fragment:Co,lights_fragment_begin:Ro,lights_fragment_maps:Io,lights_fragment_end:Po,logdepthbuf_fragment:Lo,logdepthbuf_pars_fragment:Do,logdepthbuf_pars_vertex:Uo,logdepthbuf_vertex:No,map_fragment:Fo,map_pars_fragment:Oo,map_particle_fragment:Bo,map_particle_pars_fragment:zo,metalnessmap_fragment:ko,metalnessmap_pars_fragment:Vo,morphinstance_vertex:Ho,morphcolor_vertex:Go,morphnormal_vertex:Wo,morphtarget_pars_vertex:Xo,morphtarget_vertex:qo,normal_fragment_begin:Yo,normal_fragment_maps:Zo,normal_pars_fragment:Jo,normal_pars_vertex:$o,normal_vertex:Ko,normalmap_pars_fragment:Qo,clearcoat_normal_fragment_begin:jo,clearcoat_normal_fragment_maps:tc,clearcoat_pars_fragment:ec,iridescence_pars_fragment:nc,opaque_fragment:ic,packing:sc,premultiplied_alpha_fragment:rc,project_vertex:ac,dithering_fragment:oc,dithering_pars_fragment:cc,roughnessmap_fragment:lc,roughnessmap_pars_fragment:hc,shadowmap_pars_fragment:uc,shadowmap_pars_vertex:fc,shadowmap_vertex:dc,shadowmask_pars_fragment:pc,skinbase_vertex:mc,skinning_pars_vertex:gc,skinning_vertex:_c,skinnormal_vertex:xc,specularmap_fragment:vc,specularmap_pars_fragment:yc,tonemapping_fragment:Mc,tonemapping_pars_fragment:Sc,transmission_fragment:bc,transmission_pars_fragment:Tc,uv_pars_fragment:wc,uv_pars_vertex:Ec,uv_vertex:Ac,worldpos_vertex:Cc,background_vert:Rc,background_frag:Ic,backgroundCube_vert:Pc,backgroundCube_frag:Lc,cube_vert:Dc,cube_frag:Uc,depth_vert:Nc,depth_frag:Fc,distanceRGBA_vert:Oc,distanceRGBA_frag:Bc,equirect_vert:zc,equirect_frag:kc,linedashed_vert:Vc,linedashed_frag:Hc,meshbasic_vert:Gc,meshbasic_frag:Wc,meshlambert_vert:Xc,meshlambert_frag:qc,meshmatcap_vert:Yc,meshmatcap_frag:Zc,meshnormal_vert:Jc,meshnormal_frag:$c,meshphong_vert:Kc,meshphong_frag:Qc,meshphysical_vert:jc,meshphysical_frag:tl,meshtoon_vert:el,meshtoon_frag:nl,points_vert:il,points_frag:sl,shadow_vert:rl,shadow_frag:al,sprite_vert:ol,sprite_frag:cl},H={common:{diffuse:{value:new rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Q}},envmap:{envMap:{value:null},envMapRotation:{value:new Q},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Q},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0},uvTransform:{value:new Q}},sprite:{diffuse:{value:new rt(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}}},vr={basic:{uniforms:At([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:At([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new rt(0)}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:At([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new rt(0)},specular:{value:new rt(1118481)},shininess:{value:30}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:At([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:At([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new rt(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:At([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:At([H.points,H.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:At([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:At([H.common,H.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:At([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:At([H.sprite,H.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new Q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Q}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distanceRGBA:{uniforms:At([H.common,H.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distanceRGBA_vert,fragmentShader:et.distanceRGBA_frag},shadow:{uniforms:At([H.lights,H.fog,{color:{value:new rt(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};vr.physical={uniforms:At([vr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Q},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Q},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Q},sheen:{value:0},sheenColor:{value:new rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Q},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Q},attenuationDistance:{value:0},attenuationColor:{value:new rt(0)},specularColor:{value:new rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Q},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Q}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};var We=(1+Math.sqrt(5))/2,ln=1/We,Bm=[new R(-We,ln,0),new R(We,ln,0),new R(-ln,0,We),new R(ln,0,We),new R(0,We,-ln),new R(0,We,ln),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)];var zm=new Float32Array(16),km=new Float32Array(9),Vm=new Float32Array(4);var Hm={[gs]:_s,[xs]:Ms,[vs]:Ss,[Sn]:ys,[_s]:gs,[Ms]:xs,[Ss]:vs,[ys]:Sn};var yr=["原生","潮鳍","枝角"],Mr=["山居","河港","商埠"],Sr=["巡路","驿使","仓守"],gi=o=>1+(o.stature-50)*.002,_i=o=>1+(o.breadth-50)*.002;function br(o,t){if(!t)return o;let{lineage:e,culture:n,vocation:i}=t,s=[["#496d60","#aad8bd"],["#118e90","#afefff"],["#7551a0","#ffcd78"]][n],[r,a,c]=[[5,4,76],[4,6,92],[1,3,36]][i];return{...o,form:t.form??o.form,lineage:e,culture:n,vocation:i,accent:s[0],trim:s[1],style:r,jewel:a,stride:c,irisGem:[0,1,1][e],tilt:[50,64,43][e],crest:e===1?72:57}}var un=Math.PI,Is=2*un,Jt=Math.sin,hn=Math.cos,Tr=[{id:"idle",name:"呼吸",duration:4},{id:"walk",name:"行走",duration:1.2},{id:"run",name:"奔跑",duration:.8},{id:"bow",name:"低首",duration:2},{id:"pose",name:"警觉",duration:3},{id:"dance",name:"摆尾",duration:4}];function wr(o,t){let e=o.form+1,n=e===2?.39:.55,i=.61*gi(o),s=.208*_i(o),r=i*.568,a=.063,c=new we,l=[],h=[],u=[],f=[],p=[],d=[],_=[],m=[],T=[],P=[24,13,7][t];function v(C,U,k,z,Y){let X=new on,$=new R(k,z,Y);return X.name=U,X.slot=l.length,X.position.copy($),C&&(X.position.sub(u[C.slot]),h.push([C,X])),(C||c).add(X),l.push(X),u.push($),X}function I(C,U,k,z){let Y=p.length/3;for(let X=0;X<=k;X++)for(let $=0;$<U;$++){let[Z,j,st,pt,Qt=C,Ct=0]=z(Is*$/U,X/k,X);p.push(Z,j,st);let Wt=new rt(pt);if(d.push(Wt.r,Wt.g,Wt.b),_.push(C.slot,Qt.slot,0,0),m.push(1-Ct,Ct,0,0),X){let jt=Y+(X-1)*U+$,Et=Y+(X-1)*U+($+1)%U;T.push(jt,Et,jt+U,jt+U,Et,Et+U)}}}function y(C,U,k,z,Y,X,$,Z,j=P){I(C,j,Math.max(4,j>>1),(st,pt)=>[U+Y*Jt(un*pt)*Jt(st),k-X*hn(un*pt),z+$*Jt(un*pt)*hn(st),Z])}function w(C,U,k=P){I(C,k,U.length-1,(z,Y,X)=>{let[$,Z,j,st,pt,Qt,Ct,Wt]=U[X];return[$+st*Jt(z),Z,j+pt*hn(z),Qt,Ct,Wt]})}let g="#fff0d5",x="#182841",S=o.trim,M=o.accent,b=new rt(o.hair).lerp(new rt(M),.42),A=v(null,"Thorax",0,i,0),L=v(A,"Neck",0,i+.06,n),F=v(L,"Head",0,i+.36,n+.18),E=i+.36,D=n+.18;y(A,0,i,0,s+.014,.205,n+.225,b),y(A,0,i-.09,0,s*.87,.137,n+.12,g),y(L,0,i+.177,n+.078,.174,.255,.18,b),y(L,0,i+.1,n+.192,.139,.192,.096,g);for(let C=0;C<3;C++)y(L,0,i+.165+C*.024,n+.11,.187,.033,.177,C===1?M:S);y(L,0,i+.115,n+.31,.044,.063,.024,S),y(L,0,i+.116,n+.33,.026,.04,.012,o.iris);for(let C=0;C<e;C++){let U=n-2*n*C/(e-1);y(A,0,i+.135,U,s*1.04,.115,.196,M),y(A,0,i+.165,U,s*.98,.09,.178,S),y(A,0,i+.188,U,s*.91,.076,.157,b);for(let k of[-1,1]){let z=s*k,Y=(k<0?"R":"L")+C,X=v(A,"Hip_"+Y,z,i,U),$=v(X,"Knee_"+Y,z,i-r,U),Z=v($,"Paw_"+Y,z,i-r*2,U),j=i-r*2;if(f.push({hip:X,knee:$,foot:Z,s:k,z:U,i:C,phase:(C+(k<0?1:0))%2*.5}),y(X,z,i-.066,U,.099,.15,.126,b),w(X,[[z,i-r,U,.052,.057,x,$,.5],[z,i-.19,U,.071,.074,b],[z,i-.056,U,.09,.095,M]]),y($,z,i-r,U,.061,.061,.061,x),y($,z+k*.053,i-r,U,.014,.044,.044,S,Math.max(6,P>>1)),w($,[[z,j,U,.043,.047,x,Z,.3],[z,j+.085,U,.047,.05,M],[z,j+.105,U,.049,.053,S],[z,j+.129,U,.048,.051,x],[z,i-r,U,.053,.057,x,X,.5]]),y(Z,z,j,U+.027,.072,a,.115,x),t!==2)for(let st of[-1,0,1])y(Z,z+st*.035,j-.016,U+.104,.02,.028,.038,g,9)}}y(F,0,E,D,.202,.18,.193,b),y(F,0,E-.06,D+.095,.177,.104,.135,g),y(F,0,E-.046,D+.187,.095,.061,.096,g),y(F,0,E-.018,D+.275,.045,.026,.023,x);for(let C of[-1,1]){let U=C*.119,k=v(F,C<0?"Ear_R":"Ear_L",U,E+.087,D),z=.23+.001*o.crest;w(k,[[U,E+.078,D,.091,.075,b],[C*.148,E+.185,D-.026,.068,.049,M],[C*.188,E+z,D-.045,.005,.005,S]]),w(k,[[U,E+.117,D+.059,.053,.018,g],[C*.15,E+.18,D+.023,.033,.014,o.streak],[C*.177,E+z-.039,D-.022,.002,.004,S]]);let Y=.039+o.eyes*19e-5;if(y(F,C*.096,E+.006,D+.165,Y,.054,.023,x),y(F,C*.096,E+.002,D+.181,Y*.75,.042,.014,C<0?o.iris:o.iris2),y(F,C*.096,E+.007,D+.194,.014,.031,.006,x,12),y(F,C*.089,E+.026,D+.2,.01,.01,.005,"#ffffff",9),y(F,C*.116,E+.073,D+.139,.039,.011,.011,S,10),o.lineage===2&&w(k,[[U,E+.108,D-.048,.029,.031,S],[C*.218,E+.189,D-.12,.024,.023,S],[C*.24,E+.31,D-.19,.003,.003,g]]),o.lineage===1)for(let X=0;X<3;X++)y(F,C*(.183+.018*X),E-.07+X*.042,D-.03,.079,.019,.107,X===1?S:M,12)}y(F,0,E+.104,D+.154,.021,.044,.015,S);let q=A;for(let C=0;C<5;C++){let U=-n-.06-C*.135,k=i+C*.063,z=v(q,"Tail_"+C,0,k,U),Y=[.078,.112,.125,.095,.057][C];y(z,0,k+.031,U-.07,Y,Y,.139,C>2?g:C===2?S:b),q=z}let O=new Te;O.setAttribute("position",new Bt(p,3)),O.setIndex(T),O.setAttribute("color",new Bt(d,3)),O.setAttribute("skinIndex",new be(_,4)),O.setAttribute("skinWeight",new Bt(m,4)),O.computeVertexNormals();let W=new An({vertexColors:!0,roughness:.68,side:Rn}),V=new Ve(O,W);V.name="Guardian",c.add(V),c.updateMatrixWorld(!0),V.bind(new He(l)),V.frustumCulled=!1;function N(C,U){let k=Tr.find(j=>j.id===U)||Tr[0],z=(C/k.duration%1+1)%1,Y=Is*z,X=U==="walk"||U==="run",$=X?(U==="run"?.166:.116)*(.8+.004*o.stride):0,Z=U==="bow"?.5-.5*hn(Y):0;A.position.y=i+.013*Jt(Y*(X?2:1))-.045*Z,L.rotation.x=.038*Jt(Y)+.52*Z,F.rotation.set(.03*Jt(2*Y)+.24*Z,(U==="pose"?.62:.115)*Jt(Y),.055*hn(Y));for(let j of l)j.name.startsWith("Tail_")&&(j.rotation.y=(U==="dance"?.29:.095)*Jt(Y-Number(j.name.at(-1))*.43)),j.name.startsWith("Ear_")&&(j.rotation.z=(j.name==="Ear_R"?1:-1)*(.1+.085*hn(2*Y)));for(let j of f){let st=(z+j.phase)%1,pt=2*st-1,Qt=st<.5?$*(1-4*st):$*(2*pt-1-2*Jt(Is*pt)/un),Ct=X&&st>=.5?(U==="run"?.142:.091)*Jt(un*pt)**2:0,Wt=A.position.y-a-Ct,jt=(j.i===0?-1:1)*Math.acos(Math.min(1,Math.hypot(Wt,Qt)/(2*r)));j.hip.rotation.x=-Math.atan2(Qt,Wt)-jt,j.knee.rotation.x=2*jt,j.foot.rotation.x=-j.hip.rotation.x-j.knee.rotation.x}c.updateMatrixWorld(!0)}return N(0,"idle"),{root:c,sample:N,rig:{axis:A,head:F,edges:h,nodes:l,legs:f,sole:a,half:n},dispose(){V.skeleton.dispose(),O.dispose(),W.dispose(),c.removeFromParent()}}}var it=Math.PI*2,{sin:B,cos:G,exp:yi,sqrt:Dr,pow:Pe,abs:wt}=Math,Nt=(o,t=0,e=1)=>Math.min(e,Math.max(t,o)),Ut=(o,t,e)=>o+(t-o)*e;function at(o,t,e){let n=Nt((e-o)/(t-o));return n*n*(3-2*n)}var K="#152340",ct="#ecf7ff",ot="#f4c784",kt="#95f6ff",Er="#c99165",Xe={form:0,lineage:0,culture:0,vocation:0,stature:50,breadth:50,crest:50,stride:50,body:0,face:45,chin:49,jaw:46,cheek:46,skin:"#ffdec9",eyes:55,tilt:53,gap:51,brow:49,nose:48,smile:62,lips:58,iris:"#157fba",iris2:"#157fba",mark:1,eyeLevel:50,eyeOpen:43,irisSize:50,browShape:0,noseWidth:50,lipTint:"#c84758",cut:0,hair:"#c3dbee",fringe:48,accent:"#2978b4",style:0,jewel:6,point:52,chinZ:51,cheekbone:50,temple:50,bridge:49,noseY:49,lipY:46,lipHeight:46,irisGem:1,pupil:49,browWeight:48,lash:68,canthus:44,socket:52,shadow:"#bd6569",shadowAmt:51,blush:"#e96669",blushAmt:42,streak:"#87b6bf",ombre:42,curl:47,trim:"#ffcd78"},ft=["#172943","#393654","#70494c","#a36755","#f4cf93","#c3dbee","#f7f5fc","#8a78b3","#87b6bf","#eaafbc","#466196","#b04d62","#171424","#393137","#726579","#ed8d6f","#9054a7","#47616b"],dt=["#157fba","#4488c2","#39baa4","#607947","#a471ce","#523555","#da8d34","#7d4733","#af4166","#7798ae","#5d51bd","#29667c"],$t=["#2978b4","#1d385e","#118e90","#7551a0","#dd7781","#a64654","#d9893a","#496d60","#374764","#83bfdb","#3b2843","#595262"],In=["#ffcd78","#ffefcd","#99eee6","#86bcf7","#f9aaca","#afefff","#e2d5fb","#fff5ef","#c3966c","#ef8b8e","#aad8bd","#de9c64"],ie=["#ffeadc","#ffdec9","#f5c9af","#eaae87","#d58f69","#b97555","#945639","#673e32"],Lt=["#c84758","#ed766f","#c27259","#d15379","#962854","#a83035","#a75341","#804468","#62384d","#ee9c84"],Pn=["#e96669","#bd6569","#c84f6b","#b8808b","#cd563e","#b84b5e","#92547e","#743f50","#955764","#b47e57","#6e688e","#7d4a3b"],_t=(o,t,e,n)=>({group:o,key:t,label:e,options:n,type:n[0].startsWith("#")?"color":"choice"}),tt=(o,t,e)=>({group:o,key:t,label:e,type:"range",min:0,max:100,step:1}),ne="脸型",Ce="五官",fn="发型",xi="服饰",Re="唇鼻",dn="妆容",Ie="眼妆",Mi=[_t("根系","lineage","族群",yr),_t("根系","culture","地域风格",Mr),_t("根系","vocation","职业",Sr),tt("根系","stature","纵向比例"),tt("根系","breadth","横向比例"),tt("根系","crest","附肢伸展"),tt("根系","stride","步幅"),_t("形态","form","身体结构",["人形","四足灵兽","六足灵兽"]),_t(ne,"body","体型",["纤秀","挺拔"]),_t(ne,"skin","肤色",ie),tt(ne,"face","脸部宽度"),tt(ne,"jaw","下颌宽度"),tt(ne,"chin","下巴长度"),tt(ne,"cheek","面颊饱满度"),tt(ne,"cheekbone","颧骨高度"),tt(ne,"temple","太阳穴宽度"),tt(ne,"point","下巴圆润度"),tt(ne,"chinZ","下巴前后"),tt(Ce,"eyes","眼睛大小"),tt(Ce,"gap","双眼间距"),tt(Ce,"tilt","眼尾倾角"),tt(Ce,"brow","眉峰高度"),tt(Ce,"eyeLevel","双眼高度"),tt(Ce,"eyeOpen","眼型圆润度"),tt(Ce,"canthus","眼型修长感"),tt(Ce,"socket","眼窝深度"),_t(Ie,"iris","右眼",dt),_t(Ie,"iris2","左眼",dt),_t(Ie,"irisGem","虹膜纹样",["澄光","四芒","星环","花瓣","竖瞳"]),tt(Ie,"irisSize","虹膜大小"),tt(Ie,"pupil","瞳孔大小"),_t(Ie,"browShape","眉形",["自然","平眉","上扬","弯月","剑眉"]),tt(Ie,"browWeight","眉毛粗细"),tt(Ie,"lash","睫毛浓度"),tt(Re,"nose","鼻尖高度"),tt(Re,"noseWidth","鼻翼宽度"),tt(Re,"noseY","鼻尖位置"),tt(Re,"bridge","鼻梁高度"),tt(Re,"lips","唇部宽度"),tt(Re,"lipY","双唇位置"),tt(Re,"lipHeight","丰唇程度"),tt(Re,"smile","嘴角弧度"),_t(dn,"lipTint","唇色",Lt),_t(dn,"blush","腮红",Pn),tt(dn,"blushAmt","腮红浓度"),_t(dn,"shadow","眼影",Pn),tt(dn,"shadowAmt","眼影浓度"),_t(dn,"mark","妆饰",["素颜","泪痣","雀斑","星砂","月牙","露珠","花钿"]),_t(fn,"cut","发型",["海月长发","潮汐短发","星瀑高马尾","银杏短发","双星束发","海风碎发","珊瑚卷发","双月盘髻","逆风背梳","夜樱姬切"]),_t(fn,"hair","发色",ft),tt(fn,"fringe","刘海长度"),tt(fn,"curl","发丝弯度"),_t(fn,"streak","发梢颜色",ft),tt(fn,"ombre","渐染浓度"),_t(xi,"style","套装",["白昼领航","午夜航线","海岸便装","潮汐礼裙","星弧风衣","逐浪运动"]),_t(xi,"accent","配色",$t),_t(xi,"trim","镶边",In),_t(xi,"jewel","配饰",["无","星坠耳饰","星轨发夹","圆框眼镜","光翼耳机","樱花簪","银羽星冠","日落镜框"])],Jm=[["澄澜",{}],["星遥",{body:1,cut:5,hair:ft[0],iris:dt[6],iris2:dt[1],skin:ie[2],style:1,jewel:1,face:61,eyes:41,tilt:65,brow:42,mark:0,browShape:4,irisSize:43,lipTint:Lt[2],streak:ft[10],irisGem:2,lash:23,blushAmt:19}],["藤音",{cut:2,hair:ft[2],iris:dt[2],iris2:dt[2],skin:ie[3],style:2,jewel:2,accent:$t[2],mark:2,gap:58,cheek:71,chin:39,smile:78,browShape:1,eyeOpen:63,lipTint:Lt[1],streak:ft[15],irisGem:3}],["临深",{body:1,cut:1,hair:ft[5],iris:dt[4],iris2:dt[4],style:0,jewel:4,accent:$t[3],mark:0,jaw:64,eyes:34,gap:45,brow:65,eyeLevel:44,noseWidth:61,lipTint:Lt[6],lash:27,point:75,blushAmt:12,streak:ft[7]}],["微曦",{cut:3,hair:ft[9],iris:dt[4],iris2:dt[4],skin:ie[0],style:1,jewel:3,accent:$t[4],mark:4,face:41,cheek:56,chin:65,tilt:41,irisSize:62,browShape:3,lipTint:Lt[3],streak:ft[16],blushAmt:33}],["星葵",{cut:4,hair:ft[7],iris:dt[6],iris2:dt[6],style:2,jewel:2,accent:$t[3],mark:3,eyes:65,tilt:64,brow:38,smile:80,browShape:2,eyeLevel:58,streak:ft[9],irisGem:2}],["珑月",{cut:6,hair:ft[12],iris:dt[8],iris2:dt[8],style:3,accent:$t[5],skin:ie[1],jewel:5,mark:6,chin:62,jaw:44,eyes:56,eyeOpen:35,canthus:72,tilt:68,lipTint:Lt[4],irisGem:3,streak:ft[11],ombre:76,curl:73,shadow:Pn[2],shadowAmt:84}],["沧阳",{body:1,cut:8,hair:ft[4],iris:dt[11],iris2:dt[11],style:4,jewel:7,accent:$t[10],skin:ie[4],jaw:69,chin:63,point:74,eyes:49,eyeOpen:35,browWeight:85,canthus:70,irisGem:0,lash:24,streak:ft[3],bridge:70,lipTint:Lt[7],blushAmt:10,shadowAmt:20}],["绫汐",{cut:7,hair:ft[13],streak:ft[9],ombre:68,iris:dt[7],iris2:dt[7],jewel:5,accent:$t[4],style:3,trim:In[1],irisGem:3,mark:2,chin:43,smile:69,eyeOpen:53,browWeight:27,skin:ie[2]}],["逐青",{body:1,cut:5,hair:ft[17],iris:dt[2],iris2:dt[2],style:5,accent:$t[7],trim:In[2],face:66,jewel:0,skin:ie[5],eyes:47,browShape:1,browWeight:73,bridge:57,lash:12,blushAmt:18,streak:ft[8],irisGem:2,lipTint:Lt[7]}],["冬鹭",{cut:9,hair:ft[0],iris:dt[9],iris2:dt[9],style:4,accent:$t[1],trim:In[2],jewel:6,streak:ft[5],ombre:74,tilt:62,eyeOpen:32,mark:5,chin:53,canthus:75,shadow:Pn[10],irisGem:4,lipTint:Lt[5]}],["绯晖",{body:1,cut:2,hair:ft[11],iris:dt[6],iris2:dt[8],style:4,accent:$t[5],trim:In[3],skin:ie[3],jewel:1,face:56,jaw:53,eyes:49,chin:61,lipTint:Lt[7],irisGem:4,streak:ft[0],blushAmt:14,lash:26,browShape:4}]].map(([o,t])=>({name:o,look:{...Xe,...t}})),Ar="body skin face jaw chin cheek eyes gap tilt brow nose lips smile iris iris2 mark cut hair fringe style accent jewel".split(" ").map(o=>Mi.find(t=>t.key===o));function Ur(o=Math.random){let t=r=>r[Math.floor(o()*r.length)],e={...Xe};for(let r of Ar)e[r.key]=r.type==="range"?Math.round(13+74*o()):r.type==="color"?t(r.options):Math.floor(o()*r.options.length);o()<.8&&(e.iris2=e.iris),e.cut=t(e.body?[1,5,8,5,1,2,8,1]:[0,1,2,3,4,0,2,6,6,7,9]),o()<.6&&(e.skin=t(ie.slice(0,5))),o()<.4&&(e.mark=0),e.smile=Math.round(40+46*o());let n=(e.face<<24)+(e.eyes<<16)+(e.chin<<8)+e.jaw,i=()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296,s=r=>r[Math.floor(i()*r.length)];for(let r of Mi)!Ar.includes(r)&&r.key!=="form"&&(e[r.key]=r.type==="range"?Math.round(19+62*i()):r.type==="color"?s(r.options):Math.floor(i()*r.options.length));return e.body&&(e.eyes=32+Math.floor(i()*27),e.blushAmt=Math.floor(31*i()),e.lash=Math.floor(43*i()),e.style=s([0,1,2,4,5,5,4]),e.browWeight=46+Math.floor(46*i())),e.lipTint=s(e.body?[Lt[2],Lt[6],Lt[7]]:Lt),i()<.4&&(e.ombre=0),i()<.66&&(e.blush=s(Pn.slice(0,5))),e}var ll={value:0};var Le=o=>typeof o=="string"?new rt(o):o,lt=(o,t,e)=>Le(o).clone().lerp(Le(t),e),St=(o,t)=>Le(o).clone().multiplyScalar(t),hl=o=>typeof o=="string"?o:"#"+o.getHexString(),J=o=>(o-50)/50,yt=(o,t,e)=>new R(o,t,e);function Kt(o,t=0,e=0,n=0){let i=new we;return o.add(i),i.position.set(t,e,n),i}var Dt=class{constructor(t){this.n=t,this.p=[],this.c=[],this.f=[]}grid(t,e,n,i=!1){let s=i?t:t+1,r=this.p.length/3;for(let a=0;a<=e;a++)for(let c=0;c<s;c++){let[l,h,u,f]=n(c/t,a/e,c,a),p=Le(f);if(this.p.push(l,h,u),this.c.push(p.r,p.g,p.b),a&&c<t){let d=r+(a-1)*s+c,_=r+(a-1)*s+(c+1)%s;this.f.push(d,_,d+s,d+s,_,_+s)}}}rings(t,e,n=this.n,i){this.grid(n,t.length-1,(s,r,a,c)=>{let[l,h,u,f=0,p=0,d]=t[c],_=it*s,m=[f+h*B(_),l,p+u*G(_),d||e];return i?i(m,_,r,a,c):m},!0)}ball(t,e,n,i,s,r,a,c=this.n,l=Math.max(4,c>>1)){this.grid(c,l,(h,u)=>[t+i*B(u*Math.PI)*B(h*it),e-s*G(u*Math.PI),n+r*B(u*Math.PI)*G(h*it),a],!0)}cable(t,e,n,i=6){let s=yt(1,0,0),r=t.map((a,c)=>{let l=t[Math.max(0,c-1)],h=t[Math.min(t.length-1,c+1)],u=yt(h[0]-l[0],h[1]-l[1],h[2]-l[2]).normalize();wt(u.dot(s))>.999&&(s=yt(0,0,1));let f=new R().crossVectors(u,s).normalize();return s=new R().crossVectors(f,u).normalize(),[s,f]});this.grid(i,t.length-1,(a,c,l,h)=>{let[u,f,p,d=e,_=n]=t[h],[m,T]=r[h],P=d*G(a*it),v=d*B(a*it);return[u+m.x*P+T.x*v,f+m.y*P+T.y*v,p+m.z*P+T.z*v,_]},!0)}patch(t,e){let n=this.p.length/3;t.forEach(([i,s,r,a=e],c)=>{this.p.push(i,s,r);let l=Le(a);this.c.push(l.r,l.g,l.b),c>=2&&this.f.push(n,n+c-1,n+c)})}toGeometry(){let t=new Te;return t.setAttribute("position",new Bt(this.p,3)),t.setAttribute("color",new Bt(this.c,3)),this.uv&&t.setAttribute("uv",new Bt(this.uv,2)),t.setIndex(this.f),t.computeVertexNormals(),t}install(t,e){if(!this.f.length)return;let n=new an(this.toGeometry(),e);return t.add(n),n}};function Ps(o,t,e=!1,n=null){let i=new rn({vertexColors:!0,side:Rn,toneMapped:!1,...o?{map:o}:{}});i.customProgramCacheKey=()=>o?"ds_porcelain_2":e?"ds_silk_2":"ds_enamel_2";let s={value:0};return o&&(i.userData.expression=s),i.onBeforeCompile=r=>{r.uniforms.lightRig=ll,r.uniforms.expression=s,r.uniforms.mouthBase={value:o?.userData.mouthBase??.5},r.vertexShader=`varying vec3 viewN;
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
    float soft=.59*smoothstep(-.4,.65,key)+.41*smoothstep(-.12,.07,key);
    float fres=pow(1.-abs(n.z),3.);
    vec3 sunCol=moon?vec3(.73,.86,1.18):sunset?vec3(1.28,.89,.64):vec3(1.06,1.04,1.02);
    vec3 shadeCol=moon?vec3(.27,.27,.64):sunset?vec3(.60,.44,.63):vec3(.55,.6,.82);
    vec3 edgeCol=moon?vec3(.49,.83,1.):sunset?vec3(1.,.57,.27):vec3(.68,.78,1.);
    float edge=pow(max(0.,dot(n,normalize(vec3(-sunDir.x,.39,-.2)))),4.);
    #ifdef USE_MAP
    vec3 low=shadeCol*vec3(1.27,.87,.77);
    outgoingLight*=mix(low,sunCol,.59*soft+.41*smoothstep(-.35,.95,n.z));
    outgoingLight+=fres*edgeCol*.067+edge*edgeCol*.10;
    #else
    outgoingLight*=mix(shadeCol*vec3(.65,.64,.62),sunCol,soft);
    outgoingLight+=edgeCol*(.134*fres*(.4+.6*soft)+edge*.15);
    #endif
    #include <opaque_fragment>
   `),n&&(r.uniforms.flare=n,r.vertexShader=`uniform vec2 flare;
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
     `)),e&&(r.uniforms.breeze=t,r.vertexShader=`varying vec2 strand; uniform float breeze;
`+r.vertexShader.replace("#include <uv_vertex>",`#include <uv_vertex>
strand=uv;`).replace("#include <project_vertex>",`
       float sweep=step(.5,uv.x)*smoothstep(67.,407.,-position.y);
       transformed.x+=sweep*breeze;
       transformed.z+=sweep*breeze*.34;
       #include <project_vertex>
     `),r.fragmentShader=`varying vec2 strand;
`+r.fragmentShader.replace("#include <opaque_fragment>",` 
       if(strand.x>.85){
          float u=strand.y,t=strand.x-1.;
          float lightness=clamp(dot(diffuseColor.rgb,vec3(.22,.67,.11)),0.,1.);
          float luster=t+.014*u*u+.008*sin(7.*u)-.006*sin(4.*u)+.045*n.x;
          float tip=smoothstep(.53,.98,t);
          float glint=(1.-smoothstep(.007,.024,abs(luster-.43)))*(.52+.32*sin(4.1*u)+.11*sin(12.*u));
          float secondary=.09*(1.-smoothstep(.001,.006,abs(luster-.462)));
          float streak=pow(max(0.,1.-abs(u+.46)),14.);
          float darkline=.55*smoothstep(.67,.995,abs(u));
          float fibers=.946+.044*sin(17.*u+1.7*t)+.026*sin(33.*u+1.8*t)+.014*sin(50.*u+t*.7);
          outgoingLight*=fibers*(1.-darkline)*(.74+.24*smoothstep(.04,.3,t));
          float silk=pow(max(0.,dot(n,normalize(vec3(-.46,.45,.73)))),10.);
          float thin=pow(.5+.5*sin(58.*u+t*1.3),18.);
          outgoingLight+=edgeCol*(.20+.74*lightness)*(.53*glint+secondary+.18*streak+.17*silk+thin*.073)*(.23+.77*soft);
          outgoingLight+=edgeCol*(.075+.075*tip)*(smoothstep(.46,.99,-n.x)*soft);
       }
       #include <opaque_fragment>
     `)),o&&(r.uniforms.blink=t,r.uniforms.eyeBase={value:2/3+(t.eyeBase-.6)*375/450},r.fragmentShader=`uniform float eyeBase;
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
     `))},i}function ul(o,t){let e=document.createElement("canvas"),n=t===0?1280:t===1?384:128;e.width=n,e.height=n*1.5;let i=e.getContext("2d");i.setTransform(n/300,0,0,n/300,n*.5,n*.5);let s=(M,b,A)=>hl(lt(M,b,A));function r(M,b,A,L,F,E=0){i.beginPath(),i.ellipse(M,b,A,L,E,0,it),i.fillStyle=F,i.fill()}function a(M,b,A=0){let L=typeof M=="string"?new Path2D(M):M;A>0?(i.lineWidth=A,i.strokeStyle=b,i.stroke(L)):(i.fillStyle=b,i.fill(L))}let c=(M,b,A,L,F)=>{i.save(),i.translate(M,b),i.scale(A,L);let E=i.createRadialGradient(0,0,.03,0,0,1);E.addColorStop(0,F),E.addColorStop(1,F.slice(0,7)+"00"),r(0,0,1,1,E),i.restore()},l=(M,b,...A)=>{let L=i.createLinearGradient(0,M,0,b);return A.forEach((F,E)=>L.addColorStop(E/(A.length-1),F)),L};i.lineJoin=i.lineCap="round",i.fillStyle=o.skin,i.fillRect(-150,-150,300,450);let h=o.body?"#201a2b":"#311d32",u="#291a2c",f="#ad4c50",p=s(o.hair,"#382236",.7),d=40.5+J(o.gap)*5+J(o.face)*2.6,_=1+.18*J(o.eyes),m=(o.body?.71:.955)*(1+.22*J(o.eyeOpen)),T=Math.min(1+.11*J(o.canthus),(89+9*J(o.face)-d)/(28*_)),P=49-J(o.noseY)*8,v=77-J(o.lipY)*8,I=(M,b)=>M+Math.round(Nt(b)*255).toString(16).padStart(2,"0"),y=17-6*J(o.eyeLevel),w=J(o.tilt)*.17+(o.body?-.047:0);function g(M){for(let b of[-1,1]){if(i.save(),i.scale(b,1),c(d+12,41,41,25,I(o.blush,o.blushAmt*.0063)),c(d+3,39,30,11,I(o.blush,o.blushAmt*.0028)),c(d+4,y-13,37,20,I(o.shadow,o.shadowAmt*.0058)),c(d+14,y-7,23,12,I(o.shadow,o.shadowAmt*.0052)),!o.body)for(let N=0;N<4;N++)a("M"+(d+3+N*3.55)+" "+(39-N*.7)+" l-2.9 4.6",I(o.blush,o.blushAmt*.009),.57);if(o.mark===5)for(let N=0;N<3;N++){let C=38+1.62*N,U=d+11+N*4;r(U,C,2.04-N*.32,2.21-N*.4,"#69a9d5"),r(U-.44,C-.44,1.3-N*.26,1.23-N*.28,"#e7ffff")}if(o.mark===6&&b===1){i.save(),i.translate(d+12,43);for(let N=0;N<5;N++)i.rotate(it/5),a("M0 0 Q-4 -5 -1 -6 L0 -5 L1 -6 Q4 -5 0 0","#c43562");r(0,0,1.3,1.3,"#ffdfb2"),i.restore()}if(o.mark===2)for(let[N,C]of[[-9,36],[-14,41],[10,36],[15,41],[5,42],[17,35],[11,46],[-22,41],[-25,35]])r(d+N,C,1,.84,"#a34d3a81");o.mark===1&&b>0&&r(d+19,35,1.55,1.43,"#4a2637"),o.mark===3&&b<0&&(i.save(),i.translate(d+12,42),a("M0 -6 Q0 0 5 0 Q0 0 0 6 Q0 0 -5 0 Q0 0 0 -6","#fff6db"),r(7,-3,1.7,1.7,"#e49344"),r(-6,3,1,1,"#fffdf7"),i.restore()),o.mark===4&&b>0&&(i.save(),i.translate(d+13,42),a("M 1 -6 C -9 -6 -7 9 4 5 C -1 5 -5 -2 1 -6","#bf5665"),i.restore()),i.translate(d,y),i.rotate(-w),i.scale(_*.998*T,_*m),i.save(),i.scale(1,1/m),i.translate(0,-27-J(o.brow)*6+(o.body?3:0)-Math.max(0,m-.96)*8),i.scale(.975,1+J(o.browWeight)*.52);let A=o.body?"M-22 4 Q-13 5 8 -3 Q17 -4 25 0 Q17 -1 10 1 Q-22 11 -22 4":"M-19 2 Q6 -8 23 2 Q7 -4 -17 5 Q-20 5 -19 2";if(a([A,"M -19 0 Q -3 -3 17 -1 L 23 2 Q 10 1 -18 4 Q -21 3 -19 0","M -19 5 Q 3 1 10 -5 Q 17 -7 23 -3 Q 13 -6 7 0 Q -9 8 -19 8 Z","M -20 6 Q 4 -12 23 2 Q 5 -7 -18 8 Q -21 9 -20 6","M -20 4 Q -13 6 24 -7 L 13 0 Q -16 10 -20 9 Z"][o.browShape],p),t===0&&o.browShape===0&&!o.body)for(let N=0;N<11;N++){let C=-18+N*3.2;a("M"+C+" "+(1+C*C*.007)+" l3 -2.5","#301c3824",.43)}if(i.restore(),M){a("M-22 0 Q-4 17 27 1 L19 2 Q-5 12 -22 0",u),a("M18 5 Q25 4 29 -1 Q26 6 18 7",u),i.restore();continue}let L=new Path2D("M-23 3 C-18 -15 8 -20 21 -8 Q25 1 17 8 Q-1 21 -20 7 Z");a(L,l(-14,9,"#99849d","#d5ccd8","#fffafa","#fffdf6")),i.save(),i.clip(L);let F=b===1?o.iris2:o.iris,E=s(F,"#d3fdff",.5),D=s(F,"#13102a",.885),q=s(F,"#301d40",.45),O=1+.235*J(o.irisSize);if(i.translate(-1.14,-1.67),i.scale(O,(o.body?1.15:1)*O),r(0,0,13.8,16.1,D),r(0,.35,12.7,14.7,l(-11,15,D,q,F,E)),t<2)for(let N=0;N<26;N++){let C=N*it/26,U=6+N%4*.65,k=G(C),z=B(C);a("M"+U*k+" "+U*z+" L"+11.7*k+" "+13.6*z,N%3===0?"#270d3229":"#dbffff39",N%2?.43:.72)}let W=(1+J(o.pupil)*.38)*(o.irisGem===4?.47:1),V=1+J(o.pupil)*.29;if(o.irisGem===3)for(let N=0;N<8;N++)i.save(),i.rotate(it*N/8),r(0,7.2,2.4,5.8,E+"77"),i.restore();if(r(0,-1,6.9*W,9.4*V,q),r(0,-1.3,5.8*W,8.3*V,D),r(0,-1.82,4.4*W,6.52*V,"#130e24"),o.irisGem===2){i.save(),i.scale(1,1.16),a("M-9 0 a9 9 0 1 1 18 0 a9 9 0 1 1 -18 0",E+"bd",.48);for(let N=0;N<8;N++)i.rotate(it/8),r(0,9,.67,.67,E);i.restore()}if(c(0,12,11,4,E+"9a"),a("M-10 7 C-6 13 4 13 9 8 Q1 15 -10 7",E),a("M-14 0 Q-3 -8 14 -2 L15 -17 L-15 -17 Z","#1c122e55"),i.save(),i.scale(b,1),c(-6,-6,7,7,"#c2ffffad"),r(-6,-6,3.9,3.25,"#fff",-.49),r(5,-9,1.62,1.84,"#e0f9ff"),r(7.1,6.25,2.09,1.46,"#fbfdff",-.8),o.irisGem===1&&a("M-1 6 Q-.5 9 2 9 Q-.5 9 -1 12 Q-1.5 9 -4 9 Q-1.5 9 -1 6","#fffed9"),i.restore(),i.restore(),a("M-18 -9 Q-4 -22 16 -15","#904755a2",.96),a("M-16 -10 Q-5 -18 12 -14","#fff8eb88",.76),o.lash>25&&a("M-22 -1 C-10 -20 6 -16 19 -12 Q26 -11 29 -13 Q22 -7 19 -9 Q4 -16 -22 -1",I(u,o.lash*.011)),a("M-23 3 C-20 -15 5 -21 19 -12 Q23 -9 28 -13 Q26 -9 23 -8 Q26 -6 27 -8 Q26 -4 23 -4 L21 3 C20 -17 -14 -17 -23 3",u),a("M-23 3 C-20 -12 -6 -16 7 -15 Q-15 -13 -23 3",h),o.lash>31&&(i.save(),i.translate(17,-10),i.scale(.8+o.lash*.004,.6+o.lash*.007),i.translate(-17,10),a("M9 -14 Q17 -15 20 -19 Q20 -15 17 -12 M15 -12 Q21 -12 25 -17 Q24 -12 20 -9",u),a("M16 9 Q21 6 24 7 M14 11 Q18 10 20 11",u,.98),i.restore()),t===0&&o.lash>8){let N=.28+o.lash*.011;for(let C=0;C<8;C++){let U=C/7,k=3+19*U,z=-14.6+5.7*U*U;a("M"+k+" "+z+" q"+(2*U+2*N)+" "+-1.45*N+" "+(1+4*U*N)+" "+-N*(3+2*B(C*2)),I(u,.74*N),.29+N*.24)}for(let C=0;C<6;C++){let U=7+C*2.67,k=13.1-(U-7)*(U-7)*.042;a("M"+U+" "+k+" l"+1.4*N+" "+1.9*N,I(u,.57*N),.47)}}a("M-20 7 Q-15 12 -10 12 M11 12 Q19 10 21 4",f,1.04),a("M-13 12 Q-3 17 8 13","#fff9eeaf",.87),i.restore()}}g(!1),i.save(),i.translate(0,P),i.scale(1+J(o.noseWidth)*.28,1),i.globalAlpha=o.body?.61:.89,c(0,0,14,16,"#ec816b54"),c(2,-9,8,18,"#ab61431d"),a("M 0 -2 Q -1 1 2 3","#a4474b4b",.76),r(-.9,-5,1.68,.88,"#fffff3bb"),r(-5,2.3,1.17,.44,"#9c4c4939",.25),r(5,2.3,1.17,.44,"#9c4c4939",-.25),i.restore();function x(M,b,A){i.save(),i.translate(M,b),i.scale(1+.29*J(o.lips)+(o.body?.09:0),1+.34*J(o.lipHeight));let L=o.lipTint,E=[J(o.smile)*5.9,6.8,-1,0,5][A],D=[0,5.2,0,8,1.2][A],q=A===3?.5:A===1?1.21:1;i.scale(q,A===3?1.09:1);let O="M -15 "+-E,W=" Q -7 -1 0 -2 Q7 -1 15 "+-E;c(0,1,21,8,L+(o.body?"40":"68")),a(O+W+" Q0 "+(D*1.7+10+E)+" -15 "+-E,L+(o.body?"45":"6b")),a(O+" Q -7 -4 0 -2.7 Q7 -4 15 "+-E+" Q7 0 0 .3 Q -9 0 -15 "+-E,L+"6f");let V=" Q -9 1 0 -.3 Q 9 1 15 "+-E;D?(a(O+" Q0 "+(E-2-D*.62)+" 15 "+-E+" Q0 "+(D*1.65+E)+" -15 "+-E,s(L,"#3f192c",.63)),A!==3&&a(O+" Q0 "+(E-2-D*.62)+" 15 "+-E+" Q0 "+(E+D*.39)+" -15 "+-E,"#fff5ec")):a(O+V,s(L,"#3f192c",.66),o.body?.95:1.04),c(0,D*.72+4,9,2,"#ffdacda6"),r(-1,D*.72+3.83,3.11,.74,"#ffefe6cf"),i.restore()}x(0,v,0),i.save(),i.translate(0,182),g(!0),i.restore();for(let M=1;M<=4;M++)x((M-2.5)*70,262,M);let S=new En(e);return S.colorSpace=Pt,S.anisotropy=2,S.needsUpdate=!0,S.userData.mouthBase=2/3-v/450,S}function fl(o,t,e,n,i){let s=[132,44,16][e],r=[86,30,11][e],a=new Dt(s),c=J(t.face),l=J(t.jaw),h=J(t.chin),u=J(t.cheek),f=t.body,p=[[-124,0,0,67],[-121,13,16,63],[-112,30,39,45],[-95,52,64,22],[-72,72,85,3],[-49,87,103,-12],[-28,94,111,-16],[-8,96,115,-18],[12,100,117,-19],[35,100,116,-20],[60,94,109,-20],[84,83,94,-23],[104,66,76,-24],[120,44,53,-24],[131,23,28,-26],[135,0,0,-27]];function d(y,w){let g=0;for(;g<p.length-2&&p[g+1][0]<y;)g++;let x=p[g],S=p[g+1],M=p[Math.max(0,g-1)],b=p[Math.min(p.length-1,g+2)],A=Nt((y-x[0])/(S[0]-x[0])),L=1-A;return Ut(x[w],S[w],A*A*(3-2*A))+(S[0]-x[0])*(L*L*A*(S[w]-M[w])/(S[0]-M[0])-L*A*A*(b[w]-x[w])/(b[0]-x[0]))}let _=(y,w,g,x)=>yi(-(y*y/(g*g)+w*w/(x*x))),m=J(t.noseWidth),T=77-J(t.lipY)*8,P=49-J(t.noseY)*8,v=J(t.cheekbone)*11,I=o;for(;I.parent;)I=I.parent;if(I.userData.expression=n.userData.expression,a.uv=[],a.grid(s,r,(y,w)=>{let g=Ut(-124,135,w),x=y*it,S=G(x),M=Nt(S),b=g-(13*h+5*f)*at(-62,-121,g),A=d(g,1)*(1+.105*c*at(100,0,g)+.183*l*_(0,g+90,1,32)+.05*u*_(0,g+44,1,20)+.08*f*at(-26,-91,g)+.22*J(t.point)*_(0,g+116,1,16)+.06*J(t.temple)*_(0,g-7,1,25)),L=A*B(x),F=wt(L),E=d(g,3)+d(g,2)*(S+M*(1-S)*(.68*at(-125,-35,g)*at(90,42,g)));if(S>0){let q=P+b,O=T+b,W=b+17-6*J(t.eyeLevel),V=F-40.5-J(t.gap)*5;E+=(10+J(t.nose)*7)*_(L,q,11+m*4,9.8)+(6+J(t.bridge)*5)*_(L,b+30,11+m*2,27)+(2.6+m*1.1)*_(L,q+1,18+m*5,7)-(3.5+J(t.socket)*4)*_(V,W,28,18)+3.15*_(V,W,18,11)+(4+u*3.8)*_(F-47,b+42-v,27,21)+3.3*_(F-34,b-8,30,11)+J(t.chinZ)*7*_(L,b+109,25,16)+(3.2+J(t.lipHeight)*1.6)*_(L,O,21,10)+1.9*_(L,O-2.1,16,2.7)+2.2*_(L,O+3.6,13,3.3)-1.1*_(L,O,18,1.4)}a.uv.push(S>0?.5+L/300:L<0?.002:.998,S>0?2/3+b/450:.91);let D=1-.18*at(58,95,F)-.32*at(-13,50,b)-.18*at(-96,-124,b)-.072*_(F-24,b-4,34,9);return[L,b,E,St("#ffffff",D)]},!0),a.install(o,n),e<2)for(let y of[-1,1]){let w=y*(95+9*c);i.ball(w,-31,-5,17,27,15,t.skin,10,6),i.ball(w+y*5,-30,3,10,19,8,lt(t.skin,"#bd5b50",.53),10,6),i.ball(w+y*4,-42,4,9,11,8,t.skin,8,4)}}function dl(o,t,e){let n=Le(t.hair),i=Le(t.streak),s=e===0?24:9,r=e===0?13:6,a=t.cut,c=J(t.curl)*.6+1,l=J(t.face)*9,h=J(t.fringe)*18,u=a===1||a===5||a===8,f=a===0||a===6||a===9,p=a===3,d=a===2||a===4||a===7,_=lt(St(n,.43),"#231732",.18),m=lt(n,"#e1f8ff",.18);o.uv=new Array(o.p.length/3*2).fill(0);let T=a===5?-1:1;function P(g,x,S){let M=.66+.27*G(g*it)+.184*B(x*5.7),b=yi(-Pe((x-.43-.018*B(g*it*2.4)-.02*S)*19,2)),A=(.9+.1*S)*at(.36,.93,x)*t.ombre*.0103;return lt(St(lt(n,i,A),M),m,b*.29)}o.grid(e===0?64:38,s,(g,x)=>{let S=it*g,M=G(S),b=(1-x)*(1.025+(.071*G(9*S)+.022*B(21*S))*at(.75,.98,M)+1.59*at(.93,-.7,M));o.uv.push(0,0);let A=u||d?at(1.72,2.58,b):0;return[(1-.29*A)*(109+l)*B(b)*B(S),6+140*G(b),-21+(1-.23*A)*130*B(b)*M,lt(_,n,.25+x*.36)]},!0);function v(g,x=0,S=0,M=!1){let b=M?4:r,A=e===0?Math.max(s-4*M,(g.length-1)*(M?3:4)):s;function L(E,D){let q=Math.min(g.length-2,Math.floor(E*(g.length-1))),O=E*(g.length-1)-q,W=1-O,V=g[Math.max(0,q-1)][D],N=g[Math.min(g.length-1,q+2)][D],C=g[q][D],U=g[q+1][D];return Ut(C,U,O*O*(3-2*O))+.5*(O*W*W*(U-V)-O*O*W*(N-C))}let F=[];for(let E=0;E<=A;E++){let D=E/A,q=yt(L(D,0),L(D,1),L(D,2)),O=L(D,3),W=Math.max(.7,Math.min(11,O*.47)),V=.001,N=yt(...[0,1,2].map(z=>L(Math.min(1,D+V),z)-L(Math.max(0,D-V),z))).normalize(),C=yt(G(x),0,-B(x)),U=E?F[E-1][3].clone():C.clone();E&&U.applyQuaternion(new Gt().setFromUnitVectors(F[E-1][5],N)),U.lerp(C,(E?.13:0)*(1-wt(C.dot(N)))),U.addScaledVector(N,-N.dot(U)).normalize();let k=new R().crossVectors(N,U).normalize();F.push([q,O,W,U,k,N])}o.grid(b,A,(E,D,q,O)=>{let[W,V,N,C,U]=F[O],k=B(E*it),z=G(E*it),Y=D>.999?.02:1,X=V*k*Y,$=z*N*Y,Z=P(E,D,S);return o.uv.push(M?.75:1+D-.036*S,k),M?Z=lt(lt(n,i,at(.4,.97,D)*t.ombre*.01),m,.16):(Z.lerp(_,Nt((1-z)*.69+.18*(1-at(0,.3,D)))),q===1&&Z.lerp(m,.13),Z.multiplyScalar(1+S*.23)),[W.x+X*C.x+$*U.x+B(6*D+S)*c*3.5*at(.33,.98,D),W.y+X*C.y+$*U.y,W.z+X*C.z+$*U.z+G(4.5*D+S)*c*3.3*at(0,1,D),Z]},!0)}let I=e===1?15:25;for(let g=0;g<I;g++){let x=g/(I-1),S=Ut(1.07,it-1.07,x),M=B(g*13.7),b=B(S),A=G(S),L=b<0?-1:1,F=112+l,E=a===9?481+M*9:a===6?364+49*M:f?470+62*M-94*wt(b):p?158+16*M:u?76+19*M+38*Math.max(0,-A):73+18*M+42*Math.max(0,-A),D=f?118+M*24:p?93+M*6:u?97+15*M:64,q=e===1?1.25:1,O=[[M*6,144+M*3,-32+M*6,6],[b*71,115+M*5,-22+A*86,17*q],[b*(F-9+M*3),63,-17+A*129,23*q],[b*(F+2),-4,-16+A*139,23*q]];if(f||p?O.push([b*F,-E*.36,-38+A*132,24*q],[b*(F+(f?35:2)+12*M),-E*.74,-(f?112:38)+A*(f?98:118),20*q]):O.push([b*F*.92,-E*.54,-23+A*119,18*q]),O.push([b*(D+(f?50:0))+L*12*M,-E,(f?-135:-25)+A*D+(u&&a===5?-14:0),.05]),a===6){O.splice(4,O.length-4);for(let W=1;W<=7;W++){let V=W/7,N=V*9+.77*M,C=c*B(N),U=c*G(N);O.push([b*(F+41*V+C*23)+M*6,-V*E,-34+A*(120+C*27)-77*V-U*21,(W===7?.08:19+8*B(Math.PI*V))*q])}}else a===9?(O.at(-1)[0]=b*157+L*6*M,O.at(-1)[3]=9):f&&(O[4][0]+=M*c*16,O[5][0]-=M*c*19);v(O,S,M),e===0&&g%3!==2&&v(O.map(([W,V,N,C],U)=>[W+b*(C*.54+1)+M*3*B(U*.85),V+B(U)*5,N+G(S)*(5+C*.32),U?.69:.15]),S,M,!0)}if(a===7)for(let g of[-1,1]){let S=(92+l)*g,M=-68;for(o.ball(S,82,M,52,52,55,_,18);o.uv.length<o.p.length/3*2;)o.uv.push(0,0);for(let b=0;b<(e===0?15:8);b++){let A=it*b/(e===0?15:8),L=[];for(let F=0;F<=7;F++){let E=F*.51-1.55,D=A+B(F*.43)*1.1;L.push([S+g*58*G(D)*G(E),82+B(E)*57,M+60*B(D)*G(E),13+6*G(E)])}v(L,g*A,B(A))}for(o.cable([[S+g*30,44,M+14],[S+g*43,-13,M+19],[S+g*44,-58,M+16],[S+g*50,-150,M+19,.6]],5,t.trim),o.cable([[S+g*37,47,M-12],[S+g*49,-24,M-23],[S+g*53,-113,M-34,1]],9,t.accent),gt(o,S+g*45,-58,M+16,7,11,8,ot,t.accent);o.uv.length<o.p.length/3*2;)o.uv.push(0,0)}if(a===2||a===4)for(let g of a===2?[0]:[-1,1]){let x=g*(104+l),S=g?59:108,M=g?-77:-114;for(o.ball(x,S,M,43,42,44,t.accent,14);o.uv.length<o.p.length/3*2;)o.uv.push(0,0);for(let b=0;b<(e===1?6:11);b++){let A=it*b/(e===1?6:11),L=G(A),F=B(A),E=B(A*2.1);v([[x,S,M,17],[x+g*38+L*35,S+26+E*11,M-32+F*23,29],[x+g*65+L*59,S-27+E*24,M-86+F*46,32],[x+g*77+L*58,-109,M-111+F*48,30],[x+g*58+L*41,-240+E*30,M-94+F*38,26],[x+g*97+L*22,-344+E*49,M-122+F*33,1]],Math.atan2(L,F),E)}for(o.ball(x,S,M,42,44,43,ot,12),g&&(o.cable([[x+g*26,S+21,M+32],[x+g*37,S,M+28],[x+g*36,S-24,M+30]],3,ot),gt(o,x+g*33,S,M+32,10,15,7,ct,t.accent)),o.cable([[x-21,S+3,M],[x,S-14,M-23],[x+15,S-47,M-41],[x+20,S-73,M-43,1]],7,t.accent);o.uv.length<o.p.length/3*2;)o.uv.push(0,0)}for(let g of[-1,1]){let x=l+100,S=a===9?100:u?62:p?147:a===6?208:d?147:g<0?199:225;for(let M=0;M<3;M++){let b=M*10,A=[[g*23,142,12,8],[g*(65+b*.46),102,60,19],[g*(82+b*.83+l*.46),44,78-b,17],[g*(x-16+b*.94),-17,67-b*1.61,14],[g*(x-13+b*1.1+(f?4:0)),-S*.69,74-b*2.32,10],[g*(x-(u?14:28)+b*1.46),-S-M*12,u?48:92-b*2.14,0]];if(a===9&&(A[5][3]=15,A[5][1]=-109,A.push([A[5][0],-112,A[5][2],.1])),a===6){A.splice(4);for(let L=1;L<=9;L++){let F=L/9,E=F*9.42+M*.27-.47,D=B(E)*c;A.push([g*(x-13+b+13*F+11*D),-17-(212+6*M)*F,67-b*1.4+47*F+G(E)*13*c,16*(1-Pe(F,5))+.1])}}v(A,g*.81,M*.5),e===0&&M!==1&&v(A.map(([L,F,E,D],q)=>[L+g*(q>1?-D-1:0),F+4,E+10,.88]),g*.6,0,!0)}}let y=[[-7,-13,-14,-29,13,0],[-17,-35,-47,-62,16,1],[-27,-56,-70,-78,16,2],[-12,-3,14,32,15,2],[1,30,52,63,22,1],[19,56,73,87,14,0]];if(a===1&&(y=[[-2,-16,-24,-18,19,1],[-14,-41,-53,-67,20,0],[-26,-61,-79,-91,16,1],[5,12,26,35,17,2],[12,34,48,63,19,2],[23,61,69,84,20,0]]),a===3&&(y=[[-16,-56,-72,-72,19,1],[-8,-32,-43,-41,18,1],[-3,-14,-17,-9,16,0],[1,11,16,23,16,0],[9,29,45,49,19,1],[20,58,64,72,19,0]]),a===5&&(y=[[-13,-44,-62,-77,22,1],[-1,-23,-30,-27,15,0],[10,6,0,7,16,0],[7,23,44,56,20,2],[16,44,65,74,17,1],[36,70,81,91,15,0]]),(a===6||a===7)&&(y=[[-12,-35,-65,-88,22,2],[-33,-57,-79,-94,21,1],[-46,-64,-83,-106,18,1],[-8,7,58,83,21,2],[6,34,66,91,19,2],[17,59,86,99,18,0]]),a===9&&(y=[[-7,-19,-21,-22,18,1],[-17,-44,-48,-46,18,1],[-27,-64,-68,-68,14,0],[4,3,8,8,17,2],[17,33,35,35,18,1],[19,55,61,61,16,0]]),a===8){y=[[-15,-13,24,52,13,2],[-18,-45,-53,-55,15,1],[0,19,53,78,16,1]];for(let g=-5;g<=5;g++){let x=g*15,S=B(g*2.47);v([[x*.45,113,41,14],[x,132,74-wt(g)*4,20],[x*1.29+13,114,93-wt(g)*6,17],[x*1.43+26,72,100-wt(g)*12,11],[x*1.33+46,42+S*17,94-wt(g)*16,1]],g*.2,S),v([[x*.72,129,-62,11],[x+11,159-wt(g)*7,-14,19],[x+37,158-wt(g)*9,48,17],[x+63,124-wt(g)*10,63-wt(g)*11,1]],g*.25,S)}v([[-6,146,-31,10],[-35,138,53,24],[-61,103,93,19],[-53,62,109,11],[-38,15-h,112,.2]],-.2,-.4)}let w=a===8?[33,8,21]:a===6||a===7?[6,4,-25,3,-11,-29]:a===9?[7,6,5,7,6,5]:a===0?[1,8,-15,-3,7,-25]:a===3?[2,5,2,8,5,1]:a===5?[-7,12,-16,9,5,-15]:[-13,9,0,11,4,-12];for(let g=0;g<y.length;g++){let E=function(q){return-27*Pe(wt(q)/74,2)},[x,S,M,b,A,L]=y[g],F=w[g]-h,D=[[x,141,17,A*.71],[S*.65,121,73+E(S)*.5,A*1.2],[S,85,104+E(S)+L*1.1,A*1.38],[M,46+F*.22,115+E(M)+L*2,A*.96],[b*.49+M*.51,20+F*.56,116+E(M)+L*1.2,A*.57],[b,F,106+E(b),.05]].map(([q,O,W,V])=>[q*T,O,W,V]);if(a===9&&(D[4][3]=A,D[5][3]=A,D[5][2]+=5),a===8&&(D[1][2]+=10,D[2][2]+=10,D[3][2]+=6,D[3][1]+=11,D[4][1]+=12),(a===6||a===7)&&(D[3][1]+=12,D[3][2]+=8,D[4][0]+=Math.sign(b)*4,g===3&&(D[2][0]-=18,D[2][2]+=15,D[3][0]-=18,D[3][2]+=14,D[3][1]-=10,D[4][0]-=9,D[4][2]+=5)),v(D,b/147*T,L-1),e===0){let q=g%2?-1:1;a!==9&&v(D.map(([O,W,V,N],C)=>[O+(N*.82+2)*-q,C===5?W+3:W,V+7,C===5?.04:.62]),b/147*T,.8,!0),v(D.map(([O,W,V,N],C)=>[O+(N*.88+2)*q,C===5?W+5:W,V+6,C===5?.04:.96]),b/147*T,-1,!0)}}e===0&&((a===0||a===5)&&v([[-11,136,36,1],[-3,89,112,7],[6,33,127,6],[4,7,124,4],[-3,-15,113,0]],-.06,.8),v([[-21,133,14,1],[4,154,8,2],[22,163,7,1.6],[36,160,6,.07]],.5,0,!0))}function gt(o,t,e,n,i,s,r,a,c){o.rings([[e-s,0,0,t,n],[e,i,r,t,n],[e+s,0,0,t,n]],a,4),c&&o.rings([[e-s*.73,0,0,t,n+.36*r],[e,i*.7,r,t,n+.36*r],[e+s*.73,0,0,t,n+.36*r]],c,4)}function pl(o,t,e){let n=J(t.face)*9,i=J(t.gap)*6+41;if([1,2,5,6].includes(t.jewel))for(let s of[-1,1]){let r=(108+n)*s;o.ball(r,-49,9,5,5,5,ot,8,4),o.cable([[r,-49,9],[r+s*7,-79,48],[r+s*8,-103,56]],1.22,ot),gt(o,r+s*8,-107,56,8,17,5,ot,t.accent),o.ball(r+s*8,-129,56,3.2,3.8,3.2,kt,8,5),e===0&&(o.cable([[r+s*8,-117,56],[r+s*8,-129,56]],.77,ot),o.ball(r+s*8,-89,51,2.9,3.2,2.9,ct,8,4),o.ball(r+s*8,-78,48,2.45,2.75,2.45,t.accent,8,4),o.cable(Array.from({length:17},(a,c)=>[r+s*8+9.3*B(it*c/16),-107+9.3*G(it*c/16),54]),.66,ot))}if(t.jewel===2)for(let s=0;s<2;s++){let r=s?7:14;gt(o,90+n+s*16,33-s*11,109-s*12,r*.78,r*1.2,5,ot,kt),e===0&&(o.cable([[73+n,44,109],[91+n,40,97],[108+n,28,84]],1.8,ot),o.cable([[77+n,25,109],[89+n,31,100],[101+n,44,89]],1.5,ot)),s||o.cable([[72+n,41,108],[95+n,30,100],[109+n,24,82]],2.2,t.accent)}if(t.jewel===5){let s=100+n;for(let[r,a,c,l]of[[s,27,108,1],[s+16,13,91,.68],[s-18,42,104,.53]]){for(let h=0;h<5;h++){let u=it*h/5+.6;if(o.grid(e?6:10,e?5:9,(f,p)=>{let d=B(Math.PI*p),_=B(f*it)*8.8*d*l,m=p*(20-4.3*Pe(G(f*it),8)*p*p)*l;return[r+G(u)*m-B(u)*_,a+B(u)*m+G(u)*_,c+9*p+3*d*G(f*it)+_*_*.049,lt(t.accent,"#fff2ec",.08+.92*p)]},!0),e===0){let f=r+G(u)*7*l,p=a+B(u)*7*l;o.cable([[r,a,c+7],[f,p,c+10]],.58,ot),o.ball(f,p,c+10,1.74,1.74,1.74,kt,6)}}o.ball(r,a,c+8,5*l,5*l,5*l,ot,10)}for(let r of[-1,1]){let a=s+23+r*5;o.cable([[s,25,88],[a,-2,70],[a+8*r,-39+r*14,48]],1.1,ot),gt(o,a+8*r,-43+r*14,48,4,9,4,ot,t.accent)}}if(t.jewel===6){let s=94+n;for(let r=0;r<3;r++){let a=s+45-r*4,c=72-r*19;o.patch([[s,27-r*7,91],[s+14,46-r*11,90],[a,c,70-r*5],[s+26,31-r*11,84],[s+9,24-r*7,94]],r===1?t.accent:ct),o.cable([[s,26-r*7,94],[s+24,39-r*11,88],[a,c,71-r*5,.3]],1.25,ot)}gt(o,s+5,28,97,11,17,6,ot,t.accent),gt(o,s+5,28,102,5,11,3,kt,ct),o.cable([[s,22,95],[s-11,15,101],[s-14,29,105],[s-10,41,102],[s+8,45,93]],1.34,ot)}if(t.jewel===3||t.jewel===7){for(let s of[-1,1]){let r=s*(i+33);if(o.ball(r,-10,111,2.54,2.5,2,ot,8,4),e===0){let c=s*(i+21),l=-19+J(t.eyeLevel)*6;o.cable([[c,l+19,116,.06],[c+5*s,l+14,116,.69],[c+7*s,l+9,116,.1]],1,ct),o.cable([[c-5*s,l+13,115,.03],[c,l+8,116,.49],[c+3*s,l+5,116,.1]],1,ct)}let a=[];for(let c=0;c<=34;c++){let l=c*it/34,h=i+33*G(l);a.push([s*h,-19+J(t.eyeLevel)*6+28*B(l),121-h*.14])}o.cable(a,t.jewel===7?1.05:1.36,t.jewel===7?ot:K),o.cable([[s*(i+31),-10,108],[s*97,-7,58],[s*(102+n),-8,-20]],1.9,Er)}o.cable([[-i+31,-13,119],[0,-8,121],[i-31,-13,119]],1.7,Er)}if(t.jewel===4)for(let s of[-1,1]){let r=s*(110+n);for(let[a,c,l]of[[31,6,K],[26,11,ct],[19,15,t.accent],[14,19,K],[10,21,kt]])o.ball(r+s*c,-24,-2,11,a,a,l,12,8);o.cable([[r+s*22,-16,6,5],[r+s*25,2,-26,8],[r+s*24,26,-68,1]],3,ct)}}function ml(o,t){let e=J(t.face)*9,n=Le(t.hair),i=[420,88,94,160,83,76,375,90,82,470][t.cut];if(o.grid(16,5,(s,r,a,c)=>{let l=s*it,h=B(l),u=G(l),f=at(.76,.44,u),p=[1.02,1,1,.87,.51,0][c],d=[f*-i+(1-f)*(a%2?7:-13),4*f+48*(1-f),61,111,139,150][c];c===0&&f<.5&&(d-=J(t.fringe)*12);let _=i>200&&c===0?100:0;return[(115+e+_*.43)*h*p,d,-16+136*p*u-_,St(lt(n,t.streak,t.ombre*.007*(1-r)*f),.62+.28*r+(a%2?.06:0))]},!0),t.cut===2||t.cut===4)for(let s of t.cut===2?[0]:[-1,1])o.cable([[110*s,75,-117,44],[169*s,62,-147,69],[174*s,-137,-212,58],[168*s,-282,-190,43],[204*s,-350,-210,1]],49,n,7);if(t.cut===7)for(let s of[-1,1])o.ball(s*91,81,-65,49,55,56,n,6,4);o.uv=new Array(o.p.length/3*2).fill(0)}function gl(o,t){if(t.style>=3)return Nr(o,t,2);let e=t.trim||"#ffcd78",n=t.accent,i=[ct,K,n][t.style],s=t.body*20,r=8,a=t.style===1?"#273450":"#22314c";o.rings([[816,109,66,0,0,a],[877,152,104,0,0,a],[976,149,108,0,0,a],[1022,138+s,95,0,0,n],[1070,126+s,93,0,0,i],[1241,157+s,119,0,0,i],[1348,177+s,111,0,0,i],[1395,165+s,97,0,0,i],[1447,75,75],[1476,60,60],[1536,48,51,0,0,t.skin]],K,r),o.patch([[-47,1037,108],[47,1037,108],[66,1390,128],[-66,1390,128]],K),gt(o,0,1361,124,28,42,9,e,kt);for(let c of[-1,1])o.patch([[c*47,1408,107],[c*139,1382,87],[c*49,1200,134]],n);if(!t.body&&t.style!==2){let c=o.p.length;return o.rings([[754,228,195,0,0,n],[780,219,185],[970,153,111],[1005,142,102]],K,12),c}}function _l(o,t,e,n,i,s){let{top:r,C:a,trouser:c}=Si(s),l=[0,3,5].includes(s.style);o.rings([[-301,49,50],[-153,59,60],[-114,62,65,0,0,a],[-60,63,64],[-4,61,61],[40,16,20]],r),t.rings([[-381,10,19,0,0,s.skin],[-306,28,41,0,0,s.skin],[-245,35,35,0,0,a],[-216,46,46,0,0,a],[-70,56,56],[34,45,46]],s.style===2?K:r),e.rings([[-451,54,56],[-211,70,81],[-86,83,94],[54,78,78]],c),i.rings([[-90,0,0,0,48,K],[-86,57,112,0,45,K],[-60,56,112,0,44,a],[-34,55,108,0,44],[27,42,52,0,-2]],l?ct:K),n.rings([[-389,45,58,0,-2],[-170,62,70,0,-12],[-141,64,69,0,-13,a],[-107,56,62,0,-12,c],[28,54,56,0,0,c]],l?ct:K)}function xl(o,t,e){o.updateMatrixWorld(!0);let n=new Dt(1),i=[],s=[],r=[];for(let[l,h]of t){let u=i.length,f=n.p.length/3;i.push(h);let p=h,d=0,_=0,m=0;for(;p!==o;)d+=p.position.x,_+=p.position.y,m+=p.position.z,p=p.parent;for(let T=0;T<l.p.length;T+=3){n.p.push(l.p[T]+d,l.p[T+1]+_,l.p[T+2]+m),n.c.push(l.c[T],l.c[T+1],l.c[T+2]);let P=u===0?1-at(916,1121,l.p[T+1]):0;s.push(u,t.length,0,0),r.push(1-P,P,0,0)}for(let T of l.f)n.f.push(T+f)}i.push(o);let a=n.toGeometry();a.setAttribute("skinIndex",new be(s,4)),a.setAttribute("skinWeight",new Bt(r,4));let c=new Ve(a,e);return o.add(c),c.bind(new He(i),o.matrixWorld),c.boundingSphere=new pe(yt(0,875,0),1230),c}function Si(o){let t=o.accent,e=o.trim||ot,n=St(K,.52),i=lt(ct,e,.105),s=lt(t,ct,.4),r=lt(K,t,.26),a=[ct,K,t,i,r,t][o.style],c=["#22314c","#273450","#22314c",lt(t,K,.71),n,lt(K,t,.1)][o.style];return{C:t,G:e,night:n,snow:i,lace:s,deep:r,top:a,trouser:c}}function Nr(o,t,e){let{C:n,G:i,night:s,snow:r,lace:a,deep:c,top:l,trouser:h}=Si(t),u=e===2,f=!e,p=[36,20,8][e],d=20*t.body,_=t.style===3,m=t.style===4,T=t.style===5,P=(y,w=2.7,g=i,x=5)=>o.cable(y,w,g,x),v=(y,w,g,x,S)=>gt(o,y,w,g,x,S,x*.33,i,n);if(o.rings([[811,82,41],[828,129,91],[876,153,104],[939,155,107],[1021,128+d,90],[1118,111+d,86],[1253,151+d,115,0,7],[1330,161+d,108],[1393,137+d,85],[1438,61,64],[1443,0,0]],h,p),o.rings([[1370,64+d/2,58],[1448,49+d/2,51],[1496,41+d/2,43,0,-6,St(t.skin,.84)],[1543,50+d/2,50,0,-10]],lt(t.skin,"#d6765f",.25),p),_){if(o.rings([[985,142+d,107],[1036,134+d,104],[1114,124+d,96],[1164,133+d,102,0,2,a],[1248,159+d,125,0,6,r],[1302,169+d,119,0,8,r],[1364,174+d,109,0,0,r],[1390,159+d,92,0,0,r],[1434,59+d*.4,66,0,0,a]],n,p,(x,S,M)=>(G(S)>.22&&M<.51&&(x[3]=lt(x[3],i,.13)),x)),o.rings([[1413,75+d*.4,84],[1431,66+d*.4,71,0,0,i],[1465,57+d*.4,56,0,0,n],[1472,60+d*.4,56,0,0,i],[1473,42+d*.4,48]],K,p),o.rings([[1389,95,105],[1409,86,95,0,0,a],[1420,85,90],[1436,70,72]],n,p),o.grid(p,5,(x,S,M,b)=>{let A=Ut(.24+.53*(1-S),it-.24-.53*(1-S),x),L=B(17*A+.68*S)*(1-S),F=Ut(234+d,71+d*.35,Math.pow(S,1.64)),E=Ut(1340+35*G(A)-117*Math.pow(Math.min(G(A),0),2),1431,S),D=Ut(151,86,S);return F+=L*2.8,E+=5*L,[F*B(A),E,D*G(A),b===0?i:b===1?n:r]}),o.rings([[972,149+d,115],[987,147+d,113,0,0,i],[1035,139+d,111,0,0,c],[1040,138+d,111,0,0,i]],c,p,(x,S,M)=>(x[1]-=(9+8*G(4*S))*G(S),x)),!u){for(let x of[-1,1])if(P([[0,1304,137],[x*47,1341,119],[x*82,1370,101],[x*43,1421,83]],1.85,i),P([[0,1226,138],[x*53,1263,134],[x*105,1315,106],[x*147,1377,92]],3,i),P([[x*27,996,114],[x*30,1114,98],[x*51,1181,106],[x*88,1287,115],[x*136,1325,87]],2,i),P([[x*74,994,101],[x*76,1117,82],[x*90,1218,108],[x*130,1289,87]],1.88,c),o.patch([[0,1372,125],[x*61,1402,95],[x*109,1390,102],[x*87,1348,116],[x*51,1343,127]],n),o.patch([[0,1368,122],[x*60,1337,132],[x*59,1254,152],[x*36,1271,154],[x*19,1244,150]],c),P([[0,1368,126],[x*42,1352,137],[x*34,1280,158]],1.63,i),f)for(let S=1;S<6;S++)o.ball(x*(38+S*13),1265+S*12,136-S*5,3.7,3.7,3.7,i,7,4);for(let x=0;x<4;x++)v(0,1086+40*x,[105,102,112,134][x],5,9);P([[0,1361,138],[0,1334,146],[0,1302,152]],1.85,i),v(0,1290,153,12,24)}v(0,1371,134,21,29),v(0,985,117,29,35);let y=o.p.length,w=[120,60,20][e],g=u?[0,.06,.51,.84,1]:[0,.012,.021,.033,.048,.059,.11,.21,.36,.54,.72,.85,.95,1];if(o.grid(w,g.length-1,(x,S,M,b)=>{let A=g[b],L=x*it,F=1-A,E=L+.15*F*F,D=G(12*E),q=G(24*E),O=F*(.048*D+.011*q),W=1010-F*(596-107*G(L)+18*G(6*E)),V=(139+d+128*F+74*F*F)*(1+O),N=(105+111*F+96*F*F)*(1+O),C=lt(n,c,.22+.65*F**2);return u?b===1&&(C=i):b===0||b===2||b===5?C=i:b===1||b===4?C=a:b===6?C=lt(n,r,.12+.09*D):b>=7&&(C=lt(C,a,Math.max(0,G(5*E+.1))*.2)),[V*B(L),W,N*G(L)-26*F,St(C,.81+.19*D)]},!0),!u){if(o.grid(w,6,(x,S,M,b)=>{let A=x*it,L=1-[0,.031,.075,.18,.52,.78,1][b],F=G(6*A),E=L*(.37+.16*(1-G(A))+.038*F),D=A+.15*E*E,q=(148+d+139*E+79*E*E)*(1+.06*E*G(12*D)),O=(116+128*E+102*E*E)*(1+.056*E*G(12*D));return[q*B(A),1016-E*(596-107*G(A)+18*G(6*D)),O*G(A)-28*E,b===0||b===1?i:b===2?n:lt(n,r,(S*.77+.23)*(.78+.17*F))]},!0),f){for(let x of[-1,1]){P([[0,989,123],[x*46,911,141],[x*92,868,142],[x*151,881,114],[x*177,938,62]],2.1,i);for(let[S,M,b,A]of[[30,928,139,8],[72,883,144,10],[112,864,145,17],[153,880,112,10]])v(S*x,M,b,.45*A,A)}P([[0,986,127],[0,945,131],[0,873,149],[0,812,166]],2,i),v(0,808,166,15,32)}if(f)for(let x of[-1,1])P([[x*55,1e3,112],[x*118,963,94],[x*160,940,69],[x*164,927,54]],2,i),v(x*163,918,65,11,29)}return y}if(m){o.rings([[1330,116+d,97,0,9],[1373,110+d,99,0,3],[1422,82+d*.4,82],[1485,70+d*.4,71],[1491,52+d*.4,54]],s,p),o.rings([[1438,78+d*.4,84],[1445,77+d*.4,82]],i,p),o.rings([[1033,124+d,96],[1128,117+d,92],[1247,151+d,117,0,7],[1311,160+d,111,0,8],[1403,116+d,85],[1420,90,71]],r,p),o.patch([[0,1149,131],[-24,1192,132],[-12,1384,118],[12,1384,118],[24,1192,132]],s),v(0,1377,119,21,30);let y=[[944,174+d,131],[957,171+d,128],[1037,144+d,115],[1126,137+d,110],[1234,169+d,128,7],[1324,181+d,131],[1383,184+d,115],[1411,143+d,100],[1449,81+d*.4,89],[1468,77+d*.4,89]];for(let g of[-1,1]){let x=(M,b,A)=>{let[L,F,E,D=0]=y[A],q=Ut(.078+.36*b*b,Math.PI,M);return[g*F*B(q),L+B(b*1.9)*3-26*G(q)*(1-b),D+E*G(q)]},S=p/2;if(o.grid(S,y.length-1,(M,b,A,L)=>[...x(M,b,L),L===0||A===0?n:b<.3?c:l]),!u){P(y.map((b,A)=>x(0,A/(y.length-1),A)),2.6,i);let M=[[g*31,1468,88],[g*(143+d),1393,101],[g*105,1357,128],[g*132,1342,118],[g*19,1136,119],[g*48,1337,137]];o.patch(M,n),P(M.slice(0,5),2.36,i),P([[g*34,1453,91],[g*89,1392,124],[g*43,1243,143]],1.78,r),P([[g*84,1022,114],[g*148,977,89],[g*151,971,83]],3.3,s);for(let b=0;b<4;b++)o.ball(g*(35+b*3),1085+41*b,[118,114,122,130][b],6,6,3,i,8,4);P([[g*143,1363,-78],[g*83,1291,-117],[0,1252,-137]],4,i),P([[g*139,1365,-81],[g*92,1308,-113],[0,1282,-137]],7,n),f&&v(g*93,1376,128,8,15)}}if(o.rings([[1001,163+d,125,0,0,i],[1009,162+d,126],[1045,155+d,122],[1050,154+d,121,0,0,i]],s,p,(g,x)=>(g[1]+=23*B(x),g)),!u){for(let g=0;g<2;g++)P([[46,1044,126],[103,970-g*41,124],[165+d,961-g*27,73],[177+d,1009,38]],2.25,i);v(-47,1019,126,19,24)}let w=o.p.length;for(let g of[-1,1]){let x=(S,M)=>{let b=Ut(.62+.49*(1-M),Math.PI-.12*(1-M),S),A=(1-M)**1.19;return[g*(162+d+120*A)*B(b),1012-A*(388+163*S-109*G(it*S)),(138+112*A)*G(b)-85*A]};o.grid(p/2,u?2:9,(S,M,b,A)=>[...x(S,M),A===0||b===0||b===p/2?n:St(c,.78+.22*G(it*2*S))]),u||(P(Array.from({length:p/2+1},(S,M)=>x(M/(p/2),.018)),3.2,i),P(Array.from({length:10},(S,M)=>x(.021,M/9)),2.7,i))}return w}let I=[[944,154+d,118],[957,162+d,122],[1006,167+d,128],[1018,181+d,134],[1071,184+d,135],[1177,177+d,132],[1276,182+d,129,0,8],[1342,191+d,123],[1384,176+d,108],[1417,135+d,101],[1434,76+d*.5,72]];if(o.rings(I,n,p,(y,w,g,x,S)=>((S<3||S===6)&&(y[3]=s),S>=7&&(y[3]=r,y[1]-=38*Math.max(0,G(w))**3),S===8&&(y[3]=i),S===7&&(y[3]=a),y)),o.rings([[1355,87,119,0,-22],[1380,148+d,143,0,-29],[1415,155+d,154,0,-30,n],[1451,139+d,142,0,-28,l],[1467,102,101,0,-29,r],[1451,62,76]],s,p),o.rings([[1374,94,115,0,8],[1407,95,113,0,4],[1459,78+d*.4,91],[1469,63+d*.4,69,0,0,i],[1472,49,54]],c,p,(y,w,g)=>(y[1]-=27*Math.max(0,G(w))**3,y)),!u){for(let y of[-1,1]){P([[y*11,1017,140],[y*12,1186,138],[y*13,1312,139],[y*11,1410,122],[y*11,1432,87]],3.98,s),P([[y*67,1402,118],[y*43,1364,139],[y*36,1242,163],[y*36,1217,162]],3.2,s),P([[y*36,1233,163],[y*36,1213,162]],5.65,i),P([[y*71,1131,133],[y*110,1100,116],[y*148,1059,88]],7,c),P([[y*75,1133,134],[y*143,1077,100]],2.52,r),P([[y*172,1310,-61],[y*88,1247,-125],[0,1232,-138]],10,s),P([[y*96,1190,-118],[y*51,1157,-136],[0,1145,-140]],4,i);for(let w=0;w<4;w++){let g=y*(12+w*11),x=36-w*6;P([[g,1187-x,-144],[g,1187+x,-144]],3.2,r)}}P([[0,1021,138],[0,1278,142],[0,1389,134],[0,1433,95]],4.7,i),v(0,1336,142,10,27),gt(o,98,1311,122,22,34,6,s,kt)}}function vl(o,t,e){if(t.style>=3)return Nr(o,t,e);let n=t.trim||"#ffcd78",i=t.body,s=i?22:0,r=t.accent,a=[ct,K,r][t.style],c=lt(K,"#000819",.44),l=t.style===1?n:K,h=e===0?30:18,u=t.style===2,f=t.style===1,p=t.style===1?"#273450":"#22314c";o.rings([[807,78,43,0,0,p],[825,130,91,0,0,p],[873,153,102,0,0,p],[948,156,106,0,0,p],[1042,124+s,89],[1112,116+s,86],[1186,131+s,97],[1251,153+s,112,0,7],[1330,166+s,102],[1393,137+s,81],[1419,87+s,67],[1437,58,58],[1445,0,0]],c,h),o.rings([[1390,59+s/2,59],[1441,51+s/2,53],[1483,41+s/2,45,0,-4,St(t.skin,.92)],[1519,43+s/2,46,0,-8,lt(St(t.skin,.67),"#d1645d",.27)],[1562,54+s/2,54,0,-12]],St(t.skin,.81),h);let d=[[u?907:1045,u?178+s:150+s,120],[1089,135+s,105],[1165,145+s,109],[1232,162+s,116,0,9],[1286,173+s,119,0,7],[1347,181+s,114],[1386,177+s,102],[1404,143+s,90],[1437,67+s/3,74],[1438,0,0]],_=m=>u?.08:.26+.34*m;o.grid(h,d.length-1,(m,T,P,v)=>{let[I,y,w,g=0,x=0]=d[v],S=Ut(_(T),it-_(T),m),M=[y*B(S),I,x+w*G(S),v===0?f?K:r:a];if(v===0&&!u){let b=Pe(B(m*Math.PI),2);M[1]-=(f?237:115)*b,M[2]-=(f?70:18)*b,M[0]*=1+.29*b}return(P===1||P===h-1)&&(M[3]=St(a,.78)),M});for(let m of[-1,1]){let T=d.slice(0,-1).map(([I,y,w,g=0,x=0],S)=>{let M=_(S/(d.length-1));return[m*y*B(M),I,w*G(M)+x+2]});if(o.cable(T,2.8,u?K:n,5),e<2)if(o.cable(T.map(([I,y,w])=>[I+m*9,y,w-1]),2.4,u?ct:r),o.cable(T.slice(2,-1).map(([I,y,w])=>[I+m*17,y,w-4]),1.7,kt),u)o.cable([[m*140,1112,23],[m*64,1037,105],[m*49,1028,108]],5,K);else for(let I=0;I<3;I++)o.ball(m*(62+5*I),1102+I*46,100+I*5,5,5,3,n,8,4);if(u){o.cable([[m*37,1408,108],[m*30,1362,129],[m*34,1301,144],[m*21,1220,139]],3,ct),o.ball(m*21,1218,139,5,11,4,n,6,4);continue}let P=[[m*51,1441,71],[m*(135+s),1407,74],[m*(106+s),1379,105],[m*59,1379,112]],v=[[m*60,1394,109],[m*(133+s),1360,99],[m*69,1227,132],[m*63,1342,123]];o.patch(P,lt(r,ct,.13)),o.patch(v,r),o.cable(P.slice(0,3),2.3,n),o.cable(v.slice(0,3),2.3,n),e===0&&(o.cable([[m*54,1430,84],[m*(115+s),1407,91],[m*(98+s),1388,103]],1.6,l),o.cable([[m*69,1380,116],[m*(120+s),1356,109],[m*77,1277,130]],1.2,ct),gt(o,m*89,1350,121,6,12,4,n,kt))}if(u){o.rings([[1365,89,89,0,9,K],[1388,143,126,0,-16],[1412,144,128,0,-22],[1448,120,109,0,-32],[1462,93,95,0,-32,K],[1442,58,59,0,-4]],St(r,.77),h);for(let m of[-1,1])o.cable([[m*114,1412,56],[m*75,1398,91],[m*38,1390,108],[0,1383,113]],2.6,St(r,.54)),gt(o,m*35,1387,114,8,9,3,n,K);o.rings([[1378,72,78],[1398,91,98],[1426,107,105],[1466,91,94],[1471,85,90,0,0,r],[1482,72,74],[1477,47,54,0,0,ct]],K,h,(m,T,P)=>(m[1]+=8*B(T+P*.54),m[2]+=14,m))}else{o.rings([[1404,79+s*.5,81],[1444,67+s*.5,65],[1477,62+s*.5,62],[1482,63+s*.5,62,0,0,n],[1486,43+s*.5,48,0,0,K]],K,h),o.rings([[1466,65+s*.5,65],[1471,65+s*.5,65]],r,h),o.rings([[1419,77+s*.5,80],[1424,76+s*.5,80]],n,h),o.cable([[0,1163,99],[0,1255,126],[0,1334,114],[0,1392,98],[0,1432,81]],2.2,n);for(let m of[-1,1])o.cable([[m*43,1468,51],[m*21,1447,66],[0,1441,71]],1.6,n),o.cable([[m*62,1427,57],[m*41,1393,99],[0,1365,119]],2.4,r);gt(o,0,1453,73,10,16,5,n,r),gt(o,0,1372,119,26,41,9,n,kt),o.rings([[992,149+s,106],[998,147+s,106,0,0,r],[1029,139+s,105],[1034,136+s,102,0,0,n],[1042,133+s,99]],K,h),gt(o,0,1015,108,30,26,12,n,r)}if(e<2){for(let m of[-1,1])o.cable([[m*120,1320,-91],[m*80,1278,-121],[0,1240,-134]],6,u?K:r),o.cable([[m*132,1304,-83],[m*68,1245,-124],[0,1219,-128]],2.6,n),o.patch([[m*106,1240,-108],[m*81,1190,-103],[m*70,1165,-101],[m*71,1214,-113]],r);o.rings([[1171,0,0,0,-121],[1240,30,11,0,-141],[1304,0,0,0,-137]],n,4),o.rings([[1190,0,0,0,-129],[1240,15,11,0,-145],[1276,0,0,0,-143]],r,4)}if(!i&&!u){let m=o.p.length;return o.rings([[739,229,193],[747,228,191,0,0,n],[767,220,185,0,0,r],[773,218,184],[877,181,148],[961,156,118],[995,135,104]],K,e===0?60:36,(T,P,v,I,y)=>{let w=1+.042*G(P*15)*(1-v);return T[0]*=w,T[2]*=w,T[1]+=20*(1-v)*G(P),I%4===2&&(T[3]=St(T[3],.52)),T}),m}}function yl(o,t,e,n,i,s){let{C:r,G:a,night:c,snow:l,lace:h,deep:u,top:f}=Si(e),p=e.style===5,d=e.style===3,_=e.style===4,m=(e.body?7:0)+(p?12:d?-10:_?-3:-5),T=e.style===2,P=p?l:d?h:f;if(o.rings([[-310,39+m,40+m],[-290,52+m,51+m],[-210,56+m,54+m],[-129,58+m,57+m],[-87,59+m,60+m],[-41,64+m,63+m],[-5,60+m,60+m],[21,53+m,54+m],[35,28+m,33+m],[42,0,0]],P),p)o.rings([[-310,44+m,45+m,0,0,c],[-278,56+m,56+m,0,0,r],[-190,61+m,61+m,0,0,r],[-161,61+m,61+m,0,0,a],[-157,61+m,61+m],[-114,64+m,66+m]],K),o.cable([[n*15,39,3],[n*63,23,0],[n*77,-8,0],[n*75,-119,0]],5.5,c),n===1&&gt(o,0,-134,77,12,19,5,a,r);else if(d)o.rings([[-86,69,72,0,0,a],[-82,69,70,0,0,r],[-68,67,72],[-16,71,73],[12,60,64],[31,48,54],[47,18,23],[47,0,0]],l),o.rings([[-154,53,55],[-149,53,55,0,0,r],[-128,53,55,0,0,r],[-124,53,55]],a),gt(o,0,-151,56,10,27,7,a,kt);else if(o.rings([[-157,58+m,59+m],[-146,60+m,60+m,0,0,r],[-112,62+m,62+m,0,0,r],[-105,62+m,62+m]],a),o.rings([[-72,64+m,64+m],[-62,65+m,65+m]],K),gt(o,0,-121,65+m,13,20,8,a,kt),o.cable([[n*(58+m),-174,1],[n*(57+m),-208,0],[n*(54+m),-274,2]],2.1,r),_){o.cable([[n*10,41,8],[n*(50+m),27,7],[n*(67+m),-3,4]],9,c),o.cable([[n*12,49,11],[n*(48+m),36,10],[n*(70+m),-1,9]],3.6,a);for(let w=-1;w<=1;w++)o.cable([[n*(67+m),-3,13*w],[n*(67+m),-53,12*w]],2.8,a)}let v=p?12:d?-9:e.body?4:-4;if(t.rings([[-243,35+v,34+v],[-231,43+v,41+v],[-208,44+v,44+v],[-152,54+v,53+v],[-81,56+v,58+v],[-33,55+v,55+v],[7,49+v,49+v],[33,38+v,38+v],[47,0,0]],T?K:d?l:f),d){t.rings([[-243,34,34],[-223,48,50,0,0,a],[-214,47,49,0,0,r],[-134,57,58,0,0,r],[-70,61,64,0,0,u],[-65,60,63]],a);for(let w of[-1,1])t.cable([[w*34,-81,52],[w*31,-133,51],[0,-193,58]],1.8,a);gt(t,0,-187,59,12,21,6,a,kt)}else if(t.rings([[-249,35,36],[-242,42+v*.37,43+v*.37,0,0,p?c:r],[-222,44+v*.77,46+v*.77,0,0,p?c:r],[-215,46+v,47+v]],a),t.rings([[-213,46+v,47+v],[-204,46+v,47+v]],K),i===0){for(let w=0;w<3;w++)t.ball(n*(39+v+4*w),-187+13*w,26,4.8,4.4,4.4,a,6,4);t.cable([[n*(46+v),-203,4],[n*(55+v),-133,5],[n*(57+v),-33,5]],2.5,St(f,.68))}t=s;let I=St(e.skin,.985),y=lt(I,"#ec9c98",.26);if(t.rings([[-333,13,26,0,4,I],[-315,17,34,0,6],[-294,21,36,0,5],[-274,19,31,0,3],[-251,21,23],[-235,24,25]],St(e.skin,.925),i?8:14),i===0){for(let w=0;w<4;w++){let g=[48,62,69,63][w],x=-19+w*16.7,S=-n*(22-w*3),M=x-3+w*1.8;t.cable([[n*4,-307,x,9.5],[n*5,-329,x,8.4],[-n*2,-318-g*.59,M,7.55],[S*.6,-316-g*.82,M+2,6.9],[S,-315-g,M+3,6.2],[S-n,-319-g,M+3,4.4],[S-2*n,-321-g,M+3,1.8]],7,I,9),t.ball(S*.79+n*5.7,-309-g,M+3,1.5,6.4,4,y,8,5)}t.cable([[-n*4,-270,24,14],[-n*10,-292,37,12],[-n*18,-307,45,9.7],[-n*26,-322,46,8],[-n*29,-327,46,5],[-n*30,-329,46,1]],10,I,10)}else t.rings([[-383,3,7,-n*12,3],[-377,10,21,-n*9,6],[-347,13,30,-n*4,7],[-315,16,33,0,5]],I,8),t.cable([[0,-270,28,12],[-n*9,-296,42,11],[-n*22,-326,44,5]],9,I,5)}function Ml(o,t,e,n,i,s){let{C:r,G:a,night:c,snow:l,lace:h,deep:u,top:f,trouser:p}=Si(n),d=n.style===5,_=n.style===3,m=n.style===4,T=d||_?l:n.style===0?ct:K,P=n.style===1?a:r,v=(n.body?6:0)+(d?13:_?-6:-2);o.rings([[-465,43+v,50+v],[-446,51+v,55+v],[-381,56+v,62+v],[-310,65+v,70+v],[-190,73+v,85+v],[-100,77+v,92+v],[0,79+v,96+v],[55,64+v,68+v],[78,0,0]],p),o.cable([[i*(54+v),-412,0],[i*(66+v),-300,0],[i*(80+v),-153,0],[i*(80+v),-17,0]],d?6:2.35,r),d&&(o.rings([[-311,67+v,68+v],[-305,73+v,79+v],[-299,75+v,79+v,0,0,c],[-196,83+v,94+v,0,0,c],[-184,81+v,93+v],[-179,73+v,78+v]],u),o.patch([[i*64,-177,87],[i*8,-182,112],[i*7,-232,114],[i*67,-225,83]],u),o.cable([[i*63,-179,90],[i*8,-182,115]],3,l),gt(o,i*37,-204,110,9,11,3,a,r));let I=d?7:v;if(t.rings([[-369,33+I,39+I],[-324,38+I,44+I],[-210,50+I,56+I,0,-12],[-136,56+I,62+I,0,-13],[-68,53+I,56+I,0,-3],[-38,52+I,58+I],[12,52+I,56+I],[44,34,39],[53,0,0]],p),d)t.rings([[-363,43,53],[-330,49,58,0,0,r],[-320,57,62,0,0,r],[-303,64,67],[-265,65,71,0,-8],[-192,70,78,0,-12],[-101,77,81,0,-12],[-89,68,71,0,-12],[-78,61,63,0,-10]],p),t.cable([[i*69,-95,0],[i*67,-241,0],[i*58,-290,0]],4,h);else{let w=_?-77:m?-33:0;t.rings([[-388,42+v,50+v],[-332,43+v,51+v],[-273,49+v,58+v,0,-7],[-205+w*.42,59+v,65+v,0,-13],[-159+w,64+v,69+v,0,-13],[-142+w,63+v,67+v,0,-13],[-142+w,48+v,52+v,0,-13]],T),t.rings([[-173+w,65+v,70+v,0,-13],[-166+w,66+v,71+v,0,-13,P],[-143+w,66+v,71+v,0,-13,P],[-137+w,66+v,71+v,0,-13]],a),s||(gt(t,0,-208+w*.57,55+v,16,37,8,P,a),t.cable([[0,-252,54+v],[0,-311,52+v],[0,-355,55+v]],3,P))}let y=n.body?5:0;if(e.rings([[-90,0,0,0,43],[-89,47+y,106,0,49],[-82,52+y,111,0,49],[-70,53+y,113,0,49,d?l:c],[-63,53+y,114,0,49,r],[-51,52+y,112,0,49,T],[-39,51+y,108,0,48,T],[-17,46+y,79,0,23,T],[16,44+y,53,0,1,T],[37,34+y,41,0,-4,T]],K,e.n,(w,g,x)=>(w[2]+=4,w[0]*=1+.115*G(g)-.05*G(2*g),w[0]+=i*.045*Math.max(0,w[2]),w[1]+=at(101,161,w[2])*9,w)),!s){e.cable([[0,7,62],[0,-21,112],[0,-37,148]],2.65,P);for(let w=0;w<4;w++)e.cable([[-24,-7-w*7,81+w*13],[0,-5-w*7,87+w*13],[24,-7-w*7,81+w*13]],1.66,d?r:a)}}function Sl(o,t,e,n){let i=Kt(o,-128,1038,215),s=new Dt(10);i.rotation.z=.275;let r="#974837",a="#f5b973",c=[[-249,0],[-242,60],[-220,118],[-184,166],[-118,189],[-69,182],[-16,148],[17,129],[43,122],[70,128],[111,149],[145,148],[191,126],[216,91],[239,47],[245,0]],l=c.concat(c.slice(1,-1).reverse().map(([f,p])=>[f,-p]));s.grid(l.length,5,(f,p,d,_)=>{let[m,T]=l[d],P=[.01,1,1,1,.976,.01][_];return[m*P,T*P,[-48,-47,42,46,48,48][_],[r,pn,pn,ot,a,a][_]]},!0);function h(f,p,d,_,m,T){s.patch([[f-d,p-_,m],[f-d,p+_,m],[f+d,p+_,m],[f+d,p-_,m]],T)}for(let[f,p,d]of[[65,49,pn],[58,50,ot],[54,51,K],[52,52,ct],[49,53,"#1e1623"]])s.ball(46,0,p,f,f,1,d,36,4);h(-106,0,18,65,53,pn),h(-106,0,3,44,55,ct);let u=n<2?8:4;s.cable([[163,0,28],[257,0,28],[552,0,28],[606,0,28,39],[671,0,28,40]],31,pn,u),h(361,0,208,31,59,K),h(622,0,64,37,69,pn);for(let f=0;f<16;f++){let p=567-415*(1-Pe(.945,f))/(1-Pe(.945,15));h(p,0,1.42,31,61,ot),f%3===1&&s.ball(p+14,0,62,4,4,2,ct,6,4)}gt(s,655,0,73,15,20,3,ot,e);for(let f of[-1,1])for(let p=0;p<3;p++)s.ball(595+p*26,46*f,26,7,14,6,ot,6,4);if(n<2){for(let f=0;f<6;f++)s.cable([[-106,f*12-30,58],[570,f*8-20,66]],.96,ct,4);s.cable(l.concat([l[0]]).map(([f,p])=>[f*.984,p*.984,47]),2.8,ct,5)}return s.install(i,t),i}var pn="#542f30",Cr=yt(0,-1,0);function vi(o,t,e,n,i=331){let s=e.sub(o.position),r=Nt(s.length(),60,278+i);s.normalize();let a=(279*279-i*i+r*r)/(2*r);n.addScaledVector(s,-n.dot(s)).normalize();let c=n.multiplyScalar(Dr(Math.max(0,279*279-a*a))).addScaledVector(s,a),l=s.multiplyScalar(r).sub(c);o.quaternion.setFromUnitVectors(Cr,c.normalize()),t.quaternion.setFromUnitVectors(Cr,l.normalize()).premultiply(o.quaternion.clone().invert())}var Fr=[{id:"idle",name:"呼吸",duration:4},{id:"walk",name:"步行",duration:1.2},{id:"run",name:"奔跑",duration:.8},{id:"wave",name:"挥手",duration:3},{id:"dance",name:"舞步",duration:4},{id:"sit",name:"坐姿",duration:4},{id:"play",name:"弹奏",duration:4},{id:"bow",name:"鞠躬",duration:3},{id:"cheer",name:"欢呼",duration:3.2},{id:"pose",name:"定格",duration:4}],bl=new Map(Fr.map(o=>[o.id,o])),Rr=yt(1,0,0),Tl=yt(0,0,1);function Ir({l:o,k:t,ankle:e},n,i,s=0,r=0,a=0){let c=797-i-r,l=Math.hypot(n,c),h=Nt(Math.hypot(s,l),120,796.998),u=-Math.atan2(s,l)-Math.acos(Nt((433*433+h*h-364*364)/(866*h),-1,1)),f=Math.acos(Nt((h*h-433*433-364*364)/(2*433*364),-1,1)),p=Math.atan2(n,c);o.rotation.set(u,0,p,"ZXY"),t.rotation.x=f,e.quaternion.setFromAxisAngle(Rr,-u-f).multiply(Pr.setFromAxisAngle(Tl,-p)).multiply(Pr.setFromAxisAngle(Rr,a))}var Pr=new Gt,Lr=new R;function Or(o=Xe,t=0){if(o.form)return wr({...Xe,...o},t);let e={...Xe,...o},n=new we,i=Kt(n),s=Kt(i),r=Kt(s,0,1635,0);i.scale.set(.001*_i(e),.001*gi(e),.001);let a={value:0,eyeBase:.6-(17-J(e.eyeLevel)*6)/375},c={value:new mt(0,0)},l=ul(e,t),h=Ps(l,a),u=Ps(null,null,!1,c),f=[20,10,6][t],p=new Dt(f),d=new Dt(f);fl(r,e,t,h,p);let _={value:0},m=Ps(null,_,!0);for(t===2?ml(p,e):(dl(p,e,t),pl(p,e,t));p.uv.length<p.p.length/3*2;)p.uv.push(0,0);p.install(r,m);let T=t===2?gl(d,e):vl(d,e,t),P=[[d,s]],v=!1;function I(O){if(T==null||O===v)return;v=O;let W=g.geometry.attributes.position;for(let V=T;V<d.p.length;V+=3){let N=d.p[V],C=d.p[V+1],U=d.p[V+2],k=Nt((995-C)/255),z=at(-88,87,U),Y=at(0,.41,k),X=Math.max(0,680-C),$=U+k*z*(143+.44*X),Z=Ut(C,807+z*177-k*19-X*.38,Y);W.setXYZ(V/3,N,O?Z:C,O?$:U)}W.needsUpdate=!0,g.geometry.computeVertexNormals()}let y=[-1,1].map(O=>{let W=Kt(s,O*(171+e.body*24),1362,0),V=Kt(W,0,-279,0),N=Kt(i,O*76,887,0),C=Kt(N,0,-433,0),U=Kt(C,0,-364,0),k=new Dt(f),z=new Dt(f),Y=new Dt(f),X=new Dt(f),$=new Dt(f),Z=Kt(V,0,-246,0);if(t===2)_l(k,z,Y,X,$,e);else{let j=new Dt(f);yl(k,z,e,O,t,j),Ml(Y,X,$,e,O,t);for(let st=1;st<j.p.length;st+=3)j.p[st]+=246;P.push([j,Z])}return P.push([k,W],[z,V],[Y,N],[X,C],[$,U]),{a:W,e:V,l:N,k:C,ankle:U,wrist:Z,s:O}}),w=[];if(e.lineage)for(let O of[-1,1]){let W=e.lineage===1,V=Kt(r,O*(W?88:66),W?4:85,W?-8:-31),N=new Dt(f),C=86+e.crest*1.12,U=[10,7,4][t];if(V.name=(W?"TideFin":"GroveAntler")+(O===1?"_L":"_R"),W){let k=[0,.32,.65,1].map(z=>[O*C*(1-.38*z),C*(.5-.85*z),-C*(.24+.36*z)]);for(let z=0;z<k.length;z++){let Y=k[z];N.cable([[0,0,0,6],[Y[0]*.62,Y[1]*.54,Y[2]*.74,4],Y.concat(1)],3,e.trim,U),z&&N.patch([[0,0,0,e.accent],k[z-1].concat(e.streak),k[z].concat(e.trim)],e.accent)}N.ball(O*19,0,0,13,16,12,e.trim,U)}else{let k=(z,Y,X,$,Z)=>[O*z*C,Y*C,X*C,$,Z];N.cable([k(0,0,0,19,e.hair),k(.22,.32,-.15,15,e.hair),k(.29,.68,-.17,10,e.accent),k(.21,1,-.1,1,e.trim)],8,e.trim,U),N.cable([k(.22,.32,-.15,12,e.hair),k(.49,.54,-.17,7,e.accent),k(.58,.81,-.09,1,e.trim)],5,e.trim,U),N.ball(O*.29*C,.68*C,-.17*C,11,9,11,e.trim,U)}w.push({base:V,side:O,length:C}),P.push([N,V])}let g=xl(i,P,u);P.length=0;let x=e.gap*.21+e.cut*.51+e.body*.2,S=null,M=-1,b=0,A=0,L=x/it,F=1.6,E=0;function D(O,W="idle"){let{id:V,duration:N}=bl.get(W?.id||W)||Fr[0],C=((Number.isFinite(O)?O:0)/N%1+1)%1;q(C*N,0,V,{f:C})}function q(O,W=0,V="idle",N=null){let C=V==="sit",U=V==="play";I(C),U&&!S&&(S=Sl(s,u,e.accent,t),S.traverse(Rt=>Rt.layers.mask=s.layers.mask)),S&&(S.visible=U);let k,z,Y;if(N)k=+(V==="walk"||V==="run"),z=+(V==="run"),Y=N.f;else{let Rt=Nt(O-M,0,.25),te=Math.hypot(n.position.x-b,n.position.z-A);W&&Rt>0&&(F=Ut(F,Nt(te/Rt,.88,5.6),1-yi(-Rt*14))),E=V==="idle"?Ut(E,Nt(W),1-yi(-Rt*22)):0,E<.008&&(E=0),k=E,z=at(1.65,4.25,F),k&&(L=(L+Nt(F/(2*(.237+.112*z)/(.5-.206*z)),.8,2.56)*Rt)%1),M=O,b=n.position.x,A=n.position.z,Y=L}let X=Y*it,$=N?X:O*1.55,Z=+(V==="dance"),j=+(V==="wave"||V==="waveLeft"),st=N?$*2:O*4.1,pt=N?$*4:O*8.2,Qt=G(X+.38*z),Ct=B(x+(N?$:O*2.08)),Wt=V==="waveLeft"?1:-1;for(let{base:Rt,side:te}of w){let me=e.lineage===1?.15:.042;Rt.rotation.z=te*me*(Ct+.8*k*B($)+.55*Z*G(st)),Rt.rotation.y=te*me*.55*G($+x)}let jt=V==="bow"?at(.05,.37,Y)*(1-at(.56,.94,Y)):0,Et=V==="pose"?1:0,Xt=V==="cheer"?.935+.065*B(pt):0,Ls=j*(N?.3+.7*at(0,.17,Y)*(1-at(.83,1,Y)):1);a.value=N?k?0:at(.037,.011,wt(Y-.721)):at(.105,.042,wt((O+x)%4.27-2.45)),_.value=6*B((N?$:O*1.8)+x)+9*k*B(X-.62)+17*Z*G(st-.4),r.rotation.set(.019*Ct-.048*k+.068*Z*B(pt)+jt*.23-.085*Et-.13*Xt,.047*B((N?$:O*.86)+x)+.08*B(st)*Z+.24*Et,.015*B((N?$:O*.96)+x)-Ls*Wt*.11-.133*Et+.077*Xt);let Ds=(237+112*z)*k*(.8+.004*e.stride),se=.5-.206*z,Ti=Y%.5,Us=Math.min(1,Ti/se),Xr=Ti<=se?0:(Ti-se)/(.5-se),Ns=Ds*wt(1-2*Us),qr=797-Dr(797*797-Ns*Ns)+k*(8+z*9+z*34*B(Us*Math.PI)**2-z*89*B(Xr*Math.PI)**2),wi=.012*k*B(X)+.068*Z*B(st)+.043*Et,Fs=qr+Z*(38+19*B(pt))+6*Et+Xt*(19+15*B(pt))+(C?N?380:818:1.75);i.position.set(wi,-.001*Fs,0),s.rotation.set(.075*k*(.52+z)+.035*Z+jt*.68-.035*Xt+.045*Et,Qt*k*.087+Z*.286*B(st)-Et*.256,.058*Z*G(st)+.014*k*B(X)+Et*.083+Xt*.044*B(st)),C&&(r.rotation.x+=.08,s.rotation.y=.04*Ct,s.rotation.x=.065),U&&(s.rotation.y=.06*B(st),r.rotation.x=.235+.055*B(pt),r.rotation.y=.28),Lr.set(0,887,0).applyQuaternion(s.quaternion),s.position.set(0,887+2.9*Ct,0).sub(Lr);for(let Rt of y){let{a:te,e:me,k:Il,l:Yr,ankle:Pl,wrist:Ei,s:ht}=Rt,De=ht===Wt?Ls:0;te.rotation.set((.34+.31*z)*k*ht*Qt+.029-.48*De-.39*Z-.12*Z*B(st)-jt*.64-.13*Xt,0,ht*(.166+.015*Ct+1.18*De+.84*Z+.41*Z*ht*B(st)+2.15*Xt)),me.rotation.set(-.146-k*(.18+.75*z)-.18*k*Math.max(ht*Qt,0)-.25*De-.43*Z-.21*Xt,0,ht*(-.07+De*(1.39+.25*B(pt))+Z*(.91+.24*G(pt))+.485*Xt)),Ei.rotation.set(.056+.034*Ct+.19*De+.072*Z*B(st),ht*(.16+1.13*De+.54*Xt+.42*Z),ht*(.023+De*(.12+.33*B(pt-.31))+.24*Z*B(st+.37)+.09*Xt)),Et&&(ht<0?vi(te,me,yt(-164,1004,81),yt(-.93,.1,-.43),302):vi(te,me,yt(210,779,56),yt(.7,-.61,-.44),312));let Os=ht*(35+Z*67+Et*22)-wi*1e3,Ln=0,Dn=0,Ai=0;if(k){let Ue=(Y+(ht>0?0:.5))%1,Bs=Ue<se?0:(Ue-se)/(1-se),zs=B(Bs*Math.PI)**2;Os=ht*22-wi*1e3,Ln=Ds*(Ue<se?1-2*Ue/se:2*at(0,1,Bs)-1),Dn=zs*(109+166*z)*k,Ai=zs*(.331+.59*z)*k}else Z?(Ln=32*ht,Dn=47*Pe(Math.max(0,-ht*B(st)),2),Ai=Dn*.005):Et&&(Ln=ht*65);if(Ir(Rt,Os,Fs,Ln,Dn,Ai),C&&(Ir(Rt,ht*36,380,382),Ei.rotation.set(.042,-ht*.82,.023*Ct),vi(te,me,yt(ht*124,1011,318),yt(ht*.1,-1,-.74))),T!=null&&c.value.setComponent(ht>0?1:0,C?0:-Yr.rotation.x*(e.style===3?1.96:1.28)),U){Ei.rotation.set(.06,-.27*ht,ht>0?-.19:.135*B(pt*2));let Ue=ht>0?yt(490+36*B(st),-19,48):yt(28,51*B(pt*2),99+9*B(pt*2));Ue.applyQuaternion(S.quaternion).add(S.position),vi(te,me,Ue,ht>0?yt(.45,-1,-.31):yt(-.84,-.24,-.12),ht>0?324:334)}}}return q(0),{root:n,update:q,sample:D,rig:{axis:i,body:s,head:r,bones:y,extensions:w},dispose(){g.skeleton.dispose(),n.traverse(O=>O.geometry?.dispose()),u.dispose(),m.dispose(),h.dispose(),l.dispose(),n.removeFromParent()}}}var bi=(o,t)=>"rncs.character.1/"+encodeURIComponent(o)+"/"+encodeURIComponent(t);function wl(o,t){let e=2166136261;for(let n of bi(o,t))e=Math.imul(e^n.charCodeAt(0),16777619);return Ur(()=>((e=Math.imul(1664525,e)+1013904223)>>>0)/4294967296)}function El(o){if(!o||typeof o!="object"||Array.isArray(o))throw Error("外观缺失");let t={};for(let e of Mi){let n=o[e.key]??Xe[e.key];if(e.type==="color"?!e.options.includes(n):!Number.isInteger(n)||n<0||n>(e.type==="range"?100:e.options.length-1))throw Error("invalid "+e.key);t[e.key]=n}return t}function Br(o,t,e){try{let n=JSON.parse(localStorage.getItem(bi(o,t)));if(n?.world===o&&n.id===t&&typeof n.name=="string")return{...n,look:El(n.look)}}catch{}return{world:o,id:t,name:t,look:br(wl(o,t),e)}}var Gr=ea(Vr(),1),qe=new Map;function Cl(o){let t=Math.abs(o.x)+Math.abs(o.y)+Math.abs(o.z)||1,e=o.x/t,n=o.y/t;return o.z<0&&([e,n]=[(1-Math.abs(n))*(e<0?-1:1),(1-Math.abs(e))*(n<0?-1:1)]),Math.round((e+1)*2047.5)*4096+Math.round((n+1)*2047.5)}function Hr(o,t,e,n){o.sample(t,e),o.root.updateMatrixWorld(!0);let i=[],s=new R,r=new R,a=new rt,c=new mt;o.root.traverseVisible(u=>{if(!u.isMesh)return;let f=u.geometry,p=f.attributes,d=f.index?.array,_=d?.length??p.position.count,m=n?4:12,T=n?null:u.material.map?.image;T&&(o.face=T);let P=new Float32Array(p.position.count*m);for(let I=0;I<p.position.count;I++){u.getVertexPosition(I,s).applyMatrix4(u.matrixWorld),r.fromBufferAttribute(p.normal,I).transformDirection(u.matrixWorld);let y=I*m;if(s.toArray(P,y),n){P[y+3]=Cl(r);continue}r.toArray(P,y+3),a.fromBufferAttribute(p.color,I).convertLinearToSRGB(),T&&p.uv&&(c.fromBufferAttribute(p.uv,I),P[y+9]=10,P[y+10]=c.x,P[y+11]=1-c.y),a.toArray(P,y+6)}let v=new Float32Array(_*m);for(let I=0;I<_;I++){let y=(d?d[I]:I)*m;for(let w=0;w<m;w++)v[I*m+w]=P[y+w]}i.push(v)});let l=new Float32Array(i.reduce((u,f)=>u+f.length,0)),h=0;for(let u of i)l.set(u,h),h+=u.length;if(!h||h%(n?12:36)||!l.every(Number.isFinite))throw Error("Invalid character mesh");return l}function Wr(o,t,e,n){let i=bi(o,t),s=qe.get(i);if(s||(qe.size>=8&&qe.delete(qe.keys().next().value),s={profile:Br(o,t,(0,Gr.roots)(n,t)),models:[]},qe.set(i,s)),!s.models[e]){let r=Or(s.profile.look,e);try{let a=Hr(r,0,"idle",!1),l=(r.rig.legs?Array.from({length:12},(h,u)=>u*.1):[.3,.9]).map(h=>Hr(r,h,"walk",!0));if(l.some(h=>h.length*3!==a.length))throw Error("Rig topology mismatch");s.models[e]={frame:a,steps:l,face:r.face,name:s.profile.name}}finally{r.dispose()}}return s.models[e]}addEventListener("storage",o=>{o.key?qe.delete(o.key):qe.clear()});function Rl(o,t,e){if(!t.manifest?.id||!e.habitat?.routes)return o;let n=o.agent,i=o.lod===0?1:2,{frame:s,steps:r,face:a,name:c}=Wr(t.manifest.id,n.id,i,t.manifest),l={x:o.x,z:o.z,y:e.floor(o.x,o.z)+.12,yaw:0};if(n.destination){let h=e.habitat,u=h.places.findIndex(m=>m.stock===n.home),f=h.places.findIndex(m=>m.stock===n.destination),p=h.routes[u][f],d=p.findIndex(m=>m.x===l.x&&m.z===l.z),_=p[d+(n.returning?-1:1)]||p.at(-2);l.yaw=Math.atan2(_.x-l.x,_.z-l.z)}return Object.assign(o,l,{name:c,face:a,frame:s,scale:1,amplitude:0,characterLOD:i}),n.destination&&r.length>2?o.poseAt=h=>{let u=(h%1.2+1.2)%1.2*r.length/1.2,f=Math.floor(u)%r.length,p=(f+1)%r.length;return{frame:s,placement:l,streams:[r[f],r[f],r[p]],weights:[0,u-Math.floor(u),1]}}:n.destination&&(o.poseAt=h=>({frame:s,placement:l,streams:[r[0],r[1],r[0]],weights:[0,(1+Math.sin(h*5.236))*.5,1]})),o}window.RNCSCharacters={attach:Rl,resolve:Wr};})();
