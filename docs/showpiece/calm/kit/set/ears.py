"""The ear pieces, cut from the full photo, to hang at her lobe; and the necklace photos' measures. python3 set/ears.py
   app2/public/p/<key>-lobe.webp   the piece with the small shadow it throws      set/ears.json, set/necks.json
   Three of them have an outline drawn by hand; it also replaces the piece's mask (cut/<key>-mask.png, the old one is in cut/was)."""
import sys, os, json; sys.path.insert(0,'py'); sys.path.insert(0,'.'); sys.path.insert(0,'set')
import numpy as np, cv2
from PIL import Image
from arms import path, snap, smooth
import arms
from people import skin, grade
def of(x0,y0,s,sy,pts): return [(x0+x/s,y0+y/sy) for x,y in pts]
HAND={
 'bold-dome-huggies':of(.5394,.282,4752,4752,[(318,166),(340,157),(366,151),(392,162),(416,186),(437,225),(452,270),(460,320),(463,375),(458,430),(449,485),(435,535),(415,580),(390,615),(360,640),(330,648),(290,648),(255,640),(228,628),(205,605),(185,575),(170,535),(158,490),(152,440),(150,390),(152,340),(158,295),(166,260),(176,234),(190,247),(215,262),(240,274),(277,284),(280,330),(284,380),(290,425),(297,464),(301,436),(308,390),(312,330),(313,280),(312,230),(313,195),(318,166)]),
 'heart-solitaire-huggies':of(.3034,.2062,5472,6797,[(286,128),(262,150),(245,185),(236,230),(232,280),(235,330),(240,380),(250,425),(265,470),(285,510),(297,532),(292,560),(278,585),(273,608),(277,632),(262,641),(235,645),(214,660),(204,690),(207,730),(222,770),(250,810),(285,840),(312,851),(335,842),(365,812),(395,775),(415,735),(424,700),(420,668),(400,648),(375,642),(352,634),(353,605),(343,582),(333,570),(331,536),(350,522),(370,502),(378,491),(360,486),(343,474),(322,488),(303,470),(287,430),(275,380),(270,330),(270,280),(275,230),(285,180),(292,150),(286,128)]),
 'prism-pear-drop-hoops':of(.3675,.1801,5482,6810,[(290,104),(268,114),(258,135),(251,170),(250,220),(255,270),(262,310),(275,335),(296,346),(300,370),(306,385),(318,395),(304,410),(290,440),(284,470),(285,495),(299,512),(317,521),(304,540),(290,565),(284,590),(285,613),(300,628),(318,636),(304,656),(295,690),(291,720),(297,742),(320,753),(345,750),(362,738),(369,715),(362,685),(348,660),(334,645),(336,632),(351,624),(364,608),(362,585),(350,560),(335,535),(331,521),(349,512),(361,490),(359,460),(346,430),(329,405),(330,396),(345,385),(352,365),(350,346),(356,336),(340,335),(328,320),(318,290),(310,250),(305,210),(305,170),(310,130),(318,104),(290,104)]),
}
# cm: the size the shop states, along `by`; hook: where it meets the lobe (shares of the piece); drop: how far below that her lobe ends, in cm; side 1: photographed with her face to the left
EAR={'bold-dome-huggies':dict(cm=1.65,by='h',hook=(.58,.02),drop=.24,side=-1),'emerald-halo-c-hoops':dict(cm=2.2,by='h',hook=(.55,.02),drop=.52,side=1),'petite-bow-studs':dict(cm=1.4,by='w',hook=(.52,.28),drop=.5,side=1),
 'prism-pear-drop-hoops':dict(cm=2.1,by='h',hook=(.5,.02),drop=.52,side=-1),'monochrome-enamel-hoops':dict(cm=2.0,by='h',hook=(.55,.02),drop=.5,side=1),'bold-nocturne-drops':dict(cm=2.3,by='h',hook=(.5,.03),drop=.36,side=1),
 'pearl-double-halo-studs':dict(cm=1.75,by='w',hook=(.5,.5),drop=.5,side=1),'heart-solitaire-huggies':dict(cm=2.5,by='h',hook=(.42,.01),drop=.55,side=-1),'emerald-deco-hoops':dict(cm=2.2,by='h',hook=(.45,.02),drop=.45,side=1)}
# w: the width of the photo in cm (her lips are 5 cm across); lobe: where it is pierced and where it ends; arm: 'hers' where her own hand is in the picture already
NECK={'v-bar-teardrop-necklace':dict(w=24.7,lobe=(.7325,.036,.0528),lips=(.39,.045),side=1),'serpentine-whisper-chain':dict(w=24.4,lobe=(.744,.109,.1347),lips=(.35,.165),side=1,hand=1),'clover-garland-necklace':dict(w=24.4,lobe=(.7436,.1088,.1344),lips=(.35,.165),side=1,hand=1),
 'pearl-legacy-necklace':dict(w=34.6,lobe=(.685,.094,.1115),lips=(.38,.155),side=1),'duo-link-necklace':dict(w=26.8,lobe=(.681,.046,.064),lips=(.28,.06),side=1),'pearl-crescent-pendant':dict(w=28.5,lobe=(.762,.036,.0513),lips=(.36,.05),side=1),
 'two-tone-heart-snake-chain':dict(w=25.5,lobe=(.7166,.046,.0658),lips=(.30,.05),side=1),'bow-pear-drop-necklace':dict(w=25.5,lobe=(.268,.038,.0584),lips=(.64,.04),side=-1)}
