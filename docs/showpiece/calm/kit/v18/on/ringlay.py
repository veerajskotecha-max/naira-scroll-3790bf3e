"""Each ring from its own worn photo onto her one ring finger, at the finger's width: PYTHONPATH=py python3 on/ringlay.py [handles…] -> on/rg/<h>.png + .json (its place on her photo, in dots)"""
import sys,os; sys.path[:0]=['on','py']
import cv2,numpy as np,json
from ringview import *
import brace as B
K=50.; U=np.array([1.7,-2.0]); U/=np.hypot(*U); N=np.array([-U[1],U[0]]); F0=np.array([23.45,19.05])+N*.05+U*.20
OPTR=json.load(open('on/rings.json')) if os.path.exists('on/rings.json') else {}
lin=lambda X:(X.clip(0,255)/255)**2.2
def skin(I,m=None): X=lin(I[m] if m is not None else I.reshape(-1,3)); return np.median(X,0)
def lay(h,o=None,I=None,mask=None):
    o=dict(OPTR.get(h,{}),**(o or {})); d=D[h]; I0,M,_=src(h); I=I0 if I is None else I; m=mask if mask is not None else cv2.imread(f'on/rm/{h}.png',0).astype(np.float32)/255; q=f'on/rm/{h}-q.png'
    if mask is None and os.path.exists(q): m=np.maximum(m,cv2.imread(q,0).astype(np.float32)/255)
    n_,lb_,st_,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8)); m=m*(cv2.dilate(np.isin(lb_,[i for i in range(1,n_) if st_[i,4]>o.get('speck',40)]).astype(np.uint8),np.ones((3,3),np.uint8))>0)
    if 'grow' in o: g=int(o['grow']); m=(cv2.dilate if g>0 else cv2.erode)(m,cv2.getStructuringElement(2,(2*abs(g)+1,)*2))
    HW=HWof(h); v=view(h); X,Y=np.meshgrid(((np.arange(S)+.5)/S*2-1)*HW,(1-(np.arange(S)+.5)/S*2)*HW); clean=(cv2.dilate(m,np.ones((15,15),np.uint8))<.2)&(abs(X-(0 if not d.get('own') else 0))<WID/2-.2)&(abs(Y)<1.5); sk=skin(v,clean)
    ox,oy=d.get('at',[0,0]); r=2.6; x0,y0,x1,y1=[int(k) for k in ((F0[0]-r)*K,(F0[1]-r)*K,(F0[0]+r)*K,(F0[1]+r)*K)]; x0+=int(o.get('sx',0)*K); x1+=int(o.get('sx',0)*K); yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float64); P=np.stack([(xx+.5)/K-F0[0],(yy+.5)/K-F0[1]],-1); x=P@N-ox-o.get('dx',0); y=P@U-oy-o.get('dy',0)
    if o.get('turn'): t=np.radians(o['turn']); x,y=x*np.cos(t)-y*np.sin(t),x*np.sin(t)+y*np.cos(t)
    z=o.get('size',1.); x,y=x/z,y/z; zx,zy=o.get('zx',1.),o.get('zy',1.); y=y/zy
    if 'zone' in o: # only the stone changes its size; the band still goes from edge to edge of the finger
        cx,z0=o['zone']; e=.87; dxx=x-cx; w1=z0*zx; x=np.where(abs(dxx)<=w1,cx+dxx/zx,np.where(dxx>0,cx+z0+(dxx-w1)*(e-cx-z0)/(e-cx-w1),cx-z0+(dxx+w1)*(e+cx-z0)/(e+cx-w1)))
    elif 'taper' in o: # what hangs below the band
        cx,ya,yb,zt=o['taper']; k=1+(zt-1)*np.clip((ya-y)/(ya-yb),0,1); x=cx+(x-cx)/k
    else: x=x/zx
    z=z*np.sqrt(zx*zy) if 'zone' not in o else z; gx=((x+HW)/(2*HW)*S-.5).astype(np.float32); gy=((HW-y)/(2*HW)*S-.5).astype(np.float32); mm=cv2.GaussianBlur(m,(0,0),1.0); a=cv2.remap(mm,gx,gy,cv2.INTER_LINEAR); a=np.clip((a-.5)*o.get('hard',1.5)+.5+o.get('fat',.06),0,1)
    f=np.sqrt(abs(np.linalg.det(M[:,:2])))/K/z; J=cv2.GaussianBlur(I,(0,0),.42*f) if f>1.15 else I; C=cv2.remap(J,(M[0,0]*x+M[0,1]*y+M[0,2]).astype(np.float32),(M[1,0]*x+M[1,1]*y+M[1,2]).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    base=B.BOTH[y0:y1,x0:x1]; ha=B.HA[y0:y1,x0:x1]; fin=(abs(P@N)<.6)&(abs(P@U)<1.2); tk=skin(base,fin); ex=np.clip((tk/sk)**o.get('tone',.7),.7,1.45); C=B.onegold(B.polish(C.astype(np.float32),a,ex,o),a,o)
    if f<.95: C=(C+(C-cv2.GaussianBlur(C,(0,0),1.2))*.35).clip(0,255)
    sh=lambda dx,dy,s:cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,dx*K],[0,1,dy*K]]),a.shape[1::-1]),(0,0),s*K); w=o.get('own',1.); s=1-(1-sh(.03,.05,.045)*.46*w)*(1-sh(.07,.12,.12)*.30*w); s*=cv2.GaussianBlur(ha,(0,0),.8)
    dark=np.float32([24,38,68]); al=a+(1-a)*s; out=(C*a[...,None]+dark*((1-a)*s)[...,None])/np.maximum(al,1e-3)[...,None]; ys,xs=np.where(al>.012); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([out,al*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); ya,xa=np.where(a>.5)
    return O,(x0+int(b[0]),y0+int(b[1])),dict(ex=ex,size=(round((xa.max()-xa.min())/K,2),round((ya.max()-ya.min())/K,2)))
def put(V,O,at): x,y=at; h,w=O.shape[:2]; q=O[...,3:].astype(np.float32)/255; V[y:y+h,x:x+w]=V[y:y+h,x:x+w]*(1-q)+O[...,:3]*q; return V
def sheet(L,out,near=False,cols=6):
    T=[]; x0,y0,x1,y1=(1040,810,1370,1130) if near else (780,640,1401,1160); f=1.0 if near else .6
    for h in L:
        O=cv2.imread(f'on/rg/{h}.png',-1); V=put(B.BOTH.copy(),O,json.load(open(f'on/rg/{h}.json'))['at']); c=cv2.resize(V[y0:y1,x0:x1],None,fx=f,fy=f,interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); cv2.putText(c,h,(4,12),0,.4,(0,0,200),1,16); T.append(c)
    while len(T)%cols: T.append(np.full_like(T[0],255))
    cv2.imwrite(out,np.vstack([np.hstack(T[k:k+cols]) for k in range(0,len(T),cols)]),[1,92])
if __name__=='__main__':
    L=sys.argv[1:] or [h for h in sorted(D) if os.path.exists(f'on/rm/{h}.png')]
    for h in L: O,at,i=lay(h); cv2.imwrite(f'on/rg/{h}.png',O); json.dump({'at':at,'size':O.shape[1::-1]},open(f'on/rg/{h}.json','w')); print(h,np.round(i['ex'],2),i['size'],'gold',B.GOLDS[-1:]); B.GOLDS.clear()
    for k in range(0,len(L),18): sheet(L[k:k+18],f'q/rgn-{k//18}.jpg',True); 
    sheet(L,'q/rgf.jpg',False,6)
