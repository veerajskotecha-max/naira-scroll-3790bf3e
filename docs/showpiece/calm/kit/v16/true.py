"""every piece: its product photograph beside what is laid on her, for colour and metal. PYTHONPATH=py python3 r25/true.py -> q/true-<n>.jpg, and the numbers that differ most"""
import json,cv2,numpy as np
from functools import lru_cache
@lru_cache(60)
def rd(f): return cv2.imread('app3/public/'+f,-1)
def cut(ref):
    f,_,r=ref.partition('#'); I=rd(f)
    if I is None: return None
    if I.ndim==2: I=cv2.cvtColor(I,cv2.COLOR_GRAY2BGR)
    H,W=I.shape[:2]
    if r:
        v=[float(x) for x in r.split(',')]
        if len(v)==4: x,y,w,h=v; I=I[round(y*H):round((y+h)*H),round(x*W):round((x+w)*W)]
        else: t,h,_=v; I=I[round(t*W):round((t+h)*W)]
    return I if I.shape[2]==4 else np.dstack([I,np.full(I.shape[:2],255,np.uint8)])
M=json.load(open('app3/src/more.json')); T=json.load(open('app3/src/tryon.json')); V=[]; R=[]
fl=lambda K,b=244:(K[...,:3]*(K[...,3:]/255.)+b*(1-K[...,3:]/255.)).astype(np.uint8)
def fit(K,s=132):
    k=s/max(K.shape[:2]); K=cv2.resize(K,(max(1,round(K.shape[1]*k)),max(1,round(K.shape[0]*k))),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); o=np.full((s,s,3),244,np.uint8); y,x=(s-K.shape[0])//2,(s-K.shape[1])//2; o[y:y+K.shape[0],x:x+K.shape[1]]=K; return o
for p in M:
    h=p['handle']; t=T.get(h,{}); a=cut(p['tile']['piece']); b=None
    if 'lobe' in t: b=cut(t['lobe']['src']); B=fl(b)
    elif 'arm' in t:
        b=cut(t['arm']['src']); B=fl(b); at=t['arm'].get('at'); 
        if at: H,W=B.shape[:2]; r=int(.34*W if t['arm']['w']>9 else .3*W); cx,cy=int(at[0]*W),int(at[1]*H); B=cv2.copyMakeBorder(B,r,r,r,r,cv2.BORDER_REPLICATE)[cy:cy+2*r,cx:cx+2*r]
    elif 'bust' in t: 
        u=t['bust']; s=(u.get('over') or {}).get('src') or u.get('src') or p['her']['on']; b=cut(s); B=fl(b)
        if not u.get('over'): H,W=B.shape[:2]; B=B[H//4:H]
    if b is None: B=np.full((9,9,3),200,np.uint8)
    q=np.hstack([fit(fl(a)),fit(B)]); q=cv2.copyMakeBorder(q,13,0,0,6,cv2.BORDER_CONSTANT,value=(255,255,255)); cv2.putText(q,h[:36],(2,10),0,.34,(0,0,200),1,16); V.append(q)
n=9
for i in range(0,len(V),72):
    c=V[i:i+72]; c+=[np.full_like(V[0],255)]*(-len(c)%n); cv2.imwrite(f'q/true-{i//72}.jpg',np.vstack([np.hstack(c[j:j+n]) for j in range(0,len(c),n)]),[1,88])
print(len(V),V[0].shape)
