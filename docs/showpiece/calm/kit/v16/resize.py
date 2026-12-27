"""Bracelets whose photo shows the stones larger than the shop states them: set again out of their own photographed stones, smaller and more of them, along their own line (as set/true.py does it).
Nothing is drawn. PYTHONPATH=py:w1:set:. python3 r25/resize.py [handles] -> r25/t/<h>.jpg, r25/t/<h>-m.png, w1/o/<h>.png"""
import sys,os,json; sys.path[:0]=['w1','py','.','set','r25']
import cv2,numpy as np
from lines import Line,CARRE,CLASS; from strips import photo
P=json.load(open('r25/lines.json'))
def px(q,room=70,scale=1.): return dict(q=[v*scale for v in q],room=room)
# joints: where they are on the sheets of r25/flat.py; half: half its height there; f: along, across; knot: the part that stays one piece, its half height and its own factor
C_=px([183,244,334,452,600,755,921,1088,1260,1418,1552,1655,1760]); K_=px([213,271,336,420,521,630,742,794,926,1060,1193,1322,1445,1552,1642,1778]); a,b=1.0377,1.0440
OV=px([163,203,262,357,467,595,725,859,990,1122,1249,1365,1456,1525,1588],300)
S={**{h:dict(j=C_,half=31,f=(.72,.76)) for h in CARRE},**{h:dict(j=K_,half=19,f=(.75,.75),skip=[6]) for h in CLASS},
'amethyst-filament-bracelet-silver':dict(j=px([172,251,338,440,547,654,984,1108,1253,1397,1520,1630,1745]),half=26,f=(.67,.67),knot=(5,46,.68)),
'crystal-filament-bracelet-rose-tone':dict(j=px([160,252,336,428,533,648,990,1103,1225,1335,1443,1540,1628,1765]),half=25,f=(.67,.67),knot=(5,46,.68)),
'noir-filament-bracelet-silver':dict(j=px([160,213,290,372,460,555,660,935,1048,1160,1268,1378,1475,1562,1685],70,a),half=25,f=(.68,.68),knot=(6,44,.70)),
'rouge-filament-bracelet':dict(j=px([160,214,283,387,500,628,942,1072,1209,1339,1460,1567,1695],70,a),half=26,f=(.67,.67),knot=(5,46,.68)),
'verdant-filament-bracelet':dict(j=px([155,206,282,381,497,621,935,1052,1170,1290,1407,1517,1598,1698],70,b),half=26,f=(.67,.67),knot=(5,46,.68)),
'amethyst-riviere-bracelet':dict(j=px([163,230,309,418,546,685,831,983,1131,1270,1390,1492,1578],300),half=30,f=(.74,.74)),
'rouge-riviere-bracelet':dict(j=px([160,228,309,418,546,685,831,980,1125,1265,1384,1480,1577],300),half=30,f=(.74,.74)),
'vert-riviere-bracelet':dict(j=px([160,230,309,418,546,683,832,980,1126,1268,1389,1494,1578],300),half=30,f=(.74,.74)),
'noir-riviere-bracelet-silver':dict(j=px([152,222,300,403,523,652,792,931,1069,1200,1310,1397,1485],300),half=30,f=(.74,.74)),
'sorbet-riviere-bracelet':dict(j=px([160,216,277,370,470,592,721,855,992,1132,1273,1404,1520,1620,1675,1730],300),half=31,f=(.56,.56)),
'navy-ovale-bracelet':dict(j=OV,half=35,f=(.85,.86)),'verdant-ovale-bracelet':dict(j=OV,half=35,f=(.85,.86)),
'rouge-ovale-bracelet':dict(j=px([158,200,258,352,467,595,725,861,998,1130,1263,1373,1460,1535,1603],300),half=35,f=(.82,.80)),
'crystal-riviere-bracelet':dict(j=px([175,238,340,466,600,745,898,1050,1203,1345,1480,1588,1675,1738]),half=31,f=(.70,.70)),
'midnight-riviere-bracelet':dict(j=px([135,200,285,345,410,505,616,734,850,971,1096,1223,1347,1420,1485,1545,1600,1650,1700,1745]),half=30,f=(.68,.68)),
'riviere-classique-bracelet':dict(j=px([195,306,384,470,560,663,775,884,994,1106,1218,1319,1410,1488,1562,1685],70,b),half=20,f=(.76,.76)),
'riviere-of-light-bracelet':dict(j=px([112,215,262,320,386,465,539,625,709,796,885,980,1070,1160,1250,1322,1392,1455,1520,1580,1675],70,b),half=20,f=(.77,.77)),
'riviere-eternal-bracelet':dict(j=px([155,248,312,397,498,608,724,1035,1160,1279,1388,1490,1587,1725],70,a),half=24,f=(.64,.64),knot=(6,26,.84)),
'aquarelle-riviere-bracelet':dict(j=px([195,238,302,373,455,553,651,755,866,979,1095,1208,1328,1438,1540,1614,1688,1766]),half=21,f=(.78,.78)),
'baguette-tennis-bracelet':dict(j=px([172,210,262,345,450,562,680,1075,1212,1338,1447,1557,1655,1735,1787]),half=40,f=(.82,.82),knot=(6,54,.82)),
'fine-tennis-bracelet':dict(j=px([185,280,343,410,494,581,675,772,872,977,1082,1184,1270,1345,1418,1492,1625],70,a),half=18,f=(.75,.75)),
'lumiere-solitaire-bracelet':dict(j=px([200,235,343,472,615,762,1083,1246,1401,1543,1645,1755]),half=37,f=(.64,.64),knot=(5,60,.56)),
'tile-stone-bangle':dict(j=px([345,440,545,663,803,958,1115,1278,1435,1563,1658]),half=31,f=(.66,.77),period=2,ends=(85,1840))}
S.update({'prism-riviere-bracelet':dict(u=[-398,-312,-234,-132,-17,94,199,285,420],half=57,f=(.82,.82),order=[0,1,2,3,4,5,6,-1,7],far=1.75),'clover-garland-bracelet':dict(u=[-248,-228,-138,-17,102,202,246],half=48,f=(.79,.79),order=[0,1,2,3,3,4,4,5],only=True,clear=1.6),'marquise-station-bracelet':dict(u=[-224,-175,-82,21,129,222],half=26,f=(.70,.70),order=[0,1,2,1,2,3,4],only=True,thin=True,clear=1.5,tips=([(401,762),(412,758),(423,765),(428,780),(424,785),(416,784),(410,781),(402,774)],[(515,895),(524,900),(534,903),(539,912),(539,922),(542,930),(539,942),(527,942),(526,934),(520,929),(514,919),(512,903)]))})
# how far the setting's side hangs below the line at the band's two ends (dots)
LOW={**{h:(35,36) for h in CARRE},**{h:(26,46) for h in CLASS},'amethyst-filament-bracelet-silver':(37,41),'crystal-filament-bracelet-rose-tone':(37,45),'noir-filament-bracelet-silver':(41,40),'rouge-filament-bracelet':(45,43),'verdant-filament-bracelet':(39,42),'amethyst-riviere-bracelet':(38,45),'rouge-riviere-bracelet':(42,44),'vert-riviere-bracelet':(37,37),'noir-riviere-bracelet-silver':(46,43),'sorbet-riviere-bracelet':(36,46),'navy-ovale-bracelet':(37,46),'verdant-ovale-bracelet':(37,46),'rouge-ovale-bracelet':(38,47),'crystal-riviere-bracelet':(44,39),'riviere-eternal-bracelet':(26,39),'aquarelle-riviere-bracelet':(30,31),'baguette-tennis-bracelet':(47,47),'lumiere-solitaire-bracelet':(48,48),'midnight-riviere-bracelet':(32,32)}
LOW['crystal-filament-bracelet-silver']=LOW['crystal-filament-bracelet-rose-tone']
OUT={**{h:'blush-carre-bracelet' for h in CARRE},**{h:'amethyst-riviere-classique-bracelet' for h in CLASS},'crystal-filament-bracelet-silver':'crystal-filament-bracelet-rose-tone','verdant-ovale-bracelet':'navy-ovale-bracelet'} # same photograph, same outline
S['crystal-filament-bracelet-silver']=S['crystal-filament-bracelet-rose-tone']
def lay(j,t,knot=None,kt=None,skip=(),period=1):
    """new joints and, for each new stone, which photographed stone it is. The two end pieces are used once each, at the two ends"""
    n=len(j)-1; c=(j[1:]+j[:-1])/2; p=np.diff(j); free=[i for i in range(1,n-1) if i!=knot and i not in skip]; pitch=lambda u: np.interp(u,c[free],p[free])
    m=knot if knot is not None else min(free,key=lambda i: abs(c[i]-(j[0]+j[-1])/2)); q=kt if knot is not None else t; a,b=c[m]-p[m]*q/2,c[m]+p[m]*q/2
    def side(u,end,way,last):
        stop=end-way*t*p[last]; q=[u]
        while (stop-q[-1])*way>.5*t*pitch(q[-1]): q.append(q[-1]+way*t*pitch(q[-1]+way*t*pitch(q[-1])/2))
        if period>1 and (len(q)-abs(m-last))%period: q=q[:-1] if len(q)>2 else q+[stop]
        q=np.array(q); q=u+(q-u)*(stop-u)/(q[-1]-u) if len(q)>1 else np.array([u,stop]); return np.append(q,end)
    L=side(a,j[0],-1,0)[::-1]; R=side(b,j[-1],1,n-1); J=np.concatenate([L,R]); o=len(L)-1; src=[]
    for i in range(len(J)-1):
        if i==o: src.append(m); continue
        if i in (0,len(J)-2): src.append(0 if i==0 else n-1); continue
        x=(J[i]+J[i+1])/2; f=[k for k in free if (k-m-(i-o))%period==0] if period>1 else free; src.append(min(f,key=lambda k: abs(c[k]-x)))
    return J,src,o
