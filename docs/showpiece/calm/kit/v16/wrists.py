"""All ring hands, whole, before | now"""
import cv2,numpy as np,sys,glob,os
T=[]; L=sorted(os.path.basename(f)[:-4] for f in glob.glob('w1/o/*.png')); L=[h for h in L if h.split('-')[-1] in('ring','band')]; a,b=int(sys.argv[1]),int(sys.argv[2])
def on(f):
    c=cv2.imread(f,-1).astype(np.float32); al=c[...,3:]/255; i=(c[...,:3]*al+np.float32([190,205,225])*(1-al)).astype(np.uint8); s=360/max(i.shape[:2]); i=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); o=np.full((364,364,3),255,np.uint8); o[:i.shape[0],:i.shape[1]]=i; return o
for h in L[a:b]: i=on(f'w1/o/{h}.png'); cv2.putText(i,h,(4,356),0,.45,(0,0,200),1); T.append(i)
while len(T)%5: T.append(np.full((364,364,3),255,np.uint8))
cv2.imwrite(sys.argv[3],np.vstack([np.hstack(T[k:k+5]) for k in range(0,len(T),5)]),[1,90]); print(len(L))
