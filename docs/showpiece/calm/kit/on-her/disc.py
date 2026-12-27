"""The polished end of the standing woven hoop is a flat pale patch after the whitening: it gets the gold of the hoop back, and the light on it that the photograph has. Starts from q/woven-w-before.png."""
import cv2,numpy as np
A=cv2.imread('q/woven-w-before.png'); O=cv2.imread('../stones/all/woven-gold-hoops__0.jpg'); L=cv2.cvtColor(A.astype(np.float32)/255,cv2.COLOR_BGR2LAB); l,a,b=cv2.split(L)
h,w=l.shape; Y,X=np.mgrid[:h,:w].astype(np.float32); cx,cy,rx,ry,t=374.5,310,42.5,50.5,np.radians(-10)
u=(X-cx)*np.cos(t)+(Y-cy)*np.sin(t); v=-(X-cx)*np.sin(t)+(Y-cy)*np.cos(t); near=np.hypot(u/rx,v/ry)<1
m=((l>84)&(l<97.5)&(b>9)&(b<48)&near).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,lab,st,ce=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(lab==k).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))*near.astype(np.uint8); print(st[k],ce[k],'Lab',[np.median(c[m>0]).round(1) for c in(l,a,b)])
x0,y0,ww,hh=st[k][:4]; M=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.1)
s=(X-x0)/ww; q=(Y-y0)/hh                                   # across and down the disc
g=np.clip(.62*q+.38*s,0,1); band=np.exp(-((g-.33)/.15)**2)  # light falls from the upper left; one soft reflection
nl=83-17*g+9*band; na=1.5+5*g-1.5*band; nb=41+7*g-12*band
L=np.dstack([l+(nl-l)*M,a+(na-a)*M,b+(nb-b)*M]).astype(np.float32); R=(cv2.cvtColor(L,cv2.COLOR_LAB2BGR).clip(0,1)*255).round().astype(np.uint8)
cv2.imwrite('../all/w/woven-gold-hoops-w.png',R)
f=lambda I:cv2.resize(I[150:480,200:560],None,fx=2.2,fy=2.2,interpolation=cv2.INTER_CUBIC); cv2.imwrite('q/br.jpg',np.hstack([f(O),f(A),f(R)]),[1,93])
