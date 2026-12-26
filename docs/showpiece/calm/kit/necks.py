"""python3 c/necks.py <out.jpg>   the eight necklaces as she wears them, cut close, all at one scale (100 dots a centimetre) with a grid of centimetres: to read each one's size by eye."""
import json, sys
from PIL import Image, ImageDraw
N=json.load(open('set/necks.json')); D={p['handle']:p for p in json.load(open('app3/src/calm.json'))}
SAID={'v-bar-teardrop-necklace':'drop 10 x 14, bars 17, chain 3.5','serpentine-whisper-chain':'stone 10, chain 2','clover-garland-necklace':'clovers 8.5','pearl-legacy-necklace':'pearls 9-11','duo-link-necklace':'links 20 x 7','pearl-crescent-pendant':'pearl 10','two-tone-heart-snake-chain':'hearts 8.5, chain 3','bow-pear-drop-necklace':'15 tall, bow 10 wide'}
Z=100; W,H=6.0,5.6; sheet=Image.new('RGB',(4*620,2*600),(150,146,140))
for i,(k,q) in enumerate(N.items()):
    im=Image.open(f'app3/public/p/{k}-on.webp').convert('RGB'); per=im.width/q['w']; x,y=max(D[k]['her']['bust']['line'],key=lambda p:p[1]); x0,y0=x-W/2,y-H+1.0
    c=im.resize((int(W*Z),int(H*Z)),Image.LANCZOS,box=(max(0,x0*per),max(0,y0*per),min(im.width,(x0+W)*per),min(im.height,(y0+H)*per)))
    d=ImageDraw.Draw(c)
    for j in range(int(W*2)+1): d.line([(j*50,0),(j*50,c.height)],fill=(255,255,255) if j%2==0 else (225,205,190),width=1)
    for j in range(int(H*2)+1): d.line([(0,j*50),(c.width,j*50)],fill=(255,255,255) if j%2==0 else (225,205,190),width=1)
    d.rectangle([0,0,420,22],fill=(255,255,255)); d.text((6,5),f'{k}: {SAID[k]} mm',fill=(0,0,0)); sheet.paste(c,((i%4)*620,(i//4)*600))
sheet.save(sys.argv[1],quality=92); print(sheet.size)
