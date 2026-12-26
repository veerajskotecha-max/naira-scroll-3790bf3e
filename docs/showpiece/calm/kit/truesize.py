"""Every piece as she wears it in "Wear it with", in millimetres of her, beside what the shop states. Off by more than 6 in 100: said.   PYTHONPATH=py:set python3 c/truesize.py"""
import json, sys; sys.path[:0]=['py','set']
import numpy as np, cv2
from PIL import Image
from band import Band
A=json.load(open('set/arms.json')); N=json.load(open('set/necks.json')); E=json.load(open('set/ears.json')); C={p['key']:p for p in json.load(open('app3/src/calm.json'))}; bad=[]
def say(k,what,is_,should,ok=.06):
    r=is_/should; flag='' if abs(r-1)<=ok else '  <<<'; print(f'{k:28s} {what:24s} {is_:6.1f} mm, stated {should:5.1f}   x{r:.2f}{flag}'); bad.append(k) if flag else None
# the arms: the band measured in the picture itself, a dot of which is w/width centimetres
src=open('set/arms.py').read(); g={}; exec(src[:src.index('\n',src.index('\nTRUE=')+1)+1],g); ARM,TRUE=g['ARM'],g['TRUE']
ST={**{k:(56,5.0) for k in('navy','rouge','pink','amethyst','noir','crystal','silver')},'emerald-carre-bracelet':(54,4.4),'kiss-knot-bangle':(59,5.0),'molten-panel-bracelet':(None,10.0)}
for k,(across,thick) in ST.items():
    im=Image.open(f'hi/true_{k}.jpg'); W=im.width; m=np.asarray(Image.open(f'cut/{k}-true-mask.png').convert('L').resize(im.size)).astype(np.float32)/255; b=Band(m); cm=ARM[k]['cm']*TRUE[k]/W          # centimetres to a dot of the photo
    ys,xs=np.where(m>.5); P=np.stack([xs,ys],1).astype(np.float32); d=cv2.minAreaRect(P)[1]
    if across: say(k,'across her wrist',max(d)*cm*10,across)
    say(k,'its band',2*b.half*cm*10,thick)
for k,(what,mm) in {'lilac-papillon-ring':('butterfly, outline',24),'triple-coil-wrap-bangle':('across, outside',68),'prism-riviere-bracelet':('',0)}.items():
    q=ARM[k]; im=Image.open(q.get('f') or f'hi/full_{k}-worn.jpg'); m=np.asarray(Image.open(q.get('jewel') or f'cut/{k}-true-mask.png' if __import__('os').path.exists(f'cut/{k}-true-mask.png') else f'cut/{k}-mask.png').convert('L').resize(im.size)); ys,xs=np.where(m>128); d=sorted(cv2.minAreaRect(np.stack([xs,ys],1).astype(np.float32))[1]); cm=q['cm']*TRUE[k]/im.width
    if mm: say(k,what,(d[1] if k!='chevron-whisper-ring' else d[0])*cm*10,mm)
    else: print(f'{k:28s} box of it                {d[0]*cm*10:.1f} x {d[1]*cm*10:.1f} mm')
# the chevron: from its tip to its band along her finger, read off the photo by hand (its box also holds the curve of the band round her finger): 40 dots of the shop's photo, times .87 (set/ring.py)
q=ARM['chevron-whisper-ring']; say('chevron-whisper-ring','tip to band',40*.87*q['cm']*TRUE['chevron-whisper-ring']/896*10,9.5,.09)
# the Triple Coil: its three turns where they overlap, across the band (its outline runs two dots outside the wire on either side)
k='triple-coil-wrap-bangle'; im=Image.open(f'hi/true_{k}.jpg'); m=np.asarray(Image.open(f'cut/{k}-true-mask.png').convert('L').resize(im.size)).astype(np.float32)/255; b=Band(np.asarray(Image.open(f'cut/{k}-mask.png').convert('L').resize(im.size)).astype(np.float32)/255)
U,V=np.meshgrid(np.arange(-37,-31,.5),np.arange(-60,60,.5)); x,y=b.xy(U,V); on=cv2.remap(m,x,y,cv2.INTER_LINEAR)>.5; say(k,'three turns, side by side',(float(np.median(on.sum(0)*.5))-4)*ARM[k]['cm']*TRUE[k]/im.width*10,12,.1)
# the earrings: their height or width, cut out at the size stated
# (of the heart huggie the shop states the parts: a hoop of 15 mm and a heart of 6.5; with the link between them and the setting that is 25)
for k,(mm,by) in {'bold-dome-huggies':(16,'low'),'emerald-halo-c-hoops':(22,'low'),'prism-pear-drop-hoops':(21,'low'),'monochrome-enamel-hoops':(20,'low'),'bold-nocturne-drops':(23,'low'),'heart-solitaire-huggies':(25,'low'),'emerald-deco-hoops':(22,'low')}.items(): say(k,'height',(E[k]['low']+E[k]['high'])*10,mm)
# the necklaces: how large a part of each is in her photo (its place there by hand: widths of the photo)
def blob(k,box):
    im=Image.open(f'app3/public/p/{k}-on.webp').convert('RGB'); w=im.width; return im.crop([round(v*w) for v in box]),N[k]['w']/w
print('\nneeds a look:',sorted(set(bad)) or 'nothing')
