"""PYTHONPATH=py python3 calm/chain.py   the free chain cut out of the shop's own photograph on green velvet: gold is redder than green, the velvet never is.
Writes app3/public/p/chain-thumb.webp, turned upright so that it hangs like the other necklaces."""
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
im=Image.open('chain/full/velvet-full.img').convert('RGB'); K=3
im=im.resize((im.size[0]*K,im.size[1]*K),Image.LANCZOS)
a=np.asarray(im).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; s=a.sum(-1)+1
hue=nd.gaussian_filter((r-g)/s,2.2); warm=nd.gaussian_filter((r-b)/s,2.2)
al=np.clip((hue+.004)/.045,0,1)*np.clip((warm-.03)/.06,0,1)
# the edge of the colour is blocky, that of the light is not: let the light draw it
Y=(0.3*r+0.59*g+0.11*b)/255; box=lambda x,n=13: cv2.blur(x,(n,n)); e=1e-3
mI,mp=box(Y),box(al); A=(box(Y*al)-mI*mp)/(box(Y*Y)-mI*mI+e); B=mp-A*mI
al=np.clip((np.clip(box(A)*Y+box(B),0,1)-.22)/.5,0,1)
# only the chain itself, without what lies beyond the edge of the roll
lab,n=nd.label(al>.5); h,w=al.shape; ring=lab[int(h*.70):int(h*.86),int(w*.2):int(w*.4)]; ids=np.bincount(ring[ring>0]); keep=nd.binary_dilation(lab==ids.argmax(),iterations=5); al*=keep
# no green left in the edges: they take the gold beside them
sure=al>.93; i=nd.distance_transform_edt(~sure,return_distances=False,return_indices=True); near=a[i[0],i[1]]
t=al[...,None]; col=np.where(t>.93,a,near)
out=Image.fromarray(np.dstack([np.clip(col*1.06,0,255),al*255]).astype('uint8'),'RGBA').rotate(26.6,resample=Image.BICUBIC,expand=True)
bb=out.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); out=out.crop(bb); print(out.size)
small=out.resize((round(out.size[0]*260/out.size[1]),260),Image.LANCZOS); print(small.size)
small.save('app3/public/p/chain-thumb.webp',quality=88,method=6)
big=out.resize((round(out.size[0]*860/out.size[1]),860),Image.LANCZOS); bg=Image.new('RGB',(big.size[0]+60+small.size[0]+40,900),'white'); bg.paste(big,(20,20),big); bg.paste(small,(big.size[0]+60,20),small); bg.save('c/chain-b.png')
