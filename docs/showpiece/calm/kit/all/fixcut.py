"""Outlines the model did not find, made by hand rules -> cut/fix/<handle>-<role>.png
 ground: takes out of its outline what is only the ground seen through the piece (smooth, and of the colour of the ground)
 block:  the piece on its white block, without the block: what is coloured, dark or finely broken inside a region given by hand"""
import sys,json,os; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
from PIL import Image
S='S/'; R=json.load(open('roles.json')); os.makedirs('cut/fix',exist_ok=True)
load=lambda k,r: cv2.imread(S+f'stones/all/{k}__{R[k][r]}.jpg')
def save(k,r,a): cv2.imwrite(f'cut/fix/{k}-{r}.png',np.dstack([np.zeros((*a.shape,3),np.uint8),(np.clip(a,0,1)*255).astype(np.uint8)]))
def small(M,n):
    c,lab,st,_=cv2.connectedComponentsWithStats(M.astype(np.uint8)); keep=np.zeros(c,bool); keep[1:]=st[1:,4]>n; return keep[lab]
def ground(k,r='w',t=9,flat=2.2,area=260):
    I=load(k,r); a=np.asarray(Image.open(f'cut/m/{k}-{r}.png').convert('RGBA'))[...,3].astype(np.float32)/255; a=cv2.resize(a,I.shape[1::-1]) if a.shape!=I.shape[:2] else a
    L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); far=a<.02; m=np.median(L[far],0); g=cv2.GaussianBlur(L,(0,0),1.5); sd=np.sqrt(np.maximum(cv2.blur(L[...,0]**2,(7,7))-cv2.blur(L[...,0],(7,7))**2,0))
    like=(np.hypot(g[...,1]-m[1],g[...,2]-m[2])<t)&(sd<flat)&(a>.03); like=cv2.morphologyEx(like.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))); like=small(like,area)
    like=cv2.dilate(like.astype(np.uint8),np.ones((5,5))); a=a*(1-cv2.GaussianBlur(like.astype(np.float32),(0,0),1)); save(k,r,a)
def block(k,poly,r='w',c=9,d=16,close=7,hole=500):
    I=load(k,r); h,w=I.shape[:2]; L=cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); P=np.zeros((h,w),np.uint8)
    for q in (poly if isinstance(poly[0][0],(list,tuple)) else [poly]): cv2.fillPoly(P,[np.int32([[x*w,y*h] for x,y in q])],1)
    B=np.dstack([cv2.medianBlur((L[...,i]+(0 if i==0 else 128)).astype(np.uint8),81).astype(np.float32)-(0 if i==0 else 128) for i in range(3)]); B=cv2.GaussianBlur(B,(0,0),12)
    hp=np.abs(L[...,0]-cv2.GaussianBlur(L[...,0],(0,0),4)); chroma=np.hypot(L[...,1]-B[...,1],L[...,2]-B[...,2])
    M=((chroma>c)|(hp>d*.55)|((B[...,0]-L[...,0]>d*2.2)))&(P>0); M=cv2.morphologyEx(M.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close))); M=cv2.morphologyEx(M,cv2.MORPH_OPEN,np.ones((2,2)))
    M=small(M,60); inv=~M; M=M|(inv&~small(inv,hole)); save(k,r,cv2.GaussianBlur(M.astype(np.float32),(0,0),.9))
if __name__=='__main__':
    for k in ['confetti-carre-bracelet-silver','midnight-riviere-bracelet','navy-ovale-bracelet','rouge-ovale-bracelet','sapphire-carre-bracelet','noir-carre-bracelet','lumiere-oval-necklace','duo-link-bracelet','duo-link-necklace','brushed-gold-huggies']:
        if os.path.exists(f'cut/m/{k}-w.png'): ground(k)
