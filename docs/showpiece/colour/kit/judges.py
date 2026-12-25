"""python3 judges.py   the judges' folder: every picture at a size at which it is seen whole and sharp"""
import glob, os, shutil
from PIL import Image
S='S/trial/'; J=S+'r4/judges/'
def sheet(fs,cols,wid,out):
    a=[Image.open(x).convert('RGB') for x in fs]; k=wid/a[0].width; h=round(a[0].height*k); r=-(-len(a)//cols)
    o=Image.new('RGB',(cols*(wid+8)-8,r*(h+8)-8),'white')
    for i,x in enumerate(a): o.paste(x.resize((wid,h),Image.LANCZOS),((i%cols)*(wid+8),(i//cols)*(h+8)))
    o.save(J+out,quality=88); print(out,o.size)
f=sorted(glob.glob(S+'r4/firsts/*.*')); sheet(f[:10],5,390,'first-screens-390x844-a.jpg'); sheet(f[10:],5,390,'first-screens-390x844-b.jpg')
g=sorted(glob.glob(S+'r4/firsts-small/*.*')); sheet(g,7,300,'first-screens-360x640.jpg')
for n,m in (('way-navy','scroll-navy'),('way-hoop','scroll-dome'),('way-heart','scroll-two-tone')):
    a=Image.open(S+f'r4/{n}.jpg').convert('RGB'); w=(a.width+8)//8
    a.crop((0,0,w*4-8,a.height)).save(J+m+'-1-to-4.jpg',quality=88); a.crop((w*4,0,a.width,a.height)).save(J+m+'-5-to-8.jpg',quality=88)
for n in ('moving-moments-navy','bags-1-2-3-pieces-360x640','strips-all-choices-navy','strips-all-choices-dome-picked'): shutil.copy(S+f'r4/{n}.jpg',J+n+'.jpg')
for d,m in (('navy','navy-390x844'),('dome','dome-390x844'),('pearl','pearl-360x640')):
    os.makedirs(J+m,exist_ok=True)
    for x in sorted(glob.glob(S+f'r4/{d}/*.jpg')): shutil.copy(x,J+m+'/'+os.path.basename(x))
    print(m,len(os.listdir(J+m)))
