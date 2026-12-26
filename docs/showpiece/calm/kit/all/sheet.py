import sys,glob
from PIL import Image,ImageOps
d,o,n,t=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); F=sorted(f for f in (sys.argv[5:] or glob.glob(d+'/*.jpg')))
s=Image.new('RGB',(n*(t+6),-(-len(F)//n)*(t+6)),'#88a')
for i,f in enumerate(F): im=Image.open(f).convert('RGB'); im.thumbnail((t,t)); s.paste(im,((i%n)*(t+6),(i//n)*(t+6)))
s.save(o,quality=84); print(s.size,len(F))
