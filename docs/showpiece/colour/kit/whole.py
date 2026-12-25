"""The whole piece, cut out and trimmed: python3 whole.py [names]  ->  app2/public/p/<name>-whole.webp + whole.json {src, ar, w}
   Same cleaning as jewel.py, without a shadow: the blocks these pieces lie on have edges, and their shadows bend over them."""
import sys, os, json; sys.path.insert(0,'py')
import numpy as np, cv2
from scipy import ndimage as nd
from PIL import Image
from jewel import clean, even
from mauve import mauve
F='baguette-bracelet'; FAM=dict(navy=f'navy-{F}',rouge=f'rouge-{F}',pink=f'pink-{F}',amethyst=f'amethyst-{F}',noir=f'noir-{F}',crystal=f'crystal-{F}',silver=f'crystal-{F}-silver')
SHORT={'pearl-legacy-necklace':'pearl','emerald-carre-bracelet':'carre','kiss-knot-bangle':'knot','bold-dome-huggies':'dome'}
OUT={}; PALE={}; CLOSE={}   # polygons (shares of the photo) to leave out: whole, or only the pale plaster in them
exec(open('whole_out.py').read()) if os.path.exists('whole_out.py') else None
def src(n):
    if n in CLOSE: return CLOSE[n]
    if n in FAM: return f'hi/full_{FAM[n]}__still.jpg',(f'seg/{n}-still.png' if os.path.exists(f'seg/{n}-still.png') else 'seg/navy-still.png')
    for f in (f'hi/full_{n}-still.jpg',f'whole/{n}.jpg'):
        if os.path.exists(f): break
    return f,f'seg/{SHORT.get(n,n)}-still.png'
def make(n,most=880):
    f,m=src(n); im=Image.open(f).convert('RGB'); k=min(1,2048/im.width); w,h=round(im.width*k),round(im.height*k); rgb=mauve(even(np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32),n if n not in FAM else ''),n)
    a=np.asarray(Image.open(m).convert('L').resize((w,h),Image.LANCZOS)).astype(np.float32)/255
    if n in OUT:
        c=np.zeros((h,w),np.uint8); [cv2.fillPoly(c,[np.array([(x*w,y*h) for x,y in q],np.int32)],1) for q in OUT[n]]; a=a*(1-c)
    if n in PALE:
        c=np.zeros((h,w),np.uint8); [cv2.fillPoly(c,[np.array([(x*w,y*h) for x,y in q],np.int32)],1) for q in PALE[n]]
        hsv=cv2.cvtColor(cv2.GaussianBlur(rgb,(0,0),1.4).astype(np.uint8),cv2.COLOR_RGB2HSV); pale=((hsv[...,1]<92)&(hsv[...,2]>150)&(c>0)).astype(np.uint8)
        pale=cv2.morphologyEx(pale,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); l2,k2=nd.label(pale); big=nd.sum(pale,l2,range(1,k2+1)) if k2 else []
        pale=np.isin(l2,[i+1 for i,v in enumerate(big) if v>400]); a=a*(1-cv2.GaussianBlur(nd.binary_dilation(pale,iterations=3).astype(np.float32),(0,0),1))
    lab,cnt=nd.label(a>.5)                                                       # crumbs are not part of the piece
    if cnt>1: size=nd.sum(np.ones_like(a),lab,range(1,cnt+1)); keep=nd.binary_dilation(np.isin(lab,[i+1 for i,v in enumerate(size) if v>size.max()*.012]),iterations=4); a=a*keep
    if n in CLOSE: yy,xx=np.mgrid[0:h,0:w]; e=np.minimum.reduce([yy/h,1-xx/w]); e=np.clip((e-.085)/.17,0,1); a=a*(e*e*(3-2*e))
    c,a=clean(rgb,a,*(((.02,.98),) if n in CLOSE else ())); ys,xs=np.where(a>.25); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    o=Image.fromarray(np.dstack([c,a*255]).round().clip(0,255).astype(np.uint8)[y0:y1,x0:x1],'RGBA'); q=min(1,most/max(o.size)); o=o.resize((max(1,round(o.width*q)),max(1,round(o.height*q))),Image.LANCZOS) if q<1 else o
    g=f'app2/public/p/{n}-whole.webp'; o.save(g,'WEBP',quality=84,alpha_quality=90,method=5); return dict(src=f'p/{n}-whole.webp',ar=round(o.height/o.width,4),px=o.width,span=round((x1-x0)/w,3),kb=os.path.getsize(g)//1024)
if __name__=='__main__':
    P=[p['key'] for p in json.load(open('app2/src/pieces.json'))]; J=json.load(open('whole.json')) if os.path.exists('whole.json') else {}
    names=[n for n in (sys.argv[1:] or P) if os.path.exists(src(n)[0]) and os.path.exists(src(n)[1])]
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for n,r in zip(names,ex.map(make,names)): J[n]=r
    json.dump(J,open('whole.json','w'),indent=0); print(len(names),'made; none yet for',[n for n in P if n not in J])
