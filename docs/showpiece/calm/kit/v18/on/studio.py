"""Earrings on her from the shop's own sharp photos: PYTHONPATH=py:../models:../all:on python3 on/studio.py cut|lay|sheet <name> ...
cut: finds the piece in the photo (SAM) -> on/er/<name>-cut.png ; lay: in its stated size on her ear -> on/er/<name>.png + .json (100 dots a cm)
All points are thousandths of the photo's width; places on her are centimetres of her one photo."""
import cv2,json,sys,os,numpy as np; sys.path[:0]=['on','py','../models','../all']
import sam, brace as B
from scipy import ndimage as nd
K=100.; PIERCE=(18.0,5.5); EF=json.load(open('on/earf.json')); # EF: how much smaller than stated a pair stands, where the shop's own worn photo shows it so
disk=lambda r:cv2.getStructuringElement(2,(2*r+1,)*2); sig=lambda m:1/(1+np.exp(-m)); lin=lambda X:(np.clip(X,0,255)/255)**2.2; bgr=lambda l:cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
exec(open('on/studiodata.py').read())
def crop(r):
    I=cv2.imread(f"on/full/{r['src']}.jpg"); U=I.shape[1]/1000; x0,y0,x1,y1=r['box']; p=r.get('pad',.14)*max(x1-x0,y1-y0); X0,Y0,X1,Y1=[int(round(v)) for v in (max(0,(x0-p)*U),max(0,(y0-p)*U),min(I.shape[1],(x1+p)*U),min(I.shape[0],(y1+p)*U))]; return I[Y0:Y1,X0:X1],U,X0,Y0
def refine(I,M,r=5,eps=2e-4):
    g=cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; b=lambda x:cv2.blur(x,(2*r+1,)*2); mg,mm=b(g),b(M); a=(b(g*M)-mg*mm)/(b(g*g)-mg*mg+eps); q=b(a)*g+b(mm-a*mg); return np.where((M>.02)&(M<.98)|(np.abs(q-M)<.4),q,M).clip(0,1)
