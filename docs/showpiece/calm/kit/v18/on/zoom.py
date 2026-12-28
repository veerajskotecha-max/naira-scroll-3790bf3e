"""PYTHONPATH=py:../models:../all python3 on/zoom.py <out> <scale> <key[@x0,y0,x1,y1]> ...   photo over new, with ticks every 50 dots"""
import cv2,numpy as np,sys; sys.path[:0]=['on','q','../models','../all']
from fix import frame
out,z=sys.argv[1],float(sys.argv[2]); R=[]
for a in sys.argv[3:]:
    k,_,b=a.partition('@'); X,T,_=frame(k,2.); J=cv2.imread('on/fx/'+k.replace(':','-')+'.png'); h,w=X.shape[:2]; b=tuple(map(float,b.split(','))) if b else (0,0,900,h/2)
    def cut(I): s=I.shape[1]/900; c=I[max(0,int(b[1]*s)):int(b[3]*s),max(0,int(b[0]*s)):int(b[2]*s)]; return cv2.resize(c,(round((b[2]-b[0])*z),round((b[3]-b[1])*z)),interpolation=cv2.INTER_CUBIC)
    P=[cut(X)]+([cut(J)] if J is not None else [cut(T)]); 
    for q in P[:1]:
        for t in range(int(b[0]//50+1)*50,int(b[2]),50): cv2.line(q,(round((t-b[0])*z),0),(round((t-b[0])*z),q.shape[0]),(120,120,120),1); cv2.putText(q,str(t),(round((t-b[0])*z)+2,10),0,.36,(0,0,220),1,16)
        for t in range(int(b[1]//50+1)*50,int(b[3]),50): cv2.line(q,(0,round((t-b[1])*z)),(q.shape[1],round((t-b[1])*z)),(120,120,120),1); cv2.putText(q,str(t),(2,round((t-b[1])*z)-2),0,.36,(0,0,220),1,16)
    R.append(np.hstack(P))
w=max(r.shape[1] for r in R); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,6,0,w-r.shape[1],cv2.BORDER_CONSTANT,value=(200,200,200)) for r in R]),[1,92])
