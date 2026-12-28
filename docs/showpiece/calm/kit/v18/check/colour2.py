"""How far the colours of each white picture are from the shop's photo under white light (the photo divided by its own ground).  PYTHONPATH=py python3 q/colour.py <part> <of> [handles] -> q/colour/r<part>.json"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,pic
from cmp import refs,feat,match,L
cv2.setNumThreads(1); os.makedirs('q/colour',exist_ok=True); part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
el=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); lab=lambda I: cv2.cvtColor(I.astype(np.float32),cv2.COLOR_BGR2LAB)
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
        if b[1] is None or b[0]<10: J.append(dict(h=h,n=n,role=role,say=say,no=1)); continue
        s=min(1.,900/T.shape[1]); K=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else T; H,W=K.shape[:2]; A=b[1].copy()*s; V=cv2.warpAffine(O[b[2]][0],A,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
        piece=(K.min(2)<228).astype(np.uint8); piece=cv2.morphologyEx(piece,cv2.MORPH_OPEN,el(5)); ring=(cv2.dilate(piece,el(91))>0)&(cv2.dilate(piece,el(25))==0); g=V[ring].astype(np.float32)
        if len(g)<300: continue
        l=g.mean(1); g=np.median(g[l>=np.percentile(l,55)],0); X=np.clip(V.astype(np.float32)/g,0,1.02); a,k=lab(np.clip(X,0,1)),lab(K.astype(np.float32)/255); m=cv2.erode(piece,el(7))>0
        def st(mm): 
            if mm.sum()<250: return None
            d=(k-a)[mm]; return [round(float(v),1) for v in np.median(d,0)]+[int(mm.sum())]
        ca,ck=np.hypot(a[...,1],a[...,2]),np.hypot(k[...,1],k[...,2]); ha=np.degrees(np.arctan2(a[...,2],a[...,1])); hk=np.degrees(np.arctan2(k[...,2],k[...,1])); gold=m&(ha>55)&(ha<110)&(ca>18)&(a[...,0]>25)&(a[...,0]<92); grey=m&(ca<9)&(a[...,0]>20)&(a[...,0]<92); col=m&(ca>16)&~((ha>50)&(ha<115))
        r=lab(V.astype(np.float32)/255)
        def far(mm):
            if mm.sum()<250: return None
            P=np.array([np.median(z[mm],0) for z in (r,a,k)]); d=P[1,1:]-P[0,1:]; t=float(np.clip(((P[2,1:]-P[0,1:])@d)/max(d@d,1e-3),0,1)); w=P[2,1:]-(P[0,1:]+t*d); return [round(float(np.hypot(*w)),1)]+[round(float(v),1) for v in w]+[int(mm.sum())]+[[round(float(v)) for v in p] for p in P]
        J.append(dict(fgold=far(gold),fgrey=far(grey),fcol=far(col),h=h,n=n,role=role,say=say,gold=st(gold),ga=round(float(np.median(hk[gold])),1) if gold.sum()>250 else None,gv=round(float(np.median(ha[gold])),1) if gold.sum()>250 else None,grey=st(grey),col=st(col),kl=round(float(np.median(k[...,0][gold])),1) if gold.sum()>250 else None))
json.dump(J,open(f'q/colour/s{part}.json' if not only else 'q/colour/only.json','w')); print(part,len(J))
