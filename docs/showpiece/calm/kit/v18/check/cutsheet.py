"""The cut halves of on/bc/<n>-see.jpg on one sheet: python3 q/cutsheet.py <out> <per row> <height> <name>…"""
import sys,cv2,numpy as np
out,per,hh=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); T=[]
for n in sys.argv[4:]:
    I=cv2.imread(f'on/bc/{n}-see.jpg'); f=min(hh/I.shape[0],1.6*hh/(I.shape[1]/2)); I=cv2.resize(I,None,fx=f,fy=f,interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC)[:,I.shape[1]//2 and int(I.shape[1]*f)//2:]; c=np.full((hh,int(1.6*hh),3),255,np.uint8); c[:I.shape[0],:min(I.shape[1],c.shape[1])]=I[:hh,:c.shape[1]]; cv2.putText(c,n,(4,16),0,.55,(0,0,255),2,16); T.append(c)
while len(T)%per: T.append(np.full_like(T[0],255))
cv2.imwrite(out,np.vstack([np.hstack(T[k:k+per]) for k in range(0,len(T),per)]),[1,88])
