"""Rests of the photo's ground left in a white picture (beige in gaps and beside the piece) and false cold grey.  PYTHONPATH=py python3 q/rest.py <part> <of> [handles] -> q/rest/r<part>.json, q/rest/<handle>~<n>-<role>.jpg (photo, picture, places marked)"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,pic
from cmp import refs,feat,match,L
cv2.setNumThreads(1); os.makedirs('q/rest',exist_ok=True); part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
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
        V=cv2.warpAffine(X,A,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); inside=cv2.warpAffine(np.full(O[b[2]][0].shape[:2],255,np.uint8),A,(W,H))>250
        far=cv2.erode(((K.min(2)>=250)&inside).astype(np.uint8),el(9)).astype(np.float32); f=.25; vs,ws=cv2.resize(V*far[...,None],None,fx=f,fy=f,interpolation=cv2.INTER_AREA),cv2.resize(far,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); G=np.zeros_like(vs); w=np.zeros_like(ws)
        for sg,e in ((6,1.),(16,.02),(50,.0004)): g=cv2.GaussianBlur(ws,(0,0),sg); G+=e*cv2.GaussianBlur(vs,(0,0),sg); w+=e*g
        G=cv2.resize(G/np.maximum(w,1e-6)[...,None],(W,H),interpolation=cv2.INTER_LINEAR); N=V/np.maximum(G,20); Kf=cv2.GaussianBlur(K.astype(np.float32),(0,0),1.2); Nf=cv2.GaussianBlur(N,(0,0),1.6)*255
        warm=Kf[...,2]-Kf[...,0]; nw=Nf[...,2]-Nf[...,0]; lo=Nf.min(2)
        beige=(warm>10)&(Kf.min(2)<244)&(Kf.min(2)>150)&(nw<.45*warm)&(lo>195)&inside
        cold=(warm<-4)&(Kf.min(2)<242)&(Kf.min(2)>120)&(nw>-1)&(np.abs(Nf-Kf).max(2)>7)&inside
        r={}; Y=K.copy(); 
        for nm,m,col in (('beige',beige,(0,0,255)),('cold',cold,(255,90,0))):
            m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,el(5)); c,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); tot=big=0
            for i in range(1,c):
                if st[i,4]<50: m[lab==i]=0
                else: tot+=int(st[i,4]); big=max(big,int(st[i,4]))
            r[nm]=tot; r[nm+'big']=big
            if tot: co,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(Y,co,-1,col,1)
        ar=max(1,int((K.min(2)<215).sum())); J.append(dict(h=h,n=n,role=role,say=say,src=src,photo=b[2],ar=ar,**r))
        if r['beige']+r['cold']>90: cv2.imwrite(f'q/rest/{h}~{n}-{role}.jpg',np.hstack([V.clip(0,255).astype(np.uint8),K,Y]),[1,88])
json.dump(J,open(f'q/rest/r{part}.json' if not only else 'q/rest/only.json','w')); print(part,len(J))
