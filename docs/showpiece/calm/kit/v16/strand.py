"""Baroque Shell Bracelet at its stated size. Every piece is traced by hand on the shop's own photograph; her skin is closed behind the strand (a smooth skin between the edges plus her own grain), then each piece goes back with its own shade, about three quarters as large, with one more pearl of the same strand to fill the row.
PYTHONPATH=py python3 r25/strand.py : q/o-before19 -> w1/o, q/strand.png"""
import cv2,numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.linalg import spsolve
h='baroque-shell-bracelet'; A=cv2.imread(f'q/o-before19/{h}.png',-1).astype(np.float32); al=A[...,3]; I=A[...,:3]; H,W=al.shape
px=lambda s: np.array([[float(v) for v in p.split(',')] for p in s.split()])/6+[395,535]
P={'p1':'335,240 390,225 430,240 490,275 545,240 585,228 615,250 620,320 630,370 665,410 665,470 640,540 590,570 520,581 450,570 380,520 330,440 300,370 305,300 320,260',
'p2':'790,460 850,440 910,455 960,510 1010,580 1055,660 1080,740 1060,800 1020,850 960,878 900,880 830,850 770,790 740,740 690,715 640,680 640,610 690,575 700,530 740,490',
'drop':'1040,962 1100,985 1140,1010 1190,1010 1215,1040 1190,1090 1198,1160 1190,1240 1160,1330 1100,1410 1020,1470 920,1500 840,1500 740,1475 650,1420 600,1365 575,1335 540,1330 535,1295 570,1290 590,1230 650,1180 740,1120 840,1060 920,1000 980,968',
'ch':'1030,785 1080,800 1170,880 1225,935 1190,985 1080,930 1015,870',
'clasp':'1205,940 1290,930 1390,935 1480,800 1540,790 1545,830 1475,965 1510,1050 1512,1120 1470,1190 1450,1262 1365,1292 1290,1275 1240,1325 1212,1312 1230,1250 1212,1150 1210,1060 1180,1000',
'bead':'640,500 672,480 706,495 712,520 700,548 665,560 636,545'}
KEEP=['85,260 200,195 300,205 335,240 318,262 305,300 300,400 220,490 120,470','1485,1185 1560,1165 1730,1330 1700,1430 1600,1355 1490,1290']
def poly(p,soft=0,n=4): m=np.zeros((H*n,W*n),np.uint8); cv2.fillPoly(m,[np.round((p+.5)*n).astype(np.int32)],255); m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),soft) if soft else m
def near(m): return cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5)
Q={k:px(v) for k,v in P.items()}; M={k:poly(v) for k,v in Q.items()}; keep=np.maximum(*[poly(px(k)) for k in KEEP]); D={k:near(m) for k,m in M.items()}
hole=np.zeros((H,W),bool)
for k,m in M.items(): r=5 if k in('bead','ch') else 7; hole|=near(m)<r; hole|=near(cv2.warpAffine(m,np.float32([[1,0,-2],[0,1,11 if k in('p1','p2','drop') else 5]]),(W,H)))<(9 if k in('p1','p2','drop') else 5)
hole&=(near(keep)>1.5)
ok=(~hole)&(al>250)&(near(keep)>6); num=cv2.GaussianBlur(I*ok[...,None],(0,0),3.5); den=cv2.GaussianBlur(ok.astype(np.float32),(0,0),3.5); S=np.where(den[...,None]>.02,num/np.maximum(den,1e-4)[...,None],I)
# the skin between the edges
u=hole&(al>40); solid=ok; ids=-np.ones((H,W),int); region=hole|((near(hole.astype(np.float32))<3)); region&=(al>40); free=region&~(solid&region); ids[free]=np.arange(free.sum()); ys,xs=np.nonzero(free); n=len(ys); R,C,V=[],[],[]; b=np.zeros((n,3)); d=np.zeros(n)
for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
    yy,xx=ys+dy,xs+dx; f=free[yy,xx]; s=solid[yy,xx]; i=np.arange(n); R+=[i[f]]; C+=[ids[yy,xx][f]]; V+=[-np.ones(f.sum())]; b[s]+=S[yy[s],xx[s]]; d+=f|s
R+=[np.arange(n)]; C+=[np.arange(n)]; V+=[np.maximum(d,1e-6)]; L=coo_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),shape=(n,n)).tocsc(); X=np.stack([spsolve(L,b[:,k]) for k in range(3)],1)
F=S.copy(); F[free]=X; k=(cv2.GaussianBlur(free.astype(np.float32),(0,0),2.5))[...,None]; F=F*(1-k)+cv2.GaussianBlur(F,(0,0),5)*k

