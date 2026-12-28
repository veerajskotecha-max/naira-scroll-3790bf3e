"""One piece: the shop's own photographs above, what the trial shows below. PYTHONPATH=py python3 r25/refsheet.py <handle> [out]"""
import sys,json,cv2,numpy as np
from functools import lru_cache
S='S/'
@lru_cache(80)
def rd(f): return cv2.imread(S+'trial/app3/public/'+f,-1)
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
fl=lambda K,b=244:(K[...,:3]*(K[...,3:]/255.)+b*(1-K[...,3:]/255.)).astype(np.uint8)
def put(I,h=520,t=''):
    if I is None: I=np.full((h,200,3),200,np.uint8)
    k=h/I.shape[0]; I=cv2.resize(I,(max(1,round(I.shape[1]*k)),h),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); I=cv2.copyMakeBorder(I,20,4,0,6,cv2.BORDER_CONSTANT,value=(255,255,255)); cv2.putText(I,t[:int(I.shape[1]/7)],(2,14),0,.42,(0,0,200),1,16); return I
if __name__=='__main__':
    h=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else 'q/ref-%s.jpg'%h
    M={p['handle']:p for p in json.load(open('app3/src/more.json'))}; A=json.load(open('app3/src/also.json')); L=json.load(open(S+'ref/list.json')); p=M[h]
    a=[put(cv2.imread(S+'ref/'+x['file']),t=f"{x['i']} {x['name']}") for x in L[h]]
    b=[('tile piece',p['tile'].get('piece')),('tile on',p['tile'].get('on'))]+[(q['of']+' '+q['say'],q['src']) for q in (p.get('photos') or [])]+[('also '+q['of'],q['src']) for q in A.get(h,[])]
    b=[put(fl(cut(s)),t=t) for t,s in b if s]; R=[np.hstack(a),np.hstack(b)]; w=max(r.shape[1] for r in R); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,6,0,w-r.shape[1],cv2.BORDER_CONSTANT,value=(255,255,255)) for r in R]),[1,88]); print(out,w)
