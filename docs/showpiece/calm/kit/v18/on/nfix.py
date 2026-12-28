"""Necklaces on her from the shop's sharp studio photos: a strip of the real chain, its ground taken away by colour, strung along the line a strand of that length takes on her; the pendant cut out (on/bcut.py) and laid rigidly at its stated size.
PYTHONPATH=py:on python3 on/nfix.py [handles]  -> on/nk/<h>.png/.json   Recipes: on/nfixdata.py; what they do not touch stays as on/neck.py made it (on/nk0/)."""
import sys,os,json; sys.path[:0]=['on','py']
import cv2,numpy as np
import neck as N
from necktape import line,field,K
from scipy.ndimage import gaussian_filter1d as g1
HER=N.HER; H,W=HER.shape[:2]; lin,dis,DR,WL=N.lin,N.dis,N.DR,N.WL
lab=lambda I:cv2.cvtColor((np.clip(I,0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB); rgb=lambda L:cv2.cvtColor(L.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; S_=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
full=lambda k:cv2.imread(f'on/full/{k}.jpg' if os.path.exists(f'on/full/{k}.jpg') else f'../ref/img/{k}.jpg').astype(np.float32)
def goldramp(L,rich=1.,hue=0.): return np.interp(L,[0,18,40,60,78,92,100],[4,24,38,44,39,22,4])*rich,np.radians(np.interp(L,[0,18,40,60,78,92,100],[56,58,65,71,77,84,90])+hue)
class Tape:
    """a piece of chain pulled straight: P its middle in the photo (thousandths), cm of them = one cm on her, half: half as wide as what is taken (cm)"""
    def __init__(s,photo,P,cm,half,smooth=.10,mid=.12,gold=.85,rich=1.,hue=0.,dl=0.,gain=1.,lo=.12,sat=.15,dark=1.25,close=3,ends=None,speck=.02,see=None,skin=False,holes=None,**k):
        if skin: lo,sat,dark=.12,.10,1.9
        s.skin=skin
        I=full(photo); U=I.shape[1]/1000; p=np.array(P,float)/cm; q,t=line(p,.01,smooth=smooth); s.half=half; m=half+.16; b=np.arange(-m,m+1e-6,.01); n=np.stack([-t[:,1],t[:,0]],1); X=(q[:,None]+n[:,None]*b[None,:,None])*cm*U; f=cm*U*.01; J=cv2.GaussianBlur(I,(0,0),.42*f) if f>1.15 else I
        S=cv2.remap(J,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=s.alpha(S,b,half,lo,sat,dark,close)
        if mid: # every place moved so that its own middle lies on the line
            z=a*(abs(b)<half+.03)[None]; c=g1((z*b[None]).sum(1),mid*100,mode='nearest')/np.maximum(g1(z.sum(1),mid*100,mode='nearest'),1e-3); X=X+n[:,None]*c[:,None,None]*cm*U; S=cv2.remap(J,X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=s.alpha(S,b,half,lo,sat,dark,close)
        if k.get('chroma'): c_=lab(cv2.GaussianBlur(S,(0,0),.8)); q_=np.hypot(c_[...,1],c_[...,2]); lo_,hi_=k['chroma']; g_=np.maximum(S_((q_-lo_)/(hi_-lo_)),S_((k.get('deep',46)-c_[...,0])/8)); a=a*cv2.morphologyEx(g_.astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(k.get('shut',7),)*2))
        if k.get('solid'): a=np.maximum(a,S_((k['solid']-abs(b))/.03)[None]).astype(np.float32)
        if k.get('out'): Z=cv2.imread(f"on/bc/{k['out']}-cut.png",-1)[...,3].astype(np.float32)/255; j=json.load(open(f"on/bc/{k['out']}.json")); z=cv2.remap(cv2.GaussianBlur(cv2.dilate(Z,np.ones((5,5),np.uint8)),(0,0),1.),(X[...,0]-j['at'][0]).astype(np.float32),(X[...,1]-j['at'][1]).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); a=a*(1-np.clip(z*1.3,0,1))
        a=a*S_((half+.015-abs(b))/.03)[None]; k_,l,st,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8)); keep=np.isin(l,[i for i in range(1,k_) if st[i,4]>speck*st[1:,4].max()]).astype(np.uint8); a=a*cv2.dilate(keep,np.ones((3,3),np.uint8))
        near=cv2.erode((a>.9).astype(np.uint8),np.ones((3,3),np.uint8)); near=near if near.any() else (a>.6).astype(np.uint8); d,lb=cv2.distanceTransformWithLabels(1-near,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); Z=np.zeros((lb.max()+1,3),np.float32); Z[lb[ys,xs]]=S[ys,xs]; w=np.clip((a-.5)/.45,0,1)[...,None]; C=S*w+Z[lb]*(1-w)
        if gold: L=lab(C); l0=np.clip((L[...,0]-60)*gain+60+dl,2,98); c,h=goldramp(l0,rich,hue); C=rgb(np.dstack([l0,L[...,1]*(1-gold)+c*np.cos(h)*gold,L[...,2]*(1-gold)+c*np.sin(h)*gold]))
        s.S,s.C,s.A,s.b,s.n=S,C,a,b,len(q); s.L=len(q)*.01; e_0=k.get('win',.12)+.03 if k.get('period') else .06; e=ends or (e_0,s.L-e_0); s.c0,s.c1=e
        if k.get('period'): # both ends at the same place of a link
            A_=lab(s.C)*s.A[...,None]; w_=int(k.get('win',.12)*100); at=lambda c:A_[int(c*100)-w_:int(c*100)+w_]; R=at(s.c0); z=[(float(np.abs(at(s.c1-e_)-R).mean()),s.c1-e_) for e_ in np.arange(0,k['period'],.01) if s.c1-e_-w_*.01>s.c0+.2 and int((s.c1-e_)*100)+w_<=len(A_)]; s.fit,s.c1=min(z)
            print(f'   {photo}: piece {s.c0:.2f}..{s.c1:.2f} cm, seam {s.fit:.1f}')
        if see: g=np.full_like(S,(150,175,215)); v=np.hstack([S,C*a[...,None]+g*(1-a[...,None])]); cv2.imwrite(see,cv2.resize(cv2.rotate(v.clip(0,255).astype(np.uint8),cv2.ROTATE_90_COUNTERCLOCKWISE),None,fx=2.2,fy=2.2,interpolation=cv2.INTER_CUBIC))
    def alpha(s,S,b,half,lo,sat,dark,close):
        """gold (or rhodium) against a light ground: what is only the ground in shade goes"""
        o=abs(b)>half+.02; Sl=lin(S).astype(np.float32); k=np.arange(len(b)); l,r=np.where(o&(b<0))[0],np.where(o&(b>0))[0]; e=lambda i:np.stack([g1(np.quantile(Sl[:,i,c],.7,axis=1),18,mode='nearest') for c in range(3)],1); a_,b_=e(l),e(r); w=((b-b[0])/(b[-1]-b[0]))[None,:,None]; G=a_[:,None]*(1-w)+b_[:,None]*w
        R=np.log(np.maximum(Sl,3e-4)/np.maximum(G,3e-4)); d=DR if s.skin else np.float32([1.22,1.,.80]); kk=(R@d)/float(d@d); rs=np.sqrt(((R-kk[...,None]*d)**2).sum(2)); a=np.maximum.reduce([S_((rs-sat)/.17),S_((kk-lo)/.12),S_((-dark-kk)/.35)]).astype(np.float32); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(close,close))) if close else a; return cv2.GaussianBlur(a,(0,0),.6)
