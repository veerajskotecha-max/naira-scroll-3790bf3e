"""A chain taken off a photo as a strip and laid along another line, in its true scale."""
import cv2,numpy as np
from scipy.interpolate import PchipInterpolator as Pch, CubicSpline
from scipy.ndimage import gaussian_filter1d as g1
from scipy.spatial import cKDTree
K=50.
def line(P,step,smooth=0.,ends=True):
    """points -> an even line: xy every `step`, its unit tangents"""
    p=np.array(P,np.float64); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; f=CubicSpline(t,p,bc_type='natural') if len(p)>3 else Pch(t,p); u=np.arange(0,t[-1]+1e-9,min(step,t[-1]/200)); q=f(u)
    if smooth: q=np.stack([g1(q[:,i],smooth/(u[1]-u[0]),mode='nearest') for i in (0,1)],1)
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; v=np.arange(0,s[-1],step); q=np.stack([np.interp(v,s,q[:,i]) for i in (0,1)],1); d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9
    return q,d
def snap(I,P,reach,step=2.,pull=.05,stiff=.35,sig=2.2):
    """the line moved onto the chain that is really there (all in the photo's dots): the way with the most small contrast"""
    g=cv2.cvtColor(I.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); d=np.abs(g-cv2.GaussianBlur(g,(0,0),sig*4)); c=cv2.GaussianBlur(d[...,0]+1.2*d[...,2]+.6*d[...,1],(0,0),sig)
    q,t=line(P,step); n=np.stack([-t[:,1],t[:,0]],1); n=np.stack([g1(n[:,i],6,mode='nearest') for i in (0,1)],1); o=np.arange(-reach,reach+1); X=q[:,None]+n[:,None]*o[None,:,None]; v=cv2.remap(c,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_LINEAR)-pull*np.abs(o)
    A=v[0].copy(); B=[]
    for r in v[1:]:
        s=np.stack([np.r_[A[1:],-1e9]-stiff,A,np.r_[-1e9,A[:-1]]-stiff]); b=s.argmax(0); B.append(b); A=s.max(0)+r
    j=int(A.argmax()); J=[j]
    for b in B[::-1]: j=min(max(j+(1-int(b[j])),0),len(o)-1); J.append(j)
    off=g1(o[np.array(J[::-1])].astype(float),3,mode='nearest'); return q+n*off[:,None]
def field(dst,box,half):
    """for every dot of the base in box (dots): how far along the line (cm) and how far beside it (cm)"""
    x0,y0,x1,y1=box; q,t=dst; yy,xx=np.mgrid[y0:y1,x0:x1]; P=np.stack([(xx+.5)/K,(yy+.5)/K],-1).reshape(-1,2); d,i=cKDTree(q).query(P,distance_upper_bound=half*1.5); ok=np.isfinite(d); i=np.where(ok,i,0); e=P-q[i]; st=np.hypot(*(q[1]-q[0])); s=i*st+(e*t[i]).sum(1); n=np.stack([-t[:,1],t[:,0]],1); b=(e*n[i]).sum(1); sh=xx.shape
    return np.where(ok,s,-9).reshape(sh),np.where(ok,b,99).reshape(sh)
def take(src,s,b,k):
    """where in the photo that is; src: even line in the photo's dots (step 1), k: photo dots per cm"""
    q,t=src; u=s*k; x=np.interp(u,np.arange(len(q)),q[:,0]); y=np.interp(u,np.arange(len(q)),q[:,1]); tx=np.interp(u,np.arange(len(q)),t[:,0]); ty=np.interp(u,np.arange(len(q)),t[:,1]); return (x-ty*b*k).astype(np.float32),(y+tx*b*k).astype(np.float32),(u>=0)&(u<=len(q)-1)
