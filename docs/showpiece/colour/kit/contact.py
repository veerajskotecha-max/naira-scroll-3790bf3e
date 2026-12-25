import json,sys
from PIL import Image, ImageDraw, ImageFont
# contact.py <kind> <category> <out> [offset] [cols] [cell w] [cell h]
kind,cat,out=sys.argv[1:4]; off=int(sys.argv[4]) if len(sys.argv)>4 else 0; cols=int(sys.argv[5]) if len(sys.argv)>5 else 10; cw=int(sys.argv[6]) if len(sys.argv)>6 else 170; ch=int(sys.argv[7]) if len(sys.argv)>7 else 212; n=cols*4
import os
K=json.load(open('kinds.json')); L=[k for k in K if k['c']==cat and os.path.exists(f"th/{k['h']}__{kind}.jpg")][off:off+n]
rows=(len(L)+cols-1)//cols; s=Image.new('RGB',(cols*cw,rows*(ch+16)),'white'); d=ImageDraw.Draw(s)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',9)
for i,k in enumerate(L):
    im=Image.open(f"th/{k['h']}__{kind}.jpg").convert('RGB'); r=max(cw/im.width,ch/im.height); im=im.resize((round(im.width*r)+1,round(im.height*r)+1)); x=(im.width-cw)//2; y=(im.height-ch)//2; im=im.crop((x,y,x+cw-3,y+ch))
    X=(i%cols)*cw; Y=(i//cols)*(ch+16); s.paste(im,(X,Y)); d.text((X+2,Y+ch+2),k['h'][:30],fill='black',font=f)
s.save(out,quality=84); print(out,s.size,len(L))
