"""From which shop photo, and from where in it, the working picture w1/o/<h>.png of each bracelet comes: PYTHONPATH=py python3 on/wornof.py <part> <of> -> on/wo/<h>.json {photo, flip, M (2x3, working picture -> full photo), n}"""
import cv2,json,glob,os,sys,numpy as np
os.makedirs('on/wo',exist_ok=True); AX={}; [AX.update(json.load(open(f))) for f in glob.glob('on/r/axis-*.json')]; roles=json.load(open('../all/roles.json')); S=cv2.SIFT_create(6000,contrastThreshold=.012); a,b=int(sys.argv[1]),int(sys.argv[2]); L=sys.argv[3:] or sorted(AX)
for h in L[a::b]:
    J=cv2.imread(f'w1/o/{h}.png',-1); al=(cv2.erode((J[...,3]>230).astype(np.uint8),np.ones((9,9),np.uint8))*255); g=cv2.cvtColor(J[...,:3],cv2.COLOR_BGR2GRAY); k1,d1=S.detectAndCompute(g,al); n=len(glob.glob(f'../ref/img/{h}~*.jpg')); first=roles.get(h,{}).get('h'); order=[first] if first is not None else list(range(n)); best=None
    for tries in (order,[i for i in range(n) if i not in order]):
        for i in tries:
            f=f'on/full/{h}~{i}.jpg'; f=f if os.path.exists(f) else f'../ref/img/{h}~{i}.jpg'; R=cv2.imread(f)
            for fl in (0,1):
                r=cv2.cvtColor(R[:,::-1] if fl else R,cv2.COLOR_BGR2GRAY); k2,d2=S.detectAndCompute(r,None)
                if d2 is None or d1 is None: continue
                m=cv2.BFMatcher().knnMatch(d1,d2,k=2); m=[p for p,q in (x for x in m if len(x)==2) if p.distance<.78*q.distance]
                if len(m)<8: continue
                p1=np.float32([k1[x.queryIdx].pt for x in m]); p2=np.float32([k2[x.trainIdx].pt for x in m]); M,inl=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=2.5,maxIters=6000)
                c=int(inl.sum()) if inl is not None else 0
                if best is None or c>best[0]: best=(c,i,fl,M,R.shape,os.path.basename(f) if 'full' in f else 'ref')
        if best and best[0]>=25: break
    if best is None: print(h,'NOTHING'); continue
    c,i,fl,M,sh,src=best; s=float(np.hypot(M[0,0],M[1,0])); json.dump({'photo':i,'flip':fl,'M':M.tolist(),'n':c,'shape':sh[:2],'src':src},open(f'on/wo/{h}.json','w')); print(f'{h:42s} photo {i} flip {fl} inliers {c:4d} scale {s:.3f} turn {np.degrees(np.arctan2(M[1,0],M[0,0])):.1f} {sh[:2]} {src}',flush=True)
