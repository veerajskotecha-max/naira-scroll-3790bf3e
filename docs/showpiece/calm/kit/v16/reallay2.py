"""the shop's own stones of each colour, laid along the band she wears in the try-on.  PYTHONPATH=py:r25:q:../models python3 r25/reallay2.py -> r25/v/out/<handle>~<Colour>-t.png"""
import cv2,numpy as np,sys; sys.path[:0]=['r25','q','../models']
from strip import *; from tstrip import target; from reallay import fill
CT=[0,3.6,7.6,11.6,16.6,21.8,27.5,33,38.7,44.8,50.8,57,63.2,69.8,76,82,88,93,97,100]; CS={1:(2.8,9.3),2:(9.5,17),3:(17,26),4:(26,35),5:(35,45),6:(45,54.5),7:(54.5,64.3),8:(64.3,74.5),9:(74.5,84.5),10:(84.5,92.5),11:(92.5,100)}; SEQ=[1,3,-4,-3,4,5,3,2,4,-5,-4,5,6,7,-6,8,9,10,11]
def cells(s):
    s=np.clip(s*100,0,99.999); i=np.clip(np.searchsorted(CT,s,side='right')-1,0,18); t0=np.array(CT)[i]; t1=np.array(CT)[i+1]; f=(s-t0)/(t1-t0); q=np.array(SEQ)[i]; a=np.array([0]+[CS[k][0] for k in range(1,12)],float)[np.abs(q)]; b=np.array([0]+[CS[k][1] for k in range(1,12)],float)[np.abs(q)]; return (np.where(q>0,a+(b-a)*f,b-(b-a)*f))/100
run=lambda a,b,e=.10:(lambda s:a+(b-a)*(s+e*np.sin(2*np.pi*s)/(2*np.pi)*-1*-1*0+0*s))
ease=lambda a,b,e:(lambda s:a+(b-a)*(np.interp(s,[0,.07,.9,1],[0,.07+e*.4,.9-e*.2,1])))
JOB=[('aquarelle-riviere-bracelet','Lavender','lavender',cells,1.0,None),('aquarelle-riviere-bracelet','White','white',cells,1.0,None),('aquarelle-riviere-bracelet','Pink','pink',cells,1.0,None),
 ('baguette-tennis-bracelet','Emerald','emerald-n',ease(.335,.665,.03),1.0,.72),('baguette-tennis-bracelet','Crystal','crystal-n',ease(.30,.63,.03),1.0,.80),
 ('baguette-tennis-necklace','Ruby','ruby-n',lambda s:.012+.976*s,1.0,None),('baguette-tennis-necklace','Emerald','emerald-n',lambda s:.012+.976*s,1.0,None)]
def longer(P,hw,m,bent):
    """the line carried on to the very tips of the band"""
    H,W=m.shape
    for end in(0,1):
        Q=P if end else P[::-1]; w=hw if end else hw[::-1]; step=np.hypot(*(Q[-40]-Q[-1]))/39; d1=Q[-1]-Q[-30]; d0=Q[-30]-Q[-59]; a1,a0=np.arctan2(d1[1],d1[0]),np.arctan2(d0[1],d0[0]); turn=(((a1-a0)+np.pi)%(2*np.pi)-np.pi)/29*(1 if bent else 0); a=a1+turn*15; X=[Q[-1]]; last=0
        for i in range(int(3.2*np.median(hw)/step)):
            a+=turn; X.append(X[-1]+step*np.array([np.cos(a),np.sin(a)])); n=np.array([-np.sin(a),np.cos(a)]); hit=0
            for v in(-.6,-.3,0,.3,.6):
                x,y=np.round(X[-1]+n*v*w[-1]).astype(int); hit+=0<=x<W and 0<=y<H and m[y,x]>.4
            if hit>=1: last=i+1
        Q=np.vstack([Q,X[1:last+1]]) if last else Q; w=np.r_[w,np.full(last,w[-1])]; P,hw=(Q,w) if end else (Q[::-1],w[::-1])
    q,_=resample(P,400); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; return q,np.interp(np.linspace(0,d[-1],400),d,hw)
def lay(h,say,src,f,gain,dark):
    T,m,P,hw=target(h); I,M,p,w=source(src); a=T[...,3].astype(np.float32)/255; X=T[...,:3].astype(np.float32); hw=np.minimum(hw,np.median(hw)*1.12); P,hw=longer(P,hw,m,'necklace' in h); s,v,L=place(m.shape,P,hw)
    u=f(s); Q,l=resample(p,3000); N=normals(np.stack([g1(Q[:,k],24,mode='nearest') for k in(0,1)],1)); W=np.interp(np.linspace(0,1,3000),np.linspace(0,1,len(w)),w); k=np.median(w)/np.median(hw); J=cv2.GaussianBlur(I.astype(np.float32),(0,0),.42*k) if k>1.05 else I.astype(np.float32)
    ok=(s>=0)&(np.abs(v)<1.5); vv=np.clip(v[ok],-.985,.985); i=np.clip(u[ok]*2999,0,2999); i0=i.astype(int); C=Q[i0]+N[i0]*(vv*W[i0])[:,None]; O=X.copy(); R=np.stack([mc(J[...,c],[C[:,1],C[:,0]],order=3,mode='nearest') for c in range(3)],1); O[ok]=R
    O=np.clip(O*gain,0,255); O=np.clip(O+.35*(O-cv2.GaussianBlur(O,(0,0),1.1))*ok[...,None],0,255)
    if dark: O*=np.interp(s,[0,.05,.8,1],[.9,1,1,dark])[...,None]**np.float32([1.05,1,.95])
    A=(np.clip((m-.12)/.6,0,1)*np.clip((1.09-np.abs(v))/.08,0,1)).astype(np.float32); A=np.maximum(A,(ok&(np.abs(v)<.8)&(a>.5)).astype(np.float32)); A=cv2.GaussianBlur(A,(0,0),.55); hole=((m>.3)&(np.abs(v)<1.02)).astype(np.uint8)
    # past the edge of her arm there is only the band: there nothing of the old colour may be left
    r=int(np.median(hw)*2.4); pad=cv2.copyMakeBorder((a>.5).astype(np.uint8),r*2,r*2,r*2,r*2,cv2.BORDER_REPLICATE); arm=cv2.morphologyEx(pad,cv2.MORPH_OPEN,disk(r))[2*r:-2*r,2*r:-2*r]; past=cv2.GaussianBlur(((arm<1)&(np.abs(v)<1.6)).astype(np.float32),(0,0),.7) if 'necklace' not in h else 0*a
    B=X if 'necklace' in h else fill(X,cv2.dilate(hole,disk(1)),1); A=np.maximum(A,past)
    if 'necklace' in h: B=X
    G=B*(1-A[...,None])+O*A[...,None]; o=np.dstack([G.clip(0,255),a*255]).round().astype(np.uint8); cv2.imwrite(f'r25/v/out/{h}~{say}-t.png',o); return T,o
if __name__=='__main__':
    from zoom28 import jew; V=[]
    for j in JOB:
        if sys.argv[1:] and j[0] not in sys.argv[1:]: continue
        T,o=lay(*j); z=jew(j[0],620,430,.08); K=np.hstack([z(T),z(o)]); cv2.putText(K,j[0]+' '+j[1],(5,16),0,.5,(0,0,220),1,16); V.append(K)
    if len(V)%2: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/reallay2.jpg',np.vstack([np.hstack(V[i:i+2]) for i in range(0,len(V),2)]),[1,90])
