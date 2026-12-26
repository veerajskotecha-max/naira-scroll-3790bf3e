# Takes the faint grey patches off the close-ups that are neither the piece nor the shadow it stands in.
# python3 calm/clean.py: reads app2/public/p, writes app3/public/p (run after calm/data.py)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
# in 400ths of the photo: the area, how much cover is taken away there, and how softly its edge ends
AREAS={
 'pearl-legacy-necklace':[([(80,-20),(218,-20),(212,10),(196,24),(180,40),(166,56),(152,70),(80,74)],.5,5),([(300,190),(345,168),(420,160),(420,262),(290,262),(284,238)],.3,8),([(340,-20),(420,-20),(420,70),(340,70)],.2,5)],
 'bold-nocturne-drops':[([(-20,70),(190,70),(186,128),(158,146),(140,160),(120,150),(92,146),(74,150),(62,166),(58,200),(-20,215)],.13,2)],
 'emerald-deco-hoops':[([(0,20),(110,20),(110,84),(60,92),(0,92)],.1,4),([(300,-10),(420,-10),(420,28),(300,28)],.1,4),([(330,296),(420,290),(420,340),(320,340)],.2,5)],
 'petite-bow-studs':[([(200,-10),(420,-10),(420,110),(300,70),(240,60),(200,60)],.12,3)],
 'kiss-knot-bangle':[([(-20,-20),(420,-20),(420,46),(200,46),(60,52),(-20,58)],.1,3)],
 'prism-pear-drop-hoops':[([(80,60),(150,70),(160,110),(80,130)],.1,4)],
 'molten-panel-bracelet':[([(-20,100),(40,100),(40,240),(-20,240)],.1,3)],
 'lilac-papillon-ring':[([(-20,180),(48,180),(46,220),(60,250),(-20,270)],.1,3)],
}
for k,areas in AREAS.items():
    im=Image.open(f'app2/public/p/{k}-jewel.webp').convert('RGBA'); W,H=im.size; f=W/400
    a=np.asarray(im).astype(np.float32).copy(); al=a[...,3]/255
    for pts,h,soft in areas:
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(x*f,y*f) for x,y in pts],fill=255)
        m=np.asarray(m.filter(ImageFilter.GaussianBlur(soft*f/2))).astype(np.float32)/255
        al=al*(1-m)+np.clip((al-h)/(1-h),0,1)*m
    a[...,3]=al*255
    Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8),'RGBA').save(f'app3/public/p/{k}-jewel.webp',quality=88,method=4)
    print(k)
