"""PYTHONPATH=py python3 calm/pair.py   the green hoops as the pair they are sold as, cut out of the shop's own photograph with its own shadow (the cardamom pod beside them left out).
Writes app3/public/p/emerald-deco-hoops-pair.webp"""
import sys, os; sys.path[:0]=['py','.']
import numpy as np, jewel as J
from PIL import Image
n='emerald-deco-pair'; J.SRC[n]=('hi/emerald-deco-hoops__still2.jpg','deco-pair'); J.DROP[n]=[J.POD]; J.CAST[n]=J.CAST['emerald-deco-hoops']
J.make(n,width=2048); im=Image.open(f'app2/public/p/{n}-jewel.webp').convert('RGBA'); w,h=im.size
a=np.asarray(im)[...,3]; ys,xs=np.where(a>10); print(w,h,'from',xs.min()/w,ys.min()/h,'to',xs.max()/w,ys.max()/h); ys,xs=np.where(a>200); print('solid',xs.min()/w,ys.min()/h,xs.max()/w,ys.max()/h)
x0,y0,x1,y1=.155,.29,.935,.775; c=im.crop((round(x0*w),round(y0*h),round(x1*w),round(y1*h))); W=1288; c=c.resize((W,round(W*c.height/c.width)),Image.LANCZOS)
# the shadow goes out before the picture's edge does
A=np.asarray(c).astype(np.float32); H=c.height; Y,X=np.mgrid[0:H,0:W].astype(np.float32); e=np.minimum.reduce([X/W/.07,(1-X/W)/.07,Y/H/.07,(1-Y/H)/.07]).clip(0,1); A[...,3]=np.where(A[...,3]>235,A[...,3],A[...,3]*e*e*(3-2*e))
# what is left of the pod's own shadow, at the lower left, goes too; the piece itself is not touched
import cv2
keep=cv2.dilate((A[...,3]>=235).astype(np.uint8),np.ones((7,7),np.uint8))>0; t=((X/W-.10)/.17).clip(0,1); low=((Y/H-.50)/.10).clip(0,1); A[...,3]=np.where(keep,A[...,3],A[...,3]*(1-low*(1-t*t*(3-2*t))))
# silver and clear stones mirror the peach set they were photographed on: that warmth goes, green stays green
L=cv2.cvtColor((A[...,:3]/255).astype(np.float32),cv2.COLOR_RGB2LAB); a_,b_=L[...,1],L[...,2]; warm=((a_+b_-3)/6).clip(0,1)*(a_>-2.5); k=1-.82*warm; L[...,1]=a_*k; L[...,2]=b_*k; A[...,:3]=(cv2.cvtColor(L,cv2.COLOR_LAB2RGB).clip(0,1))*255
q='app3/public/p/emerald-deco-hoops-pair.webp'; Image.fromarray(A.round().astype(np.uint8),'RGBA').save(q,'WEBP',quality=88,alpha_quality=88,method=6,use_sharp_yuv=True); print(c.size,round(c.height/c.width,4),os.path.getsize(q)//1024,'KB')
bg=Image.new('RGBA',c.size,'white'); bg.alpha_composite(Image.open(q)); bg.convert('RGB').save('c/pair.jpg',quality=90)
os.replace(f'app2/public/p/{n}-jewel.webp','c/pair-full.webp')
