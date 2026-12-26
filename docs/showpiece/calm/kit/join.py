"""python3 join.py <folder> <out.jpg> [scale]   the pictures of a folder side by side"""
import sys, glob
from PIL import Image
d,out=sys.argv[1:3]; k=float(sys.argv[3]) if len(sys.argv)>3 else .5
ims=[Image.open(f).convert('RGB') for f in sorted(glob.glob(d+'/*.png'))]; ims=[i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS) for i in ims]
s=Image.new('RGB',(sum(i.width+14 for i in ims)-14,max(i.height for i in ims)),(150,146,140)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+14
s.save(out,quality=90); print(s.size)
