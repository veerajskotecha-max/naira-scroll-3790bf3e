"""Around the piece on her: what lost its colour. Every photo where slip or strap comes near the piece, looked at large."""
import json,sys,os; import numpy as np,cv2
from multiprocessing import Pool
S='S/'; A=json.load(open('hs/at.json')); more=json.load(open('more.json')); R=json.load(open('roles.json'))
def one(q):
    cv2.setNumThreads(1); h,i=q.split(':'); I=cv2.imread(S+f'stones/all/{h}__{i}.jpg'); O=cv2.imread(f'hs/{h}-{i}.png')
    if I is None or O is None: return q,0,None
    H,W=I.shape[:2]; at=A[q]; x,y=(at if isinstance(at,(list,tuple)) else (at['x'],at['y']))[:2]
    if x>1.5: x/=W; y/=H
    r=int(W*.2); X,Y=int(x*W),int(y*H); x0,x1,y0,y1=max(0,X-r),min(W,X+r),max(0,Y-r),min(H,Y+r); a,b=I[y0:y1,x0:x1],O[y0:y1,x0:x1]
    ch=lambda x:(lambda L:np.hypot(L[...,1],L[...,2]))(cv2.cvtColor(x.astype(np.float32)/255,cv2.COLOR_BGR2LAB))
    n=float(((ch(a)>32)&(ch(b)<ch(a)*.45)).mean()); f=230/max(a.shape[:2]); p=[cv2.resize(t,None,fx=f,fy=f,interpolation=cv2.INTER_AREA) for t in(a,b)]; P=np.zeros((236,466,3),np.uint8)
    for k,t in enumerate(p): P[:t.shape[0],k*232:k*232+t.shape[1]]=t
    cv2.putText(P,h[:34],(3,226),0,.42,(0,255,255),1); return q,n,P
with Pool(4) as P: r=[t for t in P.map(one,[q for q in A if os.path.exists(f"hs/{q.replace(':','-')}.png")],chunksize=8) if t[1]>.004]
r.sort(key=lambda t:t[0]); print(len(A),len(r)); n=5
for s in range(0,len(r),40):
    g=[t[2] for t in r[s:s+40]]
    while len(g)%n: g.append(np.zeros_like(g[0]))
    cv2.imwrite(f'near{s//40}.jpg',np.vstack([np.hstack(g[i:i+n]) for i in range(0,len(g),n)]))
