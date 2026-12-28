"""The ear zone of her photo without the blocks of the old compression: PYTHONPATH=py python3 on/earzone.py [write]   (on/her-raw.png = as it was)"""
import cv2,sys,os,numpy as np
if not os.path.exists('on/her-raw.png'): cv2.imwrite('on/her-raw.png',cv2.imread('on/her.png',-1))
I=cv2.imread('on/her-raw.png',-1); a=None if I.shape[2]==3 else I[...,3:]; B=I[...,:3].astype(np.float32); K=50; L=cv2.cvtColor(B/255,cv2.COLOR_BGR2LAB); sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def gf(g,p,r,eps): b=lambda x:cv2.GaussianBlur(x,(0,0),r); mg,mp=b(g),b(p); A=(b(g*p)-mg*mp)/(b(g*g)-mg*mg+eps); q=b(A)*g+b(mp-A*mg); return q
l=L[...,0]; s1=gf(l,l,5.,2.6**2); s1=gf(s1,s1,3.,1.4**2); ca=gf(s1,L[...,1],7.,3.**2); cb=gf(s1,L[...,2],7.,3.**2)
skin=sm(cv2.GaussianBlur(l,(0,0),2.),26,38); d=np.abs(cv2.GaussianBlur(l-s1,(0,0),1.5)); keep=sm(d,1.6,4.) # real lines and strands stay
w=(skin*.8+(1-skin)*.2)*(1-keep); y,x=np.mgrid[:l.shape[0],:l.shape[1]]/K; z=sm(x,11.,13.)*(1-sm(y,9.6,11.6)); w=(w*z).astype(np.float32)
rng=np.random.default_rng(7); n=cv2.GaussianBlur(rng.normal(0,1,l.shape).astype(np.float32),(0,0),.8); n/=n.std(); n2=cv2.GaussianBlur(rng.normal(0,1,l.shape).astype(np.float32),(0,0),2.2); n2/=n2.std(); g=(n*.55+n2*.45)*skin
O=np.dstack([l*(1-w)+(s1+g)*w,L[...,1]*(1-z*.9)+ca*z*.9,L[...,2]*(1-z*.9)+cb*z*.9]).astype(np.float32); O=cv2.cvtColor(O,cv2.COLOR_LAB2BGR).clip(0,1)*255
f=lambda V:cv2.resize(V[int(3.4*K):int(9.*K),int(14.8*K):int(20.6*K)],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); cv2.imwrite('q/earzone.png',np.hstack([f(B),f(O)]))
if 'write' in sys.argv: R=O.round().astype(np.uint8); cv2.imwrite('on/her.png',R if a is None else np.dstack([R,a])); print('written')
