"""Her photo four centimetres wider on the right, so that a hand on her shoulder has room: PYTHONPATH=py python3 on/wide.py -> on/wide.png (28 cm, 1046 x 1200)"""
import cv2,numpy as np,sys; sys.path[:0]=['on','py']
from tools import *
from scipy.ndimage import gaussian_filter1d as g1
B=cv2.imread('on/base.png').astype(np.float32); O=cv2.imread('n1/bare3.png').astype(np.float32); H,W=B.shape[:2]; E=150; X=np.full((H,W+E,3),255,np.float32); X[:,:W]=B; yy,xx=np.mgrid[:H,:W+E].astype(np.float32)
# the skin: goes on as it is at the photo's edge, turning a little away from the light; its grain from beside it
top=np.interp(np.arange(W+E),[840,896,930,958,1008,1046],[614,645,660,672,696,717]); skin=yy>top[None,:]; src=B.copy(); clear=[(878,896)]; col=B[:,872:890].mean(1); lum=col.mean(1); bad=(np.arange(H)<650)|((np.arange(H)>664)&(np.arange(H)<742)); 
for c in range(3): col[:,c]=np.interp(np.arange(H),np.where(~bad)[0],col[~bad,c])
col=np.stack([g1(col[:,c],16,mode='nearest') for c in range(3)],1); t=np.clip((xx-W+18)/(E+18),0,1); S=col[:,None,:]*(1-.13*t[...,None]**1.6*np.float32([1.15,1.05,.9])); hi=B-cv2.GaussianBlur(B,(0,0),5); g=np.zeros_like(X); w=E+40; pat=hi[560:760,480:480+w]; rng=np.random.default_rng(3); acc=np.zeros((H,W+E,1),np.float32)
win=(np.hanning(90)[:,None]*np.hanning(90)[None,:]).astype(np.float32)[...,None]
for y in range(600,H-40,34):
    for x in range(W-60,W+E-40,34):
        yy0,xx0=rng.integers(560,680),rng.integers(440,640); p=hi[yy0:yy0+90,xx0:xx0+90]; h0,w0=min(90,H-y),min(90,W+E-x); g[y:y+h0,x:x+w0]+=(p*win)[:h0,:w0]; acc[y:y+h0,x:x+w0]+=(win**2)[:h0,:w0]
