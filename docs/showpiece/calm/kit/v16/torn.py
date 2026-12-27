"""PYTHONPATH=py python3 r25/torn.py : every arm and hand cut-out on grey, and how rough its outline is (jagged steps away from the photo's own edge)"""
import json,cv2,numpy as np,sys
from PIL import Image
T=json.load(open('app3/src/tryon.json')); M={p['handle']:p for p in json.load(open('app3/src/more.json'))}; C={p['handle']:p for p in json.load(open('app3/src/calm.json'))}
cache={}
def cut(src):
    f,_,at=src.partition('#'); 
    if f not in cache: cache[f]=cv2.cvtColor(np.array(Image.open('app3/public/'+f).convert('RGBA')),cv2.COLOR_RGBA2BGRA)
    I=cache[f]
    if at:
        x,y,w,h=map(float,at.split(',')); H,W=I.shape[:2]; I=I[round(y*H):round((y+h)*H),round(x*W):round((x+w)*W)]
    return I
R=[]
for h,p in M.items():
    her={**C.get(h,{}).get('her',{}),**p.get('her',{}),**T.get(h,{})}; a=her.get('arm')
    if not a: continue
    I=cut(a['src']); A=(I[...,3]>127).astype(np.uint8); H,W=A.shape
    s=cv2.GaussianBlur(A.astype(np.float32),(0,0),max(3,W/60)); S=(s>.5).astype(np.uint8); d=cv2.absdiff(A,S); m=max(4,W//40); d[:m]=0; d[-m:]=0; d[:,:m]=0; d[:,-m:]=0
    n,l,st,ce=cv2.connectedComponentsWithStats(d); big=sorted([(int(st[i,4]),[round(float(v),2) for v in (ce[i]/[W,H])]) for i in range(1,n)],reverse=True)[:4]; R.append((sum(b[0] for b in big)/W/W*1e4,h,W,H,big))
R.sort(reverse=True)
if __name__=='__main__':
    for r in R[:24]: print(round(r[0],1),*r[1:])
    V=[]
    for r in R[:24]:
        p=M[r[1]]; her={**C.get(r[1],{}).get('her',{}),**p.get('her',{}),**T.get(r[1],{})}; I=cut(her['arm']['src']); a=I[...,3:]/255.; J=(I[...,:3]*a+np.array([255,90,200])*(1-a)).astype(np.uint8); k=min(330/J.shape[1],400/J.shape[0]); J=cv2.resize(J,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); Z=np.full((430,340,3),255,np.uint8); Z[24:24+J.shape[0],:J.shape[1]]=J; cv2.putText(Z,r[1][:40],(2,14),0,.42,(0,0,200),1,16); V.append(Z)
    cv2.imwrite('q/torn.jpg',np.vstack([np.hstack(V[i:i+8]) for i in range(0,24,8)]),[1,88])
