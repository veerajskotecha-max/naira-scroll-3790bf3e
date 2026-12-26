"""python3 trio.py <out.jpg> <new dir> <handle:role> ... : the shop's photo, the white one so far, the new one"""
import sys,json,cv2,numpy as np
R=json.load(open('roles.json')); S=300; out,d=sys.argv[1:3]; C=[]
for q in sys.argv[3:]:
    k,r=q.split(':'); a=cv2.imread(f'w/{k}-{r}-a.png',0); ys,xs=np.where(a>60); O=cv2.imread(f'../stones/all/{k}__{R[k][r]}.jpg'); O=cv2.resize(O,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); m=int(max(x1-x0,y1-y0)*1.14); X=(x0+x1)//2-m//2+500; Y=(y0+y1)//2-m//2+500; c=[]
    for I in (O,cv2.imread(f'w/{k}-{r}.png'),cv2.imread(f'{d}/{k}-{r}.png')): P=cv2.copyMakeBorder(I,500,500,500,500,cv2.BORDER_REPLICATE); c.append(cv2.resize(P[Y:Y+m,X:X+m],(S,S),interpolation=cv2.INTER_AREA))
    P=np.vstack(c); cv2.putText(P,q[:34],(4,S-6),0,.42,(0,0,255),1,cv2.LINE_AA); C.append(P)
n=8; rows=[]
while len(C)%n: C.append(np.full_like(C[0],255))
cv2.imwrite(out,np.vstack([np.hstack(C[i:i+n]) for i in range(0,len(C),n)]),[1,88])
