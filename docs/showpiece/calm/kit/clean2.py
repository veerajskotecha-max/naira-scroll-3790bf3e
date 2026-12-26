"""PYTHONPATH=py python3 calm/clean2.py   what else disturbs on white, after calm/data.py and calm/clean.py:
 - the bangle's far side, out of focus and brown before a white page: the near side stands alone
 - the two ends of the pearl strand that lay over the edge of the block it was photographed on
 - the free chain, cut out of the shop's photograph of it on velvet"""
import numpy as np, cv2, os
from PIL import Image
P='app3/public/p/'
def load(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy()
def save(a,f,q=88): Image.fromarray(a.clip(0,255).round().astype(np.uint8),'RGBA').save(f,'WEBP',quality=q,alpha_quality=92,method=6); print(f,a.shape[1],a.shape[0],os.path.getsize(f)//1024,'KB')
def area(shape,pts,soft):
    h,w=shape; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*w).astype(np.int32)],255); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),soft*w)
ease=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))
# the bangle (points in widths of the photo)
a=load('app2/public/p/kiss-knot-bangle-jewel.webp'); h,w=a.shape[:2]; X=np.arange(w,dtype=np.float32)[None]/w
back=area((h,w),[(-.02,-.02),(1.02,-.02),(1.02,.425),(.60,.408),(.40,.392),(.262,.392),(.24,.403),(.20,.416),(.14,.407),(.06,.391),(-.02,.380)],.005)
a[...,3]*=1-back; save(a,P+'kiss-knot-bangle-jewel.webp')
# the strand: only the pearl itself at its two upper ends
f=P+'pearl-legacy-necklace-whole.webp'; a=load('app2/public/p/pearl-legacy-necklace-whole.webp'); h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype(np.float32)/w; gone=np.zeros((h,w),np.float32)
for cx,cy,rx,ry,x0,x1 in ((.0795,.1295,.0705,.0605,-.1,.40),(.9085,.1245,.0685,.0625,.62,1.1)):
    r=np.hypot((X-cx)/rx,(Y-cy)/ry); gone=np.maximum(gone,ease((r-1.0)/.05)*((X>x0)&(X<x1)&(Y<cy-.004)))
a[...,3]*=1-gone; save(a,f)
b=Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA'); bg=Image.new('RGBA',b.size,'white'); bg.alpha_composite(b); bg.convert('RGB').save('c/strand.jpg',quality=90)
# its small picture, colours mixed by their weight
def small(a,f,long=260):
    al=a[...,3]; ys,xs=np.where(al>8); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]/255; k=long/max(a.shape[:2]); s=(max(1,round(a.shape[1]*k)),max(1,round(a.shape[0]*k))); a=a.copy(); a[...,:3]*=a[...,3:]
    c=np.dstack([np.asarray(Image.fromarray(a[...,i]).resize(s,Image.LANCZOS)) for i in range(4)]); A=np.clip(c[...,3:],0,1); save(np.dstack([np.where(A>1e-3,c[...,:3]/np.maximum(A,1e-3),0),A])*255,f,86)
small(a,P+'pearl-legacy-necklace-thumb.webp')
# the free chain
im=np.asarray(Image.open('chain/toggle-link-chain-2.jpg.img').convert('RGB')).astype(np.float32); m=np.asarray(Image.open('seg/chain-block.png').convert('L')).astype(np.float32)/255
L=cv2.cvtColor((im/255).astype(np.float32),cv2.COLOR_RGB2LAB); gold=ease((L[...,2]-6)/14)*ease((L[...,0]-16)/16)          # the links' own colour: the velvet between two wires is green, their shadow black
al=ease((m-.35)/.45)*np.maximum(gold,ease((L[...,0]-62)/12)); al=cv2.GaussianBlur(al,(0,0),.55)
core=al>.86; from_=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1]; ys,xs=np.where(core); lut=np.zeros((from_.max()+1,3),np.float32); lut[from_[ys,xs]]=im[ys,xs]; near=lut[from_]; k=ease((al-.55)/.4)[...,None]
c=im*k+near*(1-k); c=c*1.06+4; # only its lower part, which goes out softly upwards: so the ring and the links can be seen at the size of a stamp
al=al*ease((np.arange(al.shape[0],dtype=np.float32)[:,None]-292)/150); small(np.dstack([c.clip(0,255),al*255]),P+'chain-thumb.webp',300)
