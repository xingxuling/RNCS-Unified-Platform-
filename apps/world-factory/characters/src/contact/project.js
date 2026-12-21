// Extracted from stretch-fit.js for isolation. See LICENSE.
// Modified for TaoWind PMC trial. Original license in LICENSE
import {lift,capture} from './gates.js'
import {foldClearance,foldDepth} from './fold-clearance.js'
export function project(tree,p,contacts,clearance=.002){
  const radius=.032,limit=contacts?Infinity:radius
  let out,folds
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    // Only a confirmed interior can override the normal capture radius.
    let inside=false
    if(!tree.closest(x,y,z,limit,null)){
      inside=tree.encloses?.(x,y,z)
      if(!inside||!tree.closest(x,y,z,Infinity,null))continue
    }
    if(contacts){
      contacts[i]=tree.face;contacts[i+1]=tree.u;contacts[i+2]=tree.v
    }
    const gap=tree.dx*tree.nx+tree.dy*tree.ny+tree.dz*tree.nz
    if(gap>=clearance)continue
    const d=lift(gap,clearance)
    const far=tree.dx*tree.dx+tree.dy*tree.dy+tree.dz*tree.dz>=radius*radius
    if(far||d>foldDepth){
      inside||=tree.encloses?.(x,y,z)
      if(!capture(+far,+!!inside))continue
      if(inside&&d>foldDepth){
        folds??=foldClearance()
        folds.support(x,y,z,tree,d)
      }
    }
    out??=p.slice()
    out[i]+=tree.nx*d;out[i+1]+=tree.ny*d;out[i+2]+=tree.nz*d
  }
  folds?.apply(tree,p,out,clearance,contacts)
  if(out)p.set(out)
}