good=(al>254)&(~hole)&(near(keep)>9)&(near(cv2.morphologyEx((np.abs(I-cv2.GaussianBlur(I,(0,0),6)).max(2)>26).astype(np.float32),cv2.MORPH_OPEN,np.ones((2,2))))>4); J=cv2.integral(good.astype(np.uint8)); th,tw=72,96; sc=(J[th:,tw:]-J[:-th,tw:]-J[th:,:-tw]+J[:-th,:-tw]).astype(float); yy,xx=np.mgrid[:sc.shape[0],:sc.shape[1]]; sc-=1e6*(sc<th*tw*.998); sc-=np.hypot(yy+th/2-690,xx+tw/2-540)*2; ty,tx=np.unravel_index(np.argmax(sc),sc.shape); print('grain from',tx,ty,sc.max()); t=I[ty:ty+th,tx:tx+tw]; t=t-cv2.GaussianBlur(t,(0,0),5); t=np.vstack([np.hstack([t,t[:,::-1]]),np.hstack([t[::-1],t[::-1,::-1]])]); g=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]
hs=cv2.GaussianBlur((cv2.dilate(free.astype(np.uint8),np.ones((3,3)))).astype(np.float32),(0,0),1.6)[...,None]; hs=np.clip(hs*1.5-.25,0,1); hs*=(near(keep)>1)[...,None]; base=F+g*.95; B=I*(1-hs)+base*hs
who=np.argmin(np.stack([D[k] for k in M]),0); names=list(M); shade=np.clip((cv2.GaussianBlur(I,(0,0),1.2)+1)/(F+1),.25,1.0); shade[(~hole)|(keep>.3)]=1
def T(c,f,turn,to,flip=False):
    m=cv2.getRotationMatrix2D(tuple(map(float,c)),turn,f); m[:,2]+=np.array(to,float)-c; m=np.vstack([m,[0,0,1]])
    if flip: m=m@np.array([[1,0,0],[0,-1,2*c[1]],[0,0,1.]])
    return m[:2]
def lay(B,k,c,f,to,turn=0,flip=False,own=True,dark=.9,lo=.25):
    m=T(c,f,turn,to,flip); wp=lambda X,v=0: cv2.warpAffine(X.astype(np.float32),m,(W,H),flags=cv2.INTER_AREA if f<.7 else cv2.INTER_LINEAR,borderValue=v)
    if own: e=np.where((who==names.index(k))[...,None],shade,1.); q=1-wp((1-e)); q=cv2.GaussianBlur(q,(0,0),.8)
    else: o=cv2.GaussianBlur(cv2.warpAffine(wp(M[k]),np.float32([[1,0,-1],[0,1,6]]),(W,H)),(0,0),3.6); q=1-o[...,None]*np.array([.62,.5,.4],np.float32)
    B=B*(1-(1-q)*dark); a=np.clip((wp(cv2.GaussianBlur(M[k],(0,0),.7))-lo)/(.9-lo),0,1)[...,None]; pic=wp(cv2.GaussianBlur(I,(0,0),.4)); return B*(1-a)+pic*a
c=lambda k: Q[k].mean(0)
B=lay(B,'ch',(583,682),.80,(594,692)); M['x']=poly((Q['p2']-c('p2'))*.915+c('p2')); B=lay(B,'x',c('p2'),.74,(466.5,600),turn=158,own=False); B=lay(B,'p1',c('p1'),.78,(513,628)); B=lay(B,'p2',c('p2'),.76,(559,664))
B=lay(B,'bead',(507,621.7),.95,(489,612)); B=lay(B,'bead',(507,621.7),.95,(537,645)); B=lay(B,'clasp',(623,712),.76,(625,713)); B=lay(B,'drop',(594,706),.76,(608,708))
O=np.dstack([B,al]).clip(0,255).round().astype(np.uint8); cv2.imwrite(f'w1/o/{h}.png',O)
v=[]
for X in (A,np.dstack([base,al]),O.astype(np.float32)): a=X[...,3:]/255; v.append(cv2.resize((X[...,:3]*a+np.array([240,242,245])*(1-a))[520:810,380:710].clip(0,255).astype(np.uint8),None,fx=2.6,fy=2.6,interpolation=cv2.INTER_CUBIC))
cv2.imwrite('q/strand.png',np.hstack(v))
