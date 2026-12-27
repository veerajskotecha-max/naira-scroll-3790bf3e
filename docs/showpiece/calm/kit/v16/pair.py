"""Before and after, side by side, round the piece. PYTHONPATH=py:w1:set:. python3 r25/pair.py <out> <handles…>"""
import sys; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from strips import photo; from bandmask import at
out,*L=sys.argv[1:]; V=[]
for h in L:
    I=photo(h); t=cv2.imread(f'r25/t/{h}.png'); a=cv2.imread(f'r25/t/{h}-a.png',0)/255.; H,W=I.shape[:2]; K=at(h); m=cv2.imread(f'r25/t/{h}-m.png',0); ys,xs=np.where(m>90); x,y=int((xs.min()+xs.max())/2),int((ys.min()+ys.max())/2); r=int(max(xs.max()-xs.min(),ys.max()-ys.min())*.62); A=(t*a[...,None]+np.float32([232,236,240])*(1-a[...,None])).astype(np.uint8)
    f=lambda J: cv2.resize(cv2.copyMakeBorder(J,r,r,r,r,cv2.BORDER_REPLICATE)[y:y+2*r,x:x+2*r],(480,480),interpolation=cv2.INTER_CUBIC); o=np.hstack([f(I),f(A)]); cv2.putText(o,h,(6,472),0,.5,(0,0,255),1,16); V.append(o)
while len(V)%2: V.append(V[0]*0+255)
cv2.imwrite(out,np.vstack([np.hstack(V[i:i+2]) for i in range(0,len(V),2)]),[1,90])
