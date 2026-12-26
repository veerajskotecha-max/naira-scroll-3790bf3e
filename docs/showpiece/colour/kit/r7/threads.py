"""python3 r7/threads.py <folder>   rows of one pixel that differ from the rows above and below them along most of the screen"""
import sys, glob, os
sys.path.insert(0,'py')
import numpy as np
from PIL import Image
found=0; looked=0
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.int16); h,w,_=a.shape; looked+=1
    dpr=float(os.path.basename(f).rsplit('-',2)[1])
    for t in (1,2):
        up,mid,dn=a[:-2*t],a[t:-t],a[2*t:]
        near=np.abs(up-dn).max(2)<=3                       # the same colour above and below
        off=np.minimum(np.abs(mid-up).max(2),np.abs(mid-dn).max(2))>=3   # and another one between
        share=(near&off).mean(1)
        for y in np.nonzero(share>.34)[0]:
            r=y+t; d=np.minimum(np.abs(a[r]-a[r-t]).max(1),np.abs(a[r]-a[r+t]).max(1)); found+=1
            print(os.path.basename(f),f'row {r} = {r/dpr:.1f}px of {h/dpr:.0f}  over {share[y]*100:.0f}% of the width, by {np.percentile(d,90):.0f} levels')
print(looked,'pictures',found,'lines')
