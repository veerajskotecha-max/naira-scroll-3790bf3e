"""like flat.py, along the line of the first mask: PYTHONPATH=py:set python3 r11/flat2.py <mask for the line> <photo> <mask to show> <out> <scale>"""
import sys; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image, ImageDraw
from band import Band
m,f,g,out,z=sys.argv[1:6]; z=float(z); I=np.asarray(Image.open(f).convert('RGB')).copy(); h,w=I.shape[:2]; L=lambda p: np.asarray(Image.open(p).convert('L').resize((w,h),Image.LANCZOS)); b=Band(L(m).astype(np.float32)/255); s,u=b.strip(I,z,over=2.4,room=20); t,_=b.strip(L(g),z,over=2.4,room=20)
c=cv2.findContours((t>127).astype(np.uint8),cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]; s=s.copy(); cv2.drawContours(s,c,-1,(0,255,0),1); im=Image.fromarray(s); d=ImageDraw.Draw(im); H=im.height
for x in range(int(np.ceil(u[0]/10)*10),int(b.to+20),10): X=(x-u[0])*z; big=x%50==0; d.line((X,0,X,H if big else 10),fill=(255,0,0) if big else (255,255,255)); big and d.text((X+2,1),str(x),fill=(255,0,0))
for y in range(-int(2.4*b.half)//10*10,int(2.4*b.half)+1,10): d.line((0,(y+2.4*b.half)*z,im.width if y==0 else 14,(y+2.4*b.half)*z),fill=(0,255,255)); d.text((16,(y+2.4*b.half)*z-5),str(y),fill=(0,255,255))
im.save(out,quality=92); print(im.size)
