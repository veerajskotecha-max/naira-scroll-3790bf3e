"""Her photographs in the calm look, by rules alone: her slip in ivory, the wall behind her white, she and the piece as they were photographed.
python3 her.py <out> <handle:index> ...  -> <out>/<handle>-<index>.png and what was found: where the piece is"""
import sys,json,os; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
S='S/'
st=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def big(M,n):
    c,lab,s,_=cv2.connectedComponentsWithStats(M.astype(np.uint8)); k=np.zeros(c,bool); k[1:]=s[1:,4]>n; return k[lab]
def guided(I,p,r,e):
    b=lambda x:cv2.blur(x,(r,r)); mI,mp=b(I),b(p); cov=b(I*p)-mI*mp; var=b(I*I)-mI*mI; a=cov/(var+e); return np.clip(b(a)*I+b(mp-a*mI),0,1)
KEEP={'bold-nocturne-chain':[(.18,.38),(.84,.38),(.84,.5),(.62,.72),(.4,.73),(.18,.55)],'triple-coil-wrap-bangle':[(.355,.555),(.42,.555),(.54,.61),(.59,.69),(.585,.73),(.55,.73),(.42,.665),(.355,.61)],'bold-nocturne-bracelet':[(.41,.56),(.48,.56),(.56,.60),(.63,.65),(.67,.69),(.67,.74),(.60,.82),(.58,.82),(.60,.72),(.55,.67),(.41,.62)],'silk-mesh-cuff':[(.54,.66),(.58,.64),(.645,.69),(.648,.72),(.62,.735),(.595,.73),(.585,.70),(.54,.69)]}   # gold in front of the slip, by hand

