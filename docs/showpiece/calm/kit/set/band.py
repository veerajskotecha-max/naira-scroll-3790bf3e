"""A bracelet's band in its photo: its middle line, and every point near it as (u along the band, v across it), in dots."""
import numpy as np, cv2
from scipy import ndimage as nd
from scipy.spatial import cKDTree
class Band:
    def __init__(s,mask,ends=(0.,0.),bend=26,reach=420):
        """mask: the piece, 0 to 1. ends: so much of the band's length is left out at either end when its line is taken (it turns away round her wrist there)."""
        ys,xs=np.where(mask>.5); P=np.stack([xs,ys],1).astype(np.float64); s.mid=P.mean(0); vt=np.linalg.svd((P-s.mid)[::5],full_matrices=False)[2]; d=vt[0]*(1 if vt[0][0]>0 else -1); n=np.array([-d[1],d[0]])
        a=(P-s.mid)@d; b=(P-s.mid)@n; lo,hi=a.min(),a.max(); L=hi-lo; bins=np.arange(int(np.ceil(lo+ends[0]*L)),int(np.floor(hi-ends[1]*L))+1); i=np.round(a).astype(int)
        top=np.array([np.percentile(b[i==k],2) if (i==k).any() else np.nan for k in bins]); bot=np.array([np.percentile(b[i==k],98) if (i==k).any() else np.nan for k in bins]); ok=~np.isnan(top)
        c=np.interp(bins,bins[ok],((top+bot)/2)[ok]); h=np.interp(bins,bins[ok],((bot-top)/2)[ok]); 
        q=np.polyfit(bins,c,4); c=np.polyval(q,bins)                                               # the line is smooth: her wrist is
        x=np.concatenate([np.arange(bins[0]-reach,bins[0]),bins,np.arange(bins[-1]+1,bins[-1]+reach+1)]).astype(np.float64)
        dq=np.polyder(q); c0=np.polyval(q,bins[0]); c1=np.polyval(q,bins[-1]); y=np.where(x<bins[0],c0+(x-bins[0])*np.polyval(dq,bins[0]),np.where(x>bins[-1],c1+(x-bins[-1])*np.polyval(dq,bins[-1]),np.polyval(q,x)))
        s.line=s.mid+x[:,None]*d+y[:,None]*n; seg=np.hypot(*np.diff(s.line,axis=0).T); s.u=np.concatenate([[0],np.cumsum(seg)]); s.u-=s.u[reach+len(bins)//2]
        t=np.gradient(s.line,axis=0); t/=np.hypot(*t.T)[:,None]; s.t=t; s.n=np.stack([-t[:,1],t[:,0]],1)
        cosine=np.abs((s.n@n)[reach:reach+len(bins)]); s.half=float(np.median(h*cosine)); s.from_,s.to=float(s.u[reach]),float(s.u[reach+len(bins)-1]); s.tree=cKDTree(s.line)
    def uv(s,X,Y):
        """the point (X,Y) as u, v"""
        p=np.stack([X.ravel(),Y.ravel()],1).astype(np.float64); _,k=s.tree.query(p); e=p-s.line[k]; u=s.u[k]+(e*s.t[k]).sum(1); v=(e*s.n[k]).sum(1); return u.reshape(X.shape),v.reshape(X.shape)
    def xy(s,U,V):
        i=lambda c: np.interp(U.ravel(),s.u,c); x,y,nx,ny=i(s.line[:,0]),i(s.line[:,1]),i(s.n[:,0]),i(s.n[:,1]); v=V.ravel(); return (x+v*nx).reshape(U.shape).astype(np.float32),(y+v*ny).reshape(U.shape).astype(np.float32)
    def strip(s,I,k=1.,over=1.8,room=60):
        """the band laid out flat, k dots of the strip for one of the photo"""
        U,V=np.meshgrid(np.arange((s.from_-room)*k,(s.to+room)*k)/k,np.arange(-over*s.half*k,over*s.half*k)/k); x,y=s.xy(U,V); return cv2.remap(I,x,y,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),U[0]
