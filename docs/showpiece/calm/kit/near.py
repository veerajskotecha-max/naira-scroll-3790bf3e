"""PYTHONPATH=py python3 calm/near.py [keys]   her photograph brought near: the jewel in the middle of her skin, no edge through a feature.
The colours are those of the photo on the page (app3/public/p/<key>-on.webp), the detail that of the shop's original, which is larger. Writes app3/public/p/<key>-near.webp, 1080 x 1350."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
from PIL import Image
R=1.25; OUT=1080; F='baguette-bracelet'
FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
# the upper left corner of the window and its width, all in widths of the photo
N={**{k:(.10,.49,.60) for k in FAM},'bold-dome-huggies':(.22,.04,.64),'petite-bow-studs':(.35,0,.58),'prism-pear-drop-hoops':(.13,.01,.58),'monochrome-enamel-hoops':(.41,0,.58),'bold-nocturne-drops':(.31,0,.63),
 'heart-solitaire-huggies':(.07,0,.58),'emerald-deco-hoops':(.21,.05,.58),'pearl-legacy-necklace':(.21,.21,.632),'two-tone-heart-snake-chain':(.165,.29,.67),'molten-panel-bracelet':(.17,.20,.62),'lilac-papillon-ring':(.19,.22,.624),
 'emerald-carre-bracelet':(.27,.33,.66),'kiss-knot-bangle':(.21,.35,.66)}
D={p['key']:p for p in json.load(open('app3/src/calm.json'))}
Y=np.array([.2126,.7152,.0722],np.float32)
def one(k):
    f=f'hi/full_{FAM[k]}__wrist.jpg' if k in FAM else f'hi/full_{k}-worn.jpg'; m='seg/her-navy.png' if k in FAM else f'seg/her-{k}.png'
    I=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; h,w=I.shape[:2]
    P=np.asarray(Image.open(f'app3/public/p/{k}-on.webp').convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    a=np.asarray(Image.open(m).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    inside=cv2.GaussianBlur(cv2.erode((a>.97).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))).astype(np.float32),(0,0),3)[...,None]
    s=1.9*w/1160; fine=(I@Y)-cv2.GaussianBlur(I@Y,(0,0),s); soft=cv2.GaussianBlur(P,(0,0),s)
    G=P*(1-inside)+(soft+fine[...,None])*inside
    x,y,n=N[k]; assert x+n<=1 and (y+n*R)*w<=h+1,k
    c=Image.fromarray((np.clip(G,0,1)*255).round().astype(np.uint8)).resize((OUT,round(OUT*R)),Image.LANCZOS,box=(x*w,y*w,(x+n)*w,min(h,(y+n*R)*w)))
    z=OUT/(n*w)
    if z>1: g=np.asarray(c).astype(np.float32); c=Image.fromarray(np.clip(g+.55*(g-cv2.GaussianBlur(g,(0,0),1.1*z)),0,255).astype(np.uint8))
    q=f'app3/public/p/{k}-near.webp'; c.save(q,'WEBP',quality=80,method=6); return k,round(n*w),os.path.getsize(q)//1024
if __name__=='__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex: print(*ex.map(one,sys.argv[1:] or list(N)),sep='\n')
