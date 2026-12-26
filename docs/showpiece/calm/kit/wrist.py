"""PYTHONPATH=py:.:q python3 calm/wrist.py [keys]   the wrist photograph of the seven baguettes, made again from the shop's larger originals.
Her slip in ivory as before, but: the dark gap between her hand and the slip keeps its own soft edge and is a brown shadow, not a wine-red wedge; the bracelet
keeps its own gold right to its end; it stands on her wrist with a little shadow; its stones have a little more light. Writes <key>-on.webp (all of it) and <key>-near.webp (from close by)."""
import json, os, sys
import numpy as np, cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
import satin
from jewelof import jewelof
from warm import Y
F='baguette-bracelet'
FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
BY={p['key']:p for p in json.load(open('app2/src/colour.json'))}
# drawn by hand on the enlarged original (4 to 1, from 560,1040): the gap from the edge of her hand into the cloth, and the bracelet's end where it lies on the cloth
at=lambda pts:np.array([(560+x/4,1040+y/4) for x,y in pts],np.float32)
GAP=at([(1130,40),(1000,108),(900,176),(800,250),(700,316),(650,360),(588,424),(536,502),(486,592),(436,692),(396,782),(360,852),(342,888),(352,905),(430,850),(570,700),(720,490),(830,330),(960,200),(1130,120)])
z1=lambda pts:np.array([(561.4+x/6.43,1193.8+y/6.43) for x,y in pts],np.float32)
END=z1([(120,60),(330,265),(420,360),(503,453),(546,508),(581,552),(605,595),(611,630),(600,650),(558,702),(511,765),(495,790),(486,812),(440,826),(408,806),(382,780),(374,742),(345,690),(262,570),(180,440),(60,300)])
# her arm's lower edge, from the bracelet to the foot of the photo, and some of the cloth beside it
LOW=np.array([(618.5,1317),(614,1335),(606.5,1352),(601,1363),(561.4,1443.8),(550.8,1464),(539.2,1488.9),(526.7,1512.2),(515.8,1534),(506.5,1554.2),(501,1566),(486,1601),(560,1601),(640,1400),(642,1325)],np.float32)
def area(pts,h,w,soft=0,up=8):
    c=np.zeros((h,w),np.uint8); cv2.fillPoly(c,[np.round(pts*2**up).astype(np.int32)],255,cv2.LINE_AA,up); c=c.astype(np.float32)/255; return cv2.GaussianBlur(c,(0,0),soft) if soft else c
