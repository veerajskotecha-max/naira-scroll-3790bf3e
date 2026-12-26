"""Her photograph for every piece the camera goes into, with where the jewel is."""
import sys,json; sys.path.insert(0,'py')
from PIL import Image,ImageDraw
d=[p for p in json.load(open('app2/src/colour.json')) if p.get('jewel') and p['jewel']['door'].get('table')]
o=Image.new('RGB',(330*len(d),480),'white')
for i,p in enumerate(d):
    h=p['her']; im=Image.open('app2/public/'+h['on']).convert('RGBA'); W,H=im.size
    bg=Image.new('RGBA',im.size,tuple(int(p['field'][k:k+2],16) for k in (1,3,5))+(255,)); bg.alpha_composite(im); g=ImageDraw.Draw(bg)
    x,y=h['fx']*W,h['fy']*H; r=W*.02; g.ellipse((x-r,y-r,x+r,y+r),outline='red',width=6)
    b=h.get('bh'); 
    if b: g.line((x+W*.05,y-b*W/2,x+W*.05,y+b*W/2),fill='yellow',width=6)
    t=bg.convert('RGB').resize((320,round(320*H/W))); o.paste(t,(330*i,0)); ImageDraw.Draw(o).text((330*i+4,462),f"{p['key'][:16]} {W}x{H} fx{h['fx']:.2f} fy{h['fy']:.2f} z{h['z']} bh{b}",fill='black')
    print(p['key'],W,H,h['fx'],h['fy'],h['z'],b,h.get('at'))
o.save('r7/ck/hers.jpg',quality=88); print(o.size)