NOT={'tubogas-dome-ring':[(.30,.45),(.42,.50),(.50,.57),(.60,.683),(.612,.69),(.598,.727),(.57,.73),(.54,.727),(.50,.703),(.45,.672),(.40,.635),(.35,.597),(.30,.555)],'molten-wave-oval-ring':[(0,.4),(.17,.5),(.165,.62),(.155,.7),(.145,.8),(.135,.95),(.135,1),(0,1)],'pearl-reverie-bracelet':[(0,.66),(.03,.70),(.07,.80),(.11,.88),(.155,.98),(.155,1),(0,1)],'bold-nocturne-bracelet':[(.66,.74),(.70,.65),(.76,.575),(.80,.575),(.785,.61),(.772,.65),(.768,.70),(.72,.755),(.655,.81),(.59,.853),(.50,.925),(.50,.90),(.56,.80),(.62,.78)]}   # skin in the shade of the slip
CLOTH={'tubogas-dome-ring':[(.55,.78),(.64,.77),(.685,.755),(.708,.80),(.72,.87),(.74,1),(.55,1)],'nazar-cable-bangle':[(.56,.75),(.62,.72),(.62,.9),(.5,1),(.375,1),(.415,.96),(.465,.905),(.515,.83)],'bold-nocturne-bracelet':[(.585,.875),(.62,.885),(.565,.945),(.515,.995),(.45,.995),(.50,.945)]}   # its darkest folds
STREAK={'bold-nocturne-drops','emerald-halo-c-hoops','pave-open-heart-studs'}
SOFT={'woven-gold-hoops','toggle-link-chain','marquise-layering-set','marquise-wheat-cuff','linked-trio-ring','droplet-open-cuff','droplet-open-ring','halo-curve-ring','triple-dawn-cuff'}
ALSO={'bold-nocturne-drops':[[(0,.85),(.25,.85),(.25,1),(0,1)]],'emerald-halo-c-hoops':[[(0,.85),(.25,.85),(.25,1),(0,1)]],'pave-open-heart-studs':[[(0,.85),(.25,.85),(.25,1),(0,1)]],'tubogas-dome-ring':[[(.7,.1),(.9,.1),(.9,.8),(.76,.8),(.7,.4)]],'orb-cable-cuff':[[(.8,.2),(1,.2),(1,.4),(.8,.4)]]}   # cloth by itself, away from the rest
def calm(I,keep=None,also=None,soft=False,cloth=None,streak=False):
    F=I.astype(np.float32)/255; h,w=F.shape[:2]; HSV=cv2.cvtColor(F,cv2.COLOR_BGR2HSV); H,Sx,V=[HSV[...,i] for i in range(3)]; L=cv2.cvtColor(F,cv2.COLOR_BGR2LAB); chroma=np.hypot(L[...,1],L[...,2]); hue=np.degrees(np.arctan2(L[...,2],L[...,1]))
    # her slip: far more yellow than any skin, in light and in shade
    hurt=(chroma>24)&(chroma<44)&(L[...,0]>34)&(L[...,0]<84); mid=np.median(L[hurt],0) if hurt.any() else np.array([60,18,28.])
    if hurt.sum()>4000 and mid[1]>19.5:                         # some of the photos are far redder than the rest: brought back towards the others, no further than their middle
        k=np.clip((19-mid[1])*.75,-9,0); L=L+np.dstack([np.zeros((h,w)),k*st(chroma,4,22),.25*k*st(chroma,4,22)]).astype(np.float32); F=np.clip(cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR),0,1); HSV=cv2.cvtColor(F,cv2.COLOR_BGR2HSV); H,Sx,V=[HSV[...,i] for i in range(3)]; chroma=np.hypot(L[...,1],L[...,2]); hue=np.degrees(np.arctan2(L[...,2],L[...,1]))
    slip=(hue>50)&(((chroma>47)&(Sx>.68))|((Sx>.84)&(V>.2)&(chroma>30))|((chroma>43)&(L[...,0]>66)&(hue>66))); slip=cv2.morphologyEx(slip.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))); slip=big(slip,max(700,h*w*.0012))
    c,lab,s,_=cv2.connectedComponentsWithStats(cv2.dilate(slip.astype(np.uint8),np.ones((9,9)))); rim=set(np.unique(np.r_[lab[-3],lab[:,2],lab[:,-3]]))-{0}; rich=np.bincount(lab[slip],chroma[slip],c)/np.maximum(np.bincount(lab[slip],None,c),1); rim|={i for i in range(1,c) if s[i,4]>h*w*.011 and s[i,1]+s[i,3]*.5>h*.5 or s[i,4]>h*w*.0025 and rich[i]>57 or s[i,4]>h*w*.0008 and rich[i]>63}; slip&=np.isin(lab,list(rim))|(np.zeros_like(slip) if also is None else also)      # gold on her is as yellow as the slip, but it does not run out of the photo
    if also is not None: slip|=also&(hue>50)&(Sx>.68)&(chroma>30)
    if slip.any():
        import slip2
        if keep is not None: slip&=~keep
        e=slip2.find(F,slip,keep,also if streak else None)
        if e is not None and cloth is not None: e|=cloth
        if e is not None: slip=e; F=slip2.clean(F,slip,keep)
    if keep is not None: slip&=~keep
    slip=cv2.medianBlur(slip.astype(np.uint8),7)>0
    near=cv2.dilate(slip.astype(np.uint8),np.ones((9,9)))>0
    if keep is not None: near&=~keep
    # its edge: as soft as the photograph is there, and no wider
    m=guided(cv2.GaussianBlur(1-Sx,(0,0),.6),slip.astype(np.float32),5,4e-4); band=cv2.dilate(slip.astype(np.uint8),np.ones((5,5)))>0; m=np.where(band,np.clip((m-.12)/.76,0,1),0).astype(np.float32); m=np.maximum(m,cv2.erode(slip.astype(np.uint8),np.ones((3,3))).astype(np.float32)); m=cv2.GaussianBlur(m,(0,0),.7)
    if keep is not None: m[keep]=0
    if soft:                    # she wears a white shirt: wall and cloth are one, so both are brought to white together, by one even step
        light=(L[...,0]>70)&(chroma<26); w0=np.percentile(F[light],82,0) if light.sum()>400 else np.array([.9,.9,.9]); g0=np.clip(np.array([.965,.98,.985])/w0,1,1.28); sk=st(chroma,17,27)*st(L[...,0],18,34); sk=guided(L[...,0]/100,cv2.GaussianBlur(cv2.morphologyEx(sk.astype(np.float32),cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),2),15,2e-3)[...,None]
        X=F*(1+(g0-1)*(1-.72*sk)); lum=X.max(2,keepdims=True); X=np.where(lum>.9,X/np.maximum(lum,1e-4)*(.9+.1*(1-np.exp(-(lum-.9)/.1))),X); X=np.clip(X,0,1); gy=X.mean(2,keepdims=True); X=gy+(X-gy)*(1-.45*(1-sk)*st(gy,.5,.8)); return (X*255).astype(np.uint8),None
    # the wall: light, hardly any colour, and it goes on to the edge of the photo
    edge=np.zeros((h,w),bool); edge[:int(h*.03)]=edge[:int(h*.6),:int(w*.03)]=edge[:int(h*.6),-int(w*.03):]=True; q=edge&(L[...,0]>78)&(chroma<24)&(~near); wall=np.zeros((h,w),bool)
    if q.sum()>400:
        m0=np.median(L[q],0); far=np.hypot(L[...,1]-m0[1],L[...,2]-m0[2]); wall=(far<7.5)&(L[...,0]>m0[0]-26)&(~near)
    wall=cv2.morphologyEx(wall.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))); c,lab,s,_=cv2.connectedComponentsWithStats(wall)
    rim=set(np.unique(np.r_[lab[0],lab[:,0],lab[:,-1]]))-{0}; wall=np.isin(lab,[i for i in rim if s[i,4]>h*w*.002]).astype(np.uint8)
    out=F.copy()
    if wall.mean()>.01:
        k=wall.astype(np.float32); s0=cv2.resize(F*k[...,None],(w//8,h//8),interpolation=cv2.INTER_AREA); k0=cv2.resize(k,(w//8,h//8),interpolation=cv2.INTER_AREA)
        B=sum(cv2.GaussianBlur(s0,(0,0),q)*f for q,f in((4,1.),(16,.05),(60,.002))); K=sum(cv2.GaussianBlur(k0,(0,0),q)*f for q,f in((4,1.),(16,.05),(60,.002))); B=cv2.resize(B/np.maximum(K,1e-6)[...,None],(w,h),interpolation=cv2.INTER_CUBIC)
        skin=st(chroma,21,30)*st(L[...,0],22,40); reach=cv2.GaussianBlur(cv2.dilate(wall,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35))).astype(np.float32),(0,0),6)
        g=np.maximum(k,reach*(1-skin)); g=guided(L[...,0]/100,g,9,1e-4)*(1-m)
        out=F*(1+g[...,None]*(np.minimum(1/np.maximum(B*.985,.35),2)-1))
        flat=st(cv2.GaussianBlur(k,(0,0),3),.8,1)[...,None]; out=np.clip(out,0,1); out=out+(1-out)*flat*st(out.min(2),.90,.97)[...,None]
    if m.max()>0:
        R=F[...,2]; ref=np.percentile(R[slip],88) if slip.any() else 1; t=np.clip(R/ref,0,1.08); lum=.93*np.power(t,.86); lum=np.clip(lum,0,.965); iv=np.dstack([lum*.955,lum*.98,lum*.992]); out=out*(1-m[...,None])+iv*m[...,None]
    # where the piece is: the finest, brightest detail there is on her skin
    g=cv2.cvtColor(F,cv2.COLOR_BGR2GRAY); fine=np.abs(g-cv2.GaussianBlur(g,(0,0),3)); body=cv2.dilate((slip|(wall>0)).astype(np.uint8),np.ones((25,25)))>0; hair=cv2.GaussianBlur(g,(0,0),14)<.24
    sk=cv2.GaussianBlur(((chroma>20)&(L[...,0]>34)&(~slip)).astype(np.float32),(0,0),w*.05); e=np.where(body|hair|(sk<.34),0,np.minimum(fine,.25)**1.3); e=cv2.GaussianBlur(e.astype(np.float32),(0,0),w*.028); e[:int(h*.04)]=0; y,x=np.unravel_index(np.argmax(e),e.shape)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8),[round(float(x)/w,3),round(float(y)/h,3)]
