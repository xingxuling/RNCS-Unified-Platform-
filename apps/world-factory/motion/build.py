"""Fit the least number of cyclic pose samples on a fixed grid under explicit error budgets."""
import argparse
import base64
import hashlib
import json
import math
from pathlib import Path
import platform
import time
import numpy as np
from actor_bake import bake

HERE=Path(__file__).resolve().parent
def decode(frames):
    return np.stack([np.frombuffer(base64.b64decode(f),dtype="<i2").reshape(-1,3)/8192.0 for f in frames])

def fit(truth,rms,peak,slots=32):
    """Among paths 0..slots whose pointwise error fits, minimize SSE at each given interval count."""
    times,vertices,_=truth.shape
    if times%slots:raise ValueError("Training grid must contain every candidate knot")
    step=times//slots
    costs={}
    for i in range(slots):
        start=i*step
        for j in range(i+1,slots+1):
            end=j*step
            u=np.arange(end-start)[:,None,None]/(end-start)
            predicted=(1-u)*truth[start]+u*truth[end%times]
            sq=np.sum((predicted-truth[start:end])**2,axis=2)
            if np.max(sq)<=peak**2:
                costs[i,j]=float(np.sum(sq))
    frontier={0:(0,[])};by_count=[]
    for count in range(1,slots+1):
        following={}
        for i,(prefix,knots) in frontier.items():
            for j in range(i+1,slots+1):
                if (i,j) not in costs:continue
                cost=prefix+costs[i,j]
                if j not in following or cost<following[j][0]:
                    following[j]=(cost,knots+[i])
        frontier=following
        error=math.sqrt(frontier[slots][0]/(vertices*times)) if slots in frontier else None
        by_count.append({"samples":count,"bestRmsSubjectToPeak":error})
        if error is not None and error<=rms:
            return frontier[slots][1],by_count
    raise ValueError("No pose schedule on the declared grid fits the requested budget")

def score(truth,anchors,knots,phases):
    i=np.searchsorted(knots,phases,side="right")-1
    right=np.r_[knots[1:],1.0][i];w=((phases-knots[i])/(right-knots[i]))[:,None,None]
    pred=(1-w)*anchors[i]+w*anchors[(i+1)%len(anchors)]
    error=np.linalg.norm(pred-truth,axis=2)
    return {"rmsMetres":float(np.sqrt(np.mean(error**2))),"maxMetres":float(error.max()),"p95Metres":float(np.quantile(error,.95))}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--profiles",type=Path,default=HERE/"actor_profiles.json")
    parser.add_argument("--donors",type=Path,default=HERE/"donors")
    parser.add_argument("--output",type=Path,default=HERE.parent/"web/art/actors.js")
    parser.add_argument("--receipt",type=Path,default=HERE/"schedule.json")
    parser.add_argument("--rms",type=float,default=.006);parser.add_argument("--peak",type=float,default=.065)
    args=parser.parse_args()
    if not 0<args.rms<=args.peak:parser.error("Require 0 < RMS <= peak")
    t=time.perf_counter();models=[];clips=[]
    for profile in json.loads(args.profiles.read_bytes()):
        dense,ref=bake(args.donors/profile["file"],{**profile,"frames":128})
        model={**dense,"positions":{},"knots":{}}
        for motion,frames in dense["positions"].items():
            truth=decode(frames)
            # Fit only the even phases. Reserve all odd phases for a separate fidelity measurement.
            slots,table=fit(truth[::2],args.rms*.85,args.peak*.85)
            keys=np.array(slots)/32;indices=np.array(slots)*4
            model["positions"][motion]=[frames[i] for i in indices];model["knots"][motion]=keys.tolist()
            odd=np.arange(1,128,2)
            val=score(truth[odd],truth[indices],keys,odd/128)
            uniformEight=score(truth[odd],truth[::16],np.arange(8)/8,odd/128)
            held=truth[(odd//16)*16];e=np.linalg.norm(held-truth[odd],axis=2)
            clips.append({"profile":profile["id"],"motion":motion,"donorSHA256":ref["glbSha256"],
                "vertexCount":len(truth[0]),"gridSlots":32,"knots":keys.tolist(),"trainingByCount":table,
                "heldOutPhases":64,"heldOut":val,"uniformEightBlended":uniformEight,
                "uniformEightStepped":{"rmsMetres":float(np.sqrt(np.mean(e**2))),"maxMetres":float(np.max(e))},
                "heldOutInBudget":val["rmsMetres"]<=args.rms and val["maxMetres"]<=args.peak})
        models.append(model)
    src=(HERE/"actor-runtime.js").read_text("utf-8")
    marker="/*__MODELS__*/[]"
    if src.count(marker)!=1:raise ValueError("Missing motion atlas slot")
    js=src.replace(marker,json.dumps(models,separators=(",",":")))
    args.output.write_bytes(js.encode("utf-8"))
    report={"schema":"rncs.cyclic-pose-fit/1","rmsBudget":args.rms,"peakBudget":args.peak,"trainingMargin":.85,
            "degreesOfFreedom":"Fixed start at phase 0, candidate knots on 32 equal slots, 64 uniformly spaced training phases, donor topology fixed, piecewise linear interpolation.",
            "clips":clips,"allHeldOutInBudget":all(c["heldOutInBudget"] for c in clips),
            "generatorDependencies":{"numpy":np.__version__,"python":platform.python_version(),"scipy":__import__("scipy").__version__},
            "generationSeconds":time.perf_counter()-t,"bundleBytes":args.output.stat().st_size,"bundleSHA256":hashlib.sha256(args.output.read_bytes()).hexdigest()}
    args.receipt.write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps({"counts":[len(c["knots"]) for c in clips],"errors":[c["heldOut"] for c in clips],"within":report["allHeldOutInBudget"],"bytes":report["bundleBytes"]}))
if __name__=="__main__":
    main()
