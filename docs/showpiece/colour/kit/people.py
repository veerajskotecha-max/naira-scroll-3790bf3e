"""Every worn photo as three layers on nothing: her (without the wall), and the jewel alone. python3 people.py [keys]
   app2/public/p/<key>-on.webp   her, cut out          app2/public/p/<key>-gem.webp   the jewel she wears, cropped
   app2/public/p/<key>-duo.webp  her in the one colour of the stone (the photo's light over the page's colour), the jewel in its own
   Measures go to people.json. The photos keep one white balance: each is moved part of the way to the skin tone they share."""
import sys, os, json; sys.path.insert(0,'py')
from fields import FIELD, LIGHT
from warm import plain, shine, dress, SATIN
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
F='baguette-bracelet'; W=1160
FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
P=json.load(open('app2/src/pieces.json')); KEYS=[p['key'] for p in P if p['key'] in FIELD]
def source(k):
    if k in FAM: return f'hi/full_{FAM[k]}__wrist.jpg','seg/her-navy.png'
    return ('chain/toggle-link-chain-1.jpg.img' if k=='toggle-link-chain' else f'hi/full_{k}-worn.jpg'),f'seg/her-{k}.png'
def blur(x,s):
    if s<=6: return cv2.GaussianBlur(x,(0,0),s)
    k=max(1,int(s/4)); h,w=x.shape[:2]; y=cv2.resize(x,(max(8,w//k),max(8,h//k)),interpolation=cv2.INTER_AREA); y=cv2.GaussianBlur(y,(0,0),s/k); return cv2.resize(y,(w,h),interpolation=cv2.INTER_LINEAR)
def spread(I,w,scales,gain):
    """the colours of the places marked w, carried on over the rest"""
    E=K=None
    for s in scales:
        d=blur(w,s); e=np.dstack([blur(I[...,c]*w,s) for c in range(3)])/np.maximum(d,1e-5)[...,None]; k=np.clip(d*gain,0,1)[...,None]
        if E is None: E,K=e,k
        else: E=E*K+e*(1-K); K=np.clip(K+k*(1-K),0,1)
    return E
def lift(I,a):
    a=np.clip((a-.04)/.92,0,1); wall=cv2.erode((a<.01).astype(np.float32),np.ones((5,5))); B=spread(I,wall,(6,18,50,140,400),12)
    S=spread(I,(a>.985).astype(np.float32),(3,9,27,80),8); A=a[...,None]; G=np.clip((I-(1-A)*B)/np.maximum(A,.05),0,1)
    t=np.clip((A-.15)/.6,0,1); G=G*t+np.minimum(S,I)*(1-t); return np.where(A>.985,I,np.minimum(G,np.maximum(I,S))),a
def rim(G,a,wide=3.2):
    """the last few dots before the wall never lighter than what lies just inside them: no line of the wall's light along a shoulder"""
    d=nd.distance_transform_edt(a>.5); inner=spread(G,((d>wide+1)&(d<wide+9)).astype(np.float32),(2.2,5,14),10); y=np.array([.2126,.7152,.0722],np.float32)
    over=np.clip(((G@y)-(inner@y))/.05,0,1)*np.clip((wide+1-d)/1.4,0,1)*(a>.02)
    return G*(1-over[...,None])+np.minimum(G,inner)*over[...,None]
def skin(I,a):
    L=cv2.cvtColor(I.astype(np.float32),cv2.COLOR_RGB2LAB); m=(a>.98)&(L[...,0]>38)&(L[...,0]<86)&(L[...,1]>6)&(L[...,1]<32)&(L[...,2]>8)&(L[...,2]<42); m=nd.binary_erosion(m,iterations=2); return [float(np.median(L[...,c][m])) for c in range(3)]
def grade(I,tone,to,by=(.45,.75,.75)):
    L=cv2.cvtColor(I.astype(np.float32),cv2.COLOR_RGB2LAB)
    for c in range(3):
        d=(to[c]-tone[c])*by[c]; L[...,c]+=d*(np.clip(L[...,0]/60,0,1) if c else np.sin(np.pi*np.clip(L[...,0]/100,0,1)))
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)
def on_her(I):
    """the pink stones, and only where the bracelet is: rose, as in its own still photo"""
    from mauve import rose
    g=np.asarray(Image.open('cut/pink-mask.png').convert('L').resize((I.shape[1],I.shape[0]),Image.LANCZOS)).astype(np.float32)/255 if os.path.exists('cut/pink-mask.png') else np.ones(I.shape[:2],np.float32)
    g=cv2.GaussianBlur(cv2.dilate(g,np.ones((5,5))),(0,0),1.5)[...,None]; return I*(1-g)+rose(I)*g
def load(k):
    f,m=source(k); im=Image.open(f).convert('RGB'); w=min(W,im.width); h=round(im.height*w/im.width)
    I=np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)
    if k=='pink': I=on_her(I)
    return I/255,np.asarray(Image.open(m).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
def tone(k): I,a=load(k); return k,skin(I,a)
# pieces whose cut-out kept some of her skin, inside an opening or beside the metal
BARE={'baguette-tennis-necklace','duo-link-necklace'}
ONLY=os.environ.get('ONLY')=='duo'   # writes only the picture in one colour
def opened(m,k):
    """the openings of a piece, marked by hand (openings.json, shares of the photo)"""
    q=json.load(open('openings.json')).get(k)
    if not q: return m
    h,w=m.shape; z=4; ys,xs=np.where(m>.03); y0,y1,x0,x1=max(0,ys.min()-8),min(h,ys.max()+8),max(0,xs.min()-8),min(w,xs.max()+8); c=np.zeros(((y1-y0)*z,(x1-x0)*z),np.uint8)
    [cv2.fillPoly(c,[np.array([((x*w-x0)*z,(y*h-y0)*z) for x,y in p],np.int32)],255) for p in q]
    c=cv2.resize(cv2.GaussianBlur(c,(0,0),2.2),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).astype(np.float32)/255; r=m.copy(); r[y0:y1,x0:x1]*=1-c; return r
def bare(m,G,near=26):
    """takes the skin out of a jewel's cut-out: smooth, and of the colour her skin has right beside it"""
    L=cv2.cvtColor(G.astype(np.float32),cv2.COLOR_RGB2LAB); d=nd.distance_transform_edt(m<.05); ring=((d>5)&(d<near)).astype(np.float32); ys,xs=np.where(m>.03); y0,y1,x0,x1=max(0,ys.min()-60),ys.max()+60,max(0,xs.min()-60),xs.max()+60
    s=(slice(y0,y1),slice(x0,x1)); l=L[s]; ref=spread(l,ring[s],(8,20,60),6); S=cv2.GaussianBlur(l,(0,0),1.0); mean=cv2.blur(l[...,0],(5,5)); dev=np.sqrt(np.maximum(cv2.blur(l[...,0]**2,(5,5))-mean**2,0))
    hue=np.degrees(np.arctan2(S[...,2],np.maximum(S[...,1],.1))); was=np.degrees(np.arctan2(ref[...,2],np.maximum(ref[...,1],.1))); c=np.hypot(S[...,1],S[...,2]); cr=np.hypot(ref[...,1],ref[...,2])
    like=(np.abs(hue-was)<11)&(c>cr*.62)&(c<cr*1.5)&(np.abs(S[...,0]-ref[...,0])<30)&(dev<5.2)&(S[...,1]>7)&(m[s]>.05)
    like=cv2.morphologyEx(like.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4))); lab,n=nd.label(like)
    if n: size=nd.sum(like,lab,range(1,n+1)); like=np.isin(lab,[i+1 for i,v in enumerate(size) if v>16])
    out=cv2.GaussianBlur(nd.binary_dilation(like>0,iterations=2).astype(np.float32),(0,0),.9); r=m.copy(); r[s]=m[s]*(1-np.clip(out*1.15,0,1)); return r
