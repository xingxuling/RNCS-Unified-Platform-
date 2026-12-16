export const neutral={eyeKind:0,noseKind:0,lipKind:0,featureMix:85,upperThird:50,midThird:50,lowerThird:50,fiveEyes:50,foreheadZ:50,peakZ:50}
export const styles=[[3, 2, 3], [2, 2, 2], [7, 3, 4], [6, 4, 1], [4, 2, 3], [5, 1, 2], [1, 4, 1], [8, 3, 4], [3, 2, 3], [9, 3, 2], [5, 1, 3], [7, 2, 2], [1, 1, 1]]
// Upper and lower lid control points, temporal corner, extension and socket tilt.
const lids=[
 [0,-18,-15,8,-20,21,-8,25,1,17,8,-1,21,-20,7,0,0],
 [0,-14,-9,6,-12,24,-12,21,-5,18,3,2,12,-16,6,12,10],
 [0,-15,-20,12,-17,22,-6,23,4,15,10,1,17,-18,5,3,6],
 [0,-15,-18,10,-21,21,-5,23,4,14,10,-3,20,-18,7,0,1],
 [0,-12,-15,7,-15,23,-10,23,-2,16,6,-1,15,-21,6,7,7],
 [0,-12,-13,9,-12,23,-6,19,1,12,5,-3,12,-18,5,10,4],
 [0,-14,-9,9,-12,24,-5,19,1,13,4,-1,11,-16,6,14,1],
 [0,-21,-19,12,-24,20,-5,24,4,14,12,0,24,-19,9,-12,0],
 [0,-17,-19,10,-17,22,0,21,6,16,10,0,18,-19,7,2,-17],
 [0,-10,-14,10,-13,24,-14,21,-6,18,6,1,19,-17,7,5,16]
]
const nose=[[0,0,0,0],[17,4,-10,-3],[-10,14,-8,15],[-8,-6,24,-6],[22,2,5,-10]]
const lips=[[0,0,0],[12,-22,-3],[-15,15,12],[1,26,-2],[18,5,19]]
export function features(input){
 const o={...neutral,...input,_faceResolved:true},t=o.featureMix/100
 const unit=k=>(o[k]-50)/50
 const bump=(k,v)=>{const old=o[k];o[k]+=v*Math.min(1,(v>0?100-old:old)/32)}
 const [a,b,c]=['upperThird','midThird','lowerThird'].map(k=>1+.13*unit(k))
 const v=(3*a/(a+b+c)-1),w=1-3*c/(a+b+c)
 bump('eyeLevel',-190*v);bump('brow',-43*v);bump('noseY',-175*w);bump('lipY',-104*w)
 bump('gap',29*unit('fiveEyes'));bump('eyes',-13*unit('fiveEyes'))
 const row=lids[o.eyeKind].map((x,i)=>lids[0][i]+t*(x-lids[0][i]))
 bump('canthus',row[15]);bump('tilt',row[16])
 if(o.eyeKind&&t){
   const [,a,b,c,d,x,y,l,m,r,h,u,p,k,j]=row
   o.lid={top:'M-23 3 C'+[a,b,c,d,x,y].join(' '),base:' Q'+[l,m,r,h].join(' ')+' Q'+[u,p,k,j].join(' '),x,y}
   o.lid.depth=Math.max(.6,Math.min(1.17,(p-d)/41))
 }
 for(const [arr,keys] of [[nose[o.noseKind],['bridge','nose','noseWidth','noseY']],[lips[o.lipKind],['lips','lipHeight','smile']]])keys.forEach((k,i)=>bump(k,t*arr[i]))
 o.crestOffset=unit('foreheadZ')*6;o.zygoma=unit('peakZ')*5
 o.nasalCurve=[0,1,-1,-.5,2.9][o.noseKind]*t
 o.cupid=[0,-.3,2,1,.1][o.lipKind]*t
 return o
}
