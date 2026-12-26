"""The whole piece on its block, the way the shop photographed it, with wall and block painted in the page's own colour: python3 stand.py [keys]
   A word can stand between the two: behind it the set, before it the piece, cut out of the same photo at the same spot.
   The set is what ground.py makes of the close-up, here made of the still photo. The shadow the piece throws stays on the block.
   ->  app2/public/p/<key>-stand.webp  the set, without the piece;  <key>-piece.webp  the piece alone;  stand.json  where both lie, in widths of the photo"""
import sys, json, os; sys.path.insert(0,'py')
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
from fields import FIELD, LIGHT
from ground import lin, srgb, hexa, smooth, blur, fill, Y, WARM
from jewel import clean, even
from mauve import mauve
from whole import src, FAM, OUT, PALE
W=1288
# the wide light, the grain, what is lighter and what is darker than the set's usual light
HOW={'*':(1.5,1.7,1.25,1.0),'pearl-legacy-necklace':(1.0,1.0,.5,1.1),'monochrome-enamel-hoops':(1.0,1.1,.4,1.2)}
# how far the wall goes on above the photo's upper edge, for the word that stands there
OVER=.34
# a photo joined from upright strips: each a shade of its own
STRIPS={'two-tone-heart-snake-chain'}
def even_strips(L,ok):
    """where a strip ends the light jumps in every row at once; what a room does to the light comes slowly. The jumps go"""
    n=9; d=np.zeros(L.shape[1],np.float32); S=cv2.GaussianBlur(L,(0,0),2.2)
    for x in range(n,L.shape[1]-n):
        g=(ok[:,x-n]>0)&(ok[:,x+n]>0); d[x]=np.median((S[:,x+n]-S[:,x-n])[g])/(2*n) if g.sum()>60 else 0
    slow=nd.median_filter(d,121); return L-np.cumsum(d-slow)[None]
def cut(k,rgb,m,w,h):
    a=m.copy()
    def area(polys):
        c=np.zeros((h,w),np.uint8); [cv2.fillPoly(c,[np.array([(x*w,y*h) for x,y in q],np.int32)],1) for q in polys]; return c
    if k in OUT: a=a*(1-area(OUT[k]))
    if k in PALE:
        c=area(PALE[k]); hsv=cv2.cvtColor(cv2.GaussianBlur(rgb,(0,0),1.4).astype(np.uint8),cv2.COLOR_RGB2HSV); pale=((hsv[...,1]<92)&(hsv[...,2]>150)&(c>0)).astype(np.uint8)
        pale=cv2.morphologyEx(pale,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); l2,k2=nd.label(pale); big=nd.sum(pale,l2,range(1,k2+1)) if k2 else []
        pale=np.isin(l2,[i+1 for i,v in enumerate(big) if v>400]); a=a*(1-cv2.GaussianBlur(nd.binary_dilation(pale,iterations=3).astype(np.float32),(0,0),1))
    lab,n=nd.label(a>.5)
    if n>1: size=nd.sum(np.ones_like(a),lab,range(1,n+1)); a=a*nd.binary_dilation(np.isin(lab,[i+1 for i,v in enumerate(size) if v>size.max()*.012]),iterations=4)
    return clean(rgb,a)
def stands(a,box,w):
    """how near the photo comes, in widths of the screen, and how deep behind the piece a word may stand: no letter, wherever it falls, loses more than two fifths (a date: a quarter)"""
    x0,y0,x1,y1=box; z=float(np.clip(min(.76/(x1-x0),.92/(y1-y0)),1,1.75)); S=390; A=cv2.resize(a[round(y0*w):round(y1*w),round(x0*w):round(x1*w)],(max(1,round((x1-x0)*z*S)),max(1,round((y1-y0)*z*S))),interpolation=cv2.INTER_AREA)
    left=round(S/2-A.shape[1]/2); P=np.zeros((A.shape[0]+200,S),np.float32); P[200:,left:left+A.shape[1]]=A; I=cv2.integral((P>.4).astype(np.float32)); r={}
    for name,cap,most in (('long',57,.27),('short',74,.40)):
        best=0; win=round(cap*.8)
        for b in range(200,min(P.shape[0],200+round(cap*1.25))):
            c=(I[b,14+win:377]-I[b-cap,14+win:377]-I[b,14:377-win]+I[b-cap,14:377-win])/(win*cap)
            if c.max()>most: break
            best=b-200
        r[name]=round(best/S,4)
    return round(z,3),r
