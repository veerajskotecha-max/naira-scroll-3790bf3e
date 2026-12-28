"""Each necklace from its own worn photo onto her one neck, by its stated size: PYTHONPATH=py python3 on/neck.py <part> <of> [handles…] -> on/nk/<h>.png + .json (its place on her.png, in dots)
The strand is taken as a strip along its line and laid along the line a strand of that length takes on her; a pendant stays rigid and hangs straight down."""
import sys,os,json; sys.path[:0]=['on','py']
import cv2,numpy as np
from scipy.ndimage import map_coordinates as mc, gaussian_filter1d as g1
from neckdata import *
from neckmask import view
from necktape import line,field,K
from brace import polish
HER=cv2.imread('on/her.png').astype(np.float32); H0,W0=HER.shape[:2]
lin=lambda X:(np.clip(X,0,255)/255)**2.2
dis=lambda X:np.clip(X,0,1)**(1/2.2)*255
def lab(I): return cv2.cvtColor((np.clip(I,0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB)
def nblur(X,w,s):
    g=lambda Z:cv2.GaussianBlur(Z.astype(np.float32),(0,0),sigmaX=s[0],sigmaY=s[1],borderType=cv2.BORDER_REPLICATE); q=g(w); m=np.maximum(q,1e-6); return g(X*(w[...,None] if X.ndim==3 else w))/(m[...,None] if X.ndim==3 else m),q
def fill(X,w,s): # what the weights leave out, from what is round it: near first, then farther
    O=None
    for f in (6,2.6,1.):
        Y,q=nblur(X,w,(s[0]*f,s[1]*f)); k=np.clip(q/.18,0,1)[...,None]; k=k*k*(3-2*k); O=Y if O is None else O*(1-k)+Y*k
    return O
# her skin: not hair, wall or cloth
_L=lab(cv2.GaussianBlur(HER,(0,0),1.2)); _c=np.hypot(_L[...,1],_L[...,2]); _h=np.degrees(np.arctan2(_L[...,2],_L[...,1])); _m=((_L[...,0]>33)&(_c>11)&(_h>25)&(_h<85)).astype(np.uint8); _m[int(27*K):,int(20.6*K):]=0; _m=cv2.morphologyEx(cv2.morphologyEx(_m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); _n,_lb,_st,_=cv2.connectedComponentsWithStats(_m); SKIN=(_lb==_lb[int(22*K),int(12*K)]).astype(np.float32); SOFT=cv2.GaussianBlur(cv2.erode(SKIN,np.ones((3,3),np.uint8)),(0,0),1.1)
SOFT2=SOFT.copy(); SOFT2[int(26*K):,int(6*K):int(16*K)]=1. # a long drop lies on the slip as well
BL,_=nblur(lin(HER),SKIN,(.20*K,.20*K)); BL2,_=nblur(lin(HER),np.ones((H0,W0),np.float32),(.12*K,.12*K)); w2_=ss__=np.clip((SOFT2-SOFT),0,1)[...,None]; BL=BL*(1-w2_)+BL2*w2_
def her(ylow,EL=None,ER=None,rnd=False,xl=None):
    """the line a strand takes on her when its lowest point is at ylow (cm); EL, ER: where a pendant's two ends are"""
    x0=float(np.interp(ylow,[19.8,21.5,22.9,27],[11.,10.3,10.05,10.])) if xl is None else xl; EL=EL or (x0,ylow); ER=ER or (x0,ylow)
    if rnd: f,X=[0,.3,.6,.84,.96,1],[0,-.085,.02,.33,.68,1]; g,Z=[0,.025,.11,.30,.60,.88,1],[0,.14,.30,.53,.77,.95,1]
    else: f,X=[0,.264,.556,.847,1],[0,-.095,.11,.653,1]; g,Z=[0,.146,.393,.629,.865,1],[0,.165,.408,.683,.928,1]
    L=[(8.04+(EL[0]-8.04)*a,15.7+(EL[1]-15.7)*b) for a,b in zip(X,f)]; R=[(ER[0]+(18.77-ER[0])*a,ER[1]-(ER[1]-14.)*b) for a,b in zip(Z,g)]; return L,R
def source(h):
    d=D[h]; I=cv2.imread(f"on/full/{h.split('~')[0]}~{d['i']}.jpg").astype(np.float32); U=I.shape[1]/1000; return d,I,d['k']*U
def centre(I,k,P,d):
    """points (thousandths) -> an even line in the photo's centimetres, moved onto the middle of the strand that is really there"""
    p=np.array(P,float)/d['k']; q,t=line(p,.02,smooth=.12); r=d['r']
    if d.get('off'): q,t=line(p,.02,smooth=.3); return q,t
    for it in (0,1):
        R=max(.34,r+.26) if it==0 else max(.22,r+.16); o=np.arange(-R-.3,R+.3+1e-9,.02); n=np.stack([-t[:,1],t[:,0]],1); X=(q[:,None]+n[:,None]*o[None,:,None])*k; A=lab(cv2.remap(cv2.GaussianBlur(I,(0,0),max(.012*k,.5)),X[...,0].astype(np.float32),X[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE))
        m=int(.12/.02); a=cv2.GaussianBlur(np.median(A[:,:m],1).astype(np.float32),(1,0),sigmaX=1e-3,sigmaY=12); b=cv2.GaussianBlur(np.median(A[:,-m:],1).astype(np.float32),(1,0),sigmaX=1e-3,sigmaY=12) if 0 else np.median(A[:,-m:],1); a=np.stack([g1(np.median(A[:,:m],1)[:,c],12) for c in range(3)],1); b=np.stack([g1(b[:,c],12) for c in range(3)],1); w=((o-o[0])/(o[-1]-o[0]))[None,:,None]; e=np.sqrt((((A-a[:,None]*(1-w)-b[:,None]*w)*np.float32([.8,1.,1.1]))**2).sum(2)); e=cv2.GaussianBlur(np.minimum(e,45).astype(np.float32),(0,0),sigmaX=.6,sigmaY=5)
        z=np.where(abs(o)<=r+.01,1.,np.where(abs(o)<=r*1.9+.05,-.5,0.)); z=np.where(z>0,z/max((z>0).sum(),1),z/max((z<0).sum()*.5,1)*.7); f=cv2.filter2D(e,-1,z[None].astype(np.float32),borderType=cv2.BORDER_REPLICATE); j=np.where(abs(o)<=R)[0]; v=f[:,j]-2.*abs(o[j])[None]; S=v[0].copy(); B=[]
        for u in v[1:]: s=np.stack([np.r_[S[1:],-1e9]-1.2,S,np.r_[-1e9,S[:-1]]-1.2]); b_=s.argmax(0); B.append(b_); S=s.max(0)+u
        i=int(S.argmax()); J=[i]
        for b_ in B[::-1]: i=min(max(i+(1-int(b_[i])),0),len(j)-1); J.append(i)
        off=g1(o[j][np.array(J[::-1])].astype(float),d.get('sm',.22)/.02,mode='nearest'); q=q+n*off[:,None]; q,t=line(q[::4],.02,smooth=.10)
    return q,t
def strip(I,k,q,t,s0,s1,b0,b1):
    """the strand straightened: rows along it (s, .01 cm), columns across (b)"""
    s=np.arange(s0,s1,.01); b=np.arange(b0,b1,.01); u=(s)/.02; ix=np.arange(len(q)); f=lambda A,i:np.interp(u,ix,A[:,i]); X=(f(q,0)[:,None]-f(t,1)[:,None]*b)*k; Y=(f(q,1)[:,None]+f(t,0)[:,None]*b)*k; return cv2.remap(cv2.GaussianBlur(I,(0,0),max(.42*k/100,.01)) if k>115 else I,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255),s,b
DR=np.float32([1.22,1.03,.75]); WL=np.float32([.114,.587,.299]); BMED=float(np.median((BL@WL)[int(18*K):int(28*K),int(7*K):int(17*K)]))
ss_=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def split(Sl,F,b_in,shy=0.):
    """what of a photo is jewel and what is only shade on skin: Sl the photo, F its bare skin (both linear) -> share of jewel, depth of shade (log)"""
    R=np.log(np.maximum(cv2.GaussianBlur(Sl.astype(np.float32),(0,0),.7),2e-4)/np.maximum(F,2e-4)); kk=(R@DR)/float(DR@DR); rs=np.sqrt(((R-kk[...,None]*DR)**2).sum(2)); a=np.maximum.reduce([ss_((rs-.10-shy*np.clip(-kk-.12,0,1.4))/.13),ss_((kk-.12)/.14),ss_((-1.9-kk)/.4)]); return a*b_in,kk
def golden(Z,A,d):
    """the gold of every piece in one and the same gold: its middle hue brought to that of the shop's 18k plating, much too red or too green goes"""
    if d.get('gold')==0: return Z
    l=lab(Z); c=np.hypot(l[...,1],l[...,2]); h=np.degrees(np.arctan2(l[...,2],l[...,1])); w=ss_((c-9)/8)*ss_((h-38)/12)*ss_((112-h)/10); g=(A>.6)&(w>.6)&(l[...,0]>35)
    if g.sum()<40: return Z
    m=float(np.median(h[g])); w=w*ss_((l[...,0]-16)/26); t=np.clip(d.get('gold',71.)-m,-16,16)*.85; cm=float(np.median(c[g])); q=np.clip(d.get('rich',37.)/max(cm,1),.72,1.7); r=np.radians(h+t*w); c2=c*(1+(q-1)*w*.6); l[...,1]=c2*np.cos(r); l[...,2]=c2*np.sin(r); return cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
lum_=lambda S:(lin(S)@WL)
def ramp(Z,A): # how gold plating looks from its dark to its bright: the colour follows the light
    l=lab(Z); g=np.interp(l[...,0],[0,18,40,60,78,92,100],[4,24,36,42,38,22,4]); h=np.radians(np.interp(l[...,0],[0,18,40,60,78,92,100],[56,58,65,71,77,84,90])); o=np.dstack([l[...,0],g*np.cos(h),g*np.sin(h)]).astype(np.float32); return cv2.cvtColor((l*.25+o*.75).astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
def strand(V,h,I,k,d,P,T,side,al,show=None,pm=None,src=None):
    """side: -1 the left half (ends at the pendant), 1 the right half, 0 the whole strand with its lowest point at d['low']"""
    q,t=centre(I,k,P,d); L=len(q)*.02
    if side==0: zero=int(np.argmin(np.hypot(q[:,0]-d['low']/d['k'],0*q[:,1])+(q[:,1]<np.median(q[:,1]))*9))*.02
    else: zero=L if (src or side)<0 else 0.
    r=d['r']; sy=d.get('shy',.20 if ('knots' in d or r<.15) else 0.); b0,b1=d.get('b',(-(r+.08),r+.08)); f0,f1=d.get('fade',(.20,.34)); B=max(-b0+f0,b1+f1); S,ss,bb=strip(I,k,q,t,0,L-.02,-B-.35,B+.35); Sl=lin(S).astype(np.float32); LS=lab(cv2.GaussianBlur(S,(0,0),1.)); inn=ss_((bb-b0+.03)/.05)*ss_((b1+.03-bb)/.05); w=((bb<b0)|(bb>b1)).astype(np.float32)[None]*np.ones((len(ss),1),np.float32)
    for it in range(4): # the skin beside the strand, without what else is there, and without the strand's own shade
        F=fill(Sl,w,(14,22)); a,kk=split(Sl,F,1.,sy); w=((a<.3)&(kk>-.16)&(kk<.16)&(abs(bb)[None]>r*.6)).astype(np.float32); w=cv2.erode(w,np.ones((3,3),np.uint8))
    F=fill(Sl,w,(14,22)); a,kk=split(Sl,F,inn[None].astype(np.float32),sy); c_=int(d.get('shut',3)); a=cv2.GaussianBlur(cv2.morphologyEx(a.astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(c_,c_))),(0,0),.8); sh,_q=nblur(np.clip(kk,-2.2,.14).astype(np.float32),(1-ss_(a/.35)+1e-3).astype(np.float32),(1.4,1.4))
    if d.get('solid'): a=(ss_((r+.012-abs(bb))/.03)[None]*np.ones_like(a)).astype(np.float32) # a snake chain is whole, whatever it mirrors
    if r>.3: # nothing loose beside the pearls or hearts
        n_,lb_,st_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((a>.35).astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))); cen=np.unique(lb_[:,abs(bb)<.12]); a=a*np.clip(cv2.GaussianBlur(cv2.dilate(np.isin(lb_,cen[cen>0]).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32),(0,0),1.),0,1) if len(cen)>1 else a
    if 'beads' in d: # round beads, each at its place along the strand (cm), and the fine chain between them
        rr=np.full(len(ss),d.get('thin',.05)); rb,cb=d['beads']; cb=[int(np.argmin(np.hypot(q[:,0]-c_[0]/d['k'],q[:,1]-c_[1]/d['k'])))*.02-zero if isinstance(c_,(tuple,list)) else c_ for c_ in cb]
        for c_b in cb: rr=np.maximum(rr,np.sqrt(np.maximum(rb**2-(ss-zero-c_b)**2,0)))
        a=np.where((rr>d.get('thin',.05)+.02)[:,None],ss_((rr[:,None]+.015-abs(bb)[None])/.03),a*ss_((rr[:,None]+.04-abs(bb)[None])/.04)).astype(np.float32); a=cv2.GaussianBlur(a,(0,0),.7)
    if 'hug' in d: # a waved wire: only what lies close to its own bright middle
        sg_,hw_=d['hug']; z_=a*np.clip(lum_(S),0,1)**1.5*(abs(bb)<r+.05)[None]; m_=g1((z_*bb[None]).sum(1),sg_*100,mode='nearest')/np.maximum(g1(z_.sum(1),sg_*100,mode='nearest'),1e-4); a=a*ss_((hw_+.03-abs(bb[None]-m_[:,None]))/.04)
    if d.get('mid'): # the strand pulled straight: each place moved so that its own middle lies on the line
        z_=a*(abs(bb)<r+.12)[None]; m_=g1((z_*bb[None]).sum(1),d['mid']*100,mode='nearest')/np.maximum(g1(z_.sum(1),d['mid']*100,mode='nearest'),1e-3); m_=m_*(ss_(np.abs(ss-zero)/1.2) if d.get('hold') else 1.); yy_,xx_=np.mgrid[0:len(ss),0:len(bb)].astype(np.float32); mv=lambda Z:cv2.remap(Z.astype(np.float32),xx_+(m_*100).astype(np.float32)[:,None],yy_,cv2.INTER_CUBIC if Z.ndim==3 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); S,Sl,a,kk,sh,F=mv(S).clip(0,255),mv(Sl).clip(0,1),mv(a),mv(kk),mv(sh),mv(F)
    if 'knots' in d: # [x,y,r cm]: only there is the strand as wide as r; between them it is as thin as 'thin'
        rr=np.full(len(ss),d.get('thin',.07)); 
        for x,y,rk,*hh_ in d['knots']: i_=int(np.argmin(np.hypot(q[:,0]-x/d['k'],q[:,1]-y/d['k']))); hh_=hh_[0] if hh_ else rk; rr=np.maximum(rr,(rk+.02)*np.sqrt(np.maximum(1-((ss-i_*.02)/(hh_+.02))**2,0)))
        lim=ss_((rr[:,None]+.05-abs(bb)[None])/.05)
        if d.get('gilt'): # a fine gold chain on skin shows by any small difference from it
            e_=np.sqrt((((lab(S)-lab(cv2.GaussianBlur(dis(F).astype(np.float32),(0,0),3.)))*np.float32([.7,.8,1.]))**2).sum(2)); a=np.maximum(a,ss_((e_-4.)/9.)*(ss_((d.get('thin',.07)+.05-rr)/.04)[:,None]))
        a=a*lim; a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.6)
    lum=(Sl@WL); ca=(a*(abs(bb)<r+.03)[None]); loc=g1((lum*ca).sum(1),45,mode='nearest')/np.maximum(g1(ca.sum(1),45,mode='nearest'),1e-3); M=float(np.median(loc)); ev=(M/np.maximum(loc,1e-3))**d.get('even',.75); gm=float(np.clip((BMED/np.median((F@WL)[w>.5]))**.45,.75,1.3))*d.get('gain',1.)
    if show is not None: show.append((S,a,ss-zero,bb))
    if r>.2 and 'ends' not in d and side<=0: T=[(T[0][0]-.02,T[0][1]-.75)]+list(T)
    if r>.2 and 'ends' not in d and side>=0: T=list(T)+[(T[-1][0]+.45,T[-1][1]-.6)]
    dst=line(np.array(T,float),.01,smooth=.10); Lt=len(dst[0])*.01; zt=float(np.argmax(dst[0][:,1]))*.01 if side==0 else Lt if side<0 else 0.; pad=B+.05; x0,y0=np.maximum(((dst[0].min(0)-pad)*K).astype(int),0); x1,y1=np.minimum(((dst[0].max(0)+pad)*K).astype(int),[W0,H0]); s,b=field(dst,(x0,y0,x1,y1),pad); s=s-zt; OK_=(s>-zt)&(s<Lt-zt)
    side_=((abs(bb)>r+.1)&(abs(bb)<max(r+.42,.5)))[None]; bad=(((LS[...,0]<26)|((LS[...,0]>72)&(np.hypot(LS[...,1],LS[...,2])<14)))&side_).sum(1)/max(side_.sum(),1); bad=g1((bad>.10).astype(float),6)>.05; i0=int(np.clip(zero/.01,30,len(ss)-30)); jl=np.where(bad[:i0])[0]; jr=np.where(bad[i0:])[0]; lo=-zero+max((jl.max()*.01+.12) if len(jl) else 0,.3); hi=min((i0+jr.min())*.01-.12 if len(jr) else L,L-.3)-zero
    if 'ends' in d: lo,hi=max(-zero+d['ends'][0],-zero),min(L-.02-zero-d['ends'][1],L-.02-zero)
    if 'good' in d: lo,hi=d['good']
    if side<0: hi=0.
    if side>0: lo=0.
    W=d.get('rep') # beyond the photo's strand it goes on as before, back and forth
    def fold(s):
        o=s.copy()
        for m,sg in ((lo,-1),(hi,1)):
            w_=min(W or max(abs(m)*.8,.5),hi-lo-.02); x=(s-m)*sg; g=x>0; z=np.mod(x[g],2*w_); o[g]=m-sg*np.where(z<w_,z,2*w_-z)
        return o
    ch=d.get('chain') if src else None
    tl=d.get('tile') if side==0 else ((None,)*3+d['tileR'] if side>0 and 'tileR' in d else d['tileL']+(None,)*3 if side<0 and 'tileL' in d else None)
    if tl: # beyond the photo's strand its own pattern goes on: the piece [L0,L1] to the left, [R0,R1] to the right, over and over
        tl=list(tl); A_=lab(S)*a[...,None]; at_=lambda c,w_=18:A_[np.clip(np.arange(int((c+zero)*100)-w_,int((c+zero)*100)+w_),0,len(S)-1)][:,abs(bb)<max(r,.15)]
        def near_(c,ref): # the place near c that looks most like ref
            R_=at_(ref); z=[(float(np.abs(at_(c+e)-R_).mean())+abs(e)*.6,c+e) for e in np.arange(-d.get('seek',.30),d.get('seek',.30)+.001,.01)]; return min(z)[1]
        if tl[3] is not None: tl[4]=near_(tl[4],tl[5])
        if tl[0] is not None: tl[1]=near_(tl[1],tl[2])
        if show is not None: print('   tile',[None if v is None else round(float(v),2) for v in tl])
        def fold(s):
            o=s.copy()
            if d.get('back'): # back and forth: a snake chain has no seam
                tr=lambda x,p_:p_-np.abs(np.mod(x,2*p_)-p_)
                if tl[3] is not None: g=s>tl[3]; o[g]=tl[3]-tr(s[g]-tl[3],tl[3]-d['tile'][4])
                if tl[0] is not None: g=s<tl[0]; o[g]=tl[0]+tr(tl[0]-s[g],d['tile'][2]-tl[0])
                return o
            if tl[3] is not None: g=s>tl[3]; o[g]=tl[4]+np.mod(s[g]-tl[3],tl[5]-tl[4])
            if tl[0] is not None: g=s<tl[0]; o[g]=tl[2]-np.mod(tl[0]-s[g],tl[2]-tl[1])
            return o
    if ch: # the whole half from the best piece of this chain, over and over
        A_=lab(S)*a[...,None]; at_=lambda c,w_=18:A_[np.clip(np.arange(int((c+zero)*100)-w_,int((c+zero)*100)+w_),0,len(S)-1)][:,abs(bb)<max(r,.15)]; R_=at_(ch[2]); c0=min((float(np.abs(at_(ch[1]+e)-R_).mean())+abs(e)*.6,ch[1]+e) for e in np.arange(-.30,.301,.01))[1] if len(ch)<4 else ch[1]; per=ch[2]-c0; ph=(d['phase'][0 if side<0 else 1]-c0) if 'phase' in d else 0.; fold=(lambda s:c0+np.mod(s+ph,per)) if len(ch)<4 else (lambda s:c0+np.abs(np.mod(s,2*per)-per)*-1+per)
        i_,j_=int((c0+zero)*100),int((ch[2]+zero)*100); mm_=float((lum*ca)[i_:j_].sum()/max(ca[i_:j_].sum(),1e-3)); sm=lambda z:g1(z[i_:j_],28,mode='wrap'); lo_=sm((lum*ca).sum(1))/np.maximum(sm(ca.sum(1)),1e-3); ev=np.full_like(ev,1.); ev[i_:j_]=np.clip((mm_/np.maximum(lo_,1e-3))**.95,.5,2.)*(M/mm_)**.5; ev[:i_]=ev[i_]; ev[j_:]=ev[j_-1]
    def seams(Sh,s,col): # where the pattern starts anew the shade on her skin goes over smoothly
        if ch: pr=np.median(sh[i_:j_],0); return np.interp(col.ravel(),np.arange(len(pr)),pr).reshape(col.shape).astype(np.float32)
        if not tl: return Sh
        pr=np.median(sh[max(0,int((zero-4)*100)):int((zero+4)*100)],0); P_=np.interp(col.ravel(),np.arange(len(pr)),pr).reshape(col.shape).astype(np.float32); dd=np.full(s.shape,9.)
        if tl[3] is not None: dd=np.minimum(dd,np.maximum(tl[3]-s,0))
        if tl[0] is not None: dd=np.minimum(dd,np.maximum(s-tl[0],0))
        if 'mirror' in d: dd=np.minimum(dd,np.maximum((s-d['mirror'][0])*(1 if d['mirror'][0]<0 else -1),0))
        w_=ss_((.45-dd)/.45); return Sh*(1-w_)+P_*w_
    if 'mirror' in d: m0,off_=d['mirror']; s=np.where(s<m0,-s+off_,s) if m0<0 else np.where(s>m0,-s+off_,s)
    if show is not None: print('   photo strand',round(lo,2),round(hi,2),'hers',round(-zt,2),round(Lt-zt,2))
    s1_=s.copy(); sp=fold(s); row=((sp+zero)/.01).astype(np.float32); col=((b-bb[0])/.01).astype(np.float32); ok=(abs(b)<B)&OK_; so=(SOFT2 if d.get('drop') else SOFT)[y0:y1,x0:x1]; gt=lambda Z,sg=.84,i=cv2.INTER_LINEAR:cv2.remap(cv2.GaussianBlur(Z.astype(np.float32),(0,0),sg),col,row,i,borderMode=cv2.BORDER_REPLICATE)
    if ch and len(ch)<4:
        x_=np.mod(s1_+ph,per); t_=ss_(x_/.16).astype(np.float32); row2=((c0+per+x_+zero)/.01).astype(np.float32); g0=gt
        def gt(Z,sg=.84,i=cv2.INTER_LINEAR):
            u=g0(Z,sg,i); v=cv2.remap(cv2.GaussianBlur(Z.astype(np.float32),(0,0),sg),col,np.minimum(row2,len(ss)-1),i,borderMode=cv2.BORDER_REPLICATE); w_=t_[...,None] if u.ndim==3 else t_; return u*w_+v*(1-w_)
    if tl and d.get('melt') and not d.get('back'):
        x_=np.full(s1_.shape,9.); r2_=sp.copy()
        if tl[3] is not None: g_=s1_>tl[3]; x_[g_]=np.mod(s1_[g_]-tl[3],tl[5]-tl[4]); r2_[g_]=tl[5]+x_[g_]
        if tl[0] is not None: g_=s1_<tl[0]; x_[g_]=np.mod(tl[0]-s1_[g_],tl[2]-tl[1]); r2_[g_]=tl[1]-x_[g_]
        t_=ss_(x_/d['melt']).astype(np.float32); row2=((r2_+zero)/.01).astype(np.float32); g0=gt
        def gt(Z,sg=.84,i=cv2.INTER_LINEAR):
            u=g0(Z,sg,i); v=cv2.remap(cv2.GaussianBlur(Z.astype(np.float32),(0,0),sg),col,np.clip(row2,0,len(ss)-1),i,borderMode=cv2.BORDER_REPLICATE); w_=t_[...,None] if u.ndim==3 else t_; return u*w_+v*(1-w_)
    C=gt(S,.84,cv2.INTER_CUBIC).clip(0,255); A=np.clip(gt(a)*1.1-.03,0,1)*ok*so; Sh=gt(sh,1.); Sh=seams(Sh,s1_,col); Sh=Sh*(1-.6*np.clip(SOFT2-SOFT,0,1)[y0:y1,x0:x1]) if d.get('drop') else Sh; fd=ss_((b-(b0-f0))/f0)*ss_(((b1+f1)-b)/f1)*ok*so; fd=fd*(ss_(np.abs(s1_)/.25) if side else 1.)*(ss_((Lt-zt-s1_)/.25) if side>0 and 'ends' in d and 'LR' not in d else 1.); E=np.interp(((sp+zero)/.01).ravel(),np.arange(len(ev)),ev).reshape(sp.shape); lb=np.clip((BL[y0:y1,x0:x1]@WL)/BMED,.25,1.6)**d.get('dim',.55)
    if pm is not None: # nothing of the pendant in the strand's strip
        n=np.stack([-t[:,1],t[:,0]],1); ii=np.clip((sp+zero)/.02,0,len(q)-1.01); f=lambda A_,i:np.interp(ii,np.arange(len(q)),A_[:,i]); X=(f(q,0)-f(t,1)*b)*d['k']; Y=(f(q,1)+f(t,0)*b)*d['k']; vx,vy,vw=view(d.get('cut',d.get('mask',h))); m=cv2.remap(cv2.GaussianBlur(cv2.dilate(pm,np.ones((15,15) if not d.get('cutall') else (3,3),np.uint8)),(0,0),6 if not d.get('cutall') else 2),((X-vx)/vw*1024).astype(np.float32),((Y-vy)/vw*1024).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); m=np.clip(m,0,1)*(1. if d.get('cutall') else (abs(b)>r+.02) if 'cut' not in d else ss_((b-.10)/.10)); A=A*(1-m); fd=fd*(1-m)
    Fp=gt(F,4.); lc=lab(C); lf=lab(dis(Fp)); rt=np.clip(lc[...,0]/np.maximum(lf[...,0],1),.35,1.3); ds=np.hypot(lc[...,1]-lf[...,1]*rt,lc[...,2]-lf[...,2]*rt); like=np.exp(-(ds/d.get('near',11.))**2)[...,None]; tn=BL[y0:y1,x0:x1]/np.maximum(Fp,1e-3); tn=np.clip(tn/np.maximum((tn@WL)[...,None],1e-3),.5,1.9)
    ex=np.median((tn/np.maximum((tn@WL)[...,None],1e-3))[ok&(so>.5)],0)**d.get('tone',.5); Z=dis(lin(C)*(gm*E*lb)[...,None]*tn**like); Z=polish(Z.astype(np.float32),A,ex.astype(np.float32),d); Z=golden(Z,A,d); f=k/K; Z=ramp(Z,A) if d.get('gilt') and not src and 'knots' not in d else Z
    if 'knots' in d and d.get('gilt'): w_=np.interp(((sp+zero)/.01).ravel(),np.arange(len(ss)),ss_((d.get('thin',.07)+.05-rr)/.04)).reshape(sp.shape)[...,None].astype(np.float32); l_=lab(Z); c_=np.hypot(l_[...,1],l_[...,2]); w_=np.maximum(w_,(ss_((c_-17)/12)*.7)[...,None]); Z=Z*(1-w_)+ramp(Z,A)*w_
    if src: l_=lab(Z); q_=cv2.GaussianBlur(A.astype(np.float32),(0,0),1.8)+1e-3; l_[...,1:]=l_[...,1:]*.2+.8*cv2.GaussianBlur((l_[...,1:]*A[...,None]).astype(np.float32),(0,0),1.8)/q_[...,None]; Z=cv2.cvtColor(l_.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; Z=Z if d.get('silver') else ramp(Z,A)
    if f<1.05: Z=(Z+(Z-cv2.GaussianBlur(Z,(0,0),1.2))*.35).clip(0,255)
    v=V[y0:y1,x0:x1]; v=dis(lin(v)*np.exp(np.clip(Sh*d.get('deep',1.),-1.7,.12)*fd)[...,None]**DR); V[y0:y1,x0:x1]=v*(1-A[...,None])+Z*A[...,None]; al[y0:y1,x0:x1]=np.maximum(al[y0:y1,x0:x1],np.maximum(A,fd)); return V
def pendant(V,h,I,k,d,at,al,PL):
    """the pendant, rigid: the point `hang` of the photo comes to `at` (cm)"""
    mk=d.get('mask',h); m=cv2.imread(f'on/nm/{mk}.png',0).astype(np.float32)/255; vx,vy,vw=view(mk); [cv2.fillPoly(m,[((np.array(q_,np.float64)-(vx,vy))/vw*1024*16).round().astype(np.int32)],0.,cv2.LINE_AA,4) for q_ in d.get('holes',[])]; a,b,c,e=d['box']; hx,hy=d['hang']; z=d.get('zoom',1.); pad=.75; x0=int((at[0]-((hx-a)/d['k'])*z-pad)*K); y0=int((at[1]-((hy-b)/d['k'])*z-pad)*K); x1=int((at[0]+((c-hx)/d['k'])*z+pad)*K); y1=min(int((at[1]+((e-hy)/d['k'])*z+pad)*K),H0); yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float64); X=((xx+.5)/K-at[0])/z; Y=((yy+.5)/K-at[1])/z; an=np.radians(d.get('turn',0)); X,Y=X*np.cos(an)+Y*np.sin(an),-X*np.sin(an)+Y*np.cos(an); px=hx+X*d['k']; py=hy+Y*d['k']; U=k/d['k']
    f=k/K/z; J=cv2.GaussianBlur(I,(0,0),.42*f) if f>1.15 else I; R=lambda Z,i=cv2.INTER_LINEAR:cv2.remap(Z,(px*U).astype(np.float32),(py*U).astype(np.float32),i,borderMode=cv2.BORDER_REPLICATE); C=R(J,cv2.INTER_CUBIC).clip(0,255); sc=1024/vw/(U*f)*U; mm=cv2.remap(cv2.GaussianBlur(m,(0,0),max(.45*1024/vw*d['k']/K/z,.6)),((px-vx)/vw*1024).astype(np.float32),((py-vy)/vw*1024).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); mm=np.clip((mm-.5)*d.get('hard',1.6)+.54,0,1); a_,b_,c_,e_=d.get('clip',(a-3,b-3,c+3,e+3)); mm=mm*((px>a_)&(px<c_)&(py>b_)&(py<e_)); nk=d.get('neck'); mm=mm*((py>nk[0])|((px>nk[1])&(px<nk[2]))) if nk else mm
    # the photo's chain near it, and its skin
    ch=np.zeros(px.shape,np.float32); own=np.ones(px.shape,np.float32)
    for P in PL:
        q,t=line(np.array(P,float)/d['k'],.02); from scipy.spatial import cKDTree; dd,ii=cKDTree(q).query(np.stack([px/d['k'],py/d['k']],-1).reshape(-1,2)); dd=dd.reshape(px.shape); ii=ii.reshape(px.shape); ch=np.maximum(ch,(dd<d['r']+.06).astype(np.float32)); far_=(ii<len(q)-5) if P is PL[0] else (ii>4); mm=mm*(1-ss_((d['r']+.045-dd)/.04)*far_*(not d.get('keep'))); own=own*(1-ss_((d['r']+.36-dd)/.16)*(1. if d['r']>.15 else (ii<len(q)-9) if P is PL[0] else (ii>8)))
    own=cv2.GaussianBlur(own.astype(np.float32),(0,0),3.); n_,lb_,st_,_=cv2.connectedComponentsWithStats((mm>.3).astype(np.uint8)); big=max(st_[1:,4]) if n_>1 else 1; keep=np.isin(lb_,[i for i in range(1,n_) if st_[i,4]>=.06*big]).astype(np.uint8); mm=mm*cv2.dilate(keep,np.ones((3,3),np.uint8)) # no loose bits
    Cl=lin(C); w=(1-cv2.dilate((mm>.1).astype(np.float32),np.ones((5,5),np.uint8)))*(1-ch); lum=Cl@np.float32([.114,.587,.299]); 
    for it in range(3): F=fill(Cl.astype(np.float32),w,(.22*K,.22*K)); w=w*((lum/np.maximum(F@np.float32([.114,.587,.299]),1e-3))>.86)
    ra=lum/np.maximum(F@np.float32([.114,.587,.299]),1e-3); ws=(1-(mm>.12))*(1-ch); ra,qq=nblur(ra.astype(np.float32),ws.astype(np.float32),(1.1,1.1)); r2,_=nblur((lum/np.maximum(F@np.float32([.114,.587,.299]),1e-3)).astype(np.float32),ws.astype(np.float32),(4,4)); ra=np.where(qq>.05,ra,r2); far=cv2.distanceTransform((mm<.5).astype(np.uint8),cv2.DIST_L2,5)/K; fade=np.clip((d.get('cast',.62)-far)/.34,0,1); fade=fade*fade*(3-2*fade); ra=1+(np.clip(ra,.16,1.)-1)*fade*d.get('deep',1.); ra=1+(np.clip(ra,0,1)-1)*own
    base=BL[y0:y1,x0:x1]; G=np.clip(base/np.maximum(F,1e-3),.3,3.2); g=np.median(G[mm>.5],0); gm=float(np.clip((g@WL)**.45,.75,1.3))*d.get('gain',1.); ex=(g/max(float(g@WL),1e-3))**d.get('tone',.5); Z=dis(Cl*gm); Z=golden(polish(Z.astype(np.float32),mm,ex.astype(np.float32),d),mm,d)
    if f<.95: Z=(Z+(Z-cv2.GaussianBlur(Z,(0,0),1.2))*.35).clip(0,255)
    v=V[y0:y1,x0:x1]; so=(SOFT2 if d.get('drop') else SOFT)[y0:y1,x0:x1]; sh=ra**(1/2.2); sh=1-(1-sh)*so; V[y0:y1,x0:x1]=dis(lin(v)*(np.maximum(sh,.02)[...,None]**(2.2*DR)))*(1-mm[...,None])+Z*mm[...,None]; al[y0:y1,x0:x1]=np.maximum(al[y0:y1,x0:x1],np.maximum(mm,np.clip((1-sh)*30,0,1))); return V,(np.ptp(np.where(mm>.5)[1])/K,np.ptp(np.where(mm>.5)[0])/K),g
def rot(u,v,an): an=np.radians(an); return u*np.cos(an)-v*np.sin(an),u*np.sin(an)+v*np.cos(an)
def part(p,V,al,at,an):
    """a part that hangs from the main piece; at: where its own `hang` lies on her"""
    dp,I,k=source(p); dp=dict(dp); dp['turn']=an
    if 'P' in dp: hx,hy=dp['hang']; T=[(at[0]+x,at[1]+y) for x,y in (rot((a-hx)/dp['k'],(b-hy)/dp['k'],an) for a,b in dp['P'])]; return strand(V,p,I,k,dp,dp['P'],T,1,al)
    return pendant(V,p,I,k,dp,at,al,[])[0]
def lay(h,V=None,al=None,show=None,**o):
    d,I,k=source(h); d=dict(d,**o); V=HER.copy() if V is None else V; al=np.zeros((H0,W0),np.float32) if al is None else al; yl=d.get('ylow',Y.get(d['y'])); info=''; an=d.get('turn',0)
    if 'LR' in d:
        PL=d['LR']; x0=float(np.interp(yl,[19.8,21.5,22.9,27],[11.,10.3,10.05,10.])); hx,hy=d['hang']; E=[(x0+u,yl+v) for u,v in (rot((p[0]-hx)/d['k'],(p[1]-hy)/d['k'],an) for p in (PL[0][-1],PL[1][0]))]; ov=d.get('over'); E=[(e[0]+(x0-e[0])*u,e[1]+(yl-e[1])*u) for e in E for u in [1. if ov=='bail' else min((ov or 0)/max(np.hypot(e[0]-x0,e[1]-yl),1e-3),1.)]]; L,R=her(yl,E[0],E[1],d.get('round',0),x0); pm=cv2.imread(f"on/nm/{d.get('mask',h)}.png",0).astype(np.float32)/255
        def more(which,V):
            for p in d.get(which,[]):
                if 'LR' in D[p]: V=lay(p,V,al)[0]
                else: qx,qy=D[p]['hang']; u,v=rot((qx-hx)/d['k'],(qy-hy)/d['k'],an); V=part(p,V,al,(x0+u,yl+v),an)
            return V
        V=more('first',V); 
        if 'chain' in d: c=d['chain']; g=-1 if c[0]=='L' else 1; PS=PL[0] if g<0 else PL[1]; d1=dict(d); d1.setdefault('mid',.3); d1.setdefault('near',5.); V=strand(V,h,I,k,d1,PS,L,-1,al,show,None,g); V=strand(V,h,I,k,d1,PS,R,1,al,show,None,g)
        else: V=strand(V,h,I,k,d,PL[0],L,-1,al,show,pm); V=strand(V,h,I,k,d,PL[1],R,1,al,show,pm)
        V,sz,g=pendant(V,h,I,k,d,(x0,yl),al,PL); info=f'pendant {sz[0]*10:.1f} x {sz[1]*10:.1f} mm, light {np.round(g,2)}'; V=more('parts',V)
    else:
        L,R=her(yl,rnd=True); T=L+R[1:]; pm=cv2.imread(f"on/nm/{d['cut']}.png",0).astype(np.float32)/255 if 'cut' in d else None; V=strand(V,h,I,k,d,d['P'],T,0,al,show,pm)
        if 'on' in d: # what hangs on the strand itself, each at its own place of it
            q,t=centre(I,k,d['P'],d); z=int(np.argmin(np.hypot(q[:,0]-d['low']/d['k'],0*q[:,1])+(q[:,1]<np.median(q[:,1]))*9)); u,w=line(np.array(T,float),.01,smooth=.10); zt=int(np.argmax(u[:,1]))
            for p in d['on']: a=np.array(D[p]['hang'],float)/d['k']; i=int(np.argmin(np.hypot(*(q-a).T))); n=np.array([-t[i,1],t[i,0]]); b=float((a-q[i])@n); j=int(np.clip(zt+(i-z)*2,0,len(u)-1)); m=np.array([-w[j,1],w[j,0]]); at=u[j]+m*b; V=part(p,V,al,(float(at[0]),float(at[1])),0)
    return V,al,info
def save(h,V,al,name=None):
    df=np.abs(V-HER).max(2); a=cv2.GaussianBlur(cv2.dilate((df>2.2).astype(np.float32),np.ones((3,3),np.uint8)),(0,0),1.)*(al>.004); a=np.clip(a*1.5,0,1); ys,xs=np.where(a>.02); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([V,a*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); cv2.imwrite(f'on/nk/{name or h}.png',O); json.dump({'at':[int(b[0]),int(b[1])],'size':[int(b[2]-b[0]),int(b[3]-b[1])]},open(f'on/nk/{name or h}.json','w')); return O
def put(V,h):
    O=cv2.imread(f'on/nk/{h}.png',-1).astype(np.float32); x,y=json.load(open(f'on/nk/{h}.json'))['at']; hh,ww=O.shape[:2]; a=O[...,3:]/255; V[y:y+hh,x:x+ww]=V[y:y+hh,x:x+ww]*(1-a)+O[...,:3]*a; return V
os.makedirs('on/nk',exist_ok=True)
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2]); L=sys.argv[3:] or [h for h in D if '~' not in h]
    for h in L[p::n]:
        sh=[]; V,al,info=lay(h,show=sh)
        if h=='pearl-heart-layered-necklace': V,al,_=lay(h+'~up',V,al)
        save(h,V,al); z=[cv2.rotate(x[0].astype(np.uint8),cv2.ROTATE_90_COUNTERCLOCKWISE)[::-1] for x in sh]; w=max(x.shape[1] for x in z); cv2.imwrite(f'on/nk/{h}-s.jpg',np.vstack([cv2.copyMakeBorder(x,0,6,0,w-x.shape[1],cv2.BORDER_CONSTANT,value=(255,255,255)) for x in z]),[1,88]); print(h,info,flush=True)
