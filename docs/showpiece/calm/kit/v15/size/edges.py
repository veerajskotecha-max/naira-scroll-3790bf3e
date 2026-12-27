"""Her arm's outline, held to the photographed edge: from the outline in use, up to 36 dots inwards and 10 outwards, the smoothest course along the strongest edge. The bracelet's own ends stay.
   PYTHONPATH=py:w1:. python3 r23/edges.py [handles]   w1/a -> w1/a2"""
import sys; sys.path[:0]=['w1','py','.']
import json,cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
from look import src,AT,X,R
from arm import G
GR=json.load(open('w1/g/at.json')); T=json.load(open('app3/src/tryon.json'))
# where the piece leaves her arm, on the photograph every arm of a group comes from
ENDS={'amethyst-riviere-bracelet':[(410,660),(665,795)],'amethyst-riviere-classique-bracelet':[(405,770),(535,935)],'baroque-shell-bracelet':[(415,870),(610,1010)],'duo-link-bracelet':[(437,650),(625,805)],'pearl-reverie-bracelet':[(385,700),(665,835)],'bold-nocturne-bracelet':[(390,700),(580,860)],
 'amethyst-carre-bracelet':[(476,668),(718,827)],'amethyst-filament-bracelet-silver':[(410,684),(679,849)],'north-star-bangle':[(357,772),(572,881)],'pear-point-open-cuff':[(513,745),(671,866)],'baroque-bloom-cuff':[(346,772),(588,857)],'bougainvillea-vine-bracelet':[(313,763),(506,949),(478,1001)],
 'clover-garland-bracelet':[(389,812),(583,924)],'ribbon-bead-bracelet':[(381,842),(587,963)],'midnight-riviere-bracelet':[(425,728),(604,825),(580,890)],'orb-cable-cuff':[(405,766),(556,891)],'nazar-cable-bangle':[(395,728),(569,873)],'torsade-pearl-cuff':[(825,791),(652,940)],'silk-mesh-cuff':[(447,773),(638,878)],'petite-riviere-bracelet':[(376,608),(683,806)]}
