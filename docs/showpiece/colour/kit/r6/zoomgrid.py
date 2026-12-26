"""python3 r6/zoomgrid.py <photo> <x0> <y0> <x1> <y1> <step> <out.jpg> [points.json key]   a piece of a photo, large, with a grid in shares of the photo"""
import sys,json; sys.path.insert(0,'py')
from PIL import Image, ImageDraw
f,x0,y0,x1,y1,step,out=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
im=Image.open(f).convert('RGB'); W,H=im.size
c=im.crop((round(x0*W),round(y0*H),round(x1*W),round(y1*H))); k=2000/c.width; c=c.resize((2000,round(c.height*k)),Image.LANCZOS); d=ImageDraw.Draw(c)
n=round((x1-x0)/step)
for i in range(n+2):
    v=(int(x0/step)+i)*step; X=(v-x0)*W*k
    if 0<=X<2000: d.line([(X,0),(X,c.height)],fill=(255,0,0) if round(v/step)%5==0 else (255,140,140)); d.text((X+2,2),f'{v:.2f}'[1:],fill=(200,0,0))
for i in range(round((y1-y0)/step)+2):
    v=(int(y0/step)+i)*step; Y=(v-y0)*H*k
    if 0<=Y<c.height: d.line([(0,Y),(2000,Y)],fill=(0,0,255) if round(v/step)%5==0 else (140,140,255)); d.text((2,Y+2),f'{v:.2f}'[1:],fill=(0,0,200))
if len(sys.argv)>9:
    P=json.load(open(sys.argv[8]))[sys.argv[9]]; d.line([((p[0]-x0)*W*k,(p[1]-y0)*H*k) for p in P+P[:1]],fill=(0,255,0),width=3)
c.save(out,quality=90); print(c.size)
