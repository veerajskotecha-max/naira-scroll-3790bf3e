"""PYTHONPATH=py python3 r8/judges.py   puts the pictures of r8/s together for the judges in r8/judges, large enough to read"""
import glob, os, sys
sys.path[:0]=['py']
from PIL import Image
S='r8/s/'; O='r8/judges/'; os.makedirs(O,exist_ok=True)
G=8
def grid(out, files, n, h=None, q=86):
    ims=[Image.open(f).convert('RGB') for f in files]
    if h: ims=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
    w=max(i.width for i in ims)+G; t=max(i.height for i in ims)+G; rows=-(-len(ims)//n)
    s=Image.new('RGB',(w*min(n,len(ims))-G,t*rows-G),'white')
    for k,i in enumerate(ims): s.paste(i,((k%n)*w,(k//n)*t))
    s.save(O+out,quality=q); print(out,s.size,len(ims))
def cut(out, src, a, b, n):
    """columns a to b of n of a long strip"""
    i=Image.open(S+src).convert('RGB'); w=(i.width+G)/n
    i=i.crop((round(a*w),0,min(i.width,round(b*w)-G),i.height)); i.save(O+out,quality=88); print(out,i.size)
def same(out, src, most=2576):
    i=Image.open(S+src).convert('RGB')
    if max(i.size)>most: k=most/max(i.size); i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS)
    i.save(O+out,quality=88); print(out,i.size)
f=sorted(glob.glob(S+'firsts/*.png')); assert len(f)==20
grid('first-screens-390x844-a.jpg',f[:10],5,844); grid('first-screens-390x844-b.jpg',f[10:],5,844)
f=sorted(glob.glob(S+'firsts-small/*.png')); assert len(f)==20
grid('first-screens-360x640.jpg',f,7,640)
for k,(a,b) in {'1-to-4':(0,4),'5-to-8':(4,8)}.items():
    cut(f'thumb-drawn-along-the-bracelet-{k}.jpg','drag-navy.jpg',a,b,8)
    for n in ('navy','dome','two','pearl'): cut(f'scroll-{"two-tone" if n=="two" else n}-{k}.jpg',f'way-{n}.jpg',a,b,8)
for k in '12': same(f'light-under-the-thumb-{k}.jpg',f'light-{k}.jpg')
same('strips-all-choices-navy.jpg','strips-all-choices-navy.jpg'); same('strips-all-choices-dome-picked.jpg','strips-all-choices-dome-picked.jpg')
cut('the-third-piece-navy-1-to-5.jpg','poster-navy.jpg',0,5,10); cut('the-third-piece-navy-6-to-10.jpg','poster-navy.jpg',5,10,10)
f=sorted(glob.glob(S+'posters-all.jpg.*.png')); assert len(f)==20,len(f)
grid('the-third-piece-all-20-pages-a.jpg',f[:10],5,844); grid('the-third-piece-all-20-pages-b.jpg',f[10:],5,844)
same('swipe-on-her-navy.jpg','swipe-navy.jpg'); same('the-tray-pearl.jpg','tray-pearl.jpg')
f=sorted(glob.glob(S+'set-kiss-*.jpg')); grid('she-wears-the-set-kiss.jpg',f,5,844)
same('she-goes-into-the-bag-navy.jpg','bag-her-navy.jpg',2962)
same('wrist-check-navy.jpg','fit-navy.jpg',4167); same('wrist-check-carre-360x640.jpg','fit-carre.jpg',2748)
same('bags-1-2-3-pieces-360x640.jpg','bags-1-2-3-pieces-360x640.jpg')
same('stones-counted-navy.jpg','count-navy.jpg'); same('the-ruler-15-pieces.jpg','the-ruler-15-pieces.jpg',2929)
same('the-day-it-comes-15-pages.jpg','the-day.jpg',2929); same('three-years-seven-days-15-pages.jpg','the-years.jpg',2929); same('the-rating-15-pages.jpg','the-rating.jpg',2929)
same('pincode-and-photographs-navy.jpg','pincode-and-photographs.jpg',2976)
same('names-at-the-end.jpg','names-at-the-end.jpg'); same('photographs.jpg','photographs.jpg'); same('slow-line-load.jpg','slow.jpg')
for n,(size,x) in {'navy':('390x844','x-navy'),'dome':('390x844','x-dome'),'pearl':('360x640','x-pearl')}.items():
    d=O+f'{n}-{size}/'; os.makedirs(d,exist_ok=True)
    for g in sorted(glob.glob(S+n+'/*')):
        b=os.path.splitext(os.path.basename(g))[0]; Image.open(g).convert('RGB').save(d+b+'.jpg',quality=88)
    Image.open(S+x+'/50-pincode-on-the-page.jpg').save(d+'29-pincode-typed-on-the-page.jpg',quality=88)
    print(n,len(os.listdir(d)))
