"""In four close-ups of the baguettes the far, blurred stones are still mauve in the photo.
   mauve(rgb 0..255, key) gives those places the colour the stones beside them already have. Gold, plaster and skin stay as they are."""
import sys; sys.path.insert(0,'py')
import numpy as np, cv2
# how light a missed place becomes (a share of its own lightness, plus), and the stone's colour (Lab a, b), read off the same photo
TO={'navy':(.52,1,6,-27),'rouge':(.70,1,50,17),'noir':(.30,2,1,-2),'crystal':(.52,46,0,1)}
def step(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mauve(rgb,k):
    if k not in TO: return rgb
    I=np.clip(rgb/255,0,1).astype(np.float32); L=cv2.cvtColor(I,cv2.COLOR_RGB2LAB); S=cv2.GaussianBlur(L,(0,0),1.1); l,a,b=S[...,0],S[...,1],S[...,2]
    w=step(a-.55*b,3.5,8.5)*step(17-b,0,6)*step(l,16,26)*step(84-l,0,7)*step(a,5,9)                 # mauve: red and not yellow
    if k=='rouge': w=w*step(38-a,0,8)
    w=np.clip(cv2.GaussianBlur(w,(0,0),1.6)*1.5,0,1)
    s,p,ta,tb=TO[k]; T=np.dstack([L[...,0]*s+p,np.full_like(a,ta),np.full_like(a,tb)]); w=w[...,None]; O=L*(1-w)+T*w
    return np.clip(cv2.cvtColor(O.astype(np.float32),cv2.COLOR_LAB2RGB),0,1)*255
# the pink stones on her read mauve; in the bracelet's own still photo they are rose
def rose(rgb,by=(3.5,9.5)):
    I=np.clip(rgb/255,0,1).astype(np.float32); L=cv2.cvtColor(I,cv2.COLOR_RGB2LAB); S=cv2.GaussianBlur(L,(0,0),1.1); a,b=S[...,1],S[...,2]
    w=step(a-1.05*b,3,10)*step(a,9,14); w=np.clip(cv2.GaussianBlur(w,(0,0),1.2)*1.4,0,1); L[...,1]+=by[0]*w; L[...,2]+=by[1]*w; L[...,0]+=2.5*w
    return np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255
if __name__=='__main__':
    from PIL import Image
    out=[]
    for k in ('navy','rouge','noir','crystal'):
        for kind,box in (('macro',(.24,0,1,.62)),('still',(.1,.28,.9,.62))):
            im=Image.open(f'hi/full_{k}-baguette-bracelet__{kind}.jpg').convert('RGB'); x=np.asarray(im).astype(np.float32); y=mauve(x,k)
            for z in (x,y): c=Image.fromarray(z.round().clip(0,255).astype(np.uint8)); c=c.crop(tuple(int(v*s) for v,s in zip(box,(c.width,c.height)*2))); out.append(c.resize((490,round(c.height*490/c.width)),Image.LANCZOS))
    H=max(c.height for c in out); o=Image.new('RGB',(4*500,4*(H+8)),(255,255,255))
    for i,c in enumerate(out): o.paste(c,((i%4)*500,(i//4)*(H+8)))
    o.save('out/mauve.jpg',quality=92); print(o.size)
