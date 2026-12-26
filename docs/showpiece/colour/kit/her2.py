"""The second photograph of the seven baguettes on her (one pose in all colours), as two layers for the shop's rating: her without the wall, and the bracelet alone.
   app2/public/p/<key>-her2.webp   app2/public/p/<key>-her2gem.webp   measures: her2.json      python3 her2.py [keys]"""
import sys, os, json; sys.path[:0]=['py','.']
import numpy as np, cv2
from PIL import Image
from people import FAM, W, lift, rim, skin, grade, opened, on_her
from jewel import clean, even, WORN
SEG='seg/her2-navy.png'; TO=json.load(open('skin-to.json')) if os.path.exists('skin-to.json') else None
def make(k):
    im=Image.open(f'hi/full_{FAM[k]}__her.jpg').convert('RGB'); w=min(W,im.width); h=round(im.height*w/im.width); I=np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)
    m=np.asarray(Image.open(f'cut/{k}-her-mask.png').convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    if k=='pink':
        from mauve import rose
        g=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),1.5)[...,None]; I=I*(1-g)+rose(I)*g
    I/=255; a=np.asarray(Image.open(SEG).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255; raw=I; t=skin(I,a); I=grade(I,t,TO or t); G,a=lift(I,a); G=rim(G,a)
    f=f'app2/public/p/{k}-her2.webp'; Image.fromarray((np.dstack([G,a])*255).round().clip(0,255).astype(np.uint8),'RGBA').save(f,'WEBP',quality=80,alpha_quality=80,method=5)
    C,m=clean(even(raw*255,k,WORN),m,(.42,.92)); ys,xs=np.where(m>.03); p=6; x0,y0,x1,y1=max(0,xs.min()-p),max(0,ys.min()-p),min(w,xs.max()+p),min(h,ys.max()+p)
    q=f'app2/public/p/{k}-her2gem.webp'; Image.fromarray(np.dstack([C,m*255]).round().clip(0,255).astype(np.uint8)[y0:y1,x0:x1],'RGBA').save(q,'WEBP',quality=86,alpha_quality=90,method=5)
    # the part of the photo below which the wall is hers alone: how far her shoulders reach is read off the cut-out
    d=dict(on=f'p/{k}-her2.webp',ar=round(h/w,4),fy=round(float((y0+y1)/2/h),4),gem=dict(src=f'p/{k}-her2gem.webp',box=[round(float(v),4) for v in (x0/w,y0/h,x1/w,y1/h)])); return k,d,os.path.getsize(f)//1024,os.path.getsize(q)//1024
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    D=json.load(open('her2.json')) if os.path.exists('her2.json') else {}
    with ProcessPoolExecutor(3) as ex:
        for k,d,a,b in ex.map(make,sys.argv[1:] or list(FAM)): D[k]=d; print(k,d['gem']['box'],d['fy'],a,b,'KB')
    json.dump(D,open('her2.json','w'),indent=1)
