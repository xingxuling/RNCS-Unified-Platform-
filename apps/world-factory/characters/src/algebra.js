export const families=['原生','潮鳍','枝角'],cultures=['山居','河港','商埠'],jobs=['巡路','驿使','仓守']
export const scaleOf=o=>1+(o.stature-50)*.002
export const widthOf=o=>1+(o.breadth-50)*.002
export function dimensions(o){
 return {height:1635*scaleOf(o),span:(342+48*o.body)*widthOf(o)*(1+((o.shoulder??50)-50)*.0032)}
}
// Invert two rest-pose joint distances on a finite lattice. Body template stays locked.
export function inverse(look,height,span){
 if(!Number.isFinite(height)||!Number.isFinite(span)||height<=0||span<=0)throw Error('Invalid dimensions')
 let best
 for(let stature=0;stature<=100;stature++)for(let breadth=0;breadth<=100;breadth++){
  const d=dimensions({stature,breadth,body:look.body,shoulder:look.shoulder})
  const loss=(d.height-height)**2+(d.span-span)**2
  if(!best||loss<best.loss)best={loss,stature,breadth,actual:d}
 }
 return best
}
export function express(base,root){
 if(!root)return base
 const {lineage,culture,vocation}=root
 const palette=[['#496d60','#aad8bd'],['#118e90','#afefff'],['#7551a0','#ffcd78']][culture]
 const [style,jewel,stride]=[[5,4,76],[4,6,92],[1,3,36]][vocation]
 return {...base,form:root.form??base.form,lineage,culture,vocation,accent:palette[0],trim:palette[1],style,jewel,stride,
  irisGem:[0,1,1][lineage],tilt:[50,64,43][lineage],crest:lineage===1?72:57}
}
