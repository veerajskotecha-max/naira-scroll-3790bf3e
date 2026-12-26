"""Smaller pictures made from the ones people.py and whole.py wrote: python3 tone.py [keys]
   <key>-tone.webp   the light of her photo alone, in greys. Laid over any page's colour (hard-light) she stands in that colour; the jewel she wears (<key>-gem.webp) goes on top as it is.
   <key>-peek.webp   the small window beside the name: the piece, worn.
   whole.json `run`  a necklace photographed without its ends: which edge it hangs from. Its cut-out is trimmed until every cut end touches that edge."""
import sys, os, json; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from fields import FIELD, LIGHT
from warm import plain
Y=np.array([.2126,.7152,.0722],np.float32); PEOPLE=json.load(open('people.json')); WHOLE=json.load(open('whole.json'))
UP=('clover-garland-necklace','pearl-legacy-necklace','v-bar-teardrop-necklace','prism-pear-drop-necklace','pearl-crescent-pendant','two-tone-heart-snake-chain','bow-pear-drop-necklace'); DOWN=('baguette-tennis-necklace',)
# how much of her the window shows: its middle, as a step from the jewel, and its width, in shares of the photo's width
PEEK={'ear':(.10,-.02,.50),'neck':(0,-.10,.62),'hand':(0,0,.50)}
def rgba(f): return np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255
def tone(k):
    a=rgba(f'app2/public/p/{k}-on.webp'); g=plain(a[...,:3])[...,0]; A=a[...,3]; h,w=A.shape; W,H=w,h
    for s,c in ((3.5,.03),(2.5,.02)): g=cv2.bilateralFilter(g,0,c,s)                  # the squares the photo was saved in
    g=np.repeat(g[...,None],3,-1)
    G=cv2.resize(g*A[...,None],(W,H),interpolation=cv2.INTER_AREA); A=cv2.resize(A,(W,H),interpolation=cv2.INTER_AREA); G=np.where(A[...,None]>.02,G/np.maximum(A,.02)[...,None],.5); G=np.clip(G,0,1)
    im=Image.fromarray((np.dstack([G,A])*255).round().astype(np.uint8),'RGBA'); f=f'app2/public/p/{k}-tone.webp'; im.save(f,'WEBP',quality=82,alpha_quality=80,method=6); return os.path.getsize(f)//1024
def peek(k,place):
    a=rgba(f'app2/public/p/{k}-on.webp'); h,w=a.shape[:2]; b=np.array([int(FIELD[k][i:i+2],16) for i in (1,3,5)],np.float32)/255; I=a[...,:3]*a[...,3:]+b*(1-a[...,3:])
    x0,y0,x1,y1=PEOPLE[k]['gem']['box']; dx,dy,z=PEEK[place]; cw=z*w; ch=cw*1.3; cx=((x0+x1)/2+dx)*w; cy=(y0+y1)/2*h+dy*w; L=min(max(0,cx-cw/2),w-cw); T=min(max(0,cy-ch/2),max(0,h-ch)); c=I[round(T):round(T+ch),round(L):round(L+cw)]
    im=Image.fromarray((np.clip(c,0,1)*255).round().astype(np.uint8)).resize((156,203),Image.LANCZOS); f=f'app2/public/p/{k}-peek.webp'; im.save(f,'WEBP',quality=80,method=6); return os.path.getsize(f)//1024
def hang(k):
    f=f'app2/public/p/{k}-whole.webp'; im=Image.open(f).convert('RGBA'); a=np.asarray(im.getchannel('A'))>150; h,w=a.shape
    if k in UP:
        y=0
        while y<h*.14:                                                              # both ends in the top row, or there is only one
            on=np.flatnonzero(a[y]); 
            if len(on) and on.min()<w*.5<on.max() and (k!='pearl-crescent-pendant'): break
            if k=='pearl-crescent-pendant' and len(on)>w*.05: break
            y+=1
        y=min(h-1,y+2); im=im.crop((0,y,w,h))
    else: y=0
    im.save(f,'WEBP',quality=88,alpha_quality=92,method=5); WHOLE[k]|=dict(ar=round(im.height/im.width,4),run='up' if k in UP else 'down'); return y
if __name__=='__main__':
    P=[p for p in json.load(open('app2/src/pieces.json')) if p['key'] in FIELD and p['key'] in PEOPLE]; ks=sys.argv[1:] or [p['key'] for p in P]; place={p['key']:p['place'] for p in P}; page={'emerald-carre-bracelet','kiss-knot-bangle','lilac-papillon-ring','bold-dome-huggies','emerald-deco-hoops','petite-bow-studs','bold-nocturne-drops','monochrome-enamel-hoops','prism-pear-drop-hoops','heart-solitaire-huggies','two-tone-heart-snake-chain','molten-panel-bracelet','pearl-legacy-necklace','navy','rouge','pink','amethyst','noir','crystal','silver'}
    t=[tone(k) for k in ks]; q=[peek(k,place[k]) for k in ks if k in page]; print('tone',len(t),sum(t),'KB; peek',len(q),sum(q),'KB')
    r={k:hang(k) for k in ks if k in UP+DOWN and 'run' not in WHOLE[k]}; json.dump(WHOLE,open('whole.json','w'),indent=0); print('trimmed',r)
