import numpy as np, cv2, json
from pathlib import Path
from PIL import Image,ImageDraw
P=Path(__file__).parent
cap=cv2.VideoCapture('/mnt/data/Pin on Быстрое сохранение.mp4'); ref=[]
while True:
 ok,fr=cap.read()
 if not ok:break
 ref.append(cv2.resize(cv2.cvtColor(fr,cv2.COLOR_BGR2RGB),(180,180),interpolation=cv2.INTER_AREA))
cap.release();ref=np.array(ref)/255.
print('Decoded',len(ref),'frames',flush=True)
def field(t,seed=17,n=240,mode=0):
 y,x=np.mgrid[:n,:n].astype(float);x=(x+.5)/n*2-1;y=(y+.5)/n*2-1
 a=2*np.pi*(t%6)/6;X=np.cos(a)*x+np.sin(a)*y;Y=-np.sin(a)*x+np.cos(a)*y
 u=.87*X+.32*Y;v=-.32*X+.87*Y
 phase=2*np.pi*(t%3)/3;noise=0
 for k in range(7):
  th=6.2831853*((np.sin(seed*1.731+k*2.17)*43758.5453)%1);freq=2+3*((np.sin(seed*.971+k*3.11)*12741.371)%1);off=6.2831853*((np.sin(seed*2.41+k*1.91)*22343.711)%1)
  noise+=np.sin(freq*(u*np.cos(th)+v*np.sin(th))+off)/7
 A=(u/.66)**2+(v/.78)**2-1+.48*noise+.12*np.sin(3*u+phase)*np.sin(2*v)
 B=np.sin(3.4*u+.95*np.sin(3*v))+.24*np.cos(4*v)+.25*noise
 if mode==0:F=np.cos(phase)*A+np.sin(phase)*B
 elif mode==1:F=np.cos(phase)*A+np.sin(phase)*(B+.75*(v*v-u*u))
 else:F=A+1.35*np.sin(phase)**5*B
 dy,dx=np.gradient(F,2/n);d=F/np.maximum(np.hypot(dx,dy),.22)
 # gradient in rotating coordinate space
 gx=np.cos(a)*dx+np.sin(a)*dy;gy=-np.sin(a)*dx+np.cos(a)*dy
 return d,gx,gy,X,Y,phase

def render(t,seed=17,n=240,mode=0,opt=1):
 d,gx,gy,X,Y,ph=field(t,seed,n,mode);norm=np.maximum(np.hypot(gx,gy),.001);nx=gx/norm;ny=gy/norm
 pulse=abs(np.sin(ph))**3; base=np.array([.615,.635,.635])+np.stack([-.043*X-.017*Y,-.006*X,.055*X+.02*Y],-1)
 # opposing spectral responses rotate with the contour, not with a screen-space tint
 a=.34*nx+.22*ny; common=.33*np.sin(ph)+.17*pulse
 amp=np.stack([common+a,common*.85+.08*ny,common-a],-1)
 z=d[...,None]+np.array([-.008,0,.008])*(.7+.9*pulse)
 if opt==0:response=np.tanh(z/.008)*np.exp(-abs(z)/.125)
 else:response=np.tanh(z/.008)*(.60*np.exp(-abs(z)/.065)+.40*np.exp(-abs(z)/.23))
 c=base+amp*response*(1+.75*pulse[...,None] if np.ndim(pulse) else 1+.75*pulse)
 rim=np.exp(-.5*(z/.009)**2)
 c+=rim*(.11+.34*pulse)*(.55+.45*np.abs(nx[...,None]))
 return np.clip(c,0,1)

def sheet(rows,names,path):
 n=180;im=Image.new('RGB',(5*n,len(rows)*(n+24)),(245,245,245));draw=ImageDraw.Draw(im)
 for i,row in enumerate(rows):
  for j,fr in enumerate(row):
   im.paste(Image.fromarray((np.clip(fr,0,1)*255).astype('uint8')).resize((n,n)),(j*n,i*(n+24)))
   draw.text((j*n+3,i*(n+24)+n+3),names[i]+' '+str(ts[j])+'s',fill='black')
 im.save(path,quality=94)
