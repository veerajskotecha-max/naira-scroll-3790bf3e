"""The whole Bold Nocturne chain, laid flat (the shop's own fourth photo), on white with its shadow -> w/bold-nocturne-chain-w.png, -w-a.png (the earlier ones, with ends that faded away, stay in w2/)"""
import sys, os, shutil; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
I=cv2.imread('../trial/r17/noct-src.jpg').astype(np.float32); h,w=I.shape[:2]
sat=(I.max(2)-I.min(2))
# the paper it lies on, without the chain and its shadow
g=I.mean(2); free=(sat<34)&(g>232); W=cv2.GaussianBlur(free.astype(np.float32),(0,0),70); B=np.dstack([cv2.GaussianBlur(I[...,c]*free,(0,0),70)/np.maximum(W,1e-3) for c in range(3)])
r=I/B; d=r[...,2]-r[...,0]                       # gold keeps its red and loses its blue
core=((d>.40)|((d>.2)&(r.mean(2)>.93))).astype(np.uint8)
core=cv2.morphologyEx(core,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
# stones and glints inside the metal: small closed gaps
inv=1-core; n,lab,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
for i in range(1,n):
    if st[i,4]<420: core[lab==i]=1
n,lab,st,_=cv2.connectedComponentsWithStats(core)
for i in range(1,n):
    if st[i,4]<2500 or st[i,0]+st[i,2]>w-20: core[lab==i]=0
# the set link: its white stones belong to it
z=np.zeros_like(core); z[1770:1932,895:1168]=1; u=cv2.blur(g,(7,7)); sd=np.sqrt(np.maximum(cv2.blur(g*g,(7,7))-u*u,0)); t=((sd>9)&(z>0)).astype(np.uint8)
t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))); t=cv2.erode(t,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); core|=t
a=cv2.GaussianBlur(core.astype(np.float32),(0,0),1.1); a=np.clip((a-.32)/.5,0,1)
# the warm light the gold throws on the paper beside it fades out, it has no edge
t=np.clip((cv2.GaussianBlur(d,(0,0),1.2)-.10)/.34,0,1); a=np.maximum(a,(t*t*(3-2*t)))
q=np.zeros_like(a); q[1880:,1880:]=1; a[q>0]=0
sh=np.clip(r.min(2)*.25+r.mean(2)*.75,0,1); sh=cv2.GaussianBlur(sh,(0,0),1.6); sh=1-(1-sh)*.85; sh=np.where(sh>.985,1,np.clip((sh-.0)/.985,0,1))
S=np.dstack([255*np.clip(sh*x,0,1) for x in(1,1,1)])
P=np.clip(I*np.array([1.035,1.0,.985])*1.0,0,255)   # the light of the room out of the gold, as in the other photos
out=P*a[...,None]+S*(1-a[...,None])
os.makedirs('w2',exist_ok=True)
for f in('w','w-a'):
    s=f'w/bold-nocturne-chain-{f}.png'; t=f'w2/bold-nocturne-chain-{f}.png'
    if not os.path.exists(t): shutil.copy2(s,t)
old=cv2.imread('w2/bold-nocturne-chain-w.png'); print('old',old.shape)
k=1600/w; O=cv2.resize(out,(1600,1600),interpolation=cv2.INTER_AREA); A=cv2.resize(a*255,(1600,1600),interpolation=cv2.INTER_AREA)
cv2.imwrite('w/bold-nocturne-chain-w.png',O.clip(0,255).astype(np.uint8)); cv2.imwrite('w/bold-nocturne-chain-w-a.png',A.clip(0,255).astype(np.uint8))
v=np.hstack([cv2.resize(O,(1000,1000)),cv2.cvtColor(cv2.resize(A,(1000,1000)),cv2.COLOR_GRAY2BGR),np.vstack([O[1280:1530,650:1150],O[230:480,650:1150],O[600:850,150:650],O[600:850,1200:1500].copy() if False else O[600:850,1050:1550]])]); cv2.imwrite('../trial/q/noct2.jpg',v)
