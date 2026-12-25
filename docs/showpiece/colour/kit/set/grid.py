"""A photo with a measuring grid: python3 set/grid.py <photo> <out> [y0 y1 x0 x1 width]"""
import sys
from PIL import Image,ImageDraw
f,out=sys.argv[1:3]; y0,y1,x0,x1,w=[float(v) for v in (sys.argv[3:]+['0','1','0','1','1150'][len(sys.argv[3:]):])]; w=int(w)
im=Image.open(f).convert('RGB'); W,H=im.size; c=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H))); s=w/c.width; c=c.resize((w,round(c.height*s)),Image.LANCZOS); g=ImageDraw.Draw(c); n=20 if (x1-x0)>.6 else 50
for t in range(0,n+1):
    x=(t/n-x0)*W*s
    if 0<=x<w: g.line((x,0,x,c.height),fill=(255,255,255) if t%2==0 else (110,110,110)); g.text((x+2,2),f'{t/n:.2f}',fill='white')
    y=(t/n-y0)*H*s
    if 0<=y<c.height: g.line((0,y,w,y),fill=(255,255,255) if t%2==0 else (110,110,110)); g.text((2,y+2),f'{t/n:.2f}',fill='white')
c.save(out,quality=88); print(out,im.size,c.size)
