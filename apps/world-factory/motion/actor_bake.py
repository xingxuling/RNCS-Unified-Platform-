"""Bake glTF skin animation into compact, reusable pose atlases for the RNCS renderer.

Inputs are editable FBX donors converted to GLB using FBX2glTF 0.9.7.
The profile manifest selects costume, palette, clips and budgets independently of world rules.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import struct

import numpy as np
from scipy.spatial.transform import Rotation


def compact(values, typ):
    return base64.b64encode(np.asarray(values, dtype=typ).tobytes()).decode("ascii")


class Asset:
    def __init__(self, path):
        raw = path.read_bytes()
        magic, version, length, json_len = struct.unpack_from("<4sIII",raw)
        if magic != b"glTF" or version != 2 or length != len(raw):
            raise ValueError("Input is not GLB 2")
        self.spec = json.loads(raw[20:20+json_len])
        self.binary = memoryview(raw)[28+json_len:]
        self.cache = {}
        self.nodes = self.spec["nodes"]

    def read(self, accessor):
        if accessor in self.cache:
            return self.cache[accessor]
        a = self.spec["accessors"][accessor]
        v = self.spec["bufferViews"][a["bufferView"]]
        size = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}[a["type"]]
        dtype = np.dtype({5121:"u1",5123:"<u2",5125:"<u4",5126:"<f4"}[a["componentType"]])
        stride = v.get("byteStride", size*dtype.itemsize)
        start = v.get("byteOffset",0) + a.get("byteOffset",0)
        arr = np.ndarray((a["count"],size),dtype,self.binary,start,strides=(stride,dtype.itemsize))
        self.cache[accessor]=arr
        return arr

    def globals(self, animation, t):
        changes = {}
        if animation:
            for channel in animation["channels"]:
                sampler = animation["samplers"][channel["sampler"]]
                keys = self.read(sampler["input"])[:,0]
                values = self.read(sampler["output"])
                hi = min(int(np.searchsorted(keys,t,side="right")),len(keys)-1)
                lo = max(0,hi-1)
                dt=keys[hi]-keys[lo]
                w = float(np.clip((t-keys[lo])/dt,0,1)) if dt else 0
                prop=channel["target"]["path"]
                va=values[lo].astype(float); vb=values[hi].astype(float)
                if sampler.get("interpolation","LINEAR") == "STEP":
                    w=0
                elif sampler.get("interpolation","LINEAR") != "LINEAR":
                    raise ValueError("Unsupported curve")
                if prop=="rotation":
                    if np.dot(va,vb)<0: vb=-vb
                    cosine=np.clip(np.dot(va,vb),-1,1)
                    if cosine<.9995:
                        theta=np.arccos(cosine)
                        value=(np.sin((1-w)*theta)*va + np.sin(w*theta)*vb)/np.sin(theta)
                    else: value=va*(1-w)+vb*w
                else: value=va*(1-w)+vb*w
                changes[(channel["target"]["node"],prop)]=value
        globals_=[None]*len(self.nodes)
        def walk(i,parent):
            node=self.nodes[i]
            if "matrix" in node:
                local=np.reshape(node["matrix"],(4,4),order="F")
            else:
                def param(key,default):
                    return changes.get((i,key),node.get(key,default))
                local=np.eye(4)
                local[:3,:3]=Rotation.from_quat(param("rotation",[0,0,0,1])).as_matrix() * param("scale",[1,1,1])
                local[:3,3]=param("translation",[0,0,0])
            globals_[i]=parent@local
            for child in node.get("children",[]): walk(child,globals_[i])
        for root in self.spec["scenes"][self.spec.get("scene",0)]["nodes"]:walk(root,np.eye(4))
        return globals_


def skin_parts(asset):
    out=[]
    for node in asset.nodes:
        if "mesh" not in node or "skin" not in node:continue
        skin=asset.spec["skins"][node["skin"]]
        binds=asset.read(skin["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1)
        for p in asset.spec["meshes"][node["mesh"]]["primitives"]:
            a=p["attributes"]
            pos=asset.read(a["POSITION"])
            joints=asset.read(a["JOINTS_0"]).astype(int)
            weight=asset.read(a["WEIGHTS_0"]).astype(float)
            weight/=np.maximum(weight.sum(axis=1,keepdims=True),1e-10)
            xyz1=np.column_stack((pos,np.ones(len(pos))))
            out.append(dict(joints=joints,weight=weight,xyz1=xyz1,jointNodes=skin["joints"],binds=binds,
                            tri=asset.read(p["indices"]).reshape(-1,3),material=p["material"]))
    return out


def pose(part,global_):
    transforms=np.array([global_[i] for i in part["jointNodes"]])@part["binds"]
    weighted=np.einsum("ns,nsij->nij",part["weight"],transforms[part["joints"]])
    return np.einsum("nij,nj->ni",weighted[:,:3,:],part["xyz1"])*[-1,1,-1]


def bake(path,config):
    asset=Asset(path)
    parts=skin_parts(asset)
    if not parts: raise ValueError("No skinned meshes in "+str(path))
    bind=[pose(p,asset.globals(None,0)) for p in parts]
    mins=np.min(np.vstack(bind),axis=0);maxs=np.max(np.vstack(bind),axis=0)
    scale=1.8/(maxs[1]-mins[1])
    center=np.array([(mins[0]+maxs[0])*.5,mins[1],(mins[2]+maxs[2])*.5])
    # Collapse only within a material and dominant bone in the bind pose.
    # Rendered frames share the resulting indices and per-corner material colors.
    # Pose coordinates are averaged in world space after actual four-bone skinning.
    offset=0;triangles=[];colors=[];clusters=[]
    for part,original in zip(parts,bind):
        coords=np.rint((original-center)*scale/config["cell"]).astype(np.int32)
        keys=np.column_stack([coords,part["joints"][np.arange(len(coords)),part["weight"].argmax(axis=1)]])
        _,labels=np.unique(keys,axis=0,return_inverse=True)
        triangles0=labels[part["tri"]]
        valid=(triangles0[:,0]!=triangles0[:,1])&(triangles0[:,1]!=triangles0[:,2])&(triangles0[:,2]!=triangles0[:,0])
        tris=triangles0[valid]
        _,unique=np.unique(np.sort(tris,axis=1),axis=0,return_index=True)
        tris=tris[np.sort(unique)]
        used,inverse=np.unique(tris,return_inverse=True)
        clusters.append((labels,used))
        triangles.append(inverse.reshape(-1,3)+offset)
        mat=asset.spec["materials"][part["material"]]
        factor=mat.get("pbrMetallicRoughness",{}).get("baseColorFactor",[.5,.5,.5,1])[:3]
        default=np.power(np.array(factor),1/2.2)*255
        colors.extend([config["palette"].get(mat.get("name",""),default)]*len(tris))
        offset+=len(used)
    idx=np.vstack(triangles)
    if offset>65535:raise ValueError("Index budget exceeded")
    out={"name":config["id"],"positions":{},"indices":compact(idx,"<u2"),"colors":compact(colors,"u1")}
    receipt={"profile":config["id"],"source":path.name,"glbSha256":hashlib.sha256(path.read_bytes()).hexdigest(),
             "sourceTriangles":sum(len(p["tri"]) for p in parts),"triangles":len(idx),"vertices":offset,
             "rigJoints":len(asset.spec["skins"][0]["joints"]),"clusterCellMetres":config["cell"],"clips":{}}
    for kind,clip_name in config["clips"].items():
        clip=next(a for a in asset.spec["animations"] if a["name"].split("|")[-1]==clip_name)
        bounds=[asset.read(s["input"])[:,0] for s in clip["samplers"]]
        start=min(float(times[0]) for times in bounds);end=max(float(times[-1]) for times in bounds)
        seq=[];nframes=config["frames"]
        for t in np.linspace(start,end,nframes,endpoint=False):
            transforms=asset.globals(clip,t)
            pieces=[]
            for part,(labels,used) in zip(parts,clusters):
                deformed=(pose(part,transforms)-center)*scale
                sums=np.zeros((labels.max()+1,3))
                np.add.at(sums,labels,deformed)
                sums/=np.bincount(labels)[:,None]
                pieces.append(sums[used])
            xyz=np.vstack(pieces);seq.append(xyz)
        poses=np.stack(seq);step=8192
        if np.max(np.abs(poses))*step>=32767:raise ValueError("Pose out of quantization bounds")
        packed=np.rint(poses*step).astype("<i2")
        out["positions"][kind]=[compact(arr,"<i2") for arr in packed]
        receipt["clips"][kind]={"source":clip["name"],"sourceDurationSeconds":end-start,"sampleCount":len(seq),
            "maxMarkerTravelMetres":float(np.max(np.linalg.norm(poses-poses[0],axis=2))),
            "yRange":[float(poses[:,:,1].min()),float(poses[:,:,1].max())],
            "peakQuantizationError":float(np.max(np.abs(packed/step-poses)))}
    return out,receipt


if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("gltf_dir",type=Path);ap.add_argument("out",type=Path);args=ap.parse_args()
    here=Path(__file__).parent
    configs=json.loads((here/"actor_profiles.json").read_text())
    models=[];receipts=[]
    for cfg in configs:
        model,record=bake(args.gltf_dir/cfg["file"],cfg)
        models.append(model);receipts.append(record)
    args.out.parent.mkdir(exist_ok=True,parents=True)
    js=(here/"actor-runtime.js").read_text().replace("/*__MODELS__*/[]",json.dumps(models,separators=(",",":")))
    args.out.write_text(js,encoding="utf-8")
    (here/"actor-receipt.json").write_text(json.dumps({"profiles":receipts,"bundleBytes":args.out.stat().st_size,
        "sha256":hashlib.sha256(args.out.read_bytes()).hexdigest()},indent=2),encoding="utf-8")
