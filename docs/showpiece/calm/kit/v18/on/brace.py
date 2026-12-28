"""Each bracelet from its own photo of her onto her one wrist, as large as it is there: PYTHONPATH=py python3 on/brace.py <part> <of> [handles] -> on/w0/<h>.png + .json (its place on her photo, in dots), -j.png (the piece alone); on/wfix.py then makes on/w/
Along the arm nothing is stretched; across it the band goes round a wrist that is a little narrower, as round a cylinder."""
import sys,glob,os,json; sys.path[:0]=['on','py']
import cv2,numpy as np
from rect import *
K=50.; HAND=json.load(open('on/hand.json')); BOTH=cv2.imread('on/both.png').astype(np.float32); HA=cv2.imread('on/hand-a.png',0).astype(np.float32)/255; BASE=cv2.imread('on/her.png').astype(np.float32); HD=cv2.imread('on/hand.png',-1).astype(np.float32); HA0=HA; HA=np.vstack([HA,((HD[len(HA):,:,3]/255-.7)/.25).clip(0,1)]) if len(HD)>len(HA) else HA; H0,W0=HA.shape
lab=lambda I:cv2.cvtColor((I.clip(0,255)/255).astype(np.float32),cv2.COLOR_BGR2LAB)
g=np.radians(HAND['turn']); u0=np.array([np.cos(np.radians(-54)+g),np.sin(np.radians(-54)+g)]); CD=np.array([HAND['x']*K,HAND['y']*K]); UD,DL,DR,_=axis(cv2.copyMakeBorder(HA0,0,220,0,0,cv2.BORDER_REPLICATE),CD,u0,.4,-2.6,2.6,K); ND=np.array([-UD[1],UD[0]])
STEP=.02; VR,TR=3.4,4.6
def grid(): return np.mgrid[VR:-VR-1e-6:-STEP,-TR:TR+1e-6:STEP]
def straight(I,s):
    v,t=grid(); c=np.array(s['c']); u=np.array(s['u']); n=np.array([-u[1],u[0]]); X=(c[0]+(u[0]*v+n[0]*t)*s['px']).astype(np.float32); Y=(c[1]+(u[1]*v+n[1]*t)*s['px']).astype(np.float32); return cv2.remap(I,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
def nb(X,w,sv,st): F=4 if min(st,sv)/STEP>=7.9 else 2 if min(st,sv)/STEP>=5.9 else 1; k=lambda Z:cv2.resize(cv2.GaussianBlur(cv2.resize(Z,None,fx=1/F,fy=1/F,interpolation=cv2.INTER_AREA) if F>1 else Z,(0,0),sigmaX=st/STEP/F,sigmaY=sv/STEP/F,borderType=cv2.BORDER_REPLICATE),Z.shape[1::-1],interpolation=cv2.INTER_LINEAR); q=k(w); r=k(X*(w[...,None] if X.ndim==3 else w)); return r/np.maximum(q,1e-4)[...,None] if X.ndim==3 else r/np.maximum(q,1e-4),q
def jewel(Q,A,s,opt):
    """what is not skin, and the skin under it: the skin is taken first from beyond the bracelet on both sides, then from everything that turned out to be skin"""
    v,t=grid(); l=np.polyval(s['l'],v); r=np.polyval(s['r'],v); re=opt.get('reach',1.6); inn=((t>l+.10)&(t<r-.10)&(A>.95)).astype(np.float32); L=lab(Q); thr=opt.get('thr',7.5)
    def side(lo,hi):
        w=inn*((v>lo)&(v<hi)); p=(L*w[...,None]).sum(0); q=w.sum(0); k=lambda Z:cv2.GaussianBlur(Z.reshape(1,Z.shape[0],-1),(0,0),sigmaX=.14/STEP,sigmaY=1e-3).reshape(Z.shape[0],-1); p=k(p.astype(np.float32)); q=k(q.astype(np.float32)[:,None]); return p/np.maximum(q,1e-3),q[:,0]>1
    up,ou=side(re,min(re+.9,VR-.05)); dn,od=side(max(-re-.9,-VR+.05),-re); up=np.where(ou[:,None],up,dn); dn=np.where(od[:,None],dn,up); f=np.clip((v+re)/(2*re),0,1)[...,None]; S=(up[None]*f+dn[None]*(1-f)).astype(np.float32)
    lin=lambda X:(X.clip(1,255)/255)**2.2; lq=np.log(cv2.GaussianBlur(lin(Q).astype(np.float32),(0,0),1.)); Ls=np.log(lin(cv2.cvtColor(S,cv2.COLOR_LAB2BGR).clip(0,1)*255)); R=lq-Ls; g=R.mean(2); c=np.sqrt(((R-g[...,None])**2).sum(2)); gr=cv2.GaussianBlur(np.hypot(cv2.Sobel(lq.mean(2),5,1,0,ksize=3),cv2.Sobel(lq.mean(2),5,0,1,ksize=3)),(0,0),2.)
    m=((c>.34)|(g<-1.15)|(g>.42)|(gr>.75))&(A>.3)&(abs(v)<re); w=inn*(~cv2.dilate(m.astype(np.uint8),np.ones((7,7),np.uint8)).astype(bool)); sv=opt.get('sv',.7)
    for i in range(5):
        S1,q1=nb(L,w,sv,.16); S2,q2=nb(L,w,sv*2.2,.5); k1=np.clip(q1/.08,0,1)[...,None]; k2=np.clip(q2/.02,0,1)[...,None]; Sn=S1*k1+(S2*k2+S*(1-k2))*(1-k1); D=(L-Sn)*np.float32([.8,1.1,1.1]); e=cv2.GaussianBlur(np.sqrt((D**2).sum(2)),(0,0),1.); m=(e>thr)&(A>.3)&(abs(v)<re); w=inn*(~cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool))
    lg=lambda X:np.log(lin(X).astype(np.float32)); Rs=lg(cv2.GaussianBlur(Q,(0,0),1.))-lg(cv2.cvtColor(Sn.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255); dr=np.float32([1.25,1.03,.72]); kk=(Rs@dr)/float(dr@dr); rs=np.sqrt(((Rs-kk[...,None]*dr)**2).sum(2)); shadow=(rs<opt.get('like',.13))&(kk<.02)&(kk>-2.6)&(gr<opt.get('smooth',1.5)); shadow=cv2.morphologyEx(shadow.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    if not opt.get('dark'): m=m&~shadow
    beyond=((t<l+.02)|(t>r-.02))&(abs(v)<re)&(A>.35); e2=cv2.GaussianBlur(np.sqrt((((L-Sn)*np.float32([.35,1.1,1.1]))**2).sum(2)),(0,0),1.); far=(t<l-.12)|(t>r+.12); e2=np.where(shadow,0,e2); m=(m&~beyond)|(beyond&(e2>opt.get('edge',9)))|(far&beyond&(e2>opt.get('rim',6))); cl=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,19),np.uint8))>0; m=m|(cl&beyond)
    for right in (0,1): # beyond the arm's edge only what goes on from the piece itself
        side=(t>r-.16) if right else (t<l+.16); rim=((t>r-.8)&(t<r-.18)) if right else ((t<l+.8)&(t>l+.18)); q=v[m&rim]
        if q.size<12: m=m&~side
        else: a0,a1=np.percentile(q,[2,98]); m=m&~(side&((v>a1+opt.get('over',.25))|(v<a0-opt.get('under',.4)))); op=cv2.dilate(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((1,int(opt.get('strip',13))),np.uint8)),np.ones((3,3),np.uint8))>0; m=m&(op|~side)
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(5,5))); n,lb,st,ce=cv2.connectedComponentsWithStats(m); big=[i for i in range(1,n) if st[i,4]>opt.get('least',60)]
    if not big: return m.astype(np.float32),Sn,L
    core=np.isin(lb,[i for i in big if st[i,4]>.12*max(st[j,4] for j in big)]); near=cv2.dilate(core.astype(np.uint8),cv2.getStructuringElement(2,(31,31)))>0; keep=[i for i in range(1,n) if (near&(lb==i)).any() and st[i,4]>14]; m=np.isin(lb,keep)
    h=cv2.floodFill(cv2.copyMakeBorder(m.astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT),None,(0,0),2)[1][1:-1,1:-1]==0; n,lb,st,ce=cv2.connectedComponentsWithStats(h.astype(np.uint8)); m=m|np.isin(lb,[i for i in range(1,n) if st[i,4]<opt.get('hole',40)])
    w=inn*(cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(2,(17,17)))<1); S1,q=nb(L,w,.45,.12); S2,q2=nb(L,w,1.4,.3); f=np.clip(q/.12,0,1)[...,None]; k2=np.clip(q2/.02,0,1)[...,None]; S=S1*f+(S2*k2+Sn*(1-k2))*(1-f); return m.astype(np.float32),S,L
