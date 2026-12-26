"""Small cut-outs for the rows and the bag: <key>-thumb.webp, trimmed to the piece, 260 px on the long side."""
import json, os
import numpy as np
from PIL import Image
D=json.load(open('app2/src/colour.json')); n=0
for p in D:
    im=Image.open('app2/public/'+p['whole']['src']).convert('RGBA'); a=np.asarray(im)[:,:,3]; ys,xs=np.where(a>8)
    im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); k=260/max(im.size)
    # colours are mixed by their weight, so no dark rim comes in from what is transparent
    f=np.asarray(im).astype(np.float32)/255; f[...,:3]*=f[...,3:]; s=(max(1,round(im.width*k)),max(1,round(im.height*k)))
    b=np.dstack([np.asarray(Image.fromarray(f[...,c]).resize(s,Image.LANCZOS)) for c in range(4)]); A=np.clip(b[...,3:],0,1); C=np.where(A>1e-3,b[...,:3]/np.maximum(A,1e-3),0)
    out=Image.fromarray((np.clip(np.dstack([C,A]),0,1)*255).round().astype(np.uint8),'RGBA'); f_=f"app3/public/p/{p['key']}-thumb.webp"; out.save(f_,'WEBP',quality=86,method=6,exact=False); n+=os.path.getsize(f_)
print(n//1024,'KB')
