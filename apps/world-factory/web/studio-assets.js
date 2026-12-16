// Shared declarative contract for the scene compiler, Studio inspector and spatial projection.
(function(root){
 const range=(label,min,max,step,value)=>({label,min,max,step,value})
 const types={
   hall:['楼阁','建筑'],gate:['坊门','建筑'],tower:['宝塔','建筑'],bridge:['拱桥','建筑'],station:['观测站','建筑'],
   pine:['青松','植被'],sakura:['樱树','植被'],lamp:['石灯','灯具'],
   inn:['驿馆','建筑',{width:range('面宽',10,18,.5,14),depth:range('进深',10,18,.5,12)}],
   island:['环岛','滨水',{radius:range('半径',2,16,.1,6),rise:range('岸高',.4,5,.1,1.5)}],
   wheel:['摩天轮','滨水',{radius:range('半径',1,9,.1,4),speed:range('弧度 / 秒',-.8,.8,.01,.18)}],
   beacon:['灯塔','滨水',{rise:range('塔高',3,20,.1,8)}],
   highrise:['星塔','建筑',{rise:range('楼高',4,30,.1,12),radius:range('半径',.6,4,.1,1.6)}]
 }
 for(const [kind,label] of Object.entries({home:'住宅',school:'学校',mall:'商场',hospital:'医院',office:'办公楼'})){
   types[kind]=[label,'建筑',types.inn[2]]
 }
 function fields(kind){
   if(!Object.hasOwn(types,kind))throw Error('Studio 数据无效 · 资产')
   return types[kind][2]||{}
 }
 function normalize(kind,source){
   const out={}
   for(const [key,f] of Object.entries(fields(kind))){
     const v=source[key]===undefined?f.value:source[key]
     if(!Number.isFinite(v)||v<f.min||v>f.max)throw Error('Studio 数据无效 · '+f.label)
     out[key]=v
   }
   return out
 }
 function bounds(o){
   const {radius:r,rise:h}=normalize(o.kind,o)
   switch(o.kind){
     case 'home':case 'school':case 'mall':case 'hospital':case 'office':case 'inn':return [Math.hypot(o.width??14,o.depth??12)/2+1.3,o.levels*4.6+1.5]
     case 'island':return [r+.1,h+.1]
     case 'wheel':return [r+.6,2*r+1.6]
     case 'beacon':return [1.5,h+1.6]
     case 'highrise':return [r*1.2,h+2]
   }
 }
 const api={limit:256,types,fields,normalize,bounds}
 if(typeof module==='object'&&module.exports)module.exports=api
 else root.RNCSAssets=api
})(globalThis)
