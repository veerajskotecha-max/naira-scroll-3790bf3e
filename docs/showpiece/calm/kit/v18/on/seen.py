"""PYTHONPATH=py python3 on/seen.py <out> <pair width> <cols> <key> ...   photo | new, from the finished sheets"""
import cv2,sys,numpy as np
out,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); P=[]
for k in sys.argv[4:]:
    I=cv2.imread('on/fx/'+k.replace(':','-')+'-see.jpg')
    if I is None: print('none',k); continue
    h,W=I.shape[0]//2,I.shape[1]//2; J=np.hstack([I[:h,:W],I[h:,:W]]); J=cv2.resize(J,(w,round(J.shape[0]*w/J.shape[1])),interpolation=cv2.INTER_AREA); b=np.full((14,w,3),255,np.uint8); cv2.putText(b,k,(2,11),0,.38,(0,0,0),1,16); P.append(np.vstack([b,J]))
R=[]
for i in range(0,len(P),c):
    g=P[i:i+c]; h=max(p.shape[0] for p in g); g=[cv2.copyMakeBorder(p,0,h-p.shape[0]+4,0,4,cv2.BORDER_CONSTANT,value=(200,200,200)) for p in g]; g+=[np.full_like(g[0],255)]*(c-len(g)); R.append(np.hstack(g))
cv2.imwrite(out,np.vstack(R),[1,91])
