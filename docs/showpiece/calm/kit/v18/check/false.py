"""Edges in a white picture that the shop's photo does not have there (a shadow cut off hard, a rest of the ground).  PYTHONPATH=py python3 q/false.py <part> <of> [handles] -> q/false/r<part>.json and q/false/<handle>~<n>-<role>.jpg with the places marked"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,pic
from cmp import refs,feat,match,L
cv2.setNumThreads(1); os.makedirs('q/false',exist_ok=True); part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
def grad(I,s=1.1):
    g=cv2.GaussianBlur(I.astype(np.float32),(0,0),s); return np.max([np.hypot(cv2.Sobel(g[...,c],cv2.CV_32F,1,0,ksize=3),cv2.Sobel(g[...,c],cv2.CV_32F,0,1,ksize=3))/8 for c in range(3)],0)
for p in Q:
    q=merged(p); h=q['handle']; O={}
    for x in L.get(h,[]):
        f='../ref/'+x['file']
        if 'packag' in x['name'].lower() or 'size guide' in (x.get('alt') or '').lower() or not os.path.exists(f): continue
        I=cv2.imread(f)
        if I is not None: O[x['i']]=(I,feat(I))
    for n,(role,say,src) in enumerate(refs(q)):
        try: T=pic(src)
        except Exception as e: continue
        t=feat(T); b=max(((*match(t,o[1]),i) for i,o in O.items()),key=lambda v:v[0],default=(0,None,None))
        if b[1] is None or b[0]<10: J.append(dict(h=h,n=n,role=role,say=say,src=src,no=1)); continue
        s=min(1.,900/T.shape[1]); K=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else T; H,W=K.shape[:2]; A=b[1].copy()*s; k=float(np.hypot(A[0,0],A[1,0])); X=O[b[2]][0]
        if k<1: X=cv2.GaussianBlur(X,(0,0),max(.01,.45/k))
        V=cv2.warpAffine(X,A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); inside=cv2.warpAffine(np.full(O[b[2]][0].shape[:2],255,np.uint8),A,(W,H))>250; inside=cv2.erode(inside.astype(np.uint8),np.ones((13,13),np.uint8))>0
        gk=grad(K); gv=cv2.dilate(grad(V),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); white=cv2.dilate((K.min(2)>=243).astype(np.uint8),np.ones((7,7),np.uint8))>0
        bad=(gk>3.2)&(gv<1.9)&(gk>2.4*gv)&white&inside; bad=bad.astype(np.uint8); c,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(bad,np.ones((3,3),np.uint8)),connectivity=8); keep=np.zeros_like(bad); tot=0; big=0
        for i in range(1,c):
            a=int(bad[lab==i].sum()) if st[i,4]>25 else 0
            if a>=14: keep[lab==i]=1; tot+=a; big=max(big,a)
        piece=max(1,(K.min(2)<215).sum()); J.append(dict(h=h,n=n,role=role,say=say,src=src,photo=b[2],false=tot,big=big,rel=round(tot/piece**.5,2)))
        if tot: Y=K.copy(); Y[(keep>0)&(bad>0)]=(0,0,255); cv2.imwrite(f'q/false/{h}~{n}-{role}.jpg',np.hstack([V,Y]),[1,86])
json.dump(J,open(f'q/false/r{part}.json' if not only else 'q/false/only.json','w')); print(part,len(J))