def way(h=None,yl=None,EL=None,ER=None,rnd=False,xl=None,smooth=.10):
    """left and right half of the line on her, each from the pendant outwards: (places, directions) every .01 cm"""
    L,R=N.her(yl,EL,ER,rnd,xl); a=line(np.array(L[::-1],float),.01,smooth=smooth); b=line(np.array(R,float),.01,smooth=smooth); return a,b
def through(P,smooth=.10): return line(np.array(P,float),.01,smooth=smooth)
def light(box): x0,y0,x1,y1=box; return np.clip((N.BL[y0:y1,x0:x1]@WL)/N.BMED,.25,1.6)
class Neck:
    def __init__(s,h,old=False):
        s.h=h; s.V=HER.copy(); s.al=np.zeros((H,W),np.float32)
        if old: O=cv2.imread(f'on/nk0/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'on/nk0/{h}.json'))['at']; a=O[...,3]/255; e,r=a.shape; s.V[y:y+e,x:x+r]=s.V[y:y+e,x:x+r]*(1-a[...,None])+O[...,:3]*a[...,None]; s.al[y:y+e,x:x+r]=a
    def mask(s,P,soft=.02):
        from wfix import mask as M
        m=M(P,soft); return m[:H,:W]
    def gone(s,P,soft=.03,keep=None):
        m=s.mask(P,soft); m=m if keep is None else m*(1-s.mask(keep,soft)); s.V=s.V*(1-m[...,None])+HER*m[...,None]; s.al=s.al*(1-m); return s
    def soften(s,x0,x1,y,r=.07,k=1.5):
        """a line across the chain, where a repeat of it begins, goes over a few dots into what is above and below"""
        m=s.mask([(x0,y-r),(x1,y-r),(x1,y+r),(x0,y+r)],.03); g=lambda Z:cv2.GaussianBlur(Z,(1,0),sigmaX=.01,sigmaY=k); s.V=s.V*(1-m[...,None])+g(s.V)*m[...,None]; s.al=s.al*(1-m)+g(s.al)*m; return s
    def calm(s,P,k=2.5,soft=.03,keep=None):
        """a ragged shade beside the metal becomes an even one"""
        m=s.mask(P,soft); m=m if keep is None else m*(1-s.mask(keep,.008)); w=m[...,None]; q=cv2.GaussianBlur(HER,(0,0),k); g=cv2.GaussianBlur(s.V,(0,0),k)/np.maximum(q,1); s.V=s.V*(1-w)+np.clip(HER*g,0,255)*w; s.al=np.maximum(s.al,m*.9); return s
    def lay(s,C,A,box=None,shade=(.40,.24),cast=((.01,.045,.045),(.03,.15,.12)),drop=False,dim=.55,over=False,onto=None):
        """colours C with share A (whole canvas or box) on her, with the shade it throws"""
        x0,y0,x1,y1=box or (0,0,W,H)
        if A.shape!=(H,W): c,a=np.zeros((H,W,3),np.float32),np.zeros((H,W),np.float32); c[y0:y1,x0:x1]=C; a[y0:y1,x0:x1]=A; C,A=c,a
        so=1. if over else (N.SOFT2 if drop else N.SOFT); A=A*so; C=dis(lin(C)*(light((0,0,W,H))**dim)[...,None])
        if shade: q=lambda dx,dy,g:cv2.GaussianBlur(cv2.warpAffine(A,np.float32([[1,0,dx*K],[0,1,dy*K]]),(W,H)),(0,0),g*K); sh=(1-q(*cast[0])*shade[0])*(1-q(*cast[1])*shade[1]); sh=1-(1-sh)*so; s.V=dis(lin(s.V)*(np.maximum(sh,.02)[...,None]**(1.5*DR))); s.al=np.maximum(s.al,np.clip((1-sh)*30,0,1))
        s.V=s.V*(1-A[...,None])+C*A[...,None]; s.al=np.maximum(s.al,A); return s
    def chain(s,T,path,s0=0.,s1=None,phase=0.,flip=False,size=1.,back=False,run=None,melt=0.,**k):
        """the chain T along the path from s0 to s1 (cm), over and over"""
        q,t=path; pad=T.half+.1; x0,y0=np.maximum(((q.min(0)-pad)*K).astype(int),0); x1,y1=np.minimum(((q.max(0)+pad)*K).astype(int),[W,H]); u,b=field(path,(x0,y0,x1,y1),pad); L=len(q)*.01; s1=L if s1 is None else s1; per=T.c1-T.c0; x=(u-s0)/size+phase if run is None else np.interp(u,run[0],run[1])*per # run: at which part of how many pieces each place of the path lies
        r=T.c0+(np.mod(x,per) if not back else per-np.abs(np.mod(x,2*per)-per)); row=(r/.01).astype(np.float32); col=((b*(-1 if flip else 1)/size-T.b[0])/.01).astype(np.float32); f=100/K/size; g=lambda Z:cv2.GaussianBlur(Z.astype(np.float32),(0,0),max(.42*f,.3)); C=cv2.remap(g(T.C),col,row,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); A=cv2.remap(g(T.A),col,row,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
        if melt: x_=np.mod(x,per); t_=S_(x_/melt).astype(np.float32); r2=((T.c1+x_)/.01).astype(np.float32); C=C*t_[...,None]+cv2.remap(g(T.C),col,r2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)*(1-t_[...,None]); A=A*t_+cv2.remap(g(T.A),col,r2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*(1-t_)
        ok=(abs(b)<pad)*S_((u-s0)/.02+.5)*S_((s1-u)/.02+.5)*(u>=0)*(u<L-.005); A=np.clip(A*1.08-.02,0,1)*ok; C=np.clip(C+(C-cv2.GaussianBlur(C,(0,0),1.1))*.3,0,255); return s.lay(C,A,(x0,y0,x1,y1),**k)
    def cut(s,n):
        Z=cv2.imread(f'on/bc/{n}-cut.png',-1).astype(np.float32); return Z[...,:3],np.clip((Z[...,3]/255-.34)/.5,0,1),json.load(open(f'on/bc/{n}.json'))
    def put(s,n,to,cm,at,area=None,out=None,turn=0.,flip=False,sx=1.,sy=1.,gold=(71.,37.),clear=0.,tone=None,grow=0.,sharp=.3,rich=None,hold=None,**k):
        """a cut laid rigidly: its point `at` (thousandths) comes to `to` (cm on her); cm: thousandths of the photo for one cm"""
        from bcut import poly
        C,A,j=s.cut(n); U=j['w']/1000; X0,Y0=j['at']; A=A.copy(); P=lambda a:a if isinstance(a,list) and (a[0][0]=='o' or isinstance(a[0][0],(list,tuple))) else [a]
        if area is not None: A=A*poly(A.shape,P(area),U,X0,Y0,.7)
        if out is not None: A=A*(1-poly(A.shape,P(out),U,X0,Y0,.7))
        if grow: A=np.clip(cv2.GaussianBlur(A,(0,0),abs(grow))*2-.5+(.5 if grow>0 else -.5),0,1)
        near=cv2.erode((A>.96).astype(np.uint8),np.ones((3,3),np.uint8)); near=near if near.any() else (A>.5).astype(np.uint8); d,lb=cv2.distanceTransformWithLabels(1-near,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); Z=np.zeros((lb.max()+1,3),np.float32); Z[lb[ys,xs]]=C[ys,xs]; w=np.clip((A-.5)/.45,0,1)[...,None]; C=C*w+Z[lb]*(1-w); z=K/(cm*U); f=1/z
        if f>1.1: C=cv2.GaussianBlur(C,(0,0),.42*f); A=cv2.GaussianBlur(A,(0,0),.42*f)
        g=np.radians(turn); T=np.array([[np.cos(g),-np.sin(g)],[np.sin(g),np.cos(g)]])@np.diag([(-1. if flip else 1.)*sx,sy])*z; M=np.zeros((2,3)); M[:,:2]=T; M[:,2]=np.array(to,float)*K-T@(np.array(at,float)*U-[X0,Y0]); x=cv2.warpAffine(C,M.astype(np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255); a=cv2.warpAffine(A,M.astype(np.float32),(W,H),flags=cv2.INTER_LINEAR)
        if f>1.3 and sharp: x=np.clip(x+sharp*(x-cv2.GaussianBlur(x,(0,0),1.)),0,255)
        l=lab(x); c=np.hypot(l[...,1],l[...,2]); h=np.degrees(np.arctan2(l[...,2],l[...,1]))
        if clear: k_=S_((30-c)/14)*S_((l[...,0]-30)/16)*clear; l[...,1]*=1-k_; l[...,2]*=1-k_*.95; c=np.hypot(l[...,1],l[...,2])
        if gold:
            w=S_((c-12)/10)*S_((h-38)/12)*S_((112-h)/10)*(a>.3); g_=w>.6
            if g_.sum()>30: m=float(np.median(h[g_])); cm_=float(np.median(c[g_])); r=np.radians(h+np.clip(gold[0]-m,-18,18)*.9*w); c2=c*(1+(np.clip(gold[1]/max(cm_,1),.7,1.6)-1)*w*.8); l[...,1]=c2*np.cos(r); l[...,2]=c2*np.sin(r)
        if tone: l[...,0]=np.interp(l[...,0],*tone)
        return s.lay(rgb(l),a,**k)
    def wire(s,P,w,C=(70,120,170),**k):
        m=np.zeros((H,W),np.float32); cv2.polylines(m,[np.round(np.array(P,float)*K*16).astype(np.int32)],False,1.,max(1,int(round(w*K))),cv2.LINE_AA,4); return s.lay(np.ones((H,W,3),np.float32)*np.float32(C),cv2.GaussianBlur(m,(0,0),.55),**k)
    def again(s,with_,**o):
        """as on/neck.py lays the piece from its worn photo, but with these chains: {handle: (left tape, right tape, options)}"""
        old=N.strand
        def strand(V,h,I,k,d,P,T,side,al,show=None,pm=None,src=None):
            if h not in with_ or side==0: return old(V,h,I,k,d,P,T,side,al,show,pm,src)
            tl,tr,op=with_[h]; T=[tuple(p) for p in T]; T=T[::-1] if side<0 else T; e=op.get('ends',(None,None))[0 if side<0 else 1]; T=[(T[0][0]+e[0],T[0][1]+e[1])]+T[1:] if e else T; s.V=V; s.al=al; s.chain(tl if side<0 else tr,line(np.array(T,float),.01,smooth=.10),flip=op.get('flip',(False,False))[0 if side<0 else 1],**{a:b for a,b in op.items() if a not in ('ends','flip')}); al[...]=s.al; s.al=al; return s.V
        N.strand=strand
        try: s.V,s.al,_=N.lay(s.h,s.V,s.al,**o)
        finally: N.strand=old
        return s
    def pendant(s,h=None,at=None,**o):
        """the pendant as on/neck.py lays it from the worn photo"""
        h=h or s.h; d,I,k=N.source(h); d=dict(d,**o); yl=d.get('ylow',N.Y.get(d['y'])); x0=float(np.interp(yl,[19.8,21.5,22.9,27],[11.,10.3,10.05,10.])); s.V,sz,_=N.pendant(s.V,h,I,k,d,at or (x0,yl),s.al,d.get('LR',[])); return s
    def end(s): N.save(s.h,s.V,s.al); return s
if __name__=='__main__':
    from nfixdata import R
    for h in sys.argv[1:] or list(R): R[h](Neck(h)); print(h,flush=True)