ts=[0,.4,.8,1.6,2.4]
rows=[[ref[round(t*30)] for t in ts]]+[[render(t,mode=m) for t in ts] for m in range(3)]
sheet(rows,['Reference','Blend','Saddle','Drift'],P/'candidates.jpg')
for m in range(3):
 a=np.stack([render(i/30,n=100,mode=m) for i in range(180)]);ch=a.max(-1)-a.min(-1)
 print('mode',m,'chroma',round(ch.mean(),3),'frame change',round(np.mean(abs(a-np.roll(a,-1,axis=0))),3),'half rotation',round(np.mean(abs(a[:90]-a[90:,::-1,::-1])),7),flush=True)
# Refinement: constrain topology changes to short phase intervals.
import inspect
src=inspect.getsource(field).replace('def field(', 'def field2(').replace('np.sin(phase)*B','np.sin(phase)**7*B').replace('np.sin(phase)*(B+.75*(v*v-u*u))','np.sin(phase)**7*(B+.75*(v*v-u*u))').replace('A=(u/.66)**2+(v/.78)**2','A=(u/.60)**2+(v/.70)**2')
exec(src)
def render2(t,seed=17,n=240,mode=0,opt=0):
 d,gx,gy,X,Y,ph=field2(t,seed,n,mode);norm=np.maximum(np.hypot(gx,gy),.001);nx=gx/norm;ny=gy/norm
 pulse=abs(np.sin(ph))**5; base=np.array([.615,.635,.635])+np.stack([-.043*X-.017*Y,-.006*X,.055*X+.02*Y],-1)
 a=.40*nx+.18*ny; common=.35*np.sin(ph)+.14*pulse
 amp=np.stack([common+a,common*.92+.09*ny,common-a],-1)
 # The polarity-changing spectral edge is independent of the broad halo.
 shift=(.005+.012*pulse)*np.array([-1.,0.,1.])
 z=d[...,None]+shift
 broad=np.tanh(z/.012)*(.45*np.exp(-abs(z)/.065)+.55*np.exp(-abs(z)/.26))
 narrow=np.tanh(z/.003)*np.exp(-abs(z)/.018)
 c=base+amp*broad*(1+.95*pulse)+amp*narrow*(.75+.85*pulse)
 # Different chromatic focal positions yield thin cyan, violet and yellow contours.
 c+=np.exp(-.5*(z/.0045)**2)*(.09+.22*pulse)
 if opt==1:
  c+=np.exp(-.5*((z-np.array([.012,-.004,-.012]))/.009)**2)*(.12+.25*pulse)
 return np.clip(c,0,1)
rows=[[ref[round(t*30)] for t in ts]]+[[render2(t,mode=m,opt=o) for t in ts] for m,o in [(0,0),(1,0),(0,1)]]
sheet(rows,['Reference','Sharp blend','Sharp saddle','Split focus'],P/'refinement.jpg')
for m,o in [(0,0),(1,0),(0,1)]:
 a=np.stack([render2(i/30,n=100,mode=m,opt=o) for i in range(180)]);ch=a.max(-1)-a.min(-1)
 print('refined',m,o,'chroma',round(ch.mean(),3),'frame change',round(np.mean(abs(a-np.roll(a,-1,axis=0))),3),flush=True)
print('reference chroma',np.mean(ref.max(-1)-ref.min(-1)),'frame change',np.mean(abs(ref-np.roll(ref,-1,axis=0))))
# Final candidate: a curved dividing field multiplied by a broad envelope.
# This permits closed lobes and boundary reconnection, rather than endless bands.
src3=src.replace('def field2(', 'def field3(').replace('B=np.sin(3.4*u+.95*np.sin(3*v))+.24*np.cos(4*v)+.25*noise','B=1.9*(u+.40*np.sin(3*v))*(.85-.70*(u*u+v*v))+.13+.25*noise')
exec(src3)
src4=inspect.getsource(render2).replace('def render2(', 'def render3(').replace('field2(t,seed,n,mode)','field3(t,seed,n,mode)').replace('a=.40*nx+.18*ny; common=.35*np.sin(ph)+.14*pulse','a=.30*nx+.15*ny; common=.30*np.sin(ph)+.12*pulse').replace('(.005+.012*pulse)','(.006+.016*pulse)').replace('(.75+.85*pulse)','(.90+1.20*pulse)')
exec(src4)
rows=[[ref[round(t*30)] for t in ts], [render2(t) for t in ts], [render3(t) for t in ts], [render3(t,seed=42) for t in ts]]
sheet(rows,['Reference','Band model','Lobe model','Seed 42'],P/'lobe-test.jpg')
