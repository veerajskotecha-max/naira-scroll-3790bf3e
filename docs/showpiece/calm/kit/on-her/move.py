"""Necklaces whose own photo ends under her ear, moved with their shadow onto one photo of her that shows it: python3 n1/move.py [handles] -> n1/on/<handle>.png, n1/moved.json"""
import sys,os,json,cv2,numpy as np; sys.path[:0]=['py']
from scipy import ndimage as nd
os.makedirs('n1/on',exist_ok=True); R=json.load(open('../all/roles.json')); hs=lambda h:cv2.imread(next(f for f in (f"../all/hs/{h}-{R[h]['h']}.png",f"../stones/all/{h}__{R[h]['h']}.jpg") if os.path.exists(f)))
# chain: points along it (shares of the photo); half: how wide a band it needs (of 1000); w: how wide the photo is in cm; more: further chains; dots: pendants [x,y,r]; ends: where it goes behind her neck on the other photo
Q={'asscher-solitaire-pendant':dict(thin=6,w=25.8,half=9,chain=[(.284,.328),(.302,.394),(.378,.48),(.456,.552),(.502,.582),(.556,.547),(.644,.47),(.716,.398),(.731,.333)],dots=[(.502,.615,.036)]),
'baguette-tennis-necklace':dict(pale=1,w=24,half=15,ch=1,chain=[(.333,.222),(.322,.278),(.349,.344),(.411,.40),(.489,.436),(.567,.444),(.656,.411),(.722,.344),(.747,.284),(.74,.233)]),
'dewdrop-bezel-necklace':dict(w=20.6,half=9,chain=[(.344,.30),(.318,.367),(.327,.456),(.378,.567),(.444,.678),(.478,.707),(.556,.667),(.678,.582),(.767,.489),(.822,.389),(.84,.322)],dots=[(.478,.744,.034)]),
'marquise-drop-choker':dict(thin=8,w=20.2,half=13,ch=1,chain=[(.236,.107),(.229,.178),(.258,.267),(.336,.351),(.436,.404),(.502,.413),(.591,.396),(.68,.333),(.74,.244),(.758,.156),(.751,.10)],more=[[(.502,.413),(.502,.52),(.507,.65)]],dots=[(.502,.413,.045),(.502,.52,.022),(.507,.65,.03)]),
'marquise-layering-set':dict(far=.17,w=22,half=8,chain=[(.298,.224),(.349,.323),(.427,.412),(.504,.489),(.604,.421),(.693,.323),(.762,.215)],more=[[(.298,.206),(.338,.269),(.416,.337),(.504,.391),(.616,.337),(.704,.26),(.767,.17)],[(.504,.489),(.505,.60),(.50,.71),(.50,.83)]],dots=[(.507,.425,.034),(.505,.60,.018),(.5,.71,.02),(.5,.82,.022)]),
'marquise-riviere-necklace':dict(pale=1,w=24.3,half=15,ch=1,chain=[(.307,.283),(.311,.349),(.344,.43),(.40,.498),(.456,.541),(.522,.556),(.589,.534),(.644,.48),(.70,.394),(.738,.323),(.74,.283)]),
'molten-crystal-pendant-petite':dict(w=26,half=9,chain=[(.318,.332),(.333,.385),(.40,.48),(.467,.559),(.511,.597),(.567,.565),(.633,.493),(.70,.409),(.729,.332)],dots=[(.511,.597,.03)]),
'pear-fringe-wave-necklace':dict(thin=6.5,w=23,half=21,chain=[(.26,.337),(.287,.421),(.349,.502),(.416,.534),(.504,.556),(.593,.547),(.66,.511),(.727,.43),(.753,.341)],dots=[(.38,.556,.026),(.44,.582,.028),(.504,.595,.034),(.567,.584,.028),(.627,.561,.026)]),
'prism-pear-drop-necklace':dict(w=24.7,half=9,chain=[(.271,.323),(.307,.398),(.389,.484),(.478,.565),(.527,.60),(.60,.538),(.667,.448),(.716,.38),(.731,.341)],dots=[(.527,.612,.022),(.528,.638,.022),(.529,.665,.022)]),
'seven-stone-station-necklace':dict(pale=1,w=18.1,half=17,chain=[(.238,.215),(.249,.287),(.289,.385),(.338,.48),(.389,.538),(.444,.579),(.522,.609),(.596,.577),(.651,.532),(.698,.478),(.767,.367),(.822,.269),(.838,.206)]),
'toggle-link-chain':dict(exact=1,thin=15,far=.12,dark=70,ends=((.326,.434),(.752,.385)),w=23.3,half=16,ch=1,chain=[(0.325, 0.4005), (0.3319, 0.4437), (0.3362, 0.4781), (0.3469, 0.5125), (0.3575, 0.5469), (0.375, 0.5813), (0.4, 0.6188), (0.4219, 0.6562), (0.4656, 0.6763), (0.5, 0.68), (0.5188, 0.6656), (0.5563, 0.6356), (0.5844, 0.6094), (0.6188, 0.5769), (0.65, 0.545), (0.6813, 0.5125), (0.705, 0.475), (0.73, 0.4406), (0.7531, 0.4094), (0.7719, 0.375), (0.7825, 0.3387), (0.7913, 0.3094)],dots=[(.464,.707,.05)]),
'teardrop-lariat':dict(thin=6.5,w=24,half=10,chain=[(.333,.489),(.327,.547),(.344,.614),(.389,.68),(.418,.713),(.478,.672),(.567,.605),(.667,.539),(.756,.473),(.778,.431)],more=[[(.418,.713),(.393,.763),(.367,.879),(.36,.93)],[(.429,.73),(.411,.813),(.402,.862)]],dots=[(.418,.716,.025),(.402,.855,.033),(.36,.925,.033)]),
'clover-drop-pendant-necklace':dict(half=9,chain=[(.287,.32),(.328,.394),(.396,.455),(.455,.51),(.503,.547),(.535,.525),(.583,.476),(.634,.435),(.677,.394),(.704,.32)],dots=[(.511,.554,.02),(.513,.584,.02)]),
'bow-and-heart-gift-set':dict(half=9,mir=1,chain=[(.309,.435),(.386,.565),(.45,.635),(.513,.695),(.60,.755),(.632,.765),(.66,.755),(.692,.70),(.726,.60),(.745,.497)],dots=[(.61,.772,.022),(.652,.772,.022),(.632,.808,.03)]),
'cushion-bezel-set':dict(half=9,mir=1,chain=[(.469,.428),(.53,.505),(.605,.585),(.724,.70),(.83,.788),(.886,.709),(.937,.606),(.974,.497)],dots=[(.838,.823,.033),(.832,.798,.012)]),
'first-light-set':dict(half=9,chain=[(.273,.49),(.294,.548),(.387,.624),(.472,.694),(.508,.715),(.549,.688),(.6255,.624),(.711,.5416),(.7566,.484)],dots=[(.508,.722,.03)]),
'round-bezel-set':dict(low=3.1,half=9,mir=1,chain=[(.351,.513),(.411,.588),(.513,.664),(.615,.7116),(.704,.739),(.7515,.7157),(.816,.643),(.85,.554)],dots=[(.709,.768,.035)]),
'trillion-bezel-set':dict(half=9,chain=[(.307,.403),(.312,.4855),(.367,.588),(.426,.67),(.481,.729),(.51,.729),(.5455,.698),(.639,.602),(.724,.513),(.787,.417)],dots=[(.498,.74,.03)]),
'twin-heart-necklace':dict(w=23.6,half=9,chain=[(.333,.362),(.318,.43),(.344,.51),(.396,.588),(.444,.642),(.533,.618),(.611,.547),(.70,.487),(.767,.421),(.811,.367)],dots=[(.467,.649,.038)])}
DON='charm-box-chain'; DW=24.0; DL=[(x/896,y/1200) for x,y in ((305,498),(293,515),(287,540),(286,570),(290,600),(300,630),(308,658),(352,765),(375,805),(395,838),(416,848),(438,842),(470,818),(500,785),(530,748),(625,638),(655,598),(680,557),(695,525),(703,500),(702,485),(695,474),(684,468))]
def dense(P,W,H,step=3):
    p=np.array(P,np.float64)*[W,H]; t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.arange(0,t[-1],step)
    from scipy.interpolate import PchipInterpolator as F
    return np.stack([F(t,p[:,0])(u),F(t,p[:,1])(u)],1)
