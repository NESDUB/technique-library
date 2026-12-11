"""Core numerical cluster experiment; inputs are precomputed glyph attenuation fields.
Requires numpy, scipy and opencv-python. See measurements.json for tested settings.
No reference pixels enter sample_clusters.
"""
import numpy as np
import cv2 as cv
from scipy.signal import convolve2d

def footprint(depth,sigma):
    # Discrete footprint on the output sampling lattice.
    r=max(1,int(np.ceil(4*sigma)))
    y,x=np.mgrid[-r:r+1,-r:r+1]
    return depth*np.exp(-(x*x+y*y)/(2*sigma*sigma))


def cluster_moments(k,r):
    J=np.array([[0,r/4,0],[r/4,1-r,r/4],[0,r/4,0]])
    b=-np.expm1(-K)
    # Parent effective attenuation kernel: 1-E[exp(-sum of child depths)].
    u=convolve2d(b,J,mode="full")
    B=-np.expm1(k*np.log1p(-u))
    c1=B.sum()
    # Joint Laplace functional for a parent at two neighboring sample locations.
    padded=np.pad(K,((0,0),(0,1)))
    shifted=np.pad(K,((0,0),(1,0)))
    pair=-np.expm1(-padded-shifted)
    pair_u=convolve2d(pair,J,mode="full")
    joint=-np.expm1(k*np.log1p(-pair_u))
    # Laplace cumulants; covariance uses 2C1-Cjoint.
    single2=convolve2d(-np.expm1(-2*K),J,mode="full")
    C2=(-np.expm1(k*np.log1p(-single2))).sum()
    return c1,(2*c1-C2)/c1,(2*c1-joint.sum())/c1


def shift_add(out,arr,dx,dy):
    h,w=arr.shape
    x0=max(0,-dx);x1=min(w,w-dx)
    y0=max(0,-dy);y1=min(h,h-dy)
    out[y0+dy:y1+dy,x0+dx:x1+dx]+=arr[y0:y1,x0:x1]


def sample_clusters(seed,k,r,shares):
    rng=np.random.default_rng(seed)
    B1=cluster_moments(1,0)[0]
    Bk=cluster_moments(k,r)[0]
    count=np.zeros_like(M,dtype=np.float32)
    for f,share in zip(F,shares):
        if share<1:
            count+=rng.poisson(f*(1-share)/B1).astype(np.float32)
        if share>0:
            parents=rng.poisson(f*share/Bk)
            if r==0:
                count+=k*parents
            else:
                remaining=k*parents
                prob=1.
                for dx,dy,pr in [(0,0,1-r),(1,0,r/4),(-1,0,r/4),(0,1,r/4),(0,-1,r/4)]:
                    if pr<=0:continue
                    n=rng.binomial(remaining,min(1,pr/prob))
                    shift_add(count,n,dx,dy)
                    remaining-=n;prob-=pr
    tau=cv.filter2D(count,-1,K.astype(np.float32),borderType=cv.BORDER_CONSTANT)
    return black+(paper-black)*np.exp(-tau),int(count.sum())



# Assign K (the optical footprint), F (two attenuation fields), M (glyph mask),
# and paper/black levels before calling sample_clusters. These are explicit inputs.