g=g/np.sqrt(np.maximum(acc,.05)); S=S+g.clip(-8,8)*.9
a=np.clip((xx-(W-26))/24,0,1); a=a*a*(3-2*a); a=np.where((yy>655)&(yy<745)&(xx<W),0,a); edge=cv2.GaussianBlur(skin.astype(np.float32),(0,0),.9); 
# the hair: its outer lock from the other photo of the same day, moved along the same line of the shoulder; the seam runs through the dark of her hair
dx,dy=48,79.5; T=cv2.warpAffine(O,np.float32([[1,0,dx],[0,1,dy]]),(W+E,H),borderMode=cv2.BORDER_CONSTANT,borderValue=(255,255,255)); L=cv2.cvtColor((T/255).astype(np.float32),cv2.COLOR_BGR2LAB); flesh=(L[...,0]>45)&(np.hypot(L[...,1],L[...,2])>16)&(yy>top[None,:]-14); T=np.where(cv2.dilate(flesh.astype(np.uint8),np.ones((3,3),np.uint8))[...,None]>0,np.where((xx<902)[...,None],np.float32([22,26,34]),255.),T); T=np.where((xx>W+dx-2)[...,None],255,T)
dark=lambda A,m:np.median(A[m],0); q=(xx>800)&(xx<856)&(yy>420)&(yy<560); T=255-(255-T)*1.0+((dark(X,q&(X.mean(2)<60))-dark(T,q&(T.mean(2)<60)))*np.clip((150-T.mean(2,keepdims=True))/110,0,1))
seam=np.interp(np.arange(H),[300,318,336,365,400,470,560,625,660],[930,905,886,868,856,848,856,874,884]); s=np.clip((xx-seam[:,None])/9+.5,0,1); s=s*s*(3-2*s)*(yy>306); s=s[...,None]; up=np.where((xx<W)[...,None],X,255)*(1-s)+T*s
Z=up*(1-edge[...,None])+(X*(1-a[...,None])+S*a[...,None])*edge[...,None]; Z=np.where((xx<840)[...,None]|((yy>top[None,:]+3)&(xx<W-26))[...,None],X,Z)
# the strap goes on over her shoulder, narrower as it turns away
q=dense([(833,743),(850,718),(867,699),(880,688),(893,679),(910,669.5),(934,660)],step=1.); m=np.load('on/cloth.npy'); from scipy.ndimage import map_coordinates as mc
t=np.gradient(q,axis=0); t/=np.hypot(*t.T)[:,None]; n=np.stack([-t[:,1],t[:,0]],1); o=np.arange(-16,16.01,.5); prof=np.stack([np.mean([mc(B[...,c],[q[k,1]+n[k,1]*o,q[k,0]+n[k,0]*o],order=1) for k in range(2,26)],0) for c in range(3)],1); al=np.mean([mc(m.astype(np.float32),[q[k,1]+n[k,1]*o,q[k,0]+n[k,0]*o],order=1) for k in range(2,26)],0)
dd=np.hypot(xx[...,None][600:760,840:].reshape(-1,1)-q[:,0],yy[...,None][600:760,840:].reshape(-1,1)-q[:,1]); k=dd.argmin(1); pp=np.stack([xx[600:760,840:].ravel(),yy[600:760,840:].ravel()],1)-q[k]; sd=(pp*n[k]).sum(1)/np.interp(k,[0,30,60,len(q)-1],[1,1,.92,.7]); aa=np.interp(sd,o,al)*np.clip((k-40)/26,0,1)*(abs(sd)<15.5); cc=np.stack([np.interp(sd,o,prof[:,c]) for c in range(3)],1); aa=aa.reshape(160,-1)*edge[600:760,840:]; Z[600:760,840:]=Z[600:760,840:]*(1-aa[...,None])+cc.reshape(160,-1,3)*aa[...,None]
# two pale places on her chest, where the drops hung: their light evened with what is round them; the wall seen through her hair is white
low=cv2.GaussianBlur(Z.astype(np.float32),(0,0),11); m=np.zeros((H,W+E),np.uint8)
for x,y,rx,ry in ((300,1104,44,40),(364,884,46,44),(352,1030,34,44)): cv2.ellipse(m,(x,y),(rx,ry),0,0,360,255,-1)
f=2; l2=cv2.resize(low,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_AREA); m2=cv2.resize(m,None,fx=1/f,fy=1/f,interpolation=cv2.INTER_NEAREST); fl=cv2.resize(heal(l2,m2,None,1).astype(np.float32),(W+E,H),interpolation=cv2.INTER_CUBIC); Z=Z+(fl-low)*(cv2.GaussianBlur((m>0).astype(np.float32),(0,0),5)[...,None])
L=cv2.cvtColor((Z.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB); w=np.clip((L[...,0]-80)/10,0,1)*np.clip((14-np.hypot(L[...,1],L[...,2]))/5,0,1)*(yy<700)*((xx<330)|(xx>860)); w=cv2.GaussianBlur(w.astype(np.float32),(0,0),.8)[...,None]; Z=Z*(1-w)+np.minimum(255,Z*1.16+6)*w
cv2.imwrite('on/wall.png',(cv2.GaussianBlur(((L[...,0]>93)&(yy<760)).astype(np.float32),(0,0),1.5)*255).astype(np.uint8))
cv2.imwrite('on/wide.png',Z.clip(0,255).round().astype(np.uint8)); c=Z[280:900,740:].clip(0,255).astype(np.uint8); cv2.imwrite('q/wide.jpg',cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC),[1,92])
