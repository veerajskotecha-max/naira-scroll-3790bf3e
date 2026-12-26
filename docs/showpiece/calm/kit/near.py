"""PYTHONPATH=py python3 calm/near.py [keys]   her photograph brought near: the jewel in the middle of her skin, no edge through a feature.
The strip of it that is seen at the foot of the first screen (the uppermost .15 of its width) shows the jewel, not only skin.
An earring is a fifth to a third of the picture's height: closer than that the shop's photos of 1288 dots are no longer sharp on a phone.
The colours are those of the photo on the page (app3/public/p/<key>-on.webp), the detail that of the shop's original, which is larger. Writes app3/public/p/<key>-near.webp, 1080 wide. The seven baguettes are made by calm/wrist.py; the page shows the lower .9 of theirs."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
from PIL import Image
OUT=1080; F='baguette-bracelet'
FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
# the upper left corner of the window and its width, all in widths of the photo; and its height in its own widths
N={'bold-dome-huggies':(.4195,.2882,.369,1.0),'petite-bow-studs':(.4273,.1964,.43,1.0),'prism-pear-drop-hoops':(.219,.2218,.42,1.0),'monochrome-enamel-hoops':(.5156,.2169,.3828,1.0),'bold-nocturne-drops':(.3934,.2455,.468,1.0),
 'heart-solitaire-huggies':(.1462,.2560,.43,1.0),'emerald-deco-hoops':(.248,.2747,.386,1.0),'pearl-legacy-necklace':(.21,.302,.632,1.0),'two-tone-heart-snake-chain':(.17,.424,.67,.95),'molten-panel-bracelet':(.156,.42,.62,.93),'lilac-papillon-ring':(.173,.42,.624,.92),
 'emerald-carre-bracelet':(.265,.62,.66,.93),'kiss-knot-bangle':(.21,.627,.66,.93)}
D={p['key']:p for p in json.load(open('app3/src/calm.json'))}
Y=np.array([.2126,.7152,.0722],np.float32)
def one(k):
    f=f'hi/full_{FAM[k]}__wrist.jpg' if k in FAM else f'hi/full_{k}-worn.jpg'; f=f'hi/true_{k}.jpg' if k not in FAM and os.path.exists(f'hi/true_{k}.jpg') else f; m='seg/her-navy.png' if k in FAM else f'seg/her-{k}.png'
    I=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; h,w=I.shape[:2]
    P=np.asarray(Image.open(f'app3/public/p/{k}-on.webp').convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    a=np.asarray(Image.open(m).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    inside=cv2.GaussianBlur(cv2.erode((a>.97).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))).astype(np.float32),(0,0),3)[...,None]
    s=1.9*w/1160; fine=(I@Y)-cv2.GaussianBlur(I@Y,(0,0),s); soft=cv2.GaussianBlur(P,(0,0),s)
    G=P*(1-inside)+(soft+fine[...,None])*inside
    x,y,n,R=N[k]; assert x+n<=1 and (y+n*R)*w<=h+1,k
    c=Image.fromarray((np.clip(G,0,1)*255).round().astype(np.uint8)).resize((OUT,round(OUT*R)),Image.LANCZOS,box=(x*w,y*w,(x+n)*w,min(h,(y+n*R)*w)))
    z=OUT/(n*w)
    if z>1: g=np.asarray(c).astype(np.float32); c=Image.fromarray(np.clip(g+.55*(g-cv2.GaussianBlur(g,(0,0),1.1*z)),0,255).astype(np.uint8))
    q=f'app3/public/p/{k}-near.webp'; c.save(q,'WEBP',quality=80,method=6); return k,round(n*w),os.path.getsize(q)//1024
if __name__=='__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex: print(*ex.map(one,sys.argv[1:] or list(N)),sep='\n')
