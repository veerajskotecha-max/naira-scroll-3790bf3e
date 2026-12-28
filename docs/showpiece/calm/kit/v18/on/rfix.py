"""Rings laid anew on her finger from the shop's sharp photos. Cuts come from on/bcut.py (recipes in on/bcdata.py, names r-…), the recipes here are in on/rfixdata.py; places on her are millimetres in the finger's own frame: x across it (to the right when its tip points up), y along it towards the tip, 0/0 = the middle of the ring's place. on/rg0/ holds the first pictures (on/ringlay.py, on/ringcol.py), the result goes to on/rg/.
PYTHONPATH=py:on python3 on/rfix.py [handles]"""
import cv2,json,glob,os,shutil,sys,numpy as np
import wfix as X_
from wfix import On,mask,lab,rgb,ramp,S_,H,W,BASE,K
import brace as B
U=np.array([1.7,-2.0]); U/=np.hypot(*U); N=np.array([-U[1],U[0]]); F0=np.array([23.45,19.05])+N*.05+U*.20; HA=np.zeros((H,W),np.float32); HA[:len(B.HA)]=B.HA[:H]
yy,xx=np.mgrid[:H,:W].astype(np.float64); _P=np.stack([(xx+.5)/K-F0[0],(yy+.5)/K-F0[1]],-1); PX,PY=_P@N*10,_P@U*10  # mm in the finger's frame
def at(x,y): return F0+N*x/10+U*y/10
def near(C,A):
    "colour of the solid middle carried on under the soft edge"
    m=cv2.erode((A>.96).astype(np.uint8),np.ones((3,3),np.uint8)); m=m if m.any() else (A>.5).astype(np.uint8); d,lb=cv2.distanceTransformWithLabels(1-m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); q=np.zeros((lb.max()+1,3),np.float32); q[lb[ys,xs]]=C[ys,xs]; w=np.clip((A-.5)/.45,0,1)[...,None]; return C*w+q[lb]*(1-w)
