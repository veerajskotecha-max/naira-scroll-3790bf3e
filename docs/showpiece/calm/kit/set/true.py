"""The shop's photos show some bands thicker than they are. Here each band is set again at the width the shop states, out of its own photographed stones: smaller, and as many more of them as
fit, every stone from the place on the band where it stands (so the light on it stays right); the skin beside the band closes up to it. Nothing is drawn.
   PYTHONPATH=py python3 set/true.py [keys]      hi/true_<key>.jpg  cut/<key>-true-mask.png"""
import sys, os, json; sys.path.insert(0,'py'); sys.path.insert(0,'set')
import numpy as np, cv2
from PIL import Image
from band import Band
B='baguette-bracelet'
# the joints between the stones, along the band in dots of the photo: where each is at the upper edge and at the lower one
GOLD=([-172,-167,-160.5,-152,-140.5,-124.2,-104.6,-83,-57,-30.7,-3.3,24.5,52.5,79.3,104.2,126.4,144,156,165,172.5],[-179.5,-174.5,-166,-157.5,-145.3,-126.2,-107.5,-84.3,-57.3,-30,-2.4,25.2,53.4,80.6,107,131,149.5,163,173,182])
SILVER=([-171.5,-166,-159.5,-151,-139.5,-123.2,-104,-82.8,-57.8,-31.3,-4.2,22.8,50.2,77.2,102.2,124.4,142,154,163.5,171.5],[-179.5,-173.5,-165,-156.5,-144.3,-125.5,-107,-83.9,-58.3,-31.3,-4,23,50.6,77.8,105.6,129.4,147.5,161,171.5,181])
CARRE=[-194.7,-180,-157.2,-127.6,-92.7,-54,-12.4,30,72,111.5,146,170.7,188,195]
RIBS=[-203,-200,-196.5,-193,-189,-185,-181,-176.5,-172,-167.5,-162.5,-156.8,-150.8,-143,-134,-128.5]                                                  # left of the knot
RIBS2=[25,36,48.6,61.4,73.4,86.1,97.3,109,120,131,141.7,151.8,161.2,169.9,177.4,183.8,189.5,194,198.3,201.3,203.7]       # right of it
# along, across: how much smaller; knot: a part that stays one piece (from, to, its half height)
SET={**{k:dict(f=f'hi/full_{n}__her.jpg',m=f'cut/{k}-her-mask.png',top=GOLD[0],bot=GOLD[1],along=.75,across=.75) for k,n in dict(navy=f'navy-{B}',rouge=f'rouge-{B}',pink=f'pink-{B}',amethyst=f'amethyst-{B}',noir=f'noir-{B}',crystal=f'crystal-{B}').items()},
 'silver':dict(f=f'hi/full_crystal-{B}-silver__her.jpg',m='cut/silver-her-mask.png',top=SILVER[0],bot=SILVER[1],along=.75,across=.75),
 'emerald-carre-bracelet':dict(top=CARRE,bot=CARRE,along=.80,across=.90),
 # the Molten bangle is made by set/plates.py
 'kiss-knot-bangle':dict(top=RIBS+RIBS2,bot=RIBS+RIBS2,along=.65,across=.65,knot=(15,46.))}
def lay(j,t,knot=None):
    """the new joints, and for every new stone the photographed one it is made of. j: the photographed joints (middle of the band)"""
    n=len(j)-1; c=(j[1:]+j[:-1])/2; p=np.diff(j); free=[i for i in range(n) if knot is None or i!=knot]; pitch=lambda u: np.interp(u,c[free],p[free])
    if knot is None: m=int(np.argmin(np.abs(c))); a,b=c[m]-p[m]*t/2,c[m]+p[m]*t/2
    else: m=knot; a,b=c[m]-p[m]*t/2,c[m]+p[m]*t/2
    def side(u,end,way):
        q=[u]
        while (end-q[-1])*way>.55*t*pitch(q[-1]): q.append(q[-1]+way*t*pitch(q[-1]+way*t*pitch(q[-1])/2))
        q=np.array(q); return u+(q-u)*(end-u)/(q[-1]-u) if len(q)>1 else np.array([u,end])   # the last joint is the band's own end
    L=side(a,j[0],-1)[::-1]; R=side(b,j[-1],1); J=np.concatenate([L,R]); src=[]
    for i in range(len(J)-1):
        if i==len(L)-1: src.append(m); continue
        x=(J[i]+J[i+1])/2; src.append(min(free,key=lambda k: abs(c[k]-x)))
    return J,src,len(L)-1
