"""the last four, each from the shop's own photo: fish drops White, choker Silver, star bangle Gold, granule dome Silver.  PYTHONPATH=py:r25:q python3 r25/reallay4.py"""
import cv2,numpy as np,sys; sys.path[:0]=['r25','q']
from reallay3 import lab,bgr,sm
from vcolour import GOLD
ell=lambda sh,c,r,soft=1.2,ang=0:np.clip((1-np.hypot(*(lambda x,y:((x*np.cos(ang)+y*np.sin(ang))/r[0],(-x*np.sin(ang)+y*np.cos(ang))/r[1]))(np.mgrid[:sh[0],:sh[1]][1]-c[0],np.mgrid[:sh[0],:sh[1]][0]-c[1])))*min(r)/soft+.5,0,1).astype(np.float32)
def save(h,say,T,X): o=np.dstack([X,T[...,3:]]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'r25/v/out/{h}~{say}-t.png',o); return T,o
def fish():
    T=cv2.imread('r25/v/fish-drop-earrings-t.png',-1); I=cv2.imread('q/orig/fish-drop-earr-05.jpg').astype(np.float32); X=T[...,:3].astype(np.float32); sh=X.shape[:2]
    for (sc,sr,tc,tr,cut) in (((635,581),(31,43),(95,223),(32.5,43.5),.96),((629,440),(10.5,12.5),(81.5,93),(10.2,11.2),.98)):
        M=np.float32([[tr[0]/sr[0],0,tc[0]-sc[0]*tr[0]/sr[0]],[0,tr[1]/sr[1],tc[1]-sc[1]*tr[1]/sr[1]]]); N=cv2.warpAffine(I,M,sh[::-1],flags=cv2.INTER_CUBIC); w=ell(sh,tc,(tr[0]*cut,tr[1]*cut)); L=lab(X); gold=sm(np.degrees(np.arctan2(L[...,2],L[...,1])),30,45)*sm(np.hypot(L[...,1],L[...,2]),14,24)*(np.hypot(*(np.mgrid[:sh[0],:sh[1]][::-1]-np.float32(tc)[:,None,None]))>.8*min(tr)); w=(w*(1-.9*gold))[...,None]; X=X*(1-w)+N*w
    L=lab(X); blue=sm(-L[...,2],0,5)*sm(np.hypot(L[...,1],L[...,2]),2,5); L[...,1:]*=1-.9*blue[...,None]; return save('fish-drop-earrings','White',T,bgr(L))
def choker():
    T=cv2.imread('r25/v/marquise-drop-choker-t.png',-1); M=np.float32([[3.66890913e-01,2.73209770e-03,-1.36755664e+02],[-2.73209770e-03,3.66890913e-01,-3.13123530e+01]]); a,b=[cv2.warpAffine(cv2.GaussianBlur(cv2.imread(f'q/orig/marquise-drop--{i}.jpg').astype(np.float32),(0,0),1.1),M,(T.shape[1],T.shape[0]),flags=cv2.INTER_LINEAR) for i in('00','06')]
    X=T[...,:3].astype(np.float32); A,B,L=lab(a),lab(b),lab(X); d=B-A; big=sm(np.hypot(d[...,1],d[...,2]),3,9); big=cv2.GaussianBlur(cv2.dilate(big,np.ones((3,3))),(0,0),.6)[...,None]; N=L.copy(); N[...,0]=np.clip(L[...,0]*(B[...,0]+6)/(A[...,0]+6),0,100); N[...,1:]=B[...,1:]*.85+np.float32([.3,.4]); return save('marquise-drop-choker','Silver',T,bgr(L*(1-big)+N*big))
def star():
    T=cv2.imread('r25/v/north-star-bangle-t.png',-1); G=cv2.imread('r25/v/out/north-star-bangle~Gold-t.png',-1); X=T[...,:3].astype(np.float32); Y=G[...,:3].astype(np.float32); sh=X.shape[:2]; w=np.zeros(sh,np.float32)
    for c,r,k in (((459.5,586.5),(9.6,8.8),1),((598,666),(8.6,9.4),1),((529.5,621),(5.2,5.2),.95),((402,571),(4,4),.8),((646,708),(4.5,5.5),.6)): w=np.maximum(w,k*ell(sh,c,r,1.6))
    L=lab(X); L[...,1:]*=.35; L[...,0]=np.clip(50+(L[...,0]-52)*1.18+6,0,99); S=bgr(L); w=w[...,None]; return save('north-star-bangle','Gold',T,Y*(1-w)+S*w)
def granule():
    T=cv2.imread('r25/v/granule-dome-ring-t.png',-1); m=cv2.imread('r25/v/granule-dome-ring-t-m.png',0)/255.; I=cv2.imread('q/orig/granule-dome-r-01.jpg'); q=lab(I)[ell(I.shape[:2],(317,380),(32,36),1)>.9]; X=T[...,:3].astype(np.float32); L=lab(X); on=m>.6; s=np.sort(L[on][:,0]); t=np.sort(q[:,0]); r=np.interp(L[...,0],s,np.linspace(0,1,len(s))); n=np.interp(r,np.linspace(0,1,len(t)),t); n=n*.75+.25*np.clip(n*.9+14,0,100)+3; N=np.dstack([n,np.full_like(n,q[:,1].mean()*.6),np.full_like(n,q[:,2].mean()*.7)]).astype(np.float32); w=np.clip((m-.15)/.5,0,1).astype(np.float32); w=cv2.GaussianBlur(cv2.dilate(w,np.ones((3,3))),(0,0),.5)[...,None]; print('silver',q.mean(0).round(1),'ours',L[on].mean(0).round(1)); return save('granule-dome-ring','Silver',T,bgr(L*(1-w)+N*w))
if __name__=='__main__':
    from zoom28 import jew,crop; V=[]
    for h,fn,k in(('fish-drop-earrings',fish,'White'),('marquise-drop-choker',choker,'Silver'),('north-star-bangle',star,'Gold'),('granule-dome-ring',granule,'Silver')): T,o=fn(); z=jew(h,430,520,.1); V.append(np.hstack([z(T),z(o)]))
    cv2.imwrite('q/reallay4.jpg',np.vstack([np.hstack(V[:2]),np.hstack(V[2:])]),[1,92])
