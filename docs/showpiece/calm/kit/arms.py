"""PYTHONPATH=py python3 calm/arms.py   the arm with the silver baguette in "Wear it with": the bracelet took the pink of her skin, and silver has none. From the copy in keep/, so it can be run again."""
import json, sys, numpy as np, cv2
from PIL import Image
D={p['key']:p for p in json.load(open('app3/src/calm.json'))}
a=D['silver']['her']['arm']; im=Image.open('keep/wrist-before/silver-arm.webp').convert('RGBA'); A=np.asarray(im).astype(np.float32); h,w=A.shape[:2]
L=cv2.cvtColor(A[...,:3]/255,cv2.COLOR_RGB2LAB); c=np.hypot(L[...,1],L[...,2])
cx,cy=a['at'][0]*w,a['at'][1]*h; k=w/a['w']
r=round(3.9*k)
# the bracelet's outline, drawn on the enlarged photo (800 dots for twice r); inside it all that is not as strong in colour as her skin is the bracelet
O=[(103,117),(130,111),(165,117),(212,139),(262,177),(302,205),(340,238),(367,249),(388,269),(412,284),(447,317),(482,341),(507,361),(532,387),(562,404),(597,438),(642,473),(682,513),(717,558),(737,594),(734,612),(722,632),(710,662),(692,668),(655,656),(649,622),(624,592),(588,562),(543,517),(533,502),(488,464),(438,422),(398,392),(348,352),(298,310),(253,280),(198,240),(148,220),(110,210),(95,216),(74,209),(62,187),(69,170),(80,160)]
o=np.zeros((h*4,w*4),np.uint8); cv2.fillPoly(o,[np.round(np.array([(cx-r+x*2*r/800,cy-r+y*2*r/800) for x,y in O])*4).astype(np.int32)],255); o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
m=o*np.clip((46-c)/10,0,1); m=cv2.GaussianBlur(m,(0,0),.5)
L[...,1]=L[...,1]*(1-.86*m); L[...,2]=L[...,2]*(1-.80*m); L[...,0]=np.clip(L[...,0]*(1+.03*m),0,100)
o=np.clip(cv2.cvtColor(L,cv2.COLOR_LAB2RGB),0,1)*255; o=np.dstack([o,A[...,3]]).round().astype(np.uint8); Image.fromarray(o).save('app3/public/p/silver-arm.webp','WEBP',quality=84,method=6,exact=True)
g=Image.new('RGBA',(w,h),'white'); g.alpha_composite(Image.fromarray(o)); b=Image.new('RGBA',(w,h),'white'); b.alpha_composite(im); s=Image.new('RGB',(1610,800),'white')
for i,x in enumerate((b,g)): s.paste(x.convert('RGB').crop((round(cx-r),round(cy-r),round(cx+r),round(cy+r))).resize((800,800),Image.LANCZOS),(i*810,0))
s.save('r9/silverarm.jpg',quality=88)
