"""PYTHONPATH=py:../models:../all python3 on/three.py <out> <height> <per row> <key[@x0,y0,x1,y1]> ...   photo | as it was | new"""
import cv2,numpy as np,sys,os
sys.path[:0]=['on','q','../models','../all']
from fix import frame
out,h,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); R=[]
for a in sys.argv[4:]:
    k,_,b=a.partition('@'); X,T,_=frame(k,1.4); f='on/fx/'+k.replace(':','-')+'.png'; J=cv2.imread(f) if os.path.exists(f) else T; W=900; H=round(T.shape[0]*900/T.shape[1]); I=[cv2.resize(i,(W*2,H*2),interpolation=cv2.INTER_AREA if i.shape[1]>W*2 else cv2.INTER_CUBIC) for i in (X,T,J)]
    if b: x0,y0,x1,y1=[int(float(v)) for v in b.split(',')]
    else: d=I[2].min(2)<246; ys=np.where(d.any(1))[0]; xs=np.where(d.any(0))[0]; p=18; y0,y1,x0,x1=max(ys[0]//2-p,0),min(ys[-1]//2+p,H),max(xs[0]//2-p,0),min(xs[-1]//2+p,W)
    c=[i[y0*2:y1*2,x0*2:x1*2] for i in I]; s=h/c[0].shape[0]; c=[cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC) for i in c]; t=np.hstack([np.hstack([i,np.full((i.shape[0],4,3),150,np.uint8)]) for i in c]); q=np.full((16,t.shape[1],3),230,np.uint8); cv2.putText(q,f'{k} [{x0},{y0},{x1},{y1}]',(3,12),0,.38,(0,0,0),1,cv2.LINE_AA); R.append(np.vstack([q,t]))
L=[]
for i in range(0,len(R),cols):
    r=R[i:i+cols]; m=max(x.shape[0] for x in r); L.append(np.hstack([np.vstack([x,np.full((m-x.shape[0],x.shape[1],3),230,np.uint8)]) for x in r]))
w=max(r.shape[1] for r in L); cv2.imwrite(out,np.vstack([np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),230,np.uint8)]) for r in L]),[1,92]); print(out,w,sum(r.shape[0] for r in L))