# where the band is not as tall as its middle: (dot along, height) above and below the line
TOP={'prism-riviere-bracelet':[(-400,5),(-380,11),(-330,18),(-300,31),(-260,45),(-235,54),(200,50),(285,40),(320,33),(350,11),(400,6),(432,-4)],**{h:[(-215,8),(-205,18),(-190,19),(150,19),(175,16),(200,12),(225,7),(243,-6)] for h in CLASS},'riviere-classique-bracelet':[(-230,10),(-215,20),(215,20),(245,0)],'riviere-eternal-bracelet':[(-290,-5),(-265,12),(-240,24),(200,24),(250,18),(300,11),(318,-5)],'midnight-riviere-bracelet':[(-345,8),(-280,16),(-200,24),(-165,30),(100,29),(125,20),(160,18),(250,17),(330,12)],'tile-stone-bangle':[(-300,8),(-270,14),(-230,21),(-205,25),(250,25),(275,22),(300,6),(330,-8)]}
HANG={'prism-riviere-bracelet':[(-400,40),(-380,52),(-200,57),(200,58),(300,57),(380,40),(420,16),(435,8)],'clover-garland-bracelet':[(-248,36),(-225,40),(-200,48),(-100,50),(200,54),(246,42)],'tile-stone-bangle':[(-300,20),(-220,24),(-100,33),(0,36),(300,36),(330,46)]}
WIDER={'aquarelle-riviere-bracelet':110,'amethyst-riviere-bracelet':110,'sorbet-riviere-bracelet':90,'vert-riviere-bracelet':90,'rouge-riviere-bracelet':90,'fine-tennis-bracelet':70}
def ordered(j,t,order):
    """the same, for a row whose order is given: every piece t as large, all together filling the row"""
    n=len(j)-1; c=(j[1:]+j[:-1])/2; p=np.diff(j); same={}
    ends=t*p[0]+t*p[-1]; w=np.array([p[abs(k)] for k in order],float)*t; 
    turn=[-1 if k<0 else 1 for k in order]; order=[abs(k) for k in order]; w=np.abs(w)
    for _ in range(12):
        J=j[0]+np.concatenate([[0],np.cumsum(w)]); x=(J[1:]+J[:-1])/2; v=np.array([p[k]*np.interp(x[i],c[1:-1],p[1:-1])/np.interp(c[k],c[1:-1],p[1:-1]) if 0<i<len(order)-1 else p[k] for i,k in enumerate(order)])*t; room=(j[-1]-j[0]-v[0]-v[-1])/v[1:-1].sum(); v[1:-1]*=room; w=v
    print('   room',round(room,3)); return j[0]+np.concatenate([[0],np.cumsum(w)]),[k*q for k,q in zip(order,turn)],None
