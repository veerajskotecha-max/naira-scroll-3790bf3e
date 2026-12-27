"""The two-finger ring was never photographed on her: its three stones out of its own photograph, at the stated millimetres, over her middle and ring finger.
PYTHONPATH=py:w1:. python3 r25/triad.py -> w1/g/on/triad-two-finger-ring.png, w1/a/…, w1/g/at.json"""
import json,cv2,numpy as np,graft
S='triad-two-finger-ring'; B,A=graft.donor('flat'); H,W=A.shape; MM=W/230.; I=cv2.imread(f'../all/w/{S}-c.png').astype(np.float32); al0=cv2.imread(f'../all/w/{S}-c-a.png',0).astype(np.float32)/255; h,w=al0.shape
P=lambda x,y:np.array([120+x/2,380+y/2],np.float64); V=lambda x,y:np.array([x/2,y/2],np.float64)
u=np.array([-.79,-.61]); v=np.array([-.61,.79]); r=np.array([-.43,.90]); mid=np.array([464.,559.]); gap=13.4*MM
Q={'marquise':dict(at=mid-r*gap,long=(V(244,230),13*MM*u),wide=(V(150,-135),7*MM*v),c=P(270,378),poly=[(130,250),(150,235),(190,245),(195,270),(260,285),(330,330),(375,385),(395,440),(395,465),(408,500),(400,530),(345,525),(330,505),(250,495),(190,460),(145,400),(130,340),(133,295)]),
'princess':dict(at=mid,long=(V(30,180),8.2*MM*u),wide=(V(270,-35),8.2*MM*v),c=P(768,255),poly=[(605,265),(625,243),(650,250),(735,160),(745,145),(762,160),(885,240),(905,222),(925,245),(915,285),(880,290),(800,345),(795,372),(765,372),(762,345),(645,300),(615,300)]),
'pear':dict(at=mid+r*gap,long=(V(190,225),13*MM*u),wide=(V(195,-130),10*MM*v),c=P(1248,195),poly=[(1075,110),(1090,85),(1130,82),(1145,98),(1200,72),(1280,75),(1285,62),(1310,58),(1322,80),(1318,100),(1365,150),(1390,215),(1385,280),(1380,300),(1370,345),(1310,345),(1300,320),(1240,300),(1170,250),(1110,180),(1085,160)])}
O=np.zeros((H,W,4),np.float32); K=4   # drawn four times as large, then made smaller
def lay(L):
    global O
    a=L[...,3:]; O=np.concatenate([L[...,:3]+O[...,:3]*(1-a),a+O[...,3:]*(1-a)],2)
# the end of the band, from beside the marquise to where it goes round the finger
strip=np.median(I[736:764,142:178],axis=0); n=1.9*MM; m0=Q['marquise']['at']; e0,e1=0.,5.1*MM; yy,xx=np.mgrid[:H,:W].astype(np.float32); s=(xx-m0[0])*(-r[0])+(yy-m0[1])*(-r[1]); t=(xx-m0[0])*r[1]-(yy-m0[1])*r[0]+.02*s*s
k=np.clip((t/n+.5),0,1)*(len(strip)-1); G=np.dstack([np.interp(k,np.arange(len(strip)),strip[:,c]) for c in range(3)]); g=np.clip(n/2-np.abs(t)+.5,0,1)*np.clip(s-e0+.5,0,1)*np.clip(e1-s+.5,0,1); G=G*(1-.5*np.clip((s-.45*e1)/(.55*e1),0,1)**1.5)[...,None]; lay(np.dstack([G*g[...,None],g]).astype(np.float32))
for z in Q.values():
    a=np.zeros((h,w),np.uint8); cv2.fillPoly(a,[np.round(np.array([P(*q) for q in z['poly']])*8).astype(np.int32)],255,cv2.LINE_AA,3); a=cv2.GaussianBlur(a.astype(np.float32)/255,(0,0),.8)*al0
    s_=np.stack([z['long'][0],z['wide'][0]],1); d_=np.stack([z['long'][1],z['wide'][1]],1); L=d_@np.linalg.inv(s_); o=z['at']-L@z['c']; M=np.concatenate([L,o[:,None]],1); q=np.sqrt(abs(np.linalg.det(L))); src=np.dstack([I*a[...,None],a]); lay(cv2.warpAffine(cv2.GaussianBlur(src,(0,0),max(.01,(1/q-1)*.38)),M,(W,H),flags=cv2.INTER_LINEAR))
a=O[...,3].clip(0,1); sh=lambda g,dx,dy,w:cv2.warpAffine(cv2.GaussianBlur(a,(0,0),g),np.float32([[1,0,dx],[0,1,dy]]),(W,H))*w
dark=1-(1-sh(1.4,1,2.2,.55))*(1-sh(4,3,6,.34)); X=B*(1-dark[...,None]*np.array([1,.92,.8],np.float32)); C=O[...,:3]; X=X*(1-a[...,None])+C*np.array([.96,.98,.995],np.float32)
cv2.imwrite(f'w1/g/on/{S}.png',X.clip(0,255).astype(np.uint8)); cv2.imwrite(f'w1/a/{S}.png',(np.maximum(A,a*(cv2.dilate((A>.5).astype(np.uint8),np.ones((5,5)))>0))*255).clip(0,255).astype(np.uint8)); J=json.load(open('w1/g/at.json')); J[S]=['flat',[float(mid[0]/W),float(mid[1]/H)]]; json.dump(J,open('w1/g/at.json','w'))
c=X.clip(0,255).astype(np.uint8)[430:690,330:590]; cv2.imwrite('q/look1.jpg',cv2.resize(c,(1040,1040),interpolation=cv2.INTER_CUBIC),[1,93])