def snap(I,P,reach=16,ends=0):
    """the line moved onto the chain that is really there: the way with the most small contrast"""
    H,W=I.shape[:2]; g=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.float32); d=np.abs(g-cv2.GaussianBlur(g,(0,0),9)); c=cv2.GaussianBlur(d[...,0]+1.2*d[...,2]+.6*d[...,1],(0,0),2.2)
    q=dense(P,W,H,4); tn=np.gradient(nd.gaussian_filter1d(q,4,axis=0),axis=0); tn/=np.linalg.norm(tn,axis=1)[:,None]+1e-6; n=np.stack([-tn[:,1],tn[:,0]],1); o=np.arange(-reach,reach+1); X=q[:,None]+n[:,None]*o[None,:,None]; v=cv2.remap(c,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_LINEAR)-.05*np.abs(o)
    A=v[0].copy(); B=[]
    for r in v[1:]:
        s=np.stack([np.roll(A,k)-.35*abs(k) for k in (-1,0,1)]); s[0,-1]=s[2,0]=-1e9; b=s.argmax(0); B.append(b); A=s.max(0)+r
    j=int(A.argmax()); J=[j]
    for b in B[::-1]: j=j-(b[j]-1)*1 if 0 else j+[1,0,-1][b[j]]; J.append(j)
    J=np.array(J[::-1]); off=nd.gaussian_filter1d(o[np.clip(J,0,len(o)-1)].astype(float),2); return q+n*off[:,None]
