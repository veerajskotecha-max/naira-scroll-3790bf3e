# python3 r25/mark.py <out.jpg> <handle:cx,cy,radius_px[:folder]> … : cut-outs with a dot grid of their own pixels
import cv2,sys,numpy as np
V=[]
for a in sys.argv[2:]:
    h,q,*d=a.split(':'); cx,cy,r=map(int,q.split(',')); A=cv2.imread(f'{d[0] if d else "w1/o"}/{h}.png',-1); al=A[...,3:]/255.; I=(A[...,:3]*al+np.array([200,120,120])*(1-al)).astype(np.uint8); P=cv2.copyMakeBorder(I,r,r,r,r,cv2.BORDER_CONSTANT)[cy:cy+2*r,cx:cx+2*r]; z=900/(2*r); P=cv2.resize(P,(900,900),interpolation=cv2.INTER_CUBIC); st=20 if r>70 else 10
    for v in range(-(-(cx-r)//st)*st,cx+r,st): X=int((v-cx+r)*z); cv2.line(P,(X,0),(X,900),(0,255,0) if v%100 else (0,0,255),1); cv2.putText(P,str(v),(X+1,10),0,.35,(0,0,255),1,16)
    for v in range(-(-(cy-r)//st)*st,cy+r,st): Y=int((v-cy+r)*z); cv2.line(P,(0,Y),(900,Y),(0,255,0) if v%100 else (0,0,255),1); cv2.putText(P,str(v),(1,Y+11),0,.35,(0,0,255),1,16)
    V.append(P)
cv2.imwrite(sys.argv[1],np.hstack(V),[1,92])
