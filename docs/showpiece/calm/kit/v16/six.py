"""six.py <out.jpg> <handles...>   cut-outs on white, large, three to a line."""
import sys,cv2,numpy as np
D='w1/o/'; R=[]
for h in sys.argv[2:]:
    I=cv2.imread(D+h+'.png',-1).astype(np.float32); a=I[:,:,3:]/255; J=I[:,:,:3]*a+255*(1-a); s=1000/max(J.shape[:2]); J=cv2.resize(J,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    K=np.full((1000,1000,3),255,np.uint8); K[:J.shape[0],:J.shape[1]]=np.clip(J,0,255).astype(np.uint8); cv2.putText(K,f'{h} x{s:.2f}',(10,985),0,.9,(0,0,200),2); R.append(K)
while len(R)%3: R.append(np.full((1000,1000,3),255,np.uint8))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]))
