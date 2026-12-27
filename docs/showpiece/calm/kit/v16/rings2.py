"""Droplet ring (ball and drop .8) and pave wrap ring (both ends .83 along the finger) in their own photos. PYTHONPATH=py:r25 python3 r25/rings2.py -> w1/o/<h>.png, q/look1.jpg"""
import sys,os,json; sys.path[:0]=['py','r25']
import cv2,numpy as np
from pinch import hang
from scipy.interpolate import PchipInterpolator as F
def own(h):
    b=f'q/o-before16rings/{h}.png'
    if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f'w1/o/{h}.png',-1))
    return cv2.imread(b,-1)
V=[]
for h in ('droplet-open-ring','pave-wrap-ring'):
    A=own(h); j=json.load(open(f'w1/o/{h}.json')); H,W=A.shape[:2]; X0,Y0=j['at'][0]*W-62,j['at'][1]*H-62; P=lambda x,y:(X0+x/3.79,Y0+y/3.79); I=A[...,:3].copy()
    if h[0]=='d':
        I=hang(I,P(300,205),P(308,130),(82/3.79,82/3.79),.8,0,1.35); I=hang(I,P(268,232),P(256,292),(84/3.79,80/3.79),.8,0,1.9)
    else:
        Z=3; x,y=np.meshgrid((np.arange(W*Z)+.5)/Z-.5,(np.arange(H*Z)+.5)/Z-.5); c,s=np.cos(np.radians(35)),np.sin(np.radians(35)); w,z=x*c+y*s,-x*s+y*c; D=np.zeros_like(w); f=.83
        for pts,half in (([(300,95),(262,132),(212,165),(168,210),(138,262),(128,315),(142,385)],56),([(215,335),(245,300),(292,262),(342,222),(405,182)],30)):
            q=np.array([P(*p) for p in pts]); qw,qz=q[:,0]*c+q[:,1]*s,-q[:,0]*s+q[:,1]*c; o=np.argsort(qz); zz=np.clip(z,qz.min(),qz.max()); m=F(qz[o],qw[o])(zz); d=w-m; k=half/3.79; e=np.abs(d); g=np.where(e<f*k,d*(1/f-1),np.sign(d)*k*(1-f)*np.clip(1-(e-f*k)/(k*1.1),0,1)); D+=g*np.clip(1-np.abs(z-zz)/5,0,1)
        I=cv2.resize(cv2.remap(I,(x+D*c).astype(np.float32),(y+D*s).astype(np.float32),cv2.INTER_CUBIC),(W,H),interpolation=cv2.INTER_AREA)
    O=A.copy(); O[...,:3]=I; cv2.imwrite(f'w1/o/{h}.png',O); q=lambda I: cv2.resize(cv2.copyMakeBorder(I[...,:3],20,20,20,20,cv2.BORDER_REFLECT)[int(Y0)+20:int(Y0)+144,int(X0)+20:int(X0)+144],(560,560),interpolation=cv2.INTER_CUBIC); V.append(np.vstack([q(A),q(O)]))
B=cv2.imread('q/look2.jpg'); V.append(cv2.resize(B[:,:B.shape[1]//2],(560,1120))); cv2.imwrite('q/look1.jpg',np.hstack(V),[1,90])
