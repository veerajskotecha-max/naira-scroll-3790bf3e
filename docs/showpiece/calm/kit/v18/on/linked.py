"""Linked ring: the wide band on the middle finger, the pavé band on the ring finger, their chain hanging over the back of the hand. PYTHONPATH=py:../models python3 on/linked.py [photo index, name]"""
import sys,os; sys.path[:0]=['on','py','../models']
import cv2,numpy as np,json,sam
from necktape import *
import brace as B, ringlay as R
def run(i=0,out='linked-trio-ring',o={}):
    I=cv2.imread(f'on/full/linked-trio-ring~{i}.jpg').astype(np.float32); U=I.shape[1]/1000; x0,y0,w=300,280,480; T=cv2.resize(I[int(y0*U):int((y0+w)*U),int(x0*U):int((x0+w)*U)],(1024,1024),interpolation=cv2.INTER_AREA); E=sam.embed(f'linked-{i}',T.astype(np.uint8),3); q=1024/w
    def mk(parts):
        M=np.zeros((1024,1024),np.float32)
        for p in parts:
            P=[(float(a.lstrip('!').split(',')[0]),float(a.split(',')[1]),0 if a[0]=='!' else 1) for a in p.split(';')]; m,_=sam.mask(E,[((a-x0)/w,(b-y0)/w) for a,b,_ in P],[c for *_,c in P]); g=46*q/2; xs=[(a-x0)*q for a,_,c in P if c]; ys=[(b-y0)*q for _,b,c in P if c]; z=np.zeros((1024,1024),bool); z[int(max(0,min(ys)-g)):int(max(ys)+g),int(max(0,min(xs)-g)):int(max(xs)+g)]=1; M=np.maximum(M,np.clip(m/4+.5,0,1)*z)
        return M
    m1=mk(['395,390;420,398;455,425;490,445;515,462;470,410;!450,470;!400,440','515,485;520,480']); m2=mk(['545,436;575,436;610,447;640,462;662,482;590,440;!600,500;!560,480','660,497;668,500','540,447;550,446']); j1=mk(['424,432;436,428;446,440;436,452;425,446;!436,440','440,460']); j2=mk(['598,466;610,461;618,474;608,487;597,480;!608,474','609,492']); 
    ch=[(440,462),(445,490),(452,520),(459,555),(467,590),(477,625),(491,655),(511,670),(530,673),(550,667),(569,650),(582,620),(591,590),(600,550),(605,515),(607,500)]; mc=mk(['444,488;448,505;453,525','458,552;463,575;470,600','480,630;492,655;510,669','530,672;550,666;568,650','582,622;590,595;596,570','601,545;604,525;606,508'])
    z=np.hstack([T,np.where(np.maximum.reduce([m1,m2,j1,j2,mc])[...,None]>.5,T*.4+np.float32([255,60,0])*.6,T)]); cv2.imwrite(f'q/linked-{i}.jpg',cv2.resize(z.clip(0,255).astype(np.uint8),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA),[1,90])
    return I,U,(x0,y0,w,q),m1,m2,j1,j2,mc,ch
