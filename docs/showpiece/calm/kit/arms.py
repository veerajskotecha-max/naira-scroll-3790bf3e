"""PYTHONPATH=py python3 calm/arms.py   the arm with the silver baguette in "Wear it with": the bracelet took the pink of her skin, and silver has none. From the copy in keep/, so it can be run again."""
import json, sys, numpy as np, cv2
from PIL import Image
D={p['key']:p for p in json.load(open('app3/src/calm.json'))}
a=D['silver']['her']['arm']; im=Image.open('keep/wrist-true/silver-arm.webp').convert('RGBA'); A=np.asarray(im).astype(np.float32); h,w=A.shape[:2]
L=cv2.cvtColor(A[...,:3]/255,cv2.COLOR_RGB2LAB); c=np.hypot(L[...,1],L[...,2])
cx,cy=a['at'][0]*w,a['at'][1]*h; k=w/a['w']
r=round(3.9*.718*k) # (.718: her arm at its true size, set/arms.py)
# where the bracelet is: its mask in the shop's photo (set/true.py), laid on the cut-out arm; only there the pink goes
W=Image.open('hi/true_silver.jpg').size; q=Image.open('cut/silver-true-mask.png').convert('L').resize(W,Image.LANCZOS); fx,fy=.62,.645; o=np.asarray(q.crop((round(fx*W[0]-cx),round(fy*W[1]-cy),round(fx*W[0]-cx)+w,round(fy*W[1]-cy)+h))).astype(np.float32)/255; o=np.clip((o-.12)/.6,0,1)
m=o*np.clip((46-c)/10,0,1); m=cv2.GaussianBlur(m,(0,0),.5)
L[...,1]=L[...,1]*(1-.86*m); L[...,2]=L[...,2]*(1-.80*m); L[...,0]=np.clip(L[...,0]*(1+.03*m),0,100)
o=np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255; o=np.dstack([o,A[...,3]]).round().astype(np.uint8); Image.fromarray(o).save('app3/public/p/silver-arm.webp','WEBP',quality=84,method=6,exact=True)
g=Image.new('RGBA',(w,h),'white'); g.alpha_composite(Image.fromarray(o)); b=Image.new('RGBA',(w,h),'white'); b.alpha_composite(im); s=Image.new('RGB',(1610,800),'white')
for i,x in enumerate((b,g)): s.paste(x.convert('RGB').crop((round(cx-r),round(cy-r),round(cx+r),round(cy+r))).resize((800,800),Image.LANCZOS),(i*810,0))
s.save('r9/silverarm.jpg',quality=88)