class Ring(On):
    def __init__(s,h,old=False):
        s.h=h; s.C=np.zeros((H,W,3),np.float32); s.A=np.zeros((H,W),np.float32); s.S=np.ones((H,W,3),np.float32); s.Z=np.zeros((H,W),np.float32); s.sh=1.; s.thin=None
        s.C0,s.A0=s.C.copy(),s.A.copy()
        if old: # the first picture, its shade taken off again (it was laid as dark red-brown)
            O=cv2.imread(f'on/rg0/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'on/rg0/{h}.json'))['at']; a=O[...,3]/255; m=cv2.imread(f'on/rg0/{h}.png',-1); d=np.abs(O[...,:3]-np.float32([24,38,68])).max(2); s.C[y:y+len(O),x:x+O.shape[1]]=O[...,:3]; s.A[y:y+len(O),x:x+O.shape[1]]=a; s.C0,s.A0=s.C.copy(),s.A.copy()
    def _opt(s,polish=None): return {a:b for a,b in (polish or {}).items() if b is not None}
    def _shine(s,x,a,o,gold,ex,light,tone=None):
        ys,xs=np.where(a>.01)
        if not len(ys): return x
        y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4; q=B.polish(x[y0:y1,x0:x1].astype(np.float32),a[y0:y1,x0:x1],np.array(ex or [1.,1.,1.],np.float32),o); q=B.onegold(q,a[y0:y1,x0:x1],o) if gold else q
        if light: l=lab(q); l[...,0]=np.interp(l[...,0],*light); q=rgb(l)
        x=x.copy(); x[y0:y1,x0:x1]=q; return x
    def _area(s,n,A,area,soft=.7):
        from bcut import poly
        j=json.load(open(f'on/bc/{n}.json')); return A*poly(A.shape,area if isinstance(area,list) and (area[0][0]=='o' or isinstance(area[0][0],(list,tuple))) else [area],j['w']/1000,*j['at'],soft)
    def pin(s,n,pairs,area=None,off=None,polish=None,gold=True,ex=None,light=None,grow=0.,sharp=.3,shift=(0,0),turn=0.,size=1.,about=None,sx=1.,edge=None,cx=0.,dark=.42,**k):
        """a cut laid so that points of the photo (thousandths of its width) come to places on the finger (mm): two pairs = turned and scaled, three or more = also stretched"""
        C,A,j=s._cut(n); u=j['w']/1000; A=A.copy()
        if area is not None: A=s._area(n,A,area)
        if off is not None: A=A-s._area(n,A,off)
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        C=near(C,A); p=np.array([(x*u-j['at'][0],y*u-j['at'][1]) for (x,y),_ in pairs],float); f=np.array([q for _,q in pairs],float); g=np.radians(turn); c=np.array(about,float) if about else f.mean(0); f=(f-c)*size*[sx,1]; f=np.stack([f[:,0]*np.cos(g)+f[:,1]*np.sin(g),-f[:,0]*np.sin(g)+f[:,1]*np.cos(g)],1)+c+np.array(shift); t=np.array([at(*q)*K for q in f])
        if len(p)==2:
            a=p[1]-p[0]; b=t[1]-t[0]; z=complex(*b)/complex(*a); T=np.array([[z.real,-z.imag],[z.imag,z.real]]); o=t[0]-T@p[0]
        else:
            G=np.hstack([p,np.ones((len(p),1))]); q=np.linalg.lstsq(G,t,rcond=None)[0]; T=q[:2].T; o=q[2]
        M=np.hstack([T,o[:,None]]).astype(np.float32); z=float(np.sqrt(abs(np.linalg.det(T))))
        sv=np.linalg.svd(T,compute_uv=False); fz=1/z
        if fz>1.1: C=cv2.GaussianBlur(C,(0,0),.42*fz); A=cv2.GaussianBlur(A,(0,0),.42*fz)
        x=cv2.warpAffine(C,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=cv2.warpAffine(A,M,(W,H),flags=cv2.INTER_LINEAR)
        if fz>1.3 and sharp: x=np.clip(x+sharp*(x-cv2.GaussianBlur(x,(0,0),1.)),0,255)
        x=s._shine(x,a,s._opt(polish),gold,ex,light)
        if edge: a=a*S_((edge-abs(PX-cx))/.25+.5).astype(np.float32); l=lab(x); l[...,0]*=1-dark*S_((abs(PX-cx)/edge-.62)/.38).astype(np.float32); x=rgb(l)
        s.last=(round(z*u/K*10,3),[round(float(v)*u/K*10,3) for v in sv]); return s._lay(x,a,**k)
    def wrap(s,n,xs,line,k,a=9.1,v0=0.,bow=1.5,area=None,off=None,polish=None,gold=True,ex=None,light=None,grow=0.,sharp=.35,dark=.42,deg=2,end=.25,span=None,lean=0.,cx=0.,soft=.3,**kw):
        """a band seen from the front in the photo, laid over the finger: xs = pairs (mm across the finger, x in the photo), line = points of the band's middle in the photo, k = thousandths of the photo for one mm along the finger, a = half the ring's width (mm), bow: how much further towards the tip its middle lies than its sides"""
        C,A,j=s._cut(n); u=j['w']/1000; A=A.copy()
        if area is not None: A=s._area(n,A,area)
        if off is not None: A=A-s._area(n,A,off)
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        C=near(C,A); xs=sorted(xs); fx=np.array([q[0] for q in xs],float); px=np.array([q[1] for q in xs],float); xp=np.interp(PX,fx,px); d0=(px[1]-px[0])/(fx[1]-fx[0]); d1=(px[-1]-px[-2])/(fx[-1]-fx[-2]); xp=np.where(PX<fx[0],px[0]+(PX-fx[0])*d0,np.where(PX>fx[-1],px[-1]+(PX-fx[-1])*d1,xp)); L=np.polyfit([q[0] for q in line],[q[1] for q in line],min(deg,len(line)-1)); z=np.clip((PX-cx)/a,-1,1); y0=v0+bow*(np.sqrt(1-z*z)-1)+lean*(PX-cx); yp=np.polyval(L,xp)-(PY-y0)*k
        fz=u*(k+abs(d0+d1)/2)/2/(K/10)
        if fz>1.1: C=cv2.GaussianBlur(C,(0,0),.40*fz); A=cv2.GaussianBlur(A,(0,0),.40*fz)
        gx=(xp*u-j['at'][0]).astype(np.float32); gy=(yp*u-j['at'][1]).astype(np.float32); x=cv2.remap(C,gx,gy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); al=cv2.remap(A,gx,gy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        if fz>1.3 and sharp: x=np.clip(x+sharp*(x-cv2.GaussianBlur(x,(0,0),1.)),0,255)
        al=al*S_((a-abs(PX-cx))/end+.5).astype(np.float32)
        if span: al=al*(S_((PX-span[0])/soft+.5)*S_((span[1]-PX)/soft+.5)).astype(np.float32)
        x=s._shine(x,al,s._opt(polish),gold,ex,light); l=lab(x); l[...,0]*=1-dark*S_((abs(PX-cx)/a-.62)/.38).astype(np.float32); x=rgb(l); s.last=round(fz,2); return s._lay(x,al,**kw)
    def gone(s,P,soft=.015): m=mask(P,soft); s.A=s.A*(1-m); return s
    def mm(s,P): "a polygon in mm of the finger's frame as one in cm of her photo"; return [tuple(at(x,y)) for x,y in P]
    def oval(s,x,y,rx,ry,turn=0.): q=np.linspace(0,2*np.pi,60,endpoint=False); t=np.radians(turn); return [tuple(at(x+rx*np.cos(f)*np.cos(t)-ry*np.sin(f)*np.sin(t),y+rx*np.cos(f)*np.sin(t)+ry*np.sin(f)*np.cos(t))) for f in q]
    def end(s,name=None):
        a=s.A.clip(0,1); sh=lambda dx,dy,g:cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,dx*K],[0,1,dy*K]]),(W,H)),(0,0),g*K); w=s.sh; v=1-(1-sh(.03,.05,.045)*.46*w)*(1-sh(.07,.12,.12)*.30*w); v=v*cv2.GaussianBlur(HA,(0,0),.8)
        if s.thin is not None: v=v*(1-mask(s.thin,.05))
        dark=np.float32([24,38,68]); al=a+(1-a)*v; out=(s.C*a[...,None]+dark*((1-a)*v)[...,None])/np.maximum(al,1e-3)[...,None]; ys,xs=np.where(al>.012); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([out,al*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); n=name or s.h; cv2.imwrite(f'on/rg/{n}.png',O); json.dump({'at':(int(b[0]),int(b[1])),'size':O.shape[1::-1]},open(f'on/rg/{n}.json','w')); q=a>.5; return (round(float(PX[q].max()-PX[q].min()),1),round(float(PY[q].max()-PY[q].min()),1))
def ends(h,parts):
    """a good picture whose ends turn black or maroon where the metal goes round the finger: there its light is lifted and it gets the shop's gold (or silver); parts = (polygon in mm, 'gold'|'silver', least light, share)"""
    O=cv2.imread(f'on/rg0/{h}.png',-1).astype(np.float32); u,v=json.load(open(f'on/rg0/{h}.json'))['at']; hh,ww=O.shape[:2]; a=O[...,3]/255; l=lab(O[...,:3])
    for P,kind,lo,k in parts:
        m=mask([tuple(at(x,y)) for x,y in P],.05)[v:v+hh,u:u+ww]*S_((a-.6)/.3)*k; L=l[...,0]; q=np.interp(L,[0,lo,lo+22,100],[lo*.72,lo+4,lo+22,100]); c,t=ramp(q)
        n=np.dstack([q,c*np.cos(t),c*np.sin(t)]) if kind=='gold' else np.dstack([q,q*0,q*0-.8]); l=l*(1-m[...,None])+n.astype(np.float32)*m[...,None]
    out=np.dstack([rgb(l),a*255]).clip(0,255).round().astype(np.uint8); cv2.imwrite(f'on/rg/{h}.png',out); shutil.copy(f'on/rg0/{h}.json',f'on/rg/{h}.json'); return 'ends'
if __name__=='__main__':
    from rfixdata import R,ENDS
    L=sys.argv[1:] or list(R)+list(ENDS)
    for h in L:
        if h in ENDS: print(h,ends(h,ENDS[h]),flush=True); continue
        o=Ring(h,getattr(R[h],'old',False)); R[h](o); print(h,'mm across/along',o.end(),flush=True)
