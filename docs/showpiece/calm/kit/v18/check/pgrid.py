"""A finished picture (on/fx, else as it is in the build) with a grid in dots of 900.  PYTHONPATH=py:../models:../all python3 q/pgrid.py <out> <per row> <width> <key[@x0,y0,x1,y1]> ..."""
import sys,os,cv2,numpy as np
sys.path[:0]=['on','q','../models','../all']
from fix import entry,picture
out,per,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[]
for a in sys.argv[4:]:
    k,_,z=a.partition('@'); f='on/fx/'+k.replace(':','-')+'.png'; I=cv2.imread(f) if os.path.exists(f) else picture(entry(k)['src'])[...,:3]; I=cv2.resize(I,(1800,round(I.shape[0]*1800/I.shape[1])),interpolation=cv2.INTER_CUBIC); H=I.shape[0]//2
    x0,y0,x1,y1=[int(v) for v in z.split(',')] if z else (0,0,900,H); C=I[y0*2:y1*2,x0*2:x1*2]; s=W/C.shape[1]; C=cv2.resize(C,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); u=2*s; st=50 if x1-x0>450 else 20 if x1-x0>180 else 10
    for x in range(-(-x0//st)*st,x1,st): X=int((x-x0)*u); cv2.line(C,(X,0),(X,C.shape[0]),(255,120,120) if x%100 else (255,0,0),1); cv2.putText(C,str(x),(X+2,10),0,.36,(0,0,200),1,cv2.LINE_AA)
    for y in range(-(-y0//st)*st,y1,st): Y=int((y-y0)*u); cv2.line(C,(0,Y),(W,Y),(255,120,120) if y%100 else (255,0,0),1); cv2.putText(C,str(y),(2,Y+11),0,.36,(0,0,200),1,cv2.LINE_AA)
    C=np.vstack([np.full((16,W,3),225,np.uint8),C]); cv2.putText(C,a,(3,12),0,.4,(0,0,200),1,cv2.LINE_AA); L.append(C)
R=[]
for i in range(0,len(L),per):
    g=L[i:i+per]; m=max(x.shape[0] for x in g); g=[np.vstack([x,np.full((m-x.shape[0],W,3),255,np.uint8)]) for x in g]+[np.full((m,W,3),255,np.uint8)]*(per-len(g)); R.append(np.hstack([np.hstack([x,np.full((m,6,3),120,np.uint8)]) for x in g]))
cv2.imwrite(out,np.vstack(R),[1,92]); print(out,np.vstack(R).shape)
