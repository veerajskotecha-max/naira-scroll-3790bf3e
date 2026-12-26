"""A photo of a piece on its beige set -> the same photo on white, with its own shadow. python3 white.py <out dir> <handle:c|w> ...
   The ground behind the piece is carried on from beside it, and the photo is divided by it: the ground becomes white, the shadow stays."""
import sys, json, os; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
from scipy import ndimage as nd
S='S/'; R=json.load(open(S+'all/roles.json'))
def load(h,r): return cv2.imread(S+f'stones/all/{h}__{R[h][r]}.jpg')
def jewel(I):
    """Where the piece is: detail that runs in more than one direction (the edge of the plinth runs in one), or a colour the set does not have; and what hangs together with it."""
    h,w=I.shape[:2]; L=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.float32); g=cv2.GaussianBlur(L,(0,0),1.1)
    X=[cv2.Sobel(g[...,c],cv2.CV_32F,1,0) for c in range(3)]; Y=[cv2.Sobel(g[...,c],cv2.CV_32F,0,1) for c in range(3)]
    xx,yy,xy=(cv2.GaussianBlur(sum(a*b for a,b in zip(p,q)),(0,0),6) for p,q in ((X,X),(Y,Y),(X,Y)))
    G=np.sqrt(sum(a*a+b*b for a,b in zip(X,Y))); tr=xx+yy; dt=np.sqrt((xx-yy)**2+4*xy**2); lo=np.sqrt(np.maximum((tr-dt)/2,0)); top=np.percentile(lo,99)
    core=lo>max(5,.26*top); s=cv2.GaussianBlur(L,(0,0),1.6)
    far=~cv2.dilate(core.astype(np.uint8),np.ones((61,61))).astype(bool); far=far if far.mean()>.05 else ~core
    base=np.median(L[far][:,1:],axis=0); spread=max(2.5,np.percentile(np.hypot(L[far][:,1]-base[0],L[far][:,2]-base[1]),90))
    ch=np.hypot(s[...,1]-base[0],s[...,2]-base[1]); strong=ch>max(20,3.2*spread); weak=(ch>max(11,1.9*spread))|(lo>.12*top)
    core|=strong&(cv2.GaussianBlur(core.astype(np.float32),(0,0),22)>.02)
    n,lab=cv2.connectedComponents((weak|core).astype(np.uint8)); hit=np.unique(lab[core]); m=np.isin(lab,hit[hit>0])&(core|weak)
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    # small holes are part of the piece: a plain face of gold, a bright stone
    n,lab,st,_=cv2.connectedComponentsWithStats(1-m)
    for i in range(1,n):
        if st[i,4]<.0016*h*w: m[lab==i]=1
    n,lab,st,_=cv2.connectedComponentsWithStats(m); keep=np.zeros_like(m)
    if n>1:
        score=[ (lo*(lab==i)).sum()+(np.minimum(ch,40)*(lab==i)).sum()*.5 for i in range(1,n)]; big=max(score)
        for i in range(1,n):
            t=nd.distance_transform_edt(lab==i).max()
            if score[i-1]>.035*big and t>3.5: keep[lab==i]=1
    return keep.astype(bool),G
def fill(B,hole):
    """Even fill of a hole, coarse to fine."""
    def go(F,H,it):
        if min(H.shape)<12 or not H.any(): return F
        h,w=H.shape; F2=cv2.resize(F*(~H)[...,None].astype(np.float32),(w//2,h//2),interpolation=cv2.INTER_AREA); W=cv2.resize((~H).astype(np.float32),(w//2,h//2),interpolation=cv2.INTER_AREA); H2=W<.5; F2=F2/np.maximum(W,1e-3)[...,None]
        F2[H2]=0; s=go(F2,H2,it); F=F.copy(); F[H]=cv2.resize(s,(w,h),interpolation=cv2.INTER_LINEAR)[H]
        for _ in range(it): F[H]=cv2.blur(F,(3,3),borderType=cv2.BORDER_REPLICATE)[H]
        return F
    return go(B,hole,24)
def white(I):
    h,w=I.shape[:2]; m,G=jewel(I); F=I.astype(np.float32)/255
    dist=nd.distance_transform_edt(~m); near=dist<46; B=fill(F,near); B=cv2.GaussianBlur(B,(0,0),3)
    q=F/np.maximum(B,.05); # white balance and light of the set, taken off
    # the piece itself keeps its light: only the colour of the set is taken off, and nothing burns out
    far=dist>60; far=far if far.mean()>.02 else dist>20; med=np.median(F[far],axis=0) if far.any() else np.array([.8,.86,.92]); med=med.astype(np.float32); lum=float(med.mean())
    p=F*(lum/med)**.8*(.93/np.clip(lum,.72,.95)); top=p.max(2,keepdims=True); p=p*np.where(top>.86,(.86+.14*(1-np.exp(-(top-.86)/.16)))/np.maximum(top,1e-3),1)
    # beside the piece only what is darker than the ground stays: its shadow, without colour, and it goes out with the distance
    away=np.clip((dist-1.5)/4,0,1)[...,None]; out=np.clip((46-dist)/30,0,1)[...,None]
    sh=np.clip(cv2.GaussianBlur(q.min(2) if 0 else q.mean(2),(0,0),2.2),0,1)[...,None]; sh=1-(1-sh)*out*.85
    tint=np.array([.985,.992,1.],np.float32); shade=1-(1-sh)*np.array([1.0,.97,.93],np.float32)
    o=p*(1-away)+shade*away; o[dist>=46]=1
    return np.clip(o*255,0,255).astype(np.uint8),m
def one(a):
    out,x=a; k,r=x.split(':')
    if R[k][r] is None: return
    o,m=white(load(k,r)); cv2.imwrite(f'{out}/{k}-{r}.jpg',o,[1,93]); cv2.imwrite(f'{out}/{k}-{r}-m.png',m.astype(np.uint8)*255)
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); out=sys.argv[1]; os.makedirs(out,exist_ok=True); A=sys.argv[2:]
    if A[0]=='all': A=[f'{k}:{r}' for k in R for r in A[1]]
    with Pool(4) as P: P.map(one,[(out,x) for x in A],chunksize=2)