RB={'sorbet-riviere-bracelet':70,'bold-nocturne-bracelet':52,'amethyst-riviere-bracelet':62,'silk-mesh-cuff':52,'amethyst-carre-bracelet':40,'north-star-bangle':40,'bougainvillea-vine-bracelet':44}; TH={}
LIGHT={h:42 for h in('riviere-classique-bracelet','marquise-station-bracelet','baroque-shell-bracelet','bold-nocturne-bracelet','pink-riviere-classique-bracelet')}      # a shadow is not the piece
ENDS2={'sorbet-riviere-bracelet':[(410,684),(668,850)]}
OUT={'duo-link-bracelet':[(613,813),(660,800),(660,880),(607,880)],'pearl-reverie-bracelet':[(646,860),(720,838),(720,1010),(640,1010)]}      # the loose end of a chain, cut off by the old outline anyway
def lead(h): return G.get(h,h)
def run(h,far=9.,IN=36,OT=10):
    I=src(h); O=cv2.imread(f"../stones/all/{h}__{R[h]['h']}.jpg"); H,W=I.shape[:2]; O=cv2.resize(O,(W,H)) if O.shape!=I.shape else O; a=cv2.imread(f'w1/a/{h}.png',0); at=X.get(h,{}).get('at') or AT[f"{h}:{R[h]['h']}"][:2]; K=np.array([at[0]*W,at[1]*H]); z=43.; E=ENDS2.get(h) or ENDS[lead(h)]
    c=max(cv2.findContours((a>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0,:].astype(float); n=len(c); r=np.hypot(*(c-K).T)/z; edge=(c[:,0]<3)|(c[:,1]<3)|(c[:,0]>W-4)|(c[:,1]>H-4); use=(r<far)&~edge; L=[]
    lab=[cv2.GaussianBlur(cv2.cvtColor(v.astype(np.float32)/255,cv2.COLOR_BGR2LAB),(0,0),1.3) for v in (I,O)]
    i0=int(np.argmin(use)); idx=np.roll(np.arange(n),-i0); runs=[]; q=[]
    for i in idx:
        if use[i]: q.append(i)
        elif q: runs.append(q); q=[]
    if q: runs.append(q)
    poly=c.copy().tolist(); new={}
    for q in runs:
        if len(q)<60: continue
        c1=c[q].copy()
        for e in E:                                                    # where the piece hides her edge the outline runs straight on
            on=np.where(np.hypot(*(c1-np.array(e)).T)<RB.get(h,RB.get(lead(h),36)))[0]
            if len(on)>4: lo,hi=max(0,on[0]-3),min(len(q)-1,on[-1]+3); c1[lo:hi+1]=np.linspace(c1[lo],c1[hi],hi-lo+1)
        s=np.stack([g1(c1[:,k],16,mode='nearest') for k in(0,1)],1); t=np.gradient(g1(s,8,axis=0,mode='nearest'),axis=0); t/=np.maximum(np.hypot(*t.T),1e-6)[:,None]; nn=np.stack([t[:,1],-t[:,0]],1); y,x=(s+nn*6).round().astype(int).clip(0,[W-1,H-1]).T[::-1]; 
        if (a[y,x]>127).mean()>.5: nn=-nn                              # nn looks out of the arm
        D=np.arange(-IN,OT+1.); P=s[:,None]+nn[:,None]*D[None,:,None]; dn=2.; S=0
        for v in lab:
            f=lambda Q:cv2.remap(v,Q[...,0].astype(np.float32),Q[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); S=np.maximum(S,np.linalg.norm(f(P+nn[:,None]*dn)-f(P-nn[:,None]*dn),axis=2))
        S=cv2.GaussianBlur(S,(1,13),0); S=np.minimum(S,26); near=np.min([np.hypot(*(s-np.array(e)).T) for e in E],0); w=np.clip((near-24)/14,0,1)[:,None]; cost=-S*w+.10*np.abs(D)[None]
        m,k=cost.shape; B=np.zeros((m,k),int); A=cost[0].copy(); pen=lambda d:0 if d==0 else 1.3 
        for i in range(1,m):
            o=np.stack([np.r_[np.inf,A[:-1]]+1.3,A,np.r_[A[1:],np.inf]+1.3]); j=o.argmin(0); B[i]=np.arange(k)+j-1; A=o.min(0)+cost[i]
        d=np.zeros(m,int); d[-1]=A.argmin()
        for i in range(m-1,0,-1): d[i-1]=B[i,d[i]]
        d=g1(D[d],7,mode='nearest'); e=np.clip(np.minimum(np.arange(m),np.arange(m)[::-1])/40,0,1); d=d*e; Q=s*e[:,None]+c1*(1-e[:,None])+nn*d[:,None]
        for i,p in zip(q,Q): new[i]=p
    Q=np.array([new.get(i,c[i]) for i in range(n)]); M=np.zeros((H*4,W*4),np.uint8); cv2.fillPoly(M,[np.round(Q*4+1.5).astype(np.int32)],255); m=cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; m=np.clip((cv2.GaussianBlur(m,(0,0),1.)-.38)/.5,0,1)
    yy,xx=np.mgrid[:H,:W]; near=np.min([np.hypot(xx-e[0],yy-e[1]) for e in E],0); done=np.zeros((H,W),np.uint8); cv2.polylines(done,[np.round(np.array([new[i] for i in q if i in new])).astype(np.int32) for q in runs if len(q)>=60],False,255,90); keep=np.clip((40-near)/4,0,1); old=a/255.
    # of what lies beside her arm only the piece itself is kept: whatever has none of the colours round about
    v=np.where(done>0,m,old); C=cv2.GaussianBlur(lab[0],(0,0),.6)
    for e in E:
        d=np.hypot(xx-e[0],yy-e[1]); r0=RB.get(h,RB.get(lead(h),36)); ring=(d>r0*.55)&(d<r0*2.6)&(v<.02)&(cv2.dilate((v>.5).astype(np.uint8),np.ones((9,9)))==0); p=C[ring][::3].astype(np.float32); 
        if len(p)<50: continue
        _,l,ce=cv2.kmeans(p,7,None,(3,30,.3),2,cv2.KMEANS_PP_CENTERS); sh=np.bincount(l.ravel(),minlength=7)/len(l); ce=ce[sh>.05]; far=np.min([np.linalg.norm(C-q,axis=2) for q in ce],0); pc=((far>TH.get(h,11))&(C[...,0]>LIGHT.get(h,0))&(d<r0-4)&(v<.6)&(cv2.dilate((old>.5).astype(np.uint8),np.ones((9,9)))>0)).astype(np.uint8); pc=cv2.morphologyEx(pc,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7))); pc=cv2.morphologyEx(pc,cv2.MORPH_OPEN,cv2.getStructuringElement(2,({'silk-mesh-cuff':17,'torsade-pearl-cuff':13}.get(h,3),)*2))
        nn_,ll,st,_=cv2.connectedComponentsWithStats(((pc>0)|(v>.5)).astype(np.uint8)); big=ll==1+np.argmax(st[1:,4]); v=np.maximum(v,cv2.GaussianBlur((pc>0).astype(np.float32)*big,(0,0),.9))
    if h in OUT: b=np.zeros((H,W),np.uint8); cv2.fillPoly(b,[np.array(OUT[h],np.int32)],255); v=np.minimum(v,np.maximum(1-cv2.GaussianBlur(b,(0,0),1.)/255.,m))
    cv2.imwrite(f'w1/a2/{h}.png',(v*255).round().astype(np.uint8)); return h
if __name__=='__main__':
    L=sys.argv[1:] or [h for h in T if 'arm' in T[h] and not T[h]['arm'].get('short') and h not in GR and lead(h) in ENDS and h not in('kiss-knot-bangle','emerald-carre-bracelet','petite-riviere-bracelet')]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as ex: print(len(list(ex.map(run,L))))

    # the six arms that borrow one photograph: below the wrist a wedge of her chest was in the outline
    W0=[(704,726),(690,740),(680,754),(672,767),(665,781),(657,796),(649,812),(640,827),(630,845)]
    if len(sys.argv)<2:
        for h in ('fine-tennis-bracelet','heartbead-bracelet','marquise-wheat-cuff','lumiere-oval-bracelet','triple-dawn-cuff','droplet-open-cuff','clover-chain-bracelet'):
            a=cv2.imread(f'w1/a/{h}.png',0).astype(np.float32); q=np.zeros((a.shape[0]*4,a.shape[1]*4),np.uint8); e=np.array(W0,float); t=np.linspace(0,1,len(e)); u=np.linspace(0,1,90); e=np.stack([g1(np.interp(u,t,e[:,k]),4,mode='nearest') for k in(0,1)],1); p=np.vstack([e,[(640,870),(740,860),(740,722)]]); cv2.fillPoly(q,[np.round(p*4).astype(np.int32)],255)
            q=cv2.GaussianBlur(cv2.resize(q,a.shape[::-1],interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),1.); cv2.imwrite(f'w1/a2/{h}.png',(a*(1-q)).round().astype(np.uint8))
