"""Hand tools for the pictures of her: filling a place with what is round it, straightening a chain, laying it down again."""
import cv2,numpy as np
from scipy import ndimage as nd, sparse as sp
from scipy.sparse.linalg import spsolve
def heal(I,m,grain=None,order=2):
    """what is under the mask, from its edges: smooth in level and slope (biharmonic), then the grain of the skin at `grain`=(dx,dy) from there"""
    m=m>0; H,W=m.shape; X=I.astype(np.float64).copy(); lab,n=nd.label(nd.binary_dilation(m,iterations=4))
    for sl in nd.find_objects(lab):
        y0,y1=max(sl[0].start-6,0),min(sl[0].stop+6,H); x0,x1=max(sl[1].start-6,0),min(sl[1].stop+6,W); M=m[y0:y1,x0:x1]; h,w=M.shape; id=-np.ones((h,w),int); id[M]=np.arange(M.sum()); N=M.sum()
        if not N: continue
        e=np.ones(h*w); D=sp.lil_matrix((h*w,h*w)); g=np.arange(h*w).reshape(h,w); R=[];C=[];V=[]
        for dy,dx in ((0,1),(1,0)):
            a=g[:h-dy,:w-dx].ravel(); b=g[dy:,dx:].ravel(); R+=[a,b,a,b]; C+=[b,a,a,b]; V+=[np.ones(len(a))]*2+[-np.ones(len(a))]*2
        L=sp.csr_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),(h*w,h*w)); A=L@L if order==2 else -L; k=M.ravel(); A=A[k]; P=X[y0:y1,x0:x1].reshape(-1,X.shape[2]); rhs=-A[:,~k]@P[~k]; S=A[:,k].tocsc(); P=P.copy(); P[k]=np.stack([spsolve(S,rhs[:,c]) for c in range(rhs.shape[1])],1); X[y0:y1,x0:x1]=P.reshape(h,w,-1)
    if grain is not None:
        hi=I.astype(np.float64)-cv2.GaussianBlur(I,(0,0),2.4).astype(np.float64); bad=cv2.dilate(m.astype(np.uint8),np.ones((11,11),np.uint8))>0; dx,dy=grain; s=np.roll(hi,(dy,dx),(0,1)); b=np.roll(bad,(dy,dx),(0,1)); s2=np.roll(hi,(-dy,-dx),(0,1)); s=np.where(b[...,None],s2,s).clip(-14,14); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)[...,None]; X=X+s*a
    return X.clip(0,255)
def dense(P,W=1,H=1,step=2.):
    from scipy.interpolate import PchipInterpolator as F
    p=np.array(P,np.float64)*[W,H]; t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.arange(0,t[-1]+1e-6,step); return np.stack([F(t,p[:,0])(u),F(t,p[:,1])(u)],1)
def stroke(shape,p,half): m=np.zeros(shape,np.uint8); cv2.polylines(m,[np.round(p*8).astype(np.int32)],False,255,int(2*half),cv2.LINE_AA,3); return m
def line_of(m,sig=7.,step=1.):
    """the outline of a mask as one even line, its small steps smoothed away; what lies on the photo's own edge stays there"""
    from scipy.ndimage import gaussian_filter1d as g1
    H,W=m.shape; c=max(cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:].astype(np.float64); rim=(c[:,0]<2)|(c[:,1]<2)|(c[:,0]>W-3)|(c[:,1]>H-3)
    if rim.any(): k=np.where(~rim&np.roll(rim,1))[0]; k=k[0] if len(k) else 0; c=np.roll(c,-k,0); rim=np.roll(rim,-k); n=int(np.where(~rim)[0].max())+1; p=c[:n]; q=np.vstack([2*p[0]-p[60:0:-1],p,2*p[-1]-p[-2:-62:-1]]); s=np.stack([g1(q[:,j],sig,mode='nearest') for j in (0,1)],1)[60:-60]; return np.vstack([s]),c[n:]
    return np.stack([g1(c[:,j],sig,mode='wrap') for j in (0,1)],1),c[:0]
def snap(I,p,reach=6,keep=14.,still=None):
    """each point moved along its normal onto the strongest edge near by, evenly"""
    from scipy.ndimage import gaussian_filter1d as g1, map_coordinates as mc
    L=cv2.cvtColor(I.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); L=cv2.GaussianBlur(L,(0,0),1.2); t=np.gradient(p,axis=0); t/=np.maximum(np.hypot(*t.T),1e-6)[:,None]; n=np.stack([t[:,1],-t[:,0]],1); o=np.arange(-reach-2,reach+3,.5); S=np.stack([np.stack([mc(L[...,c],[p[:,1]+n[:,1]*d,p[:,0]+n[:,0]*d],order=1,mode='nearest') for c in range(3)],1) for d in o],1)
    g=np.sqrt(((S[:,4:]-S[:,:-4])**2).sum(2)); q=o[2:-2]; g=g*np.exp(-(q/reach)**2*1.2); g=cv2.GaussianBlur(g.astype(np.float32),(0,0),sigmaX=.6,sigmaY=5); k=g.argmax(1); w=g.max(1); v=q[k]; w=w**2+1e-3
    if still is not None: v=np.where(still(p),0,v); w=np.where(still(p),w.max(),w)
    return p+n*(g1(v*w,keep,mode='nearest')/g1(w,keep,mode='nearest'))[:,None]
def drawn(shape,p,rest=None):
    H,W=shape; m=np.zeros((H*2,W*2),np.uint8); q=p if rest is None or not len(rest) else np.vstack([p,rest]); cv2.fillPoly(m,[np.round((q+.5)*2*16-8).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
