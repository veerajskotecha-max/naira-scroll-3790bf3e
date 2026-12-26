"""PYTHONPATH=py python3 calm/dome.py   the close-up of the dome huggies: the bright reflection on its left end stopped in a ragged line (cut badly in the shop's photo). It now fades out into the gold, as a reflection does. From the copy in keep/."""
import numpy as np, cv2
from PIL import Image
im=Image.open('keep/bold-dome-huggies-jewel.webp').convert('RGBA'); A=np.asarray(im).astype(np.float32); h,w=A.shape[:2]; rgb,al=A[...,:3],A[...,3]/255
LINE=[(279,590),(283,615),(290,633),(300,649),(311,658),(326,661),(338,669),(351,683),(366,695),(381,703),(396,707),(411,704),(423,699),(433,690),(439,675),(443,660),(449,645),(453,630),(459,605),(463,585)]
UP=[(470,560),(477,520),(486,460),(292,460),(281,520),(277,560)]
full=np.zeros((h,w),np.uint8); cv2.fillPoly(full,[np.array(LINE+UP,np.int32)],1); full=cv2.dilate(full,np.ones((7,7),np.uint8))
edge=np.ones((h,w),np.uint8); cv2.polylines(edge,[np.array([p for p in LINE if p[1]>=628],np.int32)],False,0,3); d=cv2.distanceTransform(edge,cv2.DIST_L2,5)
# the gold as it goes on under the reflection: what lies below and beside it, carried on
g=np.zeros((h,w),np.float32); ys=np.arange(h)[:,None]; g[(ys>560)&(ys<860)&(full==0)&(al>.99)]=1
num=sum(cv2.GaussianBlur(rgb*g[...,None],(0,0),s)*k for s,k in((9,1),(24,.02),(60,.0004))); den=sum(cv2.GaussianBlur(g,(0,0),s)*k for s,k in((9,1),(24,.02),(60,.0004))); gold=num/np.maximum(den,1e-9)[...,None]
t=np.clip((d-7)/62,0,1); keep=t*t*(3-2*t); keep=np.where(full>0,keep,1); near=(full==0)&(d<7); keep=np.where(near,np.clip((d-3)/4,0,1),keep).astype(np.float32); keep=cv2.GaussianBlur(keep,(0,0),2.2)
out=rgb*keep[...,None]+gold*(1-keep[...,None]); o=np.dstack([out,A[...,3]]).round().clip(0,255).astype(np.uint8)
Image.fromarray(o).save('app3/public/p/bold-dome-huggies-jewel.webp','WEBP',quality=86,method=6,exact=True)
G=lambda x:(lambda c:(c.alpha_composite(x),c.convert('RGB'))[1])(Image.new('RGBA',x.size,'white')); s=Image.new('RGB',(2110,1050),'white')
for i,x in enumerate((im,Image.fromarray(o))): s.paste(G(x).crop((200,80,900,780)).resize((1050,1050),Image.LANCZOS),(i*1060,0))
s.save('r9/dome-ab.jpg',quality=90)
