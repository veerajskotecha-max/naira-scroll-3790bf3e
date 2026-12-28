"""a part of the photo, much enlarged, with a grid in dots; beside it the trial's picture: PYTHONPATH=py:../models:../all python3 on/lens.py <out> <zoom> <step> <key@x0,y0,x1,y1> ..."""
import cv2,numpy as np,sys; sys.path[:0]=['on','q','../models','../all']
from fix import frame
o,z,st=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); R=[]
def grid(C,x0,y0,x1,y1):
    d=cv2.resize(C,(int((x1-x0)*z),int((y1-y0)*z)),interpolation=cv2.INTER_CUBIC)
    for x in range(-(-x0//st)*st,x1,st): cv2.line(d,(int((x-x0)*z),0),(int((x-x0)*z),d.shape[0]),(120,120,120),1); cv2.putText(d,str(x),(int((x-x0)*z)+2,11),0,.38,(0,0,255),1)
    for y in range(-(-y0//st)*st,y1,st): cv2.line(d,(0,int((y-y0)*z)),(d.shape[1],int((y-y0)*z)),(120,120,120),1); cv2.putText(d,str(y),(2,int((y-y0)*z)-2),0,.38,(0,0,255),1)
    return d
for q in sys.argv[4:]:
    k,_,b=q.partition('@'); x0,y0,x1,y1=[int(v) for v in b.split(',')]; X,T,_=frame(k,2.); V=cv2.resize(T,X.shape[1::-1],interpolation=cv2.INTER_CUBIC); s=slice(y0*2,y1*2),slice(x0*2,x1*2); a=grid(X[s],x0,y0,x1,y1); e=cv2.resize(V[s],a.shape[1::-1],interpolation=cv2.INTER_CUBIC); R.append(np.hstack([a,np.full((a.shape[0],8,3),90,np.uint8),e]))
w=max(r.shape[1] for r in R); cv2.imwrite(o,np.vstack([np.pad(r,((0,8),(0,w-r.shape[1]),(0,0)),constant_values=230) for r in R]),[1,90])
