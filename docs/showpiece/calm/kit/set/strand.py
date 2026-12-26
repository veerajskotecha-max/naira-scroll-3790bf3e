"""Two necklaces are photographed larger than they are: the pearl strand by a half (pearls of 15 mm and more, stated 9 to 11) and the pearl pendant (17 mm, stated 10). Set again at their size,
out of their own photo, the way the bands are (set/true.py): more of the same pearls, each with the shadow it throws; clasp and drop smaller in one piece; the skin comes along.
   PYTHONPATH=py python3 set/strand.py        keep/v7/p/<key>-on.webp -> app3/public/p/<key>-on.webp"""
import sys, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from scipy.interpolate import splprep, splev
from scipy.spatial import cKDTree
step=lambda x: (lambda t: t*t*(3-2*t))(np.clip(x,0,1))
def sample(P,x,y): return cv2.remap(P,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def grid(box,z): X,Y=np.meshgrid((np.arange((box[2]-box[0])*z)+.5)/z-.5+box[0],(np.arange((box[3]-box[1])*z)+.5)/z-.5+box[1]); return X,Y
def round_(P,C,t,down,up,far,half=(62,108)):
    """a piece that hangs from C, smaller by t: the points of the photo for the points P. down, up: how far it reaches below and above C in the photo"""
    d=P-C; r=np.hypot(d[...,0],d[...,1]); th=np.degrees(np.abs(np.arctan2(d[...,0],d[...,1]))); R=up+(down-up)*(1-step((th-half[0])/(half[1]-half[0]))); F=R*far
    g=np.where(r<R*t,r/t,np.where(r<F,R+(r-R*t)*(F-R)/(F-R*t),r)); return C+d*(g/np.maximum(r,1e-6))[...,None]
def pendant():
    f='pearl-crescent-pendant-on.webp'; I=np.asarray(Image.open('keep/v7/p/'+f).convert('RGB')); C=np.array([569.,866.]); box=(300,700,840,1200); X,Y=grid(box,2); S=round_(np.stack([X,Y],-1),C,.60,144,30,1.85)
    o=sample(I,S[...,0],S[...,1]); o=cv2.resize(o,(box[2]-box[0],box[3]-box[1]),interpolation=cv2.INTER_AREA).astype(np.float32)
    F=I.astype(np.float32); fine=F-cv2.GaussianBlur(F,(0,0),4.); X,Y=grid(box,1); d=np.stack([X,Y],-1)-C; r=np.hypot(d[...,0],d[...,1]); th=np.degrees(np.abs(np.arctan2(d[...,0],d[...,1])))
    w=step((X-540)/60); grain=np.clip(sample(fine,X-95,Y-40)*(1-w[...,None])+sample(fine,X+150,Y+40)*w[...,None],-7,7)                    # clean skin to the left and to the right of it
    M=np.asarray(Image.open('cut/pearl-crescent-pendant-mask.png').convert('L').resize((I.shape[1],I.shape[0]),Image.LANCZOS)).astype(np.float32); m=cv2.resize(sample(M,S[...,0],S[...,1]),(box[2]-box[0],box[3]-box[1]),interpolation=cv2.INTER_AREA)/255
    m=np.clip(cv2.GaussianBlur(cv2.dilate(np.clip(m,0,1),np.ones((5,5))),(0,0),1.5),0,1); ring=(1-m)*step((r-20)/20)*(1-step((r-200)/60))*(1-step((th-70)/35)); ring=ring[...,None]
    soft=cv2.GaussianBlur(o,(0,0),4.); o=o*(1-ring)+(soft+grain)*ring; out=I.copy(); out[box[1]:box[3],box[0]:box[2]]=o.clip(0,255).round().astype(np.uint8); return f,out
BEADS=[(752,695),(737,733),(693,791),(693,876),(725,962),(770,1031),(843,1133),(929,1184)],[(1102,1216),(1199,1165),(1285,1102),(1355,1034),(1413,954),(1457,876),(1455,790),(1400,718)]
PEARLS=[(746,712),(703,760),(690,836),(709,920),(745,998),(805,1080),(886,1160)],[(1150,1192),(1245,1138),(1320,1066),(1387,995),(1436,915),(1459,835),(1438,752)]
def strand(t=.66,H=88,far=1.75,whole=False):
    f='pearl-legacy-necklace-on.webp'; I=np.asarray(Image.open('hi/full_pearl-legacy-necklace-worn.jpg' if whole else 'keep/v7/p/'+f).convert('RGB')); q=I.shape[1]/2048.
    C=np.array([1018.,1236.]); a,b=[np.array(x,float) for x in BEADS]; a2,b2=C+(a[-1]-C)*t,C+(b[0]-C)*t
    pts=[]
    for i in range(7): pts+=[a[i],np.array(PEARLS[0][i],float)]
    pts+=[a[-1],a2,C+[0,-2],b2,b[0]]
    for i in range(7): pts+=[np.array(PEARLS[1][i],float),b[i+1]]
    pts=np.array(pts); (tck,_)=splprep(pts.T,s=len(pts)*14.,k=3); L=np.array(splev(np.linspace(0,1,6000),tck)).T; seg=np.hypot(*np.diff(L,axis=0).T); U=np.concatenate([[0],np.cumsum(seg)]); T=np.gradient(L,axis=0); T/=np.hypot(*T.T)[:,None]; N=np.stack([-T[:,1],T[:,0]],1); tree=cKDTree(L)
    at=lambda p: U[tree.query(p)[1]]; ja=np.array([at(p) for p in a]); jb=np.array([at(p) for p in b]); ua,ub=at(a2),at(b2)
    def lay(j,start,end,way):                                                                       # from the clasp up to where the strand goes behind her neck
        c=(j[1:]+j[:-1])/2; p=np.abs(np.diff(j)); o=np.argsort(c); size=lambda u: np.interp(u,c[o],p[o]); Q=[start]
        while (end-Q[-1])*way>.5*t*size(Q[-1]): Q.append(Q[-1]+way*t*size(Q[-1]+way*t*size(Q[-1])/2))
        Q=np.array(Q); Q=start+(Q-start)*(end-start)/(Q[-1]-start); s=[int(np.argmin(np.abs(c-(x+y)/2))) for x,y in zip(Q[:-1],Q[1:])]; return Q,s
    qa,sa=lay(ja,ua,ja[0],-1); qb,sb=lay(jb,ub,jb[-1],1)
    # every new pearl: from, to; and the photographed one: from, to
    cells=sorted([(qa[i+1],qa[i],*sorted((ja[s],ja[s+1]))) for i,s in enumerate(sa)]+[(qb[i],qb[i+1],*sorted((jb[s],jb[s+1]))) for i,s in enumerate(sb)])
    box=np.array([520,600,1600,1760]); w=[int(round(v*q)) for v in box]; X,Y=grid(w,2); P=np.stack([X/q,Y/q],-1); d,k=tree.query(P.reshape(-1,2)); k=k.reshape(X.shape); e=P-L[k]; u=U[k]+(e*T[k]).sum(-1); v=(e*N[k]).sum(-1)
    av=np.abs(v); reach=np.where(v<0,H*1.42,H*far); g=np.where(av<H*t,av/t,np.where(av<reach,H+(av-H*t)*(reach-H)/(reach-H*t),av)); v2=np.sign(v)*g
    def back(us):
        i=lambda c: np.interp(us,U,c); return np.stack([i(L[:,0])+v2*i(N[:,0]),i(L[:,1])+v2*i(N[:,1])],-1)
    mine=u.copy(); other=u.copy(); W=np.ones(u.shape); soft=5.; near=step((H*t*1.25-av)/(H*t*.35))        # near the strand: a pearl's own place; further off the skin as it was
    for i,(A,B,x,y) in enumerate(cells):
        on=(u>=A)&(u<B); mine=np.where(on,x+(u-A)*(y-x)/(B-A),mine)
        for edge,nb in ((A,i-1),(B,i+1)):
            if 0<=nb<len(cells) and abs((cells[nb][1] if edge==A else cells[nb][0])-edge)<1e-6:
                A2,B2,x2,y2=cells[nb]; z=on&(np.abs(u-edge)<soft); other=np.where(z,x2+(u-A2)*(y2-x2)/(B2-A2),other); W=np.where(z,.5+.5*np.abs(u-edge)/soft,W)
    ends=step((u+26)/26)*step((U[-1]+26-u)/26); side=np.sign(v)*np.maximum(np.abs(v2),56); first=P+((side-v)*ends)[...,None]*N[k]     # the skin beside it comes along straight across, and beyond its ends stays
    lit=np.zeros(u.shape)
    for A,B,x,y in cells:
        c=(x+y)/2; dark=c<at(np.array([696.,800.])) or c>at(np.array([1412.,955.]))
        if not dark: lit=np.maximum(lit,step((u-A+8)/16)*step((B+8-u)/16))
    S1,S2=back(mine),back(other); M=np.asarray(Image.open('cut/pearl-legacy-necklace-mask.png').convert('L')).astype(np.float32)/255; Z=sample(M,S1[...,0],S1[...,1]); Z=np.clip(cv2.GaussianBlur(cv2.dilate(Z,np.ones((3,3))),(0,0),1.),0,1)
    near=np.maximum(near*lit,Z)*step((u+4)/8)*step((U[-1]+4-u)/8)
    D=round_(P,C,t,196,60,1.8,(52,100)); wide=10+np.where(v<0,.9,.12)*np.maximum(0,av-34); m=(step((u-ua+wide)/(2*wide))*step((ub-u+wide)/(2*wide)))[...,None]
    F=I.astype(np.float32); K=np.asarray(Image.open('cut/pearl-legacy-necklace-mask.png').convert('L').resize((I.shape[1],I.shape[0]),Image.LANCZOS))>40
    K=cv2.dilate(K.astype(np.uint8),np.ones((round(16*q)|1,)*2)); yy,xx=np.mgrid[0:K.shape[0],0:K.shape[1]]; K=K*(((yy<830*q)&(xx<1000*q))|((yy<972*q)&(xx>1000*q))).astype(np.uint8); BG=cv2.inpaint(I,K,round(16*q),cv2.INPAINT_TELEA).astype(np.float32)
    def take(M): return sample(F,(M[...,0])*q,(M[...,1])*q)
    pearls=take(S1)*W[...,None]+take(S2)*(1-W)[...,None]; skin=take(first); h=np.maximum(1-step((u-150)/60),step((u-at(np.array([1431.,925.]))+30)/60))[...,None]; skin=skin*(1-h)+sample(BG,P[...,0]*q,P[...,1]*q)*h; n=near[...,None]; o=skin*(1-n)+pearls*n; o=o*(1-m)+take(D)*m
    o=cv2.resize(o,(w[2]-w[0],w[3]-w[1]),interpolation=cv2.INTER_AREA).clip(0,255).round().astype(np.uint8); out=I.copy(); out[w[1]:w[3],w[0]:w[2]]=o
    print('pearls in sight before',7+7,'now',len(cells)); return f,out
LINK=[(262,815),(240,850),(214,920),(193,1000),(186,1060),(189,1130),(196,1195),(212,1250),(247,1302),(322,1372),(372,1392),(437,1402),(550,1382),(622,1355),(686,1320),(800,1236),(915,1155),(1015,1053),(1100,962),(1180,862),(1212,805),(1235,760)]    # the middle of the chain, on the enlarged photo (1.7915 to 1, from 300,560; y from 745)
def links(t=.65,H=34,far=3.2):
    """the link necklace: its links are 7 mm wide, in the photo half as wide again. Closer together across, nothing else"""
    f='duo-link-necklace-on.webp'; I=np.asarray(Image.open('keep/v7/p/'+f).convert('RGB')); q=I.shape[1]/1288.; p=np.array([(300+x/1.7915,560+(y-745)/1.7915) for x,y in LINK])*q; H*=q
    (tck,_)=splprep(p.T,s=len(p)*3.,k=3); L=np.array(splev(np.linspace(0,1,5000),tck)).T; T=np.gradient(L,axis=0); T/=np.hypot(*T.T)[:,None]; N=np.stack([-T[:,1],T[:,0]],1); U=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(L,axis=0).T))]); tree=cKDTree(L)
    m=int(H*far)+6; box=[int(max(0,L[:,0].min()-m)),int(L[:,1].min()-m),int(min(I.shape[1],L[:,0].max()+m)),int(L[:,1].max()+m)]; X,Y=grid(box,2); P=np.stack([X,Y],-1); _,k=tree.query(P.reshape(-1,2)); k=k.reshape(X.shape); e=P-L[k]; v=(e*N[k]).sum(-1); u=(e*T[k]).sum(-1)
    av=np.abs(v); g=np.where(av<H*t,av/t,np.where(av<H*far,H+(av-H*t)*(H*far-H)/(H*far-H*t),av)); ends=np.where((k==0)|(k==len(L)-1),1-step(np.abs(u)/(14*q)),1); S=P+((np.sign(v)*g-v)*ends)[...,None]*N[k]
    o=cv2.resize(sample(I,S[...,0],S[...,1]),(box[2]-box[0],box[3]-box[1]),interpolation=cv2.INTER_AREA); out=I.copy(); out[box[1]:box[3],box[0]:box[2]]=o; return f,out
