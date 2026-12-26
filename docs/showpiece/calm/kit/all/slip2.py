"""Her slip, found by its edge: what is surely cloth and what is surely not are given, and all in between (deep shade, folds) goes to the side it is joined to without an edge."""
import cv2,numpy as np
from her import st,big,guided
def maps(F):
    B,G,R=[F[...,i] for i in range(3)]; lin=lambda v:np.where(v<.04045,v/12.92,((v+.055)/1.055)**2.4); b,g,r=lin(B),lin(G),lin(R); s=lambda x:cv2.GaussianBlur(x.astype(np.float32),(0,0),1.2)
    return s(b)/np.maximum(s(r),1e-4), s(g)/np.maximum(s(r),1e-4), s(r)
def find(F,first,keep=None,also=None):
    """first: what the colour rule was sure about (lit cloth)."""
    h,w=F.shape[:2]; br,gr,r=maps(F); L=cv2.cvtColor(F.astype(np.float32),cv2.COLOR_BGR2LAB); hue=np.degrees(np.arctan2(L[...,2],L[...,1])); ch=np.hypot(L[...,1],L[...,2])
    lit=first&(ch>50)&(L[...,0]>40); skin=(ch>18)&(ch<44)&(L[...,0]>38)&(br>.12)&(hue>25)&(hue<70)&~first
    m1=np.median(br[lit]) if lit.sum()>200 else np.percentile(br[first],25); m2=np.median(br[skin]) if skin.sum()>500 else .25; m1=max(m1,.008); mix=lambda t:float(np.exp(np.log(m1)+t*(np.log(m2)-np.log(m1)))); lo,hi=min(mix(.36),.085),min(mix(.60),.15)
    g1=np.median(gr[lit]) if lit.sum()>200 else .36; core=first&(br<lo)&(r>.02)&(gr>g1*.70); core=cv2.erode(core.astype(np.uint8),np.ones((3,3)))>0; core=big(core,h*w*.00006)
    if core.sum()<300: return None
    far=cv2.distanceTransform((~first).astype(np.uint8),cv2.DIST_L2,5)
    no=(br>hi)|(far>w*.09)|(L[...,0]<9)|(ch<9); no=cv2.erode(no.astype(np.uint8),np.ones((3,3)))>0
    if keep is not None: no|=keep; core&=~keep
    no&=~core&~(first&(hue>60)&(ch>45))
    M=np.zeros((h,w),np.int32); M[no]=1; M[core]=2
    # edges both in light (in stops, so that shade counts as much as light) and in colour
    lum=np.log2(np.maximum(cv2.GaussianBlur(r,(0,0),.8),.004)); a=(lum+8)/8*255; b=np.clip(br/.3,0,1)*255; c=np.clip((gr-.1)/.5,0,1)*255; X=np.dstack([a*1.0,b*.9,c*.7]); X=np.clip(X,0,255).astype(np.uint8); X=cv2.bilateralFilter(X,7,18,4)
    cv2.watershed(X,M); s=(M==2); s=cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3))); s=cv2.medianBlur(s,5)>0
    s|=first&(hue>62)&(ch>46); s=cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)))>0
    # small folds in the deepest shade that lie in the cloth: most of their edge is cloth
    gap=(~s)&(cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))>0)&(br<max(hi,.13)*1.15); c,lab,q,_=cv2.connectedComponentsWithStats(gap.astype(np.uint8)); ring=cv2.dilate(s.astype(np.uint8),np.ones((3,3)))>0; k3=np.ones((3,3),np.uint8)
    for i in range(1,c):
        x,y,ww,hh,n=q[i]
        if n>h*w*.005 or n<6: continue
        z=(slice(max(0,y-2),y+hh+2),slice(max(0,x-2),x+ww+2)); g=(lab[z]==i).astype(np.uint8); rim=(cv2.dilate(g,k3)>0)&(g==0)
        if rim.sum() and s[z][rim].mean()>.58: s[z]|=g>0
    # and small dark bays of skin that were counted in: most of their edge is not cloth
    bump=s&(cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))==0)&(L[...,0]<30); c,lab,q,_=cv2.connectedComponentsWithStats(bump.astype(np.uint8)); rest=s&~bump
    for i in range(1,c):
        x,y,ww,hh,n=q[i]
        if n>h*w*.006 or n<12: continue
        z=(slice(max(0,y-2),y+hh+2),slice(max(0,x-2),x+ww+2)); g=(lab[z]==i).astype(np.uint8); rim=(cv2.dilate(g,k3)>0)&(g==0)
        if rim.sum() and rest[z][rim].mean()<.5: s[z]&=g==0
    if also is not None: s|=cv2.morphologyEx((also&(hue>57)&(ch>28)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))>0
    if keep is not None: s&=~keep
    return s
def clean(F,s,keep=None):
    """What the cloth throws on the skin beside it is taken out: along the edge the skin has the colour it has a little further on; its light and shade stay."""
    L=cv2.cvtColor(F.astype(np.float32),cv2.COLOR_BGR2LAB); u=s.astype(np.uint8); e=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); out=(cv2.dilate(u,e(13))==0)&(L[...,0]>12); W=out.astype(np.float32); f=lambda x:cv2.GaussianBlur(x,(0,0),7); k=f(W); A=np.dstack([f(L[...,i]*W)/np.maximum(k,1e-4) for i in(1,2)])
    d=cv2.distanceTransform((~s).astype(np.uint8),cv2.DIST_L2,3); t=np.clip(1-(d-3.5)/5,0,1)*(d>0)*st(k,.02,.12); ch=np.hypot(L[...,1],L[...,2]); cA=np.hypot(A[...,0],A[...,1]); t=t*st(ch-cA*np.clip(L[...,0]/45,.4,1.15),1.5,9)
    if keep is not None: t=t*(1-cv2.GaussianBlur(keep.astype(np.float32),(0,0),2))
    q=np.clip(L[...,0]/45,.55,1.1); L[...,1]+=t*(A[...,0]*q-L[...,1]); L[...,2]+=t*(A[...,1]*q-L[...,2]); return np.clip(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR),0,1)
