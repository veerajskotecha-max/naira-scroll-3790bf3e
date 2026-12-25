"""Her, without the wall behind her: python3 herself.py name=photo:mask …   ->   her/<name>.png (RGBA)
   The wall is smooth, so its colour can be worked out behind every strand of hair and taken away; nothing of her is repainted."""
import sys, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
def blur(x,s): return cv2.GaussianBlur(x,(0,0),s)
def lift(photo,mask,width=1200,gamma=1.0):
    im=Image.open(photo).convert('RGB'); m=Image.open(mask).convert('L')
    w=min(width,im.width); h=round(im.height*w/im.width); I=np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255; a=np.asarray(m.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    a=np.clip((a-.04)/.92,0,1)
    # the wall, carried on behind her
    free=(a<.01).astype(np.float32); free=cv2.erode(free,np.ones((5,5))); B=None
    for s in (6,18,50,140,400):
        num=blur(I*free[...,None],s); den=blur(free,s)[...,None]; est=num/np.maximum(den,1e-5); k=np.clip(den*12,0,1)
        B=est if B is None else B*K+est*(1-K); K=k if s==6 else np.clip(K+k*(1-K),0,1)
    # colour of the solid part nearby
    solid=(a>.985).astype(np.float32); S=None
    for s in (3,9,27,80):
        num=blur(I*solid[...,None],s); den=blur(solid,s)[...,None]; est=num/np.maximum(den,1e-5); k=np.clip(den*8,0,1)
        S=est if S is None else S*T+est*(1-T); T=k if s==3 else np.clip(T+k*(1-T),0,1)
    A=a[...,None]; F=(I-(1-A)*B)/np.maximum(A,.05); F=np.clip(F,0,1)
    # thin strands: lean on the solid colour near them; never lighter than the photo
    t=np.clip((A-.15)/.6,0,1); F=F*t+np.minimum(S,I)*(1-t); F=np.where(A>.985,I,np.minimum(F,np.maximum(I,S)))
    return (np.dstack([F,a**gamma])*255).round().clip(0,255).astype(np.uint8)
if __name__=='__main__':
    os.makedirs('her',exist_ok=True)
    for arg in sys.argv[1:]:
        n,r=arg.split('=',1); p,m=r.split(':'); o=lift(p,m); Image.fromarray(o,'RGBA').save(f'her/{n}.png'); print(n,o.shape)