def band(shape,lines,half,dots):
    H,W=shape; m=np.zeros((H,W),np.uint8)
    for p in lines: cv2.polylines(m,[np.round(p*8).astype(np.int32)],False,255,int(2*half*W/1000),cv2.LINE_AA,3)
    for x,y,r in dots: cv2.circle(m,(int(x*W),int(y*H)),int(r*W),255,-1)
    return m
def skin(I,m):
    """what is under the band: from its two edges, smooth, with the grain of skin"""
    s=.5; J=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); k=cv2.resize(m,(J.shape[1],J.shape[0]),interpolation=cv2.INTER_AREA)>20; F=cv2.inpaint(J,k.astype(np.uint8)*255,5,cv2.INPAINT_TELEA); F=cv2.resize(cv2.GaussianBlur(F,(0,0),1),(I.shape[1],I.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32); a=cv2.GaussianBlur((m>20).astype(np.float32),(0,0),1.6)[...,None]; return I*(1-a)+F*a
def bare():
    f='n1/bare3.png'
    if not os.path.exists(f):
        I=hs(DON); H,W=I.shape[:2]; L=[snap(I,DL,7)]; m=band((H,W),L,10,[(.464,.708,.04)]); F=skin(I,m); g=I.astype(np.float32)-cv2.GaussianBlur(I,(0,0),3).astype(np.float32); g=(g*(cv2.dilate(m,np.ones((9,9)))==0)[...,None]).clip(-12,12); g=np.roll(g,(70,-10),(0,1))*(m>20)[...,None]; X=np.clip(F+cv2.GaussianBlur((m>20).astype(np.float32),(0,0),2)[...,None]*g*.9,0,255).astype(np.uint8); T=cv2.cvtColor(X.astype(np.float32)/255,cv2.COLOR_BGR2LAB); o=np.zeros((H,W),np.float32); o[1120:,:60]=((T[1120:,:60,2]>22)&(T[1120:,:60,0]>62)); o=cv2.GaussianBlur(cv2.dilate(o,np.ones((3,3))),(0,0),.8)[...,None]; X=X*(1-o)+np.array([221,226,228])*o; cv2.imwrite(f,X.astype(np.uint8))
    return cv2.imread(f)
def move(h):
    q=dict(Q[h]); I=hs(h); H,W=I.shape[:2]
    if q.get('mir'): I=I[:,::-1].copy(); q['chain']=[(1-x,y) for x,y in q['chain']][::-1]; q['dots']=[(1-x,y,r) for x,y,r in q['dots']]
    L=[dense(p,W,H,4) if q.get('exact') else snap(I,p) for p in [q['chain'],*q.get('more',[])]]; m=band((H,W),L,q['half'],q.get('dots',[])); S=skin(I,m); r=(I.astype(np.float32)+3)/(S+3); r=1+(r-1)*np.clip(cv2.GaussianBlur((m>0).astype(np.float32),(0,0),1.5),0,1)[...,None]
    # where it goes behind her neck: no hair and no white ground of its own photo
    e=np.zeros((H,W),np.uint8)
    for l in L[:1]+(L[1:2] if h=='marquise-layering-set' else []):
        for x,y in (l[0],l[-1]): cv2.circle(e,(int(x),int(y)),int(q.get('far',.095)*W),255,-1)
    Y=cv2.cvtColor(I,cv2.COLOR_BGR2LAB).astype(np.float32); ch=np.hypot(Y[...,1]-128,Y[...,2]-128); way=np.full((H,W),255,np.uint8); [cv2.polylines(way,[np.round(l).astype(np.int32)],False,0,1) for l in L[:2]]
    off=cv2.distanceTransform(way,cv2.DIST_L2,5)*1000/W; bad=((off>q.get('thin',4.5))|(Y[...,0]<q.get('dark',55))|((Y[...,0]>205)&(ch<16))).astype(np.uint8)*(e>0) if not q.get('pale') else (off>12).astype(np.uint8)*(e>0)
    r=1+(r-1)*(1-cv2.GaussianBlur(bad.astype(np.float32),(0,0),.8))[...,None]
    D=bare().astype(np.float32); Hd,Wd=D.shape[:2]; (lx,ly),(rx,ry)=q.get('ends') or (((.336,.372),(.752,.362)) if q.get('ch') else ((.322,.405),(.775,.40))); a,b=L[0][0],L[0][-1]
    mid=((a[0]+b[0])/2,(a[1]+b[1])/2); sx=(rx-lx)*Wd/(b[0]-a[0]); sy=q['w']/W*Wd/DW if q.get('w') else sx; tilt=((ry-ly)*Hd-(b[1]-a[1])*sy)/(b[0]-a[0]); M=np.float64([[sx,0,(lx+rx)/2*Wd-sx*mid[0]],[tilt,sy,(ly+ry)/2*Hd-sy*mid[1]-tilt*mid[0]]])
    # `low`: so many cm of chain more on each side let it hang lower; the pendant itself is only moved
    low=q.get('low',0)*Wd/DW; c0,c1=[float((np.float64([[x*W,y*H] for x,y in q['chain']])@M[:,:2].T+M[:,2])[:,1].__getattribute__(k)()) for k in ('min','max')]; go=np.interp(np.arange(Hd),[c0,c1+low-.004*Hd],[0,1])*low
    def down(U,border): return U if not low else cv2.remap(U,np.tile(np.arange(Wd,dtype=np.float32),(Hd,1)),np.tile((np.arange(Hd)-go).astype(np.float32)[:,None],(1,Wd)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=border)
    s=min(sx,sy); f=cv2.GaussianBlur(r,(0,0),max(.01,(1/s-1)*.42)) if s<.92 else r; V=D*down(cv2.warpAffine(f.astype(np.float32),M,(Wd,Hd),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(1,1,1)),(1,1,1))
    # stones and metal keep their own colour; only the soft shadow takes that of the skin it falls on
    A=cv2.GaussianBlur(np.clip((np.abs(r-1).max(2)-.14)/.2,0,1),(0,0),.7)[...,None]; P=np.concatenate([I*A,A],2).astype(np.float32); P=cv2.GaussianBlur(P,(0,0),max(.01,(1/s-1)*.42)) if s<.92 else P; P=down(cv2.warpAffine(P,M,(Wd,Hd),flags=cv2.INTER_LINEAR),(0,0,0,0)); V=np.clip(V*(1-P[...,3:])+P[...,:3],0,255).astype(np.uint8); cv2.imwrite(f'n1/on/{h}.png',V)
    ln=np.vstack(L+[np.array([[x*W,(y+r*W/H)*H]]) for x,y,r in q.get('dots',[])]); ln=ln@M[:,:2].T+M[:,2]; ln[:,1]+=np.clip((ln[:,1]-c0)/(c1-.004*Hd-c0),0,1)*low; pts=[]
    for t in np.linspace(.03,.97,14):
        x=ln[:,0].min()+t*np.ptp(ln[:,0]); k=np.abs(ln[:,0]-x)<.03*Wd
        if k.any(): pts.append([round(x/Wd,4),round(float(ln[k,1].max())/Hd,4)])
    return h,round(sx,2),round(sy,2),pts,V
if __name__=='__main__':
    J=json.load(open('n1/moved.json')) if os.path.exists('n1/moved.json') else {}; T=[]
    for h in sys.argv[1:] or Q:
        h,sx,sy,p,V=move(h); J[h]=p; print(h,sx,sy); v=cv2.resize(V,(448,600),interpolation=cv2.INTER_AREA); cv2.putText(v,h,(4,594),0,.45,(0,0,200),1,16); T.append(v)
    T+=[np.full_like(T[0],255)]*(-len(T)%5); json.dump(J,open('n1/moved.json','w')); cv2.imwrite('q/mv.jpg',np.vstack([np.hstack(T[i:i+5]) for i in range(0,len(T),5)]),[1,90])
