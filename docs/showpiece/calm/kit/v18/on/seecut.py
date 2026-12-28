"""PYTHONPATH=py python3 on/seecut.py <out> <height> <name> ...   the cut-outs on dark blue"""
import cv2,sys,numpy as np
T=[]
for n in sys.argv[3:]:
    I=cv2.imread(f'on/er/{n}-see.jpg'); s=int(sys.argv[2])/I.shape[0]; I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); cv2.putText(I,n,(4,14),0,.42,(255,255,255),1,16); T.append(I)
W=2200; rows=[]; r=[]; w=0
for t in T:
    if w+t.shape[1]>W and r: rows.append(r); r=[]; w=0
    r.append(t); w+=t.shape[1]+6
rows.append(r); m=max(sum(t.shape[1]+6 for t in r) for r in rows); out=[]
for r in rows: x=np.hstack([np.hstack([t,np.full((t.shape[0],6,3),255,np.uint8)]) for t in r]); out.append(np.hstack([x,np.full((x.shape[0],m-x.shape[1],3),255,np.uint8)]))
cv2.imwrite(sys.argv[1],np.vstack(out),[1,90]); print(np.vstack(out).shape)
