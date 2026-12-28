"""Repairs on bracelets as they lie on her. on/w0/ holds them as on/brace.py, on/bracecol.py and on/restring.py made them; the recipes are in on/wfixdata.py (places in cm of her photo); the result goes to on/w/.
PYTHONPATH=py:on python3 on/wfix.py [handles]   (without handles: all, those without a recipe as they are)"""
import cv2,json,glob,os,shutil,sys,numpy as np
K=50.; b=cv2.imread('on/both.png').astype(np.float32); H,W=1752,b.shape[1]; BASE=np.vstack([b,np.repeat(b[-1:],H-len(b),0)]); a=cv2.imread('on/hand-a.png',0).astype(np.float32)/255; h_=cv2.imread('on/hand.png',-1)[...,3].astype(np.float32)/255; ARM=np.zeros((H,W),np.float32); ARM[:len(a)]=a
if len(h_)>len(a): e=min(len(h_),H); ARM[len(a):e]=((h_[len(a):e]-.7)/.25).clip(0,1)
lab=lambda I:cv2.cvtColor((I.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB); rgb=lambda L:cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; S_=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def smooth(P,n=10):
    P=np.asarray(P,float); k=len(P); t=np.linspace(0,k,k*n,endpoint=False); i=np.floor(t).astype(int); f=(t-i)[:,None]; g=lambda o:P[(i+o)%k]; return .5*((2*g(0))+(-g(-1)+g(1))*f+(2*g(-1)-5*g(0)+4*g(1)-g(2))*f**2+(-g(-1)+3*g(0)-3*g(1)+g(2))*f**3)
def mask(P,soft=.02,curve=False):
    """a polygon, several, or ovals ('o',x,y,rx,ry,turn)"""
    m=np.zeros((H,W),np.float32); P=[P] if (isinstance(P,tuple) and P and P[0]=='o') or (isinstance(P[0],(tuple,list)) and not isinstance(P[0][0],(tuple,list)) and P[0][0]!='o') else P
    for p in P:
        if p[0]=='o': _,x,y,rx,ry,*t=p; q=np.linspace(0,2*np.pi,72,endpoint=False); t=np.radians(t[0] if t else 0); p=np.stack([x+rx*np.cos(q)*np.cos(t)-ry*np.sin(q)*np.sin(t),y+rx*np.cos(q)*np.sin(t)+ry*np.sin(q)*np.cos(t)],1)
        elif curve: p=smooth(p)
        cv2.fillPoly(m,[np.round(np.asarray(p,float)*K*16).astype(np.int32)],1.,cv2.LINE_AA,4)
    return cv2.GaussianBlur(m,(0,0),soft*K) if soft else m
def ramp(L,rich=1.,hue=0): return np.interp(L,[0,18,40,60,78,92,100],[4,26,42,48,42,24,4])*rich,np.radians(np.interp(L,[0,18,40,60,78,92,100],[56,58,65,71,77,84,90])+hue)
class On:
    def __init__(s,h):
        O=cv2.imread(f'on/w0/{h}.png',-1).astype(np.float32); J=cv2.imread(f'on/w0/{h}-j.png',-1).astype(np.float32); x,y=json.load(open(f'on/w0/{h}.json'))['at']; e,r=min(H-y,len(O)),min(W-x,O.shape[1]); s.h=h; s.C=np.zeros((H,W,3),np.float32); s.A=np.zeros((H,W),np.float32); s.C[y:y+e,x:x+r]=J[:e,:r,:3]; s.A[y:y+e,x:x+r]=J[:e,:r,3]/255
        V=BASE.copy(); al=O[:e,:r,3:]/255; V[y:y+e,x:x+r]=V[y:y+e,x:x+r]*(1-al)+O[:e,:r,:3]*al; w=np.clip((.6-s.A)/.3,0,1)*ARM; q=V.clip(1,255)-s.C*s.A[...,None]; q=q/np.maximum(BASE*(1-s.A[...,None]),6.); bl=lambda Z:cv2.GaussianBlur(Z,(0,0),1.2); fw=bl(w); near=bl(q.clip(0,1.05)*w[...,None])/np.maximum(fw,1e-3)[...,None]; far=cv2.GaussianBlur(q.clip(0,1.05)*w[...,None],(0,0),7.)/np.maximum(cv2.GaussianBlur(w,(0,0),7.),1e-3)[...,None]; k=np.clip(fw/.3,0,1)[...,None]; s.S=np.where((w>.98)[...,None],q,near*k+far*(1-k)).clip(.05,1.05); s.S=np.where((cv2.GaussianBlur(np.maximum(w,s.A),(0,0),7.)<1e-3)[...,None],1,s.S)
        s.C0,s.A0=s.C.copy(),s.A.copy(); s.Z=np.zeros((H,W),np.float32)
    def _near(s,m,d=.35): s.Z=np.maximum(s.Z,np.clip(cv2.GaussianBlur(cv2.dilate((m>.05).astype(np.uint8),cv2.getStructuringElement(2,(int(2*d*K)+1,)*2)).astype(np.float32),(0,0),.12*K)*1.02,0,1))
    def gone(s,P,soft=.015,d=.35): m=mask(P,soft); s._near(m*(s.A>.05),d); s.A=s.A*(1-m); return s
    def calm(s,P,k=1.,soft=.1): "less of its shade here"; m=mask(P,soft)*k; s.S=s.S*(1-m[...,None])+m[...,None]; s.keep=getattr(s,'keep',np.zeros((H,W),np.float32)); s.keep=np.maximum(s.keep,mask(P,soft)); return s
    def shade(s,P,d=.35): "its shade made anew here"; s._near(mask(P,.05),0.02); return s
    def tint(s,P,f,soft=.03,**k): m=mask(P,soft,**k); l=lab(s.C); s.C=s.C*(1-m[...,None])+rgb(f(l))*m[...,None]; return s
    def gold(s,P,rich=1.,hue=0.,dl=0.,only=None,k=1.,soft=.05,gain=1.,mid=60.):
        """the shop's gold, its colour following its light; only=(h0,h1): what has such a hue"""
        def f(l):
            L=np.clip((l[...,0]-mid)*gain+mid+dl,0,99); c,t=ramp(L,rich,hue); w=np.full_like(L,k)
            if only: h=np.degrees(np.arctan2(l[...,2],l[...,1])); w=k*S_((h-only[0])/8+1)*S_((only[1]-h)/8+1)*S_((np.hypot(l[...,1],l[...,2])-6)/8)
            return np.dstack([l[...,0]*(1-w)+L*w,l[...,1]*(1-w)+c*np.cos(t)*w,l[...,2]*(1-w)+c*np.sin(t)*w])
        return s.tint(P,f,soft)
    def silver(s,P,k=.95,dl=0.,soft=.05,gain=1.,mid=60.): return s.tint(P,lambda l:np.dstack([np.clip((l[...,0]-mid)*gain+mid+dl,0,99.5),l[...,1]*(1-k),l[...,2]*(1-k)-.8*k]),soft)
    def light(s,P,dl=0.,gain=1.,mid=60.,soft=.05,chroma=1.): return s.tint(P,lambda l:np.dstack([np.clip((l[...,0]-mid)*gain+mid+dl,0,99.5),l[...,1]*chroma,l[...,2]*chroma]),soft)
    def hue(s,P,to,k=1.,chroma=1.,far=20.,soft=.03,low=5.):
        def f(l): c=np.hypot(l[...,1],l[...,2]); h=np.degrees(np.arctan2(l[...,2],l[...,1])); d=(h-to+180)%360-180; w=k*S_((c-low)/low); t=np.radians(to+np.clip(d,-far,far)*.25); q=c*chroma; return np.dstack([l[...,0],l[...,1]*(1-w)+q*np.cos(t)*w,l[...,2]*(1-w)+q*np.sin(t)*w])
        return s.tint(P,f,soft)
    def _lay(s,X,a,under=False,within=None,out=None,behind=False):
        if within is not None: a=a*mask(within,.012)
        if out is not None: a=a*(1-mask(out,.012))
        if behind: a=a*np.where(cv2.GaussianBlur(ARM,(0,0),1.)>.5,1,cv2.GaussianBlur(ARM,(0,0),.8))
        s._near(a)
        if under: t=s.A+a*(1-s.A); s.C=np.where((t>1e-3)[...,None],(s.C*s.A[...,None]+X*(a*(1-s.A))[...,None])/np.maximum(t,1e-3)[...,None],s.C); s.A=t
        else: t=a+s.A*(1-a); s.C=np.where((t>1e-3)[...,None],(X*a[...,None]+s.C*(s.A*(1-a))[...,None])/np.maximum(t,1e-3)[...,None],s.C); s.A=t
        return s
    def copy(s,P,to=None,by=None,turn=0.,s_=1.,sx=1.,along=0.,at=None,flip=False,soft=.012,light=1.,now=False,curve=False,**k):
        """a part of the piece once more elsewhere: about `at` (else its middle) turned, made s_ as large, squeezed by sx along the direction `along`"""
        A,C=(s.A,s.C) if now else (s.A0,s.C0); m=mask(P,soft,curve=curve)*A; q=np.asarray(P if not (isinstance(P,tuple) and P[0]=='o') else [(P[1],P[2])],float); c=np.array(at if at is not None else (q.min(0)+q.max(0))/2,float); e=np.array(to,float) if to is not None else c+np.array(by or (0,0),float)
        g,f=np.radians(turn),np.radians(along); R=lambda t:np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); T=R(g)@R(f)@np.diag([sx*(-1 if flip else 1),1.])@R(-f)*s_; M=np.zeros((2,3)); M[:,:2]=T; M[:,2]=e*K-T@(c*K)
        near=cv2.erode(m,np.ones((3,3)))>.6; d,lb=cv2.distanceTransformWithLabels(1-near.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=C[ys,xs]; F=np.where((d>0)[...,None],N[lb],C)
        X=cv2.warpAffine(F,M.astype(np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)*light; a=cv2.warpAffine(m,M.astype(np.float32),(W,H),flags=cv2.INTER_LINEAR); return s._lay(X.clip(0,255),a,**k)
    def move(s,P,**k): "the part itself goes there"; s.gone(P if not k.pop('all_',False) else P,soft=.004); return s.copy(P,**k)
    def take(s,photo,P,to,cm,turn=0.,at=None,soft=.8,ex=1.,clear=0.,full=True,flip=False,sx=1.,along=0.,prep=None,curve=True,**k):
        """a part of a shop photo: P its outline in dots of that photo, cm = dots of it for one cm on her"""
        f=f'on/full/{photo}.jpg'; I=cv2.imread(f if full and os.path.exists(f) else f'../ref/img/{photo}.jpg').astype(np.float32); p=np.asarray(P,float); x0,y0=np.maximum(np.floor(p.min(0)-8),0).astype(int); x1,y1=np.ceil(p.max(0)+8).astype(int); I=I[y0:y1,x0:x1]; p2=smooth(p) if curve else p; Q=4; m=cv2.fillPoly(np.zeros((I.shape[0]*Q,I.shape[1]*Q),np.float32),[np.round((p2-[x0,y0])*Q*16).astype(np.int32)],1.,cv2.LINE_AA,4); m=cv2.resize(m,I.shape[1::-1],interpolation=cv2.INTER_AREA); m=cv2.GaussianBlur(m,(0,0),soft) if soft else m
        if prep: I=prep(I,m)
        near=cv2.erode(m,np.ones((3,3)))>.7; d,lb=cv2.distanceTransformWithLabels(1-near.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=I[ys,xs]; F=np.where((d>0)[...,None],N[lb],I); z=K/cm
        if z<.7: F=cv2.GaussianBlur(F,(0,0),.42/z); m=cv2.GaussianBlur(m,(0,0),.42/z)
        c=(np.array(at,float) if at is not None else (p.min(0)+p.max(0))/2)-[x0,y0]; g,fz=np.radians(turn),np.radians(along); R=lambda t:np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); T=R(g)@R(fz)@np.diag([sx*(-1 if flip else 1),1.])@R(-fz)*z; M=np.zeros((2,3)); M[:,:2]=T; M[:,2]=np.array(to,float)*K-T@c
        X=cv2.warpAffine(F,M.astype(np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a_=cv2.warpAffine(m,M.astype(np.float32),(W,H),flags=cv2.INTER_LINEAR); l=lab(X*ex)
        if clear: l[...,1]*=1-clear; l[...,2]*=1-clear
        return s._lay(rgb(l),a_,**k)
    def _map(s):
        """for every dot of her photo the place in the shop's full photo, exactly as on/brace.py laid this piece on her wrist"""
        if hasattr(s,'_xy'): return s._xy
        import brace as B
        h=s.h.split('~')[0]; ax={}; [ax.update(json.load(open(f))) for f in glob.glob('on/r/axis-*.json')]; q=ax[h]; j=json.load(open(f'on/w0/{s.h}.json')); w=json.load(open(f'on/wo/{h}.json')); up=j['up']+getattr(s,'more_up',0); yy,xx=np.mgrid[:H,:W].astype(np.float64); P=np.stack([xx-B.CD[0],yy-B.CD[1]],-1)/K; vd=(P@B.UD).clip(-6,6); td=P@B.ND; vs=vd-up; VR=B.VR
        ld,rd=np.polyval(B.DL,vd),np.polyval(B.DR,vd); hd=(rd-ld)/2; md=(rd+ld)/2; e_=getattr(s,'edge',(0,0)); ls,rs=np.polyval(q['l'],vs.clip(-VR,VR))-e_[0],np.polyval(q['r'],vs.clip(-VR,VR))+e_[1]; hs=(rs-ls)/2; ms=(rs+ls)/2; z=(td-md)/hd; k=np.minimum(hd/hs,1.); g=np.sin(np.arcsin(np.clip(z,-1,1))*k); g=g+(np.sign(z)*1-g)*np.clip((abs(z)-.82)/.18,0,1)**2; ts=ms+np.where(abs(z)<=1,g*hs,np.sign(z)*(hs+(abs(z)-1)*hd))
        s._vt=(vs,ts); zm=getattr(s,'zoom',None)
        if zm: # smaller about a point of her photo that stays where it is
            f_,(ax_,ay_)=zm; iy,ix=int(round(ay_*K)),int(round(ax_*K)); v1,t1=vs[iy,ix],ts[iy,ix]; vs=v1+(vs-v1)/f_; ts=t1+(ts-t1)/f_
        c=np.array(q['c']); u=np.array(q['u']); n=np.array([-u[1],u[0]]); X=c[0]+(u[0]*vs+n[0]*ts)*q['px']; Y=c[1]+(u[1]*vs+n[1]*ts)*q['px']; M=np.array(w['M']); Fx=M[0,0]*X+M[0,1]*Y+M[0,2]; Fy=M[1,0]*X+M[1,1]*Y+M[1,2]
        if w['flip']: Fx=w['shape'][1]-1-Fx
        s._xy=(Fx.astype(np.float32),Fy.astype(np.float32),q['px']*float(np.hypot(M[0,0],M[1,0]))/K,j.get('ex',[1,1,1]),w); return s._xy
    def set(s,**k):
        """edge=(left,right): the photo's wrist edges moved outwards by so many cm; zoom=(factor,(x,y)): smaller about that place on her; more_up: cm along the arm"""
        if hasattr(s,'_xy'): del s._xy
        for a_,b_ in k.items(): setattr(s,a_,b_)
        return s
    def _cut(s,n):
        Z=cv2.imread(f'on/bc/{n}-cut.png',-1).astype(np.float32); j=json.load(open(f'on/bc/{n}.json')); return Z[...,:3],np.clip((Z[...,3]/255-.34)/.5,0,1),j
    def again(s,n,only=None,drop=None,polish=None,gold=True,grow=0.,keep_colour=False,shift=(0,0),**k):
        """a cut of the shop's full photo (on/bc/<n>) laid where on/brace.py lays that photo; only/drop: places on her that are taken / left out"""
        import brace as B
        C,A,j=s._cut(n); Fx,Fy,f,ex,w=s._map(); fw=j['w']/w['shape'][1]; X=Fx*fw-j['at'][0]-shift[0]; Y=Fy*fw-j['at'][1]-shift[1]; f*=fw
        near=cv2.erode((A>.96).astype(np.uint8),np.ones((3,3),np.uint8)); d,lb=cv2.distanceTransformWithLabels(1-near,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=C[ys,xs]; w1=np.clip((A-.5)/.45,0,1)[...,None]; C=C*w1+N[lb]*(1-w1)
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        if f>1.1: C=cv2.GaussianBlur(C,(0,0),.42*f); A=cv2.GaussianBlur(A,(0,0),.42*f)
        x=cv2.remap(C,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=cv2.remap(A,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        if f>1.3: x=np.clip(x+.35*(x-cv2.GaussianBlur(x,(0,0),1.)),0,255)
        o=dict(B.OPT.get(s.h.split('~')[0],{}))
        if '~' in s.h:
            import bracecol as BC
            o={**o,**{a_:b_ for a_,b_ in BC.COL[s.h].items() if b_ is not None}}; [o.pop(a_,0) for a_,b_ in BC.COL[s.h].items() if b_ is None]
        o.update(polish or {}); o={a_:b_ for a_,b_ in o.items() if b_ is not None}
        if not keep_colour:
            x=B.polish(x.astype(np.float32),a,np.array(ex,np.float32),o)
            if gold: x=B.onegold(x,a,o)
        if only is not None: a=a*mask(only,k.pop('osoft',.02))
        if drop is not None: a=a*(1-mask(drop,k.pop('osoft',.02)))
        return s._lay(x,a,**k)
    def put(s,n,to,cm,at,area=None,turn=0.,flip=False,along=0.,sx=1.,light=None,polish=None,gold=True,onto=None,grow=0.,**k):
        """a cut (or the part of it inside `area`, thousandths of the photo) free on her: its point `at` comes to `to`; cm: dots of the full photo for one cm; along: direction in the photo in which it is squeezed by sx"""
        import brace as B
        C,A,j=s._cut(n); U=j['w']/1000; X0,Y0=j['at']; A=A.copy()
        if area is not None:
            from bcut import poly
            A=A*poly(A.shape,area if isinstance(area,list) and (area[0][0]=='o' or isinstance(area[0][0],(list,tuple))) else [area],U,X0,Y0,.7)
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        near=cv2.erode((A>.96).astype(np.uint8),np.ones((3,3),np.uint8)); near=near if near.any() else (A>.5).astype(np.uint8); d,lb=cv2.distanceTransformWithLabels(1-near,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=C[ys,xs]; w1=np.clip((A-.5)/.45,0,1)[...,None]; C=C*w1+N[lb]*(1-w1)
        z=K/cm; f=1/z
        if f>1.1: C=cv2.GaussianBlur(C,(0,0),.42*f); A=cv2.GaussianBlur(A,(0,0),.42*f)
        g,fz=np.radians(turn),np.radians(along); R=lambda t:np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); T=R(g)@np.diag([-1. if flip else 1.,1.])@R(fz)@np.diag([sx,1.])@R(-fz)*z; M=np.zeros((2,3)); M[:,:2]=T; M[:,2]=np.array(to,float)*K-T@(np.array(at,float)*U-[X0,Y0])
        x=cv2.warpAffine(C,M.astype(np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=cv2.warpAffine(A,M.astype(np.float32),(W,H),flags=cv2.INTER_LINEAR)
        if f>1.3: x=np.clip(x+.3*(x-cv2.GaussianBlur(x,(0,0),1.)),0,255)
        o=s._opt(polish)
        ys,xs=np.where(a>.01)
        if len(ys):
            y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4; q=B.polish(x[y0:y1,x0:x1].astype(np.float32),a[y0:y1,x0:x1],np.array(k.pop('ex',[1.,1.,1.]),np.float32),o); q=B.onegold(q,a[y0:y1,x0:x1],o) if gold else q
            if light: l=lab(q); l[...,0]=np.interp(l[...,0],*light); q=rgb(l)
            x[y0:y1,x0:x1]=q
        return s._lay(x,a,**k)
    def ribbon(s,n,xc,line,k,r=2.7,a=2.93,b=2.1,v0=.2,drop=.35,lean=0.,polish=None,gold=True,grow=0.,area=None,**kw):
        """the front half of a bracelet from a studio photo (cut n) laid round her wrist: xc its middle, line(x) its strand's height, k thousandths of that photo for one cm, r the closed bracelet's radius"""
        import brace as B
        C,A,j=s._cut(n); U=j['w']/1000; X0,Y0=j['at']; f=np.linspace(-np.pi/2,np.pi/2,4001); ds=np.hypot(a*np.cos(f),b*np.sin(f)); q=np.concatenate([[0],np.cumsum((ds[1:]+ds[:-1])/2*np.diff(f))]); q-=q[-1]/2
        if area is not None:
            from bcut import poly
            A=A*poly(A.shape,area,U,X0,Y0,.7)
        m=(float(np.polyval(B.DL,0))+float(np.polyval(B.DR,0)))/2; yy,xx=np.mgrid[:H,:W].astype(np.float64); P=np.stack([xx-B.CD[0],yy-B.CD[1]],-1)/K; v=P@B.UD; t=P@B.ND-m; z=np.clip(t/a,-1,1); si=np.interp(np.arcsin(z),f,q); vl=v0+lean*t-drop*(1-np.sqrt(1-z*z)); x=xc+k*r*np.sin(np.clip(si/r,-np.pi/2,np.pi/2))+np.where(abs(t)>a,(abs(t)-a)*np.sign(t)*k,0); y=line(x)-(v-vl)*k
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        near=cv2.erode((A>.96).astype(np.uint8),np.ones((3,3),np.uint8)); d,lb=cv2.distanceTransformWithLabels(1-near,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=C[ys,xs]; w1=np.clip((A-.5)/.45,0,1)[...,None]; C=C*w1+N[lb]*(1-w1); fz=k*U/K
        if fz>1.1: C=cv2.GaussianBlur(C,(0,0),.40*fz); A=cv2.GaussianBlur(A,(0,0),.40*fz)
        X=(x*U-X0).astype(np.float32); Y=(y*U-Y0).astype(np.float32); I=cv2.remap(C,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); al=cv2.remap(A,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        if fz>1.3: I=np.clip(I+.35*(I-cv2.GaussianBlur(I,(0,0),1.)),0,255)
        o=s._opt(polish); I=B.polish(I.astype(np.float32),al,np.array(kw.pop('ex',[1.,1.,1.]),np.float32),o); I=B.onegold(I,al,o) if gold else I
        return s._lay(I,al,**kw)
    def _opt(s,polish=None):
        import brace as B
        o=dict(B.OPT.get(s.h.split('~')[0],{})); [o.pop(q,0) for q in ('wipe','up')]
        if '~' in s.h:
            import bracecol as BC
            for a_,b_ in BC.COL[s.h].items(): o[a_]=b_
        o.update(polish or {}); return {a_:b_ for a_,b_ in o.items() if b_ is not None}
    def lean(s,k,about=None,by=0.):
        """every place moved along the arm in proportion to its distance from the wrist's middle: a strand that lies too steep lies flatter, its stones stay round"""
        import brace as B
        m=(float(np.polyval(B.DL,0))+float(np.polyval(B.DR,0)))/2 if about is None else about; yy,xx=np.mgrid[:H,:W].astype(np.float64); P=np.stack([xx-B.CD[0],yy-B.CD[1]],-1)/K; t=P@B.ND; g=-(k*(t-m)+by)*K; X=(xx+B.UD[0]*g).astype(np.float32); Y=(yy+B.UD[1]*g).astype(np.float32); f=cv2.remap(np.dstack([s.C*s.A[...,None],s.A]),X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT); s.A=f[...,3].clip(0,1); s.C=(f[...,:3]/np.maximum(s.A,1e-3)[...,None]).clip(0,255); s.S[:]=1.; s.Z[:]=1.; s.C0,s.A0=s.C.copy(),s.A.copy(); return s
    def row(s,n,stones,pitch,cm,dirn=0.,flip=False,box=None,rx=None,ry=None,first=0,v0=.27,drop=.6,lean=-.02,a=2.93,b=2.1,least=.24,far=.965,order=None,shift=0.,wire=None,joint=(60,110,150),off=(0,0),**k):
        """a row of equal links strung round her wrist: stones = their middles in the photo, dirn the row's direction there (degrees), cm dots of the photo for one cm"""
        U=s._cut(n)[2]['w']/1000; g=s.round(a,b,v0,drop,lean); N=int(g.half/pitch); r=rx or pitch*cm/U/2*1.12; ry=ry or r; c0=len(stones); L=[]
        if wire:
            pts=np.array([g(q)[0] for q in np.linspace(-g.half*far,g.half*far,90)]); m=np.zeros((H,W),np.float32); cv2.polylines(m,[np.round(pts*K*16).astype(np.int32)],False,1.,max(1,int(round(wire*K))),cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),.6); s._lay(np.ones((H,W,3),np.float32)*np.float32(joint),m)
        for i in range(-N,N+1):
            si=i*pitch+shift
            if abs(si)>g.half*far: continue
            L.append((abs(si),si,stones[(order[(i+N)%len(order)] if order else (i+first)%c0)]))
        for _,si,q in sorted(L,reverse=True):
            (p,ang,th)=g(si); ang=g(float(np.clip(si,-g.half*.86,g.half*.86)))[1]; sq=max(float(np.cos(th)),least); d=(180-dirn if flip else dirn); turn=(ang-d+90)%180-90; ar=[('o',q[0],q[1],r,ry,dirn)]
            if box: # half width, above, below the stone's middle, in thousandths
                w_,t_,b_=box; c_,s_=np.cos(np.radians(dirn)),np.sin(np.radians(dirn)); ar=[[(q[0]+x_*c_-y_*s_,q[1]+x_*s_+y_*c_) for x_,y_ in ((-w_,-t_*.8),(-w_*.8,-t_),(w_*.8,-t_),(w_,-t_*.8),(w_,b_*.8),(w_*.8,b_),(-w_*.8,b_),(-w_,b_*.8))]]
            s.put(n,p,cm,(q[0]+off[0],q[1]+off[1]),area=ar,turn=turn,flip=flip,along=dirn,sx=sq,**k)
        return s
    def round(s,a=2.93,b=2.1,v0=.27,drop=.6,lean=-.02,mid=None):
        """the strand's way round her wrist: place (cm of her photo), direction and turn away from us, by the length along it"""
        import brace as B
        f=np.linspace(-np.pi/2,np.pi/2,4001); ds=np.hypot(a*np.cos(f),b*np.sin(f)); q=np.concatenate([[0],np.cumsum((ds[1:]+ds[:-1])/2*np.diff(f))]); q-=q[-1]/2; m=(float(np.polyval(B.DL,0))+float(np.polyval(B.DR,0)))/2 if mid is None else mid
        def at(si):
            e=float(np.clip(si,q[0],q[-1])); fi=np.interp(e,q,f); x=a*np.sin(fi); z=np.cos(fi); th=np.arctan2(b*np.sin(fi),a*np.cos(fi)); v=v0+lean*x-drop*(1-z); return x,v,th
        def go(si,e=.03):
            place=lambda t:(B.CD+(B.ND*(at(t)[0]+m)+B.UD*at(t)[1])*K)/K
            p=place(si); d=place(si+e)-place(si-e); return p,np.degrees(np.arctan2(d[1],d[0])),at(si)[2]
        go.half=float(q[-1]); return go
    def empty(s): s.A[:]=0; s.C[:]=0; s.S[:]=1.; s.Z[:]=1.; return s
    def fresh(s,n,shade=True,**k):
        """the whole piece anew from its cut; its shade is made anew too"""
        s.A[:]=0; s.C[:]=0; s.S[:]=1.; s.Z[:]=0
        s.again(n,**k); s.C0,s.A0=s.C.copy(),s.A.copy(); s.Z[:]=1.; return s
    def tone(s,P,pts,rich=1.,hue=0.,k=1.,soft=.08,detail=0.):
        """its light laid anew by a curve (pairs of light before and after) and the shop's gold on it; detail: the fine drawing strengthened"""
        def f(l):
            L=l[...,0]; L0=L; L=np.interp(L,[q[0] for q in pts],[q[1] for q in pts])
            if detail: L=np.clip(L+detail*(L0-cv2.GaussianBlur(L0,(0,0),4.)),0,97)
            c,t=ramp(L,rich,hue); return np.dstack([L0*(1-k)+L*k,l[...,1]*(1-k)+c*np.cos(t)*k,l[...,2]*(1-k)+c*np.sin(t)*k])
        return s.tint(P,f,soft)
    def end(s):
        q=lambda dx,dy,g:cv2.GaussianBlur(cv2.warpAffine(s.A,np.float32([[1,0,dx*K],[0,1,dy*K]]),(W,H)),(0,0),g*K); sh=(1-(1-q(.01,.07,.06)*.42)*(1-q(-.03,.19,.16)*.30))[...,None]; new=1-sh*np.float32([1.12,1.,.86]); z=s.Z*(1-getattr(s,'keep',0*s.Z)); S=s.S*(1-z[...,None])+new*z[...,None]; S=1-(1-S)*ARM[...,None]
        out=s.C*s.A[...,None]+BASE*S*(1-s.A)[...,None]; df=np.abs(out-BASE).max(2); mk=cv2.GaussianBlur(cv2.dilate(((df>3.)&(s.A<.5)).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.6); mk=np.maximum(np.clip(mk*1.4,0,1)*(ARM>.5),s.A); ys,xs=np.where(mk>.02); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; O=np.dstack([out,mk*255])[y0:y1,x0:x1].clip(0,255).round().astype(np.uint8); cv2.imwrite(f'on/w/{s.h}.png',O); json.dump({'at':(int(x0),int(y0)),'size':O.shape[1::-1]},open(f'on/w/{s.h}.json','w')); return O.shape
if __name__=='__main__':
    from wfixdata import R
    L=sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob('on/w0/*.json')); n=0
    for h in L:
        r=R.get(h) or R.get(h.split('~')[0])
        if r and not (R.get(h) is None and '~' in h and getattr(r,'own',False)): o=On(h); r(o); print(h,o.end()); n+=1
        else: shutil.copy(f'on/w0/{h}.png',f'on/w/{h}.png'); shutil.copy(f'on/w0/{h}.json',f'on/w/{h}.json')
    print(len(L),'pieces,',n,'with a recipe')
