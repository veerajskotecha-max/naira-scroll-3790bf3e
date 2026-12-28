"""PYTHONPATH=py:../models:../all python3 q/lost.py : in every repaired picture, what stood in the untouched one and is gone now, and what is new (as a share of the piece)"""
import sys,cv2,json,numpy as np; sys.path[:0]=['on','q']
from fix import entry,picture
K=[l.strip() for l in open('on/good.txt') if l.strip() and not l.startswith('#')]; TR=json.load(open('q/truekeys.json')); K+= [k for k in TR if k not in K]; R=[]
import os
for k in K:
    t='on/true/'+k.replace(':','-')+'.png'; f=t if k in TR and os.path.exists(t) else 'on/fx/'+k.replace(':','-')+'.png'; b=cv2.imread(f)
    if b is None: print('none',k); continue
    a=picture(entry(k)['src']); w=300; h=round(a.shape[0]*w/a.shape[1]); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA).astype(int); b=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA).astype(int)
    A=(a.min(2)<205)|((a.max(2)-a.min(2))>38); B=(b.min(2)<205)|((b.max(2)-b.min(2))>38); d=np.ones((7,7),np.uint8)
    gone=A&(cv2.dilate(B.astype(np.uint8),d)==0); new=B&(cv2.dilate(A.astype(np.uint8),d)==0); R.append((round(gone.sum()/max(A.sum(),1),3),round(new.sum()/max(A.sum(),1),3),k))
R.sort(reverse=True); print('gone'); [print(*r) for r in R[:16]]
R.sort(key=lambda r:-r[1]); print('new'); [print(*r) for r in R[:16]]
