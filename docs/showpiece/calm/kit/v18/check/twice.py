"""which pages show the same photograph of a piece twice (the first picture and "the whole piece" cut from one photo, the piece whole in both) -> q/twice.json.  PYTHONPATH=py python3 q/twice.py <part> <of>"""
import json,sys,numpy as np,cv2; sys.path.insert(0,'q')
from six import merged,pic
from cmp import feat,match
M=json.load(open('app3/src/more.json')); part,of=int(sys.argv[1]),int(sys.argv[2]); out=[]
E=json.load(open('q/edges.json')); ALL=merged(); ALL=ALL if isinstance(ALL,dict) else {x['handle']:x for x in ALL}
for p in M[part::of]:
    q=ALL[p['handle']]; h=q['handle']; ph=[f for f in q.get('photos') or [] if f['of'] in('close','whole')]
    if len(ph)<2: continue
    F=[]
    for f in ph:
        I=pic(f['src']); F.append((f,I,feat(I)))
    a=F[0]
    for b in F[1:]:
        n,H=match(a[2],b[2]); k=float(np.hypot(H[0,0],H[1,0])) if H is not None else 0; rot=float(np.degrees(np.arctan2(H[1,0],H[0,0]))) if H is not None else 0
        # how well they lie on one another
        d=None
        if n>=12:
            V=cv2.warpAffine(b[1],H,(a[1].shape[1],a[1].shape[0]),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)); m=(a[1].min(2)<225)|(V.min(2)<225); d=float(np.abs(cv2.GaussianBlur(a[1],(0,0),2).astype(int)-cv2.GaussianBlur(V,(0,0),2).astype(int)).mean(2)[m].mean())
        out.append(dict(h=h,a=a[0]['of'],b=b[0]['of'],say=b[0]['say'],n=n,k=round(k,3),rot=round(rot,1),d=None if d is None else round(d,1),i=ph.index(b[0]),cut=''.join(x[0] for x in('left','right','top','bottom') if E.get(h,{}).get(x,0)>.012),src=b[0]['src']))
json.dump(out,open(f'q/twice-{part}.json','w'))
