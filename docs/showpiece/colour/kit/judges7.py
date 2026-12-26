"""python3 judges7.py   the judges' folder of round seven: every picture at a size at which it is seen whole and sharp"""
import glob, os, shutil
from PIL import Image
S='S/trial/'; A=S+'r7/s/'; J=S+'r7/judges/'
os.makedirs(J,exist_ok=True)
def sheet(fs,cols,wid,out):
    a=[Image.open(x).convert('RGB') for x in fs]; k=wid/a[0].width; h=max(round(i.height*k) for i in a); r=-(-len(a)//cols)
    o=Image.new('RGB',(cols*(wid+8)-8,r*(h+8)-8),'white')
    for i,x in enumerate(a): o.paste(x.resize((wid,round(x.height*k)),Image.LANCZOS),((i%cols)*(wid+8),(i//cols)*(h+8)))
    o.save(J+out,quality=88); print(out,len(a),o.size)
def halves(src,name,cols=8,a='1-to-4',b='5-to-8'):
    im=Image.open(A+src).convert('RGB'); w=(im.width+8)//cols; m=cols//2
    im.crop((0,0,w*m-8,im.height)).save(J+f'{name}-{a}.jpg',quality=88); im.crop((w*m,0,im.width,im.height)).save(J+f'{name}-{b}.jpg',quality=88); print(name,im.size)
f=sorted(glob.glob(A+'firsts/*.*')); sheet(f[:10],5,390,'first-screens-390x844-a.jpg'); sheet(f[10:],5,390,'first-screens-390x844-b.jpg')
sheet(sorted(glob.glob(A+'firsts-small/*.*')),7,300,'first-screens-360x640.jpg')
for n,m in (('way-navy','scroll-navy'),('way-dome','scroll-dome'),('way-two','scroll-two-tone'),('way-pearl','scroll-pearl')): halves(n+'.jpg',m)
halves('poster-navy.jpg','the-third-piece-navy',10,'1-to-5','6-to-10')
im=Image.open(A+'posters-all.jpg').convert('RGB'); w=(im.width+8)//10; print('posters',im.size)
im.crop((0,0,w*5-8,im.height)).save(J+'the-third-piece-all-20-pages-a.jpg',quality=88); im.crop((w*5,0,im.width,im.height)).save(J+'the-third-piece-all-20-pages-b.jpg',quality=88)
g=sorted(glob.glob(A+'set-kiss-*.jpg')); sheet(g,5,390,'she-wears-the-set-kiss.jpg')
shutil.copy(A+'bag-her-navy.jpg',J+'she-goes-into-the-bag-navy.jpg')
halves('drag-navy.jpg','thumb-drawn-along-the-bracelet')
for n in ('light-1','light-2'): shutil.copy(A+n+'.jpg',J+'light-under-the-thumb-'+n[-1]+'.jpg')
shutil.copy(A+'fit-navy.jpg',J+'wrist-check-navy.jpg'); shutil.copy(A+'fit-molten.jpg',J+'wrist-check-molten-360x640.jpg')
for n in ('photographs','bags-1-2-3-pieces-360x640','strips-all-choices-navy','strips-all-choices-dome-picked','names-at-the-end','the-ruler-15-pieces','stones-counted-navy'): shutil.copy(A+n+'.jpg',J+n+'.jpg')
shutil.copy(A+'slow.jpg',J+'slow-line-load.jpg')
for d,m in (('navy','navy-390x844'),('dome','dome-390x844'),('pearl','pearl-360x640')):
    os.makedirs(J+m,exist_ok=True)
    for x in sorted(glob.glob(A+f'{d}/*.jpg')): shutil.copy(x,J+m+'/'+os.path.basename(x))
    shutil.copy(A+f'x-{d}/50-pincode-on-the-page.jpg',J+m+'/29-pincode-typed-on-the-page.jpg')
    print(m,len(os.listdir(J+m)))
