"""The old red and saffron garment that still showed in two of her photographs. PYTHONPATH=py python3 r22/corner.py [write]"""
import sys,os,glob,shutil,cv2,numpy as np; from PIL import Image
K='q/corner-before/'; os.makedirs(K,exist_ok=True); s=lambda v,p,q:np.clip((v-p)/(q-p),0,1); lab=lambda I:cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_RGB2LAB); rgb=lambda L:(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2RGB).clip(0,1)*255).round().astype(np.uint8)
def crescent(I):
    H,W=I.shape[:2]; L=lab(I); l,a,b=cv2.split(L); c=np.hypot(a,b); slip=cv2.morphologyEx(((l>62)&(c<12)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))); u=W/1160; O=L.copy(); y0=int(H*.55)
    ex=np.full(H,-1.)
    for y in range(y0,H):
        x=np.where(slip[y,:int(W*.4)])[0]; ex[y]=x[0] if len(x) else -1
    ok=ex>0; ex=np.interp(np.arange(H),np.where(ok)[0],ex[ok]); ex=cv2.GaussianBlur(ex.reshape(-1,1).astype(np.float32),(1,0+15),0).ravel() if False else np.convolve(np.pad(ex,8,'edge'),np.ones(17)/17,'valid')
    X=np.arange(W)[None]; d=(ex[:,None]-X); on=s(np.arange(H),H*.72,H*.78)[:,None]; w=int(46*u)
    # her arm in the shade: the skin a little further out, darker towards the slip
    src=np.zeros((H,3),np.float32)
    for y in range(y0,H):
        q=max(2,int(ex[y])-w); src[y]=np.median(L[y,max(0,q-int(14*u)):q+1],0)
    src=cv2.GaussianBlur(src.reshape(H,1,3),(1,61),.1,sigmaY=18*u).reshape(H,3); m=s(w+10*u-d,0,10*u)*(d>-1.5)*on; sh=1-.42*s(w-d,0,w*.95); f=np.repeat(src[:,None],W,1); f[...,0]*=sh; f+=(cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,(H,W)),(0,0),1.1)*1.2)[...,None]*np.float32([1,0,0]); O=O*(1-m[...,None])+f*m[...,None]
    # and the arm itself without the red light of the garment
    c=np.hypot(O[...,1],O[...,2]); k=np.where(c>33,(33+(c-33)*.18)/np.maximum(c,1),1); h=np.arctan2(O[...,2],O[...,1]); h=h+(np.radians(56)-h)*.6; n=s(d,-1,2)*s(np.arange(H),H*.6,H*.72)[:,None]; O[...,1]=O[...,1]*(1-n)+c*k*np.cos(h)*n; O[...,2]=O[...,2]*(1-n)+c*k*np.sin(h)*n
    return rgb(O)
def molten(I):
    """The gap between two fingers: the shade of her skin instead of saffron; and a red dot at the foot goes."""
    H,W=I.shape[:2]; L=lab(I); at=lambda P:np.int32([[(.55+.45*u/440)*W,(.55+.45*v/600)*H] for u,v in P]); z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[at([(278,325),(288,300),(302,280),(335,293),(372,325),(402,376),(380,375),(345,348),(312,330)])],1)
    r,B=I[...,0].astype(np.float32),I[...,2].astype(np.float32); m=cv2.GaussianBlur(z.astype(np.float32),(0,0),2)*s(-B/np.maximum(r,1),-.42,-.3); m=cv2.GaussianBlur(m,(0,0),.8); g=np.dstack([L[...,0]*.62+3,np.full((H,W),13.,np.float32),np.full((H,W),15.,np.float32)]); O=L*(1-m[...,None])+g*m[...,None]
    c=np.hypot(L[...,1],L[...,2]); d=((c>12)&(L[...,0]<55)).astype(np.uint8); d[:int(H*.955)]=0; d[:,:int(W*.955)]=0; d=cv2.dilate(d,np.ones((7,7),np.uint8)); J=cv2.inpaint(rgb(O),d,5,cv2.INPAINT_TELEA) if 0<d.mean()*H*W<900 else rgb(O); return J,m
if __name__=='__main__':
    fs=['app3/public/p/pearl-crescent-pendant-on.webp']+sorted(glob.glob('../all/hs2/pearl-crescent-pendant-*.png'))+sorted(glob.glob('../all/hs*/molten-solitaire-pendant-*.png')); out=[]
    for f in fs:
        k=K+f.replace('../','').replace('/','_'); os.path.exists(k) or shutil.copy(f,k); P=Image.open(k); al=np.asarray(P.convert('RGBA'))[...,3]; I=np.asarray(P.convert('RGB')); O=crescent(I) if 'crescent' in f else molten(I)[0]; H,W=I.shape[:2]; print(f,I.shape,(np.abs(O.astype(int)-I).max(2)>6).mean().round(4))
        if "hs/pearl" in f: continue   # that one is not used
        q=(slice(int(H*.55),H),slice(0,int(W*.4))) if 'crescent' in f else (slice(int(H*.55),H),slice(int(W*.55),W)); out.append(np.hstack([cv2.resize(I[q],(440,600)),cv2.resize(O[q],(440,600))]))
        if 'write' in sys.argv: Q=Image.fromarray(np.dstack([O,al]) if al.min()<255 else O); Q.save(f,'WEBP',quality=88,method=6) if f.endswith('webp') else Q.save(f)
    while len(out)%2: out.append(np.full_like(out[0],255))
    cv2.imwrite('q/look2.jpg',cv2.cvtColor(np.vstack([np.hstack(out[i:i+2]) for i in range(0,len(out),2)]),cv2.COLOR_RGB2BGR),[1,92])
