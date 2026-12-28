"""PYTHONPATH=py python3 q/thumbs.py [write] : the small cut-outs of the older pieces against their repaired large pictures; `write` makes those that differ anew (old ones kept in q/thumbs-before/)"""
import cv2,json,numpy as np,os,shutil,sys
from PIL import Image
C=json.load(open('app3/src/calm.json')); P='app3/public/'; go='write' in sys.argv; os.makedirs('q/thumbs-before',exist_ok=True)
for p in C:
    w=p.get('whole') or {}; h=p.get('handle')
    if not w.get('thumb') or '#' in w['thumb'] or '#' in w['src']: print('skip',h,w.get('thumb')); continue
    keep='q/thumbs-before/'+os.path.basename(w['thumb']); T=cv2.imread(keep if os.path.exists(keep) else P+w['thumb'],-1); B=cv2.imread(P+w['src'],-1).astype(np.float32)/255
    if B.shape[2]==4: a=B[...,3:]; B=np.dstack([B[...,:3]*a+1-a])
    W=cv2.resize(B[...,:3],(T.shape[1],T.shape[0]),interpolation=cv2.INTER_AREA).clip(0,1); t=T.astype(np.float32)/255; ta=t[...,3] if T.shape[2]==4 else np.ones(T.shape[:2],np.float32); on=t[...,:3]*ta[...,None]+1-ta[...,None]
    d=np.abs(cv2.GaussianBlur(on,(0,0),1)-cv2.GaussianBlur(W,(0,0),1)).mean(2); m=ta>.5; s=float(d[m].mean()*255); r=round(B.shape[0]/B.shape[1]/(T.shape[0]/T.shape[1]),3)
    print(f'{h:32s} {T.shape} whole {B.shape[1]}x{B.shape[0]} ratio {r} difference {s:.1f}', 'alpha' if T.shape[2]==4 else 'no alpha')
    if go and s>5:
        if abs(r-1)>.005: k=260/max(B.shape[:2]); W=cv2.resize(B[...,:3],None,fx=k,fy=k,interpolation=cv2.INTER_AREA).clip(0,1); ta=np.zeros(W.shape[:2],np.float32)   # another cut of the photo: its outline from the white alone
        a=np.maximum(ta,1-W.min(2)); a=np.where(a<.012,0,a); c=((W-(1-a[...,None]))/np.maximum(a[...,None],1e-3)).clip(0,1)
        if not os.path.exists(keep): shutil.copy(P+w['thumb'],keep)
        O=(np.dstack([c[...,::-1],a])*255).round().astype(np.uint8); Image.fromarray(O,'RGBA').save(P+w['thumb'],'WEBP',quality=88,method=6); print('   written',os.path.getsize(keep)//1024,'->',os.path.getsize(P+w['thumb'])//1024,'KB')
