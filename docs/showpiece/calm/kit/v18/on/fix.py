"""A picture of the trial repaired from the shop's own photo of it, in the same frame (all points in dots of the 900-wide picture).
PYTHONPATH=py:../models:../all python3 on/fix.py grid <out> <key> <key>   ...  | try <key> ...  | write <key> ..."""
import cv2,numpy as np,json,sys,os; sys.path[:0]=['../models','../all','on','q']
from scipy import ndimage as nd
J=[e for i in range(4) for e in json.load(open(f'q/cmp/r{i}.json'))]; sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2)
def entry(key): h,role,n=key.split(':'); return next(e for e in J if e['h']==h and e['role']==role and e['n']==int(n))
def picture(src):
    """as it was before any repair"""
    f,_,p=src.partition('#'); k='q/keep-s/'+os.path.basename(f); I=cv2.imread(k if os.path.exists(k) else 'app3/public/'+f,-1); 
    if I.ndim==3 and I.shape[2]==4: a=I[...,3:].astype(np.float32)/255; I=(I[...,:3]*a+255*(1-a)).round().astype(np.uint8)
    if not p: g=BIG.get(os.path.basename(f)); return I if not g else cv2.resize(I,(g,round(I.shape[0]*g/I.shape[1])),interpolation=cv2.INTER_CUBIC)
    w=I.shape[1]; n=[float(v) for v in p.split(',')]; return I[round(n[0]*w):round((n[0]+n[1])*w)]
_f={}
BIG={'heart-solitaire-huggies-whole.webp':900}   # pictures that were stored too small: they are written anew at this width
def frame(key,S=1.4):
    """(the shop's photo laid as the picture lies, S times as fine; the picture; the way from one to the other)"""
    if (key,S) in _f: return _f[key,S]
    from cmp import feat,match
    e=entry(key); I=cv2.imread(f"on/full/{e['h']}~{e['photo']}.jpg"); T=picture(e['src']); W=T.shape[1]; f=900/W; n,M=match(feat(T),feat(I))
    # finer: once more with the photo already in place
    M2=M.copy()*f; V=cv2.warpAffine(I,M2,(900,round(T.shape[0]*f)),flags=cv2.INTER_AREA); n2,D=match(feat(cv2.resize(T,V.shape[1::-1],interpolation=cv2.INTER_AREA) if f!=1 else T),feat(V))
    if D is not None and n2>=n*.7: A=np.vstack([M2,[0,0,1]]); M2=(np.vstack([D,[0,0,1]])@A)[:2]
    H=round(T.shape[0]*f); X=cv2.warpAffine(I,M2*S,(round(900*S),round(H*S)),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); _f[key,S]=(X,T,M2); return _f[key,S]
def grid(out,keys,w=960,sheet=2):
    P=[]
    for q in keys:
        k,_,z=q.partition('@'); V,T,_=frame(k,2.); H=V.shape[0]//2; x0,y0,x1,y1=[int(v) for v in z.split(',')] if z else (0,0,900,H); C=V[y0*2:y1*2,x0*2:x1*2]; s=w/C.shape[1]; C=cv2.resize(C,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); u=s*2; step=50 if x1-x0>500 else 25 if x1-x0>240 else 10
        G=C.copy()
        for x in range(-(-x0//step)*step,x1,step): cv2.line(G,(int((x-x0)*u),0),(int((x-x0)*u),C.shape[0]),(255,255,255),1); cv2.line(G,(int((x-x0)*u)+1,0),(int((x-x0)*u)+1,C.shape[0]),(0,0,0),1)
        for y in range(-(-y0//step)*step,y1,step): cv2.line(G,(0,int((y-y0)*u)),(C.shape[1],int((y-y0)*u)),(255,255,255),1); cv2.line(G,(0,int((y-y0)*u)+1),(C.shape[1],int((y-y0)*u)+1),(0,0,0),1)
        C=cv2.addWeighted(C,.74,G,.26,0)
        for x in range(-(-x0//step)*step,x1,step*2): cv2.putText(C,str(x),(int((x-x0)*u)+2,10),0,.36,(0,0,220),1,16)
        for y in range(-(-y0//step)*step,y1,step*2): cv2.putText(C,str(y),(2,int((y-y0)*u)-2),0,.36,(0,0,220),1,16)
        b=np.full((14,C.shape[1],3),255,np.uint8); cv2.putText(b,q,(2,11),0,.38,(0,0,0),1,16); P.append(np.vstack([b,C]))
    h=max(p.shape[0] for p in P); P=[np.vstack([p,np.full((h-p.shape[0],p.shape[1],3),235,np.uint8)]) for p in P]; O=np.hstack([np.hstack([p,np.full((h,6,3),0,np.uint8)]) for p in P]); cv2.imwrite(out,O,[1,90]); print(out,O.shape)
if __name__=='__main__':
    if sys.argv[1]=='grid': grid(sys.argv[2],sys.argv[3:])
