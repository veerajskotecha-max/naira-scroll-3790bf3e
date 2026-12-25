"""The family's own photographs once more, with the far stones that are still mauve in the photo in their own colour (mauve.py):
   python3 family.py  ->  app/public/p/<colour>-macro.webp, -still.webp and -link.webp for navy, rouge, noir and crystal"""
import sys, os; sys.path.insert(0,'py')
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from mauve import mauve
OUT='app/public/p'
PTS=[(365,128),(372,112),(640,86),(664,90),(690,112),(706,190),(724,285),(716,330),(724,700),(742,742),(734,768),(708,784),(668,776),(655,762),(505,778),(486,808),(452,814),(430,800),(416,762),(402,742),(380,560),(372,420),(352,150)]
def one(k):
    for kind in ('macro','still'):
        im=Image.open(f'hi/full_{k}-baguette-bracelet__{kind}.jpg').convert('RGB'); im=Image.fromarray(mauve(np.asarray(im).astype(np.float32),k).round().clip(0,255).astype(np.uint8))
        o=im if im.width<=1288 else im.resize((1288,round(im.height*1288/im.width)),Image.LANCZOS); o.save(f'{OUT}/{k}-{kind}.webp','WEBP',quality=80,method=6)
        if kind=='macro':
            W=im.width; z=4; q=W/1200/3; pts=[(x*q,int(.55*1200)*W/1200+y*q) for x,y in PTS]
            m=Image.new('L',(W*z//2,W*z//2),0); ImageDraw.Draw(m).polygon([(x*z/2,y*z/2) for x,y in pts],fill=255); m=m.filter(ImageFilter.GaussianBlur(1.6)).resize((W,W),Image.LANCZOS)
            im.putalpha(m); b=(int(min(x for x,_ in pts))-3,int(min(y for _,y in pts))-3,int(max(x for x,_ in pts))+4,int(max(y for _,y in pts))+4); im.crop(b).save(f'{OUT}/{k}-link.webp','WEBP',quality=90,method=6,exact=False)
    return k,[os.path.getsize(f'{OUT}/{k}-{x}.webp')//1024 for x in ('macro','still','link')],Image.open(f'{OUT}/{k}-link.webp').size
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(one,('navy','rouge','noir','crystal')): print(*r)
