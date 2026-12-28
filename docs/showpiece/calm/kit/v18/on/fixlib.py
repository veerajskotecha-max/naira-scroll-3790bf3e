"""Re-cutting a picture from the shop's photo: hard parts by SAM from points, soft parts (out of focus) by the matting model, then the ground divided out so that blurred metal stays soft on white.
All coordinates in dots of the 900-wide picture."""
import cv2,numpy as np,os,sys,json; sys.path[:0]=['../models','../all','on','q']
from scipy import ndimage as nd
import sam, onnxruntime as ort
from fix import frame,entry,picture
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2); sig=lambda m:1/(1+np.exp(-np.clip(m,-40,40)))
_s=None
def vit(I,tri):
    global _s
    if _s is None: o=ort.SessionOptions(); o.intra_op_num_threads=4; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False; _s=ort.InferenceSession('../models/vitmatte/model.onnx',o,providers=['CPUExecutionProvider'])
    h,w=tri.shape; H,W=-(-h//32)*32,-(-w//32)*32; J=cv2.copyMakeBorder(I,0,H-h,0,W-w,cv2.BORDER_REPLICATE); T=cv2.copyMakeBorder(tri.astype(np.float32),0,H-h,0,W-w,cv2.BORDER_REPLICATE); x=np.zeros((4,H,W),np.float32); x[:3]=((J[:,:,::-1].astype(np.float32)/255-.5)/.5).transpose(2,0,1); x[3]=T
    return _s.run(None,{_s.get_inputs()[0].name:x[None]})[0][0,0,:h,:w].clip(0,1)
def poly(shape,P,S):
    m=np.zeros(shape,np.uint8)
    for p in P or []:
        if len(p)==4 and not isinstance(p[0],(tuple,list)): cv2.rectangle(m,(round(p[0]*S),round(p[1]*S)),(round(p[2]*S),round(p[3]*S)),1,-1)
        else: cv2.fillPoly(m,[np.round(np.array(p,np.float32)*S).astype(np.int32)],1)
    return m>0
def line(shape,P,S):
    """[(x,y,half width), ...] strokes"""
    m=np.zeros(shape,np.uint8)
    for p in P or []:
        for a,b in zip(p[:-1],p[1:]): cv2.line(m,(round(a[0]*S),round(a[1]*S)),(round(b[0]*S),round(b[1]*S)),1,max(1,round((a[2]+b[2])*S)))
        for a in p: cv2.circle(m,(round(a[0]*S),round(a[1]*S)),max(1,round(a[2]*S)),1,-1)
    return m>0
def seg(name,X,S,parts):
    """parts: [(points in, points out, box or None)]"""
    h,w=X.shape[:2]; e=sam.embed('fx-'+name,X,4); M=np.zeros((h,w),np.float32); f=lambda p:(p[0]*S/w,p[1]*S/h)
    for q in parts:
        pin,pout,b=(list(q)+[None,None])[:3]; pout=pout or []; best=None
        for i in range(3):
            j,iou=sam.mask(e,[f(p) for p in pin+pout],[1]*len(pin)+[0]*len(pout),box=None if b is None else (*f(b[:2]),*f(b[2:])),pick=i); s=sig(j if j.shape==(h,w) else cv2.resize(j,(w,h),interpolation=cv2.INTER_LINEAR)); at=lambda p:s[min(h-1,int(p[1]*S)),min(w-1,int(p[0]*S))]>.5
            c=np.mean([at(p) for p in pin]); o=np.mean([at(p) for p in pout]) if pout else 0; sc=float(iou[i])*c*(1-o*.7)-(.3 if (s>.5).mean()>.6 else 0)
            if best is None or sc>best[0]: best=(sc,s,c,o)
        if best[2]<1 or best[3]>0 or best[0]<.7: print('  ?',name,pin[0],'fit',round(best[0],2),'covers',round(best[2],2),'outside',round(best[3],2))
        m=best[1]
        if b is not None: z=np.zeros((h,w),np.float32); g=5*S; z[max(0,round(b[1]*S-g)):round(b[3]*S+g),max(0,round(b[0]*S-g)):round(b[2]*S+g)]=1; m=m*z
        M=np.maximum(M,m)
    return M
def fill(F,hole):
    """the ground behind the piece, from round it"""
    def go(F,H):
        if min(H.shape)<10 or not H.any(): return F
        h,w=H.shape; free=(~H).astype(np.float32); W=cv2.resize(free,(w//2,h//2),interpolation=cv2.INTER_AREA); G=cv2.resize(F*free[...,None],(w//2,h//2),interpolation=cv2.INTER_AREA); K=W<.5; G=G/np.maximum(W,1e-3)[...,None]; G[K]=0; s=go(G,K); F=F.copy(); F[H]=cv2.resize(s,(w,h),interpolation=cv2.INTER_LINEAR)[H]
        for _ in range(20): F[H]=cv2.blur(F,(3,3),borderType=cv2.BORDER_REPLICATE)[H]
        return F
    return go(F.astype(np.float32),hole)
def solve(name,X,S,o,T=None):
    """-> alpha. o: parts (SAM), sure/maybe/never (polygons), soft (strokes that are out of focus), lift (how far a colour must be from the ground to be surely the piece)"""
    if o.get('up'): o=dict(o,soft=o['soft']+[[(x,y-o['up'],r) for x,y,r in l] for l in o['soft']])   # the lines were read a little too low
    h,w=X.shape[:2]; M=seg(name,X,S,o['parts']) if o.get('parts') else np.zeros((h,w),np.float32); never=poly((h,w),o.get('never'),S)|line((h,w),o.get('nostroke'),S); M[never]=0; hard=M>.5
    soft=poly((h,w),o.get('maybe'),S)|line((h,w),o.get('soft'),S); soft&=~never
    r=max(2,round(o.get('edge',5)*S)); inner=cv2.erode(hard.astype(np.uint8),disk(r))>0; outer=cv2.dilate(hard.astype(np.uint8),disk(r))>0
    if soft.any():
        # in a soft part: what is plainly not the ground is the piece, the rest is open
        g=cv2.dilate((soft|outer).astype(np.uint8),disk(round(4*S)))>0; B=fill(X,g|poly((h,w),o.get('dirty'),S)); L=lambda I:cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); a,b=cv2.GaussianBlur(L(X),(0,0),1.2*S),L(cv2.GaussianBlur(B,(0,0),4*S)); d=np.sqrt((.7*(a[...,0]-b[...,0]))**2+(a[...,1]-b[...,1])**2+(a[...,2]-b[...,2])**2); core=soft&(d>o.get('lift',26)); core=cv2.erode(core.astype(np.uint8),disk(round(o.get('core',3)*S)))>0
    else: core=soft
    if o.get('gold') and T is not None:
        # thin gold: found by its colour near where the old picture has gold or a stroke of mine runs, not by the stroke alone
        L=lambda I:cv2.cvtColor(I.astype(np.float32)/255,cv2.COLOR_BGR2LAB); t=cv2.resize(T,(w,h),interpolation=cv2.INTER_AREA); was=cv2.GaussianBlur(L(t)[...,2],(0,0),1.)>14; run=cv2.dilate((was|line((h,w),o.get('soft'),S)|poly((h,w),o.get('near'),S)).astype(np.uint8),disk(round(o.get('far',18)*S)))>0; run&=~never
        g=cv2.dilate((run|outer).astype(np.uint8),disk(round(3*S)))>0; B=L(cv2.GaussianBlur(fill(X,g),(0,0),4*S)); d=cv2.GaussianBlur(L(X)[...,2],(0,0),.8*S)-B[...,2]; m=run&(d>o['gold']); l,n=nd.label(m); z=nd.sum(np.ones_like(l),l,range(1,n+1)) if n else np.zeros(0); m=np.isin(l,1+np.flatnonzero(z>o.get('small',60)*S*S)); core=core|(cv2.erode((m&(d>o['gold']+9)).astype(np.uint8),disk(1))>0); soft=(soft if not o.get('only') else soft&False)|(cv2.dilate(m.astype(np.uint8),disk(round(5*S)))>0); soft&=~never
    sure=poly((h,w),o.get('sure'),S)|line((h,w),o.get('surely'),S)
    tri=np.zeros((h,w),np.float32); tri[outer|soft]=.5; tri[inner|core|sure]=1; tri[never]=0
    A=vit(X,tri); A=np.where(tri==1,1,np.where(tri==0,0,A))
    if o.get('balls'):
        b=ball((h,w),o['balls'],S); R=ball((h,w),[(x,y,r*1.7) for x,y,r in o['balls']],S)*(1-b); A=np.maximum(A*(1-R)+A*R*sm(d,8,15),b)
    return A.astype(np.float32),tri
def clean(A,S,isle=70,haze=.07):
    """no haze over the shadow and no dust: only what hangs together"""
    A=np.clip((A-haze)/(1-1.6*haze),0,1).astype(np.float32); l,n=nd.label(A>.1)
    if n>1: z=nd.sum(np.ones_like(l),l,range(1,n+1)); gone=np.isin(l,1+np.flatnonzero(z<isle*S*S)); gone=cv2.dilate(gone.astype(np.uint8),disk(round(4*S)))>0; keep=np.isin(l,1+np.flatnonzero(z>=isle*S*S)); near=cv2.dilate(keep.astype(np.uint8),disk(round(2*S)))>0; A[gone&~near]=0
    # what is left of a grain: a faint patch that hangs on nothing
    l,n=nd.label(A>.004)
    if n>1: z=nd.sum(np.ones_like(l),l,range(1,n+1)); top=nd.maximum(A,l,range(1,n+1)); A[np.isin(l,1+np.flatnonzero((z<6*isle*S*S)&(top<.5)))]=0
    return A
def white(X,A,S,reach=52,shade=.72,warm=.75,grey=None,blue=1.,violet=0.,bright=.94,ground=None,aq=(1.,1.12),zs=1.6,clear=None,under=36,silver=None,silver_in=None,silver_dark=False,gilt=0.,gilt_no=None,gilt_in=None,gilt_r=6,gilt_rim=None):
    """the ground divided out: what is soft in the photo is as soft on white. blue: how far a blue stone keeps its blue; violet: how far a pink or violet one does (clear stones have caught the blue of the room: 0 to .4)"""
    F=X.astype(np.float32)/255; h,w=A.shape; piece=cv2.dilate((A>.03).astype(np.uint8),disk(round(3*S)))>0; dist=cv2.distanceTransform((A<.04).astype(np.uint8),cv2.DIST_L2,5)/S; B=cv2.GaussianBlur(fill(F,piece),(0,0),3*S)
    far=dist>45; med=np.median(F[far],0) if far.mean()>.03 else np.median(F[dist>12],0); med=np.array(ground,np.float32)[::-1]/255 if ground else med; lum=float(med.mean()); k=(lum/med)**warm*bright/np.clip(lum,.70,.94); P,Q=F*k,B*k
    C=P-(1-A)[...,None]*Q                      # the piece alone, times its share
    c=C/np.maximum(A,.06)[...,None]; top=c.max(2,keepdims=True); c=c*np.where(top>.84,(.84+.155*(1-np.exp(-(np.maximum(top,.84)-.84)/.17)))/np.maximum(top,1e-3),1); c=c.clip(0,1)
    # a light on gold or silver stays warm or white, it never turns blue with the set; a stone of its own colour keeps it
    Z=cv2.GaussianBlur(F,(0,0),zs*S); z=lambda j:np.maximum(Z[...,j],.02); bl=sm(np.maximum(z(0),z(1))/z(2),*aq)*blue; vi=sm(np.minimum(z(0)*1.03,z(2))/z(1),1.0,1.09)*violet; keep=np.maximum(bl,vi)[...,None]
    n=c.copy(); n[...,1]=np.minimum(n[...,1],n[...,2]); n[...,0]=np.minimum(n[...,0],n[...,1]*.995); n=n*(c.max(2,keepdims=True)/np.maximum(n.max(2,keepdims=True),1e-3)); c=n*(1-keep)+c*keep
    if grey is not None: m=c.mean(2,keepdims=True); c=m+(c-m)*grey
    if silver is not None:
        # silver has caught the beige of the room: pale warm tones go neutral, gold and stones keep their colour
        m=c.mean(2,keepdims=True); g=cv2.GaussianBlur(c.astype(np.float32),(0,0),1.2*S); mx=np.maximum(g.max(2),.02); sat=(mx-g.min(2))/mx; t=((1-sm(sat,.24,.40))*sm(g[...,2]-g[...,0],-.01,.02))[...,None]
        if silver_in: t=t*cv2.GaussianBlur((line((h,w),[p for p in silver_in if len(p[0])==3],S)|poly((h,w),[p for p in silver_in if len(p[0])==2],S)).astype(np.float32),(0,0),2*S)[...,None]
        if silver_dark: t=np.maximum(t,((1-sm(mx,.22,.42))*sm(g[...,2]-g[...,0],0,.02))[...,None])   # a piece of silver alone: no brown in its shadows
        c=m+(c-m)*(1-t*(1-silver))
    if gilt:
        # the white lights on gold would be lost on white: they stay a pale gold
        tp=c.max(2); g=((tp-c.min(2))/np.maximum(tp,.02)>.33)&(c[...,2]>c[...,0])&(A>.4); w=sm(cv2.GaussianBlur(g.astype(np.float32),(0,0),gilt_r*S)/np.maximum(cv2.GaussianBlur((A>.4).astype(np.float32),(0,0),gilt_r*S),.05),.08,.30)*gilt
        if gilt_no: w=w*(1-cv2.GaussianBlur((line((h,A.shape[1]),[p for p in gilt_no if len(p[0])==3],S)|poly((h,A.shape[1]),[p for p in gilt_no if len(p[0])==2],S)).astype(np.float32),(0,0),1.5*S))
        if gilt_in: w=np.maximum(w,gilt*cv2.GaussianBlur(poly((h,A.shape[1]),gilt_in,S).astype(np.float32),(0,0),2.5*S))   # a wide white light on gold, drawn by hand
        if gilt_rim:   # pale gold only towards the outline; the middle of a wide light stays bright
            din=cv2.distanceTransform((A>.5).astype(np.uint8),cv2.DIST_L2,5)/S; w=w*(1-.72*sm(din,gilt_rim*.25,gilt_rim))
        t=(w*sm(c[...,0]/np.maximum(c[...,2],.02),.58,.84)*sm(tp,.68,.92))[...,None]; c=c*(1-t)+(np.minimum(tp,.985)[...,None]*np.array([.80,.925,.99],np.float32))*t
    C=c.clip(0,1)*A[...,None]
    # its shadow and nothing else: soft, even, gone a little further off
    Bs=B if not under else cv2.GaussianBlur(fill(F,(dist<under)|piece),(0,0),6*S)
    s=np.clip(F.mean(2)/np.maximum(Bs.mean(2),.05),0,1); free=(A<.03).astype(np.float32)
    # loose grains of the stone block beside the piece are no shadow
    sf=np.where(free>0,s,1.).astype(np.float32); cl=cv2.morphologyEx(cv2.GaussianBlur(sf,(0,0),.7*S),cv2.MORPH_CLOSE,disk(round(7*S))); grain=((cl-sf)>.045)&(dist>1.5); l,n=nd.label(cv2.dilate(grain.astype(np.uint8),disk(max(1,round(.8*S))))>0)
    if n:
        ids=range(1,n+1); size=nd.sum(np.ones_like(l),l,ids)/S/S;  nearest=nd.minimum(dist,l,ids); ok=1+np.flatnonzero((size<170)&(nearest>1.2)); s=np.where(cv2.dilate(np.isin(l,ok).astype(np.uint8),disk(round(1.5*S)))>0,np.maximum(cl,s),s)
    def soft(v,g,back=None):
        f=cv2.GaussianBlur(free,(0,0),g*S); r=cv2.GaussianBlur(v*free,(0,0),g*S)/(f+1e-4); t=sm(f,.02,.12); return r*t+(1. if back is None else back)*(1-t)
    near=1-sm(dist,3,16); wide=soft(s,8.,soft(s,24.)); s=soft(s,2.,wide)*near+wide*(1-near); out=1-sm(dist,3,reach); sh=1-(1-np.clip(s,0,1))*out*shade; sh=1-np.maximum(1-sh-.012,0); G=1-(1-sh)[...,None]*np.array([1.,.99,.975],np.float32); G[dist>=reach]=1
    if clear: q=cv2.GaussianBlur(poly(A.shape,clear,S).astype(np.float32),(0,0),3*S)[...,None]; G=G*(1-q)+q
    return (C+(1-A)[...,None]*G).clip(0,1)
def ball(shape,P,S):
    """round beads by hand: [(x,y,r)] -> a soft-edged mask"""
    m=np.zeros(shape,np.float32); yy,xx=np.mgrid[:shape[0],:shape[1]]
    for x,y,r in P: m=np.maximum(m,np.clip(r*S-np.hypot(xx-x*S,yy-y*S)+.5,0,1))
    return m
def pearl(O,A,X,S,c,r,calm=.9,rim=.12,up=1.,tilt=0,soft=.05,deep=.6,tone=(.955,.982,1.)):
    """a pearl that would be lost on white: round, a little darker towards its edge as pearls are on white; by hand, for one that the outline finder misses"""
    h,w=O.shape[:2]; y,x=np.mgrid[:h,:w].astype(np.float32); t=np.radians(tilt); dx,dy=x-c[0]*S,y-c[1]*S; u=(dx*np.cos(t)+dy*np.sin(t))/(r[0]*S); v=(-dx*np.sin(t)+dy*np.cos(t))/(r[1]*S); d=np.hypot(u,v); a=1-sm(d,1-soft,1+soft); F=X.astype(np.float32)/255; q=d<.9; med=np.median(F[q],0); G=F*(med.mean()/med)**calm; m=G.mean(2,keepdims=True); P=m+(G-m)*.8; P=(P/max(np.percentile(P[q],90),.3)*.985*up).clip(0,1.04)**deep*np.array(tone,np.float32); P[...,1]=np.minimum(P[...,1],P[...,2]*.995); P[...,0]=np.minimum(P[...,0],P[...,2]*.985)
    P=P*(1-rim*sm(d,.55,1.)[...,None]*np.array([1.06,1.,.94],np.float32)); return O*(1-a[...,None])+P.clip(0,.995)*a[...,None],np.maximum(A,a)
def far_pearl(O,A,S,c,r,soft=.3,tone=(.93,.955,.965),low=.885):
    """a pearl far out of focus: only its soft round, lighter where the light comes from (upper left)"""
    h,w=O.shape[:2]; y,x=np.mgrid[:h,:w].astype(np.float32); u,v=(x-c[0]*S)/(r[0]*S),(y-c[1]*S)/(r[1]*S); d=np.hypot(u,v); a=(1-sm(d,1-soft,1+soft*1.2)); l=np.clip(.5-(u*.45+v*.6)*.55,0,1); P=(low+(1.02-low)*l)[...,None]*np.array(tone,np.float32); return O*(1-a[...,None])+P.clip(0,.99)*a[...,None],np.maximum(A,a)
def tube(shape,P,S):
    """a round chain drawn by hand along its middle: P=[(x,y,half its width,how soft its edge is)] -> alpha"""
    h,w=shape; yy,xx=np.mgrid[:h,:w].astype(np.float32); xx/=S; yy/=S; best=np.full(shape,9.,np.float32)
    for (x0,y0,r0,s0),(x1,y1,r1,s1) in zip(P,P[1:]):
        dx,dy=x1-x0,y1-y0; t=np.clip(((xx-x0)*dx+(yy-y0)*dy)/(dx*dx+dy*dy),0,1); d=np.hypot(xx-x0-t*dx,yy-y0-t*dy); r=r0+(r1-r0)*t; q=s0+(s1-s0)*t; best=np.minimum(best,(d-r)/np.maximum(q,.5))
    return 1-sm(best,-1,1)
def round_off(O,A,M,X,S,calm=.9,rim=.09,wide=.4,light=.99,deep=.52,tone=(.955,.982,1.)):
    """pearls (the parts of the mask M): their own colours calmer, as light as a pearl is, a little darker towards the edge, so that they stand on white"""
    F=X.astype(np.float32)/255; lab,n=nd.label(M>.5)
    for i in range(1,n+1):
        q=lab==i
        if q.sum()<60*S*S: continue
        d=cv2.distanceTransform(q.astype(np.uint8),cv2.DIST_L2,5); r=d.max(); a=cv2.GaussianBlur((M*cv2.dilate(q.astype(np.uint8),disk(3))).astype(np.float32),(0,0),.6*S).clip(0,1); med=np.median(F[q],0); G=F*(med.mean()/med)**calm; m=G.mean(2,keepdims=True); P=m+(G-m)*.8; P=(P/max(np.percentile(P[q],90),.3)*light).clip(0,1.05)**deep*np.array(tone,np.float32); P[...,1]=np.minimum(P[...,1],P[...,2]*.995); P[...,0]=np.minimum(P[...,0],P[...,2]*.985)
        P=P*(1-rim*(1-sm(d/r,0,wide))[...,None]*np.array([1.06,1.,.94],np.float32)); O=O*(1-a[...,None])+P.clip(0,.995)*a[...,None]; A=np.maximum(A,a)
    return O,A
def lay(O,T):
    """down to the picture's own size, a little crisper"""
    H,W=T.shape[:2]; o=cv2.resize((O*255).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA); o=o+.3*(o-cv2.GaussianBlur(o,(0,0),.9)); return o.clip(0,255).round().astype(np.uint8)

def carry(o,D):
    """the same points for the same photo in another picture: D is the way from the first picture to the second"""
    k=float(np.hypot(D[0,0],D[1,0])); f=lambda x,y:(float(D[0,0]*x+D[0,1]*y+D[0,2]),float(D[1,0]*x+D[1,1]*y+D[1,2])); box=lambda b:None if b is None else (*f(b[0],b[1]),*f(b[2],b[3])); shape=lambda P:[(*f(p[0],p[1]),*f(p[2],p[3])) if len(p)==4 and not isinstance(p[0],(tuple,list)) else [f(*q) for q in p] for p in P or []]; q=dict(o)
    q['parts']=[([f(*p) for p in a],[f(*p) for p in (b or [])],box(c)) for a,b,c in [(list(t)+[None,None])[:3] for t in o.get('parts',[])]]
    for n in ('maybe','never','sure','dirty'):
        if o.get(n): q[n]=shape(o[n])
    for n in ('soft','surely','nostroke'):
        if o.get(n): q[n]=[[(*f(x,y),r*k) for x,y,r in l] for l in o[n]]
    return q
def between(a,b,S=1.4):
    """from picture a to picture b of the same photo"""
    A=np.vstack([frame(a,S)[2],[0,0,1]]); B=np.vstack([frame(b,S)[2],[0,0,1]]); return (B@np.linalg.inv(A))[:2]

def glass(O,X,S,P,soft=.8,ground=None):
    """windows in a setting through which the ground is seen: its colour is divided out there, so that the window is white and the metal's glow round it stays"""
    F=X.astype(np.float32)/255
    for p in P:
        m=poly(O.shape[:2],[p],S)
        if not m.any(): continue
        q=cv2.GaussianBlur(m.astype(np.float32),(0,0),soft*S)[...,None]; v=F[m]; l=v.mean(1); g=np.median(v[l>=np.percentile(l,60)],0) if ground is None else np.array(ground,np.float32); O=O*(1-q)+np.clip(F/g*.992,0,1)*q
    return O
def oval(shape,E,S,grow=0.,soft=.5):
    """a filled ellipse from cv2.fitEllipse: ((cx,cy),(width,height),turn)"""
    (cx,cy),(a,b),t=E; h,w=shape; yy,xx=np.mgrid[:h,:w].astype(np.float32); t=np.radians(t); dx,dy=xx/S-cx,yy/S-cy; u=(dx*np.cos(t)+dy*np.sin(t))/(a/2+grow); v=(-dx*np.sin(t)+dy*np.cos(t))/(b/2+grow); d=np.hypot(u,v); return np.clip((1-d)*min(a,b)/2*S/(2*soft)+.5,0,1).astype(np.float32)

def fade(A,S,P):
    """an end that is hidden behind its block goes out softly: [(x0,y0,x1,y1,r)] nothing at the first point, all of it at the second"""
    h,w=A.shape; yy,xx=np.mgrid[:h,:w].astype(np.float32); xx/=S; yy/=S
    for x0,y0,x1,y1,r in P:
        L=np.hypot(x1-x0,y1-y0); ux,uy=(x1-x0)/L,(y1-y0)/L; t=((xx-x0)*ux+(yy-y0)*uy)/L; q=np.abs(-(xx-x0)*uy+(yy-y0)*ux); A=np.where((q<r)&(t<1)&(t>-.8),A*sm(t,0,1),A)
    return A.astype(np.float32)
def under(shape,P,S,soft=9.):
    """what lies above a line drawn by hand, with a soft edge: P=[(x,y), ...] from left to right"""
    h,w=shape; x=np.arange(w)/S; y=np.interp(x,[p[0] for p in P],[p[1] for p in P]); yy=np.arange(h)[:,None]/S; return (1-sm(yy,y[None,:]-soft,y[None,:]+soft)).astype(np.float32)
