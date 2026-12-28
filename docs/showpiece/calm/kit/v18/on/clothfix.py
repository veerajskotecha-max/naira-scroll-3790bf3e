"""Her slip without the mirrored weave: its shading kept, the fold and the crease beside it running on downwards instead of bending back, a quiet even grain; the strap in one white.
PYTHONPATH=py python3 on/clothfix.py [write]   (works on q/her-after-hair.png = what on/earzone.py and on/hairline.py wrote)"""
import cv2,sys,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
K=50; I=cv2.imread('q/her-after-hair.png',-1); a4=I[...,3:] if I.shape[2]==4 else None; B=I[...,:3].astype(np.float32); H,W=B.shape[:2]; yy,xx=np.mgrid[:H,:W].astype(np.float32); X,Y=xx/K,yy/K; rng=np.random.default_rng(5)
lab=lambda Z:cv2.cvtColor((Z.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB); rgb=lambda L:cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
L=lab(B); ch=np.hypot(L[...,1],L[...,2]); m=((L[...,0]>58)&(ch<11)&(X>7.5)&(Y>18)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(m); m=(l==1+s[1:,4].argmax()).astype(np.uint8); h=cv2.floodFill(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT),None,(0,0),2)[1][1:-1,1:-1]; m=((m>0)|(h==0)).astype(np.float32); print('cloth',m.sum()/K/K,'cm2')
soft=cv2.GaussianBlur(m,(0,0),1.)
def low(Z,w,sg):
    b=lambda Q:cv2.GaussianBlur(Q,(0,0),sg); q=b(w); return b(Z*w[...,None])/np.maximum(q,1e-3)[...,None]
core=cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32); S=low(B,core,4.2); S=np.where((cv2.GaussianBlur(core,(0,0),4.2)>.02)[...,None],S,B)
skin=1-cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32); D=low(B,skin,2.6)
# below this line the photo was only turned over: the rows above it run on
R=31.35; r=int(R*K); e=np.array([np.where(m[y,int(18*K):])[0].max()+18*K if m[y,int(18*K):].any() else np.nan for y in range(int(27*K),H)]); ey=np.arange(int(27*K),H); ok=~np.isnan(e); p=np.polyfit(ey[ok],e[ok],2); edge=lambda y:np.polyval(p,y); print('edge',[(round(y,1),round(float(edge(y*K))/K,2)) for y in (28,30,31.35,33,35)])
off=(edge(yy)-edge(r))/K; fold=-.10*(Y-R); fx=19.12; w=np.clip((X-17.3)/(fx-17.3),0,1); w=w*w*(3-2*w); q=np.clip((X-fx)/(edge(yy)/K-fx),0,1.); move=np.where(X<fx,fold*w,fold*(1-q)+off*q); below=np.clip((Y-R+.25)/.5,0,1); below=below*below*(3-2*below)
rows=lambda Z:np.stack([g1(np.median(Z[r-14:r+3],0)[:,c],1.6) for c in range(3)],1).astype(np.float32); cs,ds=rows(S),rows(D); line=lambda t:cv2.remap(t[None].repeat(2,0),(xx-move*K).astype(np.float32),np.zeros_like(xx),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
right=(X>17.2).astype(np.float32); right=cv2.GaussianBlur(right,(0,0),12.); S2=S*(1-(below*right)[...,None])+line(cs)*(below*right)[...,None]; crease=np.clip((X-20.6)/.5,0,1)*below; D2=D*(1-crease[...,None])+line(ds)*crease[...,None]
# grain: of the cloth fine and even, of the skin from her own
def quilt(src,size,amp):
    g=np.zeros_like(B); acc=np.zeros((H,W,1),np.float32); win=(np.hanning(size)[:,None]*np.hanning(size)[None,:]).astype(np.float32)[...,None]; st=int(size*.38)
    for y in range(-size//2,H,st):
        for x in range(int(7*K),W,st):
            j,i=rng.integers(src[1],src[3]-size),rng.integers(src[0],src[2]-size); t=hi[j:j+size,i:i+size]; y0,x0=max(y,0),max(x,0); y1,x1=min(y+size,H),min(x+size,W); g[y0:y1,x0:x1]+=(t*win)[y0-y:y1-y,x0-x:x1-x]; acc[y0:y1,x0:x1]+=(win**2)[y0-y:y1-y,x0-x:x1-x]
    return g/np.sqrt(np.maximum(acc,.04))*amp
hi=B-cv2.GaussianBlur(B,(0,0),3.); gs=quilt((int(13.5*K),int(21*K),int(18.5*K),int(26*K)),64,.72).clip(-10,10)
nz=lambda sx,sy:(lambda t:t/t.std())(cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy)); M=cv2.getRotationMatrix2D((W/2,H/2),-24,1.); thr=cv2.warpAffine(nz(.62,2.6),M,(W,H),borderMode=cv2.BORDER_REFLECT); thr2=cv2.warpAffine(nz(2.4,.62),M,(W,H),borderMode=cv2.BORDER_REFLECT); gc=(thr*1.15+thr2*.7+nz(.7,.7)*.8)[...,None]
C=S2+gc*np.float32([1.,1.,1.]); l=lab(C); l[...,2]=np.where(l[...,2]<.6,.6+(l[...,2]-.6)*.25,l[...,2]); C=rgb(l)
N=B.copy(); part=soft[...,None]; under=np.where((crease>.001)[...,None],(D2+gs)*crease[...,None]+B*(1-crease[...,None]),B); N=under*(1-part)+C*part
# its edge without the blue line
rim=cv2.GaussianBlur((cv2.dilate(m.astype(np.uint8),np.ones((7,7),np.uint8))-cv2.erode(m.astype(np.uint8),np.ones((7,7),np.uint8))).astype(np.float32),(0,0),1.2).clip(0,1); l=lab(N); bl=np.clip((1.2-l[...,2])/3,0,1)*rim; l[...,2]=l[...,2]*(1-bl)+1.4*bl; l[...,1]=l[...,1]*(1-bl*.8); N=rgb(l)
# the strap over her shoulder in the same white as below it
st=(soft>.05)&(Y<19.6)&(X>22.4); ref=np.median(L[...,0][(m>0)&(Y>19.2)&(Y<20.6)&(X>21.5)]); l=lab(N); k=np.clip((18.95-Y)/.35,0,1)*soft; l[...,0]=np.where(st,l[...,0]*(1-k)+np.minimum(l[...,0],ref+ (l[...,0]-ref)*.15)*k,l[...,0]); N=rgb(l); print('strap',ref)
N=np.where((Y<17.5)[...,None],B,N)
E_=np.array([(23.2,18.55),(23.33,18.42),(23.67,18.18),(24.33,17.92),(24.92,17.69),(25.37,17.9),(24.83,18.12),(24.42,18.36),(24.0,18.66),(23.72,18.9)]); q=cv2.fillPoly(np.zeros((H,W),np.float32),[np.round(E_*K*16).astype(np.int32)],1.,cv2.LINE_AA,4); q=cv2.GaussianBlur(q,(0,0),.7); t=np.clip(((X-23.2)*.42+(Y-18.55)*.9+.1)/.55,0,1); sc=rgb(np.dstack([ref-1.5-5*t**2,np.zeros_like(X),np.full_like(X,1.2)]))+gc*.6; N=N*(1-q[...,None])+sc*q[...,None]
z=lambda P:cv2.resize(P[int(24.5*K):int(35*K),int(8*K):int(24*K)],None,fx=1.25,fy=1.25,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); cv2.imwrite('q/clothfix.jpg',np.vstack([z(B),z(N)]) if 0 else np.hstack([z(B),z(N)]),[1,93]); z2=lambda P:cv2.resize(P[int(17*K):int(23*K),int(19*K):int(25*K)],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8); cv2.imwrite('q/strap.jpg',np.hstack([z2(B),z2(N)]),[1,93])
if 'write' in sys.argv: R_=N.clip(0,255).round().astype(np.uint8); cv2.imwrite('on/her.png',R_ if a4 is None else np.dstack([R_,a4])); print('written')
