"""Every stone the camera goes into, large, with the traced window on it."""
import sys,json; sys.path.insert(0,'py')
from PIL import Image,ImageDraw
d={p['key']:p for p in json.load(open('app2/src/colour.json')) if p.get('jewel') and p['jewel']['door'].get('table')}
out=[]
for k in sys.argv[2:] or [k for k in d if k in('navy','emerald-carre-bracelet','petite-bow-studs','prism-pear-drop-hoops','emerald-deco-hoops','lilac-papillon-ring')]:
    j=d[k]['jewel']; im=Image.open('app2/public'+j['src'].replace('./','/') if not j['src'].startswith('p/') else 'app2/public/'+j['src']).convert('RGBA')
    W,H=im.size; t=j['door']['table']; xs=[p[0]*W for p in t]; ys=[p[1]*H for p in t]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; r=max(max(xs)-min(xs),max(ys)-min(ys))*1.0
    bg=Image.new('RGBA',im.size,tuple(int(d[k]['field'][i:i+2],16) for i in (1,3,5))+(255,)); bg.alpha_composite(im)
    c=bg.convert('RGB').crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))); s=900/c.width; c=c.resize((900,900),Image.LANCZOS)
    e=c.copy(); g=ImageDraw.Draw(e); pts=[((x-(int(cx-r)))*s,(y-int(cy-r))*s) for x,y in zip(xs,ys)]; g.line(pts+[pts[0]],fill='white',width=2)
    for i,(x,y) in enumerate(pts): g.text((x+3,y+3),str(i),fill='yellow')
    out.append((k,c,e)); print(k,im.size,'crop',int(cx-r),int(cy-r),round(2*r),'scale',round(s,2),j['w'],j.get('tilt'),j['door'].get('roll'))
o=Image.new('RGB',(900*len(out),1800))
for i,(k,c,e) in enumerate(out): o.paste(c,(900*i,0)); o.paste(e,(900*i,900))
o.save(sys.argv[1],quality=92); print(o.size)
