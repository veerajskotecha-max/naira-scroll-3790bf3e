"""python3 ring.py   The free chain's own ring with its stone-set link, cut out of the shop's photo of the chain on her, for the end of the row of links: app2/public/p/chain-ring.webp
   The small link on its other side is left out; the ring under it is filled with the ring's own gold on both sides of it."""
import sys, os; sys.path.insert(0,'py')
import numpy as np, cv2
from PIL import Image
x0,y0,n=840,1330,220; S=4
c=np.asarray(Image.open('chain/hf_20261021_081238_f2a14070-.img').convert('RGB').crop((x0,y0,x0+n,y0+n)).resize((n*S,n*S),Image.LANCZOS)).astype(np.float32)
Y,X=np.mgrid[0:n*S,0:n*S].astype(np.float32); X=(X+.5)/S; Y=(Y+.5)/S
OUT=((113.4,126.2),(75.6,77.6)); IN=((112.2,123.6),(49.2,54.4))
at=lambda e,t:(e[0][0]+e[1][0]*np.cos(t),e[0][1]+e[1][1]*np.sin(t))
# the ring unrolled: along it, and from its inside to its outside
A,R=1440,120; th=np.arange(A)/A*2*np.pi; r=np.arange(R)/(R-1); (ox,oy),(ix,iy)=at(OUT,th),at(IN,th)
mx=(ix[None]+(ox-ix)[None]*r[:,None])*S-.5; my=(iy[None]+(oy-iy)[None]*r[:,None])*S-.5
flat=cv2.remap(c,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC)
i0,i1=round((360-74)/360*A),round((360-22)/360*A); w=np.linspace(0,1,i1-i0)[None,:,None]; w=w*w*(3-2*w); L=flat[:,i0-1:i0]; Rr=flat[:,i1:i1+1]; flat[:,i0:i1]=L*(1-w)+Rr*w
# and rolled up again
t=np.arctan2((Y-OUT[0][1])/OUT[1][1],(X-OUT[0][0])/OUT[1][0])%(2*np.pi)
for _ in range(3):                                                                        # its inside and outside have not quite the same middle
    a,b=at(IN,t),at(OUT,t); k=np.clip(((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),-1,2); m=(IN[0][0]+(OUT[0][0]-IN[0][0])*k,IN[0][1]+(OUT[0][1]-IN[0][1])*k); q=(IN[1][0]+(OUT[1][0]-IN[1][0])*k,IN[1][1]+(OUT[1][1]-IN[1][1])*k); t=np.arctan2((Y-m[1])/np.maximum(q[1],1),(X-m[0])/np.maximum(q[0],1))%(2*np.pi)
ring=cv2.remap(np.concatenate([flat,flat[:,:4]],1),(t/(2*np.pi)*A).astype(np.float32),(np.clip(k,0,1)*(R-1)).astype(np.float32),cv2.INTER_LINEAR)
el=lambda e,g=0:((X-e[0][0])/(e[1][0]+g))**2+((Y-e[0][1])/(e[1][1]+g))**2
soft=lambda m,s=1.1:cv2.GaussianBlur(m.astype(np.float32),(0,0),s*S/2)
ar=soft((el(OUT,-.8)<1)&(el(IN,.6)>1))
def poly(p,s=1.1): m=np.zeros((n*S,n*S),np.uint8); cv2.fillPoly(m,[np.array([(x*S,y*S) for x,y in p],np.int32)],1); return soft(m,s)
# the link with the stones: its far side goes behind the ring, its near side before it
near=poly([(32,26),(29,33),(28,42),(29,52),(33,62),(39,72),(46,81),(56,89.5),(61,97),(70,101),(80,104.5),(89,105.5),(96,101),(97.5,94),(94,87.5),(87,83),(79,79.5),(72,75),(65,68),(57,60),(51,51.5),(47,43),(44,34),(42,27),(37,24.5)])
far=poly([(43,29),(52,26.5),(62,27.5),(72,32),(80,38.5),(90,46),(100,54),(90,68),(80,57),(74,53),(66,46.5),(58,42),(49,42)])
rgb=c*1.; al=far.copy(); rgb=ring*ar[...,None]+rgb*(1-ar[...,None]); al=np.maximum(al,ar); rgb=c*near[...,None]+rgb*(1-near[...,None]); al=np.maximum(al,near)
im=Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8),'RGBA')
# premultiplied while it is turned, so no skin comes in at the edge
p=np.asarray(im).astype(np.float32); p[...,:3]*=p[...,3:]/255; M=cv2.getRotationMatrix2D((113*S,125*S),50,1); M[:,2]+=np.array([n*S*.35,n*S*.35]); p=cv2.warpAffine(p,M,(int(n*S*1.7),int(n*S*1.7)),flags=cv2.INTER_AREA)
ys,xs=np.where(p[...,3]>12); p=p[ys.min():ys.max()+1,xs.min():xs.max()+1]; h=132; p=cv2.resize(p,(round(p.shape[1]*h/p.shape[0]),h),interpolation=cv2.INTER_AREA); q=p.copy(); q[...,:3]=np.where(p[...,3:]>.5,p[...,:3]/np.maximum(p[...,3:],.5)*255,0)
f='app2/public/p/chain-ring.webp'; Image.fromarray(q.clip(0,255).astype(np.uint8),'RGBA').save(f,'WEBP',quality=88,alpha_quality=92,method=6); print(q.shape,os.path.getsize(f),'bytes')
o=Image.new('RGB',(1500,540),(255,255,255)); a=Image.open(f)
for i,b in enumerate([(29,57,45),(28,42,78),(235,216,198)]): z=Image.new('RGBA',a.size,b+(255,)); z.alpha_composite(a); o.paste(z.convert('RGB').resize((round(a.width*3.2),round(a.height*3.2)),Image.LANCZOS),(i*500,0))
o.save('r7/ck/ring2.jpg',quality=90)
