"""python3 sheet.py <out.jpg> <columns> <scale> <picture>...   pictures side by side"""
import sys
from PIL import Image
out,c,k=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); a=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
a=[i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS) for i in a]; w=max(i.width for i in a); h=max(i.height for i in a)
o=Image.new('RGB',(c*(w+10)-10,((len(a)+c-1)//c)*(h+10)-10),(255,255,255)); [o.paste(i,((n%c)*(w+10),(n//c)*(h+10))) for n,i in enumerate(a)]; o.save(out,quality=90); print(o.size)
