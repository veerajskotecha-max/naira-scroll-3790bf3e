"""a band laid out flat with a ruler in dots of its photo: PYTHONPATH=py:set python3 r11/flat.py <key> <out.jpg> [mask] [photo] [scale]"""
import sys; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image, ImageDraw
from band import Band
k,out=sys.argv[1:3]; f=sys.argv[4] if len(sys.argv)>4 else f'hi/full_{k}-worn.jpg'; m=sys.argv[3] if len(sys.argv)>3 else f'cut/{k}-mask.png'; z=float(sys.argv[5]) if len(sys.argv)>5 else 4.
I=np.asarray(Image.open(f).convert('RGB')); h,w=I.shape[:2]; M=np.asarray(Image.open(m).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; b=Band(M); s,u=b.strip(I,z,over=1.7,room=30); im=Image.fromarray(s); d=ImageDraw.Draw(im)
H=im.height; v=lambda y:(y+1.7*b.half)*z
for x in range(int(np.ceil(u[0]/10)*10),int(b.to+30),10): X=(x-u[0])*z; big=x%50==0; d.line((X,0,X,H if big else 10),fill=(255,0,0) if big else (255,255,255),width=1); big and d.text((X+2,1),str(x),fill=(255,0,0))
for y in range(-int(1.7*b.half)//10*10,int(1.7*b.half)+1,10): d.line((0,v(y),im.width if y==0 else 14,v(y)),fill=(0,255,255),width=1); d.text((16,v(y)-5),str(y),fill=(0,255,255))
print(k,'half',round(b.half,1),'from',round(b.from_,1),'to',round(b.to,1),im.size)
rows=int(np.ceil(im.width/1700)); o=Image.new('RGB',(1700,rows*(H+8)),'white')
for i in range(rows): o.paste(im.crop((i*1700,0,min(im.width,(i+1)*1700),H)),(0,i*(H+8)))
o.save(out,quality=92)
