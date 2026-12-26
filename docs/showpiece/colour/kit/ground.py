"""The set every piece was photographed on, painted in the page's own colour: python3 ground.py [keys]
   The photo's plaster is one paint in one light, so what differs in it is light alone: the sun on the block, its edges, its grain. That light on the
   page's colour gives the same set in that colour. The shadow the jewel throws travels with the jewel (jewel.py) and is taken out of here, or it would fall twice.
   Beyond the photo's borders the light goes on as it was at the border, and the plaster's own grain is mirrored outwards.
   How much of it is needed is measured on real screen sizes (poses.cjs -> poses.json).   ->  app2/public/p/<key>-ground.webp and ground.json (where it lies on the photo)"""
import sys, json, os; sys.path.insert(0,'py')
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
from fields import FIELD, LIGHT
from jewel import SRC, DROP, UNSHADE, FLOOR, CALM, MEND, even, shadow
from mauve import mauve
Y=np.array([.2126,.7152,.0722],np.float32)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-7)**(1/2.4)-.055)
hexa=lambda x:np.array([int(x[i:i+2],16) for i in (1,3,5)],np.float32)/255
smooth=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
W=1288
def blur(x,s):
    k=max(1,int(s/5)); h,w=x.shape[:2]
    if k==1: return cv2.GaussianBlur(x,(0,0),s)
    y=cv2.resize(x,(max(8,w//k),max(8,h//k)),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(y,(0,0),s/k),(w,h),interpolation=cv2.INTER_LINEAR)
def fill(v,ok):
    """what is not plaster takes the light of the plaster round it: near places first, then farther ones"""
    d,(iy,ix)=nd.distance_transform_edt(ok<.5,return_indices=True); near=cv2.GaussianBlur(v[iy,ix].astype(np.float32),(0,0),3); t=np.clip(d/26,0,1); t=t*t*(3-2*t)
    return near*(1-t)+wide(v,ok)*t
def wide(v,ok):
    E=K=None
    for s in (4,10,26,70,180,420):
        d=blur(ok,s); e=blur(v*ok,s)/np.maximum(d,1e-5); k=np.clip(d*6,0,1)
        if E is None: E,K=e,k
        else: E=E*K+e*(1-K); K=np.clip(K+k*(1-K),0,1)
    return E
# how strongly the photo's sun, shade and grain show on each colour: the wide light, the grain, then what is lighter and what is darker than the set's usual light
HOW={'*':(1.5,1.7,1.25,1.0),'bold-dome-huggies':(1.6,2.2,3.4,1.0),'noir':(1.6,2.0,3.2,1.0),'silver':(1.6,2.0,2.8,1.0),'bold-nocturne-drops':(1.6,2.0,2.8,1.0),'navy':(1.7,2.0,1.9,1.0),
 'pearl-legacy-necklace':(1.05,1.1,.55,1.15),'monochrome-enamel-hoops':(1.1,1.2,.45,1.3)}
# plaster lit by the sun lends its own warmth to its shade: how the light falls off in red, green and blue, measured on the photo
WARM={'pearl-legacy-necklace':(.80,1.06,1.33)}
def make(k,floor=False):
    src,seg=SRC[k]; im=Image.open(src).convert('RGB'); im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS) if im.width!=W else im
    rgb=mauve(even(np.asarray(im).astype(np.float32),k),k); h,w=rgb.shape[:2]
    def area(polys):
        c=np.zeros((h,w),np.uint8); [cv2.fillPoly(c,[np.array([(px*w,py*h) for px,py in q],np.int32)],1) for q in polys]; return c.astype(np.float32)
    m=np.asarray(Image.open(f'seg/{seg}.png').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    s=np.asarray(Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    s=np.where(m<.02,s[...,3],0); s=cv2.GaussianBlur(np.maximum(s,fill(s,(m<.02).astype(np.float32))*(m>=.02)),(0,0),3)
    y=(lin(rgb/255)@Y).astype(np.float32)
    off=cv2.dilate(np.maximum((m>.03).astype(np.float32),area(DROP[k]) if k in DROP else 0),np.ones((9,9))); ok=1-off
    P=json.load(open('poses.json'))[k]; x0,x1=min(p['x'][0] for p in P)-.05,max(p['x'][1] for p in P)+.05; y0,y1=min(p['y'][0] for p in P)-.02,max(p['y'][1] for p in P)+.02
    if k=='kiss-knot-bangle': x0=0                                                    # the camera goes through at the far left of this photo
    if floor: x0,x1,y0,y1=0,1,0,1                                                      # the whole photo, for the walk along the bracelet
    l,r,t,b=[max(0,round(v)) for v in (-x0*w,(x1-1)*w,-y0*h,(y1-1)*h)]
    pad=lambda a,**q:np.pad(a,((t,b),(l,r)),**q)
    Yp,op=pad(y),pad(ok); f=fill(Yp,op); soft=cv2.GaussianBlur(op,(0,0),2.5)*op; v=Yp*soft+f*(1-soft)
    L=np.log(np.maximum(v,.004)); base=blur(L,w*.012); fine=(L-base)*op
    # the grain where there is no plaster to be seen: beyond the borders the photo's own, turned over
    far=pad(fine[t:t+h,l:l+w],mode='reflect' if max(t,b)<h and max(l,r)<w else 'symmetric'); inside=pad(np.ones((h,w),np.float32)); fine=np.where(inside>0,fine,np.clip(far,-.07,.07)*.7)
    low,high,up,down=HOW.get(k,HOW['*']); ref=np.quantile(base[op>0],.55); d=base-ref; d=np.where(d>0,d*up,d*down)
    e=np.exp(np.clip(d*low,-2.6,1.5)+np.clip(fine,-.6,.45)*high)
    T=srgb(lin(hexa(FIELD[k]))[None,None]*e[...,None]**np.array(WARM.get(k,(1,1,1)),np.float32))/np.maximum(1-.6*pad(s),.35)[...,None]
    X0,X1,Y0,Y1=[round(v) for v in (x0*w+l,x1*w+l,y0*h+t,y1*h+t)]; X0,Y0=max(0,X0),max(0,Y0); T=np.clip(T[Y0:Y1,X0:X1],0,1); H,V=T.shape[:2]
    # at the top, where the header stands, and at the foot it comes to the page's own flat colour
    yy=np.arange(H,dtype=np.float32)[:,None]/H; xx=np.arange(V,dtype=np.float32)[None]/V; a=smooth(yy,.0,.11)*smooth(1-yy,.0,.11)*smooth(np.minimum(xx,1-xx),.0,.03 if not floor else .001)
    T=T*a[...,None]+hexa(FIELD[k])*(1-a[...,None])
    out=min(1100,max(880,V)); o=cv2.resize(T.astype(np.float32),(out,round(H*out/V)),interpolation=cv2.INTER_AREA if out<V else cv2.INTER_CUBIC)
    o+=np.random.default_rng(7).normal(0,.0035,o.shape[:2]+(1,))                          # so a slow change of light has no steps in it
    f=f'app2/public/p/{k}-{"floor" if floor else "ground"}.webp'; Image.fromarray((np.clip(o,0,1)*255).round().astype(np.uint8)).save(f,'WEBP',quality=82,method=5)
    return k,[round(float(q),2) for q in np.quantile(e,(.02,.5,.98))],[round(v,4) for v in ((X0-l)/w,(Y0-t)/h,(X0-l+V)/w,(Y0-t+H)/h)],o.shape[1::-1],os.path.getsize(f)//1024
def under(k): return make(k,True)
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    if sys.argv[1:]==['floor']:
        with ProcessPoolExecutor(3) as ex: [print(*r,'KB') for r in ex.map(under,['navy','rouge','pink','amethyst','noir','crystal','silver'])]
        sys.exit()
    ks=sys.argv[1:] or [k for k in SRC if os.path.exists(f'seg/{SRC[k][1]}.png')]; n=0; G=json.load(open('ground.json')) if os.path.exists('ground.json') else {}
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(make,ks): n+=r[-1]; G[r[0]]=dict(src=f'p/{r[0]}-ground.webp',box=r[2]); print(*r,'KB',flush=True)
    json.dump(G,open('ground.json','w')); print(n,'KB in all')
