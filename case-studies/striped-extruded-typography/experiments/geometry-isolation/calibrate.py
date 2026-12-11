"""Fixed projected geometry calibration. Requires numpy, opencv-python,
Pillow, scipy and cairosvg. The reference is evidence, not production input."""
from pathlib import Path
from itertools import product
import json, io
import numpy as np
import cv2 as cv
import cairosvg
from PIL import Image
from scipy.signal import find_peaks
root=Path(__file__).resolve().parent
reference=Image.open(root/"reference-panel.png").convert("RGB")
rgb=np.asarray(reference,dtype=np.float32)
bg=np.median(rgb[:40,:130],axis=(0,1))
ink=np.median(rgb[160:260,142:151],axis=(0,1))
ref_ink=np.clip((bg[0]-rgb[:,:,0])/(bg[0]-ink[0]),0,1).astype(np.float32)
wall=ref_ink[290:360,373:465].mean(axis=0)
peaks,_=find_peaks(-wall,prominence=.35,distance=3)
peak_positions=peaks+373
measured_period=float(np.polyfit(np.arange(len(peaks)),peak_positions,1)[0])
S=2; w=600*S; h=450*S
fixed_alpha=np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(url=str(root/"reference-face.svg"),output_width=w,output_height=h))).convert("RGBA"))[:,:,3]/255.
fixed_alpha=fixed_alpha.astype(np.float32)
roi=np.indices((450,600))[1]>=130
target_low=cv.GaussianBlur(ref_ink,(0,0),2.8)
target_fine=cv.GaussianBlur(ref_ink,(0,0),1)

def depth_field(dx,dy):
    k=dy/dx; pad=int(np.ceil(abs(k)*w))+4;shift=pad if k>0 else 0
    trans=np.float32([[1,0,0],[-k,1,shift]])
    alpha=cv.warpAffine(fixed_alpha,trans,(w,h+pad))
    inside=alpha>=.5
    nxt=np.pad(alpha[:,1:],((0,0),(0,1)))
    xx=np.arange(w,dtype=np.float32)[None,:]
    frac=np.clip((alpha-.5)/np.maximum(alpha-nxt,1e-6),0,1)
    last=np.maximum.accumulate(np.where(inside,xx+np.where(nxt<.5,frac,0),-1e9),axis=1)
    z=np.maximum(0,(xx-last)/(dx*S)).astype(np.float32)
    z[z>1]=2
    return cv.warpAffine(z,np.float32([[1,0,0],[k,1,-shift]]),(w,h),flags=cv.INTER_NEAREST,borderValue=2)


def reduce(m):return cv.resize(m.astype(np.float32),(600,450),interpolation=cv.INTER_AREA)


def density_score(z,gap):
    m=reduce(np.where(z==0,1,np.where(z<=1,1-gap,0)))
    return float(np.mean((cv.GaussianBlur(m,(0,0),2.8)[roi]-target_low[roi])**2))


def render_depth(z,cycles,gap,phase):
    return reduce((z<=1)&((z==0)|((z*cycles+phase)%1>=gap)))


def score(m):
    return float(.65*np.mean((cv.GaussianBlur(m,(0,0),2.8)[roi]-target_low[roi])**2)+.35*np.mean((cv.GaussianBlur(m,(0,0),1)[roi]-target_fine[roi])**2))


p0={"depth_x":96.6,"depth_y":-52.8,"stripe_count":15.36,"gap_duty":.343,"phase":.7}
initial=render_depth(depth_field(p0["depth_x"],p0["depth_y"]),p0["stripe_count"],p0["gap_duty"],p0["phase"])
grid=[]
for dx,dy in product([93,96,99],[-46,-49,-52]):
    z=depth_field(dx,dy)
    for gap in [.24,.30,.36,.42]:
        grid.append((density_score(z,gap),dx,dy,gap))
_,dx,dy,gap=min(grid)
zz=depth_field(dx,dy)
cycles=dx/measured_period
fit=[]
for c,g,ph in product([cycles-.15,cycles,cycles+.15],[gap-.03,gap,gap+.03],np.arange(0,1,.1)):
    fit.append((score(render_depth(zz,c,g,float(ph))),c,g,float(ph)))
loss,c,g,ph=min(fit)
print(json.dumps({"prior":score(initial),"refined":loss,"measured_period_px":measured_period,
    "parameters":{"depth_x":dx,"depth_y":dy,"stripe_count":c,"gap_duty":g,"phase":ph}},indent=2))