def cut(n):
    r=R[n]; C,U,X0,Y0=crop(r); H,W=C.shape[:2]; f=lambda L:[((x*U-X0)/W,(y*U-Y0)/H) for x,y in L]; e=sam.embed('er-'+r.get('emb',n),C,3); M=np.zeros((H,W),np.float32)
    for pt in r['parts']:
        pin,pout=pt.get('in',[]),pt.get('out',[]); bx=pt.get('box'); b=None if bx is None else (*f([bx[:2]])[0],*f([bx[2:]])[0]); best=None
        for i in range(3):
            j,iou=sam.mask(e,f(pin)+f(pout),[1]*len(pin)+[0]*len(pout),box=b,pick=i); s=sig(j); at=lambda L:[s[min(H-1,max(0,int(y*H))),min(W-1,max(0,int(x*W)))]>.5 for x,y in f(L)]; c=np.mean(at(pin)) if pin else 1; o=np.mean(at(pout)) if pout else 0; sc=float(iou[i])*c*(1-.7*o)-(.4 if (s>.5).mean()>.75 else 0)
            if best is None or sc>best[0]: best=(sc,s,c,o,i)
        print(f"  {n} part {pin[:1]} fit {best[0]:.2f} covers {best[2]:.2f} outside {best[3]:.2f}",flush=True); M=np.maximum(M,best[1])
    A=refine(C,M,r.get('r',5))
    if r.get('holes'): # smooth places inside the piece in the colour of the ground: one sees through there
        t,sd,mn=r['holes']; L=cv2.cvtColor(C.astype(np.float32)/255,cv2.COLOR_BGR2LAB); out=cv2.erode((A<.02).astype(np.uint8),disk(6))>0; G=np.dstack([cv2.GaussianBlur(np.where(out,L[...,k],0).astype(np.float32),(0,0),60)/(cv2.GaussianBlur(out.astype(np.float32),(0,0),60)+1e-3) for k in range(3)]); d=np.sqrt((((L-G)*[.7,1.3,1.3])**2).sum(2)); m=cv2.blur(L[...,0],(5,5)); v=np.sqrt(np.maximum(cv2.blur(L[...,0]**2,(5,5))-m*m,0)); q=((d<t)&(v<sd)&(A>.5)).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,disk(1)); k,l,s,_=cv2.connectedComponentsWithStats(q); big=np.isin(l,[i for i in range(1,k) if s[i,4]>mn]).astype(np.uint8); big=cv2.dilate(big,disk(2)).astype(np.float32)
        for cx,cy,rr in r.get('solid',[]): cv2.circle(big,(int(round(cx*U-X0)),int(round(cy*U-Y0))),int(rr*U),0.,-1)
        h=refine(C,cv2.GaussianBlur(big,(0,0),.8),3); A=A*(1-np.clip((h-.2)/.55,0,1)); print('  holes',int((big>0).sum()))
    if r.get('wires'): # thin wires over the ground: what is in the ground's colour is not the piece; `solid`: round places that stay whole
        t0,t1=r['wires']; L=cv2.cvtColor(C.astype(np.float32)/255,cv2.COLOR_BGR2LAB); out=cv2.erode((A<.02).astype(np.uint8),disk(6))>0; G=np.dstack([cv2.GaussianBlur(np.where(out,L[...,k],0).astype(np.float32),(0,0),80)/(cv2.GaussianBlur(out.astype(np.float32),(0,0),80)+1e-3) for k in range(3)]); d=np.hypot(L[...,1]-G[...,1],L[...,2]-G[...,2])+r.get('dk',.35)*np.maximum(G[...,0]-L[...,0]-6,0); w=sm(d,t0,t1); yy,xx=np.mgrid[:H,:W]
        for cx,cy,rr in r.get('solid',[]): w=np.maximum(w,1-sm(np.hypot(xx-(cx*U-X0),yy-(cy*U-Y0))/(rr*U),.97,1.03))
        A=A*w
    if r.get('hue2'): # gold wires over skin: skin is redder than gold
        L=cv2.cvtColor(cv2.GaussianBlur(C,(0,0),.7).astype(np.float32)/255,cv2.COLOR_BGR2LAB); hu=np.degrees(np.arctan2(L[...,2],L[...,1])); w=np.maximum(sm(hu,*r['hue2']),sm(L[...,0],72,82)); A=A*w
    if r.get('only'):
        z=np.zeros((H,W),np.float32)
        for _,cx,cy,rr in r['only']: cv2.circle(z,(int(round((cx*U-X0)*16)),int(round((cy*U-Y0)*16))),int(rr*U*16),1.,-1,16,4)
        A=A*cv2.GaussianBlur(z,(0,0),.8)
    for q in r.get('not',[]): P=np.array([[x*U-X0,y*U-Y0] for x,y in q],np.float32); z=np.zeros((H,W),np.float32); cv2.fillPoly(z,[np.round(P*16).astype(np.int32)],1.,16,4); A=A*(1-cv2.GaussianBlur(z,(0,0),r.get('nsoft',1.2)))
    a=(A>.4).astype(np.uint8); k,l,s,_=cv2.connectedComponentsWithStats(a); keep=np.isin(l,[i for i in range(1,k) if s[i,4]>r.get('speck',.0015)*a.sum()]).astype(np.uint8); A=A*cv2.dilate(keep,disk(3))
    cv2.imwrite(f'on/er/{n}-cut.png',np.dstack([C,(A*255).round().astype(np.uint8)])); g=np.full_like(C,(70,40,40)); v=(C*A[...,None]+g*(1-A[...,None])).astype(np.uint8); cv2.imwrite(f'on/er/{n}-see.jpg',v)
_L=None
def lobe():
    """her ear and cheek (1) before her hair (0), at K"""
    global _L
    if _L is None:
        H=cv2.resize(B.BASE[:700].astype(np.float32),None,fx=K/50,fy=K/50,interpolation=cv2.INTER_CUBIC); l=B.lab(H); s=sm(cv2.GaussianBlur(l[...,0].astype(np.float32),(0,0),1.6),24,38); P=np.array([(16.2,0),(16.2,4.2),(16.75,5.2),(17.02,5.62),(17.3,6.1),(17.7,6.36),(18.1,6.36),(18.5,6.15),(19.1,5.72),(19.8,5.2),(20.4,4.4),(20.9,3.2),(21.,0)])*K; z=np.zeros(s.shape,np.float32); cv2.fillPoly(z,[P.round().astype(np.int32)],1.); _L=(s*z,s)
    return _L
