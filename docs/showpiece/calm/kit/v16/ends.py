"""The two ends of a band, large. python3 r25/ends.py <out> <handles…>"""
import sys; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from strips import photo
out,*L=sys.argv[1:]; V=[]
for h in L:
    I=photo(h); t=cv2.imread(f'r25/t/{h}.png'); a=cv2.imread(f'r25/t/{h}-a.png',0)/255.; m=cv2.imread(f'r25/t/{h}-m.png',0); ys,xs=np.where(m>90); A=(t*a[...,None]+np.float32([232,236,240])*(1-a[...,None])).astype(np.uint8); row=[]
    for x in (xs.min(),xs.max()):
        y=int(ys[abs(xs-x)<6].mean()); r=62
        for J in (I,A): row.append(cv2.resize(cv2.copyMakeBorder(J,r,r,r,r,cv2.BORDER_REPLICATE)[y:y+2*r,x:x+2*r],(470,470),interpolation=cv2.INTER_CUBIC))
    o=np.hstack(row); cv2.putText(o,h,(6,460),0,.6,(0,0,255),1,16); V.append(o)
cv2.imwrite(out,np.vstack(V),[1,90])
