"""PYTHONPATH=py python3 calm/navy.py   the small ring of the navy bracelet in the blue of its own close-up: the shop's still photo is brighter and bluer than the close-up and than on her wrist.
Reads keep/navy-before/, writes app3/public/p/navy-whole.webp and navy-thumb.webp. Only blue pixels change; the gold and the edges stay."""
import numpy as np, cv2, os
from PIL import Image
def load(p):
    a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; return a[...,:3].copy(),a[...,3:]
def blue(L):
    c=np.hypot(L[...,1],L[...,2]); h=np.degrees(np.arctan2(L[...,2],L[...,1]))%360
    # how blue a pixel is: full from 258 to 305 degrees, none beyond 235 and 325, and none in greys
    return np.clip(np.minimum((h-235)/23,(325-h)/20),0,1)*np.clip((c-3)/6,0,1)
def stat(L,w,a):
    m=(w>.6)&(a>.9); return [np.percentile(L[...,i][m],[10,50,90]) for i in range(3)]
J,ja=load('app3/public/p/navy-jewel.webp'); JL=cv2.cvtColor(J,cv2.COLOR_RGB2LAB); want=stat(JL,blue(JL),ja[...,0])
for n in ['whole','thumb']:
    C,a=load(f'keep/navy-before/navy-{n}.webp'); L=cv2.cvtColor(C,cv2.COLOR_RGB2LAB); w=blue(L); is_=stat(L,w,a[...,0])
    N=L.copy()
    # lightness: the middle and the bright facets go where those of the close-up are; colour: scaled to its strength
    N[...,0]=np.interp(L[...,0],[0,*is_[0],100],[0,*want[0],100]); k=want[2][1]/is_[2][1]; N[...,1]*=k; N[...,2]*=k
    w=cv2.GaussianBlur(w,(0,0),.7)[...,None]; O=np.clip(cv2.cvtColor(L*(1-w)+N*w,cv2.COLOR_LAB2RGB),0,1)
    f=f'app3/public/p/navy-{n}.webp'; Image.fromarray((np.dstack([O,a])*255).round().astype(np.uint8),'RGBA').save(f,'WEBP',quality=88 if n=='whole' else 86,method=6)
    print(n,'was L,b',np.round([is_[0][1],is_[2][1]],1),'close-up',np.round([want[0][1],want[2][1]],1),'strength x',round(k,2),os.path.getsize(f)//1024,'KB')
