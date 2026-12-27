"""Bracelets and rings on her as thick as the shop states (the pictures set/true.py, plates.py and ring.py made), through the same steps as all the others.
   PYTHONPATH=py:w1:. python3 r23/truearm.py   then   PYTHONPATH=py python3 w1/sheets.py hands"""
import sys; sys.path[:0]=['w1','py','.','set']
import cv2,numpy as np
from look import src,KEY,R
import pack,arms
OWN=('molten-panel-bracelet','navy','rouge','pink','amethyst','noir','crystal','silver','kiss-knot-bangle','emerald-carre-bracelet','prism-riviere-bracelet')
TRUE=lambda k:(f'hi/true_{k}.jpg',f'cut/{k}-true-mask.png') if k!='prism-riviere-bracelet' else (f'hi/full_{k}-worn.jpg',f'cut/{k}-mask.png')
T={**{f'{c}-baguette-bracelet':c for c in('navy','rouge','pink','amethyst','noir','crystal')},'crystal-baguette-bracelet-silver':'silver',**{h:h for h in('kiss-knot-bangle','emerald-carre-bracelet','chevron-whisper-ring','lilac-papillon-ring','molten-panel-bracelet','petite-riviere-bracelet','prism-riviere-bracelet')}}
for h,k in T.items():
    if sys.argv[1:] and h not in sys.argv[1:]: continue
    I=src(h) if h in KEY else cv2.imread(f"../stones/all/{h}__{R[h]['h']}.jpg"); H,W=I.shape[:2]; f=lambda J:cv2.resize(J,(W,H),interpolation=cv2.INTER_AREA)
    t=f(cv2.imread(TRUE(k)[0])); o=f(cv2.imread(f'hi/full_{h}-worn.jpg')) if 0 else None; m=f(cv2.imread(TRUE(k)[1],0)); a=cv2.imread(f'w1/{"a2" if h=="petite-riviere-bracelet" else "a"}/{h}.png',0)
    # her skin has the light of the photograph in use; only the piece and what lies right beside it come from the other
    d=np.abs(t.astype(int)-I).max(2); arm=cv2.erode((a>250).astype(np.uint8),np.ones((9,9)))>0; far=cv2.dilate(m,cv2.getStructuringElement(2,(121,121)))<9
    gain=np.median(I[arm&far].reshape(-1,3).astype(np.float32)/np.maximum(t[arm&far].reshape(-1,3),1),0); t=(t*gain).clip(0,255).astype(np.uint8)
    # where the thicker ends stood out beside her arm there is nothing now
    ring=h.endswith('ring')
    if k in OWN:                                                       # the arm's edge along the points marked by hand, held to the photographed edge between them
        T0=cv2.cvtColor(cv2.imread(TRUE(k)[0]),cv2.COLOR_BGR2RGB); h0,w0=T0.shape[:2]; u=cv2.GaussianBlur(cv2.cvtColor(T0,cv2.COLOR_RGB2LAB).astype(np.float32),(0,0),1.4*w0/1300); arms.snap.g=np.sqrt(sum(cv2.Sobel(u[...,c],cv2.CV_32F,1,0)**2+cv2.Sobel(u[...,c],cv2.CV_32F,0,1)**2 for c in range(3)))
        parts=[[]]
        for p in arms.ARM[k]['line']: parts.append([]) if isinstance(p,str) else parts[-1].append(arms.snap(T0,(p[0]*w0,p[1]*h0)))
        L=np.vstack([arms.smooth(arms.path(T0,p),9) for p in parts if len(p)>1]); z=np.zeros((h0,w0),np.uint8); cv2.fillPoly(z,[np.round(L).astype(np.int32)],255); z=cv2.resize(z,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; z=np.clip((cv2.GaussianBlur(z,(0,0),1.1)-.42)/.5,0,1); a=np.maximum(z*255,np.clip((m/255.-.25)/.6,0,1)*255).round().astype(np.uint8)
    elif not ring:
        p=160; z=cv2.copyMakeBorder((a>127).astype(np.uint8),p,p,p,p,cv2.BORDER_REPLICATE); w=max(61,int(.105*W))|1; z=cv2.morphologyEx(z,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(w,w)))[p:-p,p:-p]
        near=cv2.GaussianBlur(cv2.dilate((m>127).astype(np.uint8),cv2.getStructuringElement(2,(71,71))).astype(np.float32),(0,0),4)
        new=np.maximum(cv2.GaussianBlur(z.astype(np.float32),(0,0),1.1)*255,m); a=np.minimum(a,a*(1-near)+new*near).round().astype(np.uint8)
    print(*pack.make(h,t,a),[round(float(g),3) for g in gain])
