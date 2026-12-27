"""The Triple Coil at its true height on her, from the wide photograph (set/coil.py) with the outline marked in set/arms.py. PYTHONPATH=py:w1:set:. python3 r23/coil.py"""
import sys; sys.path[:0]=['w1','py','.','set']
import cv2,numpy as np
from PIL import Image
import arms,pack
h='triple-coil-wrap-bangle'; t=cv2.imread(f'hi/true_{h}.jpg'); j=cv2.imread(f'cut/{h}-true-mask.png',0).astype(np.float32)/255; H,W=t.shape[:2]; q=arms.ARM[h]; I=t[...,::-1].copy()
u=cv2.GaussianBlur(cv2.cvtColor(I,cv2.COLOR_RGB2LAB).astype(np.float32),(0,0),1.4); arms.snap.g=np.sqrt(sum(cv2.Sobel(u[...,c],cv2.CV_32F,1,0)**2+cv2.Sobel(u[...,c],cv2.CV_32F,0,1)**2 for c in range(3)))
parts=[[]]
for p in q['line']: parts.append([]) if isinstance(p,str) else parts[-1].append(arms.snap(I,(p[0]*W,p[1]*H)))
L=np.vstack([arms.smooth(arms.path(I,p)) for p in parts if len(p)>1]); M=np.zeros((H*2,W*2),np.uint8); cv2.fillPoly(M,[np.round(L*2).astype(np.int32)],255); a=cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
a=np.clip((cv2.GaussianBlur(a,(0,0),1.1)-.42)/.5,0,1); a=np.maximum(a,np.clip((j-.25)/.6,0,1))
m=j>.5; ys,xs=np.where(m); at=(xs.mean()/W,ys.mean()/H); cut=1303; at=(at[0],at[1]*H/cut); print(pack.make(h,t[:cut].copy(),a[:cut].copy(),at))        # her elbow is not in the picture, as in all the others
c=cv2.imread(f'w1/o/{h}.png',-1); al=c[...,3:]/255.; c=(c[...,:3]*al+np.float32([228,232,236])*(1-al)).astype(np.uint8); cv2.imwrite('q/look2.jpg',c)
