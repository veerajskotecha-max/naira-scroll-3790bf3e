"""python3 r7/grid.py <out.jpg> <columns> <pictures...>: pictures in rows"""
import sys; sys.path.insert(0,'py')
from PIL import Image
out,n,*fs=sys.argv[1:]; n=int(n); ims=[Image.open(f).convert('RGB') for f in fs]; w=max(i.width for i in ims)+8; h=max(i.height for i in ims)+8; n=min(n,len(ims)); rows=-(-len(ims)//n)
o=Image.new('RGB',(w*n-8,h*rows-8),'white')
for k,i in enumerate(ims): o.paste(i,(k%n*w,k//n*h))
m=2570
if o.width>m: o=o.resize((m,round(o.height*m/o.width)),Image.LANCZOS)
o.save(out,quality=88); print(out,o.size)
