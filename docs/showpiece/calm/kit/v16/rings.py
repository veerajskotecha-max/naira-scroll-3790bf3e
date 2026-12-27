"""Rings on her as large as the shop states: each ring lifted from its own photo (stones and shadow) and laid back on the bare finger (r25/bare.py). PYTHONPATH=py:r25 python3 r25/rings.py -> w1/o/<h>.png, q/look1.jpg"""
import sys; sys.path[:0]=['py','r25']
import cv2,numpy as np,json
from bare import H as HH,own,mask,frame,J
from pinch import hang
Z=4
def maps(shape,pts,win):
    x0,y0,x1,y1=win; return np.meshgrid((np.arange((x1-x0)*Z)+.5)/Z-.5+x0,(np.arange((y1-y0)*Z)+.5)/Z-.5+y0)
def lift(h):
    """the jewel's own cover (0..1) and how much it darkens the skin beside it"""
    I=own(h)[...,:3].astype(np.float32); B=cv2.imread(f'r25/bare/{h}.png').astype(np.float32); m=mask(h,I.shape,3)>0; A=cv2.cvtColor(I/255,cv2.COLOR_BGR2LAB); C=cv2.cvtColor(B/255,cv2.COLOR_BGR2LAB); d=A-C
    j=((d[...,0]>5)|(d[...,2]>9)|(np.abs(d[...,1])>9)|(d[...,2]<-9)|(d[...,0]<-34))&m; j=cv2.morphologyEx(j.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(5,5))); n,l,s,_=cv2.connectedComponentsWithStats(j,connectivity=8); j=np.isin(l,[i for i in range(1,n) if s[i,4]>60]).astype(np.uint8)
    c,_=cv2.findContours(j,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); q=j.copy()
    g,hi=cv2.findContours(j,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    for i,k in enumerate(g):
        if hi[0][i][3]>=0 and cv2.contourArea(k)<HOLE.get(h,120): cv2.drawContours(q,g,i,1,-1)
    a=cv2.GaussianBlur(q.astype(np.float32),(0,0),.7); r=cv2.GaussianBlur((I+4)/(B+4),(0,0),.8); r=.5*r+.5*r.mean(2,keepdims=True); f=(q>0)[...,None]; r0=np.where(f,0,r).astype(np.float32); w=cv2.GaussianBlur((q==0).astype(np.float32),(0,0),2.5)[...,None]; r=np.where(f,cv2.GaussianBlur(r0,(0,0),2.5)/np.maximum(w,1e-3),r0); r=np.clip(np.where(w<.02,1,r),.3,1.0); e=cv2.GaussianBlur((mask(h,I.shape,1)>0).astype(np.float32),(0,0),2)[...,None]; return I,B,a,(1+(r-1)*e).astype(np.float32)
HOLE={'marquise-baguette-open-ring':60}
def xy(h,p): x,y=frame(h,own(h).shape); return x-62+p[0]/3.79,y-62+p[1]/3.79
S={'mixed-cut-quartet-ring':((250,235),(255,150),-41,.78,1.75),'marquise-baguette-open-ring':((232,235),(165,165),0,.78,1.16),'pave-zigzag-ring':((238,215),(170,175),0,.78,1.18)}
def group(h):
    I,B,a,r=lift(h); c,ax,turn,f,out=S[h]; at=xy(h,c); ax=(ax[0]/3.79,ax[1]/3.79); hh,ww=a.shape; X,Y=np.meshgrid(np.arange(ww*2)/2.,np.arange(hh*2)/2.); x,y=X-at[0]+1e-4,Y-at[1]+1e-4; t=np.radians(turn); n=np.hypot((x*np.cos(t)+y*np.sin(t))/ax[0],(-x*np.sin(t)+y*np.cos(t))/ax[1]); g=np.where(n<f,n/f,1+(out-1)*np.clip((n-f)/(out-f),0,1)); g=np.where(n>out,n,g); q=g/n; U,V=(at[0]+x*q).astype(np.float32),(at[1]+y*q).astype(np.float32); return lay(I,B,a,r,U,V)
def lay(I,B,a,r,U,V,extra=None):
    s=lambda Q: cv2.remap(Q,U,V,cv2.INTER_CUBIC); b=cv2.resize(B,U.shape[::-1],interpolation=cv2.INTER_CUBIC); A=s(a).clip(0,1); O=s(I); R=s(r)
    if extra is not None: O,A,R=extra(O,A,R)
    N=O*A[...,None]+b*R*(1-A[...,None]); return cv2.resize(N,I.shape[1::-1],interpolation=cv2.INTER_AREA).clip(0,255)
def line(pts,h,n=1500):
    p=np.array([xy(h,q) for q in pts]); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import PchipInterpolator as F; u=np.linspace(0,t[-1],n); return np.stack([F(t,p[:,0])(u),F(t,p[:,1])(u)],1),u
def coords(L,u,X,Y):
    from scipy.spatial import cKDTree; _,i=cKDTree(L).query(np.stack([X.ravel(),Y.ravel()],1)); T=np.gradient(L,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; v=np.stack([X.ravel(),Y.ravel()],1)-L[i]; t=u[i]+(v*T[i]).sum(1); d=v[:,0]*-T[i][:,1]+v[:,1]*T[i][:,0]; return t.reshape(X.shape).astype(np.float32),d.reshape(X.shape).astype(np.float32),T
def back(L,u,T,t,d):
    k=lambda c: np.interp(t,u,c); e=np.where(t<0,t,np.where(t>u[-1],t-u[-1],0)); tx,ty=k(T[:,0]),k(T[:,1]); return (k(L[:,0])+e*tx-d*ty).astype(np.float32),(k(L[:,1])+e*ty+d*tx).astype(np.float32)
def eternity(h,f=1.25):
    I,B,a,r=lift(h); hh,ww=a.shape; X,Y=np.meshgrid(np.arange(ww*2)/2.,np.arange(hh*2)/2.); L,u=line([(345,95),(290,145),(240,190),(195,250),(170,320),(160,385),(185,440)],h); c,s=np.cos(np.radians(33)),np.sin(np.radians(33)); w=X*c+Y*s; z=-X*s+Y*c; Lw,Lz=L[:,0]*c+L[:,1]*s,-L[:,0]*s+L[:,1]*c; o=np.argsort(Lz); m=np.interp(z,Lz[o],Lw[o]); w=m+(w-m)/f; return lay(I,B,a,r,(w*c-z*s).astype(np.float32),(w*s+z*c).astype(np.float32))
def bypass(h,f=.6,half=24/3.79,pitch=11.6,keep=6,stones=9):
    """two lines of nine stones, 13 mm long and 1.5 mm wide, then the plain band (polished gold from the zigzag's arm on the same hand)"""
    I,B,a,r=lift(h); hh,ww=a.shape; X,Y=np.meshgrid(np.arange(ww*2)/2.,np.arange(hh*2)/2.); g='pave-zigzag-ring'; G=own(g)[...,:3].astype(np.float32); g0,g1=np.array(xy(g,(118,268))),np.array(xy(g,(160,362))); gl=np.hypot(*(g1-g0)); gt=(g1-g0)/gl; out=cv2.resize(B,(ww*2,hh*2),interpolation=cv2.INTER_CUBIC)
    for p in ([(292,92),(235,150),(180,222),(135,293),(105,358),(92,408)],[(212,352),(255,298),(310,238),(365,188),(415,155),(448,150)]):
        L,u=line(p,h); t,d,T=coords(L,u,X,Y); e=stones*pitch*f; q=t/f; q=np.where(q>keep*pitch,q-(keep-1)*pitch,q); U,V=back(L,u,T,q,d/f); s=lambda Q,U=U,V=V: cv2.remap(Q,U,V,cv2.INTER_CUBIC); O=s(I); w=half*f; A=np.clip((w+.35-np.abs(d))/.7,0,1)*np.clip((t+1.)/.7,0,1)*np.clip((u[-1]-t)/1.2,0,1)
        k=np.clip((t-e)/.6,0,1)[...,None]; z=np.clip(t-e,0,gl-1); m=cv2.remap(G,(g0[0]+gt[0]*z-gt[1]*d/w*3.1).astype(np.float32),(g0[1]+gt[1]*z+gt[0]*d/w*3.1).astype(np.float32),cv2.INTER_CUBIC); m=m*np.float32([.84,.95,1.05]); O=O*(1-k)+m*k; O=O*(1-.75*np.clip((t-u[-1]+7)/7,0,1)**2)[...,None]
        c=np.clip((d-w+1.5)/1.5,0,1)*np.clip((w+4.2-d)/4.2,0,1)*np.clip((t+1)/2,0,1)*np.clip((u[-1]+1-t)/3,0,1); c=cv2.GaussianBlur(c.astype(np.float32),(0,0),1.2)*SHADE; out=O*A[...,None]+out*(1-c[...,None]*np.float32([.62,.52,.42]))*(1-A)[...,None]
    return cv2.resize(out,(ww,hh),interpolation=cv2.INTER_AREA).clip(0,255)
SHADE=.62
if __name__=='__main__':
    V=[]
    for h in sys.argv[1:] or HH:
        A=own(h); N=group(h) if h in S else eternity(h) if 'eternity' in h else bypass(h); near=cv2.GaussianBlur((cv2.dilate(mask(h,A.shape,3),np.ones((41,41)))>0).astype(np.float32),(0,0),4)[...,None]; O=A.copy(); O[...,:3]=(A[...,:3]*(1-near)+N*near).round(); cv2.imwrite(f'w1/o/{h}.png',O); x,y=frame(h,A.shape); c=lambda I: cv2.resize(I[int(y)-75:int(y)+75,int(x)-62:int(x)+88,:3],(564,564),interpolation=cv2.INTER_CUBIC); V.append(np.vstack([c(A),c(O)]))
    while len(V)<3: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/look1.jpg',np.hstack(V[:3]),[1,90]); 
    if len(V)>3: cv2.imwrite('q/look2.jpg',np.hstack(V[3:]),[1,90])
