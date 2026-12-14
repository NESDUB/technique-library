import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import map_coordinates
from scipy.optimize import differential_evolution
import subprocess
im=np.asarray(Image.open('/mnt/data/image(20261213-184011).webp').convert('RGB'))/255
h,w=im.shape[:2]; yy,xx=np.indices((h,w)); cx,cy=282,215; rr=np.hypot(xx-cx,yy-cy); target=(im[:,:,0]>.54)&(im[:,:,1]>.48)&(im[:,:,2]>.35)
fontnames=['Arimo:style=Bold','Inter:style=Bold','Inter:style=SemiBold','Liberation Sans:style=Bold','DejaVu Sans:style=Bold']
def glyph(text,path):
 f=ImageFont.truetype(path,100); b=f.getbbox(text); a=Image.new('L',(b[2]-b[0]+4,b[3]-b[1]+4));ImageDraw.Draw(a).text((2-b[0],2-b[1]),text,font=f,fill=255);return np.asarray(a)/255

def sample(a,x,y,p):
 x0,y0,sx,sy=p;return map_coordinates(a,[(y-y0)/sy,(x-x0)/sx],order=1,mode='constant',cval=0,prefilter=False)
results=[]
for name in fontnames:
 path=subprocess.check_output(['fc-match','-f','%{file}',name]).decode(); gs=[glyph(t,path) for t in ['And','Relax.']]; ps=[];errs=[]
 for i,a in enumerate(gs):
  mask=((rr<81)|(rr>143))&(yy> (95 if i==0 else 201))&(yy< (201 if i==0 else 300))&(xx>115)&(xx<445); y,x=yy[mask],xx[mask];tar=target[mask]
  bounds=[(175,213),(105,135),(.8,1.3),(.85,1.25)] if i==0 else [(128,140),(202,214),(.8,1.3),(.85,1.25)]
  def loss(p):return np.mean((sample(a,x,y,p)-tar)**2)
  r=differential_evolution(loss,bounds,popsize=8,maxiter=28,seed=42,polish=False);ps.append(r.x);errs.append(r.fun)
 results.append((sum(errs),name,gs,ps,errs));print(name,errs,[p.round(3).tolist() for p in ps],flush=True)
best=min(results,key=lambda a:a[0]);_,name,gs,ps,errs=best;print('BEST',name,ps,flush=True)
def text(x,y):return np.maximum(sample(gs[0],x,y,ps[0]),sample(gs[1],x,y,ps[1]))
mask=(rr>89)&(rr<136); x,y=xx[mask],yy[mask];r=rr[mask];u=(r-85)/55;dx=(x-cx)/r;dy=(y-cy)/r;tar=target[mask];
# Candidate radial projection families: affine, quadratic, cubic, slope of circular cross section.
models={ 'affine':(lambda p:p[0]+p[1]*(u-.5),[(50,180),(-220,220)]), 'quadratic':(lambda p:p[0]+p[1]*(u-.5)+p[2]*(u-.5)**2,[(50,180),(-220,220),(-600,600)]), 'cubic':(lambda p:p[0]+p[1]*(u-.5)+p[2]*(u-.5)**2+p[3]*(u-.5)**3,[(50,180),(-300,300),(-700,700),(-1000,1000)]),'curved':(lambda p:p[0]+p[1]*(2*u-1)/np.sqrt(np.maximum(.02,1-(p[2]*(2*u-1))**2)),[(50,180),(-120,120),(.0,.99)])}
for n,(fn,b) in models.items():
 def loss(p):
  rs=fn(p);a=text(cx+rs*dx,cy+rs*dy);return np.mean((a-tar)**2)
 res=differential_evolution(loss,b,popsize=9,maxiter=38,seed=2,polish=False);print(n,res.fun,res.x,flush=True)
