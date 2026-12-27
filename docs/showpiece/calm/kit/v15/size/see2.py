import sys; sys.path[:0]=['w1','py','.']
import cv2,numpy as np,glob,os
from look import src,AT,X,R
o=[]
for h in sys.argv[2:]:
    I=src(h); H,W=I.shape[:2]; at=X.get(h,{}).get('at') or AT[f"{h}:{R[h]['h']}"][:2]; S=560; x0,y0=max(0,min(W-S,int(at[0]*W)-S//2)),max(0,min(H-S,int(at[1]*H)-S//2)); v=cv2.resize(I[y0:y0+S,x0:x0+S],(760,760),interpolation=cv2.INTER_CUBIC)
    for d,c in(('a',(255,255,0)),('a2',(60,255,60))):
        m=cv2.resize(cv2.imread(f'w1/{d}/{h}.png',0)[y0:y0+S,x0:x0+S],(760,760)); cv2.drawContours(v,cv2.findContours((m>127).astype(np.uint8),1,1)[0],-1,c,1)
    cv2.putText(v,h,(180,750),0,.55,(255,255,255),1,16); o.append(v)
while len(o)%4: o.append(o[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[i:i+4]) for i in range(0,len(o),4)]),[1,90])
