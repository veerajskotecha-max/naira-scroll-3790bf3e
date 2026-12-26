"""python3 lamp/grid.py <key> <x0,y0,x1,y1> <step> <out> [polygon json]  —  a close-up enlarged, with a grid in shares of the photo"""
import sys, json; sys.path.insert(0,'py')
from PIL import Image, ImageDraw, ImageFont
key,box,step,out=sys.argv[1:5]; x0,y0,x1,y1=map(float,box.split(',')); step=float(step)
im=Image.open(f'app2/public/p/{key}-jewel.webp').convert('RGBA'); W,H=im.size
bg=Image.new('RGBA',im.size,(90,110,130,255)); bg.alpha_composite(im); c=bg.convert('RGB').crop((round(x0*W),round(y0*H),round(x1*W),round(y1*H)))
s=min(1500/c.width,1500/c.height); c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS); d=ImageDraw.Draw(c); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
P=lambda x,y:((x-x0)*W*s,(y-y0)*H*s)
i=round(x0/step)
while i*step<=x1:
    x=P(i*step,0)[0]; d.line([(x,0),(x,c.height)],fill=(0,255,255) if i%5==0 else (0,120,140),width=1); d.text((x+2,2),f'{i*step:.3g}',fill=(255,255,0),font=f); i+=1
i=round(y0/step)
while i*step<=y1:
    y=P(0,i*step)[1]; d.line([(0,y),(c.width,y)],fill=(0,255,255) if i%5==0 else (0,120,140),width=1); d.text((2,y+2),f'{i*step:.3g}',fill=(255,255,0),font=f); i+=1
if len(sys.argv)>5:
    for q in json.load(open(sys.argv[5])).get(key,[]): d.line([P(*p) for p in q+q[:1]],fill=(255,0,80),width=2)
c.save(out,quality=88); print(c.size)
