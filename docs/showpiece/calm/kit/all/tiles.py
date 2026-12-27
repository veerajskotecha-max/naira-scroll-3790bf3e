"""White pictures (w/, white2.py) and her photographs -> tiles for the pages and the shop.  python3 tiles.py [handle ...]  -> tile/<handle>-{whole,close,her,on}.png and tile/<handle>.json
 whole: 4:5, the piece in the middle, never more than 1.5 times as large as it was photographed; box: where it lies in it
 close: as wide as the photo; her: her photograph, at most 4:5; on: the same for the shop, always 4:5
 Sizes: every earring and every ring stands about as large as the others (WEIGHT); her ear is as large in one picture as in the next (ears.json), and she stands in one light (light.py)"""
from light import even
import sys, json, os; sys.path.insert(0,'../trial/py')
import numpy as np, cv2
S='S/'; R=json.load(open('roles.json')); O=json.load(open('order.json')); W,H=900,1125
AT=json.load(open('hs2/at.json')) if os.path.exists('hs2/at.json') else {}
PLACE=json.load(open('place.json')) if os.path.exists('place.json') else {}   # by eye: where the piece is on her
CUTS={'navy-baguette-bracelet':'navy','amethyst-baguette-bracelet':'amethyst','pearl-legacy-necklace':'pearl-legacy-necklace','heart-solitaire-huggies':'heart-solitaire-huggies','pearl-crescent-pendant':'pearl-crescent-pendant'}    # their photo of the whole is one of her: the trial's own cut-out
WORN={'riviere-eternal-bracelet'}    # never photographed by itself
FIX=json.load(open('fix.json')) if os.path.exists('fix.json') else {}   # by eye: {"handle": {"on": [x], "whole": {...}}}
ORD={h:i for i,h in enumerate(O)}
EAR=json.load(open('ears.json')); FRONT={'filigree-bloom-studs':(.86,.51),'pearl-blossom-earrings':(.76,.52),'quatrefoil-eclat-studs':(.68,.505)}   # seen from the front, both ears: how much of the photo, and where its middle is
LONG=json.load(open('long.json'))   # how long one earring is, in millimetres: a small stud stands smaller than a large hoop, though not as much smaller as it is
WEIGHT=lambda k: 440 if ORD[k]<68 else 490 if ORD[k]>=184 else None
TRUE=lambda k: float(np.clip((LONG[k]/20)**.36,.7,1.06)) if k in LONG else 1.   # side of the square that is as large as the outline of the piece
ROLE={'round-bezel-set':'c','cushion-bezel-set':'c','trillion-bezel-set':'c'}   # their photo of the whole shows the studs alone
def hull(a,t=60):
    n,lab,st,_=cv2.connectedComponentsWithStats((a>t).astype(np.uint8)); s=0
    for i in range(1,n):
        if st[i,4]>80: c,_=cv2.findContours((lab==i).astype(np.uint8),0,2); s+=cv2.contourArea(cv2.convexHull(np.vstack(c)))
    return s**.5
def box(a,t=60):
    n,lab,st,_=cv2.connectedComponentsWithStats((a>t).astype(np.uint8)); keep=[i for i in range(1,n) if st[i,4]>80]
    if not keep: return (0,0,a.shape[1],a.shape[0])
    x0=min(st[i,0] for i in keep); y0=min(st[i,1] for i in keep); x1=max(st[i,0]+st[i,2] for i in keep); y1=max(st[i,1]+st[i,3] for i in keep); return x0,y0,x1,y1
def lay(I,M,w,h,a=None):
    k=float(np.hypot(M[0,0],M[1,0])); 
    if k<.8: s=cv2.GaussianBlur(I,(0,0),.42/k)
    else: s=I
    o=cv2.warpAffine(s,M,(w,h),flags=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(255,255,255))
    # the last breath of grey round a piece is no shadow, it is haze: all of it that is almost white becomes white
    o=np.asarray(o,np.float32); m=o.min(2); t=np.clip((m-238)/12,0,1); t=t*t*(3-2*t)
    if a is not None: t=t*(1-np.clip(cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_LINEAR).astype(np.float32)/150,0,1))   # but never the piece itself: a pearl is almost white, too
    return (o+(255-o)*t[...,None]).clip(0,255).round().astype(np.uint8)
