"""Her whole hand and arm out of the shop's own photo: PYTHONPATH=py:../models python3 on/hand1.py -> on/hand-m.npy, q/hand1.jpg"""
import cv2,numpy as np,sam,sys
I=cv2.imread('on/full/rouge-baguette-bracelet~3.jpg'); H,W=I.shape[:2]; k=1100/1600
P=[(395,650),(470,560),(520,480),(560,600),(480,700),(400,800),(300,860),(200,960),(110,1050),(645,300),(735,320),(780,365),(790,450),(700,430),(640,370),(600,350),(500,375),(520,345),(720,520),(330,790)]
N=[(300,300),(440,300),(200,600),(560,800),(550,950),(560,730),(560,305),(850,480),(780,640),(60,850),(90,920),(690,620),(250,480),(420,440),(840,350),(600,390),(655,450),(740,490)]
e=sam.embed('rb3full',I); pts=[(x/k/W,y/k/H) for x,y in P+N]; m,s=sam.mask(e,pts,[1]*len(P)+[0]*len(N),None,None) if 0 else (None,None)
r=sam.mask(e,pts,[1]*len(P)+[0]*len(N)); print(type(r),[getattr(x,'shape',x) for x in r] if isinstance(r,(tuple,list)) else r.shape); m=r[0] if isinstance(r,(tuple,list)) else r; np.save('on/hand-m.npy',m)
v=I.copy().astype(np.float32); mm=cv2.resize(m.astype(np.float32),(W,H)); a=(mm>0)[...,None] if mm.min()<-1 else (mm>.5)[...,None]; v=np.where(a,v,v*.35+np.float32([120,60,0])*.65); cv2.imwrite('q/hand1.jpg',cv2.resize(v.clip(0,255).astype(np.uint8),(round(W*k*1.2),round(H*k*1.2)),interpolation=cv2.INTER_AREA),[1,90])
