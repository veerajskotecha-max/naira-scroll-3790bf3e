"""python3 judges5.py   the judges' folder of round six: every picture at a size at which it is seen whole and sharp"""
import glob, os, shutil, re
from PIL import Image
S='S/trial/'; A=S+'r6/s/'; J=S+'r6/judges/'
os.makedirs(J,exist_ok=True)
def sheet(fs,cols,wid,out):
    a=[Image.open(x).convert('RGB') for x in fs]; k=wid/a[0].width; h=round(a[0].height*k); r=-(-len(a)//cols)
    o=Image.new('RGB',(cols*(wid+8)-8,r*(h+8)-8),'white')
    for i,x in enumerate(a): o.paste(x.resize((wid,h),Image.LANCZOS),((i%cols)*(wid+8),(i//cols)*(h+8)))
    o.save(J+out,quality=88); print(out,len(a),o.size)
f=sorted(glob.glob(A+'firsts/*.*')); sheet(f[:10],5,390,'first-screens-390x844-a.jpg'); sheet(f[10:],5,390,'first-screens-390x844-b.jpg')
sheet(sorted(glob.glob(A+'firsts-small/*.*')),7,300,'first-screens-360x640.jpg')
for n,m in (('way-navy','scroll-navy'),('way-dome','scroll-dome'),('way-two','scroll-two-tone')):
    a=Image.open(A+n+'.jpg').convert('RGB'); w=(a.width+8)//8
    a.crop((0,0,w*4-8,a.height)).save(J+m+'-1-to-4.jpg',quality=88); a.crop((w*4,0,a.width,a.height)).save(J+m+'-5-to-8.jpg',quality=88)
for n,m,c in (('set-navy','she-wears-the-set-navy',5),('set-kiss','she-wears-the-set-kiss',5)):
    g=sorted(x for x in glob.glob(A+n+'-*.jpg')); sheet(g,c,390,m+'.jpg')
shutil.copy(A+'bag-her-navy.jpg',J+'she-goes-into-the-bag-navy.jpg')
for n in ('light-under-the-thumb','photographs','bags-1-2-3-pieces-360x640','strips-all-choices-navy','strips-all-choices-dome-picked'): shutil.copy(A+n+'.jpg',J+n+'.jpg')
sheet(sorted(glob.glob(A+'slow/*.png')),7,300,'slow-line-load.jpg')
for d,m in (('navy','navy-390x844'),('dome','dome-390x844'),('pearl','pearl-360x640')):
    os.makedirs(J+m,exist_ok=True)
    for x in sorted(glob.glob(A+f'{d}/*.jpg')): shutil.copy(x,J+m+'/'+os.path.basename(x))
    shutil.copy(S+f'r6/j/{d}/50-pincode-on-the-page.jpg',J+m+'/19-pincode-typed-on-the-page.jpg')
    print(m,len(os.listdir(J+m)))
