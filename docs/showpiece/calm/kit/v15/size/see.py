"""An arm's photo near its piece with the outline in use and a scale: python3 r23/see.py <out> <px size> handle[:x:y] ..."""
import sys; sys.path[:0]=['w1','py','.']
import json,cv2,numpy as np,os
from look import src,AT,X,R
GR=json.load(open('w1/g/at.json')); out,S,*L=sys.argv[1:]; S=int(S); o=[]
for q in L:
    h,*c=q.split(':'); I=cv2.imread(f'w1/g/on/{h}.png') if h in GR else src(h); a=cv2.imread(f'w1/a/{h}.png',0); H,W=I.shape[:2]
    at=GR[h][1] if h in GR else X.get(h,{}).get('at') or AT[f"{h}:{R[h]['h']}"][:2]; cx,cy=(int(c[0]),int(c[1])) if c else (int(at[0]*W),int(at[1]*H)); x0,y0=max(0,min(W-S,cx-S//2)),max(0,min(H-S,cy-S//2)); k=760/S
    v=cv2.resize(I[y0:y0+S,x0:x0+S],(760,760),interpolation=cv2.INTER_CUBIC); m=cv2.resize(a[y0:y0+S,x0:x0+S],(760,760),interpolation=cv2.INTER_LINEAR); cs=cv2.findContours((m>127).astype(np.uint8),1,1)[0]; cv2.drawContours(v,cs,-1,(255,255,0),1)
    for t in range(x0//20*20+20,x0+S,20): cv2.line(v,(int((t-x0)*k),0),(int((t-x0)*k),6 if t%100 else 760),(0,0,255) if t%100 else (0,0,160),1); t%100==0 and cv2.putText(v,str(t),(int((t-x0)*k)+2,14),0,.45,(0,0,255),1,16)
    for t in range(y0//20*20+20,y0+S,20): cv2.line(v,(0,int((t-y0)*k)),(6 if t%100 else 760,int((t-y0)*k)),(0,0,255) if t%100 else (0,0,160),1); t%100==0 and cv2.putText(v,str(t),(8,int((t-y0)*k)-3),0,.45,(0,0,255),1,16)
    cv2.putText(v,h,(200,750),0,.55,(255,255,255),1,16); o.append(v)
n=4
while len(o)%n: o.append(o[0]*0)
cv2.imwrite(out,np.vstack([np.hstack(o[i:i+n]) for i in range(0,len(o),n)]),[1,90])
