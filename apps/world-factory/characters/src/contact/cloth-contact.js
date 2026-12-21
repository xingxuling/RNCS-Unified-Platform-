// Refittable triangle tree. Build in the posed frame, keep source indices and
// draw order intact. Shared by body contact and lower layers.
const {min,max,sqrt}=Math
const trees=new WeakMap()

function treeFor(surface){
  let tree=trees.get(surface)
  const {positions:p,indices:t}=surface
  if(tree?.triangles===t&&tree.positions===p&&tree.count===t.length)return tree
  const n=t.length/3,order=new Uint32Array(n)
  for(let i=0;i<n;i++)order[i]=3*i
  const left=new Int32Array(2*n+1),right=new Int32Array(2*n+1),bounds=new Float32Array(12*n+6)
  let count=0
  function fit(node,start,end){
    const off=6*node
    let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x
    for(let i=start;i<end;i++){
      const f=order[i],a=t[f]*3,b=t[f+1]*3,c=t[f+2]*3
      x=min(x,p[a],p[b],p[c]);y=min(y,p[a+1],p[b+1],p[c+1]);z=min(z,p[a+2],p[b+2],p[c+2])
      X=max(X,p[a],p[b],p[c]);Y=max(Y,p[a+1],p[b+1],p[c+1]);Z=max(Z,p[a+2],p[b+2],p[c+2])
    }
    bounds[off]=x;bounds[off+1]=y;bounds[off+2]=z
    bounds[off+3]=X;bounds[off+4]=Y;bounds[off+5]=Z
  }
  function build(start,end,depth){
    const node=count++,off=6*node
    fit(node,start,end)
    if(end-start<=6){
      left[node]=-start;right[node]=end
      return node
    }
    const dx=bounds[off+3]-bounds[off],dy=bounds[off+4]-bounds[off+1],dz=bounds[off+5]-bounds[off+2]
    const axis=dx>=dy&&dx>=dz?0:dy>=dz?1:2
    const pivot=1.5*(bounds[off+axis]+bounds[off+axis+3])
    let split=start
    for(let i=start;i<end;i++){
      const k=order[i]
      if(p[t[k]*3+axis]+p[t[k+1]*3+axis]+p[t[k+2]*3+axis]>=pivot)continue
      order[i]=order[split];order[split++]=k
    }
    if(split===start||split===end||depth>30)split=(start+end)>>>1
    left[node]=build(start,split,depth+1)
    right[node]=build(split,end,depth+1)
    return node
  }
  build(0,n,0)
  const stack=new Uint32Array(64),distances=new Float64Array(64)
  // Several layers can ask for skin contact in the same posed frame.
  // Avoid walking every triangle again when the sampled skin is identical.
  // Compare the values, as the dynamics engine also reuses arrays.
  const previous=surface.skin?p.slice():null
  function merge(node,a,b){
    for(let k=0;k<3;k++){
      bounds[6*node+k]=min(bounds[6*a+k],bounds[6*b+k])
      bounds[6*node+3+k]=max(bounds[6*a+3+k],bounds[6*b+3+k])
    }
  }
  function refitRegion(node,x,y,z,X,Y,Z){
    const off=node*6
    if(bounds[off]>X||bounds[off+1]>Y||bounds[off+2]>Z||
      bounds[off+3]<x||bounds[off+4]<y||bounds[off+5]<z)return
    const a=left[node],b=right[node]
    if(a<=0){fit(node,-a,b);return}
    refitRegion(a,x,y,z,X,Y,Z)
    refitRegion(b,x,y,z,X,Y,Z)
    merge(node,a,b)
  }
  function refit(){
    if(previous){
      // A moving stitch normally affects a small patch of skin. The
      // previous coordinates identify every leaf that can have changed,
      // even when vertices have travelled outside their old bounds.
      let x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x
      for(let i=0;i<p.length;i+=3){
        if(previous[i]===p[i]&&previous[i+1]===p[i+1]&&previous[i+2]===p[i+2])continue
        const a=Math.fround(previous[i]),b=Math.fround(previous[i+1]),c=Math.fround(previous[i+2])
        x=min(x,a);y=min(y,b);z=min(z,c)
        X=max(X,a);Y=max(Y,b);Z=max(Z,c)
        previous[i]=p[i];previous[i+1]=p[i+1];previous[i+2]=p[i+2]
      }
      if(x===Infinity)return
      if(X-x<.5&&Y-y<.5&&Z-z<.5)return refitRegion(0,x,y,z,X,Y,Z)
    }
    for(let node=count-1;node>=0;node--){
      const a=left[node],b=right[node]
      if(a<=0)fit(node,-a,b)
      else merge(node,a,b)
    }
  }
  function distance(node,x,y,z){
    const i=node*6
    const u=max(0,bounds[i]-x,x-bounds[i+3])
    const v=max(0,bounds[i+1]-y,y-bounds[i+4])
    const w=max(0,bounds[i+2]-z,z-bounds[i+5])
    return u*u+v*v+w*w
  }
  // Barycentric closest point, including the three edge and corner regions.
  function closest(x,y,z,limit,exclude){
    let best=limit*limit,top=1
    stack[0]=0;distances[0]=distance(0,x,y,z)
    tree.face=-1
    // Descend the nearer branch directly. Keep the other bound at full
    // precision so a shared edge still resolves to the same triangle.
    search:while(top){
      let node=stack[--top]
      if(distances[top]>=best)continue
      let a=left[node],b=right[node]
      while(a>0){
        const da=distance(a,x,y,z),db=distance(b,x,y,z)
        if(da<db){
          if(da>=best)continue search
          if(db<best){stack[top]=b;distances[top++]=db}
          node=a
        }else{
          if(db>=best)continue search
          if(da<best){stack[top]=a;distances[top++]=da}
          node=b
        }
        a=left[node];b=right[node]
      }
      for(let i=-a;i<b;i++){
        const f=order[i]
        const ia=t[f],ib=t[f+1],ic=t[f+2]
        if(exclude&&(exclude.has(ia)||exclude.has(ib)||exclude.has(ic)))continue
        const j=3*ia,k=3*ib,l=3*ic
        const ax=p[j],ay=p[j+1],az=p[j+2]
        const bx=p[k]-ax,by=p[k+1]-ay,bz=p[k+2]-az
        const cx=p[l]-ax,cy=p[l+1]-ay,cz=p[l+2]-az
        const rx=x-ax,ry=y-ay,rz=z-az
        const d1=bx*rx+by*ry+bz*rz,d2=cx*rx+cy*ry+cz*rz
        const bb=bx*bx+by*by+bz*bz,bc=bx*cx+by*cy+bz*cz,cc=cx*cx+cy*cy+cz*cz
        const d3=d1-bb,d4=d2-bc,d5=d1-bc,d6=d2-cc
        const A=d3*d6-d5*d4,B=d5*d2-d1*d6,C=d1*d4-d3*d2
        let u,v
        if(d1<=0&&d2<=0){u=0;v=0}
        else if(d3>=0&&d4<=d3){u=1;v=0}
        else if(d6>=0&&d5<=d6){u=0;v=1}
        else if(C<=0&&d1>=0&&d3<=0){u=d1/(bb||1);v=0}
        else if(B<=0&&d2>=0&&d6<=0){u=0;v=d2/(cc||1)}
        else if(A<=0&&d4>=d3&&d5>=d6){v=(d4-d3)/((d4-d3)+(d5-d6)||1);u=1-v}
        else {const inv=1/(A+B+C||1);u=B*inv;v=C*inv}
        const X=rx-bx*u-cx*v,Y=ry-by*u-cy*v,Z=rz-bz*u-cz*v
        const dd=X*X+Y*Y+Z*Z
        if(dd>=best)continue
        const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx
        const len=sqrt(nx*nx+ny*ny+nz*nz)
        if(len<1e-14)continue
        best=dd;tree.face=f;tree.u=u;tree.v=v
        tree.nx=nx/len;tree.ny=ny/len;tree.nz=nz/len
        tree.dx=X;tree.dy=Y;tree.dz=Z
      }
    }
    return tree.face!==-1
  }
  // A negative distance to the closest face is ambiguous near an open
  // edge or between limbs. A buried sample must see an outward-facing
  // exit in both directions. Use the nearest intersection on each side
  // and the existing BVH, independent of triangle order or shared edges.
  function encloses(x,y,z){
    if(z<=bounds[2]||z>=bounds[5])return false
    let lo=-Infinity,hi=Infinity,back=false,front=false,top=1
    stack[0]=0
    while(top){
      const node=stack[--top],off=6*node
      if(x<bounds[off]||y<bounds[off+1]||x>bounds[off+3]||y>bounds[off+4]||
        bounds[off+2]>hi||bounds[off+5]<lo)continue
      const a=left[node],b=right[node]
      if(a>0){stack[top++]=a;stack[top++]=b;continue}
      for(let i=-a;i<b;i++){
        const f=order[i],j=3*t[f],k=3*t[f+1],l=3*t[f+2]
        const bx=p[k]-p[j],by=p[k+1]-p[j+1],cx=p[l]-p[j],cy=p[l+1]-p[j+1]
        const nz=bx*cy-by*cx
        if(Math.abs(nz)<1e-15)continue
        const u=((x-p[j])*cy-(y-p[j+1])*cx)/nz
        const v=(bx*(y-p[j+1])-by*(x-p[j]))/nz
        if(u<0||v<0||u+v>1)continue
        const hit=p[j+2]+u*(p[k+2]-p[j+2])+v*(p[l+2]-p[j+2])
        if(hit<z&&hit>lo){lo=hit;back=nz<0}
        if(hit>z&&hit<hi){hi=hit;front=nz>0}
      }
    }
    return back&&front
  }
  // Sweep a stitch from its fitted position through (dx,dy,dz). An entry
  // face stops the motion even if the endpoint has already passed right
  // through a thin limb. Ignore exits through the stitch's own support.
  function sweep(x,y,z,dx,dy,dz,margin,supportNormal){
    tree.slide=0
    const x0=x+min(0,dx),x1=x+max(0,dx),y0=y+min(0,dy),y1=y+max(0,dy),z0=z+min(0,dz),z1=z+max(0,dz)
    let top=1,travel=1
    stack[0]=0
    while(top){
      const node=stack[--top],off=6*node
      if(x1<bounds[off]||y1<bounds[off+1]||z1<bounds[off+2]||
        x0>bounds[off+3]||y0>bounds[off+4]||z0>bounds[off+5])continue
      const a=left[node],b=right[node]
      if(a>0){stack[top++]=a;stack[top++]=b;continue}
      for(let i=-a;i<b;i++){
        const f=order[i],j=3*t[f],k=3*t[f+1],l=3*t[f+2]
        const bx=p[k]-p[j],by=p[k+1]-p[j+1],bz=p[k+2]-p[j+2]
        const cx=p[l]-p[j],cy=p[l+1]-p[j+1],cz=p[l+2]-p[j+2]
        const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx
        const inward=-(nx*dx+ny*dy+nz*dz)
        if(inward<=1e-15)continue
        const rx=x-p[j],ry=y-p[j+1],rz=z-p[j+2]
        const plane=rx*nx+ry*ny+rz*nz
        if(plane<0||plane>inward)continue
        const u=rx*(dy*cz-dz*cy)+ry*(dz*cx-dx*cz)+rz*(dx*cy-dy*cx)
        if(u<0||u>inward)continue
        const v=dx*(ry*bz-rz*by)+dy*(rz*bx-rx*bz)+dz*(rx*by-ry*bx)
        if(v<0||u+v>inward)continue
        const length=sqrt(nx*nx+ny*ny+nz*nz)
        if(supportNormal){
          // A stitch sliding over the same curved surface can cross an
          // adjacent face. Compute the lift needed for this trajectory
          // to clear its plane. Opposing faces still stop the sweep.
          const along=nx*supportNormal.x+ny*supportNormal.y+nz*supportNormal.z
          if(along>.75*length){
            tree.slide=max(tree.slide,(inward-plane+margin*length)/along)
            continue
          }
        }
        travel=min(travel,(plane-margin*length)/inward)
        if(travel<=0)return 0
      }
    }
    return travel
  }
  tree={refit,closest,encloses,sweep,positions:p,triangles:t,count:t.length}
  trees.set(surface,tree)
  return tree
}

