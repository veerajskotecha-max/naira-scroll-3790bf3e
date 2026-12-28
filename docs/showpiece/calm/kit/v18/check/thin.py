"""Thin or small parts of a piece that the shop's photo has and the white picture does not (a post, a prong, a link).  PYTHONPATH=py python3 q/thin.py <part> <of> [handles] -> q/thin/r<part>.json, q/thin/<handle>~<n>-<role>.jpg"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,pic
from cmp import refs,feat,match,L
cv2.setNumThreads(1); os.makedirs('q/thin',exist_ok=True); part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
el=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); g=lambda I,s: cv2.GaussianBlur(I,(0,0),s)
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
        V=cv2.warpAffine(X,A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255; inside=cv2.warpAffine(np.full(X.shape[:2],255,np.uint8),A,(W,H))>250; inside=cv2.erode(inside.astype(np.uint8),np.ones((9,9),np.uint8))>0
        piece=cv2.morphologyEx((K.min(2)<226).astype(np.uint8),cv2.MORPH_OPEN,el(3)); near=cv2.dilate(piece,el(141))>0; bare=(cv2.dilate((K.min(2)<236).astype(np.uint8),el(7))==0); w=bare.astype(np.float32)
        # the ground round every point: the median-like mean of what is bare, twice, the second time without what stands out
        V1=g(V,.8); G=g(V*w[...,None],14)/(g(w,14)[...,None]+1e-3)
        for _ in range(2):
            d=np.abs(V1/np.maximum(G,.05)-1).max(2); w2=w*(d<.06); G=g(V*w2[...,None],16)/(g(w2,16)[...,None]+1e-3); ok=g(w2,16)>.03
        R=V1/np.maximum(G,.05); tint=R[...,2]-R[...,0]; dark=1-R.mean(2); fine=np.abs(V1-g(V1,5)).max(2)
        # only what is narrow and sharp: the shade beside the piece is wide and soft
        th=lambda I,n: I-cv2.morphologyEx(I,cv2.MORPH_OPEN,el(n))
        gx=np.max([np.hypot(cv2.Sobel(V1[...,c],cv2.CV_32F,1,0,ksize=3),cv2.Sobel(V1[...,c],cv2.CV_32F,0,1,ksize=3))/8 for c in range(3)],0); edge=cv2.dilate(gx,el(9))
        gold=(th(tint,27)>.06)&(edge>.022); other=(th(dark,27)>.075)&(edge>.032)
        for name,m in (('gold',gold),('fine',other)):
            m=m&bare&inside&near&ok; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,el(5)); c,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); P=[]
            for i in range(1,c):
                if st[i,4]<55 or max(st[i,2],st[i,3])<14: continue
                P.append([int(v) for v in st[i,:5]]+[round(float((tint if name=='gold' else fine)[lab==i].mean()),3)])
            if P: J.append(dict(h=h,n=n,role=role,say=say,src=src,photo=b[2],what=name,sum=sum(a[4] for a in P),big=max(a[4] for a in P),P=sorted(P,key=lambda a:-a[4])[:12]))
            if P:
                Y=(V*255).clip(0,255).astype(np.uint8).copy(); Z=K.copy()
                for a in P[:40]:
                    for D in (Y,Z): cv2.rectangle(D,(a[0]-5,a[1]-5),(a[0]+a[2]+5,a[1]+a[3]+5),(0,0,255) if name=='gold' else (255,60,0),2)
                cv2.imwrite(f'q/thin/{h}~{n}-{role}-{name}.jpg',np.hstack([Y,Z]),[1,82])
json.dump(J,open(f'q/thin/r{part}.json','w'))
