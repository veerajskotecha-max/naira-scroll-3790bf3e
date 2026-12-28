"""Where a white picture no longer shows what the shop's photo shows inside the piece (eaten stones, painted-over parts).  PYTHONPATH=py python3 q/inner.py <part> <of> [handles] -> q/inner/r<part>.json, q/inner/<handle>~<n>-<role>.jpg with the places marked"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,pic
from cmp import refs,feat,match,L
cv2.setNumThreads(1); os.makedirs('q/inner',exist_ok=True); part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
B=lambda I,n=13: cv2.blur(I,(n,n))
el=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
for p in Q:
    q=merged(p); h=q['handle']; O={}
    for x in L.get(h,[]):
        f='../ref/'+x['file']
        if 'packag' in x['name'].lower() or 'size guide' in (x.get('alt') or '').lower() or not os.path.exists(f): continue
        I=cv2.imread(f)
        if I is not None: O[x['i']]=(I,feat(I))
    for n,(role,say,src) in enumerate(refs(q)):
        try: T=pic(src)
        except Exception: continue
        t=feat(T); b=max(((*match(t,o[1]),i) for i,o in O.items()),key=lambda v:v[0],default=(0,None,None))
        if b[1] is None or b[0]<10: J.append(dict(h=h,n=n,role=role,say=say,src=src,no=1)); continue
        s=min(1.,900/T.shape[1]); K=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else T; H,W=K.shape[:2]; A=b[1].copy()*s; k=float(np.hypot(A[0,0],A[1,0])); X=O[b[2]][0]
        if k<1: X=cv2.GaussianBlur(X,(0,0),max(.01,.45/k))
        V=cv2.warpAffine(X,A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); inside=cv2.warpAffine(np.full(O[b[2]][0].shape[:2],255,np.uint8),A,(W,H))>250; inside=cv2.erode(inside.astype(np.uint8),np.ones((13,13),np.uint8))>0
        v,a=[cv2.GaussianBlur(cv2.cvtColor(I,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.0) for I in (V,K)]; mv,ma=B(v),B(a); sv,sa=[np.sqrt(np.maximum(B(I*I)-m*m,0)) for I,m in ((v,mv),(a,ma))]; ncc=(B(v*a)-mv*ma)/(sv*sa+6)
        piece=cv2.morphologyEx((K.min(2)<222).astype(np.uint8),cv2.MORPH_OPEN,el(3)); reg=cv2.erode(cv2.morphologyEx(cv2.copyMakeBorder(piece,40,40,40,40,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,el(37))[40:-40,40:-40],el(5))>0
        bad=reg&inside&(sv>8)&((ncc<.38)|(sa<.3*sv)); bad=cv2.morphologyEx(bad.astype(np.uint8),cv2.MORPH_OPEN,el(7)); c,lab,st,_=cv2.connectedComponentsWithStats(bad,connectivity=8); big=int(st[1:,4].max()) if c>1 else 0; tot=int(bad.sum()); ar=max(1,int(piece.sum()))
        # the whole piece's own likeness: the middle of the textured places
        tx=reg&inside&(sv>8)&(piece>0); mid=round(float(np.median(ncc[tx])),2) if tx.sum()>200 else None
        J.append(dict(h=h,n=n,role=role,say=say,src=src,photo=b[2],tot=tot,big=big,rel=round(100*tot/ar,2),mid=mid))
        if tot>60:
            Y=K.copy(); co,_=cv2.findContours(bad,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(Y,co,-1,(0,0,255),2); cv2.imwrite(f'q/inner/{h}~{n}-{role}.jpg',np.hstack([V,Y]),[1,86])
json.dump(J,open(f'q/inner/r{part}.json' if not only else 'q/inner/only.json','w')); print(part,len(J))
