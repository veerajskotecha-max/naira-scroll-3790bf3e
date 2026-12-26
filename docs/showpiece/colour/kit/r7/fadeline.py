"""python3 r7/fadeline.py <dpr> <png…>   the biggest step away from the page's own colour in the last rows of the photo"""
import sys; sys.path.insert(0,'py')
from PIL import Image
import numpy as np
d=float(sys.argv[1])
for p in sys.argv[2:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); f=np.median(a[-4:].reshape(-1,3),0)
    e=[np.abs(np.median(r,0)-f).max() for r in a]; b=round(30*d)
    print(p.split('/')[-1],' '.join(f'{(y-b)/d:.1f}:{e[y]:.0f}' for y in range(b-round(3*d),b+round(3*d)+1)))
