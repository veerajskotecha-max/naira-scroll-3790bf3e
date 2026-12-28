"""Bracelets on her, near: PYTHONPATH=py python3 on/wsee.py <out> <per row> <scale> [x0,y0,x1,y1 cm] <handle[~Colour] or before:handle> ..."""
import cv2,json,sys,numpy as np
o,n,s=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); A=sys.argv[4:]; box=(10.4,25.2,19.2,33.6)
if A[0].count(',')==3: box=tuple(float(v) for v in A[0].split(',')); A=A[1:]
B0=cv2.imread('on/both.png').astype(np.float32); T=[]
for a in A:
    d='q/w-before' if a.startswith('before:') else 'on/w'; h=a.split(':')[-1]; W=cv2.imread(f'{d}/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'{d}/{h}.json'))['at']; B=B0.copy(); e=min(len(B)-y,len(W)); r=min(B.shape[1]-x,W.shape[1]); al=W[:e,:r,3:]/255; B[y:y+e,x:x+r]=B[y:y+e,x:x+r]*(1-al)+W[:e,:r,:3]*al
    c=B[int(box[1]*50):int(box[3]*50),int(box[0]*50):int(box[2]*50)]; c=cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); cv2.putText(c,a,(6,18),0,.55,(255,255,255),3,16); cv2.putText(c,a,(6,18),0,.55,(0,0,170),1,16)
    for i in range(int(box[2]-box[0])+1): cv2.line(c,(int(i*50*s),c.shape[0]),(int(i*50*s),c.shape[0]-(8 if i%5 else 18)),(0,0,220),1)
    T.append(c)
while len(T)%n: T.append(np.full_like(T[0],255))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+n]) for i in range(0,len(T),n)]),[1,93])
