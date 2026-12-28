"""Rings on her in the finger's own frame (tip up) with a mm grid: PYTHONPATH=py:on python3 on/rgrid.py <out> <per row> <px a mm> <x0,y0,x1,y1 mm> [grid] <handle[@folder]> …"""
import cv2,json,sys,numpy as np; sys.path[:0]=['on','py']
import brace as B
K=50.; U=np.array([1.7,-2.0]); U/=np.hypot(*U); N=np.array([-U[1],U[0]]); F0=np.array([23.45,19.05])+N*.05+U*.20
a=sys.argv; out,per,z=a[1],int(a[2]),float(a[3]); x0,y0,x1,y1=map(float,a[4].split(',')); L=a[5:]; g='grid' in L; L=[h for h in L if h!='grid']; T=[]
w,hh=int((x1-x0)*z),int((y1-y0)*z); Y,X=np.mgrid[:hh,:w]; x=x0+(X+.5)/z; y=y1-(Y+.5)/z; P=(F0+(x[...,None]*N+y[...,None]*U)/10)*K-.5; mx,my=P[...,0].astype(np.float32),P[...,1].astype(np.float32)
for h in L:
    n,d=(h.split('@')+['rg'])[:2]; V=B.BOTH.copy().astype(np.float32)
    if n!='-':
        O=cv2.imread(f'on/{d}/{n}.png',-1).astype(np.float32); u,v=json.load(open(f'on/{d}/{n}.json'))['at']; q=O[...,3:]/255; e=min(len(O),len(V)-v); V[v:v+e,u:u+O.shape[1]]=V[v:v+e,u:u+O.shape[1]]*(1-q[:e])+O[:e,:,:3]*q[:e]
    t=cv2.remap(V,mx,my,cv2.INTER_CUBIC).clip(0,255).astype(np.uint8)
    if g:
        for i in range(int(np.ceil(x0/2)*2),int(x1)+1,2): p=int((i-x0)*z); cv2.line(t,(p,0),(p,hh),(255,255,255) if i%10 else (0,0,255),1); cv2.putText(t,str(i),(p+1,hh-4),0,.33,(0,0,200),1,16)
        for i in range(int(np.ceil(y0/2)*2),int(y1)+1,2): p=int((y1-i)*z); cv2.line(t,(0,p),(w,p),(255,255,255) if i%10 else (0,0,255),1); cv2.putText(t,str(i),(2,p-2),0,.33,(0,0,200),1,16)
    cv2.putText(t,h,(4,14),0,.42,(0,0,220),1,16); T.append(t)
while len(T)%per: T.append(np.full_like(T[0],255))
cv2.imwrite(out,np.vstack([np.hstack(T[k:k+per]) for k in range(0,len(T),per)]),[1,92])