def lay(i=0,out='linked-trio-ring',o={}):
    I,U,(x0,y0,w,q),m1,m2,j1,j2,mc,ch=run(i); f2=lambda P:np.array([[(a-x0)*q,(b-y0)*q] for a,b in P])
    KB=50.; bx=(960,760,1300,1190); X0,Y0,X1,Y1=bx; yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float64); P=np.stack([(xx+.5)/KB,(yy+.5)/KB],-1); base=B.BOTH[Y0:Y1,X0:X1].astype(np.float32); ha=B.HA[Y0:Y1,X0:X1]
    lin=lambda X:(X.clip(0,255)/255)**2.2; sk=np.median(lin(I[int(500*U):int(560*U),int(380*U):int(430*U)].reshape(-1,3)),0); tk=np.median(lin(base[150:230,170:260].reshape(-1,3)),0); ex=np.clip((tk/sk)**.7,.7,1.45); print('light',ex.round(2))
    Af=np.zeros(xx.shape,np.float32); Cf=np.zeros(xx.shape+(3,),np.float32); J=[]
    # each band: the photo's finger axis onto hers, the side of the chain towards the wrist
    for m,j,c,d,k,F,an,nx,ny,jp in ((m1,j1,(455,428),(-.29,.957),76.9,(22.58,17.28),46.4,-.03,-.25,(438,461)),(m2,j2,(606,462),(-.328,.945),86.6,(23.62,18.93),49.6,.02,.0,(608,498))):
        t=np.radians(an); u=np.array([np.cos(t),-np.sin(t)]); n=np.array([-u[1],u[0]]); d=np.array(d)/np.hypot(*d); e=np.array([-d[1],d[0]]) # d: to the photo's tip = her wrist (-u)
        O=np.array(F)+n*nx+u*ny; D_=P-O; along=-(D_@u); side=D_@n*(-1); # her wrist, her left
        # the photo: d down the finger, e to its left (turned by +90 deg)
        sx=c[0]+(d[0]*along+e[0]*side)*k; sy=c[1]+(d[1]*along+e[1]*side)*k; g=(((sx-x0)*q).astype(np.float32),((sy-y0)*q).astype(np.float32)); mm=np.maximum(m,j); a=cv2.remap(cv2.GaussianBlur(mm,(0,0),max(.6,.45*k*q/KB)),*g,cv2.INTER_LINEAR); a=np.clip((a-.5)*1.5+.56,0,1); s=k*U/KB; S_=cv2.GaussianBlur(I,(0,0),.42*s) if s>1.15 else I; C=cv2.remap(S_,(sx*U).astype(np.float32),(sy*U).astype(np.float32),cv2.INTER_CUBIC).clip(0,255); Cf=np.where((a>Af)[...,None],C,Cf); Af=np.maximum(Af,a)
        v=np.array(jp)-np.array(c); al,sd=(v@d)/k,(v@e)/k; J.append(O-u*al-n*sd)
    # the chain: as long as in the photo, hanging straight down
    src=line(f2(ch)/q*1.,1/U); k=78.; src=(src[0]*U,src[1]); L=len(src[0])/(k*U); A,Z=J; lo=o.get('low',1.62); H=None
    for lo in np.arange(.8,4,.02):
        x=np.linspace(0,1,9); mid=(A+Z)/2; pts=np.stack([A[0]+(Z[0]-A[0])*x,A[1]+(Z[1]-A[1])*x+lo*(1-(2*x-1)**2)],1); l=np.hypot(*np.diff(line(pts,.01)[0],axis=0).T).sum()
        if l>=L*o.get('len',1.): break
    print('chain',round(L,2),'cm, hangs',round(lo,2),'from',J[0].round(2),J[1].round(2)); dst=line(pts,.01); s,b=field(dst,bx,.32); gx,gy,ok=take(src,s,b,k*U); M=cv2.GaussianBlur(mc,(0,0),max(.6,.45*k*q/KB)); a=cv2.remap(M,(gx/U*q).astype(np.float32),(gy/U*q).astype(np.float32),cv2.INTER_LINEAR)*ok*(abs(b)<.3); a=np.clip((a-.5)*1.5+.56,0,1); f=k*U/KB; S_=cv2.GaussianBlur(I,(0,0),.42*f) if f>1.15 else I; C=cv2.remap(S_,(gx+x0*U).astype(np.float32),(gy+y0*U).astype(np.float32),cv2.INTER_CUBIC).clip(0,255); Cf=np.where((a>Af)[...,None],C,Cf); chain=a; Af=np.maximum(Af,a)
    C=B.onegold(B.polish(Cf,Af,ex,o),Af,o); C=(C+(C-cv2.GaussianBlur(C,(0,0),1.2))*.25).clip(0,255); sh=lambda A,dx,dy,s:cv2.GaussianBlur(cv2.warpAffine(A.astype(np.float32),np.float32([[1,0,dx*KB],[0,1,dy*KB]]),A.shape[1::-1]),(0,0),s*KB); s=1-(1-sh(Af,.03,.05,.045)*.46)*(1-sh(Af,.07,.12,.12)*.30); s*=cv2.GaussianBlur(ha,(0,0),.8); dark=np.float32([24,38,68]); al=Af+(1-Af)*s; out_=(C*Af[...,None]+dark*((1-Af)*s)[...,None])/np.maximum(al,1e-3)[...,None]; ys,xs=np.where(al>.012); z=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([out_,al*255])[z[1]:z[3],z[0]:z[2]].clip(0,255).round().astype(np.uint8); cv2.imwrite(f'on/rg/{out}.png',O); json.dump({'at':[X0+int(z[0]),Y0+int(z[1])],'size':O.shape[1::-1]},open(f'on/rg/{out}.json','w')); return O
if __name__=='__main__':
    lay(0); lay(0,'linked-trio-ring~Silver',{'silver':.96,'bright':1.}) if len(sys.argv)>1 else 0
    T=[]
    for h in ('linked-trio-ring',)+(('linked-trio-ring~Silver',) if len(sys.argv)>1 else ()):
        V=R.put(B.BOTH.copy(),cv2.imread(f'on/rg/{h}.png',-1),json.load(open(f'on/rg/{h}.json'))['at']); T.append(cv2.resize(V[700:1250,900:1401],None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC).clip(0,255).astype(np.uint8))
    cv2.imwrite('q/linkedon.jpg',np.hstack(T),[1,92])