def lay(n,o=None,tag=None):
    r=dict(R[n],**(o or {})); Z=cv2.imread(f"on/er/{r.get('of',n)}-cut.png",-1); C=Z[...,:3].astype(np.float32); A=Z[...,3].astype(np.float32)/255; _,U,X0,Y0=crop(r); H,W=A.shape; q=lambda p:np.array([p[0]*U-X0,p[1]*U-Y0],np.float64)
    # the photo's own light: what is neutral there is neutral here
    if r.get('skin'): # a photo of her in other light: its skin becomes the skin of our photo
        take=lambda I,x,y,d:np.median(lin(I[max(0,int(y-d)):int(y+d)+1,max(0,int(x-d)):int(x+d)+1].reshape(-1,3).astype(np.float32)),0); F=cv2.imread(f"on/full/{r['src']}.jpg"); m=np.mean([take(F,x*U,y*U,.004*F.shape[1]) for x,y in r['skin']],0); v=np.mean([take(B.BASE,x*50,y*50,5) for x,y in ((17.6,5.),(18.2,5.3),(17.7,5.6))],0); g=(v/m); g=(g/np.average(g,weights=[.07,.72,.21]))**r.get('ws',.85)*r.get('lift',1.); g=g.astype(np.float32)
    elif isinstance(r.get('wb'),(list,tuple)): g=np.array(r['wb'],np.float32)
    else:
        l=B.lab(C); gr=(cv2.erode((A<.02).astype(np.uint8),disk(8))>0)&(l[...,0]>np.percentile(l[...,0][A<.02],45)); G=np.median(lin(C[gr]),0); g=(G.mean()/G)**r.get('ws',.8)
    A=np.clip((A-r.get('in',.30))/.55,0,1); solid=cv2.erode((A>.97).astype(np.uint8),disk(r.get('rim',1))); d,lb=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=C[ys,xs]; k=sm(1-A,.02,.5)[...,None]; C=C*(1-k)+N[lb]*k
    C=(lin(C)*g*r.get('ev',1.)).clip(0,1)**(1/2.2)*255
    if r.get('metal','gold')=='gold': C=B.onegold(C.astype(np.float32),A,dict(gold=r.get('hue',74.),rich=r.get('rich',42.)))
    if r.get('grey'): # rhodium and clear stones without the photo's warmth; `keep`: the coloured stones and pearls
        k=np.full(A.shape,float(r['grey']),np.float32)
        for z in r.get('keep',[]):
            q0=np.zeros(A.shape,np.float32)
            if z[0]=='o': cv2.circle(q0,tuple(int(round(v)) for v in q(z[1:3])),int(z[3]*U),1.,-1,16)
            else: cv2.fillPoly(q0,[np.round(np.array([q(p) for p in z])*16).astype(np.int32)],1.,16,4)
            k*=1-cv2.GaussianBlur(q0,(0,0),1.5)
        l=B.lab(C); l[...,1]*=1-k; l[...,2]=l[...,2]*(1-k)-1.2*k; C=bgr(l)
    if r.get('polish'): C=B.polish(C.astype(np.float32),A,np.ones(3,np.float32),r['polish'])
    if r.get('tone'): l=B.lab(C.clip(0,255)); l[...,0]=np.interp(l[...,0],*r['tone']); C=bgr(l)
    for cx,cy,rr,b in r.get('soft',[]): # a pearl without the reflection of the photographer's lamp
        z=np.zeros(A.shape,np.float32); cv2.circle(z,tuple(int(round(v)) for v in q((cx,cy))),int(rr*U),1.,-1,16); z=cv2.GaussianBlur(z,(0,0),rr*U*.12)[...,None]; C=C*(1-z)+cv2.GaussianBlur(C.astype(np.float32),(0,0),b*U)*z
    # its size and stand
    (p0,p1,mm)=r['mm']; mm=mm*EF.get(n.split('+')[0].split('~')[0],1.); per=np.hypot(*(q(p1)-q(p0)))/(mm/10); s=K/per; t=np.radians(r.get('turn',0))
    if r.get('axis'): a0,a1=[q(p) for p in r['axis']]; v=a1-a0; t+=np.arctan2(v[0],v[1])
    # t: how far it has to be turned (clockwise on the screen is positive for a foot that stands to the right)
    c_,s_=np.cos(t),np.sin(t); Rm=np.array([[c_,-s_],[s_,c_]]); F=np.array([[-1,0],[0,1]]) if r.get('flip') else np.eye(2); Mx=np.diag([r.get('sx',1.),1.])@F@Rm*s; X,Y=r.get('put',PIERCE); e_=EF.get(n.split('+')[0].split('~')[0],1.); X,Y=(PIERCE[0]+(X-PIERCE[0])*e_,PIERCE[1]+(Y-PIERCE[1])*e_) if '+' in n else (X,Y); at=q(r['at']); T=np.array([X*K,Y*K])-Mx@at; f=1/s
    pre=np.dstack([C*A[...,None],A]).astype(np.float32); sg=max(0,.45*f) if f>1 else 0; pre=cv2.GaussianBlur(pre,(0,0),sg) if sg>.5 else pre
    size=(2300,1300); P=cv2.warpAffine(pre,np.hstack([Mx,T[:,None]]).astype(np.float32),size,flags=cv2.INTER_CUBIC); a=P[...,3].clip(0,1); O=P[...,:3]/np.maximum(a,1e-3)[...,None]
    if f>1.2: O=np.clip(O+(O-cv2.GaussianBlur(O*a[...,None],(0,0),1.1)/np.maximum(cv2.GaussianBlur(a,(0,0),1.1),1e-3)[...,None])*r.get('sharp',.3)*sm(a,.6,1.)[...,None],0,255)
    lo,skin=lobe(); h_,w_=size[1],size[0]; pad=lambda m:np.pad(m,((0,max(0,h_-m.shape[0])),(0,0)))[:h_,:w_] if m.shape[1]>=w_ else np.pad(m,((0,max(0,h_-m.shape[0])),(0,w_-m.shape[1])))[:h_,:w_]; lo,skin=pad(lo),pad(skin)
    if r.get('back'):
        z=np.zeros(A.shape,np.float32)
        for b in r['back']: cv2.fillPoly(z,[np.round(np.array([q(p) for p in b])*16).astype(np.int32)],1.,16,4)
        z=cv2.warpAffine(z,np.hstack([Mx,T[:,None]]).astype(np.float32),size,flags=cv2.INTER_LINEAR); near=cv2.GaussianBlur(cv2.warpAffine(lo,np.float32([[1,0,0],[0,1,.10*K]]),size),(0,0),.05*K); a=a*(1-z*sm(lo,.35,.65)); O=O*(1-(z*near*.45)[...,None])
    if r.get('bare'): # the skin seen between the wires stays only where our photo has skin too
        L_=B.lab(cv2.GaussianBlur(Z[...,:3],(0,0),.7).astype(np.float32)); hu=np.degrees(np.arctan2(L_[...,2],L_[...,1])); w=np.maximum(sm(hu,*r['bare']),sm(L_[...,0],70,80)); w=cv2.warpAffine(w.astype(np.float32),np.hstack([Mx,T[:,None]]).astype(np.float32),size,flags=cv2.INTER_LINEAR); a=a*(w+(1-w)*cv2.erode(skin,disk(3)))
    w=r.get('shade',1.); S=lambda dx,dy,b:cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,dx*K],[0,1,dy*K]]),size),(0,0),b*K); sh=1-(1-S(.03,.05,.04)*.40*w)*(1-S(.07,.12,.11)*.26*w); sh=sh*skin
    dark=np.float32([26,42,74]); al=a+(1-a)*sh; o_=(O*a[...,None]+dark*((1-a)*sh)[...,None])/np.maximum(al,1e-3)[...,None]; ys,xs=np.where(al>.012); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); Q=np.dstack([o_,al*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); m=tag or n; ya,xa=np.where(a>.5)
    print(f'{m:32s} light {np.round(g/g.mean(),2)}  {(xa.max()-xa.min())/K*10:.1f} x {(ya.max()-ya.min())/K*10:.1f} mm, {1/f*per/10 if 0 else per:.0f} dots a cm in the photo',flush=True); return Q,(int(b[0]),int(b[1]))
def save(n,Q,at): cv2.imwrite(f'on/er/{n}.png',Q); json.dump({'at':at,'K':K,'size':Q.shape[1::-1]},open(f'on/er/{n}.json','w'))
def whole(n):
    """a piece of several parts (name+2, name+3) as one picture; later parts lie under the first"""
    L=[lay(n)]+[lay(k) for k in R if k.startswith(n+'+')]
    if len(L)==1: return L[0]
    x0=min(a[0] for _,a in L); y0=min(a[1] for _,a in L); x1=max(a[0]+q.shape[1] for q,a in L); y1=max(a[1]+q.shape[0] for q,a in L); C=np.zeros((y1-y0,x1-x0,3),np.float32); A=np.zeros((y1-y0,x1-x0,1),np.float32)
    for q,a in L[::-1]:
        z=np.s_[a[1]-y0:a[1]-y0+q.shape[0],a[0]-x0:a[0]-x0+q.shape[1]]; b=q[...,3:].astype(np.float32)/255; C[z]=q[...,:3]*b+C[z]*(1-b); A[z]=b+A[z]*(1-b)
    return np.dstack([C/np.maximum(A,1e-3),A*255]).clip(0,255).round().astype(np.uint8),(x0,y0)
def over(V,Q,at,k):
    """a laid piece into a picture of her at k dots a cm that starts at her corner"""
    s=k/K; q=Q.astype(np.float32); pre=np.dstack([q[...,:3]*q[...,3:]/255,q[...,3]/255]); M=np.float32([[s,0,at[0]*s],[0,s,at[1]*s]]); pre=cv2.GaussianBlur(pre,(0,0),.4/s) if s<.8 else pre; P=cv2.warpAffine(pre,M,V.shape[1::-1],flags=cv2.INTER_LINEAR if s<1 else cv2.INTER_CUBIC); return P[...,:3].clip(0,255)+V*(1-P[...,3:].clip(0,1))
def sheet(L,out,cols=4,k=110,m=None):
    import earbig as E; T=[]; big=cv2.resize(E.HER,None,fx=k/50,fy=k/50,interpolation=cv2.INTER_CUBIC)
    for n in L:
        h=n.split('+')[0]; c,_=E.on(h.split('~')[0],key=h); Q=cv2.imread(f'on/er/{n}.png',-1); at=json.load(open(f'on/er/{n}.json'))['at']; V=over(big.copy(),Q,at,k); al=Q[...,3]>140; ys,xs=np.where(al); x0,x1,y0,y1=(at[0]+xs.min())/K,(at[0]+xs.max())/K,(at[1]+ys.min())/K,(at[1]+ys.max())/K; w=max(x1-x0,y1-y0,1.6)+1.4; cx,cy=(x0+x1)/2,(y0+y1)/2; X,Y=int(max(0,cx-w/2)*k),int(max(0,cy-w/2)*k); v=V[Y:Y+int(w*k),X:X+int(w*k)].clip(0,255).astype(np.uint8); z=440; p=np.hstack([cv2.resize(i,(z,z),interpolation=cv2.INTER_CUBIC if i.shape[0]<z else cv2.INTER_AREA) for i in (c,v)]); b=np.full((15,p.shape[1],3),255,np.uint8); cv2.putText(b,n+'   before | now',(3,11),0,.4,(0,0,160),1,16); T.append(np.vstack([b,p]))
    while len(T)%cols: T.append(np.full_like(T[0],255))
    cv2.imwrite(out,np.vstack([np.hstack(T[i:i+cols]) for i in range(0,len(T),cols)]),[1,91]); print(out)
if __name__=='__main__':
    L=sys.argv[2:] or list(R)
    for n in L:
        if sys.argv[1]=='cut' and n in R and not R[n].get('of'): cut(n)
        if sys.argv[1]=='lay': save(n,*whole(n))
