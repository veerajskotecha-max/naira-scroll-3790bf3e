"""The two rings on a hand of natural size. In the shop's photos the hand is right and the ring's front is larger than stated: here the front is made smaller on her finger, the band still goes all round it,
and the skin beside it closes up. Nothing is drawn.
   PYTHONPATH=py:set python3 set/ring.py [keys]      hi/true_<key>.jpg  cut/<key>-true-mask.png"""
import sys; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image
from onto import save
# mid: the middle of the front; small: how much smaller, along her finger and across it; axis: the way her finger goes, in degrees; band: in this direction the band goes round, so there it ends early
R={'lilac-papillon-ring':dict(mid=(1004,1019),small=(.885,.885),axis=0,band=(114.7,20,58),rim=74),
   'chevron-whisper-ring':dict(mid=(497,691),small=(.87,1.),axis=-45,band=None,rim=44)}
def make(k):
    q=R[k]; im=Image.open(f'hi/full_{k}-worn.jpg').convert('RGB'); w,h=im.size; M=np.asarray(Image.open(f'cut/{k}-mask.png').convert('L').resize((w,h),Image.LANCZOS)); cx,cy=q['mid']
    ys,xs=np.where(M>100); d=np.hypot(xs-cx,ys-cy); t=np.degrees(np.arctan2(ys-cy,xs-cx))%360; A=np.arange(360); far=np.array([d[(np.abs((t-a+180)%360-180)<3)].max(initial=8) for a in A])
    if q['band']: a,wide,r=q['band']; g=np.abs((A-a+180)%360-180)<wide; far=np.where(g,np.minimum(far,r),far)
    far=np.array([max(far[(a+np.arange(-7,8))%360]) if not(q['band'] and abs((a-q['band'][0]+180)%360-180)<q['band'][1]) else far[a] for a in A]); K=np.exp(-.5*(np.arange(-12,13)/5.)**2); K/=K.sum(); far=np.convolve(np.concatenate([far[-12:],far,far[:12]]),K,'valid')+3
    o=int(far.max()+q['rim']+6); x0,x1,y0,y1=max(0,cx-o),min(w,cx+o),max(0,cy-o),min(h,cy+o); z=3
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); X,Y=X-cx,Y-cy; c,s=np.cos(np.radians(q['axis'])),np.sin(np.radians(q['axis']))
    r=np.hypot(X,Y); a=np.degrees(np.arctan2(Y,X))%360; rin=np.interp(a,np.arange(361),np.append(far,far[0])); al,ac=(X*c+Y*s)/np.maximum(r,1e-6),(-X*s+Y*c)/np.maximum(r,1e-6); sm=1/np.sqrt((al/q['small'][0])**2+(ac/q['small'][1])**2)   # how much smaller in this direction
    rout=rin+q['rim']; to=np.where(r<sm*rin,1.,0.); big=np.where(r<sm*rin,r/sm,rin+(r-sm*rin)*(rout-rin)/(rout-sm*rin)); big=np.where(r>rout,r,big)
    # inside, the two directions are stretched each for itself; outside, along the ray
    U,V=(X*c+Y*s)/q['small'][0],(-X*s+Y*c)/q['small'][1]; Xi,Yi=U*c-V*s,U*s+V*c; e=big/np.maximum(r,1e-6); xa=np.where(to>0,Xi,X*e)+cx; ya=np.where(to>0,Yi,Y*e)+cy; xa,ya=xa.astype(np.float32),ya.astype(np.float32)
    def through(P): return cv2.resize(cv2.remap(P.astype(np.float32),xa,ya,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,255).round().astype(np.uint8)
    def treat(P): out=P.copy(); out[y0:y1,x0:x1]=through(P); return out
    return treat,treat(M),(x0+2,y0+2,x1-2,y1-2)
if __name__=='__main__':
    for k in sys.argv[1:] or R: save(k,*make(k))