# ---- the jewel she wears, on its own: no skin beside it, and its whites white (set/tidy.py shows both side by side)
SKIN={'pearl-legacy-necklace':(64,17,24),'two-tone-heart-snake-chain':(63,18,26)}
# where the rule does not hold: gold and polished silver have her skin's colour in them. Shares of the jewel's own box
SAFE={'pearl-legacy-necklace':[(.37,.66,.555,.84)],'two-tone-heart-snake-chain':[(.09,.60,1,1),(.5,0,1,1)]}
TRUE={'monochrome-enamel-hoops':(12,11,36),'pearl-double-halo-studs':(11,13,46),'pearl-legacy-necklace':(4,4,26),'petite-bow-studs':(14,16,80)}
CUT={'pearl-legacy-necklace'}                                                    # cut out pearl by pearl (r7/pearlcut.py): nothing of her is left in it
DARK={'pearl-legacy-necklace':26,'two-tone-heart-snake-chain':24}
def lab(x): return cv2.cvtColor(np.clip(x,0,1).astype(np.float32),cv2.COLOR_RGB2LAB)
def noskin(m,rgb,k):
    if k not in SKIN or k in CUT: return m
    h0,c0,c1=SKIN[k]; L=lab(cv2.GaussianBlur(rgb/255,(0,0),.7)); hue=np.degrees(np.arctan2(L[...,2],np.maximum(L[...,1],.01))); c=np.hypot(L[...,1],L[...,2])
    s=np.clip((c-c0)/(c1-c0),0,1)*np.clip((h0+4-hue)/8,0,1)*(L[...,1]>1)
    if k.startswith('pearl'): s*=np.clip((82-L[...,0])/10,0,1)              # a pearl's own warm light is not skin
    ys,xs=np.where(m>.03); X,Y,W_,H_=xs.min(),ys.min(),np.ptp(xs),np.ptp(ys)
    for x0,y0,x1,y1 in SAFE.get(k,[]): s[round(Y+y0*H_):round(Y+y1*H_)+1,round(X+x0*W_):round(X+x1*W_)+1]=0
    if k in DARK:                                                              # and a little of her hair at its ends
        e=np.clip((DARK[k]-L[...,0])/8,0,1); e[round(Y+.25*H_):]=0; s=np.maximum(s,e)
    s=cv2.GaussianBlur(cv2.morphologyEx(s.astype(np.float32),cv2.MORPH_DILATE,np.ones((3,3))),(0,0),.7); r=m*(1-np.clip(s*1.2,0,1))
    lb,n=nd.label(r>.35); size=nd.sum(r>.35,lb,range(1,n+1)); keep=np.isin(lb,[i+1 for i,v in enumerate(size) if v>max(24,.004*max(size))]); return r*np.maximum(cv2.GaussianBlur(cv2.dilate(keep.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.8),0)
def true(rgb,k):
    if k not in TRUE: return rgb
    a,b,lim=TRUE[k]; L=lab(rgb/255); w=np.clip((lim-np.hypot(L[...,1],L[...,2]))/12,0,1)*np.clip(L[...,0]/30,0,1)
    for c,by in ((1,a),(2,b)): L[...,c]-=np.minimum(by,np.maximum(L[...,c],0)*.86)*w
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
def make(a_):
    k,t,to=a_; I,a=load(k); h,w=a.shape; raw=I; I=grade(I,t,to); G,a=lift(I,a); G=rim(G,a)
    im=Image.fromarray((np.dstack([G,a])*255).round().clip(0,255).astype(np.uint8),'RGBA'); f=f'app2/public/p/{k}-on.webp'; ONLY or im.save(f,'WEBP',quality=80,alpha_quality=80,method=5)
    d=dict(src=f'p/{k}-on.webp',ar=round(h/w,4),kb=os.path.getsize(f)//1024)
    b=np.array([int(FIELD[k][i:i+2],16) for i in (1,3,5)],np.float32)/255; g=plain(G); D=np.where(g<=.5,2*b*g,1-2*(1-b)*(1-g)); t=np.clip((g-.5)/.3,0,1); D=D*(1-t*(1-shine(b)))
    if k in LIGHT:                                                                # on a light page her light goes from ink to paper, with nothing burnt out on the way
        l=(G@np.array([.2126,.7152,.0722],np.float32)); l=l*(1-SATIN*dress(G)[...,0]); lo,hi=np.percentile(l[a>.98],(1,99.2)); u=np.clip((l-lo)/(hi-lo),0,1)[...,None]; u=u**.8; D=np.array([.09,.08,.075],np.float32)*(1-u)+b*.985*u
    one,A=D,a
    g=f'cut/{k}-mask.png'
    if os.path.exists(g):
        from jewel import clean, even, WORN
        m=np.asarray(Image.open(g).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; m=noskin(bare(m,G) if k in BARE else opened(m,k),raw*255,k); C,m=clean(true(even(raw*255,k,WORN),k),m,(.42,.92)); ys,xs=np.where(m>.03); p=6; x0,y0,x1,y1=max(0,xs.min()-p),max(0,ys.min()-p),min(w,xs.max()+p),min(h,ys.max()+p)
        o=Image.fromarray(np.dstack([C,m*255]).round().clip(0,255).astype(np.uint8)[y0:y1,x0:x1],'RGBA'); q=f'app2/public/p/{k}-gem.webp'; ONLY or o.save(q,'WEBP',quality=86,alpha_quality=90,method=5)
        J=np.clip(clean(true(even((G*255).astype(np.float32),k,WORN),k),m,(.0,1.))[0]/255,0,1); t=np.clip((m-.30)/.62,0,1)[...,None]; one=D*(1-t)+J*t; A=np.maximum(a,t[...,0])
        d['gem']=dict(src=f'p/{k}-gem.webp',box=[round(float(v),4) for v in (x0/w,y0/h,x1/w,y1/h)]); d['kb']+=os.path.getsize(q)//1024
    o=Image.fromarray((np.dstack([one,A])*255).round().clip(0,255).astype(np.uint8),'RGBA').resize((800,round(800*h/w)),Image.LANCZOS); q=f'app2/public/p/{k}-duo.webp'; o.save(q,'WEBP',quality=78,alpha_quality=80,method=5); d['duo']=f'p/{k}-duo.webp'; d['dkb']=os.path.getsize(q)//1024
    return k,d
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ks=[k for k in (sys.argv[1:] or KEYS) if os.path.exists(source(k)[1])]; D=json.load(open('people.json')) if os.path.exists('people.json') else {}; T=json.load(open('skin.json')) if os.path.exists('skin.json') else {}
    with ProcessPoolExecutor(3) as ex:
        for k,t in ex.map(tone,[k for k in ks if k not in T]): T[k]=t
        json.dump(T,open('skin.json','w')); to=TO=json.load(open('skin-to.json')) if os.path.exists('skin-to.json') else [float(np.median([t[c] for t in T.values()])) for c in range(3)]
        for k,d in ex.map(make,[(k,T[k],to) for k in ks]): D[k]=d; print(k,[round(v) for v in T[k]],d['kb'],d['dkb'],'KB','gem' in d)
    print('to',[round(v,1) for v in to]); json.dump(D,open('people.json','w'),indent=0)
