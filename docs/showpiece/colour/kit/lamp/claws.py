"""The baguettes' light maps, last hand: (1) the white shine on the tip of a gold claw is metal, not stone; (2) the silver bracelet lies in the gold one's pose, so what is metal there is metal here.
Reads the maps as maps.py made them (r7/before/lamp-out), writes lamp/out and the app's copies."""
import sys, os, shutil; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
A='r7/before/lamp-out/'; O='lamp/out/'
g=np.asarray(Image.open(A+'navy-lamp.webp').convert('RGB')).copy(); s=np.asarray(Image.open(A+'silver-lamp.webp').convert('RGB')).copy()
p=np.asarray(Image.open('app2/public/p/navy-jewel.webp').convert('RGBA').resize((g.shape[1],g.shape[0]),Image.LANCZOS)).astype(np.float32)
gm=(g[...,2]<128)&(g[...,2]>6)
# white shine: light, almost without colour, small, and mostly set in gold
lum=p[...,:3].mean(-1); sat=p[...,:3].max(-1)-p[...,:3].min(-1); white=(lum>165)&(sat<105)&(p[...,3]>250)&~gm
near=nd.binary_dilation(gm,iterations=3); lab,n=nd.label(nd.binary_dilation(white,iterations=1)&~gm); add=np.zeros_like(gm)
for i,sl in enumerate(nd.find_objects(lab),1):
    sl=tuple(slice(max(0,q.start-6),q.stop+6) for q in sl); b=lab[sl]==i; k=b.sum()
    if k<12 or k>1500: continue
    ring=nd.binary_dilation(b,iterations=4)&~b; share=(ring&gm[sl]).sum()/max(1,ring.sum())
    if share>.5: add[sl]|=nd.binary_dilation(b,iterations=2)&~gm[sl]
print('shines',int(nd.label(add)[1]),'dots',int(add.sum()))
i=nd.distance_transform_edt(~gm,return_distances=False,return_indices=True); g[add]=g[i[0][add],i[1][add]]; g[add,2]=np.maximum(g[add,2],96)
gm|=add
Image.fromarray(g).save(O+'navy-lamp.webp',lossless=True,quality=100,method=6)
m=np.load('seg/baguette-metal.npy'); mm=nd.binary_dilation(m,iterations=2)
take=mm|(gm&nd.binary_dilation(mm,iterations=3)); s[take&gm]=g[take&gm]; rest=take&~gm; s[rest,2]=np.minimum(s[rest,2],70)
Image.fromarray(s).save(O+'silver-lamp.webp',lossless=True,quality=100,method=6)
for f in ('navy-lamp.webp','silver-lamp.webp'): shutil.copy(O+f,'app2/public/p/'+f); print(f,os.path.getsize(O+f))
x0,y0,x1,y1=[int(v*1288) for v in (.2,.5,.45,.66)]
v=p[y0:y1,x0:x1,:3]*(p[y0:y1,x0:x1,3:]/255); w=v.copy(); w[add[y0:y1,x0:x1]]=(255,0,80)
im=Image.fromarray(np.hstack([v,w]).astype(np.uint8)); im.resize((im.width*3,im.height*3),Image.LANCZOS).save('r7/ck/claws.jpg',quality=90)
