"""a picture of a piece with a grid of tenths of its width: python3 q/measof.py <out> handle:jewel|whole|n ..."""
import sys; sys.path.insert(0,'q')
from miss import M,merged,pic
import cv2,numpy as np
D={p['handle']:merged(p) for p in M}; T=[]
for a in sys.argv[2:]:
    h,k=a.split(':'); q=D[h]; src=q['jewel']['src'] if k=='jewel' else q['whole']['src'] if k=='whole' else q['photos'][int(k)]['src']; I=pic(src); H,W=I.shape[:2]; s=500/W; J=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    for i in range(1,10):
        c=(60,60,230) if i==5 else (200,120,0); cv2.line(J,(i*50,0),(i*50,J.shape[0]),c,1); cv2.putText(J,f'.{i}',(i*50+2,9),0,.3,(0,0,0),1,16)
    for i in range(1,int(J.shape[0]/50)+1): cv2.line(J,(0,i*50),(500,i*50),(60,60,230) if i%5==0 else (200,120,0),1); cv2.putText(J,f'{i/10:.1f}',(2,i*50-2),0,.3,(0,0,0),1,16)
    t=np.full((700,506,3),235,np.uint8); J=J[:680]; t[18:18+J.shape[0],:500]=J; cv2.putText(t,f"{a} {W}x{H} {src.split('#')[0]}",(2,12),0,.38,(0,0,200),1,16); T.append(t)
c=5
while len(T)%c: T.append(np.full_like(T[0],255))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]),[1,90])
