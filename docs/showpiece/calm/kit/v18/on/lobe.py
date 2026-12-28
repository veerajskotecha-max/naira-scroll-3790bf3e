"""The underside of her lobe: the pale smear left where the old earring was taken away gets the tone the lobe has on both sides of it, by distance from its edge. Works on on/her.png and on/both.png; the pictures before are kept once as *-lobe0.png"""
import cv2,numpy as np,os,shutil
for f in ('her','both'):
    if not os.path.exists(f'on/{f}-lobe0.png'): shutil.copy(f'on/{f}.png',f'on/{f}-lobe0.png')
K=50; X0,Y0,X1,Y1=[int(k*K) for k in (16.6,4.4,19.8,6.8)]; I=cv2.imread('on/her-lobe0.png'); C=I[Y0:Y1,X0:X1].astype(np.float32)/255; L=cv2.cvtColor(C,cv2.COLOR_BGR2LAB); yy,xx=np.mgrid[Y0:Y1,X0:X1]/K
S=4; Ls=cv2.resize(L[...,0],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC); m=(cv2.GaussianBlur(Ls,(0,0),2.)>24).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(m); k=lb[int((5.4*K-Y0)*S),int((17.6*K-X0)*S)]; m=(lb==k).astype(np.uint8); d=cv2.distanceTransform(m,cv2.DIST_L2,5)/S/K; d=cv2.resize(d,L.shape[1::-1],interpolation=cv2.INTER_AREA)
low=cv2.GaussianBlur(L,(0,0),1.6); D=np.arange(0,.9,.02)
def by(x0,x1):
    z=(xx>x0)&(xx<x1)&(yy>5.0); P=[]
    for a in D: w=np.exp(-((d-a)/.02)**2)*z; P.append((L*w[...,None]).sum((0,1))/max(w.sum(),1e-3) if w.sum()>1.5 else [np.nan]*3)
    P=np.array(P); [P.__setitem__((slice(None),i),np.interp(D,D[~np.isnan(P[:,i])],P[~np.isnan(P[:,i]),i])) for i in range(3)]; return cv2.GaussianBlur(P.astype(np.float32).reshape(-1,1,3),(0,0),sigmaX=1.2,sigmaY=1.2).reshape(-1,3)
a,b=by(17.35,17.66),by(18.42,18.66); f=np.clip((xx-17.55)/(18.5-17.55),0,1); f=f*f*(3-2*f); G=np.stack([np.interp(d,D,a[:,i])*(1-f)+np.interp(d,D,b[:,i])*f for i in range(3)],-1).astype(np.float32)
st=lambda z:np.clip(z,0,1)**2*(3-2*np.clip(z,0,1)); w=st((xx-17.58)/.16)*st((18.5-xx)/.16)*st((yy-5.3)/.28)*(d>.0); w=cv2.GaussianBlur(w.astype(np.float32),(0,0),1.2)
# the grain of her own skin from the cheek beside it
g=I[int(4.9*K):int(4.9*K)+(Y1-Y0),int(12.6*K):int(12.6*K)+(X1-X0)].astype(np.float32)/255; g=cv2.cvtColor(g,cv2.COLOR_BGR2LAB)[...,0]; g=g-cv2.GaussianBlur(g,(0,0),2.2); G[...,0]+=g*.9*np.clip(d/.12,0,1)
G5=np.stack([np.full(d.shape,np.interp(.07,D,a[:,i])) for i in range(3)],-1).astype(np.float32); q=np.clip(L[...,0]/G5[...,0],0,1.1)[...,None]; edge=(d<.07)&(cv2.dilate((d>0).astype(np.uint8),np.ones((3,3),np.uint8))>0); G=np.where(edge[...,None],np.dstack([np.minimum(L[...,0],G[...,0]),G5[...,1]*q[...,0],G5[...,2]*q[...,0]]),G).astype(np.float32); w=np.where(edge,cv2.dilate(w,np.ones((5,5),np.uint8)),w); N=L*(1-w[...,None])+G*w[...,None]; N=cv2.cvtColor(N.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)
for f in ('her','both'): J=cv2.imread(f'on/{f}-lobe0.png'); J[Y0:Y1,X0:X1]=(N*255).round().astype(np.uint8); cv2.imwrite(f'on/{f}.png',J)
cv2.imwrite('q/lobe.jpg',np.hstack([cv2.resize((k*255).astype(np.uint8),None,fx=5,fy=5,interpolation=cv2.INTER_CUBIC) for k in (C,N)]),[1,93]); print(np.round(a[::5],0).tolist(),np.round(b[::5],0).tolist())
