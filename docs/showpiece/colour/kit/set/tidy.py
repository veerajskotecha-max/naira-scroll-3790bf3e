"""a trial of cleaner worn cut-outs: python3 set/tidy.py <out.jpg>   left as it is now, right cleaned"""
import sys, os; sys.path.insert(0,'.'); sys.path.insert(0,'py')
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
import people as P
from jewel import clean, even, WORN
NAVY=np.array([28,42,78],np.float32)
# (hue below which it is her skin, colour from which it counts, and how far the dark parts count)
SKIN={'pearl-legacy-necklace':(64,17,24),'two-tone-heart-snake-chain':(63,18,26)}
# where the rule does not hold: gold and polished silver have her skin's colour in them. Shares of the jewel's own box
SAFE={'pearl-legacy-necklace':[(.38,.66,.62,.84)],'two-tone-heart-snake-chain':[(.09,.60,1,1),(.5,0,1,1)]}
TRUE={'monochrome-enamel-hoops':(12,11,36),'pearl-double-halo-studs':(11,13,46),'pearl-legacy-necklace':(4,4,26),'petite-bow-studs':(14,16,80)}
def lab(x): return cv2.cvtColor(np.clip(x,0,1).astype(np.float32),cv2.COLOR_RGB2LAB)
def noskin(m,rgb,k):
    if k not in SKIN: return m
    h0,c0,c1=SKIN[k]; L=lab(cv2.GaussianBlur(rgb/255,(0,0),.7)); hue=np.degrees(np.arctan2(L[...,2],np.maximum(L[...,1],.01))); c=np.hypot(L[...,1],L[...,2])
    s=np.clip((c-c0)/(c1-c0),0,1)*np.clip((h0+4-hue)/8,0,1)*(L[...,1]>1)
    if k.startswith('pearl'): s*=np.clip((82-L[...,0])/10,0,1)              # a pearl's own warm light is not skin
    ys,xs=np.where(m>.03); X,Y,W_,H_=xs.min(),ys.min(),np.ptp(xs),np.ptp(ys)
    for x0,y0,x1,y1 in SAFE.get(k,[]): s[round(Y+y0*H_):round(Y+y1*H_)+1,round(X+x0*W_):round(X+x1*W_)+1]=0
    s=cv2.GaussianBlur(cv2.morphologyEx(s.astype(np.float32),cv2.MORPH_DILATE,np.ones((3,3))),(0,0),.7); r=m*(1-np.clip(s*1.2,0,1))
    lb,n=nd.label(r>.35); size=nd.sum(r>.35,lb,range(1,n+1)); keep=np.isin(lb,[i+1 for i,v in enumerate(size) if v>max(24,.004*max(size))]); return r*np.maximum(cv2.GaussianBlur(cv2.dilate(keep.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.8),0)
def true(rgb,k):
    if k not in TRUE: return rgb
    a,b,lim=TRUE[k]; L=lab(rgb/255); w=np.clip((lim-np.hypot(L[...,1],L[...,2]))/12,0,1)*np.clip(L[...,0]/30,0,1)
    for c,by in ((1,a),(2,b)): L[...,c]-=np.minimum(by,np.maximum(L[...,c],0)*.86)*w
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
if __name__=='__main__':
    out=[]; 
    for k in ('petite-bow-studs','monochrome-enamel-hoops','pearl-legacy-necklace','pearl-double-halo-studs','two-tone-heart-snake-chain'):
        I,a=P.load(k); h,w=a.shape; m=np.asarray(Image.open(f'cut/{k}-mask.png').convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; m=P.opened(m,k)
        old=clean(even(I*255,k,WORN),m,(.42,.92)); C=true(even(I*255,k,WORN),k); new=clean(C,noskin(m,I*255,k),(.42,.92))
        ys,xs=np.where(m>.03); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2; r=max(np.ptp(xs),np.ptp(ys))*.56+6
        pair=[]
        for c,al in (old,new):
            x=(c*al[...,None]+NAVY*(1-al[...,None])).round().clip(0,255).astype(np.uint8); q=Image.fromarray(x).crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((490,490),Image.LANCZOS); pair.append(q)
        out.append(pair)
    s=Image.new('RGB',(5*500,1000),'#fff')
    for i,(p,q) in enumerate(out): s.paste(p,(i*500,0)); s.paste(q,(i*500,500))
    s.save(sys.argv[1],quality=90); print(s.size)