def make(h):
    s=S[h]; cv2.setNumThreads(1); I0=photo(h); H0,W0=I0.shape[:2]; I=cv2.resize(I0,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); hh,ww=I.shape[:2]; b=Line(P[h],s['half']); j=s.get('j'); k=1900/(b.to-b.from_+70+j['room']) if j else 1; mid=np.array(j['q'])/k+b.from_-70 if j else np.array(s['u'],float); H=float(s['half']); tu,tv=s['f']; knot,tall,kt=s.get('knot',(None,0,None))
    J,src,m=ordered(mid,tu,s['order']) if 'order' in s else lay(mid,tu,knot,kt,s.get('skip',()),s.get('period',1)); fr,to=(np.array(s['ends'])/k+b.from_-70) if 'ends' in s else (mid[0],mid[-1])
    o_=OUT.get(h,h); Aw=cv2.imread(f'w1/a2/{o_}.png' if os.path.exists(f'w1/a2/{o_}.png') else f'w1/a/{o_}.png',0); A=cv2.resize(Aw,(ww,hh),interpolation=cv2.INTER_CUBIC)
    corners=np.array([b.xy(np.array([[u]]),np.array([[v]])) for u in np.linspace(fr-20,to+20,60) for v in (-4.2*H,4.2*H)]).reshape(-1,2); x0,y0=np.maximum(0,corners.min(0).astype(int)); x1=min(ww,int(corners[:,0].max())); y1=min(hh,int(corners[:,1].max())); z=2
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X,Y); on_band=np.clip((H*1.06-np.abs(v))/1.5+.5,0,1)*(u>=fr-1)*(u<=to+1)
    lo=LOW.get(h,(H,H)); hang=np.interp(u,[fr,fr+55,to-55,to],[max(lo[0],H),H,H,max(lo[1],H)]); hang=np.interp(u,*zip(*HANG[h])) if h in HANG else hang; tall_=np.where(v>0,hang,np.interp(u,*zip(*TOP[h])) if h in TOP else H); tall_=np.maximum(tall_,.5); on_band=np.clip((tall_*1.06-np.abs(v))/1.5+.5,0,1)*(u>=fr-1)*(u<=to+1)
    e=1.05*tall_; high=e.copy()
    if knot is not None:
        a_,c_=J[m],J[m+1]; near_k=np.clip(1-np.maximum(np.maximum(a_-u,u-c_),0)/1.5,0,1); high=e+(tall-e)*near_k; tvv=tv+(kt-tv)*near_k; on_band=np.maximum(on_band,(np.abs(v)<tall)*(u>=mid[knot])*(u<=mid[knot+1]))
    else: tvv=tv
    far=high*s['far'] if 'far' in s else np.maximum(3.3*H,high*1.9); av=np.abs(v); near=high*tvv; g=np.where(av<near,av/tvv,high+(av-near)*(far-high)/(far-near)); g=np.where(av>far,av,g); soft=np.clip((np.maximum(fr-u,u-to)-8)/40,0,1); g=g*(1-soft)+av*soft; vs=np.sign(v)*g
    us=u.copy(); inside=np.zeros(u.shape,bool)
    for i in range(len(J)-1):
        on=(u>=J[i])&(u<J[i+1]); r=abs(src[i]); w_=(u-J[i])/max(J[i+1]-J[i],1e-6); us=np.where(on,mid[r]+(1-w_ if src[i]<0 else w_)*(mid[r+1]-mid[r]),us); inside|=on
    beside=u
    if knot is not None:
        a_,c_,A_,C_=J[m],J[m+1],mid[knot]-10,mid[knot+1]+12; l,r2=max(A_-75,fr+30),min(C_+75,to-30)
        there=np.where(u<=a_,np.where(u>l,A_+(u-a_)*(A_-l)/(a_-l),u),np.where(u>=c_,np.where(u<r2,C_+(u-c_)*(r2-C_)/(r2-c_),u),mid[knot]+(u-a_)/(c_-a_)*(mid[knot+1]-mid[knot]))); k1=np.clip((np.abs(vs)-tall-6)/50,0,1); k1=k1*k1*(3-2*k1); beside=there*(1-k1)+u*k1
        # the clasp's levers reach a little past its frame
        cn,cs=(a_+c_)/2,(mid[knot]+mid[knot+1])/2; lever=(av>1.12*H*tv)&(av<tall*kt*1.06)&(u>a_-9*kt)&(u<c_+11*kt); us=np.where(lever,cs+(u-cn)/kt,us); near=np.where(lever,tall*kt,near); g2=av/kt; vs=np.where(lever,np.sign(v)*g2,vs); inside|=lever
    xa,ya=b.xy(beside,vs); xb,yb=b.xy(us,vs); xr,yr=b.xy(u,v); xa=(xa+X-xr).astype(np.float32); ya=(ya+Y-yr).astype(np.float32); on=np.where(inside,np.clip((near*1.06-av)/(near*.06),0,1),0)[...,None].astype(np.float32)
    def through(T):
        T=T.astype(np.float32); f=lambda x,y: cv2.remap(T,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,-1); o=f(xa,ya)*(1-on)+f(xb,yb)*on; return cv2.resize(o,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).reshape(y1-y0,x1-x0,-1).clip(0,255)
    if s.get('only'):     # only the jewel is moved; her skin under it is her skin from beside it
        def get(T,x,y): T=T.astype(np.float32); return cv2.remap(T,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,-1)
        smooth=cv2.GaussianBlur(I.astype(np.float32),(0,0),7); e_=H*1.22; c_e=H*s.get('clear',1.22); n_=lambda T,uu,v0: get(T,*b.xy(uu,np.full(u.shape,v0)))
        aw=[np.clip((n_(cv2.erode(A,np.ones((15,15))),us,w)-200)/50,1e-3,1) for w in (-e_,e_)]; t_=np.clip((vs+e_)/(2*e_),0,1)[...,None]; w0,w1=aw[0]*(1-t_),aw[1]*t_; back=(n_(smooth,us,-e_)*w0+n_(smooth,us,e_)*w1)/(w0+w1); col=get(I,xb,yb); lab=lambda q: cv2.cvtColor(q.clip(0,255).astype(np.float32)/255,cv2.COLOR_BGR2LAB); dif=np.linalg.norm((lab(col)-lab(back))*[.75,1,1],axis=2); lone=(np.maximum(aw[0],aw[1])[...,0]<.2); j_=np.where(lone,1,np.clip((dif-9)/9,0,1)); j_=cv2.morphologyEx(j_.astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9*z,9*z))); j_=j_ if s.get('thin') else cv2.morphologyEx(j_,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(2*z+1,)*2))
        if 'tips' in s:
            tp=np.zeros((hh,ww),np.uint8); [cv2.fillPoly(tp,[np.round(np.array(q)*2*8).astype(np.int32)],255,cv2.LINE_AA,3) for q in s['tips']]; q=get(tp,xb,yb)[...,0]/255; j_=np.where((u<J[1])|(u>J[-2]),q,j_).astype(np.float32)
        j_=cv2.GaussianBlur(j_,(0,0),1.1*z/2); on=on*j_[...,None]
        k0,k1=np.clip((v+c_e)/(2*c_e),0,1),0; skin_=lambda T: get(T,*b.xy(u,np.where(av<c_e,-(c_e+(v+c_e)*.6),v)))*(1-k0[...,None])+get(T,*b.xy(u,np.where(av<c_e,c_e+(c_e-v)*.6,v)))*k0[...,None]; soft_=lambda T: get(T,*b.xy(u,v)); inner_=np.clip((c_e*1.02-av)/4,0,1)[...,None]*((u>fr-4)&(u<to+4))[...,None]; cut_=on
        def through(T):
            o=(soft_(T)*(1-inner_)+skin_(T)*inner_); o=o*(1-cut_)+get(T,xb,yb)*cut_; return cv2.resize(o.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).reshape(y1-y0,x1-x0,-1).clip(0,255)
        held=cv2.resize(cut_.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
    M=np.zeros((hh,ww),np.float32); M[y0:y1,x0:x1]=cv2.resize(on_band.astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)*255; M=np.minimum(M,A)
    out=I.copy(); out[y0:y1,x0:x1]=through(I).round().astype(np.uint8); mask=M.copy(); mask[y0:y1,x0:x1]=through(M)[...,0] if not s.get('only') else through(A)[...,0]*held; real=A.copy(); real[y0:y1,x0:x1]=through(A)[...,0]; os.makedirs('r25/t',exist_ok=True)
    f=lambda q: cv2.resize(q,(W0,H0),interpolation=cv2.INTER_AREA); t,mm,old,real=f(out),f(mask),f(M),f(real); a=Aw.astype(np.float32)
    # her arm's outline: the stretch where the thicker band stood out is drawn anew from her arm above and below it
    m0=(a>127).astype(np.uint8); zone=cv2.dilate((old>60).astype(np.uint8),cv2.getStructuringElement(2,(27,27)))>0; near0=zone; zone=cv2.dilate(zone.astype(np.uint8),cv2.getStructuringElement(2,(WIDER[h]|1,)*2))>0 if h in WIDER else zone; c=max(cv2.findContours(m0,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:].astype(float); n=len(c); rim=(c[:,0]<2)|(c[:,1]<2)|(c[:,0]>W0-3)|(c[:,1]>H0-3); inz=zone[c[:,1].astype(int),c[:,0].astype(int)]&~rim; i0=int(np.argmin(inz)); P_=[]; i=i0; T=70
    while i<i0+n:
        if not inz[i%n]: P_.append(c[i%n]); i+=1; continue
        e_=i
        while inz[e_%n]: e_+=1
        def way(k,s_):
            q=[]; r=0
            while r<T and not rim[(k+s_*r)%n] and not inz[(k+s_*r)%n]: q.append(c[(k+s_*r)%n]); r+=1
            if len(q)<12: return None
            q=np.array(q); d=np.polyfit(np.arange(len(q)),q,1)[0]; return d/np.hypot(*d)
        p,q=c[(i-1)%n],c[e_%n]; dp,dq=way(i-1,-1),way(e_,1); L=np.hypot(*(q-p))
        if L>4:
            dp=(q-p)/L if dp is None else -dp; dq=(q-p)/L if dq is None else dq; w_=np.linspace(0,1,int(L)+2)[:,None]; P_+=list((2*w_**3-3*w_**2+1)*p+(w_**3-2*w_**2+w_)*L*dp+(-2*w_**3+3*w_**2)*q+(w_**3-w_**2)*L*dq)
        i=e_
    z8=np.zeros((H0,W0),np.uint8); cv2.fillPoly(z8,[np.round(np.array(P_)*8).astype(np.int32)],255,cv2.LINE_AA,3); arm=cv2.GaussianBlur(z8.astype(np.float32),(0,0),.8)
    # the band's own outline beside her arm: one clean piece
    b_=cv2.morphologyEx((mm>110).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(5,5))); lab=cv2.connectedComponents(b_)[1]; k_=np.bincount(lab[b_>0]).argmax(); b_=cv2.morphologyEx((lab==k_).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(3,3))); own=np.clip((cv2.GaussianBlur(b_.astype(np.float32),(0,0),.9)-.3)/.45,0,1)*255
    soft=cv2.GaussianBlur(zone.astype(np.float32),(0,0),3); new=np.maximum(arm,own); a=(a*(1-soft)+new*soft).round().clip(0,255).astype(np.uint8)
    if h=='tile-stone-bangle':      # the bangle's far side shows below the near one: that stays as photographed
        yy,xx=np.mgrid[:H0,:W0]; uu,vv=b.uv(xx*2+.5,yy*2+.5); far_=np.clip((vv-2)/3,0,1)*np.clip((uu-150)/20,0,1); a=(a*(1-far_)+np.maximum(a,Aw)*far_).round().astype(np.uint8)
    # skin where the photograph had none
    bad=(np.minimum(real,255)<235)&(a>8)&(own<60)&(cv2.dilate(near0.astype(np.uint8),np.ones((9,9)))>0); bad=cv2.dilate(bad.astype(np.uint8),cv2.getStructuringElement(2,(7,7)))*(own<60)
    if bad.any():
        good=((real>250)&(own<3)&(cv2.dilate((own>3).astype(np.uint8),np.ones((7,7)))==0)&(bad==0)).astype(np.float32); T_=t.astype(np.float32); num=np.zeros(T_.shape); den=np.zeros((H0,W0,1))
        for sg,wt in((3,1.),(7,.08),(16,.006),(40,.0004),(90,1e-5)): g_=cv2.GaussianBlur(good,(0,0),sg)[...,None]*wt; num+=cv2.GaussianBlur(T_*good[...,None],(0,0),sg)*wt; den+=g_
        fill=(num/np.maximum(den,1e-12)).astype(np.float32); rs=np.random.default_rng(3); grain=cv2.GaussianBlur(rs.normal(0,1,(H0,W0)).astype(np.float32),(0,0),.8)[...,None]*4.5; w_=cv2.GaussianBlur(bad.astype(np.float32),(0,0),1.4)[...,None]; t=(T_*(1-w_)+(fill+grain)*w_).clip(0,255).round().astype(np.uint8)
    if h=='prism-riviere-bracelet':      # the last stone, seen from its edge, takes the next colour of the row
        yy,xx=np.mgrid[:H0,:W0]; uu,vv=b.uv(xx*2+.5,yy*2+.5); L=cv2.cvtColor(t.astype(np.float32)/255,cv2.COLOR_BGR2LAB); w_=np.clip((-L[...,1]-3)/5,0,1)*np.clip((uu-J[-2]+4)/4,0,1)*np.clip((H-np.abs(vv))/3,0,1); w_=cv2.GaussianBlur(w_.astype(np.float32),(0,0),.8); L[...,1]+=w_*(-L[...,1]*1.75+3); L[...,2]+=w_*(-L[...,2]*.9-1); t=(cv2.cvtColor(L,cv2.COLOR_LAB2BGR).clip(0,1)*255).round().astype(np.uint8)
    cv2.imwrite(f'r25/t/{h}.png',t); cv2.imwrite(f'r25/t/{h}-m.png',mm.round().astype(np.uint8)); cv2.imwrite(f'r25/t/{h}-a.png',a)
    return h,len(mid)-1,len(J)-1
def pack_(h):
    import pack; cv2.setNumThreads(1); old=json.load(open(f'q/o-before16/{h}.json')) if os.path.exists(f'q/o-before16/{h}.json') else None; r=pack.make(h,cv2.imread(f'r25/t/{h}.png'),cv2.imread(f'r25/t/{h}-a.png',0).astype(np.float32)/255); return h,r[2],r[4],old and old['w']
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    L=[h for h in sys.argv[1:] if h!='pack'] or list(S)
    with ProcessPoolExecutor(4) as ex:
        for v in ex.map(make,L): print(*v)
        if 'pack' in sys.argv:
            for v in ex.map(pack_,L): print(*v)
