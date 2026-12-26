"""the arms as they are laid on her, close, on a plain ground: python3 r11/ends.py <out.jpg> <cm> <key> ..."""
import sys, json
from PIL import Image
import numpy as np
A=json.load(open('set/arms.json')); out,cm=sys.argv[1],float(sys.argv[2]); T=int(1900/min(4,len(sys.argv[3:]))); n=min(4,len(sys.argv[3:])); rows=-(-len(sys.argv[3:])//n); s=Image.new('RGB',(n*(T+8),rows*(T+8)),'white')
for i,k in enumerate(sys.argv[3:]):
    a=A[k]; import os
    f=next(p for p in (f'app2/public/{a["src"]}',f'app3/public/{a["src"]}') if os.path.exists(p)) if not os.environ.get('LIVE') else f'app3/public/{a["src"]}'
    im=Image.open(f).convert('RGBA'); z=im.width/a['w']; x,y=a['at'][0]*im.width,a['at'][1]*im.height; r=cm*z/2; g=Image.new('RGBA',(round(2*r),)*2,(196,205,214,255)); c=im.crop((round(x-r),round(y-r),round(x-r)+g.width,round(y-r)+g.height)); g.alpha_composite(c); s.paste(g.convert('RGB').resize((T,T),Image.LANCZOS),((i%n)*(T+8),(i//n)*(T+8))); print(k,f,im.size,round(z,1),'dots to a cm')
s.save(out,quality=92)
