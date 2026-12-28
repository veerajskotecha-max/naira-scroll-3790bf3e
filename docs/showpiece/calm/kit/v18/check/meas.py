"""PYTHONPATH=py python3 q/meas.py <kind> <out> <from> <to> [size] : the part of the whole picture that is shown (its box), large, with a grid of tenths of its width"""
import cv2,sys,numpy as np; sys.path.insert(0,'q')
from miss import M,merged,kind,pic
want,out,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); S=int(sys.argv[5]) if len(sys.argv)>5 else 460; T=[]
P=[merged(p) for p in M if kind(p)==want and not (merged(p).get('real') or {}).get('cm')][a:b]
for q in P:
    w=q['whole']; I=pic(w['src']); H,W=I.shape[:2]; ar=w['ar']
    if w.get('box'): x,y,k=w['box']; I=I[max(0,round(y*W)):round((y+k*ar)*W),round(x*W):round((x+k)*W)]
    h0,w0=I.shape[:2]; s=min(S/w0,S/h0); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h0,w0=I.shape[:2]; t=np.full((S+44,S+20,3),255,np.uint8); t[34:34+h0,:w0]=I; u=w0/10
    for k in range(0,11): cv2.line(t,(int(k*u),34),(int(k*u),34+h0),(255,120,0) if k%5 else (0,0,255),1)
    for k in range(0,int(h0/u)+1): cv2.line(t,(0,34+int(k*u)),(w0,34+int(k*u)),(255,120,0) if k%5 else (0,0,255),1)
    say=' '.join((q.get('real') or {}).get('say') or []).replace('\xa0',' ').replace('×','x'); cv2.putText(t,q['handle'],(2,12),0,.45,(0,0,200),1,16); cv2.putText(t,say[:74],(2,27),0,.36,(0,0,0),1,16); T.append(t)
c=5
while len(T)%c: T.append(np.full_like(T[0],255))
cv2.imwrite(out,np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]),[1,90])
