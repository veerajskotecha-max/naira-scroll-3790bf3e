"""The bare arm: the bracelet taken off, a clean outline. PYTHONPATH=py python3 on/hand2.py -> on/arm.png (its own size, 49.8 dots a cm), on/arm.json"""
import cv2,numpy as np,sys,json; sys.path[:0]=['on','py']
from tools import *
I=cv2.imread('on/full/rouge-baguette-bracelet~3.jpg'); H,W=I.shape[:2]; m=np.load('on/hand-m.npy').astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.5)>0
c=lambda *P:np.array([(x/2.2+220,y/2.2+980) for x,y in P])
left=np.array([(560,770),(541,835),(528,880),(520,912),(500,945),(472,980),(447,1015),(422,1057),(402,1086),(384,1110),(352,1162),(318,1207),(275,1275),(248,1316),(220,1353),(186,1391),(154,1430),(120,1471),(66,1535),(14,1590),(-10,1612)],float)
right=np.array([(720,1137),(693,1166),(670,1203),(655,1235),(645,1262),(633,1288),(620,1314),(606,1344),(584,1398)],float)
L=dense(left,step=1.); R=dense(right,step=1.)
out=np.zeros((H,W),np.uint8); cv2.fillPoly(out,[np.round(np.vstack([L,[(-50,1650),(-50,700),(480,700)]])*8).astype(np.int32)],255,cv2.LINE_AA,3); m[(out>127)&(np.arange(H)[:,None]>905)]=0
mid=np.zeros((H,W),np.uint8); cv2.fillPoly(mid,[np.round(np.vstack([L[(L[:,1]>930)&(L[:,1]<1420)],R[::-1]])*8).astype(np.int32)],255,cv2.LINE_AA,3); m|=mid>127
far=np.zeros((H,W),np.uint8); cv2.fillPoly(far,[np.round(np.vstack([R,[(584,1398),(900,1398),(900,1137)]])*8).astype(np.int32)],255,cv2.LINE_AA,3); m[(far>127)&(np.arange(H)[:,None]>1137)&(np.arange(H)[:,None]<1398)]=0
n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4); m=l==1+np.argmax(s[1:,4]); m=~(lambda k:np.isin(k[1],[i for i in range(1,k[0]) if k[2][i,4]<150]))(cv2.connectedComponentsWithStats((~m).astype(np.uint8),connectivity=4)) if 0 else m
h=cv2.connectedComponentsWithStats((~m).astype(np.uint8),connectivity=4); m|=np.isin(h[1],[i for i in range(1,h[0]) if h[2][i,4]<260])
# one even outline, set on the edge that the photo shows
m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9))); n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4); m=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
band=np.zeros((H,W),np.uint8); top=c((372,165),(440,180),(505,222),(566,267),(645,337),(706,392),(766,447),(826,507),(886,567),(946,637),(975,685)); bot=c((335,240),(345,290),(425,308),(465,343),(515,383),(574,434),(634,484),(694,534),(753,589),(813,649),(866,706),(872,760),(925,765)); cv2.fillPoly(band,[np.round(np.vstack([top,bot[::-1]])*8).astype(np.int32)],255,cv2.LINE_AA,3); band=cv2.dilate(band,cv2.getStructuringElement(2,(19,19)))
p,rest=line_of(m,8.); at=lambda q:cv2.dilate(band,np.ones((9,9),np.uint8))[q[:,1].round().astype(int).clip(0,H-1),q[:,0].round().astype(int).clip(0,W-1)]>0; p=snap(I,p,6,10.,at); p=snap(I,p,3,7.,at); A=drawn((H,W),p,rest)
hole=[cv2.contourArea(x) for x in cv2.findContours((1-m),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]]; print('holes',sorted(hole)[-6:])
hs=[x for x in cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]]; hier=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[1][0]
for x,h in zip(hs,hier):
    if h[3]>=0 and cv2.contourArea(x)>120: q=np.zeros((H,W),np.uint8); cv2.drawContours(q,[x],-1,1,-1); u,_=line_of(q,5.); A=np.minimum(A,1-drawn((H,W),snap(I,u,4,6.)))
