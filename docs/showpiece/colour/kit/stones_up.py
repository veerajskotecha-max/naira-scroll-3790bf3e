"""python3 stones_up.py [write]   small bracelets on the ground of their own colour: the stones get the light they have in the close-up, so they do not sink into it.
   Works from a copy of each picture as it was (keep/). And the pearl stud at her ear in white light instead of the pink of its own photo."""
import sys, os, shutil
sys.path.insert(0,'py')
import numpy as np, cv2, json
from PIL import Image
D={p['key']:p for p in json.load(open('app2/src/colour.json'))}
# lift of the stones' light, how much more their facets differ
TO={'navy':(1.42,1.4,1.55),'rouge':(1.22,1.3),'pink':(1.12,1.25),'noir':(1.35,1.7),'amethyst':(1.12,1.2)}
def stones(I,k):
    L=cv2.cvtColor(I,cv2.COLOR_RGB2LAB); a,b,l=L[...,1],L[...,2],L[...,0]
    c=np.hypot(a,b); h=np.degrees(np.arctan2(b,a))
    gold=np.clip((h-32)/14,0,1)*np.clip((c-14)/8,0,1)
    if k=='pink': gold=np.clip((h-42)/12,0,1)*np.clip((c-16)/8,0,1)
    return L,1-gold
def go(k,write):
    f='app2/public/'+D[k]['whole']['src']; keep='keep/'+os.path.basename(f); os.makedirs('keep',exist_ok=True)
    if not os.path.exists(keep): shutil.copy(f,keep)
    A=np.asarray(Image.open(keep).convert('RGBA')).astype(np.float32)/255
    L,m=stones(A[...,:3].copy(),k); up,more,full=(*TO[k],0)[:3]
    m=cv2.GaussianBlur(m,(0,0),1.0); l=L[...,0]
    w=m*(A[...,3]>.6); mid=cv2.GaussianBlur(l*w,(0,0),14)/np.maximum(cv2.GaussianBlur(w,(0,0),14),1e-3)
    n=np.clip(mid*up+(l-mid)*more*up,0,97)
    L2=L.copy(); L2[...,0]=l*(1-m)+n*m
    g=1+((full or np.sqrt(up))-1)*m; L2[...,1]*=g; L2[...,2]*=g
    O=np.clip(cv2.cvtColor(L2,cv2.COLOR_LAB2RGB),0,1)
    im=Image.fromarray((np.dstack([O,A[...,3]])*255).round().clip(0,255).astype(np.uint8),'RGBA')
    if write: im.save(f,'WEBP',quality=86,alpha_quality=90,method=6); print(k,os.path.getsize(keep)//1024,'->',os.path.getsize(f)//1024,'KB')
    return Image.open(keep).convert('RGBA'),im
def stud(write):
    f='app2/public/p/pearl-double-halo-studs-lobe.webp'; keep='keep/'+os.path.basename(f)
    if not os.path.exists(keep): shutil.copy(f,keep)
    A=np.asarray(Image.open(keep).convert('RGBA')).astype(np.float32)/255; I=A[...,:3]
    lin=np.where(I<=.04045,I/12.92,((I+.055)/1.055)**2.4)
    yy,xx=np.mgrid[:I.shape[0],:I.shape[1]]; r=np.hypot(xx-108.5,yy-109); halo=(A[...,3]>.9)&(r>40)
    lum=lin@np.array([.2126,.7152,.0722],np.float32); hi=halo&(lum>np.percentile(lum[halo],60))
    w=lin[hi].mean(0); g=w[1]/w; g=g/(g@np.array([.2126,.7152,.0722]))
    # the evening light of the necklace photo is warm, so not quite white
    g=g*np.array([1.03,1,.93]); o=lin*g*.94
    O=np.where(o<=.0031308,o*12.92,1.055*np.maximum(o,1e-6)**(1/2.4)-.055)
    # its pearls are white, as the photo of the pair shows them
    Z=cv2.cvtColor(np.clip(O,0,1).astype(np.float32),cv2.COLOR_RGB2LAB); p=np.clip((44-r)/8,0,1)[...,None]*(A[...,3:4]>.5)
    Z[...,1:]*=1-.5*p; Z[...,:1]=np.clip(Z[...,:1]*(1+.05*p),0,98); O=cv2.cvtColor(Z.astype(np.float32),cv2.COLOR_LAB2RGB)
    im=Image.fromarray((np.dstack([np.clip(O,0,1),A[...,3]])*255).round().clip(0,255).astype(np.uint8),'RGBA')
    if write: im.save(f,'WEBP',quality=90,alpha_quality=92,method=6); print('stud',os.path.getsize(f)//1024,'KB')
    return Image.open(keep).convert('RGBA'),im
if __name__=='__main__':
    W='write' in sys.argv; rows=[]
    for k in TO:
        for im in go(k,W):
            g=Image.new('RGBA',(620,330),D[k]['field']); z=im.resize((560,round(im.height*560/im.width)),Image.LANCZOS); g.alpha_composite(z,(30,(330-z.height)//2)); rows.append(g.convert('RGB'))
    for im in stud(W):
        g=Image.new('RGBA',(620,330),'#241a17'); z=im.resize((300,302),Image.LANCZOS); g.alpha_composite(z,(160,14)); rows.append(g.convert('RGB'))
    o=Image.new('RGB',(4*626,3*336),'white')
    for i,p in enumerate(rows): o.paste(p,((i%4)*626,(i//4)*336))
    o.save('r6/ck/stones-up.jpg',quality=92)