// Reuse the same refitted lower-layer BVH for the display pass.
export function layerTree(cloth){return treeFor(cloth)}

const skinCache=new WeakMap()
// Call this once after posing the avatar. Reuse the resulting collider list
// across garments or steps until the next pose. No body buffer is modified.
export function bodyColliders(body,frame){
  const r=frame?.refinement
  const positions=r?.positions??frame?.positions,indices=r?.triangles??body?.triangles
  if(!positions||!indices?.length)return []
  let mesh=skinCache.get(body)
  if(!mesh||mesh.positions!==positions||mesh.indices!==indices){
    mesh={positions,indices,skin:true}
    mesh.tree=treeFor(mesh)
    skinCache.set(body,mesh)
  }else mesh.tree.refit()
  return [mesh]
}

// A grip only touches a bounded part of a posed body. If no other garment
// already needs a full skin tree, keep the same triangle queries local.
// Reserve room both for moving the query and for skin moving into it.
const localSkins=new WeakMap()
const drift=.015
function stillOutside(p,planes,{min:lo,max:hi}){
  if(p.length!==planes.length*3)return false
  // Every excluded triangle had all three corners beyond a common plane.
  // Only recheck that plane. Moving an arm needn't rebuild a calf collider.
  for(let i=0,k=0;i<planes.length;i++,k+=3){
    const mask=planes[i]
    if(mask&1&&p[k+1]>=lo.y||mask&2&&p[k+1]<=hi.y||
       mask&4&&p[k]>=lo.x||mask&8&&p[k]<=hi.x||
       mask&16&&p[k+2]>=lo.z||mask&32&&p[k+2]<=hi.z)return false
  }
  return true
}
export function releaseGripCollider(owner){localSkins.delete(owner)}
export function gripCollider(body,frame,box,owner=body){
  const p=(frame.refinement??frame).positions,t=frame.refinement?.triangles??body.triangles
  if(!t?.length)return
  const shared=skinCache.get(body)
  if(shared?.indices===t&&shared.positions===p){
    shared.tree.refit()
    return shared.tree
  }
  const last=localSkins.get(owner)
  if(last?.index===t&&last.bounds.containsBox(box)&&stillOutside(p,last.planes,box)){
    // The first contact can switch from authored to dynamics buffers
    // without changing the topology or invalidating the neighbourhood.
    last.positions.set(p)
    last.tree?.refit()
    return last.tree
  }
  const bounds=box.clone().expandByScalar(drift)
  const {min:lo,max:hi}=bounds.clone().expandByScalar(drift)
  const ids=[],planes=new Uint8Array(p.length/3)
  for(let j=0;j<t.length;j+=3){
    const a=3*t[j],b=3*t[j+1],c=3*t[j+2]
    const plane=max(p[a+1],p[b+1],p[c+1])<lo.y?1:min(p[a+1],p[b+1],p[c+1])>hi.y?2:
      max(p[a],p[b],p[c])<lo.x?4:min(p[a],p[b],p[c])>hi.x?8:
      max(p[a+2],p[b+2],p[c+2])<lo.z?16:min(p[a+2],p[b+2],p[c+2])>hi.z?32:0
    if(!plane)ids.push(t[j],t[j+1],t[j+2])
    else{
      planes[t[j]]|=plane;planes[t[j+1]]|=plane;planes[t[j+2]]|=plane
    }
  }
  const mesh={bounds,planes,index:t,positions:p.slice(),indices:Uint32Array.from(ids),skin:true}
  if(ids.length)mesh.tree=treeFor(mesh)
  localSkins.set(owner,mesh)
  return mesh.tree
}