FINGER=[(300,680),(330,685),(350,691.5),(363,698),(373,701.5),(393,706.5),(413,711.5),(423,720),(425.5,733),(417,750),(403,761.5),(387,766.5),(367,766),(350,761.5),(330,756),(300,750)]        # hers, on the necklace in both photos
def keep(shape,polys,soft=1.):
    """what stays exactly as it was photographed, 1 inside"""
    m=np.zeros(shape[:2],np.uint8)
    for q in polys: cv2.fillPoly(m,[np.round(np.array(q)*8).astype(np.int32)],255,cv2.LINE_AA,3)
    return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),soft)[...,None]
SNAKE=[(876,538),(886,541),(896,549),(902,560),(905.5,573),(905,592),(900,617),(888,648),(872,678),(851,707),(829,731),(803,757),(776,782),(749,807),(722,832),(696,856),(668,881),(643,900.7),(620,915),(597,925.7),(573,932),(557,933),(543,932),(520,923),(496.7,910),(473,891.7),(453,871.7),(433,848),(413,821.7),(393,796.7),(376.7,775),(365,745),(362,715),(363,693),(366.7,670),(373,643),(383,620),(396.7,603)]
BAIL=[(545,925),(547,922),(567,921.3),(569,925),(571,937),(568.5,948),(564,961),(553,961),(549,949),(546.3,936)]
def snake(t=.70,far=3.2):
    """the snake chain: 2 mm, in the photo half as thick again. Its stone has the right size and stays; so do her finger and the loop it hangs from"""
    f='serpentine-whisper-chain-on.webp'; I=np.asarray(Image.open('keep/v7/p/'+f).convert('RGB')); M=np.asarray(Image.open('cut/serpentine-whisper-chain-mask.png').convert('L').resize((I.shape[1],I.shape[0]),Image.LANCZOS)).astype(np.float32)/255
    def curve(p,s,n=1800):
        (tck,_)=splprep(np.array(p,float).T,s=s,k=3); L=np.array(splev(np.linspace(0,1,n),tck)).T; T=np.gradient(L,axis=0); T/=np.hypot(*T.T)[:,None]; return L,np.stack([-T[:,1],T[:,0]],1),np.concatenate([[0],np.cumsum(np.hypot(*np.diff(L,axis=0).T))])
    L,N,U=curve(SNAKE,len(SNAKE)*4.); o=np.arange(-11,11.01,.5); K=np.maximum(keep(I.shape,[FINGER]),keep(I.shape,[BAIL]))[...,0]
    p=sample(M,(L[:,0,None]+N[:,0,None]*o),(L[:,1,None]+N[:,1,None]*o)); hid=sample(K,L[:,0,None],L[:,1,None])[:,0]>.05; w=p.sum(1); ok=~hid&(w>4)                               # the middle and the width of it, read from its outline
    mid=np.where(ok,(p*o).sum(1)/np.maximum(w,1e-6),0); mid=np.interp(U,U[ok],mid[ok]); half=np.interp(U,U[ok],(w*.5/2)[ok]); g=lambda a,q: cv2.GaussianBlur(a.astype(np.float32).reshape(-1,1),(1,0),sigmaX=1,sigmaY=q)[:,0]
    mid,half=g(mid,22),g(half,40); L,N,U=curve((L+N*mid[:,None])[::12],150*.6); half=np.interp(U/U[-1],np.linspace(0,1,len(half)),half); print('thick in dots, from the right end:',[round(float(2*half[int(i*(len(half)-1)/8)]),1) for i in range(9)])
    H=half+1.3; m=34; box=[int(L[:,0].min()-m),int(L[:,1].min()-m),int(L[:,0].max()+m),int(L[:,1].max()+m)]; X,Y=grid(box,2); P=np.stack([X,Y],-1); d,k=cKDTree(L).query(P.reshape(-1,2)); k=k.reshape(X.shape); e=P-L[k]; v=(e*N[k]).sum(-1); av=np.abs(v); h=H[k]
    q=1-(1-t)*step((U[k]-6)/40)*np.where((k==0)|(k==len(L)-1),1-step((d.reshape(X.shape)-av)/6),1)                                                                                          # its right end is as thin as a hair already
    r=np.where(av<h*q,av/q,np.where(av<h*far,h+(av-h*q)*(h*far-h)/(h*far-h*q),av)); G=P+(np.sign(v)*r-v)[...,None]*N[k]; o=sample(I.astype(np.float32),G[...,0],G[...,1])
    o=cv2.resize(o,(box[2]-box[0],box[3]-box[1]),interpolation=cv2.INTER_AREA); z=keep(I.shape,[FINGER,BAIL,[(397.6,540),(450,540),(450,626),(399,626),(397.6,611)]],.8)[box[1]:box[3],box[0]:box[2]]; old=I[box[1]:box[3],box[0]:box[2]].astype(np.float32)
    out=I.copy(); out[box[1]:box[3],box[0]:box[2]]=(o*(1-z)+old*z).clip(0,255).round().astype(np.uint8); return f,out
