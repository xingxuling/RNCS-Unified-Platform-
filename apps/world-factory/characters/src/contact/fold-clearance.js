// Projecting the valleys of a buried fold individually crushes the folds
// and can leave the edges between two projected vertices under the skin.
// Move the surrounding patch by a common outward displacement first.
// Spatial neighbours include the two copies of a sewn or UV seam.
const reach=.04
export const foldDepth=.012
const key=(x,y,z)=>Math.floor(x/reach)*1048576+Math.floor(y/reach)*1024+Math.floor(z/reach)
const offsets=[]
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)offsets.push(i*1048576+j*1024+k)

export function foldClearance(){
  const grid=new Map()
  function support(x,y,z,tree,depth){
    const id=key(x,y,z)
    let cell=grid.get(id)
    if(!cell)grid.set(id,cell=[])
    // Fade in gradually so a small motion never snaps an entire fold.
    const influence=Math.min(1,(depth-foldDepth)/foldDepth)
    cell.push({x,y,z,nx:tree.nx,ny:tree.ny,nz:tree.nz,depth:depth*influence})
  }
  function apply(tree,source,out,clearance,contacts){
    for(let i=0;i<source.length;i+=3){
      const x=source[i],y=source[i+1],z=source[i+2],id=key(x,y,z)
      let amount=0,nx=0,ny=0,nz=0
      for(const offset of offsets){
        const cell=grid.get(id+offset)
        if(!cell)continue
        for(const a of cell){
          const dx=x-a.x,dy=y-a.y,dz=z-a.z
          const f=1-(dx*dx+dy*dy+dz*dz)/(reach*reach)
          if(f<=0)continue
          const lift=f*a.depth,w=lift*lift*a.depth
          nx+=w*a.nx;ny+=w*a.ny;nz+=w*a.nz
          amount=Math.max(amount,lift)
        }
      }
      const length=Math.sqrt(nx*nx+ny*ny+nz*nz)
      if(!length)continue
      const gain=amount/length
      let a=x+nx*gain,b=y+ny*gain,c=z+nz*gain
      // A blend of neighbouring normals may still miss a curved surface.
      // Recheck after crossing a crease where the nearest face changes.
      for(let step=0;step<3;step++){
        if(!tree.closest(a,b,c,Infinity,null))break
        const gap=tree.dx*tree.nx+tree.dy*tree.ny+tree.dz*tree.nz
        if(gap>=clearance-.00001)break
        const d=clearance-gap
        a+=d*tree.nx;b+=d*tree.ny;c+=d*tree.nz
      }
      // Body edits must follow the final support, even when it lies on
      // a different triangle from the original buried point.
      if(contacts&&tree.face>=0){
        contacts[i]=tree.face;contacts[i+1]=tree.u;contacts[i+2]=tree.v
      }
      out[i]=a;out[i+1]=b;out[i+2]=c
    }
  }
  return {support,apply}
}