TONE=json.load(open('on/tone.json')) if os.path.exists('on/tone.json') else {}
def polish(C,a,ex,o):
    """C: the piece in its own photo's light. Neutral places (clear stones, rhodium) lose that photo's warmth, coloured stones become even in hue, gold stays gold."""
    lin=lambda X:(X.clip(0,255)/255)**2.2; L0=lab(C); c0=np.hypot(L0[...,1],L0[...,2]); S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); w=S((c0-14)/16)[...,None]; g=float(ex.mean()); C=(lin(C)*(ex*(1-w)+g*w)).clip(0,1)**(1/2.2)*255; l=lab(C); c=np.hypot(l[...,1],l[...,2]); h=np.degrees(np.arctan2(l[...,2],l[...,1]))
    if o.get('clear'):
        warm=S((h+40)/25)*S((114-h)/20); k=warm*S((o.get('upto',30)-c)/10)*S((l[...,0]-34)/16)*o['clear']; k=cv2.GaussianBlur(k.astype(np.float32),(0,0),.7); l[...,1]*=1-k; l[...,2]*=1-k*.9; l[...,0]=np.clip(l[...,0]+5*k,0,100)
    if o.get('silver'):
        k=cv2.GaussianBlur((np.ones_like(c)*o['silver']).astype(np.float32),(0,0),.7); l[...,1]*=1-k; l[...,2]=l[...,2]*(1-k)-1.2*k
    if 'stone' in o: # [hue, how far it may differ, chroma]
        H,far=o['stone'][:2]; d=(h-H+180)%360-180; gold=S((h-48)/12)*S((112-h)/12) if not 40<H%360<115 else 0*h; st=S((c-o.get('low',9))/o.get('low',9))*(1-gold)*(a>.3); st=st*S((o.get('span',95)-abs(d))/25); d2=np.sign(d)*np.minimum(abs(d),far+.25*np.maximum(abs(d)-far,0)); t=np.radians(H+d2); c2=c if len(o['stone'])<3 else np.minimum(c,o['stone'][2]+.35*np.maximum(c-o['stone'][2],0)); st=cv2.GaussianBlur(st.astype(np.float32),(0,0),.7); l[...,1]=l[...,1]*(1-st)+c2*np.cos(t)*st; l[...,2]=l[...,2]*(1-st)+c2*np.sin(t)*st
    if 'gild' in o: # silver turned into the one gold: its colour follows its light
        g_=np.interp(l[...,0],[0,18,40,60,78,92,100],[4,26,42,48,42,24,4])*o['gild']; t_=np.radians(np.interp(l[...,0],[0,18,40,60,78,92,100],[56,58,65,71,77,84,90])); l[...,1]=g_*np.cos(t_); l[...,2]=g_*np.sin(t_); l[...,0]*=o.get('dim',.95)
    if 'bright' in o: l[...,0]=np.clip(50+(l[...,0]*1.06+5-52)*(1+.12*o['bright']),2,99.3)
    if 'restone' in o: # stones of one colour in another: [from hue, to hue, how strong, lighter]
        f_,H,q_,dl=o['restone']; d=(h-f_+180)%360-180; st=S((c-6)/7)*S((o.get('about',62)-abs(d))/14)*(a>.3); st=cv2.GaussianBlur(st.astype(np.float32),(0,0),.6); t=np.radians(H+np.clip(d,-30,30)*.22); c2=c*q_; l[...,1]=l[...,1]*(1-st)+c2*np.cos(t)*st; l[...,2]=l[...,2]*(1-st)+c2*np.sin(t)*st; l[...,0]=np.clip(l[...,0]+dl*st,0,100)
    if 'lift' in o: k=S((o.get('dark',62)-l[...,0])/20)*S((22-c)/8); l[...,0]+=o['lift']*k
    if 'pale' in o: k=S((l[...,0]-80)/14)*S((20-c)/8)*o['pale']; l[...,1]+=1.5*k; l[...,2]+=(17-l[...,2])*k; l[...,0]-=7*k
    return cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