def make(k,q=None,see=None):
    q=q or SET[k]; f=q.get('f') or f'hi/full_{k}-worn.jpg'; I=np.asarray(Image.open(f).convert('RGB')); h,w=I.shape[:2]
    M=np.asarray(Image.open(q.get('m') or f'cut/{k}-mask.png').convert('L').resize((w,h),Image.LANCZOS)); b=Band(M.astype(np.float32)/255); H=b.half
    tu,tv=q['along'],q['across']; top,bot=np.array(q['top'],float),np.array(q['bot'],float); mid=(top+bot)/2; lean=(bot-top)/33.; knot,tall=q.get('knot',(None,0)); J,src,m=lay(mid,tu,knot) if tu<1 else (mid,[0],0)
    leaning=lambda u: np.interp(u,mid,lean); JL=leaning(J)
    ys,xs=np.where(M>40); r=int(3.6*max(H,tall/1.6)); x0,x1,y0,y1=max(0,xs.min()-r),min(w,xs.max()+r),max(0,ys.min()-r),min(h,ys.max()+r); z=2
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X,Y)
    # across the band: smaller up to its edge, then the skin comes along, less and less
    e=1.07*H; high=np.full(u.shape,e)
    if knot is not None: a,c=J[m],J[m+1]; high=e+(tall-e)*np.clip(1-np.maximum(np.maximum(a-u,u-c),0)/1.5,0,1)
    far=np.maximum(3.3*H,high*1.9); av=np.abs(v); near=high*tv; g=np.where(av<near,av/tv,high+(av-near)*(far-high)/(far-near)); g=np.where(av>far,av,g)
    soft=np.clip((np.maximum(b.from_-u,u-b.to)-14)/70,0,1); g=g*(1-soft)+av*soft                  # and beyond its ends all is as it was
    vs=np.sign(v)*g
    # along the band: which new stone, and the same place on the photographed one
    n=len(J)-1; us=u.copy(); inside=np.zeros(u.shape,bool)
    for i in range(n):
        a,c=J[i]+JL[i]*v,J[i+1]+JL[i+1]*v; on=(u>=a)&(u<c); s=src[i]
        A,C=mid[s]+lean[s]*vs,mid[s+1]+lean[s+1]*vs; us=np.where(on,A+(u-a)/np.maximum(c-a,1e-6)*(C-A),us); inside|=on
    cut=lambda U,V: b.xy(U,V)
    beside=u
    if knot is not None:                                                                       # where the larger knot lay there is none now: the skin beside it is drawn over there
        a,c,A,C=J[m],J[m+1],mid[knot]-3,mid[knot+1]+3; l,r2=max(A-75,b.from_+36),min(C+75,b.to-36)
        there=np.where(u<=a,np.where(u>l,A+(u-a)*(A-l)/(a-l),u),np.where(u>=c,np.where(u<r2,C+(u-c)*(r2-C)/(r2-c),u),mid[knot]+(u-a)/(c-a)*(mid[knot+1]-mid[knot])))
        k1=np.clip((np.abs(vs)-tall-9)/70,0,1); k1=k1*k1*(3-2*k1); beside=there*(1-k1)+u*k1
    xa,ya=cut(beside,vs); xb,yb=cut(us,vs)
    on=np.where(inside&(tu<1),np.clip((near*1.10-av)/(near*.06),0,1),0)[...,None].astype(np.float32)     # just beyond its edge the skin is as it was
    def through(P):
        P=P.astype(np.float32); s=lambda x,y: cv2.remap(P,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(*u.shape,-1)
        o=s(xa,ya)*(1-on)+s(xb,yb)*on; return cv2.resize(o,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).reshape(y1-y0,x1-x0,-1).clip(0,255)
    out=I.copy(); out[y0:y1,x0:x1]=through(I).round().astype(np.uint8); mask=M.copy(); mask[y0:y1,x0:x1]=through(M)[...,0].round().astype(np.uint8)
    # the same for the photo of her as it stands on the page
    on_=f'keep/v7/p/{k}-on.webp'
    if os.path.exists(on_) and k not in ('navy','rouge','pink','amethyst','noir','crystal','silver'):                 # (the baguettes' own photo there has the right size)
        O=Image.open(on_).convert('RGB'); P=np.asarray(O.resize((w,h),Image.LANCZOS)).copy(); P[y0:y1,x0:x1]=through(P).round().astype(np.uint8); N=Image.fromarray(P).resize(O.size,Image.LANCZOS); r=O.width/w
        box=[int(np.ceil((x0+4)*r)),int(np.ceil((y0+4)*r)),int((x1-4)*r),int((y1-4)*r)]; O.paste(N.crop(box),box[:2]); O.save(f'app3/public/p/{k}-on.webp','WEBP',quality=88,method=6)
    # the window's own edge is untouched, or nearly: checked
    ring=np.ones((y1-y0,x1-x0),bool); ring[3:-3,3:-3]=False; d=np.abs(out[y0:y1,x0:x1].astype(int)-I[y0:y1,x0:x1].astype(int))[ring].max()
    Image.fromarray(out).save(f'hi/true_{k}.jpg',quality=96,subsampling=0); Image.fromarray(mask).save(f'cut/{k}-true-mask.png')
    B2=Band(mask.astype(np.float32)/255); return k,f'{len(mid)-1} stones in sight before, {n} now; band {2*H:.1f} dots before, {2*B2.half:.1f} now; edge of the window {d}'
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for k,s in ex.map(make,sys.argv[1:] or list(SET)): print(k,'|',s)
