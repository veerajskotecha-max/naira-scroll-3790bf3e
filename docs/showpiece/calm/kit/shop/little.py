"""Small versions of two pictures that are shown small on a first screen: her wearing it (the window "On her" beside the
baguette bracelet) and the stones to choose the colour by. Run after export.py, before data2.ts. Writes little.json."""
import json,io,os,hashlib
from PIL import Image
S='S/'; PUB=S+'ship/public'; J=PUB+'/assets/j/'
D=json.load(open(S+'trial/ship/merged.json')); NEW=json.load(open(S+'trial/ship/pictures.json')); out={}
def small(ref,w,q,name):
    f,_,ar=NEW[ref].partition('#'); im=Image.open(PUB+f); im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS); b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); raw=b.getvalue()
    file=f"{name}-{hashlib.sha1(raw).hexdigest()[:8]}.webp"; open(J+file,'wb').write(raw); return '/assets/j/'+file+(f'#{ar}' if ar else ''),len(raw),os.path.getsize(PUB+f)
for p in D['all']:
    if not p.get('link'): continue
    h=p['handle']; o={}
    o['link'],a,b=small(p['link'],84,86,h+'-stone-small')
    if p['jewel'].get('shade') and p['her'].get('near'): o['peek'],c,d=small(p['her']['near'],364,80,h+'-worn-near-small'); print(h,'stone',b//1024,'->',round(a/1024,1),'KB, on her',d//1024,'->',c//1024,'KB')
    out[h]=o
json.dump(out,open(S+'trial/ship/little.json','w'),indent=0); print(len(out))
