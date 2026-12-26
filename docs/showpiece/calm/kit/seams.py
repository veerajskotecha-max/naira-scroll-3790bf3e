"""PYTHONPATH=py:set python3 r11/seams.py   every photo changed by set/*.py against the shop's own: is there a straight edge where the changed part ends?"""
import sys, glob, os; sys.path[:0]=['py','set']
import numpy as np
from PIL import Image
B='baguette-bracelet'; FAM=dict(navy=f'navy-{B}',rouge=f'rouge-{B}',pink=f'pink-{B}',amethyst=f'amethyst-{B}',noir=f'noir-{B}',crystal=f'crystal-{B}',silver=f'crystal-{B}-silver')
def score(D):
    """the longest straight run (in dots) along which the difference jumps, rows and columns"""
    best=(0,None)
    for name,E in (('row',D),('column',D.transpose(1,0,2))):
        j=np.abs(np.diff(E,axis=0)).max(2)      # from one line to the next
        k=np.cumsum(np.pad((j>9).astype(np.int32),((0,0),(1,0))),1); W=40; run=k[:,W:]-k[:,:-W]           # so many of 40 dots in a row
        c=run.max(1); 
        # a seam: this line jumps, its neighbours do not
        n=np.maximum(np.roll(c,3),np.roll(c,-3)); e=c-n; i=int(e.argmax()); 
        if e[i]>best[0]: best=(int(e[i]),(name,i,int(run[i].argmax())))
    return best
for f in sorted(glob.glob('hi/true_*.jpg')):
    k=os.path.basename(f)[5:-4]; o=f'hi/full_{FAM[k]}__her.jpg' if k in FAM else f'hi/full_{k}-worn.jpg'; T=np.asarray(Image.open(f).convert('RGB')).astype(np.int32); I=np.asarray(Image.open(o).convert('RGB')).astype(np.int32)
    s=score(T-I); print(f'{k:26s} photo: {s}', end='')
    page,keep=f'app3/public/p/{k}-on.webp',next((q for q in (f'keep/on/{k}-on.webp',f'keep/v7/p/{k}-on.webp') if os.path.exists(q)),None)
    if keep and os.path.exists(page):
        P,Q=[np.asarray(Image.open(q).convert('RGB')).astype(np.int32) for q in (page,keep)]
        print('   on the page:',score(P-Q) if P.shape==Q.shape else 'another size')
    else: print()
