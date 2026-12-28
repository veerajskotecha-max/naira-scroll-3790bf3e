"""All bracelets (or rings) on her in one picture: PYTHONPATH=py python3 on/allw.py <w|rg> <out> <cols> <scale> [from to]"""
import cv2,json,sys,glob,os,numpy as np
B=cv2.imread('on/both.png').astype(np.float32); d=sys.argv[1]; L=sorted(os.path.basename(f)[:-4] for f in glob.glob(f'on/{d}/*.png')); c=int(sys.argv[3]); f=float(sys.argv[4]); x0,y0,x1,y1=(552,1262,944,1682) if d=='w' else (1040,810,1370,1130); T=[]
if len(sys.argv)>6: L=L[int(sys.argv[5]):int(sys.argv[6])]
for h in L:
    O=cv2.imread(f'on/{d}/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'on/{d}/{h}.json'))['at']; V=B.copy(); q=O[...,3:]/255; h0,w0=O.shape[:2]; V[y:y+h0,x:x+w0]=V[y:y+h0,x:x+w0]*(1-q)+O[...,:3]*q; t=cv2.resize(V[y0:y1,x0:x1],None,fx=f,fy=f,interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); cv2.putText(t,h.replace('-bracelet','')[:30],(3,11),0,.36,(0,0,200),1,16); T.append(t)
while len(T)%c: T.append(np.full_like(T[0],255))
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(T[k:k+c]) for k in range(0,len(T),c)]),[1,92]); print(len(L))