def feather(I,a):
    """the outer edge of a shadow is soft, not torn: only what is faint is smoothed, never the piece and never the dark line it stands on"""
    h,w=a.shape; u=w/900; S=255-I.astype(np.float32); p=cv2.dilate((a>40).astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32); f=1-p
    C=S.max(2)-S.min(2); f*=1-np.clip((C-26)/14,0,1)      # nothing that has a colour of its own
    # a shadow is a soft neutral grey, a breath warm; the set's light had left it blue
    q=S.mean(2,keepdims=True)*np.float32([1.04,1.0,.96]); e=cv2.GaussianBlur(f,(0,0),1.2)[...,None]*f[...,None]; I=(255-(S+(q-S)*e)).clip(0,255).round().astype(np.uint8); S=255-I.astype(np.float32)
    n=np.maximum(cv2.GaussianBlur(f,(0,0),11*u),1e-3); B=cv2.GaussianBlur(S*f[...,None],(0,0),11*u)/n[...,None]; B=cv2.GaussianBlur(B*f[...,None],(0,0),5*u)/np.maximum(cv2.GaussianBlur(f,(0,0),5*u),1e-3)[...,None]
    t=np.clip((54-cv2.GaussianBlur(S.max(2)*f,(0,0),4*u)/np.maximum(cv2.GaussianBlur(f,(0,0),4*u),1e-3))/34,0,1); t=t*t*(3-2*t)*cv2.GaussianBlur(f,(0,0),1.5)*f
    return (I+(255-B-I)*t[...,None]).clip(0,255).round().astype(np.uint8)
def cutout(k):
    im=cv2.imread(f'../trial/app3/public/p/{CUTS[k]}-whole.webp',cv2.IMREAD_UNCHANGED); a=im[...,3].astype(np.float32)/255; I=im[...,:3].astype(np.float32)*a[...,None]+255*(1-a[...,None]); return cv2.copyMakeBorder(I.astype(np.uint8),40,40,40,40,cv2.BORDER_CONSTANT,value=(255,255,255)),cv2.copyMakeBorder(im[...,3],40,40,40,40,cv2.BORDER_CONSTANT,value=0)
