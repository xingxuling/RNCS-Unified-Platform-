/* RNCS regional terrain. All coordinates at a border refer to the same
   world-space sample. A region seed selects its ecology and authored scenery;
   the regional terrain uses the expedition seed, including at border vertices. */
(function install(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.RNCSRegions = api;
})(globalThis, function makeRegions() {
  'use strict';
  const SIZE = 180;
  const HALF = SIZE / 2;
  const LIMIT = 32767;
  const directions = Object.freeze({
    north: [0,-1], east: [1,0], south: [0,1], west: [-1,0]
  });
  const themes = new Set(['cultivation','orbital']);
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  const lerp = (a,b,t) => a+(b-a)*t;
  const smooth = t => t*t*t*(t*(t*6-15)+10);

  function verifyCoord(x) {
    if (!Number.isSafeInteger(x) || Math.abs(x)>LIMIT) throw new RangeError('Regional coordinate out of range');
  }
  function verifySeed(seed) {
    if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff) throw new RangeError('Expected unsigned world seed');
  }
  function settings(seed,theme) {
    verifySeed(seed);
    if(!themes.has(theme)) throw new TypeError('Unknown regional terrain law');
  }
  function mix32(x) {
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return (x^(x>>>16))>>>0;
  }
  function hash(seed,x,z,salt) {
    return mix32(mix32(seed^salt^x)^Math.imul(z,0x27d4eb2d));
  }
  // The supported signed sector pair fits in one word. Each step is invertible
  // modulo 2^32; every sector gets a different seed and (0,0) retains baseSeed.
  function sectorSeed(seed,rx,rz,orbital) {
    const key=(rx&65535)|((rz&65535)<<16);
    const salt=(seed^(orbital?0xb0f53a8d:0x81f352b7))>>>0;
    return (seed^mix32(key^salt)^mix32(salt))>>>0;
  }
  function lattice(seed,x,z,salt) {
    const ix=Math.floor(x), iz=Math.floor(z), u=smooth(x-ix), v=smooth(z-iz);
    const a=lerp(hash(seed,ix,iz,salt),hash(seed,ix+1,iz,salt),u);
    const b=lerp(hash(seed,ix,iz+1,salt),hash(seed,ix+1,iz+1,salt),u);
    return lerp(a,b,v)/0xffffffff;
  }
  function heightAt(seed,orbital,x,z) {
    const basin=lattice(seed,x/260,z/260,0x41);
    const lens=lattice(seed,x/95,z/95,0xa3)-0.5;
    const low=lattice(seed,(x+34*lens)/110,(z-51*lens)/110,0x116);
    const ridge=Math.abs(2*lattice(seed,(x+z*.28)/78,(z-x*.18)/62,0x53)-1);
    const detail=lattice(seed,x/20,z/20,0x31)-.5;
    if(orbital) {
      // Anisotropic striations and narrow fault troughs reuse a shared ridge field.
      const striation=Math.cos((z+x*.38)/9+low*4);
      return (basin-.43)*17+low*6+ridge*3.2-4.6*Math.exp(-10*ridge)+.4*striation+detail*.55;
    }
    // Fold the ridge into highland crests; a slow basin field brings neighboring
    // cells to the same water line independently of the order they were loaded.
    return (basin-.48)*19+(low-.27)*5+ridge*ridge*(2+4*low)+detail*.75;
  }
  function height(region,localX,localZ) {
    if (!Number.isFinite(localX) || !Number.isFinite(localZ)) throw new RangeError('Non-finite sampling position');
    const x=region.rx*SIZE+localX,z=region.rz*SIZE+localZ;
    const orb=region.theme==='orbital';
    const source=heightAt(region.baseSeed,orb,x,z);
    // A seven-world-unit coupling length on a continuous scalar surface. The
    // shared kernel's loss of total mass is removed before mixing shape.
    let transported=0;
    const transport=region.transport;
    if(transport?.length) {
      for(const t of transport) {
        const v=t.dx===0 && t.dy===0?source:heightAt(region.baseSeed,orb,x-7*t.dx,z-7*t.dy);
        transported+=t.weight*v;
      }
    } else transported=source;
    const amplitude=.38+1.24*(region.scene?.relief??.5);
    return (source*.42+transported*.58)*amplitude;
  }
  function bindLaw(region,law,scene=region.scene) {
    const normalized={};
    for(const k of ['relief','vegetation','settlement']) {
      const v=scene?.[k]??.5;
      if (!Number.isFinite(v) || v<0 || v>1) throw new RangeError('Invalid regional '+k);
      normalized[k]=v;
    }
    const taps=law?.taps;
    let transport=region.transport;
    if(taps!==undefined) {
      if (!Array.isArray(taps)||taps.some(t=>!t || !Number.isInteger(t.dx)||!Number.isInteger(t.dy)||
          !Number.isFinite(t.weight)||t.weight<0)) throw new TypeError('Invalid regional transport taps');
      const sum=taps.reduce((s,t)=>s+t.weight,0);
      transport=sum>0?taps.map(t=>({dx:t.dx,dy:t.dy,weight:t.weight/sum})):[];
    }
    return {...region,scene:normalized,transport:transport??[]};
  }
  function describe(seed,theme,rx=0,rz=0,manifest) {
    settings(seed,theme);verifyCoord(rx);verifyCoord(rz);
    const orbital=theme==='orbital';
    const cellSeed=sectorSeed(seed,rx,rz,orbital);
    const x=rx*SIZE,z=rz*SIZE,h=heightAt(seed,orbital,x,z),wet=lattice(seed,x/280,z/280,0xa40);
    const zone=orbital?(h>10?'高台':h<2?'裂盆':wet>.6?'晶原':'风蚀带'):
      (h>10?'山脊':h<2?'水泽':wet>.6?'林谷':'丘陵');
    const first=orbital?['曜尘','玄硅','寒星','极光','霜蚀','重环','白矮','远磁']:
      ['澄云','浮岚','九涧','松影','明溪','连山','青珩','照雪'];
    const name=(rx===0&&rz===0)?(orbital?'星潮中枢':'镜澜中庭'):first[(cellSeed>>>5)%first.length]+zone;
    const gates=Object.entries(directions).map(([direction,[dx,dz]])=>({direction,x:78*dx,z:78*dz}));
    return bindLaw({version:1,key:rx+','+rz,rx,rz,seed:cellSeed,baseSeed:seed,theme,name,biome:zone,
      extent:HALF,gates},manifest?.law,manifest?.scene);
  }
  function neighbor(rx,rz,direction) {
    verifyCoord(rx);verifyCoord(rz);
    if (!Object.hasOwn(directions,direction)) throw new RangeError('Unknown region direction');
    const [dx,dz]=directions[direction], sx=rx+dx, sz=rz+dz;
    verifyCoord(sx);verifyCoord(sz);
    return {rx:sx,rz:sz,key:sx+','+sz,entry:{x:dx===0?0:-78*dx,z:dz===0?0:-78*dz}};
  }
  // Blend presentations to their shared global terrain at the sector border.
  // It is still the caller's choice whether to travel by waygate or load edges.
  function blendHeight(region,x,z,scenicHeight,interiorMix=0) {
    const edgeDistance=HALF-Math.max(Math.abs(x),Math.abs(z));
    const edgeMix=smooth(clamp(1-edgeDistance/18,0,1));
    const ratio=lerp(clamp(interiorMix,0,1),1,edgeMix);
    const target=height(region,x,z);
    return edgeDistance<=0?target:lerp(scenicHeight,target,ratio);
  }
  function fieldCell(world,x,z) {
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isInteger(world.size)||world.size<1 ||
        world.field?.length!==world.size*world.size)throw new RangeError('Invalid regional transfer cell');
    const gx=clamp(Math.floor((x/SIZE+.5)*world.size),0,world.size-1);
    const gz=clamp(Math.floor((z/SIZE+.5)*world.size),0,world.size-1);
    return {x:gx,z:gz,index:gx+gz*world.size};
  }
  // Travel opens one directional contact between two existing field cells.
  // The source law fixes what fraction travels. No integrated world time elapses
  // during the exchange. The two independent intra-region simulations resume later.
  function transfer(from,to,x,z,entry,direction) {
    if(from===to||!Object.hasOwn(directions,direction)) throw new RangeError('Invalid regional contact');
    const sourceCell=fieldCell(from,x,z),targetCell=fieldCell(to,entry.x,entry.z);
    const [dx,dz]=directions[direction];
    const taps=from.engine.taps;
    let retained=0,outward=0;
    for(const t of taps) {
      if(!Number.isFinite(t.weight)||t.weight<0)throw new RangeError('Invalid source transport law');
      retained+=t.weight;
      if(t.dx*dx+t.dy*dz>0)outward+=t.weight;
    }
    const fraction=retained?outward/retained:0;
    const before=from.field[sourceCell.index],previous=to.field[targetCell.index];
    if(!Number.isFinite(before)||before<0||!Number.isFinite(previous)||previous<0)
      throw new RangeError('Regional exchange requires a nonnegative field');
    const amount=before*fraction;
    const after=previous+amount;
    if(!Number.isFinite(after))throw new RangeError('Regional target overflow');
    from.field[sourceCell.index]=before-amount;
    to.field[targetCell.index]=after;
    return {direction,sourceCell,targetCell,fraction,amount,sourceBefore:before,sourceAfter:before-amount,
      targetBefore:previous,targetAfter:after};
  }
  return Object.freeze({version:1,SIZE,HALF,LIMIT,describe,bindLaw,height,blendHeight,neighbor,transfer});
});
