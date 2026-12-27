"""Bands laid out along the marked line, ruler in dots. PYTHONPATH=py:w1:set:. python3 r25/flat.py <out> <handles…>"""
import sys,json; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from lines import Line; from strips import photo
P=json.load(open('r25/lines.json')); J=json.load(open('r25/joints.json')) if __import__('os').path.exists('r25/joints.json') else {}
AT_={'prism-riviere-bracelet':[(423,729),(462,730),(509,750),(559,778),(603,812),(641,848),(668,882)],'clover-garland-bracelet':[(424,841),(477,870),(529,899),(573,923)],'marquise-station-bracelet':[(420,780),(450,816),(483,855),(516,898)]}
out,*L=sys.argv[1:]; V=[]; W=1900
for h in L:
    I=photo(h); I=cv2.resize(I,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); b=Line(P[h],60); room=int(__import__('os').environ.get('ROOM',70)); k=W/(b.to-b.from_+70+room); U,Q=np.meshgrid(np.arange(W)/k+b.from_-70,np.arange(-66*k,66*k)/k); x,y=b.xy(U,Q); s=cv2.remap(I,x,y,cv2.INTER_CUBIC); t=np.full((30,W,3),255,np.uint8); cv2.putText(t,h,(4,13),0,.5,(0,0,200),1,16)
    for u in range(int(np.ceil(U[0,0]/10)*10),int(U[0,-1]),10):
        X=int((u-U[0,0])*k); cv2.line(t,(X,22 if u%50 else 14),(X,30),(0,0,0),1); 
        if u%20==0 and X>330: cv2.putText(t,str(u),(X-8,12),0,.36,(0,0,0),1,16)
        elif u%20==0: cv2.putText(t,str(u),(X-8,24),0,.36,(0,0,0),1,16)
    if h in AT_:
        q=np.array(AT_[h],float)*2; J[h]=[float(v) for v in b.uv(q[:,:1],q[:,1:])[0].ravel()]; print(h,[round(v) for v in J[h]],b.from_,b.to)
    for u in J.get(h,[]): X=int((u-U[0,0])*k); cv2.line(s,(X,0),(X,s.shape[0]),(255,255,0),1)
    c=s.shape[0]//2; s[c,::8]=(255,0,255)
    for v in (-30,-20,-10,10,20,30): cv2.line(s,(0,int(c+v*k)),(8,int(c+v*k)),(255,0,0),1)
    V+=[t,s]
cv2.imwrite(out,np.vstack(V),[1,88]); print(sum(v.shape[0] for v in V))