def whole(k,out,role='w'):
    if k in CUTS and role=='w': I,a=cutout(k)
    elif role=='w' and k in ROLE: I=cv2.imread(f'w/{k}-c.png'); a=cv2.imread(f'w/{k}-c-a.png',0)
    else: I=cv2.imread(f'w/{k}-{role}.png'); a=cv2.imread(f'w/{k}-{role}-a.png',0)
    I=feather(I,a); h,w=a.shape; x0,y0,x1,y1=box(a); f=FIX.get(k,{}); e=max(3,w//160)
    edge={'l':x0<=e,'t':y0<=e,'r':x1>=w-e,'b':y1>=h-e}; bw,bh=x1-x0,y1-y0; s=min(.80*W/bw,.70*H/bh,2.2*f.get("up",1)); t=WEIGHT(k)
    if t and not(edge['l'] or edge['r']): s=min(s*(t/(hull(a)*s))**.85,.86*W/bw,.72*H/bh,2.7)*TRUE(k)
    s*=f.get('k',1)
    if edge['l'] and edge['r']: s=max(s,W/w)
    tx=W/2-s*(x0+x1)/2; ty=H*.5-s*(y0+y1)/2
    if edge['l'] and edge['r']: tx=(W-s*w)/2
    elif edge['l']: tx=-s*x0
    elif edge['r']: tx=W-s*x1
    if edge['t'] and not edge['b']: ty=-s*y0
    if edge['b'] and not edge['t']: ty=H-s*y1
    n='whole' if role=='w' else role; out[n]=lay(I,np.float32([[s,0,tx],[0,s,ty]]),W,H,a)
    return {'box':[round((s*x0+tx)/W,4),round((s*y0+ty)/H,4),round(s*bw/W,4),round(s*bh/H,4)],'edge':''.join(q for q in 'ltrb' if edge[q]),'k':round(s,2)}
def close(k,out):
    r='c' if os.path.exists(f'w/{k}-c.png') else 'w'; I=cv2.imread(f'w/{k}-{r}.png'); a=cv2.imread(f'w/{k}-{r}-a.png',0); I=feather(I,a); h,w=a.shape; x0,y0,x1,y1=box(a); e=max(3,w//160)
    edge={'l':x0<=e,'t':y0<=e,'r':x1>=w-e,'b':y1>=h-e}; cw=w
    if not(edge['l'] or edge['r']): cw=min(w,max((x1-x0)/.80,W/2.1))
    X0=np.clip((x0+x1)/2-cw/2,0,w-cw) if cw<w else 0
    pad=.07*cw; Y0=0 if edge['t'] else max(0,y0-pad); Y1=h if edge['b'] else min(h,y1+pad*1.25)
    if Y1-Y0<.72*cw: m=(Y0+Y1)/2; Y0=m-.36*cw; Y1=m+.36*cw
    if Y1-Y0>1.3*cw and not(edge['l'] or edge['r']): cw=min(w,(Y1-Y0)/1.3); X0=np.clip((x0+x1)/2-cw/2,0,w-cw)
    s=W/cw; hh=int(round((Y1-Y0)*s)); out['close']=lay(I,np.float32([[s,0,-s*X0],[0,s,-s*Y0]]),W,hh,a)
    return {'car':round(hh/W,4),'cedge':''.join(q for q in 'ltrb' if edge[q]),'cbox':[round((x0-X0)/cw,3),round((y0-Y0)/cw,3),round((x1-X0)/cw,3),round((y1-Y0)/cw,3)]}
def her(k,out):
    n=R[k]['h']
    if n is None: return {}
    I=even(cv2.imread(f'hs2/{k}-{n}.png'),ORD[k]); h,w=I.shape[:2]; f=FIX.get(k,{}); e=EAR.get(k); i=ORD[k]; x,y=PLACE.get(k) or AT[f'{k}:{n}']
    # her photograph on the page: at most 4:5, the piece kept well inside it
    w1=w; xm=x
    if k in FRONT: w1=int(FRONT[k][0]*w); xm=FRONT[k][1]
    elif e and e['ear']<.36: w1=int(max(.64,e['ear']/.36)*w)     # her ear at least so large on the page, too
    H1=min(h,int(1.25*w1)); T=int(np.clip(y*h-H1*.52,0,h-H1)); L=int(np.clip(xm*w-w1/2,0,w-w1)); t=I[T:T+H1,L:L+w1]; s=W/w1; out['her']=cv2.resize(t,(W,int(round(H1*s))),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    # in the shop: nearer, the piece in the middle
    z=f.get('zoom') or (1.55 if i<68 else 1.3 if i<110 else 1.55 if i<184 else 1.7); cw=min(w,h/1.25)/z; ch=cw*1.25; mid=.5
    if e: cw=min(w,h/1.25,e['ear']*w/.5); ch=cw*1.25; mid=.57; y=e['lobe']*w/h     # her lobe at one height, her ear half as large as the picture is wide
    X=int(np.clip(x*w-cw/2,0,w-cw)); Y=int(np.clip(y*h-ch*mid,0,h-ch)); o=I[Y:Y+int(ch),X:X+int(cw)]
    out['on']=cv2.resize(o,(520,650),interpolation=cv2.INTER_AREA if cw>520 else cv2.INTER_CUBIC)
    return {'har':round(out['her'].shape[0]/W,4)}
def one(k):
    cv2.setNumThreads(1); out={}; m={}
    if os.path.exists(f'w/{k}-w.png') or k in CUTS: m.update(whole(k,out))
    if k in WORN: out['whole']=None
    if os.path.exists(f'w/{k}-c.png') or R[k]['c']==R[k]['w'] and os.path.exists(f'w/{k}-w.png'): m.update(close(k,out))
    m.update(her(k,out))
    for r in R[k]:
        if r[0]=='v' and os.path.exists(f'w/{k}-{r}.png'): m[r]=whole(k,out,r)
    if k in WORN: z=out['on']; out['whole']=cv2.resize(z,(W,H),interpolation=cv2.INTER_CUBIC); out['close']=out['whole']; m.update(worn=1,box=[0,0,1,1],car=1.25,cedge='lrtb')
    for n,i in out.items(): cv2.imwrite(f'tile/{k}-{n}.png',i)
    json.dump(m,open(f'tile/{k}.json','w')); return k
if __name__=='__main__':
    from multiprocessing import Pool
    os.makedirs('tile',exist_ok=True)
    with Pool(int(os.environ.get('N',3))) as P: print(len(P.map(one,sys.argv[1:] or O,chunksize=4)))
