"""Crop of her photo round the piece, with a grid in dots of the photo. PYTHONPATH=py:w1:set:.:r25 python3 r25/grid.py <out> <reach cm> <size> <handles…>"""
import sys; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from strips import photo
from bandmask import at
out,re,S,*L=sys.argv[1:]; S=int(S); V=[]
CM=dict(l.split(':') for l in open('r25/cm.txt').read().split()) if __import__('os').path.exists('r25/cm.txt') else {}
for h in L:
    I=photo(h); H,W=I.shape[:2]; K=at(h); D=__import__('os').environ.get('AT'); x,y=map(int,D.split(',')) if D else (int(K[0]*W),int(K[1]*H)); r=int(float(re)*float(CM.get(h,36))); x0,y0=max(0,x-r),max(0,y-r); c=I[y0:y+r,x0:x+r]; k=S/max(c.shape[:2]); c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); st=20 if k<6 else 10
    for g in range((x0//st+1)*st,x0+int(c.shape[1]/k),st): X=int((g-x0)*k); cv2.line(c,(X,0),(X,c.shape[0]),(255,255,0) if g%100 else (0,0,255),1); cv2.putText(c,str(g),(X+1,10),0,.36,(255,0,0),1,16)
    for g in range((y0//st+1)*st,y0+int(c.shape[0]/k),st): Y=int((g-y0)*k); cv2.line(c,(0,Y),(c.shape[1],Y),(255,255,0) if g%100 else (0,0,255),1); cv2.putText(c,str(g),(1,Y-1),0,.36,(255,0,0),1,16)
    cv2.putText(c,h,(40,c.shape[0]-8),0,.5,(0,0,255),1,16); o=np.full((S,S,3),255,np.uint8); o[:c.shape[0],:c.shape[1]]=c; V.append(o)
n=2; 
while len(V)%n: V.append(V[0]*0+255)
cv2.imwrite(out,np.vstack([np.hstack(V[i:i+n]) for i in range(0,len(V),n)]),[1,90])