def one(a):
    cv2.setNumThreads(1); out,q=a; k,i=q.split(':'); I=cv2.imread(S+f'stones/all/{k}__{i}.jpg'); f=KEEP.get(k); m=None
    f=[p for p in(f,NOT.get(k)) if p]; P=lambda p:(np.array(p)*[I.shape[1],I.shape[0]]).astype(np.int32)
    if f: m=np.zeros(I.shape[:2],np.uint8); [cv2.fillPoly(m,[P(p)],1) for p in f]; m=m>0
    cl=None
    if k in CLOTH: cl=np.zeros(I.shape[:2],np.uint8); cv2.fillPoly(cl,[P(CLOTH[k])],1); cl=cl>0
    al=None
    if k in ALSO: al=np.zeros(I.shape[:2],np.uint8); [cv2.fillPoly(al,[(np.array(p)*[I.shape[1],I.shape[0]]).astype(np.int32)],1) for p in ALSO[k]]; al=al>0
    o,at=calm(I,m,al,k in SOFT,cl,k in STREAK); cv2.imwrite(f'{out}/{k}-{i}.png',o); return q,at
if __name__=='__main__':
    from multiprocessing import Pool
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    with Pool(4) as P: A=dict(P.map(one,[(out,q) for q in sys.argv[2:]],chunksize=4))
    f=f'{out}/at.json'; D=json.load(open(f)) if os.path.exists(f) else {}; D.update(A); json.dump(D,open(f,'w'))
