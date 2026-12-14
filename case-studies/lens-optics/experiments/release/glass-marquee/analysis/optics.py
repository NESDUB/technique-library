import sys
from pathlib import Path
REFERENCE = str(Path(sys.argv[1]).resolve()) if len(sys.argv)>1 else "reference.mp4"
import numpy as np,cv2
from scipy.optimize import least_squares, minimize
from scipy.ndimage import map_coordinates
z=np.load('motion.npz');g=z['g']; pos=z['pos']; t=z['t'];mask=z['mask']; h,w=g.shape[1:]; circles=[(24,308,91),(269,360,91),(137,524,70),(716,308,130)]
# reconstruct moving text as offline evidence (not runtime)
W=int(pos[-1])+w+3; y,x=np.mgrid[:h,:w]; outside=(y>260)&(y<550)
for cx,cy,r in circles:outside&=(x-cx)**2+(y-cy)**2>(r+3)**2
s=np.zeros((h,W),np.float32); count=s.copy()
for i in range(0,len(g),2):
 p=round(pos[i]); s[:,p:p+w]+=g[i]*outside;count[:,p:p+w]+=outside
m=np.divide(s,count,out=np.full_like(s,241),where=count>0); cv2.imwrite('mosaic.png',cv2.resize(m[260:550],(2054,145)).astype('uint8'))
# fit radial mapping of source based on points in fixed lens. sample all four, skip unknown pixels in mosaic.
rng=np.random.default_rng(9); data=[]
for cx,cy,r in circles:
 yy,xx=np.where(((x-cx)**2+(y-cy)**2)<(.96*r)**2); idx=rng.choice(len(xx),600,replace=False); xx=xx[idx];yy=yy[idx];dx=(xx-cx)/r;dy=(yy-cy)/r
 for i in range(2,len(g),6):
  data.append(np.column_stack([np.full(len(xx),cx+pos[i]),np.full(len(xx),cy),dx*r,dy*r,np.sqrt(dx*dx+dy*dy),g[i,yy,xx]]))
a=np.concatenate(data); cx,cy,dx,dy,rho,target=a.T;target=(target<120).astype(float)
def evalmodel(q,kind,details=False):
 if kind=='poly': fac=q[0]+q[1]*rho**2+q[2]*rho**4
 elif kind=='sphere': fac=q[0]+q[1]/np.sqrt(np.maximum(.02,1-q[2]*rho**2))
 elif kind=='linear':fac=np.full_like(rho,q[0])
 else: fac=q[0]+q[1]*np.sqrt(1-rho**2)
 sy=cy+dy*fac; sx=cx+dx*fac; pred=1-map_coordinates(m,[sy,sx],order=1,mode='constant',cval=241)/241; valid=map_coordinates(count,[sy,sx],order=1,mode='constant',cval=0)>0.8
 return np.mean((pred[valid]-target[valid])**2)+.05*(1-valid.mean())
for kind,starts in [('linear',[[.6],[1.5],[-1]]),('poly',[[.4,.6,1],[-1,2,1],[1,-2,3],[2,-1,0]]),('sphere',[[0,.7,.8],[-1,1,.8],[2,-1,.8]]),('sqrt',[[1,-.6],[3,-2],[-2,3]])]:
 rs=[minimize(lambda q:evalmodel(q,kind),s,method='Nelder-Mead',options={'maxiter':100}) for s in starts]; best=min(rs,key=lambda a:a.fun); print(kind,best.x,best.fun,flush=True)