GOLDS=[]
def onegold(Z,A,o={},want=72.,rich=40.):
    """the gold of every piece in one and the same gold: its middle hue and strength brought to that of the shop's plating"""
    if o.get('gold')==0: return Z
    l=lab(Z); c=np.hypot(l[...,1],l[...,2]); h=np.degrees(np.arctan2(l[...,2],l[...,1])); S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); w=S((c-11)/9)*S((h-42)/10)*S((112-h)/10); g=(A>.8)&(w>.6)&(l[...,0]>35)&(l[...,0]<92)
    if g.sum()<60: return Z
    m=float(np.median(h[g])); cm=float(np.median(c[g])); GOLDS.append((round(m),round(cm),round(float(np.median(l[...,0][g]))),int(g.sum()))); w=w*S((l[...,0]-12)/24)*(A>.02); t=np.clip(o.get('gold',want)-m,-16,16)*.9; q=np.clip(o.get('rich',rich)/max(cm,1),.75,1.45); r=np.radians(h+t*w); c2=c*(1+(q-1)*w*.7); l[...,1]=c2*np.cos(r); l[...,2]=c2*np.sin(r); return cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255
def lay(I,s,opt={}):
    A=I[...,3]/255; col=I[...,:3]; a3=(A>.5).astype(np.uint8); d,lb=cv2.distanceTransformWithLabels(1-cv2.erode(a3,np.ones((3,3),np.uint8)),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(d==0); N=np.zeros((lb.max()+1,3),np.float32); N[lb[ys,xs]]=col[ys,xs]; col=np.where((d>0)[...,None],N[lb],col)
    Q=straight(col,s).clip(0,255); As=straight(A.astype(np.float32),s).clip(0,1); m,S,L=jewel(Q,As,s,opt)
    if opt.get('twin') and os.path.exists(f"on/m/{opt['twin']}.png") and opt.get('ax'): # the twin's own drawn outline, found again in this photo
        v,t=grid(); w=opt['ax']; c0,u0_=np.array(s['c'])+[opt.get('dx',0),opt.get('dy',0)],np.array(s['u']); n0=np.array([-u0_[1],u0_[0]]); X=c0[0]+(u0_[0]*v+n0[0]*t)*s['px']-w['c'][0]; Y=c0[1]+(u0_[1]*v+n0[1]*t)*s['px']-w['c'][1]; u1=w['u']; v1=(X*u1[0]+Y*u1[1])/w['px']; t1=(-X*u1[1]+Y*u1[0])/w['px']; m=cv2.remap(cv2.imread(f"on/m/{opt['twin']}.png",0).astype(np.float32)/255,((t1+TR)/STEP).astype(np.float32),((VR-v1)/STEP).astype(np.float32),cv2.INTER_LINEAR)
    elif opt.get('twin'):
        J=cv2.imread(f"w1/o/{opt['twin']}.png",-1).astype(np.float32); sj=dict(s,c=[s['c'][0]+opt.get('dx',0),s['c'][1]+opt.get('dy',0)]); Qj=straight(J[...,:3],sj).clip(0,255); Aj=straight(J[...,3]/255,sj).clip(0,1); m,_,_=jewel(Qj,Aj,sj,OPT.get(opt['twin'],{}))
    if opt.get('drawn'): m=cv2.imread(f"on/m/{opt['drawn']}.png",0).astype(np.float32)/255
    if opt.get('drawn') or opt.get('ax'):
        n_,lb_,st_,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8)); m=m*(cv2.dilate(np.isin(lb_,[i for i in range(1,n_) if st_[i,4]>opt.get('speck',26)]).astype(np.uint8),np.ones((3,3),np.uint8))>0)
    Y=lambda B:(.114*(B[...,0]/255)**2.2+.587*(B[...,1]/255)**2.2+.299*(B[...,2]/255)**2.2)
    Sb=cv2.cvtColor(S.astype(np.float32),cv2.COLOR_LAB2BGR).clip(0,1)*255; far=cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5)*STEP; ns=(m<.5).astype(np.float32); bl=lambda Z:cv2.GaussianBlur(Z*ns,(0,0),opt.get('calm',2.2))/np.maximum(cv2.GaussianBlur(ns,(0,0),opt.get('calm',2.2)),1e-3); ra=bl(Y(Q))/np.maximum(bl(Y(Sb)),1e-3); fade=np.clip((opt.get('cast',.75)-far)/.45,0,1); ra=1+(np.clip(ra,.12,1.0)-1)*fade*opt.get('deep',1.); v,t=grid(); l=np.polyval(s['l'],v); r=np.polyval(s['r'],v)
    if opt.get('own'): ra=1-opt['own']*cv2.GaussianBlur(np.roll(np.roll(m,4,0),3,1),(0,0),5.)
    ed=np.clip((np.minimum(t-l,r-t)-.1)/.45,0,1); ed=ed*ed*(3-2*ed); ra=1+(ra-1)*ed
    a=np.clip(cv2.GaussianBlur(m,(0,0),opt.get('soft',1.0))*1.25-.06,0,1)
    q0=(m>.5)&(t>l+.8)&(t<r-.8); vm=float(np.median(v[q0])) if q0.sum()>50 else 0.; up=opt.get('up',-vm*.8)
    # the place on her
    x0,y0,x1,y1=[int(k) for k in (max(CD[0]-5.4*K,0),max(CD[1]-5.2*K,0),min(CD[0]+5.4*K,W0),min(CD[1]+5.2*K,H0))]; yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float64); P=np.stack([xx-CD[0],yy-CD[1]],-1)/K; vd=P@UD; td=P@ND; vs=vd-up
    ld,rd=np.polyval(DL,vd),np.polyval(DR,vd); hd=(rd-ld)/2; md=(rd+ld)/2; ls,rs=np.polyval(s['l'],vs.clip(-VR,VR)),np.polyval(s['r'],vs.clip(-VR,VR)); hs=(rs-ls)/2; ms=(rs+ls)/2; z=(td-md)/hd; k=np.minimum(hd/hs,1.); q=np.sin(np.arcsin(np.clip(z,-1,1))*k); q=q+(np.sign(z)*1-q)*np.clip((abs(z)-.82)/.18,0,1)**2; ts=ms+np.where(abs(z)<=1,q*hs,np.sign(z)*(hs+(abs(z)-1)*hd))
    gx=((ts+TR)/STEP).astype(np.float32); gy=((VR-vs)/STEP).astype(np.float32); R=lambda Z,f=cv2.INTER_LINEAR:cv2.remap(Z.astype(np.float32),gx,gy,f,borderMode=cv2.BORDER_CONSTANT); aj=R(a); As2=R(As); rr=R(ra); rr=np.where((abs(vs)<VR-.1),rr,1); rr=np.where(rr==0,1,rr); rr=1+(rr-1)*np.clip((VR-.12-abs(vs))/.7,0,1)
    c=np.array(s['c']); u=np.array(s['u']); n=np.array([-u[1],u[0]]); X=(c[0]+(u[0]*vs+n[0]*ts)*s['px']).astype(np.float32); Yy=(c[1]+(u[1]*vs+n[1]*ts)*s['px']).astype(np.float32); C=cv2.remap(col,X,Yy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
    D=BOTH[y0:y1,x0:x1]; ha=HA[y0:y1,x0:x1]; lin=lambda X:(X.clip(0,255)/255)**2.2; e0=lambda X,k:np.array([np.median(lin(X[...,i])[k]) for i in range(3)]); sk=e0(Sb,(abs(v)<2)&(t>l+.8)&(t<r-.8)); tk=e0(D,(abs(vd)<2)&(abs(z)<.7)); ex=np.clip((tk/sk)**opt.get('tone',.6),.8,1.3); C=onegold(polish(C.astype(np.float32),aj,ex,opt),aj,opt)
    poly=lambda P:cv2.merge([sum([cv2.fillPoly(np.zeros(ha.shape,np.float32),[((np.array(w_,np.float64)*K-(x0,y0))*16).round().astype(np.int32)],1.,cv2.LINE_AA,4) for w_ in P],np.zeros(ha.shape,np.float32))]).clip(0,1)
    # small loose ends taken away, their shade softly with them; and what goes behind her arm
    wp=poly(opt.get('wipe',[])); wb=poly(opt.get('behind',[]))*(ha>.5); aj=aj*(1-cv2.GaussianBlur(np.maximum(wp,wb).astype(np.float32),(0,0),.8)); rr=1+(rr-1)*(1-cv2.GaussianBlur(wp,(0,0),7.))
    inside=ha; aj=aj*np.where(inside>.5,1,As2); out=C*aj[...,None]+D*(rr**(1/2.2)*1.)[...,None]**(1.0)*(1-aj)[...,None] if 0 else C*aj[...,None]+D*(1-(1-rr**(1/2.2))*inside)[...,None]*(1-aj)[...,None]
    df=np.abs(out-D).max(2); mk=cv2.GaussianBlur((cv2.dilate(((df>3.5)&(aj<.5)).astype(np.uint8),np.ones((3,3),np.uint8))).astype(np.float32),(0,0),1.6); mk=np.maximum(np.clip(mk*1.4,0,1)*(inside>.5),aj); ys,xs=np.where(mk>.02); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); O=np.dstack([out,mk*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8)
    J=np.dstack([C,aj*255])[b[1]:b[3],b[0]:b[2]].clip(0,255).round().astype(np.uint8); return O,(x0+int(b[0]),y0+int(b[1])),dict(ex=ex,m=m,Q=Q,up=round(up,2),J=J,U=float(up))
OPT=json.load(open('on/brace.json')) if os.path.exists('on/brace.json') else {}
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2]); AX={}; [AX.update(json.load(open(f))) for f in glob.glob('on/r/axis-*.json')]; L=sys.argv[3:] or sorted(AX); 
    for h in L[a::b]:
        I=cv2.imread(f'w1/o/{h}.png',-1).astype(np.float32); o=dict(OPT.get(h,{}))
        if o.get('twin'): o['ax']=AX[o['twin']]
        elif os.path.exists(f'on/m/{h}.png'): o.setdefault('drawn',h)
        O,at,d=lay(I,AX[h],o); print(h,np.round(d['ex'],2),d['up'],'gold',GOLDS[-1:]); GOLDS.clear(); cv2.imwrite(f'on/w0/{h}.png',O); cv2.imwrite(f'on/w0/{h}-j.png',d['J']); json.dump({'at':at,'size':O.shape[1::-1],'up':d['U'],'ex':[float(q_) for q_ in d['ex']]},open(f'on/w0/{h}.json','w')); q=d['Q'].copy(); q[d['m']>0]=q[d['m']>0]*.35+np.float32([255,60,0])*.65; cv2.imwrite(f'on/r/{h}-m.jpg',q[90:-90:1].astype(np.uint8),[1,85])
    print(a,'done',len(L[a::b]),'wrist',round(float(np.polyval(DR,0)-np.polyval(DL,0)),2))
