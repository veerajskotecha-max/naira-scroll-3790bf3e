"""PYTHONPATH=py:set python3 r11/specks.py   in every photo changed by set/*.py: single dots far darker or brighter than anything the shop's photo has near that place"""
import glob, os
import numpy as np, cv2
from PIL import Image
B='baguette-bracelet'; FAM=dict(navy=f'navy-{B}',rouge=f'rouge-{B}',pink=f'pink-{B}',amethyst=f'amethyst-{B}',noir=f'noir-{B}',crystal=f'crystal-{B}',silver=f'crystal-{B}-silver')
def look(T,I,name):
    T,I=[cv2.cvtColor(x,cv2.COLOR_RGB2GRAY).astype(np.int32) for x in (T,I)]; e=np.ones((61,61),np.uint8); lo,hi=cv2.erode(I.astype(np.uint8),e).astype(int),cv2.dilate(I.astype(np.uint8),e).astype(int); bad=((T<lo-14)|(T>hi+14))
    n,lab,st,_=cv2.connectedComponentsWithStats(bad.astype(np.uint8)); out=[(int(s[0]),int(s[1]),int(s[4])) for s in st[1:] if s[4]>=4]; print(f'{name:40s}',out[:6] or 'nothing')
for f in sorted(glob.glob('hi/true_*.jpg')):
    k=os.path.basename(f)[5:-4]; o=f'hi/full_{FAM[k]}__her.jpg' if k in FAM else f'hi/full_{k}-worn.jpg'; r=lambda p: np.asarray(Image.open(p).convert('RGB')); look(r(f),r(o),k)
    page,keep=f'app3/public/p/{k}-on.webp',next((q for q in (f'keep/on/{k}-on.webp',f'keep/v7/p/{k}-on.webp') if os.path.exists(q)),None)
    if keep and k not in FAM and r(page).shape==r(keep).shape: look(r(page),r(keep),k+', on the page')
