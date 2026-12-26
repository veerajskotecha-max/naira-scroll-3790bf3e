"""The jewel alone, from the shop's own close-up: python3 jewel.py [names]
   Takes the model's cut-out (seg/), cleans the rim so no plaster colour is left on it, keeps the photo's OWN shadow (how much darker the
   plaster is beside the jewel than around it) as see-through black, and saves app2/public/p/<name>-jewel.webp + its place in jewel.json.
   Every pixel of the jewel is the photo's own; nothing is drawn."""
import sys, os, json; sys.path.insert(0,'py')
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
from mauve import mauve
F='baguette-bracelet'
SRC={k:(f'hi/full_{h}__macro.jpg','navy-macro') for k,h in dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver').items()}
SRC|={h:(f'hi/full_{h}-macro.jpg',f'{k}-macro') for h,k in {'bold-dome-huggies':'dome','petite-bow-studs':'bow','lilac-papillon-ring':'lilac','emerald-carre-bracelet':'carre','kiss-knot-bangle':'knot','emerald-deco-hoops':'deco','prism-pear-drop-hoops':'prism','monochrome-enamel-hoops':'enamel','bold-nocturne-drops':'nocturne','heart-solitaire-huggies':'heart','two-tone-heart-snake-chain':'twotone','molten-panel-bracelet':'molten','pearl-legacy-necklace':'pearl'}.items()}
# the necklace opens with another of the shop's own photographs: the clasp with the big drop
SRC|={'pearl-legacy-necklace':('hi/pearl-legacy-necklace__macro2.jpg','pearl-macro2'),'emerald-deco-hoops':('hi/emerald-deco-hoops__macro.jpg','deco-macro'),'molten-panel-bracelet':('hi/molten-panel-bracelet__macro.jpg','molten-macro')}
# Parts of a photo that are not wanted: polygons in shares of the photo (the blurred far side of the bracelet, whose end is cut by the frame)
DROP={k:[[(.28,-.01),(1.01,-.01),(1.01,.40),(.86,.36),(.70,.22),(.42,.13),(.28,.06)]] for k in ('navy','rouge','pink','amethyst','noir','crystal','silver')}
# the cardamom pod beside the hoops
POD=[(.09,.50),(.215,.505),(.2285,.516),(.2325,.523),(.2352,.531),(.2362,.5395),(.2338,.5435),(.2335,.550),(.2385,.5565),(.2465,.5598),(.2545,.5618),(.2612,.5632),(.2632,.569),(.2634,.5765),(.2665,.5812),(.277,.5835),(.283,.590),(.281,.598),(.275,.62),(.21,.70),(.09,.70)]
UNSHADE={}
MEND={}
# the strand goes on out of focus: that much of the photo comes along, softly going out
BLAZE={'bold-dome-huggies':[[(.565,.07),(.66,.07),(.675,.10),(.668,.145),(.63,.14),(.565,.105)]]}   # a burnt-out light that would sit behind the letters: back to the gold it lies on
BACK={'kiss-knot-bangle':(.36,.60,(1.0,.86,.72)),'molten-panel-bracelet':('near',.50,(1.0,.84,.66)),
 # the far side of the hoop and its post, down to the rail of the near side
 'emerald-deco-hoops':([(.30,-.1),(1.1,-.1),(1.1,.366),(1.0,.366),(.96,.354),(.93,.3515),(.905,.3525),(.895,.36),(.885,.3685),(.87,.371),(.856,.377),(.845,.3755),(.832,.3745),(.82,.38),(.81,.386),(.78,.392),(.74,.398),(.70,.4035),(.668,.4045),(.66,.402),(.65,.3975),(.638,.398),(.63,.404),(.62,.409),(.565,.408),(.542,.395),(.52,.3975),(.48,.3945),(.42,.382),(.375,.3645),(.35,.3575),(.32,.345),(.30,.325)],.80,(.95,1.0,.98))}   # above that height, or everything beyond the near side as near.json has it, or an outline
# a strand that goes away from the lens: its last pearl drawn by hand (the cut-out loses it in the blur), and how soft its edge is at which height of the photo (shares of the width)
AWAY={'pearl-legacy-necklace':([(0.6618,0.1007),(0.6579,0.1113),(0.6503,0.1207),(0.6394,0.1284),(0.6257,0.1341),(0.6099,0.1373),(0.5928,0.1381),(0.5753,0.1362),(0.5582,0.132),(0.5424,0.1254),(0.5287,0.1169),(0.5178,0.107),(0.5101,0.096),(0.5062,0.0846),(0.5062,0.0733),(0.5101,0.0627),(0.5177,0.0533),(0.5286,0.0456),(0.5423,0.0399),(0.5581,0.0367),(0.5752,0.0359),(0.5927,0.0378),(0.6098,0.042),(0.6256,0.0486),(0.6393,0.0571),(0.6502,0.067),(0.6579,0.078),(0.6618,0.0894)],((.36,0.),(.25,.0035),(.12,.0085),(.0,.0125)),(.56,.21))}
FLOOR={'pearl-legacy-necklace':.06}; CALM={'pearl-legacy-necklace':15}     # its plaster is rough: the crumbs are not part of the shadow
# a shadow on sunlit plaster is brown, not grey: its colour, and how much more of it that needs
SUN={'pearl-legacy-necklace':((80,33,0),1.38)}
# Silver photographed under a warm lamp: how far it is from the same metal in the piece's own still photo (Lab a, b)
CAST={'silver':(5.2,5.4),'petite-bow-studs':(3.6,4.4),'emerald-deco-hoops':(4.4,7.6),'emerald-halo-c-hoops':(3.4,6.6),'pearl-double-halo-studs':(3.2,3.6),'prism-riviere-bracelet':(3.6,5.6)}
COOL={'two-tone-heart-snake-chain':(5.5,5,[(-.1,.139),(.379,.619),(.861,1.1)])}   # how far, how much darker, and from where to where the silver ones lie
# and the same silver on her, where the skin shines into it
WORN={'silver':(3.0,1.4),'petite-bow-studs':(3.8,.6),'emerald-deco-hoops':(2.2,4.4),'emerald-halo-c-hoops':(2.2,5.2),'pearl-double-halo-studs':(5.6,4.2),'prism-riviere-bracelet':(2.2,2.8),'baguette-tennis-necklace':(6.5,6.0)}
def even(rgb,n,by=CAST):
    """only what is nearly without colour is moved: the metal and the clear stones, never a green or a violet one"""
    if n in COOL and by is CAST:                                               # polished silver shows what it lies on: the sand of the photo's set becomes the page's own slate
        L=cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_RGB2LAB); a,b=L[...,1],L[...,2]; x=np.arange(a.shape[1],dtype=np.float32)[None]/a.shape[1]; hers=sum(np.clip((x-l)/.012,0,1)*np.clip((r-x)/.012,0,1) for l,r in COOL[n][2]); k=np.clip((19+11*hers-np.hypot(a,b))/6,0,1)*np.clip(L[...,0]/30,0,1); warm=np.clip((b-2.5)/6,0,1)*k
        L[...,1]=a-np.maximum(a,0)*.9*k; L[...,2]=b-np.maximum(b,0)*.95*k-COOL[n][0]*warm*hers; L[...,0]+=k*(1-hers)*7*np.clip(1-np.abs(L[...,0]-62)/34,0,1)-COOL[n][1]*warm*hers      # the slate is only in the silver ones: the small clear stones of the gold ones stay white
        return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
    if n not in by: return rgb
    L=cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_RGB2LAB); k=np.clip(L[...,0]/45,0,1)
    k=k*np.clip((22-np.hypot(L[...,1],L[...,2]))/10,0,1)
    for c in (1,2): L[...,c]-=by[n][c-1]*k
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
def silver(rgb):
    """the silver baguette was photographed on the same peach set: its metal mirrors it. Where the metal is, is known from the gold one, which lies in the same pose (seg/baguette-metal.npy): there the warmth goes, and the light stays"""
    m=cv2.GaussianBlur(nd.binary_dilation(np.load('seg/baguette-metal.npy'),iterations=3).astype(np.float32),(0,0),3); L=cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_RGB2LAB); l=L[...,0]
    L[...,0]=l+m*np.clip(.45*(l-cv2.GaussianBlur(l,(0,0),7)),-9,7)
    for c,k,o in ((1,.12,-.2),(2,.12,-2.2)): L[...,c]=L[...,c]*(1-m)+(L[...,c]*k+o*np.clip(l/40,0,1))*m
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
def clean(rgb,a,tight=(.30,.86)):
    """alpha pulled in by a hair, and the rim's colour taken from just inside the jewel"""
    a=np.clip((a-tight[0])/(tight[1]-tight[0]),0,1)
    core=nd.binary_erosion(a>.98,iterations=2); idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
    near=cv2.GaussianBlur(rgb[idx[0],idx[1]],(0,0),.8)
    k=np.clip((nd.distance_transform_edt(a>.5)-1.2)/1.8,0,1)[...,None]          # 0 at the rim, 1 three pixels in
    return rgb*k+near*(1-k),a
