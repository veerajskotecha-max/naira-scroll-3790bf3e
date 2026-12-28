"""The three ear cuffs on her whole ear with a centimetre grid: PYTHONPATH=py python3 on/cuffs.py q/cuffs.jpg"""
import sys; sys.path[:0]=['on']
import cv2,numpy as np,ears as E
K=110; big=cv2.resize(E.HER,None,fx=K/50,fy=K/50,interpolation=cv2.INTER_CUBIC); O=[]
for h in ('crystal-pear-ear-cuff','emerald-square-ear-cuff','molten-wave-ear-cuff'):
    D=E.put(big.copy(),h,K); x0,y0,x1,y1=[int(k*K) for k in (16.6,.2,21.8,6.8)]; o=D[y0:y1,x0:x1].clip(0,255).astype(np.uint8).copy()
    if 'grid' in sys.argv:
        for x in range(17,22): cv2.line(o,(x*K-x0,0),(x*K-x0,o.shape[0]),(255,255,255),1); cv2.putText(o,str(x),(x*K-x0+2,10),0,.4,(255,0,0),1)
        for y in range(1,7): cv2.line(o,(0,y*K-y0),(o.shape[1],y*K-y0),(255,255,255),1); cv2.putText(o,str(y),(2,y*K-y0-2),0,.4,(255,0,0),1)
    O.append(o)
cv2.imwrite(sys.argv[1],np.hstack(O),[1,92])
