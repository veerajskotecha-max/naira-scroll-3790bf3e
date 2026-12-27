"""A band's own photographed metal narrower or wider along its own line, as the shop states it; with `turns`, also along the line, so that its stones keep their shape and more of them go round.
Nothing is drawn. PYTHONPATH=py:w1:set:r25:. python3 r25/narrow.py [handles] : q/o-before18/<h>.png -> w1/o/<h>.png, q/narrow.jpg"""
import sys,os,cv2,numpy as np
from lines import Line
Z=2
S={'marquise-wheat-cuff':[dict(P=[(556,455),(573,497),(597,534),(634.5,565.5),(677,598),(725.5,623.5),(782,642),(815,646),(845,640)],half=52,fv=.815,fu=.80,turns=3,pitch=28.4,low=[(-200,43.5),(60,43.5),(88,39),(120,35),(150,27),(165,20)],ends=(20,45),fade=60)],
'silk-mesh-cuff':[dict(P=[(842,680),(808,658),(775,634),(745,612),(715,590),(690,575)],half=39,fv=1.35,ends=(8,60),fade=26),dict(P=[(886,722),(905,741),(926,757),(957,785),(987,812),(1010,832)],half=39,fv=1.35,ends=(8,60),fade=26)],
'garnet-cable-cuff':[dict(P=[(748,824),(768,843),(788,861),(806,876),(818,892)],half=24,fv=.8,ends=(-14,30),fade=14)]}
def make(h):
    b0=f'q/o-before18/{h}.png'; os.makedirs('q/o-before18',exist_ok=True)
    if not os.path.exists(b0): cv2.imwrite(b0,cv2.imread(f'w1/o/{h}.png',-1))
    A=cv2.imread(b0,-1)
    for s in S[h]:
        a=A[...,3:].astype(np.float32)/255; I=np.dstack([A[...,:3],A[...,3]]).astype(np.float32); hh,ww=I.shape[:2]; b=Line(s['P'],s['half']*Z,Z=Z); H=s['half']*Z*1.; fv=s['fv']; new=H*fv; far=max(2.3*H,2.0*new)
        P=np.array(s['P']); m=int(3.2*s['half']*max(1,fv)); x0,y0=np.maximum(0,P.min(0).astype(int)-m); x1,y1=np.minimum([ww,hh],P.max(0).astype(int)+m); z=3
        X,Y=np.meshgrid((np.arange((x1-x0)*z)+.5)/z-.5+x0,(np.arange((y1-y0)*z)+.5)/z-.5+y0); u,v=b.uv(X*Z,Y*Z); av=np.abs(v); g=np.where(av<new,av/fv,H+(av-new)*(far-H)/(far-new)); g=np.where(av>far,av,g)
        lo,hi=b.from_-s['ends'][0]*Z,b.to+s['ends'][1]*Z; fd=s.get('fade',12)*Z; k=np.clip(1-np.maximum(np.maximum(lo-u,u-hi),0)/fd,0,1); k=k*k*(3-2*k); vs=np.sign(v)*(g*k+av*(1-k)); xr,yr=b.xy(u,v)
        get=lambda T,U,V: (lambda q: cv2.remap(T,((q[0]+X*Z-xr)/Z).astype(np.float32),((q[1]+Y*Z-yr)/Z).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE))(b.xy(U,V))
        O=get(I,u,vs)
        if 'turns' in s:   # the right part closes up towards its own end, the left part towards its own, and where they meet the stones fall together
            uL,uR=b.from_,b.to; jump=s['turns']*s['pitch']*Z; fu=1/(1+jump/(uR-uL)); r=lambda q: uR+(q-uR)/fu; l=lambda q: uL+(q-uL)/fu
            # where on the band the two fit best, and by how much exactly: for each row of stones by itself
            def fit(side):
                best=None; gu=np.arange(-26*Z,26*Z+1,2.)
                for uj in np.arange(b.from_*.35,b.to*.45,6.):
                    for dj in np.arange(-13*Z,13*Z+1,1.5):
                        U,V=np.meshgrid(gu,np.arange(5*Z,H*.98,4.)*side); e=[(lambda q: cv2.remap(I[...,:3],(q[0]/Z).astype(np.float32),(q[1]/Z).astype(np.float32),cv2.INTER_LINEAR))(b.xy(w,V)) for w in (r(uj)+U+dj/2,l(uj)+U-dj/2)]; c=np.corrcoef(e[0].ravel(),e[1].ravel())[0,1]
                        if best is None or c>best[0]: best=(c,uj,dj)
                print(h,'row',side,'fits',round(best[0],3),'at',round(best[1]/Z),'shift',round(best[2]/Z,1),'fu',round(fu,3)); return best
            F=[fit(-1),fit(1)]; m_=np.clip(v/(8*Z)+.5,0,1); w=90*Z
            # each row is joined where its own stones meet: the place where both halves are most alike along the cut
            def cut(side):
                _,uj,dj=F[side>0]
                q=[]
                for x in np.arange(uj-20*Z,uj+20*Z,1.):
                    U,V=np.meshgrid(np.arange(-3*Z,3*Z+1,2.),np.arange(4*Z,H*.97,2.)*side); sh=lambda f_: cv2.remap(I[...,:3],(f_[0]/Z).astype(np.float32),(f_[1]/Z).astype(np.float32),cv2.INTER_LINEAR)
                    A1,A2=sh(b.xy(r(x)+U+dj/2,V)),sh(b.xy(l(x)+U-dj/2,V)); q.append((np.abs(A1-A2).mean(),x))
                print('   row',side,min(q)); return min(q)[1]
            c0,c1=cut(-1),cut(1); uc=c0*(1-m_)+c1*m_; dj=F[0][2]*(1-m_)+F[1][2]*m_; dR=dj/2*np.clip(1-(u-uc)/w,0,1); dL=dj/2*np.clip(1-(uc-u)/w,0,1)
            Rr,Ll=get(I,r(u)+dR,vs),get(I,l(u)-dL,vs); t=np.clip((u-uc)/(3*Z)+.5,0,1)[...,None]; B=Ll*(1-t)+Rr*t; lim=np.where(v>0,np.interp(u/Z,*zip(*s['low']))*Z,new*1.03) if 'low' in s else new*1.03; on=np.clip((lim-av)/(new*.06),0,1)*k; on=on[...,None]; O=O*(1-on)+B*on
        O=cv2.resize(O,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).clip(0,255).round().astype(np.uint8); A=A.copy(); A[y0:y1,x0:x1]=O
    cv2.imwrite(f'w1/o/{h}.png',A); return cv2.imread(b0,-1),A
V=[]
for h in sys.argv[1:] or S:
    a,b=make(h); P=np.vstack([s['P'] for s in S[h]]); m=60; x0,y0=np.maximum(0,P.min(0).astype(int)-m); x1,y1=P.max(0).astype(int)+m
    for A in (a,b):
        al=A[...,3:]/255.; I=(A[...,:3]*al+np.array([225,228,232])*(1-al)).astype(np.uint8)[y0:y1,x0:x1]; s=620/max(I.shape[:2]); I=cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); J=np.full((620,620,3),255,np.uint8); J[:I.shape[0],:I.shape[1]]=I; V.append(J)
cv2.imwrite('q/narrow.jpg',np.vstack([np.hstack(V[i:i+2]) for i in range(0,len(V),2)]),[1,92])
