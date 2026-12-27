"""the jewel itself in each picture of her: r25/v/<h>-<k>-m.png (k: t try-on, s strip, n a nearer crop).  PYTHONPATH=py python3 r25/vmask.py [handles]"""
import json,cv2,numpy as np,sys; sys.path[:0]=['../models','r25']
import sam
from vcut import H,M,C,T,cut
from vpoints import G
def info(h,k):
    her={**C.get(h,{}).get('her',{}),**M[h].get('her',{})}
    if k!='t': return her['fx'],her['fy']
    a=T[h].get('arm'); return a['at'] if a else (.5,.5)
def flat(I):
    al=(I[...,3]/255.) if I.shape[2]==4 else np.ones(I.shape[:2]); return (I[...,:3]*al[...,None]+255*(1-al[...,None])).astype(np.uint8),al
sig=lambda m: 1/(1+np.exp(-np.clip(m,-30,30)))
def small(e,q,l,box=None,most=.05):
    """the surest of its three answers that is not half of her"""
    best=None
    for i in range(3):
        m,iou=sam.mask(e,q,l,box=box,pick=i); m=sig(m); n=(m>.5).mean()
        if n<most and n>1e-5 and (best is None or iou[i]>best[0]): best=(iou[i],m)
    return best[1] if best else 0
def go(h,k):
    B,al=flat(cv2.imread(f'r25/v/{h}-{k}.png',-1)); HH,W=B.shape[:2]
    if k=='t' and T[h].get('lobe'): return B,al.astype(np.float32)
    x,y=info(h,k); r=.17*max(HH,W); g=G.get(f'{h}-{k}',dict(crop=[[(.5,.5)]])); e=sam.embed(f'v-{h}-{k}',B); at=lambda u,v:(x+(u-.5)*2*r/W,y+(v-.5)*2*r/HH); m=np.zeros((HH,W),np.float32)
    for q in [[at(*p) for p in l] for l in g.get('crop',[])]+g.get('abs',[]): m=np.maximum(m,small(e,q,[1]*len(q),most=g.get('most',.12)))
    for a,b,c,d in g.get('cropbox',[]): m=np.maximum(m,small(e,[],[],box=(*at(a,b),*at(c,d)),most=.02))
    L=cv2.cvtColor(B.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    for a,b,c,d in [(*at(a,b),*at(c,d)) for a,b,c,d in g.get('gate',[])]+g.get('agate',[]):
        z=np.zeros((HH,W),np.float32); z[max(0,int(b*HH)):int(d*HH),max(0,int(a*W)):int(c*W)]=1; s=max(HH,W)/60; bg=cv2.medianBlur(B,2*int(s)+1); bg=cv2.cvtColor(bg.astype(np.float32)/255,cv2.COLOR_BGR2LAB); D=L-bg; dd=np.linalg.norm(D*[.7,1,1],axis=2); hue=np.degrees(np.arctan2(L[...,2],L[...,1])); m=np.maximum(m,z*(al>.5)*np.clip((dd-6)/6,0,1)*np.clip((hue-58)/8,0,1))
    # a fine chain lies on her skin: along its line, what is not skin
    for pts,half in g.get('line',[]):
        z=np.zeros((HH*4,W*4),np.uint8); cv2.polylines(z,[np.round(np.array(pts)*4).astype(np.int32)],False,255,int(half*8),cv2.LINE_AA); z=cv2.resize(z,(W,HH),interpolation=cv2.INTER_AREA)/255.
        bg=cv2.cvtColor(cv2.medianBlur(B,25).astype(np.float32)/255,cv2.COLOR_BGR2LAB); dd=np.linalg.norm((L-bg)*[.8,1,1],axis=2); m=np.maximum(m,(z*np.clip(cv2.GaussianBlur(cv2.dilate(dd.astype(np.float32),np.ones((2,2))),(0,0),.7)/7,0,1)).astype(np.float32))
    return B,al,m
def do(h,k):
    r=go(h,k); B=r[0]; m=r[-1]*(r[1]>.02); cv2.imwrite(f'r25/v/{h}-{k}-m.png',(m*255).astype(np.uint8)); x,y=info(h,k); HH,W=B.shape[:2]; r=int(max(HH,W)*(.17 if k=='s' or T[h].get('arm') else .52)); 
    if h.startswith('kiss') and k=='s': x,y=.55,.62
    cx,cy=int(x*W),int(y*HH); G_=cv2.copyMakeBorder(B,r,r,r,r,cv2.BORDER_CONSTANT,value=(255,)*3)[cy:cy+2*r,cx:cx+2*r]; mm=cv2.copyMakeBorder(m.astype(np.float32),r,r,r,r,cv2.BORDER_CONSTANT)[cy:cy+2*r,cx:cx+2*r,None]; O=(G_*(1-mm*.75)+np.array([255,0,255])*mm*.75).astype(np.uint8); G_,O=[cv2.resize(z,(230,230),interpolation=cv2.INTER_AREA) for z in(G_,O)]; K=np.hstack([G_,O]); cv2.putText(K,f'{h[:22]}-{k}',(3,12),0,.4,(0,0,220),1,16); return K
if __name__=='__main__':
    I=cut(C['kiss-knot-bangle']['her']['near']); cv2.imwrite('r25/v/kiss-knot-bangle-n.png',I); V=[]
    for h in sys.argv[1:] or H:
        for k in 'ts'+('n' if h=='kiss-knot-bangle' else ''): V.append(do(h,k))
    while len(V)%5: V.append(np.full_like(V[0],255))
    cv2.imwrite('q/vmask.jpg',np.vstack([np.hstack(V[i:i+5]) for i in range(0,len(V),5)]),[1,88])
