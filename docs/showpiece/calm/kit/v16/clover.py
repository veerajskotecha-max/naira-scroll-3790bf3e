"""The clover trio's two studs as large as stated (6.2 and 3.7 mm); its hoop stays. PYTHONPATH=py:r25 python3 r25/clover.py -> e1/o/clover-trio-edit.png"""
import sys,os; sys.path[:0]=['py','r25']
import cv2,numpy as np
from pinch import hang
f='e1/o/clover-trio-edit.png'; b='q/clover-trio-before16.png'
if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f,-1))
I=cv2.imread(b,-1).astype(np.float32); I[...,:3]*=I[...,3:]/255; P=[I[...,:2].copy(),I[...,2:].copy()]
def go(I,c,r,k,out): 
    a=np.ascontiguousarray((I*256).clip(0,65535).astype(np.uint16)); q=[]
    import pinch
    for i in range(4):
        C=cv2.merge([a[...,i]]*1); x,y=np.meshgrid(np.arange(I.shape[1]*3)/3.,np.arange(I.shape[0]*3)/3.); X,Y=x-c[0]+1e-4,y-c[1]+1e-4; n=np.hypot(X,Y)/r; g=np.where(n<k,n/k,1+(out-1)*np.clip((n-k)/(out-k),0,1)); g=np.where(n>out,n,g); u=g/n; q.append(cv2.resize(cv2.remap(C.astype(np.float32),(c[0]+X*u).astype(np.float32),(c[1]+Y*u).astype(np.float32),cv2.INTER_CUBIC),(I.shape[1],I.shape[0]),interpolation=cv2.INTER_AREA))
    return np.dstack(q).clip(0,65535)/256
I=go(I,(142,108),40,.84,1.25); I=go(I,(192,70),30,.70,1.35); N=I.copy(); N[50:160,106:173]=0; N[40:115,173:240]=0      # both sat beside her ear, in the hair: now on it, the second and the third hole
for (x0,x1,y0,y1),(dx,dy) in (((106,173,50,160),(-25,-17)),((173,240,40,115),(-54,-36))): B=I[y0:y1,x0:x1]; S=N[y0+dy:y1+dy,x0+dx:x1+dx]; S[:]=B+S*(1-B[...,3:]/255)
I=N; A=I[...,3:]; O=np.dstack([I[...,:3]*255/np.maximum(A,1e-3)*(A>0),A]).clip(0,255).round().astype(np.uint8); cv2.imwrite(f,O)
