import json, os, re
from concurrent.futures import ThreadPoolExecutor
import prep_lib as L
from pool import EAR,NECK,HAND
A=L.A
WORN={'two-tone-heart-snake-chain':2,'triple-coil-wrap-bangle':2}
OPEN=['emerald-carre-bracelet','prism-riviere-bracelet','kiss-knot-bangle','lilac-papillon-ring','bold-dome-huggies','emerald-deco-hoops','petite-bow-studs','pearl-legacy-necklace','molten-panel-bracelet','two-tone-heart-snake-chain','bold-nocturne-drops','monochrome-enamel-hoops','baguette-tennis-necklace','prism-pear-drop-hoops','heart-solitaire-huggies','v-bar-teardrop-necklace']
def kind(t,u):
    t=t.lower(); f=u.split('/')[-1].lower()
    if 'size guide' in t or 'size-guide' in f: return 'guide'
    if 'gift box' in t: return 'box'
    if 'worn on the wrist, close' in t: return 'wrist'
    if 'worn' in t or 'model' in t: return 'worn'
    if 'macro' in t or 'close' in t or 'detail' in t: return 'macro'
    return 'still' if t else 'none'
jobs=[]
for h in dict.fromkeys(EAR+NECK+HAND+['toggle-link-chain']+OPEN):
    if h in('baguette-huggies','navy-baguette-bracelet','baguette-tennis-bracelet'): continue
    n={}
    for u in A[h]['gallery']:
        k=kind(L.alt(A[h],u),u); n[k]=n.get(k,0)+1; i=n[k]
        if k=='worn' and i==WORN.get(h,1): jobs.append((u,f'{h}-worn',1050,80))
        if k=='still' and i==1: jobs.append((u,f'{h}-still',1200 if h in OPEN else 640,80))
        if k=='macro' and i==1 and h in OPEN: jobs.append((u,f'{h}-macro',1200,80))
        if k=='guide' and h in OPEN: jobs.append((u,f'{h}-guide',900,78))
def go(j):
    u,n,w,q=j; f=f'hi/full_{n}.jpg'; L.get(u,f); return L.save(f,f'{L.OUT}/{n}.webp',w,q)
with ThreadPoolExecutor(6) as ex: s=list(ex.map(go,jobs))
from PIL import Image
ar={}
for f in sorted(os.listdir(L.OUT)):
    if f.endswith('.webp'): im=Image.open(f'{L.OUT}/{f}'); ar[f[:-5]]=round(im.height/im.width,4)
json.dump(ar,open('ar.json','w'),indent=0); print(len(jobs),'photos',sum(s)//1024,'KB; all files',len(ar))
