"""PYTHONPATH=py python3 q/allphotos.py <out prefix> <rows per sheet> <height> <handle> ...   every photo of the shop, one piece a row, with its number"""
import cv2,sys,glob,re,numpy as np
o,n,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=sys.argv[4:]
for k in range(0,len(L),n):
    R=[]
    for h in L[k:k+n]:
        F=sorted(glob.glob(f'../ref/img/{h}~*.jpg'),key=lambda f:int(re.search(r'~(\d+)',f)[1])); T=[]
        for f in F:
            I=cv2.imread(f); s=H/I.shape[0]; I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); cv2.putText(I,re.search(r'~(\d+)',f)[1],(5,20),0,.7,(0,0,255),2,16); T.append(I)
        r=np.hstack(T); cv2.putText(r,h,(30,16),0,.5,(0,0,200),1,16); R.append(r)
    w=max(r.shape[1] for r in R); cv2.imwrite(f'{o}-{k//n}.jpg',np.vstack([np.hstack([r,np.full((r.shape[0],w-r.shape[1],3),255,np.uint8)]) for r in R]),[1,88]); print(f'{o}-{k//n}.jpg',w)
