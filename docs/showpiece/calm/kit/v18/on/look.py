"""PYTHONPATH=py:../models:../all python3 on/look.py <out> <height> <cols> <key[@x0,y0,x1,y1]> ...   photo | trial now, cropped to the piece"""
import cv2,numpy as np,sys; sys.path[:0]=['on','q','../models','../all']
from fix import frame,picture,entry
out,hh,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); T=[]
for a in sys.argv[4:]:
    k,_,b=a.partition('@')
    try: X,_,_=frame(k,2.); G=picture(entry(k)['src'])
    except Exception as e: print('!!',k,repr(e)[:100]); continue
    s=G.shape[1]/900
    if b: b=[float(v) for v in b.split(',')]
    else:
        m=G.min(2)<235; y=np.where(m.sum(1)>2)[0]; x=np.where(m.sum(0)>2)[0]; b=[max(0,x[0]/s-14),max(0,y[0]/s-14),min(900,x[-1]/s+14),min(G.shape[0]/s,y[-1]/s+14)]
    def cut(I): z=I.shape[1]/900; q=I[int(b[1]*z):int(b[3]*z),int(b[0]*z):int(b[2]*z)]; f=hh/q.shape[0]; return cv2.resize(q,(round(q.shape[1]*f),hh),interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)
    P=np.hstack([cut(X),cut(G)]); P=cv2.copyMakeBorder(P,16,3,3,3,cv2.BORDER_CONSTANT,value=(225,225,225)); cv2.putText(P,f"{k} [{','.join(str(round(v)) for v in b)}]",(5,12),0,.4,(0,0,0),1,16); T.append(P)
R=[np.hstack(T[i:i+c]) for i in range(0,len(T),c)]; w=max(r.shape[1] for r in R); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT,value=(225,225,225)) for r in R]),[1,90]); print(out,[r.shape for r in R])
