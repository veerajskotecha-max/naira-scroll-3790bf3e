"""PYTHONPATH=py python3 calm/metal.py [keys]   the photograph beside "Will it stay gold?": the shop's own close-up, on its plaster, cut to the metal.
Nothing is painted; only the dome's reflection, which the shop's photo cuts off in a ragged line, is taken from the repaired copy (calm/dome.py). Writes app3/public/p/<key>-metal.webp."""
import os, sys
import numpy as np, cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
F='baguette-bracelet'; SHAPE=1.3
FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
# the upper left corner of the window and its width, all in widths of the photo; its height is its width / SHAPE.
# Always closer than the first screen, so it is never the same picture twice. The seven baguettes show their clasp: the most metal there is on them.
AT={**{k:(.40,.238,.44) for k in FAM},'bold-dome-huggies':(.10,.22,.80),'petite-bow-studs':(.22,.20,.56),'prism-pear-drop-hoops':(.33,.03,.54),'monochrome-enamel-hoops':(.27,.20,.56),
 'bold-nocturne-drops':(.17,.36,.56),'heart-solitaire-huggies':(.20,.42,.50),'emerald-deco-hoops':(.17,.36,.58),'pearl-legacy-necklace':(.27,.36,.46),'two-tone-heart-snake-chain':(.22,.50,.56),
 'molten-panel-bracelet':(.20,.36,.56),'lilac-papillon-ring':(.24,.30,.54),'emerald-carre-bracelet':(.02,.13,.62),'kiss-knot-bangle':(.22,.30,.56)}
WIDE=1080 # what is smaller than that in the shop's photo is brought to it and made a little crisper
def one(k):
    f=f'hi/full_{FAM[k]}__still.jpg' if k in FAM else 'hi/pearl-legacy-necklace__macro2.jpg' if k.startswith('pearl') else f'hi/full_{k}-macro.jpg'
    I=Image.open(f).convert('RGB')
    if k=='bold-dome-huggies':
        new,old=(np.asarray(Image.open(p).convert('RGBA')).astype(np.float32) for p in ('app3/public/p/bold-dome-huggies-jewel.webp','keep/bold-dome-huggies-jewel.webp'))
        d=new[...,:3]-old[...,:3]; there=cv2.GaussianBlur((cv2.dilate((np.abs(d).max(2)>6).astype(np.uint8),np.ones((9,9),np.uint8))).astype(np.float32),(0,0),3)*(old[...,3]>250)
        I=Image.fromarray(np.clip(np.asarray(I).astype(np.float32)+d*there[...,None],0,255).round().astype(np.uint8))
    W,H=I.size; x,y,n=AT[k]; box=(x*W,y*W,(x+n)*W,(y+n/SHAPE)*W); assert box[2]<=W+1 and box[3]<=H+1,(k,box,I.size)
    w=max(WIDE,min(1170,round(n*W))); out=I.resize((w,round(w/SHAPE)),Image.LANCZOS,box=(box[0],box[1],min(box[2],W),min(box[3],H))); z=w/(n*W)
    if z>1: g=np.asarray(out).astype(np.float32); out=Image.fromarray(np.clip(g+.5*(g-cv2.GaussianBlur(g,(0,0),z)),0,255).astype(np.uint8))
    q=f'app3/public/p/{k}-metal.webp'; out.save(q,'WEBP',quality=80,method=6); return k,out.size,os.path.getsize(q)//1024
if __name__=='__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as ex: print(*ex.map(one,sys.argv[1:] or list(AT)),sep='\n')