CLOVER=[(376,770),(409.5,823),(451.5,883),(505.5,926.5),(575,941.5),(644,921.5),(705.5,876.5),(758.5,824),(805.5,775.5),(850,724),(881.5,667.5),(905,615),(910,567.5)]
def clovers(t=.84,R=29.):
    """clovers of 8.5 mm, in the photo 10 to 12: each one smaller about its own middle, the rings between them a little longer, as in the photo of the piece by itself"""
    f='clover-garland-necklace-on.webp'; I=np.asarray(Image.open('keep/v7/p/'+f).convert('RGB')); M=np.asarray(Image.open('cut/clover-garland-necklace-mask.png').convert('L').resize((I.shape[1],I.shape[0]),Image.LANCZOS)).astype(np.float32)/255; yy,xx=np.mgrid[0:I.shape[0],0:I.shape[1]]
    C=np.array(CLOVER)
    for i in range(1,11):
        for _ in range(3): w=M*(np.hypot(xx-C[i][0],yy-C[i][1])<27); C[i]=[(w*xx).sum()/w.sum(),(w*yy).sum()/w.sum()]
    print('middles',np.round(C[1:11]-np.array(CLOVER)[1:11],1).tolist()); box=[330,540,960,1010]; X,Y=grid(box,2); P=np.stack([X,Y],-1); d=np.stack([np.hypot(X-c[0],Y-c[1]) for c in C]); near=d.argmin(0); S=P.copy()
    for i,c in enumerate(C):
        e=P-c; r=np.maximum(np.hypot(e[...,0],e[...,1]),1e-6); F=np.full(r.shape,R*1.95); room=99.
        for j in (i-1,i+1):
            if 0<=j<len(C): n=C[j]-c; far=np.hypot(*n)/2; n=n/np.hypot(*n); room=min(room,far); F=np.minimum(F,far/np.maximum((e@n)/r,1e-3))
        q=t if i<11 else (.9 if i==11 else 1.); rr=min(R,room*.9); g=np.where(r<rr*q,r/q,np.where(r<F,rr+(r-rr*q)*(F-rr)/np.maximum(F-rr*q,1e-6),r)); on=(near==i)&(r<F); S=np.where(on[...,None],c+e*(g/r)[...,None],S)
    o=sample(I.astype(np.float32),S[...,0],S[...,1]); o=cv2.resize(o,(box[2]-box[0],box[3]-box[1]),interpolation=cv2.INTER_AREA); z=keep(I.shape,[FINGER],.8)[box[1]:box[3],box[0]:box[2]]; old=I[box[1]:box[3],box[0]:box[2]].astype(np.float32)
    out=I.copy(); out[box[1]:box[3],box[0]:box[2]]=(o*(1-z)+old*z).clip(0,255).round().astype(np.uint8); return f,out
if __name__=='__main__':
    for n in sys.argv[1:] or ['pendant','strand','whole','links','snake','clovers']:
        if n=='whole': Image.fromarray(strand(whole=True)[1]).save('hi/true_pearl-legacy-necklace.jpg',quality=95,subsampling=0); continue          # the large original, for the photo from close by
        f,o=dict(pendant=pendant,strand=strand,links=links,snake=snake,clovers=clovers)[n](); Image.fromarray(o).save('app3/public/p/'+f,'WEBP',quality=88,method=6); print(f,os.path.getsize('app3/public/p/'+f)//1024,'KB, before',os.path.getsize('keep/v7/p/'+f)//1024)
