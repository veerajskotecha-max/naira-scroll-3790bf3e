"""The watch link ring as wide along the finger as the shop states (7.5 mm; it was 9.5 on her). PYTHONPATH=py python3 r25/link.py -> w1/o/watch-link-ring.png, q/link.jpg"""
import os,json,cv2,numpy as np
from scipy.interpolate import PchipInterpolator as F
h='watch-link-ring'; b=f'q/o-before16rings/{h}.png'
if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f'w1/o/{h}.png',-1))
A=cv2.imread(b,-1); j=json.load(open(f'w1/o/{h}.json')); H,W=A.shape[:2]; K=W/j['w']; X0,Y0=j['at'][0]*W,j['at'][1]*H; P=lambda x,y:(X0+(x-300)/150*K,Y0+(y-300)/150*K); I=A[...,:3]
Z=3; x,y=np.meshgrid((np.arange(W*Z)+.5)/Z-.5,(np.arange(H*Z)+.5)/Z-.5); c,s=np.cos(np.radians(38)),np.sin(np.radians(38)); w,z=x*c+y*s,-x*s+y*c; f=.8
mid=[(436,160),(400,188),(358,222),(313,272),(283,325),(262,378),(258,425),(262,470)]; half=70/150*K
q=np.array([P(*p) for p in mid]); qw,qz=q[:,0]*c+q[:,1]*s,-q[:,0]*s+q[:,1]*c; o=np.argsort(qz); zz=np.clip(z,qz.min(),qz.max()); m=F(qz[o],qw[o])(zz); d=w-m; e=np.abs(d)
g=np.where(e<f*half,d*(1/f-1),np.sign(d)*half*(1-f)*np.clip(1-(e-f*half)/(half*1.1),0,1))*np.clip(1-np.abs(z-zz)/(.18*K),0,1)
I=cv2.resize(cv2.remap(I,(x+g*c).astype(np.float32),(y+g*s).astype(np.float32),cv2.INTER_CUBIC),(W,H),interpolation=cv2.INTER_AREA); O=A.copy(); O[...,:3]=I; cv2.imwrite(f'w1/o/{h}.png',O)
r=int(2*K); u=lambda I: cv2.resize(cv2.copyMakeBorder(I[...,:3],r,r,r,r,cv2.BORDER_REFLECT)[int(Y0):int(Y0)+2*r,int(X0):int(X0)+2*r],(700,700),interpolation=cv2.INTER_CUBIC); cv2.imwrite('q/link.jpg',np.hstack([u(A),u(O)]),[1,92])
