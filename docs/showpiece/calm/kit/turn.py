"""PYTHONPATH=py python3 calm/turn.py   the close-up of the Emerald Carré bracelet, turned 13 degrees clockwise: it leaves the first screen by its sides, not flat under the header.
Reads p/emerald-carre-bracelet-jewel.webp, writes p/emerald-carre-bracelet-turned.webp, cut to what of the bracelet is whole."""
import numpy as np, cv2, os
from PIL import Image
A=np.asarray(Image.open('app3/public/p/emerald-carre-bracelet-jewel.webp').convert('RGBA')).astype(np.float32)/255; h,w=A.shape[:2]
P=np.dstack([A[...,:3]*A[...,3:],A[...,3]]); TURN=13
b=int(w*.12); P=cv2.copyMakeBorder(P,b,b,b,b,cv2.BORDER_CONSTANT,value=(0,0,0,0)); H,W=P.shape[:2]
M=cv2.getRotationMatrix2D(((W-1)/2,(H-1)/2),-TURN,1); P=np.clip(cv2.warpAffine(P,M,(W,H),flags=cv2.INTER_CUBIC),0,1)
# where the photo's own edges lie now: the bracelet is whole between them
at=lambda x,y:(M@np.array([b+x*w,b+y*h,1]))
print('left cut at',at(0,.60).round(),at(0,.95).round(),'right cut at',at(.82,0).round(),at(1,0).round(),at(1,.18).round())
x0=int(np.ceil(max(at(0,.60)[0],at(0,.95)[0])))+2; x1=int(min(at(.82,0)[0],at(1,.18)[0]))-2
a=P[...,3]; rows=np.flatnonzero((a[:,x0:x1]>.02).any(1)); y0,y1=max(0,rows[0]-6),min(H,rows[-1]+7); Q=P[y0:y1,x0:x1]; al=Q[...,3:]; o=np.dstack([np.where(al>0,Q[...,:3]/np.maximum(al,1e-4),1),al])
f='app3/public/p/emerald-carre-bracelet-turned.webp'; Image.fromarray((np.clip(o,0,1)*255).round().astype(np.uint8),'RGBA').save(f,'WEBP',quality=88,method=6,exact=False)
print('size',o.shape[1],o.shape[0],'height/width',round(o.shape[0]/o.shape[1],4),os.path.getsize(f)//1024,'KB'); s=al[...,0]>.92; r=np.flatnonzero(s.any(1)); print('the bracelet itself from',r[0]/o.shape[1],'to',r[-1]/o.shape[1],'of the width')
c=Image.new('RGBA',(o.shape[1],o.shape[0]),'white'); c.alpha_composite(Image.open(f).convert('RGBA')); c.convert('RGB').save('r9/turned.jpg',quality=90)
