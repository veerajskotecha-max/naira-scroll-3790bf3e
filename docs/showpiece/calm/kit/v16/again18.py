"""Second look with the piece turned level on a grid of true millimetres (level.py): what was still too large on her, each out of its own photograph. Nothing is drawn.
PYTHONPATH=py:w1:set:r25:. python3 r25/again18.py [handles] : q/o-before19/<h>.png -> w1/o/<h>.png, q/again18.jpg"""
import sys,os,cv2,numpy as np
from lines import Line; from pinch import pinch
Z=2
def pre(A): A=A.astype(np.float32); A[...,:3]*=A[...,3:]/255; return A
def post(A): a=np.maximum(A[...,3:],1e-3); return np.dstack([(A[...,:3]*255/a)*(A[...,3:]>.5),A[...,3]]).clip(0,255).round().astype(np.uint8)
def slim(A,P,half,fv,ends=(0,0),fade=12):
    """a band fv as broad along its own line, her skin closing up beside it"""
    hh,ww=A.shape[:2]; b=Line(P,half*Z,Z=Z); H=half*Z*1.; new=H*fv; far=max(2.3*H,2*new); P=np.array(P); m=int(3.4*half); x0,y0=np.maximum(0,P.min(0).astype(int)-m); x1,y1=np.minimum([ww,hh],P.max(0).astype(int)+m); z=3
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X*Z,Y*Z); av=np.abs(v); g=np.where(av<new,av/fv,H+(av-new)*(far-H)/(far-new)); g=np.where(av>far,av,g)
    lo,hi=b.from_-ends[0]*Z,b.to+ends[1]*Z; k=np.clip(1-np.maximum(np.maximum(lo-u,u-hi),0)/(fade*Z),0,1); k=k*k*(3-2*k); vs=np.sign(v)*(g*k+av*(1-k)); xr,yr=b.xy(u,v); q=b.xy(u,vs)
    O=cv2.remap(A,((q[0]+X*Z-xr)/Z).astype(np.float32),((q[1]+Y*Z-yr)/Z).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); A=A.copy(); A[y0:y1,x0:x1]=cv2.resize(O,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,255); return A
def move(A,L,room=48,z=3):
    """islands: (cx,cy,ax,ay,turn,f,cx',cy'): each keeps its shape, f as large, at its new place; the skin between follows"""
    pts=np.array([[l[0],l[1]] for l in L]); r=int(max(max(l[2:4]) for l in L)+room+20); x0,y0=np.maximum(0,pts.min(0).astype(int)-r); x1,y1=np.minimum([A.shape[1],A.shape[0]],pts.max(0).astype(int)+r)
    X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); n=np.zeros((2,)+X.shape); s=np.zeros(X.shape); near=np.full(X.shape,1e9)
    for cx,cy,ax,ay,t,f,dx,dy in L:
        c_,s_=np.cos(np.radians(t)),np.sin(np.radians(t)); U,V=X-dx,Y-dy; e=np.hypot((U*c_+V*s_)/(ax*f),(-U*s_+V*c_)/(ay*f)); d=np.maximum(0,(e-1)*min(ax,ay)*f if False else np.hypot(U,V)*(1-1/np.maximum(e,1e-6))); w=1/(d+.6)**3; n[0]+=w*(cx+U/f-X); n[1]+=w*(cy+V/f-Y); s+=w; near=np.minimum(near,d)
    k=np.clip(1-near/room,0,1); k=k*k*(3-2*k); O=cv2.remap(A,(X+n[0]/s*k).astype(np.float32),(Y+n[1]/s*k).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); A=A.copy(); A[y0:y1,x0:x1]=cv2.resize(O,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,255); return A
def go(h,A):
    P=lambda A,*a,**k: pinch(A,*a,**k)
    if h=='pearl-link-bracelet': return P(A,(703,688),(50,27),.76,49,out=2.0)
    if h=='blush-station-bracelet': return P(A,(404,355),(47,47),.88,out=1.32)
    if h=='clover-chain-bracelet': return P(A,(713,584),(35,35),.85,out=1.6)
    if h=='baroque-bloom-cuff': return P(P(A,(442,811),(66,88),.80,out=1.3),(303,762),(42,56),.88,out=1.4)
    if h=='pear-point-open-cuff': return P(P(A,(730,558),(36,30),.82,20,out=1.6),(843,627),(44,30),.82,42,out=1.5)
    if h=='orb-cable-cuff': return slim(slim(A,[(820,686),(842,704.5),(864,723.5),(884,742),(897,757)],14,.80,(0,20)),[(640,543),(648,551),(656,558),(663,564),(670,569)],15,.82,(20,0),8)
    if h=='garnet-cable-cuff': return slim(slim(A,[(697,795),(720,812),(745,832),(768,852),(790,873),(812,892)],27,.90,(12,25),14),[(566,672),(585,688),(605,704),(628,722),(642,732)],27,.90,(20,12),14)
    if h=='north-star-bangle':
        A=A.copy(); m=np.zeros(A.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(378,592),(400,570),(424,572),(410,608),(404,612),(380,612)])],255); m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),2)[...,None]; a=np.maximum(A[...,3:],1); C=A[...,:3]*255/a; g=C.mean(2,keepdims=True); C=C*(1-m)+(g*.96+2)*m; al=A[...,3:]; al=al*(1-m)+np.clip((al-40)*2.2,0,255)*m; A=np.dstack([C*al/255,al])
        return slim(A,[(404,593),(425,593),(450,600),(500,616),(550,643.5),(600,678),(640,710),(672,741)],21,.88,(40,40),20)
    return A
if __name__=='__main__':
    os.makedirs('q/o-before19',exist_ok=True); V=[]; T=__import__('json').load(open('app3/src/tryon.json'))
    for h in sys.argv[1:] or ['pearl-link-bracelet','blush-station-bracelet','clover-chain-bracelet','baroque-bloom-cuff','pear-point-open-cuff','orb-cable-cuff','garnet-cable-cuff','north-star-bangle']:  # baroque-shell-bracelet: strand.py
        b=f'q/o-before19/{h}.png'
        if not os.path.exists(b): cv2.imwrite(b,cv2.imread(f'w1/o/{h}.png',-1))
        A=cv2.imread(b,-1); O=post(go(h,pre(A))); cv2.imwrite(f'w1/o/{h}.png',O); t=T[h]['arm']; x,y=int(t['at'][0]*A.shape[1]),int(t['at'][1]*A.shape[0]); x0,y0=max(0,x-175),max(0,y-140)
        for I in (A,O): a=I[...,3:]/255.; C=(I[...,:3]*a+np.array([240,242,245])*(1-a))[y0:y0+280,x0:x0+350].clip(0,255).astype(np.uint8); C=cv2.copyMakeBorder(C,0,280-C.shape[0],0,350-C.shape[1],cv2.BORDER_CONSTANT,value=(255,255,255)); V.append(cv2.resize(C,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
    while len(V)%4: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/again18.jpg',np.vstack([np.hstack(V[i:i+4]) for i in range(0,len(V),4)]),[1,92])