m=A>.5
# beside the arm nothing counts: what lies outside is first given the colour of its rim, then the band is filled
X=I.astype(np.float32); D=cv2.distanceTransform(cv2.copyMakeBorder(m.astype(np.uint8),40,40,40,40,cv2.BORDER_REPLICATE),cv2.DIST_L2,5)[40:-40,40:-40]; ok=(D>5)&(band<1); d,lb=cv2.distanceTransformWithLabels((~ok).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(ok); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=cv2.GaussianBlur(X,(0,0),1.6)[ys,xs]; far=cv2.GaussianBlur(N[lb],(0,0),2.)
q=np.clip((D-2)/5,0,1)[...,None]; Y=X*q+far*(1-q); near=cv2.dilate(band,np.ones((61,61),np.uint8))>0; Y=np.where((D<=0)[...,None],far,Y); hole=(band>0)&(D>-1)&near; hole=(band>0); 
# across the wrist: from one side of the band to the other, straight along the arm
u=np.array([np.cos(np.radians(-54.)),np.sin(np.radians(-54.))]); yy,xx=np.mgrid[:H,:W].astype(np.float32); ys,xs=np.where(band>0); soft=cv2.GaussianBlur(Y,(0,0),5); Z=Y.copy(); b=band>0; T=np.arange(0,150)
def ray(s): px=xs[:,None]+s*u[0]*T; py=ys[:,None]+s*u[1]*T; v=b[py.round().astype(int).clip(0,H-1),px.round().astype(int).clip(0,W-1)]; k=np.argmin(v,1); return k,(xs+s*u[0]*(k+7)),(ys+s*u[1]*(k+7))
k1,x1,y1=ray(1); k2,x2,y2=ray(-1); from scipy.ndimage import map_coordinates as mc
c1=np.stack([mc(soft[...,j],[y1,x1],order=1,mode='nearest') for j in range(3)],1); c2=np.stack([mc(soft[...,j],[y2,x2],order=1,mode='nearest') for j in range(3)],1); w=(k2/(k1+k2))[:,None]; w=w*w*(3-2*w); fill=np.zeros_like(Y); fill[ys,xs]=c1*w+c2*(1-w); wt=np.zeros((H,W),np.float32); wt[ys,xs]=1; s1=cv2.GaussianBlur(wt,(0,0),7)[...,None]; fill=np.where(b[...,None],cv2.GaussianBlur(fill,(0,0),7)/np.maximum(s1,1e-3),0)
hi=X-cv2.GaussianBlur(X,(0,0),4.); g=np.zeros_like(X); t=(k1<k2); sx=np.where(t,xs+u[0]*(2*k1+8),xs-u[0]*(2*k2+8)); sy=np.where(t,ys+u[1]*(2*k1+8),ys-u[1]*(2*k2+8)); g[ys,xs]=hi[sy.round().astype(int).clip(0,H-1),sx.round().astype(int).clip(0,W-1)].clip(-26,26); sb=cv2.GaussianBlur(cv2.erode(band,np.ones((3,3),np.uint8)).astype(np.float32)/255,(0,0),2.5)[...,None]; Z=Y*(1-sb)+np.where(b[...,None],fill+g*np.clip((D-14)/14,0,1)[...,None],Y)*sb
a=cv2.GaussianBlur(A,(0,0),.8); cv2.imwrite('on/arm.png',np.dstack([Z.clip(0,255),a*255]).round().astype(np.uint8)); v=Z*a[...,None]+np.float32([225,230,232])*(1-a[...,None]); cv2.imwrite('q/arm.jpg',v[380:].clip(0,255).astype(np.uint8),[1,92])