def photo(k): return np.asarray(Image.open(f'hi/full_{k}-worn.jpg').convert('RGB'))
def drawn(k):
    I=photo(k); h,w=I.shape[:2]; z=1
    u=cv2.GaussianBlur(cv2.cvtColor(I,cv2.COLOR_RGB2LAB).astype(np.float32),(0,0),1.); snap.g=np.sqrt(sum(cv2.Sobel(u[...,c],cv2.CV_32F,1,0)**2+cv2.Sobel(u[...,c],cv2.CV_32F,0,1)**2 for c in range(3)))
    p=np.array([(x*w,y*h) for x,y in HAND[k]],np.float32); x0,y0=np.floor(p.min(0)).astype(int)-12; x1,y1=np.ceil(p.max(0)).astype(int)+12; q=4
    c=[smooth(np.vstack([np.linspace(a,b,12) for a,b in zip(p[:-1],p[1:])]),5)]; M=np.zeros(((y1-y0)*q,(x1-x0)*q),np.uint8); cv2.fillPoly(M,[np.round((c[0]-[x0,y0])*q).astype(np.int32)],255)
    m=np.zeros((h,w),np.float32); m[y0:y1,x0:x1]=cv2.resize(cv2.GaussianBlur(M,(0,0),2.2),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)/255.; return m
E={}
for k,q in EAR.items():
    I=photo(k); h,w=I.shape[:2]
    if k in HAND: m=drawn(k); Image.fromarray((m*255).round().astype(np.uint8)).save(f'cut/{k}-mask.png')
    else: m=np.asarray(Image.open(f'cut/{k}-mask.png').convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; m=np.clip((m-.4)/.5,0,1)
    if k=='petite-bow-studs':                                                                   # the skin between its two ribbons
        from people import opened; m=opened(m,k)
    F=I.astype(np.float32)/255; ys,xs=np.where(m>.3); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; ph,pw=y1-y0,x1-x0; z=(ph if q['by']=='h' else pw)/q['cm']                    # z: dots to a centimetre
    p=round(.7*z); x2,y2,x3,y3=max(0,x0-p),max(0,y0-p),min(w,x1+p),min(h,y1+p); a=m[y2:y3,x2:x3]; C=F[y2:y3,x2:x3]
    if k in HAND:                                                                               # its last dots have the metal's own colour, not her skin's
        from scipy import ndimage as nd
        from people import spread
        d=nd.distance_transform_edt(a>.5); n=spread(C,((d>2.5)&(d<9)).astype(np.float32),(1.6,4,10),10); e=(np.clip((3-d)/2,0,1))[...,None]; C=C*(1-e)+n*e
    s=cv2.warpAffine(cv2.GaussianBlur(a,(0,0),.10*z),np.float32([[1,0,.07*z*(1 if q['side']>0 else -1)],[0,1,.10*z]]),(a.shape[1],a.shape[0]))*.62; s=np.maximum(s,cv2.GaussianBlur(a,(0,0),.05*z)*.4)
    # the hook end has no shadow above it
    out=a+s*(1-a); ink=np.array([.15,.06,.03],np.float32); G=(C*a[...,None]+ink*(s*(1-a))[...,None])/np.maximum(out,1e-4)[...,None]
    im=Image.fromarray((np.dstack([G,out])*255).round().clip(0,255).astype(np.uint8),'RGBA'); t=min(1,72*im.width/z/im.width) if z>72 else 1
    if t<1: im=im.resize((round(im.width*t),round(im.height*t)),Image.LANCZOS)
    f=f'app2/public/p/{k}-lobe.webp'; im.save(f,'WEBP',quality=88,alpha_quality=90,method=6)
    hx,hy=q['hook']; E[k]=dict(src=f'p/{k}-lobe.webp',w=round((x3-x2)/z,3),ar=round((y3-y2)/(x3-x2),4),at=[round(float((x0+hx*pw-x2)/(x3-x2)),4),round(float((y0+hy*ph-y2)/(y3-y2)),4)],drop=q['drop'],side=q['side'],low=round(float((1-hy)*ph/z),2),high=round(float(hy*ph/z),2))
    print(k,im.size,f'{os.path.getsize(f)//1024} KB',E[k])
json.dump(E,open('set/ears.json','w'))
D={}
for k,q in NECK.items():
    m=np.asarray(Image.open(f'cut/{k}-mask.png').convert('L')); h,w=m.shape; ys,xs=np.where(m>120); x0,x1=xs.min(),xs.max(); cm=q['w']; H=cm*photo(k).shape[0]/photo(k).shape[1]; pts=[]
    for t in np.linspace(.04,.96,13):
        x=int(x0+t*(x1-x0)); s=m[:,max(0,x-2):x+3]; y=np.where(s.max(1)>120)[0]
        if len(y): pts.append([round(x/w*cm,2),round(float(y.max())/h*H,2)])
    low=max(pts,key=lambda p:p[1]); D[k]=dict(w=cm,lobe=[round(q['lobe'][0]*cm,2),round(q['lobe'][1]*H,2),round(q['lobe'][2]*H,2)],lips=[round(q['lips'][0]*cm,2),round(q['lips'][1]*H,2)],side=q['side'],line=pts,**({'hand':1} if q.get('hand') else {})); print(k,round(H,1),'cm high, lowest',low)
json.dump(D,open('set/necks.json','w'))
