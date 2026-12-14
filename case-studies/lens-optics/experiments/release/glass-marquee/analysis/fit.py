import sys
from pathlib import Path
REFERENCE = str(Path(sys.argv[1]).resolve()) if len(sys.argv)>1 else "reference.mp4"
import cv2,numpy as np
from scipy.optimize import least_squares
c=cv2.VideoCapture(REFERENCE); g=[]
while True:
 ok,f=c.read()
 if not ok:break
 g.append(f[:,:,1])
g=np.array(g); n=len(g); h,w=g.shape[1:]; y,x=np.mgrid[:h,:w]; circles=[(24,308,91),(269,360,91),(137,524,70),(716,308,130)]
mask=(y>=275)&(y<=540)&(x>=35)&(x<690)
for cx,cy,r in circles:mask&=(x-cx)**2+(y-cy)**2>(r+4)**2
# use central difference and compare masks for each shift
shift=[]
for i in range(n-1):
 a=g[i].astype(float);b=g[i+1].astype(float); es=[]
 for s in range(0,26):
  m=mask[:,s:]&mask[:,:w-s]; d=a[:,s:][m]-b[:,:w-s][m];es.append(np.mean(d*d))
 k=np.argmin(es); d=0 if k==0 or k==25 else .5*(es[k-1]-es[k+1])/(es[k-1]-2*es[k]+es[k+1]);shift.append(k+d)
t=np.arange(n)/30; pos=np.r_[0,np.cumsum(shift)];print('total',pos[-1]);print('vel',np.round(np.array(shift)[::10],2)); print('pos',np.round(pos[::15],1))
# cubic bezier? trapezoid from linearly rising, flat? compare analytic families
from scipy.integrate import cumulative_trapezoid
u=t/t[-1]
models={'smoothstep':lambda p:p[0]*(3*u*u-2*u**3)+p[1]*u, 'cosine':lambda p:p[0]*(1-np.cos(np.pi*u))/2+p[1]*u, 'trapezoid':lambda p:p[0]*np.where(t<p[2],t*t/(2*p[2]),np.where(t>t[-1]-p[2],t[-1]-p[2]-(t[-1]-t)**2/(2*p[2]),t-p[2]/2))+p[1]*t}
for name,fn in models.items():
 p=least_squares(lambda p:fn(p)-pos,[pos[-1],0] if name!='trapezoid' else [500,20,3],bounds=([-np.inf,-np.inf,.05],[np.inf,np.inf,t[-1]/2]) if name=='trapezoid' else (-np.inf,np.inf)).x; print(name,p, 'RMSE',np.sqrt(np.mean((fn(p)-pos)**2)))
np.savez('motion.npz',g=g,pos=pos,t=t,mask=mask)
