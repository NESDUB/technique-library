import sys
from pathlib import Path
REFERENCE = str(Path(sys.argv[1]).resolve()) if len(sys.argv)>1 else "reference.mp4"
# load the offline source mosaic / fitting functions without rerunning the candidate search
exec(open('optics.py').read().split('for kind,starts')[0])
# sample actual channel values; optimize radial delta with shared polynomial; use soft intensities
c=cv2.VideoCapture(REFERENCE); vals=[]; ids=list(range(2,len(g),6)); frames={}
for i in range(len(g)):
 ok,fr=c.read()
 if i in ids:frames[i]=fr
rng=np.random.default_rng(9)
for Cx,Cy,R in circles:
 yy,xx=np.where(((x-Cx)**2+(y-Cy)**2)<(.96*R)**2); idx=rng.choice(len(xx),600,replace=False);xx=xx[idx];yy=yy[idx]
 for i in ids:vals.append(frames[i][yy,xx])
vals=np.concatenate(vals); base=np.array([1.003,.08524,-.87112]);
for ch,bg in enumerate([246,241,240]):
 target=(1-vals[:,ch]/bg).clip(0,1); 
 def err(q):
  fac=base[0]+base[1]*rho**2+base[2]*rho**4+q[0]+q[1]*rho**2;sy=cy+dy*fac;sx=cx+dx*fac;pred=1-map_coordinates(m,[sy,sx],order=1,mode='constant',cval=241)/241;valid=map_coordinates(count,[sy,sx],order=1,mode='constant',cval=0)>.8;return np.mean((pred[valid]-target[valid])**2)+.05*(1-valid.mean())
 res=minimize(err,[0,0],method='Nelder-Mead',options={'maxiter':100});print(ch,res.x,res.fun)