ease=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1)).astype(np.float32)
def make(k,debug=False):
    O=np.asarray(Image.open(f'hi/full_{FAM[k]}__wrist.jpg').convert('RGB')).astype(np.float32)/255; h,w=O.shape[:2]
    A=np.asarray(Image.open('seg/her-navy.png').convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    P=np.asarray(Image.open(f'app3/public/p/{k}-on.webp').convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    p=BY[k]; J=jewelof(p,(h,w)); e=area(END,h,w,.5); far=np.clip((np.arange(w)[None]-600)/12,0,1); J=np.where(far>0,J*(1-far)+e*far,J).astype(np.float32)
    W=satin.whole(O,A); m=satin.mask(W,A,p['her']['gem']['box'],J,k)
    l=O@Y; m=np.maximum(np.maximum(m,area(GAP,h,w,.9)*(1-ease((l-.17)/.13))),area(LOW,h,w,.8))*(1-J)
    C=satin.ivory(W,m)
    # beside the cloth `ivory` takes the cloth's yellow out of her skin; the bracelet's gold is to keep its own
    C=C*(1-J[...,None])+O*J[...,None]
    # her skin in the colours it has in the other photographs on the page: what turns the original into them, learnt from where there is neither cloth nor bracelet
    wide=cv2.dilate((np.maximum(m,J)>.02).astype(np.uint8),np.ones((41,41),np.uint8))>0; skin=(A>.99)&~wide&(l>.05); q=np.flatnonzero(skin)[::97]
    f=lambda I:np.concatenate([I,I**2,np.ones_like(I[...,:1])],-1); K=np.linalg.lstsq(f(O.reshape(-1,3)[q]),P.reshape(-1,3)[q],rcond=None)[0]; G=np.clip(f(C.reshape(-1,3))@K,0,1).reshape(h,w,3).astype(np.float32)
    G=G*(1-m[...,None])+C*m[...,None]
    # at the bracelet's end the mustard cloth shone in its metal: there it is the gold, or the silver, that it is everywhere else
    L=cv2.cvtColor(G,cv2.COLOR_RGB2LAB); hue=np.degrees(np.arctan2(L[...,2],L[...,1])); t=J*np.clip((np.arange(w)[None]-606)/22,0,1)*((hue>46)&(hue<100)); t=cv2.GaussianBlur(t.astype(np.float32),(0,0),.5); N=L.copy()
    if k=='silver': N[...,1]*=.25; N[...,2]*=.22; t=np.maximum(t,cv2.GaussianBlur(J,(0,0),.6)*.72)
    else: N[...,1]*=.5; N[...,2]*=.84; N[...,0]=np.clip(N[...,0]*1.10,0,100)
    L=L*(1-t[...,None])+N*t[...,None]; G=np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)
    # the stones: a little more light, and more between one facet and the next; not the gold
    L=cv2.cvtColor(G,cv2.COLOR_RGB2LAB); hue=np.degrees(np.arctan2(L[...,2],L[...,1])); c=np.hypot(L[...,1],L[...,2]); inner=cv2.erode(J,cv2.getStructuringElement(2,(3,3))); gold=np.clip((L[...,2]-13)/8,0,1)*((hue>35)&(hue<105)); s=inner*(1-gold) if k!='silver' else inner*0
    s=cv2.GaussianBlur(s,(0,0),.6); soft=cv2.GaussianBlur(L[...,0],(0,0),2.2); up=dict(navy=1.24,noir=1.16,rouge=1.14,amethyst=1.14).get(k,1.06); N=L.copy(); N[...,0]=np.clip(soft*up+(L[...,0]-soft)*1.5,0,100); L=L*(1-s[...,None])+N*s[...,None]; G=np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)
    # and a shadow where it lies on her: under its lower edge, on her skin only
    M=np.float32([[1,0,-2.2],[0,1,3.4]]); under=cv2.GaussianBlur(cv2.warpAffine(J,M,(w,h)),(0,0),2.1)*(1-J)*(1-m)*(A>.9); G=G*(1-under[...,None]*np.array([.34,.42,.46],np.float32))
    return G*A[...,None]+1-A[...,None],J,m
CX,CY=546,1191      # the middle of the bracelet in the original is 517; a little to the right, or a corner of the slip is left at the edge
def write(k):
    G,J,m=make(k); h,w=G.shape[:2]; im=lambda a:Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8))
    im(G).resize((1160,1441),Image.LANCZOS).save(f'app3/public/p/{k}-on.webp','WEBP',quality=84,method=5)
    n=WIDE; x=CX-n/2; y=min(CY-n*1.25*MID,h-n*1.25); g=np.asarray(im(G).resize((1080,1350),Image.LANCZOS,box=(x,y,x+n,y+n*1.25))).astype(np.float32); z=1080/n
    # brought near it is a little soft: its own edges again, and a grain as fine as the photo's
    g=g+.75*(g-cv2.GaussianBlur(g,(0,0),1.15*z))+.30*(g-cv2.GaussianBlur(g,(0,0),.55*z)); r=np.random.default_rng(7).normal(0,1.5,(1350,1080,1)).astype(np.float32); r=cv2.GaussianBlur(r,(0,0),.7)[...,None]; g=g+r
    f=f'app3/public/p/{k}-near.webp'; Image.fromarray(np.clip(g,0,255).round().astype(np.uint8)).save(f,'WEBP',quality=80,method=6); return k,os.path.getsize(f)//1024
WIDE,MID=600,.5
if __name__=='__main__':
    cv2.setNumThreads(1); ks=[a for a in sys.argv[1:] if a in FAM] or list(FAM)
    with ProcessPoolExecutor(4) as ex: print(*ex.map(write,ks))
