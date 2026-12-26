"""python3 ends.py   A necklace that the shop photographed without its ends is shown hanging: its chain goes out softly at the edge of the photo instead of being cut there.
   Always works from the untouched copies in keep/, so it can be run again."""
import sys, json, os, shutil; sys.path.insert(0,'py')
import numpy as np
from PIL import Image
P=json.load(open('app2/src/colour.json'))
for d in P:
    w=d['whole']; run=w.get('run')
    if not run: continue
    f='app2/public/'+w['src']; k='keep/'+os.path.basename(f)
    if not os.path.exists(k): shutil.copy(f,k)
    a=np.asarray(Image.open(k).convert('RGBA')).astype(np.float32); H,W=a.shape[:2]; L=.19*max(W,.66*H); y=np.arange(H) if run=='up' else np.arange(H)[::-1]
    t=np.clip((y-.01*L)/L,0,1); t=t*t*(3-2*t); a[...,3]*=t[:,None]
    Image.fromarray(a.round().astype(np.uint8),'RGBA').save(f,'WEBP',quality=88,alpha_quality=90,method=6); print(d['handle'],(W,H),run,round(L),os.path.getsize(f)//1024,'KB')