def make(k):
    f,g=src(k); im=Image.open(f).convert('RGB'); im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS) if im.width!=W else im
    rgb=mauve(even(np.asarray(im).astype(np.float32),k if k not in FAM else ''),k); h,w=rgb.shape[:2]
    m=np.asarray(Image.open(g).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    C,a=cut(k,rgb,m,w,h); ys,xs=np.where(a>.03); x0,y0,x1,y1=max(0,xs.min()-2),max(0,ys.min()-2),min(w,xs.max()+3),min(h,ys.max()+3)
    o=Image.fromarray(np.dstack([C,a*255]).round().clip(0,255).astype(np.uint8)[y0:y1,x0:x1],'RGBA'); f1=f'app2/public/p/{k}-piece.webp'; o.save(f1,'WEBP',quality=84,alpha_quality=88,method=5)
    y=(lin(rgb/255)@Y).astype(np.float32); ok=1-cv2.dilate((np.maximum(m,a)>.03).astype(np.float32),np.ones((9,9)))
    t=round(OVER*w); pad=lambda q,**o:np.pad(q,((t,0),(0,0)),**o)
    v=fill(y,ok); soft=cv2.GaussianBlur(ok,(0,0),2.5)*ok; v=y*soft+v*(1-soft)
    L=np.log(np.maximum(v,.004)); L=even_strips(L,ok).astype(np.float32) if k in STRIPS else L; base=blur(L,w*.010); fine=(L-base)*ok
    # above the photo the wall's light goes on as it was at the edge, and its grain is turned over
    top=np.median(base[:max(4,h//60)],0); top=cv2.GaussianBlur(top[None].astype(np.float32),(0,0),w*.05)[0]; up=np.repeat(top[None],t,0); base=np.vstack([up,base]); base[:t+round(.03*w)]=cv2.GaussianBlur(base,(0,0),w*.012)[:t+round(.03*w)]
    grain=np.clip(np.pad(fine,((t,0),(0,0)),mode='symmetric')[:t],-.07,.07)*.7; fine=np.vstack([grain,fine])
    low,high,hi,lo=HOW.get(k,HOW['*']); ref=np.quantile(base[t:][ok>0],.42); d=base-ref; d=np.where(d>0,d*hi,d*lo)
    e=np.exp(np.clip(d*low,-2.4,1.2)+np.clip(fine,-.6,.45)*high); F=hexa(FIELD[k])
    T=srgb(lin(F)[None,None]*e[...,None]**np.array(WARM.get(k,(1,1,1)),np.float32)); H=T.shape[0]
    yy=np.arange(H,dtype=np.float32)[:,None]/w; xx=np.arange(w,dtype=np.float32)[None]/w; q=smooth(yy,0,.16)*smooth(H/w-yy,0,.30)
    T=np.clip(T,0,1)*q[...,None]+F*(1-q[...,None]); out=1100; o=cv2.resize(T.astype(np.float32),(out,round(H*out/w)),interpolation=cv2.INTER_AREA); o+=np.random.default_rng(7).normal(0,.0035,o.shape[:2]+(1,))
    f2=f'app2/public/p/{k}-stand.webp'; Image.fromarray((np.clip(o,0,1)*255).round().astype(np.uint8)).save(f2,'WEBP',quality=80,method=5)
    box=[round(float(z),4) for z in (x0/w,y0/w,x1/w,y1/w)]; near,deep=stands(a,box,w)
    return k,dict(set=f'p/{k}-stand.webp',cut=f'p/{k}-piece.webp',over=round(t/w,4),ar=round(h/w,4),box=box,near=near,deep=deep),os.path.getsize(f1)//1024,os.path.getsize(f2)//1024,[round(float(z),2) for z in np.quantile(e,(.02,.5,.98))]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ks=sys.argv[1:] or [p['key'] for p in json.load(open('app2/src/colour.json')) if 'jewel' in p]; S=json.load(open('stand.json')) if os.path.exists('stand.json') else {}; n=0
    with ProcessPoolExecutor(3) as ex:
        for k,r,a,b,e in ex.map(make,ks): S[k]=r; n+=a+b; print(k,r['near'],r['deep'],a,b,'KB',e,flush=True)
    json.dump(S,open('stand.json','w'),indent=0); print(n,'KB in all')
