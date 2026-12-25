"""clasp.py: opens the two windows of the clasp in the pictures of the seven whole bracelets, where the plaster of the photo still shows through.
The windows are found by their colour: pale and warm, while gold is saturated. Writes over app2/public/p/<key>-whole.webp; the first state is kept in clasp-before/."""
import sys,os,shutil; sys.path.insert(0,'S/trial/py')
import numpy as np, cv2
from PIL import Image
KEYS=['navy','rouge','pink','amethyst','noir','crystal','silver']
os.makedirs('clasp-before',exist_ok=True)
def windows(y0,y1,x0,x1):
    # all seven come from one photograph, so the two windows found on the navy one are the windows of all
    im=np.asarray(Image.open('clasp-before/navy-whole.webp').convert('RGBA')).astype(np.float32)/255; c=im[y0:y1,x0:x1]
    lum=c[...,0]*.3+c[...,1]*.59+c[...,2]*.11; sat=c[...,:3].max(2)-c[...,:3].min(2)
    m=cv2.morphologyEx(((lum>.76)&(sat<.26)&(c[...,3]>.5)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); hole=np.zeros(m.shape,np.float32)
    for i in range(1,n):
        if st[i,4]>300: hole=np.maximum(hole,cv2.morphologyEx((lab==i).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)).astype(np.float32))
    return hole
sheet=Image.new('RGB',(1500,900),(20,30,70)); n=0
for k in KEYS:
    f=f'app2/public/p/{k}-whole.webp'; b=f'clasp-before/{k}-whole.webp'
    if not os.path.exists(b): shutil.copy(f,b)
    im=np.asarray(Image.open(b).convert('RGBA')).astype(np.float32)/255; h,w=im.shape[:2]
    rgb,a=im[...,:3],im[...,3]
    x0,x1,y0,y1=int(.40*w),int(.63*w),0,int(.17*h)
    hole=windows(y0,y1,x0,x1)
    soft=cv2.GaussianBlur(cv2.dilate(hole,np.ones((3,3),np.float32)),(0,0),.8)
    im[y0:y1,x0:x1,3]*=1-np.clip(soft*1.25,0,1)
    o=Image.fromarray((im*255+.5).astype(np.uint8)); o.save(f,'WEBP',quality=84,method=6)
    c=o.crop((int(w*.36),0,int(w*.66),int(h*.2))); c=c.resize((370,round(370*c.height/c.width)),Image.LANCZOS); sheet.paste(c,((n%4)*375,(n//4)*180),c); n+=1
sheet.crop((0,0,1500,360)).save('out/clasp2.jpg',quality=93)
