# Contact sheet: python3 sheet.py <out.jpg> <columns> <width of each> <pictures…>
import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims]
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
g=14; H=sum(max(i.height for i in r)+g for r in rows)+g
s=Image.new('RGB',(cols*(w+g)+g,H),(150,146,142)); y=g
for r in rows:
    for k,i in enumerate(r): s.paste(i,(g+k*(w+g),y))
    y+=max(i.height for i in r)+g
s.save(out,quality=88); print(out,s.size)
