"""the first photograph of every piece on two sheets: PYTHONPATH=py python3 r24/firsts.py [n: which photograph] -> q/firsts0.jpg, q/firsts1.jpg"""
import json,cv2,numpy as np,sys
from functools import lru_cache
P='app3/public/p/'; N=int(sys.argv[1]) if len(sys.argv)>1 else 0
@lru_cache(40)
def im(f): return cv2.imread(P+f,cv2.IMREAD_UNCHANGED)
def cut(src):
    f,_,h=src.partition('#'); f=f.replace('p/',''); I=im(f)
    if I is None: return None
    if I.shape[2]==4: a=I[...,3:].astype(np.float32)/255; I=(I[...,:3]*a+255*(1-a)).astype(np.uint8)
    n=[float(x) for x in h.split(',')] if h else []; H,W=I.shape[:2]
    if len(n)==3: return I[int(n[0]*W):int((n[0]+n[1])*W)]
    if len(n)==4: return I[int(n[1]*H):int((n[1]+n[3])*H),int(n[0]*W):int((n[0]+n[2])*W)]
    return I
o=[]; L=json.load(open('app3/src/more.json'))+json.load(open('app3/src/calm.json'))
for p in L:
    ph=p.get('photos') or []; j=ph[N]['src'] if len(ph)>N else (p.get('jewel') or p.get('whole') or p.get('her') or {}).get('src') if not N else None; I=cut(j) if j else None; C=np.full((156,124,3),255,np.uint8)
    if I is not None: s=min(118/I.shape[1],138/I.shape[0]); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); y=(140-I.shape[0])//2; x=(124-I.shape[1])//2; C[y:y+I.shape[0],x:x+I.shape[1]]=I
    else: print('none',p.get('handle'))
    cv2.putText(C,p['handle'][:21],(1,152),0,.3,(0,0,200),1,16); o.append(C)
while len(o)%15: o.append(np.full((156,124,3),255,np.uint8))
R=[np.hstack(o[i:i+15]) for i in range(0,len(o),15)]; k=len(R)//2+1; cv2.imwrite('q/firsts0.jpg',np.vstack(R[:k]),[1,92]); cv2.imwrite('q/firsts1.jpg',np.vstack(R[k:]),[1,92]); print(len(L))
