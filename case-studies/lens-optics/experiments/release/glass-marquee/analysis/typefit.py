import sys
from pathlib import Path
REFERENCE = str(Path(sys.argv[1]).resolve()) if len(sys.argv)>1 else "reference.mp4"
from PIL import Image,ImageFont,ImageDraw
import numpy as np,cv2,subprocess
from scipy.optimize import minimize
# mosaic saved at half-res, y=260
ref=cv2.imread('mosaic.png',0); ref=(ref<120).astype(np.float32); ref=cv2.resize(ref,(1027,72),interpolation=cv2.INTER_AREA); phrase='ONLY ONE TIME, I PROMISE'
# render whole at base scale 0.25, optimize x/y scaling, tracking, x/y
for name in ['Arial','Helvetica','Inter Display','FreeSans','DejaVu Sans','Noto Sans']:
 p=subprocess.check_output(['fc-match','-f','%{file}',name]).decode(); f=ImageFont.truetype(p,84); glyphs=[];adv=[]
 for ch in phrase:
  im=Image.new('L',(130,130)); d=ImageDraw.Draw(im);d.text((5,90),ch,font=f,anchor='ls',fill=255);glyphs.append(np.array(im)/255);adv.append(f.getlength(ch))
 def gen(q):
  sx,sy,track,x,y=q; dst=np.zeros_like(ref); x0=x
  for g,a in zip(glyphs,adv):
   M=np.float32([[sx,0,x0-5*sx],[0,sy,y-90*sy]]);dst=np.maximum(dst,cv2.warpAffine(g,M,(ref.shape[1],ref.shape[0])));x0+=a*sx+track
  return dst
 def err(q):
  pred=gen(q);return np.mean((pred[:,25:-25]-ref[:,25:-25])**2)
 res=minimize(err,[.92,1,-.5,3,66],method='Nelder-Mead',options={'maxiter':200}); print(name,res.x,res.fun,flush=True)
