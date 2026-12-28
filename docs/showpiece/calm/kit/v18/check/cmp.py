"""Every white picture of a piece in the trial beside the shop's own photo of it, the photo laid exactly as the picture lies.  PYTHONPATH=py python3 q/cmp.py <part> <of> [handles]
-> q/cmp/<handle>~<n>-<role>.jpg (left the shop's, right the trial's), q/cmp/r<part>.json: how well they fit, and how much of the photo's detail beside the piece is white in the trial"""
import cv2,numpy as np,json,sys,os; sys.path.insert(0,'q')
from miss import M,merged,kind,pic
W=json.load(open('app3/src/worn.json')); A=json.load(open('app3/src/also.json')); L=json.load(open('../ref/list.json')); sift=cv2.SIFT_create(6000,contrastThreshold=.02); cv2.setNumThreads(1)
def refs(q):
    """(role, words, picture)"""
    R=[]; seen=set()
    def add(role,say,s):
        if s and s not in seen: seen.add(s); R.append((role,say,s))
    j=q.get('jewel') or {}; add('close','',j.get('src')); add('whole','',(q.get('whole') or {}).get('src')); [add(p['of'],p['say'],p['src']) for p in q.get('photos') or [] if p['of'] in('close','whole')]
    for c in q.get('choice') or []:
        for o in c['of']: add('whole',o['say'],(o.get('whole') or {}).get('src')); add('close',o['say'],o.get('jewel'))
    for k,v in (W.get(q['handle']) or {}).items(): add('whole',k,(v.get('whole') or {}).get('src') if isinstance(v.get('whole'),dict) else v.get('whole')); add('close',k,v.get('jewel'))
    t=q.get('tile') or {}; add('tile','',t.get('piece'))
    return R
def small(I,m=900): s=min(1,m/max(I.shape[:2])); return (cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else I),s
def feat(I): J,s=small(I); k,d=sift.detectAndCompute(cv2.cvtColor(J,cv2.COLOR_BGR2GRAY),None); return np.float32([p.pt for p in k])/s if k else np.zeros((0,2),np.float32),d
def match(a,b):
    if a[1] is None or b[1] is None or len(a[0])<8 or len(b[0])<8: return 0,None
    m=cv2.BFMatcher().knnMatch(a[1],b[1],k=2); g=[x[0] for x in m if len(x)==2 and x[0].distance<.8*x[1].distance]
    if len(g)<6: return 0,None
    H,i=cv2.estimateAffinePartial2D(b[0][[x.trainIdx for x in g]],a[0][[x.queryIdx for x in g]],method=cv2.RANSAC,ransacReprojThreshold=4,maxIters=6000); return (0,None) if H is None else (int(i.sum()),H)
if __name__=='__main__':
    part,of=int(sys.argv[1]),int(sys.argv[2]); only=sys.argv[3:]; Q=[p for p in M if not only or p['handle'] in only][part::of]; J=[]
    for p in Q:
        q=merged(p); h=q['handle']; O={}
        for x in L.get(h,[]):
            f='../ref/'+x['file']
            if 'packag' in x['name'].lower() or 'size guide' in (x.get('alt') or '').lower() or not os.path.exists(f): continue
            I=cv2.imread(f); 
            if I is not None: O[x['i']]=(I,feat(I))
        for n,(role,say,src) in enumerate(refs(q)):
            try: T=pic(src)
            except Exception as e: J.append(dict(h=h,n=n,role=role,say=say,err=str(e)[:80])); continue
            t=feat(T); best=max(((*match(t,o[1]),i) for i,o in O.items()),key=lambda v:v[0],default=(0,None,None)); hh,ww=T.shape[:2]; s=min(1.,900/ww); K=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else T; H,Wd=K.shape[:2]; e=dict(h=h,n=n,role=role,say=say,src=src,fit=best[0],photo=best[2])
            if best[1] is not None and best[0]>=10:
                Mx=best[1].copy(); Mx*=s; V=cv2.warpAffine(O[best[2]][0],Mx,(Wd,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(180,180,180)); e['k']=round(float(np.hypot(Mx[0,0],Mx[1,0])),3)
                white=(K.min(2)>=247); piece=cv2.morphologyEx((K.min(2)<215).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); near=cv2.dilate(piece,np.ones((61,61),np.uint8))>0; g=cv2.medianBlur(V,61).astype(np.int16); d=np.abs(V.astype(np.int16)-g).max(2); b=(d>34)&white&near; b=cv2.morphologyEx(b.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); e['lost']=round(float(b.sum())/max(1,piece.sum())*100,2)
                V=V.copy(); c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); 
                if os.environ.get('MARK'): cv2.drawContours(V,[x for x in c if cv2.contourArea(x)>25],-1,(0,0,255),1)
            else:
                i=best[2] if best[2] is not None else next(iter(O),None); V=np.full_like(K,180)
                if i is not None: I=O[i][0]; r=min(Wd/I.shape[1],H/I.shape[0]); X=cv2.resize(I,None,fx=r,fy=r,interpolation=cv2.INTER_AREA); V[:X.shape[0],:X.shape[1]]=X
            cv2.imwrite(f'q/cmp/{h}~{n}-{role}.jpg',np.hstack([V,K]),[1,88]); J.append(e)
    json.dump(J,open(f'q/cmp/r{part}.json' if not only else 'q/cmp/only.json','w')); print(part,len(Q),len(J),'no fit',sum(1 for e in J if e.get('fit',0)<10))
