"""The hair behind the left of her neck with a natural edge instead of a ruler-straight one (works on what on/earzone.py wrote): PYTHONPATH=py python3 on/hairline.py [write]"""
import cv2,sys,numpy as np
I=cv2.imread('on/her.png' if 'write' in sys.argv else 'on/her-raw.png',-1); a=I[...,3:] if I.shape[2]==4 else None; B=I[...,:3].astype(np.float32); K=50; H,W=B.shape[:2]; sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); rng=np.random.default_rng(11)
# 1. the edge itself wanders by a millimetre or two
y=np.arange(H)/K; n=np.interp(np.arange(H),np.linspace(0,H,W//40),rng.normal(0,1,W//40)); n=cv2.GaussianBlur(n.astype(np.float32).reshape(-1,1),(0,0),14).ravel(); n/=np.abs(n).max()+1e-6
d=(.05+.07*np.sin(y*1.55+.4)+.06*n)*sm(y,10.8,12.2)*(1-sm(y,15.2,15.75)); yy,xx=np.mgrid[:H,:W].astype(np.float32); X=xx/K; b=np.exp(-((X-8.4)/.55)**2); M=xx-(d[:,None]*b*K).astype(np.float32); V=cv2.remap(B,M,yy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# 2. single hairs that leave the mass and come back to it or end freely on the neck
S=4; x0,y0,x1,y1=6.6,9.8,10.2,16.4; w,h=int((x1-x0)*K*S),int((y1-y0)*K*S); A=np.zeros((h,w),np.float32); C=np.zeros((h,w,3),np.float32)
for i in range(46):
    ys=rng.uniform(11.0,14.4); L=rng.uniform(1.0,4.2); L=min(L,15.95-ys); xs=8.28+rng.uniform(-.22,.02); amp=rng.uniform(.0,.17)*(1 if i%5 else 1.4); lean=rng.uniform(-.10,.10); ph=rng.uniform(.75,1.15); t=np.linspace(0,1,60); px=xs+amp*np.sin(np.pi*np.clip(t*ph,0,1))+lean*t+.02*np.sin(t*9+i); py=ys+L*t
    al=rng.uniform(.45,.95); wd=rng.uniform(.6,1.4); tone=rng.uniform(.5,1.4) if i%9 else rng.uniform(2.2,3.); col=np.array([16,20,28],np.float32)*tone
    for k in range(59):
        q=((px[k]-x0)*K*S,(py[k]-y0)*K*S),((px[k+1]-x0)*K*S,(py[k+1]-y0)*K*S); taper=min(1,(1-t[k])*3.2+.12); z=max(1,int(round(wd*taper*S*.55))); lay=np.zeros((h,w),np.uint8) if 0 else None
        cv2.line(A,tuple(int(round(v)) for v in q[0]),tuple(int(round(v)) for v in q[1]),float(al*min(1,(1-t[k])*2.6+.05)),z,16); cv2.line(C,tuple(int(round(v)) for v in q[0]),tuple(int(round(v)) for v in q[1]),tuple(float(v) for v in col),z+2,16)
A=cv2.resize(A,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA); C=cv2.resize(C,None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA); X0,Y0=int(x0*K),int(y0*K); Z=V[Y0:Y0+A.shape[0],X0:X0+A.shape[1]]; sh=cv2.GaussianBlur(np.roll(A,3,1),(0,0),3.)*.22; Z[:]=Z*(1-sh[...,None]*np.float32([.8,.75,.62])); Z[:]=Z*(1-A[...,None])+C*A[...,None]
f=lambda P:cv2.resize(P[int(9*K):int(18*K),int(4*K):int(12*K)],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); cv2.imwrite('q/hairline.png',np.hstack([f(B),f(V)]))
if 'write' in sys.argv: R=V.clip(0,255).round().astype(np.uint8); cv2.imwrite('on/her.png',R if a is None else np.dstack([R,a])); print('written')