def shadow(rgb,m,gain=1.15,most=.78,floor=.035,calm=9):
    """the photo's own shadow: 1 - plaster / lit plaster, filled in under the jewel, gone at the photo's borders"""
    h,w=m.shape; s=max(1,w//322); L=cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_RGB2LAB)[...,0]/100
    free=(nd.binary_dilation(m>.04,iterations=5)==0).astype(np.float32)
    l=cv2.resize(L*free,(w//s,h//s),interpolation=cv2.INTER_AREA); f=cv2.resize(free,(w//s,h//s),interpolation=cv2.INTER_AREA)
    v=np.where(f>.6,l/np.maximum(f,1e-3),np.nan); g=lambda x,q:cv2.GaussianBlur(x.astype(np.float32),(0,0),q)
    fill=np.nan_to_num(v); ok=(~np.isnan(v)).astype(np.float32)
    # lit plaster: brightest nearby level, very smooth
    top=nd.percentile_filter(np.where(ok>0,fill,0),88,size=(l.shape[0]//3|1)); lit=g(top,l.shape[0]/9)
    sh=np.clip(1-fill/np.maximum(lit,1e-3),0,1)*ok
    num,den=g(sh,2.2),g(ok,2.2); near=num/np.maximum(den,1e-3)                    # spread a little way under the jewel
    far=g(sh,9)/np.maximum(g(ok,9),1e-3); under=np.where(den>.05,near,far); sh=np.where(ok>0,sh,under)
    sh=nd.median_filter(sh,size=calm); sh=g(sh,2.6); sh=cv2.resize(sh.astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    y,x=np.mgrid[0:h,0:w].astype(np.float32); e=np.minimum.reduce([x/w,1-x/w,y/h,1-y/h]); edge=np.clip(e/.09,0,1); edge=edge*edge*(3-2*edge)
    d=nd.distance_transform_edt(m<.5)/w; reach=np.clip(1-(d-.04)/.09,0,1)                 # only beside the jewel: the rest of the shade is in the set (ground.py)
    return np.clip(np.clip(sh-floor,0,1)*gain,0,most)*edge*reach
def calm(im):
    """the shop's photos were saved in squares of eight dots, which show in smooth metal at this size: steps of a few levels are evened out, and nothing that is an edge"""
    a=np.asarray(im).astype(np.float32)
    for s,c in ((3.2,7.),(2.2,5.)): a=cv2.bilateralFilter(a,0,c,s)
    return a
def make(n,width=1288,size=None):
    src,seg=SRC[n]; im=Image.open(src).convert('RGB')
    if im.width>width: im=im.resize((width,round(im.height*width/im.width)),Image.LANCZOS)
    rgb=mauve(even(calm(im),n),n)
    if n=='silver': rgb=silver(rgb)
    if n=='bold-dome-huggies': from polish import polish; rgb=polish(rgb)
    h,w=rgb.shape[:2]
    def area(polys,soft=0):
        c=np.zeros((h,w),np.uint8); [cv2.fillPoly(c,[np.array([(px*w,py*h) for px,py in q],np.int32)],1) for q in polys]; c=c.astype(np.float32); return cv2.GaussianBlur(c,(0,0),soft) if soft else c
    if n in MEND: g=area(MEND[n]); rgb=cv2.inpaint(rgb.astype(np.uint8),(g>0).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32)
    a=np.asarray(Image.open(f'seg/{seg}.png').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; whole=a.copy()
    s=shadow(rgb,whole,floor=FLOOR.get(n,.035),calm=CALM.get(n,9),**(dict(gain=1.15*SUN[n][1],most=.9) if n in SUN else {}))
    if n in DROP:
        a=a*(1-area(DROP[n],1.0)); s=s*(1-np.clip(area(UNSHADE.get(n,DROP[n]),w/60)*1.6,0,1))
    if n in MEND: a=np.maximum(a,area(MEND[n],1.0)*(cv2.GaussianBlur(whole,(0,0),3)>.5))
    c,a=clean(rgb,a)
    if n in AWAY:
        q,steps,(x1,y1)=AWAY[n]; Y,X=np.mgrid[0:h,0:w].astype(np.float32); X/=w; Y/=h
        m=np.where((X>x1)&(Y<y1),0,a); m=np.maximum(m,area([q],1.0)); out=a.copy(); kept=c.copy()
        for (v0,s0),(v1,s1) in zip(steps,steps[1:]):
            for sg,k in ((s0,np.clip((Y-v1)/(v0-v1),0,1)),(s1,np.clip((v0-Y)/(v0-v1),0,1))):
                here=(Y<=v0)&(Y>v1) if v1>0 else (Y<=v0)
                r=max(0,round(sg*w*.8)); soft=cv2.GaussianBlur(cv2.erode(m.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))) if r else m.astype(np.float32),(0,0),max(.6,sg*w))
                out=np.where(here,out*(sg==s1)+soft*k if sg==s1 else soft*k,out)
        t=np.clip((steps[0][0]-Y)/.12,0,1)[...,None]; c=kept*(1-t)+rgb*t; a=np.where((X<.72)&((Y<.29)|(X<.62)),out,a); s=s*(1-np.clip(area([q],w*.012)*1.3,0,1))
    if n in BLAZE: g=area(BLAZE[n],w*.006)[...,None]; c=c*(1-g)+(c/255)**1.25*np.array((222,178,116),np.float32)*g
    if n in BACK:                                                                     # a far side that is out of focus: soft at its edges, and further from the light
        foot,much,tint=BACK[n]; r=max(1,round(w*.0045))
        up=1-area([json.load(open('near.json'))[n]],1.0) if foot=='near' else area([foot],1.0) if isinstance(foot,list) else (np.arange(h)/h<foot)[:,None].astype(np.float32)
        if n=='molten-panel-bracelet':                                                # at its left end near and far are one curve: the light goes by degrees there
            Y,X=np.mgrid[0:h,0:w].astype(np.float32)/w; t=np.clip((.302-Y)/.085,0,1); t=t*t*(3-2*t); q=np.clip((X-.185)/.05,0,1); up=up*(t*(1-q)+q)
        soft=cv2.GaussianBlur(cv2.erode(np.pad(a,((0,0),(40,40)),'edge'),np.ones((2*r+1,2*r+1),np.float32)),(0,0),w*.0042)[:,40:-40]
        a=np.where(up>0,soft,a) if isinstance(foot,float) else a*(1-up)+np.minimum(soft,1)*up; c=c*(1-up[...,None])+c*np.array(tint,np.float32)*much*up[...,None]
    A=a+s*(1-a); C=c*(a/np.maximum(A,1e-4))[...,None]
    if n in SUN: C=C+np.array(SUN[n][0],np.float32)*(s*(1-a)/np.maximum(A,1e-4))[...,None]
    im=Image.fromarray(np.dstack([C,A*255]).clip(0,255).astype(np.uint8),'RGBA')
    f=f'app2/public/p/{n}-jewel.webp'
    for q in (90,86,82):
        im.save(f,'WEBP',quality=q,alpha_quality=88,method=6,use_sharp_yuv=True)
        if os.path.getsize(f)<150*1024: break
    ys,xs=np.where(a>.5); box=[round(float(v),4) for v in (xs.min()/w,ys.min()/h,(xs.max()+1)/w,(ys.max()+1)/h)]
    return dict(src=f'p/{n}-jewel.webp',ar=round(h/w,4),box=box,kb=os.path.getsize(f)//1024)
if __name__=='__main__':
    J=json.load(open('jewel.json')) if os.path.exists('jewel.json') else {}
    names=[n for n in (sys.argv[1:] or SRC) if os.path.exists(f'seg/{SRC[n][1]}.png')]
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n,r in zip(names,ex.map(make,names)): J[n]=r; print(n,r['box'],r['kb'],'KB')
    json.dump(J,open('jewel.json','w'),indent=0)
